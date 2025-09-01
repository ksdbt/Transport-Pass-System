import { useState } from "react";
import api from "../api/axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const res = await api.post("http://localhost:5000/api/auth/forgot-password", { email });
    alert("✅ Reset link generated! Check console or below.");
    setResetLink(res.data.resetLink);
  } catch (err) {
    console.error("❌ Forgot password error", err.response?.data || err.message);
    alert(err.response?.data?.message || "Something went wrong.");
  }
};

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-6 rounded shadow max-w-sm w-full">
        <h1 className="text-xl font-bold mb-4 text-center text-blue-700">Forgot Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            className="w-full p-2 border rounded"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
          >
            Send Reset Link
          </button>
        </form>
        <br></br>
{resetLink && (
  <p className="mt-4 text-sm text-gray-700 break-words">
    🔗 Reset Link:{" "}
    <a href={resetLink} className="text-blue-600 hover:underline">
      {resetLink}
    </a>
  </p>
)}

      </div>
    </div>
  );
}
