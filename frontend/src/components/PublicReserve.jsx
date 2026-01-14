import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function PublicReserve() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    tableId: "",
    guestName: "",
    guestPhone: "",
    reservationDate: "",
  });

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/tables");
      if (response.ok) {
        const data = await response.json();
        // Only show available tables
        setTables(data.filter((t) => t.status === "Available"));
      } else {
        setError("Failed to load tables");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.tableId) {
      setError("Please select a table");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSuccess(
          "Reservation requested successfully! Staff will review it and we will call you once it is approved."
        );
        setFormData({
          tableId: "",
          guestName: "",
          guestPhone: "",
          reservationDate: "",
        });
        fetchTables(); // Refresh table list
      } else {
        const data = await response.json();
        setError(data.message || "Failed to submit reservation");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  if (loading) return <div className="p-8 text-center text-xl">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-blue-600 mb-2">
            Reserve a Table
          </h1>
          <p className="text-gray-600">
            Choose an available table and fill in your details.
          </p>
        </div>

        <div className="flex justify-end mb-4">
          <Link
            to="/login"
            className="text-blue-500 hover:text-blue-700 font-medium"
          >
            Staff Login →
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 text-green-700 p-4 rounded-md mb-4">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Table List */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Select a Table</h2>
            <div className="grid grid-cols-2 gap-4">
              {tables.length === 0 ? (
                <p className="col-span-2 text-gray-500 italic">
                  No tables currently available.
                </p>
              ) : (
                tables.map((table) => (
                  <div
                    key={table._id}
                    onClick={() =>
                      setFormData({ ...formData, tableId: table._id })
                    }
                    className={`cursor-pointer p-4 border rounded-lg transition-all ${
                      formData.tableId === table._id
                        ? "border-blue-500 bg-blue-50 shadow-md ring-2 ring-blue-500"
                        : "border-gray-200 hover:border-blue-300 bg-white"
                    }`}
                  >
                    <div className="font-bold text-lg">
                      Table {table.tableNumber}
                    </div>
                    <div className="text-sm text-gray-500">
                      Seats: {table.capacity}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Reservation Form */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold mb-6">Your Information</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.guestName}
                  onChange={(e) =>
                    setFormData({ ...formData, guestName: e.target.value })
                  }
                  className="w-full border-gray-300 border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.guestPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, guestPhone: e.target.value })
                  }
                  className="w-full border-gray-300 border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.reservationDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        reservationDate: e.target.value,
                      })
                    }
                    className="w-full border-gray-300 border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={!formData.tableId}
                className={`w-full py-3 px-4 rounded-md text-white font-bold transition-colors ${
                  !formData.tableId
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                Request Reservation
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicReserve;
