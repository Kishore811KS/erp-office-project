// src/pages/AdminExpenses.js
import React, { useEffect, useState } from "react";
import axios from "axios";

// Format UTC datetime to IST
const formatIST = (utcDateStr) => {
  const utcDate = new Date(utcDateStr);
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(utcDate.getTime() + istOffset);
  return istDate.toLocaleString("en-IN");
};

const AdminExpenses = () => {
  const userName = localStorage.getItem("user_name") || "";
  const [expenses, setExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredExpenses, setFilteredExpenses] = useState([]);

  const fetchExpenses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/expenses");
      setExpenses(res.data);
      setFilteredExpenses(res.data);
    } catch (err) {
      console.error("Failed to fetch expenses", err);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    const filtered = expenses.filter(
      (exp) =>
        exp.employee_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.exp_description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredExpenses(filtered);
  }, [searchTerm, expenses]);

  const handleActionChange = async (id, newAction) => {
    try {
      await axios.put(`http://localhost:5000/api/expenses/${id}/action`, {
        action: newAction,
        action_by: userName,
      });
      fetchExpenses();
    } catch (err) {
      console.error("Failed to update action", err);
    }
  };

  const statusCount = (status) =>
    expenses.filter((exp) =>
      status === "all" ? true : (exp.created_by_action || "Pending") === status
    ).length;

  const styles = {
    thtd: {
      border: "1px solid #ccc",
      padding: "8px",
    },
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Segoe UI" }}>
      <h2 style={{ color: "#2e7d32", marginBottom: "10px" }}>📑 Admin - All Users' Expenses</h2>

      {/* Stat Cards */}
      <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
        {["all", "Pending", "approved", "rejected"].map((status) => (
          <div
            key={status}
            style={{
              flex: 1,
              backgroundColor:
                status === "approved"
                  ? "#e0f7fa"
                  : status === "rejected"
                  ? "#ffebee"
                  : status === "Pending"
                  ? "#fff8e1"
                  : "#f1f1f1",
              padding: "10px",
              borderRadius: "10px",
              boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
              textAlign: "center",
            }}
          >
            <strong>{status === "all" ? "Total" : status}</strong>
            <div style={{ fontSize: "24px", fontWeight: "bold" }}>{statusCount(status)}</div>
          </div>
        ))}
      </div>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="🔍 Search by user or description..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          marginBottom: "15px",
          padding: "8px",
          width: "100%",
          borderRadius: "6px",
          border: "1px solid #ccc",
        }}
      />

      {/* Table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ backgroundColor: "#f0f0f0" }}>
          <tr>
            <th style={styles.thtd}>ID</th>
            <th style={styles.thtd}>User ID</th>
            <th style={styles.thtd}>User Name</th>
            <th style={styles.thtd}>Title & Description</th>
            <th style={styles.thtd}>Amount</th>
            <th style={styles.thtd}>Attachment</th>
            <th style={styles.thtd}>Created On</th>
            <th style={styles.thtd}>Action</th>
            <th style={styles.thtd}>Status</th>
            <th style={styles.thtd}>Action By</th>
          </tr>
        </thead>
        <tbody>
          {filteredExpenses.map((exp) => (
            <tr key={exp.exp_id}>
              <td style={styles.thtd}>{exp.exp_id}</td>
              <td style={styles.thtd}>{exp.emp_id}</td>
              <td style={styles.thtd}>{exp.employee_name}</td>
              <td style={styles.thtd}>{exp.exp_description}</td>
              <td style={styles.thtd}>₹ {exp.exp_amt}</td>
              <td style={styles.thtd}>
                {exp.exp_attach ? (
                  <a
                    href={`http://localhost:5000/uploads/${exp.exp_attach}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View
                  </a>
                ) : (
                  "None"
                )}
              </td>
              <td style={styles.thtd}>{formatIST(exp.created_on)}</td>
              <td style={styles.thtd}>
                <select
                  value={exp.created_by_action || "Pending"}
                  onChange={(e) => handleActionChange(exp.exp_id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </td>
              <td style={styles.thtd}>{exp.created_by_action || "Pending"}</td>
              <td style={styles.thtd}>{exp.action_by || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminExpenses;
