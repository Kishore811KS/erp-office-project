import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminPermissionApproval = () => {
  const adminName = localStorage.getItem("user_name") || "";
  const [tableData, setTableData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchPermissionLeaves = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/permission_leave/");
      setTableData(res.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  useEffect(() => {
    fetchPermissionLeaves();
  }, []);

  const handleStatusChange = async (id, value) => {
    const item = tableData.find((entry) => entry.id === id);
    const updateData = new FormData();
    updateData.append("status", value);
    updateData.append("action_by", adminName);

    if (item.leave_type === "leave") {
      updateData.append("leave_type", "leave");
      updateData.append("leave_duration", item.leave_duration || item.permission_type);
    } else {
      updateData.append("leave_type", "permission");
      updateData.append("permission_type", item.permission_type || item.leave_duration);
    }

    updateData.append("start_time", item.start_time || "");
    updateData.append("end_time", item.end_time || "");
    updateData.append("reason", item.reason || "Sick");

    try {
      await axios.put(`http://localhost:5000/api/permission_leave/${id}`, updateData);
      fetchPermissionLeaves();
    } catch (err) {
      console.error("Status update failed", err);
    }
  };

  const getStatusCounts = () => {
    const statusCounts = { total: 0, pending: 0, approved: 0, rejected: 0 };
    tableData.forEach((entry) => {
      statusCounts.total += 1;
      statusCounts[entry.status] += 1;
    });
    return statusCounts;
  };

  const filteredData = tableData.filter((entry) =>
    entry.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.user_id.toString().includes(searchTerm)
  );

  const styles = {
    table: {
      width: "100%",
      marginTop: "20px",
      borderCollapse: "collapse",
    },
    thtd: {
      border: "1px solid #ccc",
      padding: "8px",
      textAlign: "left",
    },
    statCard: {
      flex: 1,
      padding: "10px 20px",
      borderRadius: "8px",
      color: "#fff",
      fontWeight: "bold",
    },
  };

  const statusCounts = getStatusCounts();

  return (
    <div>
      <h2 style={{ color: "#007bff" }}>Permission/Leave Management</h2>

      <input
        type="text"
        placeholder="Search by Name or ID"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ padding: "8px", width: "300px", marginBottom: "20px" }}
      />

      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <div style={{ ...styles.statCard, background: "#007bff" }}>Total: {statusCounts.total}</div>
        <div style={{ ...styles.statCard, background: "#ffc107" }}>Pending: {statusCounts.pending}</div>
        <div style={{ ...styles.statCard, background: "#28a745" }}>Approved: {statusCounts.approved}</div>
        <div style={{ ...styles.statCard, background: "#dc3545" }}>Rejected: {statusCounts.rejected}</div>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.thtd}>ID</th>
            <th style={styles.thtd}>User ID</th>
            <th style={styles.thtd}>User Name</th>
            <th style={styles.thtd}>Type</th>
            <th style={styles.thtd}>Category</th>
            <th style={styles.thtd}>Start</th>
            <th style={styles.thtd}>End</th>
            <th style={styles.thtd}>Reason</th>
            <th style={styles.thtd}>MC File</th>
            <th style={styles.thtd}>Status</th>
            <th style={styles.thtd}>Action By</th>
            <th style={styles.thtd}>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((entry) => (
            <tr key={entry.id}>
              <td style={styles.thtd}>{entry.id}</td>
              <td style={styles.thtd}>{entry.user_id}</td>
              <td style={styles.thtd}>{entry.user_name}</td>
              <td style={styles.thtd}>{entry.permission_type || entry.leave_duration}</td>
              <td style={styles.thtd}>{entry.leave_type}</td>
              <td style={styles.thtd}>{entry.start_time || "-"}</td>
              <td style={styles.thtd}>{entry.end_time || "-"}</td>
              <td style={styles.thtd}>{entry.reason}</td>
              <td style={styles.thtd}>
                {entry.mc_file ? (
                  <a
                    href={`http://localhost:5000/uploads/${entry.mc_file}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View
                  </a>
                ) : (
                  "None"
                )}
              </td>
              <td style={styles.thtd}>{entry.status}</td>
              <td style={styles.thtd}>{entry.action_by || "-"}</td>
              <td style={styles.thtd}>
                <select
                  value={entry.status}
                  onChange={(e) => handleStatusChange(entry.id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminPermissionApproval;