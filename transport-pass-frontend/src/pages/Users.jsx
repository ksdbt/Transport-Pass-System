import React, { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const accessToken = localStorage.getItem("accessToken");

  // Wrap fetchUsers in useCallback
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/users", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err.response?.data || err.message);
      alert("❌ Could not load users");
    } finally {
      setLoading(false);
    }
  }, [accessToken]); // accessToken dependency here

  // Change user role
  const changeRole = async (id, newRole) => {
    try {
      await api.put(
        `/users/${id}/role`,
        { role: newRole },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      fetchUsers(); // refresh user list after change
    } catch (err) {
      console.error("Role update failed", err);
      alert("❌ Could not update role");
    }
  };

  // Delete user
  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/users/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      fetchUsers(); // refresh user list after delete
    } catch (err) {
      console.error("Delete failed", err);
      alert("❌ Could not delete user");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]); 

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-blue-700 text-center">👥 Manage Users</h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="text-center text-gray-500">No users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse border border-gray-300">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-gray-300 px-4 py-2 text-left">Username</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Email</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Role</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-100">
                  <td className="border border-gray-300 px-4 py-2">{user.username}</td>
                  <td className="border border-gray-300 px-4 py-2">{user.email}</td>
                  <td className="border border-gray-300 px-4 py-2">
                    <select
                      value={user.role}
                      onChange={(e) => changeRole(user._id, e.target.value)}
                      className="border border-gray-400 rounded px-2 py-1"
                    >
                      <option value="Passenger">Passenger</option>
                      <option value="TransportManager">Transport Authority Manager</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    <button
                      onClick={() => deleteUser(user._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
