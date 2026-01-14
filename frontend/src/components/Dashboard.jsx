import { useState, useEffect } from "react";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ tables: 0, staff: 0, available: 0 });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        localStorage.removeItem("user");
      }
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [tablesRes, staffRes] = await Promise.all([
        fetch("http://localhost:5000/api/tables"),
        fetch("http://localhost:5000/api/auth/users"),
      ]);

      if (tablesRes.ok && staffRes.ok) {
        const tables = await tablesRes.json();
        const users = await staffRes.json();
        setStats({
          tables: tables.length,
          staff: users.filter((u) => u.role === "staff").length,
          available: tables.filter((t) => t.status === "Available").length,
        });
      }
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Welcome to Admin Dashboard</h2>
        <p className="text-lg">
          Logged in as: <span className="font-semibold">{user.name}</span> (
          {user.email})
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-500 text-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold opacity-80">Total Tables</h3>
          <p className="text-4xl font-bold">{stats.tables}</p>
        </div>
        <div className="bg-green-500 text-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold opacity-80">Available Tables</h3>
          <p className="text-4xl font-bold">{stats.available}</p>
        </div>
        <div className="bg-purple-500 text-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold opacity-80">Total Staff</h3>
          <p className="text-4xl font-bold">{stats.staff}</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
