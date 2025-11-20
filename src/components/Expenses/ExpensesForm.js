// src/pages/Expenses.js
import React, { useEffect, useState } from "react";
import axios from "axios";

const Expenses = () => {
  const userId = localStorage.getItem("user_id") || "";
  const userName = localStorage.getItem("user_name") || "";

  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    description: "",
    file: null,
  });

  const fetchUserExpenses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/expenses");
      const filtered = res.data.filter((exp) => String(exp.emp_id) === userId);
      setExpenses(filtered);
      setFilteredExpenses(filtered);
    } catch (err) {
      console.error("Failed to fetch expenses", err);
    }
  };

  useEffect(() => {
    fetchUserExpenses();
  }, []);

  useEffect(() => {
    const filtered = expenses.filter((exp) =>
      exp.exp_description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredExpenses(filtered);
  }, [searchQuery, expenses]);

  const formatIST = (utcDateStr) => {
    const utcDate = new Date(utcDateStr);
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(utcDate.getTime() + istOffset);
    return istDate.toLocaleString("en-IN");
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, file: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("emp_id", userId);
    data.append("exp_description", `${formData.title} - ${formData.description}`);
    data.append("exp_amt", formData.amount);
    data.append("created_by", userName);
    if (formData.file) {
      data.append("exp_attach", formData.file);
    }

    try {
      await axios.post("http://localhost:5000/api/expenses", data);
      fetchUserExpenses();
      setShowForm(false);
      setFormData({ title: "", amount: "", description: "", file: null });
    } catch (err) {
      console.error("Submit failed", err);
    }
  };

  const statusCount = (status) =>
    expenses.filter((exp) =>
      status === "all" ? true : (exp.created_by_action || "Pending") === status
    ).length;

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
    input: {
      width: "100%",
      marginBottom: "10px",
    },
    thtd: {
      border: "1px solid #ccc",
      padding: "8px",
    },
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Segoe UI" }}>
      <h2 style={{ color: "#3f51b5", marginBottom: "10px" }}>📤 Post Your Expense</h2>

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

      {/* Search Bar & Button */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <input
          type="text"
          placeholder="🔍 Search title or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, marginRight: "10px", padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
        />
        <button onClick={() => setShowForm(true)} style={{ backgroundColor: "#3f51b5", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "6px" }}>
          + Add Expense
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.content}>
            <h3>Add Expense</h3>
            <form onSubmit={handleSubmit}>
              <label>
                Title
                <input type="text" name="title" value={formData.title} onChange={handleChange} required style={styles.input} />
              </label>
              <label>
                Amount
                <input type="number" name="amount" value={formData.amount} onChange={handleChange} required style={styles.input} />
              </label>
              <label>
                Description
                <textarea name="description" value={formData.description} onChange={handleChange} style={styles.input}></textarea>
              </label>
              <label>
                Upload Bill
                <input type="file" name="file" onChange={handleChange} style={styles.input} />
              </label>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button type="submit">Submit</button>
                <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Expenses Table */}
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
        <thead style={{ backgroundColor: "#f0f0f0" }}>
          <tr>
            <th style={styles.thtd}>ID</th>
            <th style={styles.thtd}>Title & Description</th>
            <th style={styles.thtd}>Amount</th>
            <th style={styles.thtd}>Attachment</th>
            <th style={styles.thtd}>Created On</th>
            <th style={styles.thtd}>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredExpenses.map((exp) => (
            <tr key={exp.exp_id}>
              <td style={styles.thtd}>{exp.exp_id}</td>
              <td style={styles.thtd}>{exp.exp_description}</td>
              <td style={styles.thtd}>₹ {exp.exp_amt}</td>
              <td style={styles.thtd}>
                {exp.exp_attach ? (
                  <a href={`http://localhost:5000/uploads/${exp.exp_attach}`} target="_blank" rel="noreferrer">View</a>
                ) : "None"}
              </td>
              <td style={styles.thtd}>{formatIST(exp.created_on)}</td>
              <td style={styles.thtd}>{exp.created_by_action || "Pending"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Expenses;
