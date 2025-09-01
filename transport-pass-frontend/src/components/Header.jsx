import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    // localStorage.removeItem("token");
    // localStorage.removeItem("accessToken");
    localStorage.clear();
    logout();
    setIsOpen(false);
    navigate("/login");
  };

  const isLoggedIn = !!user;

  return (
    <header className="bg-blue-700 text-white shadow">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">
          🚍 Chennai Transport Pass
        </Link>

        {/* ☰ / ✕ Toggle button for mobile */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-white text-2xl focus:outline-none"
        >
          {isOpen ? "✕" : "☰"}
        </button>

        {/* Navigation links */}
        <nav
          className={`absolute md:static top-16 left-0 w-full md:w-auto bg-blue-800 md:bg-transparent z-50 transition-all duration-200 ease-in-out ${
            isOpen ? "block" : "hidden"
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center md:space-x-6 p-4 md:p-0">
            {isLoggedIn && (
              <>
            <Link to="/" onClick={() => setIsOpen(false)} className="py-2">
              Home
            </Link>
            <Link to="/login" onClick={() => setIsOpen(false)} className="py-2">
                  Login
                </Link>
                <Link to="/signup" onClick={() => setIsOpen(false)} className="py-2">
                  Sign Up
                </Link>
              </>
            )}

            
            {isLoggedIn && user.role === "Passenger" && (
              <>
                <Link to="/buy-pass" onClick={() => setIsOpen(false)} className="py-2">
                  Buy Pass
                </Link>
                <Link to="/dashboard" onClick={() => setIsOpen(false)} className="py-2">
                  Dashboard
                </Link>
                <Link to="/history" onClick={() => setIsOpen(false)} className="py-2">
                  History
                </Link>
                <Link to="/transactions" onClick={() => setIsOpen(false)} className="py-2">
                  Transactions
                </Link>
              </>
            )}

              {isLoggedIn && user.role === "Transport Authority Manager" && (
              <>
                <Link to="/manager" onClick={() => setIsOpen(false)} className="py-2">
                  Manager Dashboard
                </Link>
                <Link to="/passes" onClick={() => setIsOpen(false)} className="py-2">
                  All Passes
                </Link>
                <Link to="/transactions" onClick={() => setIsOpen(false)} className="py-2">
                  Transactions
                </Link>
              </>
            )}

            {isLoggedIn && user.role === "Admin" && (
              <>
                <Link to="/admin-dashboard" onClick={() => setIsOpen(false)} className="py-2">
                  Admin Dashboard
                </Link>
                <Link to="/admin/users" onClick={() => setIsOpen(false)} className="py-2">
                  Manage Users
                </Link>
                <Link to="/admin/passes" onClick={() => setIsOpen(false)} className="py-2">
                  View Passes
                </Link>
                <Link to="/admin/transactions" onClick={() => setIsOpen(false)} className="py-2">
                  Transactions
                </Link>
              </>
            )}

            {isLoggedIn && (
              <>
                <Link to="/profile" onClick={() => setIsOpen(false)} className="py-2">
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="py-2 text-red-300 text-left"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}