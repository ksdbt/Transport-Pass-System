import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import api from "../api/axios";  // Updated import

function BuyPass() {
  const [mode, setMode] = useState("Bus");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [passType, setPassType] = useState("One Day");
  const [validFrom, setValidFrom] = useState("");
  const [validTill, setValidTill] = useState("");
 
  // 🔑 Payment states
  const [paymentMethod, setPaymentMethod] = useState("Stripe");
  const [upiApp, setUpiApp] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.role !== "Passenger") {
      alert("Access denied");
      window.location.href = "/";
    }
  }, []);

  // ------------------ Location Lists ------------------ //
  const busOptions = [
    { value: "CMBT", label: "CMBT (Koyambedu)" },
    { value: "T Nagar", label: "T Nagar" },
    { value: "Guindy", label: "Guindy" },
    { value: "Tambaram", label: "Tambaram" },
    { value: "Velachery", label: "Velachery" },
    { value: "Saidapet", label: "Saidapet" },
    { value: "Moolakadai", label: "Moolakadai" },
    { value: "Porur", label: "Porur" },
    { value: "Anna Nagar", label: "Anna Nagar" },
    { value: "Pallavaram", label: "Pallavaram" },
    { value: "Chromepet", label: "Chromepet" },
    { value: "Chennai Central", label: "Chennai Central" },
  ];

  const trainOptions = [
    { value: "Chennai Central", label: "Chennai Central" },
    { value: "Egmore", label: "Egmore" },
    { value: "Tambaram", label: "Tambaram" },
    { value: "Avadi", label: "Avadi" },
    { value: "Mambalam", label: "Mambalam" },
    { value: "Perambur", label: "Perambur" },
    { value: "Park Town", label: "Park Town" },
    { value: "Chromepet", label: "Chromepet" },
  ];

  const metroOptions = [
    { value: "Airport", label: "Airport" },
    { value: "Alandur", label: "Alandur" },
    { value: "Ashok Nagar", label: "Ashok Nagar" },
    { value: "Central", label: "Central" },
    { value: "Guindy", label: "Guindy" },
    { value: "Saidapet", label: "Saidapet" },
    { value: "Vadapalani", label: "Vadapalani" },
    { value: "High Court", label: "High Court" },
    { value: "Thirumangalam", label: "Thirumangalam" },
  ];

  // ------------------ Helpers ------------------ //
  const calculateValidTill = (startDate, type) => {
    if (!startDate) return "";
    const date = new Date(startDate);
    if (type === "Weekly") date.setDate(date.getDate() + 6);
    else if (type === "Monthly") date.setDate(date.getDate() + 29);
    return date.toISOString().split("T")[0];
  };

  const getOptions = () => {
    if (mode === "Bus") return busOptions;
    if (mode === "Train") return trainOptions;
    if (mode === "Metro") return metroOptions;
    return [];
  };

  const getDistance = (start, end) => {
    if (!start || !end || start === end) return 2;
    const all = getOptions().map((opt) => opt.value);
    const fromIndex = all.indexOf(start);
    const toIndex = all.indexOf(end);
    return Math.abs(fromIndex - toIndex) * 2 || 4;
  };

  const calculatePrice = () => {
    if (mode === "All-in-One") {
      if (passType === "One Day") return 100;
      if (passType === "Weekly") return 400;
      if (passType === "Monthly") return 1000;
    }
    const baseFare = 10;
    const distance = getDistance(from, to);
    let cost = baseFare * distance;
    if (passType === "Weekly") cost *= 5;
    if (passType === "Monthly") cost *= 20;
    return Math.max(Math.round(cost), 10);
  };

  // ------------------ Form Submit ------------------ //
  const handleSubmit = async (e) => {
    e.preventDefault();
  const accessToken = localStorage.getItem("accessToken");
if (!accessToken) return alert("You are not logged in");

const finalPrice = calculatePrice();
if (!mode || !passType || !validFrom || !validTill || !finalPrice) {
  return alert("Missing required fields");
}

const passDetails = {
  amount: finalPrice,
  mode,
  startLocation: mode === "All-in-One" ? "All Zones" : from,
  endLocation: mode === "All-in-One" ? "All Zones" : to,
  validFrom,
  validTill,
  passType,
  method: paymentMethod === "UPI" ? upiApp : paymentMethod,
};

try {
  if (paymentMethod === "Stripe") {
    await api.post(
      "http://localhost:5000/api/payment/create-session",
      { price: finalPrice },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
  } else {
    alert(`✅ Mock payment successful via ${passDetails.method}`);
  }

  const buyRes = await api.post(
    "http://localhost:5000/api/payment/buy-pass",
    passDetails,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  alert("🎉 " + buyRes.data.message);
  navigate("/dashboard");
} catch (err) {
  console.log("❌ Pass creation failed:", err.response?.data || err.message);
  alert(
    "❌ Payment or pass creation failed: " +
      (err.response?.data?.message || "Unknown error")
  );
}

  };

  // ------------------ JSX ------------------ //
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex flex-col items-center py-10 px-4">
        <h2 className="text-3xl font-bold text-blue-700 mb-6 text-center">
          🚌 Buy Transport Pass
        </h2>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded shadow-md w-full max-w-md space-y-4"
        >
          {/* Mode Selection */}
          <select
            className="w-full border p-2 rounded"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setFrom("");
              setTo("");
            }}
          >
            <option>Bus</option>
            <option>Train</option>
            <option>Metro</option>
            <option>All-in-One</option>
          </select>

          {/* Location Selection */}
          {mode !== "All-in-One" && (
            <>
              <Select
                options={getOptions()}
                isSearchable
                placeholder="From Location"
                value={getOptions().find((opt) => opt.value === from) || null}
                onChange={(opt) => setFrom(opt.value)}
              />
              <Select
                options={getOptions()}
                isSearchable
                placeholder="To Location"
                value={getOptions().find((opt) => opt.value === to) || null}
                onChange={(opt) => setTo(opt.value)}
              />
            </>
          )}

          {/* Pass Type */}
          <select
            className="w-full border p-2 rounded"
            value={passType}
            onChange={(e) => {
              setPassType(e.target.value);
              if (validFrom) {
                setValidTill(calculateValidTill(validFrom, e.target.value));
              }
            }}
          >
            <option>One Day</option>
            <option>Weekly</option>
            <option>Monthly</option>
          </select>

          {/* Date Picker */}
          <input
            type="date"
            className="w-full border p-2 rounded"
            value={validFrom}
            onChange={(e) => {
              setValidFrom(e.target.value);
              setValidTill(calculateValidTill(e.target.value, passType));
            }}
            required
          />

          {validTill && (
            <p className="text-center text-sm text-gray-700">
              📅 Valid from: <strong>{validFrom}</strong> <br />
              📆 Valid till: <strong>{validTill}</strong>
            </p>
          )}

          {/* Price */}
          {(mode === "All-in-One" || (from && to)) && (
            <p className="text-center font-semibold text-green-700">
              💰 Price: ₹{calculatePrice()}
            </p>
          )}

          {/* Payment Method */}
          <select
            className="w-full border p-2 rounded"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option>Stripe</option>
            <option>UPI</option>
            <option>Wallet</option>
          </select>

          {/* UPI Sub-options */}
          {paymentMethod === "UPI" && (
            <select
              className="w-full border p-2 rounded"
              value={upiApp}
              onChange={(e) => setUpiApp(e.target.value)}
              required
            >
              <option value="">Select UPI App</option>
              <option>Google Pay</option>
              <option>PhonePe</option>
              <option>Paytm</option>
            </select>
          )}

          {/* Submit */}
          <button className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700">
            {paymentMethod === "Stripe"
              ? "Pay with Stripe"
              : "Confirm Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BuyPass;
