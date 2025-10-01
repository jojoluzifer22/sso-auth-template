const express = require('express');
const session = require('express-session');
const cors = require('cors');
const fs = require('fs');
const https = require('https');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'https://kkustockphoto.kku.ac.th',credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 1 วัน
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Lax'
    }
}));

// API Routes
app.use('/api/auth', authRoutes); // API ที่ Frontend เรียก เช่น /api/auth/login, /api/auth/status

// **Callback URL จาก SSO Provider (Login)**
// SSO Provider จะ Redirect มาที่ https://kkustockphoto.kku.ac.th/home?code=...
// เราต้องให้ Backend Express เป็นผู้รับ Request นี้ และส่งต่อไปยัง authRoutes เพื่อจัดการ
app.get('/home', (req, res, next) => {
    // โค้ดนี้จะส่ง Request ไปยัง middleware ที่ตรงกับ '/home' ใน authRoutes
    // โดยที่ไม่ต้องเรียกผ่าน '/api/auth'
    req.url = '/home'; // เปลี่ยน URL ให้ตรงกับที่ authRoutes กำหนด
    authRoutes(req, res, next);
});

// **Callback URL จาก SSO Provider (Logout)**
// SSO Provider จะ Redirect มาที่ https://kkustockphoto.kku.ac.th/logout
// เราต้องให้ Backend Express เป็นผู้รับ Request นี้ และส่งต่อไปยัง authRoutes เพื่อจัดการ
app.get('/logout', (req, res, next) => {
    req.url = '/logout'; // เปลี่ยน URL ให้ตรงกับที่ authRoutes กำหนด
    authRoutes(req, res, next);
});


// Serve React build files
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/build')));
    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '../frontend/build', 'index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.send('Backend is running. Go to http://localhost:3000 for frontend.');
    });
}

const options = {
    key: fs.readFileSync("/home/ubuntu/certs/selfsigned.key"),
    cert: fs.readFileSync("/home/ubuntu/certs/selfsigned.crt"),
};

// app.listen(PORT, () => {
//     console.log(`Backend server running on http://localhost:${PORT}`);
// });

https.createServer(options, app).listen(PORT, () => {
    console.log(`HTTPS Server running at https://localhost:${PORT}`); // แก้ไข URL ให้เป็น HTTPS
});

.