const Course = require('../../models/Course');
const Purchase = require('../../models/Purchase');
const AppError = require('../../utils/AppError');
const razorpay = require('../../integrations/razorpay');
const config = require('../../config');

async function createOrderForCourse({ userId, courseId }) {
  const course = await Course.findOne({ _id: courseId, isPublished: true });
  if (!course) throw new AppError('Course not found', 404);

  const existing = await Purchase.findOne({
    userId,
    courseId,
    status: 'success',
  });
  if (existing) throw new AppError('You already own this course', 409);

  const amountInPaise = Math.round(course.price * 100);

  const order = await razorpay.createOrder({
    amount: amountInPaise,
    currency: 'INR',
    receipt: `course_${course._id}_${userId}`.slice(0, 40),
    notes: {
      courseId: String(course._id),
      userId: String(userId),
    },
  });

  // Track as pending (upsert-safe; if pending exists, update it with new orderId).
  await Purchase.findOneAndUpdate(
    { userId, courseId },
    {
      $set: {
        razorpayOrderId: order.id,
        amount: course.price,
        currency: 'INR',
        status: 'pending',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key: config.razorpay.keyId,
    courseId: course._id,
    courseTitle: course.title,
  };
}

async function verifyAndRecordPayment({
  userId,
  courseId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course not found', 404);

  razorpay.verifyPaymentSignature({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  });

  // Idempotent: if purchase already success, return it.
  const existingSuccess = await Purchase.findOne({
    userId,
    courseId,
    status: 'success',
  });
  if (existingSuccess) return existingSuccess;

  const purchase = await Purchase.findOneAndUpdate(
    { userId, courseId },
    {
      $set: {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        amount: course.price,
        currency: 'INR',
        status: 'success',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return purchase;
}

async function handleWebhookEvent({ rawBody, signature, body }) {
  razorpay.verifyWebhookSignature({ rawBody, signature });

  const event = body?.event;
  const payload = body?.payload;

  if (event !== 'payment.captured') {
    return { handled: false, event };
  }

  const paymentEntity = payload?.payment?.entity;
  if (!paymentEntity) return { handled: false, event };

  const orderId = paymentEntity.order_id;
  const paymentId = paymentEntity.id;
  const notes = paymentEntity.notes || {};
  const courseId = notes.courseId;
  const userId = notes.userId;

  if (!courseId || !userId) {
    return { handled: false, reason: 'Missing courseId/userId in notes' };
  }

  // Idempotency
  const already = await Purchase.findOne({ razorpayPaymentId: paymentId });
  if (already && already.status === 'success') {
    return { handled: true, duplicate: true };
  }

  const existing = await Purchase.findOne({ userId, courseId });
  if (existing && existing.status === 'success') {
    return { handled: true, duplicate: true };
  }

  const course = await Course.findById(courseId);
  if (!course) return { handled: false, reason: 'Course not found' };

  await Purchase.findOneAndUpdate(
    { userId, courseId },
    {
      $set: {
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        amount: course.price,
        currency: paymentEntity.currency || 'INR',
        status: 'success',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return { handled: true };
}

module.exports = {
  createOrderForCourse,
  verifyAndRecordPayment,
  handleWebhookEvent,
};