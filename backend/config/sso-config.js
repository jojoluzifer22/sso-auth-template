require('dotenv').config();

const SSP_CONFIG = {
    DOMAIN: process.env.SSO_DOMAIN,
    SSONEXT_API_URL: process.env.SSONEXT_API_URL,
    APP_ID: process.env.SSO_APP_ID,          // อันนี้อาจจะไม่ใช้โดยตรง แต่เผื่อไว้
    CLIENT_ID: process.env.SSO_CLIENT_ID,
    CLIENT_SECRET: process.env.SSO_CLIENT_SECRET,
    REDIRECT_URI: process.env.SSO_REDIRECT_URI, // ควร match กับที่ SSO Provider ลงทะเบียนไว้
    LOGOUT_URI: process.env.SSO_LOGOUT_URI,     // ควร match กับที่ SSO Provider ลงทะเบียนไว้
    LOGIN_BASE_URL : process.env.SSONEXT_LOGIN_BASE_URL,
    LOGOUT_ENDPOINT: process.env.SSONEXT_LOGOUT_ENDPOINT,
    LOGOUT_REDIRECT_URI: process.env.SSO_POST_LOGOUT_REDIRECT_URI,
};

module.exports = SSP_CONFIG;