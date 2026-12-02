const Joi = require('joi');

const createOrderSchema = Joi.object({
  courseId: Joi.string().hex().length(24).required(),
});

const verifyPaymentSchema = Joi.object({
  razorpay_order_id: Joi.string().required(),
  razorpay_payment_id: Joi.string().required(),
  razorpay_signature: Joi.string().required(),
  courseId: Joi.string().hex().length(24).required(),
});

module.exports = { createOrderSchema, verifyPaymentSchema };