const { verifyAccessToken } = require('../utils/token');
const AppError = require('../utils/AppError');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = header.slice(7).trim();
  if (!token) return next(new AppError('Authentication required', 401));

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    return next(err);
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    return next(new AppError('User no longer active', 401));
  }

  req.user = user;
  next();
});

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admin access required', 403));
  }
  next();
};

module.exports = { authenticate, requireAdmin };