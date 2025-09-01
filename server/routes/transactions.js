const express = require("express");
const router = express.Router();
const {auth} = require("../middlewares/auth");
const Transaction = require("../models/Transaction");

router.get("/", auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ transactions });
  } catch (err) {
    console.error("❌ Error fetching transactions:", err.message);
    res.status(500).json({ message: "Error fetching transactions" });
  }
});

module.exports = router;
