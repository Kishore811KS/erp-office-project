import React, { useEffect, useState } from "react";
import axios from "axios";

const MyPermission = () => {
  const userId = localStorage.getItem("user_id") || "";
  const userName = localStorage.getItem("user_name") || "";

  const [showForm, setShowForm] = useState(false);
  const [isLeave, setIsLeave] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    type: "First Half",
    startTime: "",
    endTime: "",
    reason: "Sick",
    mc: null,
  });
  const [tableData, setTableData] = useState([]);

  const toggleForm = () => setShowForm(!showForm);

  const handleLeavePermissionCheck = (type) => {
    setIsLeave(type === "Leave");
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setFormData({ ...formData, mc: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const fetchPermissionLeaves = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/permission_leave/");
      const filtered = res.data.filter((entry) => String(entry.user_id) === userId);
      setTableData(filtered);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  useEffect(() => {
    fetchPermissionLeaves();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitData = new FormData();
    submitData.append("user_id", userId);
    submitData.append("user_name", userName);
    submitData.append("leave_type", isLeave ? "leave" : "permission");
    submitData.append(isLeave ? "leave_duration" : "permission_type", formData.type);
    submitData.append("start_time", formData.startTime);
    submitData.append("end_time", formData.endTime);
    submitData.append("reason", formData.reason);
    submitData.append("status", "pending");

    if (formData.mc) {
      submitData.append("mc_file", formData.mc);
    }

    try {
      await axios.post("http://localhost:5000/api/permission_leave/", submitData);
      fetchPermissionLeaves();
      setFormData({
        type: "First Half",
        startTime: "",
        endTime: "",
        reason: "Sick",
        mc: null,
      });
      setIsLeave(false);
      setShowForm(false);
    } catch (err) {
      console.error("Submit failed", err);
    }
  };

  const handleMCUpload = async (id, file) => {
    const uploadData = new FormData();
    uploadData.append("mc_file", file);

    try {
      const res = await axios.put(`http://localhost:5000/api/permission_leave/${id}/upload-mc`, uploadData);
      const updatedFileName = res.data.mc_file || file.name;

      setTableData((prev) =>
        prev.map((entry) =>
          entry.id === id ? { ...entry, mc_file: updatedFileName } : entry
        )
      );
    } catch (err) {
      console.error("MC upload failed", err);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return { backgroundColor: "#28a745", color: "#fff", padding: "4px 8px", borderRadius: "5px" };
      case "rejected":
        return { backgroundColor: "#dc3545", color: "#fff", padding: "4px 8px", borderRadius: "5px" };
      case "pending":
      default:
        return { backgroundColor: "#ffc107", color: "#000", padding: "4px 8px", borderRadius: "5px" };
    }
  };

  const filteredTable = tableData.filter((entry) => {
    const keyword = search.toLowerCase();
    return (
      entry.permission_type?.toLowerCase().includes(keyword) ||
      entry.leave_duration?.toLowerCase().includes(keyword) ||
      entry.reason?.toLowerCase().includes(keyword) ||
      entry.status?.toLowerCase().includes(keyword)
    );
  });

  const styles = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.4)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    },
    content: {
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "10px",
      width: "600px",
    },
    label: {
      display: "block",
      marginBottom: "10px",
    },
    input: {
      width: "100%",
      padding: "6px",
      marginTop: "4px",
      marginBottom: "10px",
    },
    table: {
      width: "100%",
      marginTop: "20px",
      borderCollapse: "collapse",
    },
    thtd: {
      border: "1px solid #ccc",
      padding: "10px",
      textAlign: "left",
    },
  };

  return (
    <div>
      <h2 style={{ marginBottom: "10px", color: "#007bff" }}>Post your permission or leave here</h2>
      <button onClick={toggleForm} style={{ marginBottom: "15px" }}>Add Permission/Leave</button>

      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.content}>
            <h3>New Permission/Leave</h3>
            <form onSubmit={handleSubmit}>
              <label>
                <input type="checkbox" checked={isLeave} onChange={() => handleLeavePermissionCheck("Leave")} /> Leave
              </label>
              <label style={{ marginLeft: "10px" }}>
                <input type="checkbox" checked={!isLeave} onChange={() => handleLeavePermissionCheck("Permission")} /> Permission
              </label>

              <label style={styles.label}>
                {isLeave ? "Leave Duration" : "Permission Type"}
                <select name="type" value={formData.type} onChange={handleChange} style={styles.input}>
                  {isLeave ? (
                    <>
                      <option value="Full Day">Full Day</option>
                      <option value="First Half">First Half</option>
                      <option value="Second Half">Second Half</option>
                    </>
                  ) : (
                    <>
                      <option value="First Half">First Half</option>
                      <option value="Second Half">Second Half</option>
                      <option value="Hour Based">Hour Based</option>
                    </>
                  )}
                </select>
              </label>

              <label style={styles.label}>
                Reason
                <select name="reason" value={formData.reason} onChange={handleChange} style={styles.input}>
                  <option value="Sick">Sick</option>
                  <option value="Personal">Personal</option>
                  <option value="Vacation">Vacation</option>
                  <option value="Family Event">Family Event</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Official Duty">Official Duty</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              {isLeave ? (
                <>
                  <label style={styles.label}>Start Date
                    <input type="date" name="startTime" value={formData.startTime} onChange={handleChange} style={styles.input} />
                  </label>
                  <label style={styles.label}>End Date
                    <input type="date" name="endTime" value={formData.endTime} onChange={handleChange} style={styles.input} />
                  </label>
                </>
              ) : (
                <>
                  <label style={styles.label}>Start Time
                    <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} style={styles.input} />
                  </label>
                  <label style={styles.label}>End Time
                    <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} style={styles.input} />
                  </label>
                </>
              )}

              <label style={styles.label}>Upload MC (optional)
                <input type="file" name="mc" onChange={handleChange} style={styles.input} />
              </label>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button type="submit">Submit</button>
                <button type="button" onClick={toggleForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <input
        type="text"
        placeholder="Search by reason, type, or status..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "300px", marginBottom: "15px", padding: "6px" }}
      />

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.thtd}>ID</th>
            <th style={styles.thtd}>Type</th>
            <th style={styles.thtd}>Category</th>
            <th style={styles.thtd}>Start</th>
            <th style={styles.thtd}>End</th>
            <th style={styles.thtd}>Reason</th>
            <th style={styles.thtd}>MC File</th>
            <th style={styles.thtd}>Status</th>
            <th style={styles.thtd}>Action By</th>
          </tr>
        </thead>
        <tbody>
          {filteredTable.map((entry) => (
            <tr key={entry.id}>
              <td style={styles.thtd}>{entry.id}</td>
              <td style={styles.thtd}>{entry.permission_type || entry.leave_duration}</td>
              <td style={styles.thtd}>{entry.leave_type}</td>
              <td style={styles.thtd}>{entry.start_time || "-"}</td>
              <td style={styles.thtd}>{entry.end_time || "-"}</td>
              <td style={styles.thtd}>{entry.reason}</td>
              <td style={styles.thtd}>
                {entry.reason === "Sick" && !entry.mc_file ? (
                  <input type="file" onChange={(e) => handleMCUpload(entry.id, e.target.files[0])} />
                ) : entry.mc_file ? (
                  <a href={`http://localhost:5000/uploads/${entry.mc_file}`} target="_blank" rel="noopener noreferrer">View</a>
                ) : (
                  "None"
                )}
              </td>
              <td style={styles.thtd}>
                <span style={getStatusStyle(entry.status)}>{entry.status}</span>
              </td>
              <td style={styles.thtd}>{entry.action_by || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MyPermission;
