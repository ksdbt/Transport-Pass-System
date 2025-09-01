import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";  // Updated import

export default function Profile() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("view"); // "view", "edit", "password"
  const [formData, setFormData] = useState({});
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const accessToken = localStorage.getItem("accessToken");
        if (!accessToken) {
          navigate("/login");
          return;
        }
        const res = await api.get("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setUser(res.data);
        setFormData({
          username: res.data.username,
          phone: res.data.phone,
          dob: res.data.dob?.split("T")[0],
        });
      } catch (err) {
        console.error("❌ Failed to fetch user", err);
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        navigate("/login");
      }
    };
    fetchUser();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const accessToken = localStorage.getItem("accessToken");
      const res = await api.put("http://localhost:5000/api/auth/me", formData, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setUser(res.data);
      setMode("view");
      alert("✅ Profile updated successfully!");
    } catch (err) {
      console.error("❌ Profile update failed", err);
      alert("Failed to update profile. Try again.");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const accessToken = localStorage.getItem("accessToken");
      await api.put("http://localhost:5000/api/auth/change-password", passwordData, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      alert("✅ Password updated successfully!");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setMode("view");
    } catch (err) {
      console.error("❌ Change password failed", err);
      alert(err.response?.data?.message || "Failed to change password");
    }
  };

  if (!user) return <p className="text-center mt-10">Loading profile...</p>;

  return (
    <div className="max-w-md mx-auto bg-white shadow-lg p-6 rounded-xl mt-10">
      <h2 className="text-xl font-bold mb-4 text-green-700 text-center">
        👤 Profile
      </h2>

      {mode === "view" && (
        <>
          <div className="space-y-2">
            <p>
              <strong>Username:</strong> {user.username}
            </p>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p>
              <strong>Phone:</strong> {user.phone}
            </p>
            <p>
              <strong>Date of Birth:</strong>{" "}
              {new Date(user.dob).toLocaleDateString()}
            </p>
            <p>
              <strong>Role:</strong> {user.role}
            </p>
          </div>

          <div className="flex justify-between mt-6">
            <button
              onClick={() => setMode("edit")}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              ✏️ Edit Profile
            </button>
            <button
              onClick={() => setMode("password")}
              className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
            >
              🔒 Change Password
            </button>
          </div>
        </>
      )}

      {mode === "edit" && (
        <form onSubmit={handleUpdate} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Phone</label>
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
          <div>
            <label className="block text-sm font-medium">Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            />
          </div>
          <div className="flex justify-between mt-4">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              ✅ Save
            </button>
            <button
              type="button"
              onClick={() => setMode("view")}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              ❌ Cancel
            </button>
          </div>
        </form>
      )}

      {mode === "password" && (
        <form onSubmit={handleChangePassword} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">
              Current Password
            </label>
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              className="w-full p-2 border rounded"
              //autoComplete="current-password"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              className="w-full p-2 border rounded"
              //autoComplete="new-password"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">
              Confirm New Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              className="w-full p-2 border rounded"
              //autoComplete="new-password"
              required
            />
          </div>
          <div className="flex justify-between mt-4">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              🔑 Update
            </button>
            <button
              type="button"
              onClick={() => setMode("view")}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              ❌ Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
