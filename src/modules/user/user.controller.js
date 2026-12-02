const asyncHandler = require('../../utils/asyncHandler');
const Purchase = require('../../models/Purchase');
const Course = require('../../models/Course');

const getMyCourses = asyncHandler(async (req, res) => {
  const purchases = await Purchase.find({
    userId: req.user._id,
    status: 'success',
  })
    .populate('courseId')
    .sort({ createdAt: -1 });

  const courses = purchases
    .filter((p) => p.courseId)
    .map((p) => ({
      purchaseId: p._id,
      purchasedAt: p.createdAt,
      amount: p.amount,
      currency: p.currency,
      course: p.courseId.toPublicJSON
        ? p.courseId.toPublicJSON()
        : p.courseId,
    }));

  res.json({ success: true, data: { courses } });
});

module.exports = { getMyCourses };