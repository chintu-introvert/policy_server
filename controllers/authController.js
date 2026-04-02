const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

// Show login page (Frontend should handle this)
const getLogin = (req, res) => {
  res.status(200).json({ message: 'Please login using a POST request to /auth/login' });
};

// Handle login form submit
const postLogin = async (req, res) => {
  const { username, password } = req.body;

  try {
    // Find user
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Save token in cookie
    res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });
    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, role: user.role }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
};

// Logout
const logout = (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: 'Logged out successfully' });
};

// Create/reset default admin on every startup to fix any hash mismatch
const createDefaultAdmin = async () => {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    const existing = await User.findOne({ where: { username: 'admin' } });

    if (!existing) {
      await User.create({ username: 'admin', password: hash, role: 'admin' });
      console.log('✅ Default admin created — username: admin, password: admin123');
    } else {
      // Force-update password to fix any bcrypt/bcryptjs hash mismatch from previous runs
      await existing.update({ password: hash });
      console.log('✅ Admin password reset — username: admin, password: admin123');
    }
  } catch (err) {
    console.error('Admin creation error:', err);
  }
};

module.exports = { getLogin, postLogin, logout, createDefaultAdmin };