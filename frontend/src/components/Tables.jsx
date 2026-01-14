import { useState, useEffect } from "react";

function Tables() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTable, setEditingTable] = useState(null);

  const [formData, setFormData] = useState({
    tableNumber: "",
    capacity: "",
    status: "Available",
    guestName: "",
    guestPhone: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const tablesRes = await fetch("http://localhost:5000/api/tables");

      if (tablesRes.ok) {
        setTables(await tablesRes.json());
      } else {
        setError("Failed to fetch tables");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingTable
      ? `http://localhost:5000/api/tables/${editingTable._id}`
      : "http://localhost:5000/api/tables";
    const method = editingTable ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowForm(false);
        setEditingTable(null);
        setFormData({
          tableNumber: "",
          capacity: "",
          status: "Available",
          guestName: "",
          guestPhone: "",
        });
        fetchData();
      } else {
        const data = await res.json();
        setError(data.message || "Operation failed");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const handleEdit = (table) => {
    setEditingTable(table);
    setFormData({
      tableNumber: table.tableNumber,
      capacity: table.capacity,
      status: table.status,
      guestName: table.guestName || "",
      guestPhone: table.guestPhone || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/tables/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchData();
    } catch (err) {
      setError("Network error");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Table Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingTable(null);
            setFormData({
              tableNumber: "",
              capacity: "",
              status: "Available",
              guestName: "",
              guestPhone: "",
            });
          }}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          {showForm ? "Cancel" : "Add Table"}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{error}</div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-gray-50 p-4 rounded border"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Table Number
              </label>
              <input
                type="text"
                value={formData.tableNumber}
                onChange={(e) =>
                  setFormData({ ...formData, tableNumber: e.target.value })
                }
                className="w-full border p-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Capacity</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({ ...formData, capacity: e.target.value })
                }
                className="w-full border p-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full border p-2 rounded"
              >
                <option value="Available">Available</option>
                <option value="Occupied">Occupied</option>
                <option value="Reserved">Reserved</option>
                <option value="Needs Cleaning">Needs Cleaning</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Guest Name
              </label>
              <input
                type="text"
                value={formData.guestName}
                onChange={(e) =>
                  setFormData({ ...formData, guestName: e.target.value })
                }
                className="w-full border p-2 rounded"
                placeholder="Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Guest Phone
              </label>
              <input
                type="text"
                value={formData.guestPhone}
                onChange={(e) =>
                  setFormData({ ...formData, guestPhone: e.target.value })
                }
                className="w-full border p-2 rounded"
                placeholder="Phone"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600"
          >
            {editingTable ? "Update Table" : "Save Table"}
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Capacity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Guest
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tables.map((table) => (
              <tr key={table._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {table.tableNumber}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {table.capacity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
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
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {table.guestName ? (
                    <div>
                      <div className="font-medium text-gray-900">
                        {table.guestName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {table.guestPhone}
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-400">None</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(table)}
                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(table._id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Tables;
