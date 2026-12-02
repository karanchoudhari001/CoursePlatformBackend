const crypto = require('crypto');
const Razorpay = require('razorpay');
const config = require('../config');
const AppError = require('../utils/AppError');

let razorpayClient = null;
function getClient() {
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new AppError('Razorpay is not configured on the server', 500);
  }
  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
  return razorpayClient;
}

async function createOrder({ amount, currency = 'INR', receipt, notes }) {
  const client = getClient();
  return client.orders.create({
    amount: Math.round(amount),
    currency,
    receipt,
    notes: notes || {},
  });
}

function verifyPaymentSignature({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  const expected = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (
    !razorpay_signature ||
    expected.length !== razorpay_signature.length ||
    !crypto.timingSafeEqual(
      Buffer.from(expected, 'utf8'),
      Buffer.from(razorpay_signature, 'utf8')
    )
  ) {
    throw new AppError('Invalid payment signature', 400);
  }
  return true;
}

function verifyWebhookSignature({ rawBody, signature }) {
  if (!config.razorpay.webhookSecret) {
    throw new AppError('Webhook secret not configured', 500);
  }
  if (!signature) throw new AppError('Missing webhook signature', 400);

  const expected = crypto
    .createHmac('sha256', config.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (expected !== signature) {
    throw new AppError('Invalid webhook signature', 400);
  }
  return true;
}

module.exports = {
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
};