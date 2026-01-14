import { useState, useEffect } from "react";

function StaffPanel() {
  const [user, setUser] = useState(null);
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        fetchData();
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  const fetchData = async () => {
    try {
      const [tablesRes, resRes] = await Promise.all([
        fetch(`http://localhost:5000/api/tables`),
        fetch(`http://localhost:5000/api/reservations`),
      ]);

      if (tablesRes.ok) {
        const tablesData = await tablesRes.json();
        setTables(tablesData);
      }

      if (resRes.ok) {
        const resData = await resRes.json();
        // Staff only see pending reservations
        setReservations(resData);
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reservationId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reservations/approve/${reservationId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ staffId: user.id || user._id }),
        }
      );

      if (response.ok) {
        fetchData();
      } else {
        setError("Failed to approve reservation");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const handleReject = async (reservationId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reservations/reject/${reservationId}`,
        {
          method: "PUT",
        }
      );

      if (response.ok) {
        fetchData();
      } else {
        setError("Failed to reject reservation");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const updateTableStatus = async (tableId, newStatus) => {
    try {
      const body = { status: newStatus };
      if (newStatus === "Available" || newStatus === "Needs Cleaning") {
        body.guestName = "";
        body.guestPhone = "";
      }

      const response = await fetch(
        `http://localhost:5000/api/tables/${tableId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      if (response.ok) {
        setTables(
          tables.map((t) => (t._id === tableId ? { ...t, ...body } : t))
        );
      } else {
        setError("Failed to update status");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  if (!user || loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Staff Panel</h2>
        <div className="flex flex-wrap gap-4">
          <p className="text-lg">
            Welcome, <span className="font-semibold">{user.name}</span>
          </p>
          <p className="text-gray-600">Email: {user.email}</p>
          <p className="text-gray-600">Phone: {user.phone}</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-6">Pending Reservations</h3>
        {reservations.filter((r) => r.status === "Pending").length === 0 ? (
          <p className="text-gray-500 italic">No pending reservations.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left">Guest</th>
                  <th className="px-4 py-2 text-left">Phone</th>
                  <th className="px-4 py-2 text-left">Table</th>
                  <th className="px-4 py-2 text-left">Date</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reservations
                  .filter((r) => r.status === "Pending")
                  .map((res) => (
                    <tr key={res._id}>
                      <td className="px-4 py-3">{res.guestName}</td>
                      <td className="px-4 py-3">{res.guestPhone}</td>
                      <td className="px-4 py-3">
                        Table {res.table?.tableNumber}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(res.reservationDate).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 space-x-2">
                        <button
                          onClick={() => handleApprove(res._id)}
                          className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(res._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-6">Restaurant Tables</h3>
        {error && (
          <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">
            {error}
          </div>
        )}

        {tables.length === 0 ? (
          <p className="text-gray-500 italic">No tables found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tables.map((table) => (
              <div
                key={table._id}
                className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-bold">
                      Table {table.tableNumber}
                    </h4>
                    <p className="text-sm text-gray-500">
                      Capacity: {table.capacity} people
                    </p>
                    {(table.status === "Reserved" ||
                      table.status === "Occupied") &&
                      table.guestName && (
                        <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                          <p className="font-semibold text-blue-800">
                            Guest: {table.guestName}
                          </p>
                          <p className="text-blue-600 font-mono text-xs">
                            {table.guestPhone}
                          </p>
                        </div>
                      )}
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold 
                    ${
                      table.status === "Available"
                        ? "bg-green-100 text-green-800"
                        : ""
                    }
                    ${
                      table.status === "Occupied"
                        ? "bg-red-100 text-red-800"
                        : ""
                    }
                    ${
                      table.status === "Reserved"
                        ? "bg-yellow-100 text-yellow-800"
                        : ""
                    }
                    ${
                      table.status === "Needs Cleaning"
                        ? "bg-blue-100 text-blue-800"
                        : ""
                    }
                  `}
                  >
                    {table.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">
                    Update Status:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Available",
                      "Occupied",
                      "Reserved",
                      "Needs Cleaning",
                    ].map((status) => (
                      <button
                        key={status}
                        onClick={() => updateTableStatus(table._id, status)}
                        className={`text-xs px-2 py-1 rounded border transition-colors
                          ${
                            table.status === status
                              ? "bg-gray-800 text-white border-gray-800"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                          }
                        `}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StaffPanel;
