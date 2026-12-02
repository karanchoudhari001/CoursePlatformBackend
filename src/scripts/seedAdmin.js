require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../config');
const User = require('../models/User');

async function seedAdmin() {
  await mongoose.connect(config.mongoUri);
  // eslint-disable-next-line no-console
  console.log('🔗 Connected to MongoDB');

  const existing = await User.findOne({ email: config.admin.email });
  if (existing) {
    // eslint-disable-next-line no-console
    console.log(`ℹ️  Admin already exists: ${existing.email} (role=${existing.role})`);
    await mongoose.disconnect();
    return;
  }

  const hashed = await bcrypt.hash(config.admin.password, 10);
  const admin = await User.create({
    name: config.admin.name,
    email: config.admin.email,
    password: hashed,
    role: 'admin',
  });

  // eslint-disable-next-line no-console
  console.log(`✅ Admin created: ${admin.email}`);
  await mongoose.disconnect();
}

seedAdmin().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error('❌ Seed admin failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});