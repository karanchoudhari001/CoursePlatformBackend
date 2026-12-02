const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const config = require('../../config');
const authService = require('./service');
const { registerSchema, loginSchema } = require('./validators');

const REFRESH_COOKIE_NAME = 'refreshToken';

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7d
  };
}

const register = asyncHandler(async (req, res) => {
  const { error, value } = registerSchema.validate(req.body);
  if (error) throw new AppError(error.message, 400);

  const { user, accessToken, refreshToken } = await authService.register(value);
  res
    .cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions())
    .status(201)
    .json({ success: true, data: { user, accessToken } });
});

const login = asyncHandler(async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) throw new AppError(error.message, 400);

  const { user, accessToken, refreshToken } = await authService.login(value);
  res
    .cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions())
    .json({ success: true, data: { user, accessToken } });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  const { user, accessToken } = await authService.refresh(token);
  res.json({ success: true, data: { user, accessToken } });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    path: '/api/auth',
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax',
  });
  res.json({ success: true, data: null });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user._id);
  res.json({ success: true, data: { user } });
});

module.exports = { register, login, refresh, logout, me };