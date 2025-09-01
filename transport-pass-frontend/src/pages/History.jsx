import { useEffect, useState } from "react";
import api from "../api/axios";  
//import Header from "../components/Header";

const MODES = ["All", "Bus", "Train", "Metro", "All-in-One"];

export default function History() {
  const [active, setActive] = useState([]);
  const [expired, setExpired] = useState([]);
  const [selectedMode, setSelectedMode] = useState("All");
  const [showExpired, setShowExpired] = useState(false);
  const [expandedPass, setExpandedPass] = useState(null);
  const accessToken = localStorage.getItem("accessToken");


  useEffect(() => {
    const fetchPasses = async () => {
      try {
      const res = await api.get("/history/passes");
      setActive(res.data.active);
      setExpired(res.data.expired);
    } catch (err) {
      console.error("❌ Error fetching pass history:", err.response?.data || err.message);
    }
  };

    fetchPasses();
  }, [accessToken]);

  const filtered = (passes) =>
    selectedMode === "All" ? passes : passes.filter((p) => p.mode === selectedMode);

  const renderPassCard = (pass, index) => {
    const isOpen = expandedPass === index;
    return (
      <div
        key={index}
        className="bg-white shadow-md rounded p-4 hover:shadow-lg transition cursor-pointer"
        onClick={() => setExpandedPass(isOpen ? null : index)}
      >
        <div className="flex justify-between items-center">
          <div>
            <p className="font-semibold text-blue-700">{pass.mode}</p>
            <p className="text-sm">{pass.startLocation} → {pass.endLocation}</p>
            <p className="text-sm">🎫 {pass.passType || "N/A"}</p>
            <p className="text-sm">📅 {pass.validFrom?.slice(0,10)} → {pass.validTo?.slice(0,10)}</p>
          </div>
          {/* <span className="text-sm text-gray-500">{isOpen ? "▲" : "▼"}</span> */}
        </div>

        {/* {isOpen && pass.qrCode && (
          <div className="mt-4">
            <img src={pass.qrCode} alt="QR Code" className="w-32 h-32 mx-auto border" />
          </div>
        )} */}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* <Header /> */}
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-purple-700 text-center mb-4">🕔 Travel Pass History</h1>

        {/* Mode Filter Tabs */}
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {MODES.map((mode) => (
            <button
              key={mode}
              onClick={() => setSelectedMode(mode)}
              className={`px-3 py-1 rounded-full border ${
                selectedMode === mode
                  ? "bg-purple-600 text-white"
                  : "bg-white text-gray-700"
              } hover:bg-purple-500 hover:text-white`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Toggle Active/Expired */}
        <div className="text-center mb-6">
          <button
            onClick={() => setShowExpired(!showExpired)}
            className="text-sm underline text-purple-700"
          >
            {showExpired ? "⬅ Show Active History" : "📜 Show Expired History"}
          </button>
        </div>

        {/* Pass Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered(showExpired ? expired : active).length === 0 ? (
            <p className="col-span-2 text-center text-gray-500">No {showExpired ? "expired" : "active"} passes found.</p>
          ) : (
            filtered(showExpired ? expired : active).map(renderPassCard)
          )}
        </div>
      </div>
    </div>
  );
}
