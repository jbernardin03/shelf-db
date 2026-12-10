const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { HttpError } = require('../middleware/errorHandler');

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 1000 * 60 * 60 * 24, // 1 day
};

function sendToken(res, user, status) {
  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
  res.cookie('token', token, cookieOptions);
  res.status(status).json({ id: user.id, email: user.email });
}

async function register(req, res, next) {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Enter a valid email address');
    if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create(email, hash);
    sendToken(res, user, 201);
  } catch (err) {
    if (err.code === '23505') return next(new HttpError(409, 'That email is already registered'));
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    if (!email || !password) throw new HttpError(400, 'Email and password are required');

    const user = await User.findByEmail(email);
    const ok = user && (await bcrypt.compare(password, user.password_hash));
    if (!ok) throw new HttpError(401, 'Incorrect email or password');
    sendToken(res, user, 200);
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.clearCookie('token', { ...cookieOptions, maxAge: undefined });
  res.json({ message: 'Logged out' });
}

function me(req, res) {
  res.json(req.user);
}

module.exports = { register, login, logout, me };
