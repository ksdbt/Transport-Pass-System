import { useEffect, useState } from "react";
import api from "../api/axios";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
const MODES = ["All", "Bus", "Train", "Metro", "All-in-One"];

function Dashboard() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState([]);
  const [expired, setExpired] = useState([]);
  const [selectedMode, setSelectedMode] = useState("All");
  const [showExpired, setShowExpired] = useState(false);
  const [expandedPass, setExpandedPass] = useState(null);
  const accessToken = localStorage.getItem("accessToken");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me"); // fetch current user info
        setUser(res.data);
      } catch (err) {
        console.error("Error fetching user", err);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        const res = await api.get("/history/passes");
        setActive(res.data.active);
        setExpired(res.data.expired);
      } catch (err) {
        console.error(
          "❌ Error fetching passes",
          err.response?.data || err.message
        );
      }
    };

    if (accessToken) fetchPasses(); // Only call if token exists
  }, [accessToken]);

  const filteredPasses = (passes) =>
    selectedMode === "All"
      ? passes
      : passes.filter((p) => p.mode === selectedMode);

  const downloadPDF = async (pass) => {
    const pdf = new jsPDF();
    const element = document.getElementById(`pass-pdf-content-${pass._id}`);
    if (!element) return;

    // Hide the download button before rendering the PDF
    const downloadBtn = element.querySelector(".download-button");
    if (downloadBtn) downloadBtn.style.display = "none";

    // Wait for the QR image to load (if it exists)
    const qrImage = element.querySelector("img");
    if (qrImage && !qrImage.complete) {
      await new Promise((resolve) => {
        qrImage.onload = resolve;
        qrImage.onerror = resolve; // Proceed even if image fails to load
      });
    }

    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${pass.mode}_${pass.passType}_pass.pdf`);

    // Restore the download button after PDF generation
    if (downloadBtn) downloadBtn.style.display = "block";
  };

  const renderPassCard = (pass, index) => {
    const isOpen = expandedPass === index;

    return (
      <div
        key={index}
        className="bg-white shadow-md rounded p-4 hover:shadow-lg transition"
        onClick={() => setExpandedPass(isOpen ? null : index)}
      >
        <div className="flex justify-between items-center cursor-pointer">
          <div>
            <p className="font-semibold text-blue-700">{pass.mode}</p>
            <p className="text-sm text-gray-600">
              {pass.startLocation} → {pass.endLocation}
            </p>
            <p className="text-sm">🎫 {pass.passType || "N/A"}</p>
            <p className="text-sm">
              📅 {pass.validFrom?.slice(0, 10)} → {pass.validTo?.slice(0, 10)}
            </p>
            {/* Display Price */}
            <p className="text-sm">
              <strong>Price:</strong> ₹{pass.amount || "N/A"}
            </p>
          </div>
          <span className="text-sm text-gray-400">{isOpen ? "▲" : "▼"}</span>
        </div>

        {isOpen && (
          <div className="text-center">
            <div
              id={`pass-pdf-content-${pass._id}`}
              className="bg-white p-6 rounded shadow max-w-md w-full text-center mx-auto"
            >
              <h2 className="text-2xl font-bold text-green-700 mb-2">
                🎫 Transport Pass
              </h2>
              <p>
                <strong>Mode:</strong> {pass.mode}
              </p>
              <p>
                <strong>Route:</strong> {pass.startLocation || "N/A"} ➡{" "}
                {pass.endLocation || "N/A"}
              </p>
              <p>
                <strong>Pass Type:</strong> {pass.passType}
              </p>
              <p>
                <strong>Valid:</strong> {pass.validFrom?.slice(0, 10)} →{" "}
                {pass.validTo?.slice(0, 10)}
              </p>
              {/* Price in PDF Content */}
              <p>
                <strong>Price:</strong> ₹{pass.amount || "N/A"}
              </p>

              {pass.qrCode && (
                <img
                  src={pass.qrCode}
                  alt="QR Code"
                  className="mt-4 mx-auto w-36 h-36 border rounded"
                />
              )}

              {/* <p className="mt-2 text-sm text-gray-500">✅ Receipt will be downloaded automatically</p> */}
            </div>

            <button
              onClick={() => downloadPDF(pass)}
              className="mt-3 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800"
            >
              📥 Download PDF
            </button>
          </div>
        )}
      </div>
    );
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-purple-700 text-center mb-4">
          Welcome, {user.username} ({user.role})
        </h1>

        {user.role === "Admin" && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Admin Panel</h2>
            {/* Add Admin-specific controls here */}
            <p className="mb-6 text-gray-600">
              Use the links above to manage users, view passes, and check
              transactions.
            </p>

            <div className="space-y-3 text-sm text-gray-700">
              <p>📋 Total Users: (coming soon)</p>
              <p>🎫 Total Passes Issued: (coming soon)</p>
              <p>💳 Total Revenue: ₹ (coming soon)</p>
            </div>
          </div>
        )}

        {user.role === "Transport Authority Manager" && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Manager Dashboard</h2>
            {/* Add Manager-specific controls here */}
          </div>
        )}

        {user.role === "Passenger" && (
          <>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => (window.location.href = "/buy-pass")}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                ➕ Buy New Pass
              </button>
            </div>

            {/* Mode Filters */}
            <div className="flex flex-wrap gap-2 mb-4 justify-center">
              {MODES.map((mode) => (
                <button
                  key={mode}
                  onClick={() => setSelectedMode(mode)}
                  className={`px-3 py-1 rounded-full border ${
                    selectedMode === mode
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700"
                  } hover:bg-blue-500 hover:text-white`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Toggle Active/Expired */}
            <div className="text-center mb-4">
              <button
                onClick={() => setShowExpired(!showExpired)}
                className="text-sm underline text-blue-700"
              >
                {showExpired
                  ? "⬅ Show Active Passes"
                  : "🕔 Show Expired Passes"}
              </button>
            </div>

            {/* Pass List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPasses(showExpired ? expired : active).length === 0 ? (
                <p className="col-span-2 text-center text-gray-500">
                  No {showExpired ? "expired" : "active"} passes.
                </p>
              ) : (
                filteredPasses(showExpired ? expired : active).map(
                  renderPassCard
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
