const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const Pass = require("../models/Pass");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

// Dashboard data by role
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    if (role === "Passenger") {
      // Return user's passes and transactions
      const passes = await Pass.find({ userId }).sort({ validTo: -1 });
      const transactions = await Transaction.find({ userId }).sort({ createdAt: -1 });
      return res.json({ role, passes, transactions });
    }

    if (role === "Manager") {
      // For simplicity, return passes in the manager's region
      // You can add region info in User or Pass model as needed
      const passes = await Pass.find({ /* filter by manager's region */ }).sort({ validTo: -1 });
      return res.json({ role, passes });
    }

    if (role === "Admin") {
      // Return all users, passes, transactions counts
      const usersCount = await User.countDocuments();
      const passesCount = await Pass.countDocuments();
      const transactionsCount = await Transaction.countDocuments();
      return res.json({ role, usersCount, passesCount, transactionsCount });
    }

    return res.status(403).json({ message: "Unauthorized role" });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/dashboard/admin-summary
router.get("/admin-summary", auth, async (req, res) => {
try {
if (req.user.role !== "Admin") {
return res.status(403).json({ message: "Unauthorized" });
}

const [userCount, passCount, transactions] = await Promise.all([
  User.countDocuments(),
  Pass.countDocuments(),
  Transaction.find({ status: "success" }),
]);

const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);

res.json({
  totalUsers: userCount,
  totalPasses: passCount,
  totalRevenue,
});


} catch (err) {
console.error("Error fetching admin summary:", err);
res.status(500).json({ message: "Server error" });
}
});

module.exports = router;
