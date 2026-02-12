'use strict';

const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const User = require('../../models/User');
const RefreshToken = require('../../models/RefreshToken');

function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m'
  });
}

function refreshTokenExpiryDate() {
  const days = 30;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function register(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'password must be at least 8 characters' });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ email, passwordHash });

    const accessToken = signAccessToken(user._id.toString());
    const rawRefresh = uuidv4();
    await RefreshToken.create({
      userId: user._id,
      token: rawRefresh,
      expiresAt: refreshTokenExpiryDate()
    });

    return res.status(201).json({ accessToken, refreshToken: rawRefresh });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const accessToken = signAccessToken(user._id.toString());
    const rawRefresh = uuidv4();
    await RefreshToken.create({
      userId: user._id,
      token: rawRefresh,
      expiresAt: refreshTokenExpiryDate()
    });

    return res.json({ accessToken, refreshToken: rawRefresh });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken is required' });
    }

    const record = await RefreshToken.findOne({ token: refreshToken });
    if (!record || record.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    // Rotate: delete old, issue new
    await RefreshToken.deleteOne({ _id: record._id });

    const accessToken = signAccessToken(record.userId.toString());
    const rawRefresh = uuidv4();
    await RefreshToken.create({
      userId: record.userId,
      token: rawRefresh,
      expiresAt: refreshTokenExpiryDate()
    });

    return res.json({ accessToken, refreshToken: rawRefresh });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await RefreshToken.deleteOne({ token: refreshToken });
    }
    return res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout };
