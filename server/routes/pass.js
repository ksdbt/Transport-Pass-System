const express = require("express");
const router = express.Router();
const QRCode = require("qrcode");
const Pass = require("../models/Pass");
const { auth, checkRole } = require("../middlewares/auth");

// POST /api/pass/buy
router.post("/buy", auth, async (req, res) => {
  const { mode, startLocation, endLocation, passType } = req.body;

  if (!mode || !startLocation || !endLocation || !passType)
    return res.status(400).json({ message: "All fields are required" });

  try {
    const validFrom = new Date();
    const validTo = new Date();
    validTo.setDate(validFrom.getDate() + 30); // valid for 30 days

    // Initialize price to 0
    let price = 0;

    // Price logic for different modes
    if (mode === "All-in-One") {
      if (passType === "One Day") price = 100;
      if (passType === "Weekly") price = 400;
      if (passType === "Monthly") price = 1000;
    } else {
      // Assuming base fare logic for bus, train, metro
      const baseFare = 10;

      // Distance calculation logic
      // This is a simple example assuming the startLocation and endLocation are array indices
      // Replace this with proper logic if using real coordinates or more accurate locations
      const allLocations = {
        Bus: ["T Nagar", "Guindy", "Tambaram", "Velachery"],
        Train: ["Chennai Central", "Egmore", "Tambaram", "Mambalam"],
        Metro: ["Airport", "Ashok Nagar", "Guindy", "Washermanpet"]
      };

      const startIdx = allLocations[mode].indexOf(startLocation);
      const endIdx = allLocations[mode].indexOf(endLocation);
      const distance = Math.abs(startIdx - endIdx); // Calculate distance between start and end locations

      price = baseFare * distance; // Price is multiplied by distance

      if (passType === "Weekly") price *= 5;
      if (passType === "Monthly") price *= 20;
    }

    // Add the calculated price to the pass data
    const passData = {
      userId: req.user.id,
      mode,
      startLocation,
      endLocation,
      validFrom,
      validTo,
      passType,
      amount: price, // Add price to pass data
    };

    // Generate QR code with price included
    const qrText = `Pass for ${req.user.id}, Mode: ${mode}, From: ${startLocation}, To: ${endLocation}, ValidTill: ${validTo}, Price: ₹${price}`;
    const qrCode = await QRCode.toDataURL(qrText);
    passData.qrCode = qrCode;

    // Save the pass data into the database
    const newPass = new Pass(passData);
    await newPass.save();

    // Respond with the created pass and a success message
    res.status(201).json({ message: "Pass created", pass: newPass });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating pass" });
  }
});

// Example protected route for Admin only
router.post("/admin-only", auth, checkRole("Admin"), (req, res) => {
  res.json({ message: "✅ Only admins can see this" });
});

module.exports = router;
