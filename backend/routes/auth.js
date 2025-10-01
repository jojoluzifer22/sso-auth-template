const express = require('express');
const axios = require('axios');
const SSP_CONFIG = require('../config/sso-config');

const router = express.Router();

// Middleware สำหรับตรวจสอบว่า login แล้วหรือยัง
function isAuthenticated(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized' });
  }
}

// 1. Redirect ไปยัง SSO Login Page
// (Frontend จะเรียก Endpoint นี้)
router.get('/login', (req, res) => {
 // SSO Provider ใช้ URL แบบนี้สำหรับ Login
  // ให้ใช้ SSONEXT_LOGIN_BASE_URL ที่ถูกต้อง
  // รูปแบบ URL สำหรับเริ่มต้น Login คือ: https://ssonext.kku.ac.th/login?app=<AppID>
  const ssoLoginUrl = `${SSP_CONFIG.LOGIN_BASE_URL}/login?app=${SSP_CONFIG.APP_ID}`;

  console.log('SSO Config for /api/auth/login endpoint:', {
    appId: SSP_CONFIG.APP_ID,
    ssonextLoginBaseUrl: SSP_CONFIG.LOGIN_BASE_URL,
    ssoDomain: SSP_CONFIG.DOMAIN, // เพื่อดูว่าค่านี้โหลดมาถูกไหม
  });

  console.log('Generated SSO Login URL:', ssoLoginUrl); // ตรวจสอบ URL ที่สร้างขึ้นมา

  // ตรวจสอบขั้นสุดท้ายว่าเป็น undefined ไหมก่อนส่ง
  if (!ssoLoginUrl) {
    console.error('SSO Login URL is undefined or empty.');
    return res
      .status(500)
      .json({ message: 'Failed to generate SSO login URL.' });
  }

  res.json({ ssoLoginUrl });
});

// 2. Callback URL จาก SSO Provider (หลังจากผู้ใช้ Login สำเร็จ)
// **สำคัญ:** Endpoint นี้ต้องตรงกับ Redirect Url (Callback) ที่แจ้งให้ SSO Provider ทราบ
router.get('/callback', async (req, res) => {
    const { code } = req.query;

    if (!code) {
        console.error('Authorization code not found in /api/auth/callback.');
        return res.status(400).send('Authorization code not found.');
    }

   
    try {
        console.log('Exchanging code for access token via custom SSO REST service...');
        const tokenExchangeResponse = await axios.post(
            `${SSP_CONFIG.SSONEXT_API_URL}/auth.token`,
            {
                code: code,
                redirectUrl: SSP_CONFIG.REDIRECT_URI, // redirectUrl ตามเอกสาร
                clientId: SSP_CONFIG.CLIENT_ID,
                clientSecret: SSP_CONFIG.CLIENT_SECRET,
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );

        if (!tokenExchangeResponse.data.ok) {
            console.error('SSO API Token Exchange failed:', tokenExchangeResponse.data);
            throw new Error('Failed to get access token from SSO API.');
        }

        const { accessToken, email, immutableId, citizenId, firstName, lastName, employeeId } = tokenExchangeResponse.data;

        if (!accessToken) {
            throw new Error('Access Token not received from SSO API.');
        }
        
        // Use immutableId as the unique identifier if it exists, otherwise email, etc.
        const userId = immutableId || employeeId || email;
        if (!userId) {
            throw new Error('Unique user identifier (immutableId, employeeId, email) not found in SSO response.');
        }

        // Store user data in session
        req.session.user = {
            id: userId,
            email: email,
            name: `${firstName} ${lastName}`,
            firstName: firstName,
            lastName: lastName,
            citizenId: citizenId,
            employeeId: employeeId,
            // accessToken: accessToken, // Store if needed for other API calls to SSO
        };
        
        // Redirect to Frontend's home page
        return res.redirect(SSP_CONFIG.DOMAIN + '/home');
    } catch (error) {
        console.error('Error during SSO callback:', error.response ? error.response.data : error.message);
        if (error.response && error.response.data) {
             console.error('SSO API Error Response:', error.response.data);
        }
        return res.redirect(SSP_CONFIG.DOMAIN + '/login?error=sso_login_failed');
    }
});


// ตรวจสอบสถานะการ Login ของผู้ใช้
router.get('/status', isAuthenticated, (req, res) => {
  res.json({
    loggedIn: true,
    user: {
      id: req.session.user.id,
      email: req.session.user.email,
      name: req.session.user.name,
    },
  });
});

// Logout จากระบบ (และ SSO Provider ถ้าจำเป็น)
router.get('/logout', isAuthenticated, (req, res) => {
  if (req.session.user) {
    // ตรวจสอบว่ามี session ที่จะทำลายไหม
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session:', err);
        return res.status(500).json({ message: 'Error logging out' });
      }

      // Redirect ผู้ใช้ไปยัง SSO Logout Endpoint
      const ssoLogoutUrl =
        `${SSP_CONFIG.DOMAIN}/oauth/logout` +
        `?client_id=${SSP_CONFIG.CLIENT_ID}` +
        `&post_logout_redirect_uri=${SSP_CONFIG.LOGOUT_URI}`;

      res.json({ ssoLogoutUrl }); // ส่ง URL กลับไปให้ Frontend เพื่อ Redirect
    });
  } else {
    // หากไม่มี session.user นี่อาจจะเป็นการ redirect กลับมาจากการ Logout ของ SSO
    // หรือผู้ใช้งานเข้า /logout โดยตรงโดยไม่ได้ login
    // ในกรณีนี้ เราแค่ redirect ไปหน้า login หรือ home
    console.log(
      'No session to destroy at /logout. Redirecting to frontend root.'
    );
    res.redirect('/');
  }
});

module.exports = router;
