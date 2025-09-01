import { useEffect, useState } from "react";
import api from "../api/axios";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPasses: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch admin stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p>Loading stats...</p>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded shadow text-center">
          <p className="text-gray-500">📋 Total Users</p>
          <p className="text-3xl font-semibold">{stats.totalUsers}</p>
        </div>
        <div className="bg-white p-6 rounded shadow text-center">
          <p className="text-gray-500">🎫 Total Passes Issued</p>
          <p className="text-3xl font-semibold">{stats.totalPasses}</p>
        </div>
        <div className="bg-white p-6 rounded shadow text-center">
          <p className="text-gray-500">💳 Total Revenue</p>
          <p className="text-3xl font-semibold">₹{stats.totalRevenue}</p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
