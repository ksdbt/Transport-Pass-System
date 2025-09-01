import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function ResetPassword() {
  const {token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();

    // ✅ Password validations
    if (newPassword !== confirmPassword) {
      alert("❌ Passwords do not match!");
      return;
    }
    if (newPassword.length < 6) {
      alert("❌ Password must be at least 6 characters");
      return;
    }

    try {
      await api.post(
        `http://localhost:5000/api/auth/reset-password/${token}`,
        { newPassword,
          confirmPassword,
         }
      );

      alert("✅ Password reset successful! Please log in.");
      navigate("/login");
    } catch (err) {
      console.error("Reset failed", err.response?.data || err.message);
      alert(err.response?.data?.message || "Reset failed. Try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-6 rounded shadow max-w-sm w-full">
        <h1 className="text-xl font-bold mb-4 text-center text-blue-700">
          Reset Password
        </h1>

        <form onSubmit={handleReset} className="space-y-4">
          {/* New Password */}
          <div className="flex items-center border rounded">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              className="w-full p-2 rounded-l"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="px-3 text-sm text-gray-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {/* Confirm Password */}
          <input
            type="password"
            placeholder="Confirm New Password"
            className="w-full p-2 border rounded"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
          >
            ✅ Reset Password
          </button>
        </form>
      </div>
    </div>
  );
}
