const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");   // ✅ destructure properly
const { v4: uuidv4 } = require("uuid");
const QRCode = require("qrcode");
const Pass = require("../models/Pass");
const Transaction = require("../models/Transaction");

// 🧪 1. MOCK STRIPE SESSION
router.post("/create-session", auth, async (req, res) => {
  const { price } = req.body;

  if (!price || price <= 0) {
    return res.status(400).json({ message: "Invalid price" });
  }

  res.status(200).json({
    id: "mock_stripe_session_12345",
    message: "Mock Stripe session created"
  });
});

// 💳 2. RECORD MOCK PAYMENT
router.post("/mock", async (req, res) => {
  try {
    const { userId, method, amount } = req.body;

    const newTx = new Transaction({
      user: userId,
      method,
      amount,
      status: "success",
      date: new Date()
    });

    await newTx.save();
    res.json({ message: "Mock payment recorded", transaction: newTx });
  } catch (err) {
    console.error("Mock payment error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🚌 3. BUY PASS (after mock payment)
router.post("/buy-pass", auth, async (req, res) => {
  const {
    amount,
    mode,
    startLocation,
    endLocation,
    validFrom,
    validTill,
    passType,
    method
  } = req.body;

  console.log(req.user); 

  if (!amount || !mode || !validFrom || !validTill || !passType) {
    return res.status(400).json({ message: "Missing required pass details" });
  }

  try {

    console.log("Received data:", req.body); // Log the incoming request data

    // Generate QR code (qrText needs to be initialized before being used)
    const qrText = `PassID: ${uuidv4()} | User: ${req.user.id} | Mode: ${mode} | From: ${startLocation || "Any"} | To: ${endLocation || "Any"} | Type: ${passType} | Valid: ${validFrom} to ${validTill}`;
    console.log("Generated QR Text:", qrText); // Log qrText to see its content

    const qrCode = await QRCode.toDataURL(qrText);
    // console.log("Generated QR Code:", qrCode); // Log QR code

    // Save mock transaction
    const transaction = new Transaction({
      transactionId: uuidv4(),
      userId: req.user.id,
      amount,
      method: method || "MockPayment",
      status: "success",
      mode,
      date: new Date()
    });

    await transaction.save();

    // Save pass
    const newPass = new Pass({
      userId: req.user.id,
      mode,
      startLocation: startLocation || "All Zones",
      endLocation: endLocation || "All Zones",
      validFrom: new Date(validFrom),
      validTo: new Date(validTill),
      qrCode,
      passType,
      amount
    });

    await newPass.save();

    res.status(201).json({
      message: "Pass purchased successfully",
      transaction,
      pass: newPass
    });
  } catch (error) {
    console.error("❌ Error in /buy-pass route:", error);  // Log the error details
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
});

module.exports = router;
