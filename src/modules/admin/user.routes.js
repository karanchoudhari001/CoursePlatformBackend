const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const User = require('../../models/User');
const Purchase = require('../../models/Purchase');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  
  // Har user ke purchases count karo
  const usersWithStats = await Promise.all(users.map(async (u) => {
    const purchaseCount = await Purchase.countDocuments({ userId: u._id, status: 'success' });
    return {
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      purchaseCount
    };
  }));

  res.json({ success: true, data: { users: usersWithStats } });
}));

module.exports = router;