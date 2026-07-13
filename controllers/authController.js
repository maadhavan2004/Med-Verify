// controllers/authController.js
// Handles manufacturer signup/login and admin login

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/manufacturer/signup
// Body: { name, license_no, email, password }
const manufacturerSignup = async (req, res) => {
  const { name, license_no, email, password } = req.body;

  if (!name || !license_no || !email || !password) {
    return res.status(400).json({ error: 'name, license_no, email, and password are all required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO manufacturers (name, license_no, email, password_hash, status)
       VALUES ($1, $2, $3, $4, 'pending') RETURNING id, name, email, status`,
      [name, license_no, email, passwordHash]
    );

    res.status(201).json({
      message: 'Signup successful. Your account is pending admin approval.',
      manufacturer: result.rows[0],
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email or license number already registered' });
    }
    console.error('Signup error:', err.message);
    res.status(500).json({ error: 'Server error during signup' });
  }
};

// POST /api/auth/manufacturer/login
// Body: { email, password }
const manufacturerLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const result = await pool.query('SELECT * FROM manufacturers WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const manufacturer = result.rows[0];
    const passwordMatches = await bcrypt.compare(password, manufacturer.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (manufacturer.status === 'pending') {
      return res.status(403).json({ error: 'Your account is still pending admin approval' });
    }

    if (manufacturer.status === 'rejected') {
      return res.status(403).json({ error: 'Your account has been rejected. Contact support.' });
    }

    const token = generateToken({
      id: manufacturer.id,
      role: 'manufacturer',
      email: manufacturer.email,
    });

    res.json({
      message: 'Login successful',
      token,
      manufacturer: { id: manufacturer.id, name: manufacturer.name, email: manufacturer.email },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Server error during login' });
  }
};

// POST /api/auth/admin/login
// Body: { email, password }
// Note: there is no admin signup route on purpose — admins are seeded
// directly via a one-time script (see scripts/seedAdmin.js)
const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const admin = result.rows[0];
    const passwordMatches = await bcrypt.compare(password, admin.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken({ id: admin.id, role: 'admin', email: admin.email });

    res.json({
      message: 'Login successful',
      token,
      admin: { id: admin.id, email: admin.email },
    });
  } catch (err) {
    console.error('Admin login error:', err.message);
    res.status(500).json({ error: 'Server error during login' });
  }
};

module.exports = { manufacturerSignup, manufacturerLogin, adminLogin };