// routes/auth.js
const express = require('express');
const router = express.Router();
const { manufacturerSignup, manufacturerLogin, adminLogin } = require('../controllers/authController');

router.post('/manufacturer/signup', manufacturerSignup);
router.post('/manufacturer/login', manufacturerLogin);
router.post('/admin/login', adminLogin);

module.exports = router;