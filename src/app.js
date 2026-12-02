const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const config = require('./config');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

// Webhook needs raw body for HMAC verification.
app.use(
  '/api/payment/webhook',
  express.raw({ type: 'application/json', limit: '1mb' }),
  (req, res, next) => {
    // req.body is now a Buffer
    if (Buffer.isBuffer(req.body)) {
      req.rawBody = req.body;
      try {
        req.webhookBody = JSON.parse(req.body.toString('utf8'));
      } catch (err) {
        req.webhookBody = {};
      }
    }
    next();
  }
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;