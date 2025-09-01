import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {jwtDecode} from "jwt-decode";

export default function Home() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      try {
        const decoded = jwtDecode(accessToken);
        setUser(decoded);
        navigate("/"); // Redirect logged-in users immediately
      } catch (err) {
        console.error("Invalid token:", err);
        setUser(null);
      }
    }
  }, [navigate]);

  if (user) {
    // Show landing page if not logged in
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4 text-center">
        <h1 className="text-3xl font-bold text-blue-700 mb-4">
          🚍 Welcome to Chennai Transport Pass System
        </h1>
        <p className="text-gray-600 mb-4">
          Get started with secure, digital travel across Bus, Train, Metro – all in one place!
        </p>
        <div className="space-x-4">
          <a href="/login" className="text-blue-600 underline font-medium">Log in</a>
          <br /> or <br />
          <a href="/signup" className="text-blue-600 underline font-medium">Create an account</a>
        </div>
      </div>
    );
  }

  // If user exists, UI won't show here due to navigate, but just in case:
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4 text-center">
      <h1 className="text-3xl font-bold text-blue-700 mb-6">
        👋 Welcome, {user.role}!
      </h1>
      <p className="text-gray-600 mb-6">What would you like to do today?</p>

      {user.role === "Passenger" ? (
        <div className="flex gap-6">
          <button
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded text-lg shadow"
            onClick={() => navigate("/buy-pass")}
          >
            🛒 Buy Pass
          </button>
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded text-lg shadow"
            onClick={() => navigate("/dashboard")}
          >
            📊 View Dashboard
          </button>
        </div>
      ) : (
        <div>
          <p className="text-gray-700">You are logged in as <strong>{user.role}</strong>.</p>
          <p className="mt-2">
            Go to{" "}
            <a href="/dashboard" className="text-blue-600 underline font-medium">
              your dashboard
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
