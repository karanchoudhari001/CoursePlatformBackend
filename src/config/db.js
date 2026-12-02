const mongoose = require('mongoose');
const config = require('./index');

async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(config.mongoUri);
  // eslint-disable-next-line no-console
  console.log('✅ MongoDB connected');
}

module.exports = connectDatabase;