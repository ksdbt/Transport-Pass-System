import { useEffect, useState, useRef } from "react";
import api from "../api/axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [expandedTxn, setExpandedTxn] = useState(null);
  const [selectedMode, setSelectedMode] = useState("All");
  const accessToken = localStorage.getItem("accessToken");
  const receiptRefs = useRef({});

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get("http://localhost:5000/api/transactions", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setTransactions(res.data.transactions);
      } catch (err) {
        console.error("❌ Failed to load transactions:", err.message);
      }
    };
    fetchTransactions();
  }, [accessToken]);

  const filtered = transactions.filter((txn) =>
    selectedMode === "All" ? true : txn.mode === selectedMode
  );

  const downloadPDF = async (txn) => {
    const element = receiptRefs.current[txn.transactionId];
    if (!element) return;

    // Hide download button before rendering PDF
    const downloadBtn = element.querySelector(".download-button");
    if (downloadBtn) downloadBtn.style.display = "none";
    
    // ✅ Wait for QR image to load (if exists)
  const qrImage = element.querySelector("img");
  if (qrImage && !qrImage.complete) {
    await new Promise((resolve) => {
      qrImage.onload = resolve;
      qrImage.onerror = resolve; // still proceed even if image fails
    });
  }
  
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF();
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${txn.mode}_${txn.passType}_receipt.pdf`);

    // Restore button after PDF generation
    if (downloadBtn) downloadBtn.style.display = "block";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-pink-600 mb-4 text-center">
          💳 Transaction History
        </h1>

        {/* Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {["All", "Bus", "Train", "Metro", "All-in-One"].map((mode) => (
            <button
              key={mode}
              onClick={() => setSelectedMode(mode)}
              className={`px-4 py-1 rounded-full text-sm font-medium border transition ${
                selectedMode === mode
                  ? "bg-pink-600 text-white"
                  : "bg-white text-pink-600 border-pink-600"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
{/* Transaction Cards */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  {filtered.length === 0 ? (
    <p className="col-span-2 text-center text-gray-500">
      No transactions found.
    </p>
  ) : (
    filtered.map((txn, i) => {
      const isOpen = expandedTxn === i;
      return (
        <div
          key={i}
          className="bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer transition-all"
          onClick={() => setExpandedTxn(isOpen ? null : i)}
        >
          {/* --- Collapsed Card Header --- */}
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold text-lg text-green-700">
                ₹{txn.amount}
              </p>
              <p className="text-sm text-gray-600">
                {txn.status === "success" ? "✅" : "❌"} Paid via{" "}
                <strong>{txn.method || txn.mode}</strong>{" "}
                {txn.mode ? `(${txn.mode})` : ""}
                <br />
                {new Date(txn.createdAt).toLocaleString()}
              </p>
            </div>

            {/* Status Badge */}
            <span
              className={`px-2 py-1 text-xs rounded ${
                txn.status === "success"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {txn.status || "N/A"}
            </span>

            <span className="text-sm text-gray-400 ml-2">
              {isOpen ? "▲" : "▼"}
            </span>
          </div>

          {/* --- Expanded Receipt --- */}
          {isOpen && (
            <div
              ref={(el) => (receiptRefs.current[txn.transactionId] = el)}
              className="bg-white p-6 rounded shadow max-w-md w-full text-center mx-auto mt-3"
            >
              <h2 className="text-2xl font-bold text-green-700 mb-2">
                🎫 Transport Pass
              </h2>
              <p>
                <strong>Mode:</strong> {txn.mode || "N/A"}
              </p>
              <p>
                <strong>Method:</strong> {txn.method || "N/A"}
              </p>
              <p>
                <strong>Pass Type:</strong> {txn.passType || "N/A"}
              </p>
              <p>
                <strong>Valid:</strong>{" "}
                {txn.validFrom
                  ? new Date(txn.validFrom).toLocaleDateString()
                  : "N/A"}{" "}
                →{" "}
                {txn.validTill
                  ? new Date(txn.validTill).toLocaleDateString()
                  : "N/A"}
              </p>
              <p>
                <strong>Price:</strong> ₹{txn.amount}
              </p>

              {txn.qrCode && (
                <img
                  src={txn.qrCode}
                  alt="QR"
                  className="mt-4 mx-auto w-36 h-36 border rounded"
                />
              )}

              {/* PDF Download */}
              <button
                className="download-button mt-4 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadPDF(txn);
                }}
              >
                📥 Download Receipt
              </button>
            </div>
          )}
        </div>
      );
    })
  )}
</div>

      </div>
    </div>
  );
}
