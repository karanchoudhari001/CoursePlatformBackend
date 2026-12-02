const Purchase = require('../models/Purchase');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

/**
 * Assumes `req.user` is set by `authenticate`.
 * Uses req.params.id (courseId).
 * Attaches req.purchase = the Purchase doc.
 */
const hasPurchased = asyncHandler(async (req, res, next) => {
  const courseId = req.params.id;
  if (!courseId) return next(new AppError('Course id missing', 400));

  const purchase = await Purchase.findOne({
    userId: req.user._id,
    courseId,
    status: 'success',
  });

  if (!purchase) {
    return next(new AppError('You have not purchased this course', 403));
  }

  req.purchase = purchase;
  next();
});

module.exports = { hasPurchased };