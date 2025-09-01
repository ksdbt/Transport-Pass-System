import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";  // Updated import

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    dob: "",
    role: "Passenger",
  });
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Stronger password validation (8+ chars, uppercase, lowercase, number, special char)
  const isPasswordValid = (password) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(password);
  };
const handleSignup = async (e) => {
  e.preventDefault();
  const { username, email, password, confirmPassword, phone, dob, role } = formData;

  // ✅ Validation
  if (!username || !email || !password || !confirmPassword || !phone || !dob || !role) {
    setError("⚠️ Please fill all fields");
    return;
  }
  if (password !== confirmPassword) {
    setError("⚠️ Passwords do not match");
    return;
  }
  if (!isPasswordValid(password)) {
    setError("⚠️ Password must be at least 8 characters long");
    return;
  }

  try {
    const res = await api.post("http://localhost:5000/api/auth/signup", formData);

    // 🔑 Save token + user
    localStorage.setItem("accessToken", res.data.accessToken);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    alert("🎉 Signup successful! Redirecting...");
    navigate("/"); // ✅ Auto-redirect to homepage
  } catch (err) {
    console.error("❌ Signup failed", err.response?.data || err.message);
    setError(err.response?.data?.message || "Signup failed. Try again.");
  }
};


  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-6 rounded shadow max-w-sm w-full">
        <h1 className="text-2xl font-bold mb-4 text-center text-green-700">
          Sign Up
        </h1>

        {error && (
          <p className="text-red-500 text-sm mb-2 text-center">{error}</p>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium">Username</label>
            <input
              name="username"
              className="w-full p-2 border rounded"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              className="w-full p-2 border rounded"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium">Password</label>
            <div className="flex items-center border rounded">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className="w-full p-2 rounded-l"
                placeholder="••••••••"
                value={formData.password}
                //autocomplete="new-password"
                onChange={handleChange}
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
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium">
              Confirm Password
            </label>
            <div className="flex items-center border rounded">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                className="w-full p-2 rounded-l"
                placeholder="••••••••"
                value={formData.confirmPassword}
                //autocomplete="new-password"
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="px-3 text-sm text-gray-600"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium">Phone Number</label>
          
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              pattern="[0-9]{10}" // ✅ allows only 10 digits
              maxLength="10"
              required
            />
            <small className="text-gray-500">
              Enter 10-digit mobile number
            </small>
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-sm font-medium">Date of Birth</label>
            <input
              type="date"
              name="dob"
              className="w-full p-2 border rounded"
              value={formData.dob}
              onChange={handleChange}
              required
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium">Role</label>
            <select
              name="role"
              className="w-full p-2 border rounded"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="Passenger">Passenger</option>
              <option value="TransportManager">
                Transport Authority Manager
              </option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
          >
            Sign Up
          </button>
        </form>

        <p className="mt-4 text-sm text-center text-gray-600">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-green-600 hover:underline font-medium"
          >
            Log In
          </a>
        </p>
      </div>
    </div>
  );
}
