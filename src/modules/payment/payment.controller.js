const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const {
  createOrderSchema,
  verifyPaymentSchema,
} = require('./payment.validators');
const paymentService = require('./payment.service');

const createOrder = asyncHandler(async (req, res) => {
  const { error, value } = createOrderSchema.validate(req.body);
  if (error) throw new AppError(error.message, 400);

  const result = await paymentService.createOrderForCourse({
    userId: req.user._id,
    courseId: value.courseId,
  });
  res.status(201).json({ success: true, data: result });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { error, value } = verifyPaymentSchema.validate(req.body);
  if (error) throw new AppError(error.message, 400);

  const purchase = await paymentService.verifyAndRecordPayment({
    userId: req.user._id,
    ...value,
  });

  res.json({
    success: true,
    data: {
      purchaseId: purchase._id,
      courseId: purchase.courseId,
      status: purchase.status,
    },
  });
});

const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  // rawBody is set in app.js via express.raw on this route
  const rawBody = req.rawBody || req.body;
  const body = req.webhookBody;
  const result = await paymentService.handleWebhookEvent({
    rawBody,
    signature,
    body,
  });
  res.json({ success: true, data: result });
});

module.exports = { createOrder, verifyPayment, webhook };