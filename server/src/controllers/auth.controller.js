const User = require('../models/User.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../config/tokens');
const { success, error } = require('../utils/apiResponse');

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return error(res, 'Email and password are required', 400);
    }

    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      return error(res, 'Invalid credentials', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return error(res, 'Invalid credentials', 401);
    }

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id, role: user.role });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return success(res, { token: accessToken, user: user.toJSON() }, 'Login successful');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  return success(res, req.user, 'User fetched');
};

// POST /api/auth/logout
const logout = async (req, res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  return success(res, null, 'Logged out successfully');
};

// POST /api/auth/refresh
const refresh = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return error(res, 'No refresh token provided', 401);
  }

  try {
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return error(res, 'User not found or inactive', 401);
    }

    const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
    return success(res, { token: newAccessToken }, 'Token refreshed successfully');
  } catch (err) {
    return error(res, 'Invalid or expired refresh token', 403);
  }
};

module.exports = { login, getMe, logout, refresh };


