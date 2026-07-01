require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let users = []; 
let otpStorage = {};

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    tls: { rejectUnauthorized: false }
});

app.post('/check-user', (req, res) => {
    const user = users.find(u => u.email === req.body.email);
    res.json({ exists: !!user, user: user });
});

app.post('/register', (req, res) => {
    users.push(req.body);
    res.json({ success: true });
});

app.post('/send-otp', (req, res) => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStorage[req.body.email] = otp;
    transporter.sendMail({ from: process.env.EMAIL_USER, to: req.body.email, subject: 'OTP', text: `OTP: ${otp}` }, (err) => {
        err ? res.status(500).json({ message: err.message }) : res.json({ success: true });
    });
});

app.post('/verify-otp', (req, res) => {
    if (otpStorage[req.body.email] === req.body.otp) res.json({ success: true });
    else res.status(400).json({ success: false });
});

app.listen(4000, () => console.log('Server running on port 4000'));