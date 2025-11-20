import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";

const API = "http://localhost:5000/api/users";

const UserForm = () => {
  const userId = localStorage.getItem("user_id") || "";
  const userName = localStorage.getItem("user_name") || "";

  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    user_name: "",
    email_id: "",
    phone_no: "",
    user_type: "",
    status: "1",
    departments: "",
    user_password: ""
  });
  const [showForm, setShowForm] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [userTypes, setUserTypes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [toast, setToast] = useState({ message: "", type: "success", visible: false });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchDropdowns();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast({ message: "", type: "", visible: false }), 3000);
  };

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get(API);
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      showToast("❌ Failed to fetch users.", "error");
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [typesRes, deptsRes] = await Promise.all([
        axios.get("http://localhost:5000/api/usertypes"),
        axios.get("http://localhost:5000/api/departments")
      ]);
      setUserTypes(typesRes.data);
      setDepartments(deptsRes.data);
    } catch (err) {
      console.error("Error fetching dropdowns:", err);
      showToast("❌ Failed to fetch dropdown data.", "error");
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userTypeMap = Object.fromEntries(userTypes.map(t => [String(t.type), t.type]));
    const deptMap = Object.fromEntries(departments.map(d => [String(d.dept_id), d.dept_name]));
    const typeName = userTypeMap[formData.user_type] || formData.user_type;
    const deptName = deptMap[formData.departments] || formData.departments;

    try {
      const payload = { ...formData, created_by: userName };

      if (editingUserId) {
        await axios.put(`${API}/${editingUserId}`, payload);
        showToast(`✅ User ${formData.user_name} (${typeName}, ${deptName}) updated successfully!`);
      } else {
        await axios.post(API, payload);
        showToast(`✅ User ${formData.user_name} (${typeName}, ${deptName}) created successfully!`);
      }

      resetForm();
      fetchUsers();
    } catch (err) {
      console.error("Submit Error:", err.response?.data || err.message);
      showToast("❌ Error saving user.", "error");
    }
  };

  const confirmDelete = (user) => {
    setDeleteConfirm(user);
  };

  const handleDelete = async () => {
    const user = deleteConfirm;
    try {
      await axios.delete(`${API}/${user.user_id}`);
      showToast(`🗑️ User ${user.user_name} deleted successfully!`);
      setDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      console.error("Delete Error:", err.response?.data || err.message);
      showToast("❌ Cannot delete user.", "error");
    }
  };

  const resetForm = () => {
    setFormData({
      user_name: "",
      email_id: "",
      phone_no: "",
      user_type: "",
      status: "1",
      departments: "",
      user_password: ""
    });
    setShowForm(false);
    setEditingUserId(null);
  };

  const openForm = () => {
    resetForm();
    setShowForm(true);
  };
  const handleEdit = (user) => {
  setFormData({ ...user, user_password: "" });
  setEditingUserId(user.user_id);
  setShowForm(true);
};


  const deptMap = Object.fromEntries(departments.map((d) => [String(d.dept_id), d.dept_name]));

  return (
    <div style={{ padding: "2rem", fontFamily: "Segoe UI, sans-serif" }}>
      <h2 style={{ marginBottom: "1.5rem" }}>User Management</h2>

      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
        {[
          { label: "Total Users", color: "#e3f2fd", count: users.length },
          { label: "Active", color: "#e8f5e9", count: users.filter((u) => u.status === "1").length },
          { label: "Inactive", color: "#ffebee", count: users.filter((u) => u.status !== "1").length }
        ].map((card, idx) => (
          <div key={idx} style={{
            flex: 1,
            background: card.color,
            padding: "1rem",
            borderRadius: "10px",
            textAlign: "center"
          }}>
            <h4>{card.label}</h4>
            <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{card.count}</p>
          </div>
        ))}
      </div>

      <button
        onClick={openForm}
        style={{
          background: "#0d6efd",
          color: "white",
          padding: "0.6rem 1.2rem",
          border: "none",
          borderRadius: "8px",
          marginBottom: "1rem"
        }}
      >
        ➕ Add New User
      </button>

      {/* Form Modal */}
      {showForm && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3 style={{ marginBottom: "1rem" }}>{editingUserId ? "✏️ Edit User" : "🆕 Add User"}</h3>
            <form onSubmit={handleSubmit}>
              {[
                { name: "user_name", placeholder: "Full Name" },
                { name: "email_id", placeholder: "Email", type: "email" },
                { name: "phone_no", placeholder: "Phone" }
              ].map((field) => (
                <input
                  key={field.name}
                  name={field.name}
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required={field.name !== "phone_no"}
                  style={inputStyle}
                />
              ))}

              <select name="user_type" value={formData.user_type} onChange={handleChange} required style={selectStyle}>
                <option value="">-- Select User Type --</option>
                {userTypes.map((t) => (
                  <option key={t.id} value={t.type}>{t.type}</option>
                ))}
              </select>

              <select name="departments" value={formData.departments} onChange={handleChange} required style={selectStyle}>
                <option value="">-- Select Department --</option>
                {departments.map((d) => (
                  <option key={d.dept_id} value={d.dept_id}>{d.dept_name}</option>
                ))}
              </select>

              <select name="status" value={formData.status} onChange={handleChange} style={selectStyle}>
                <option value="1">Active</option>
                <option value="0">Not Active</option>
              </select>

              <input
                name="user_password"
                type="password"
                placeholder="Password"
                value={formData.user_password}
                onChange={handleChange}
                required={!editingUserId}
                style={inputStyle}
              />

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button type="submit" style={submitBtnStyle}>
                  {editingUserId ? "Update" : "Create"}
                </button>
                <button type="button" onClick={resetForm} style={cancelBtnStyle}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <table style={{
        width: "100%", marginTop: "1.5rem", borderCollapse: "collapse",
        background: "#fff", boxShadow: "0 0 8px rgba(0,0,0,0.05)"
      }}>
        <thead style={{ background: "#f0f2f5" }}>
          <tr>
            {["ID", "Name", "Email", "Phone", "Type", "Status", "Dept", "By", "On", "Actions"].map((h, i) => (
              <th key={i} style={thStyle}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.user_id} style={{ textAlign: "center", borderBottom: "1px solid #eee" }}>
              <td>{u.user_id}</td>
              <td>{u.user_name}</td>
              <td>{u.email_id}</td>
              <td>{u.phone_no}</td>
              <td>{u.user_type}</td>
              <td>{u.status === "1" ? "Active" : "Inactive"}</td>
              <td>{deptMap[String(u.departments)] || u.departments}</td>
              <td>{u.created_by}</td>
              <td>{new Date(u.created_on).toLocaleString()}</td>
              <td>
                <FaEye onClick={() => setViewUser(u)} style={iconStyle} />
                <FaEdit onClick={() => handleEdit(u)} style={iconStyle} />
                <FaTrash onClick={() => confirmDelete(u)} style={{ ...iconStyle, color: "crimson" }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* View Modal */}
      {viewUser && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3>👤 User Details</h3>
            {Object.entries(viewUser).map(([key, value]) => {
              let displayValue = value;
              if (key === "departments") displayValue = deptMap[String(value)] || value;
              if (key === "status") displayValue = value === "1" ? "Active" : "Inactive";
              return (
                <p key={key}><strong>{key.replace(/_/g, " ")}:</strong> {String(displayValue)}</p>
              );
            })}
            <button onClick={() => setViewUser(null)} style={cancelBtnStyle}>Close</button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h4>⚠️ Confirm Deletion</h4>
            <p>Are you sure you want to delete <strong>{deleteConfirm.user_name}</strong>?</p>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button onClick={handleDelete} style={submitBtnStyle}>Yes, Delete</button>
              <button onClick={() => setDeleteConfirm(null)} style={cancelBtnStyle}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Message */}
      {toast.visible && (
        <div style={{
          position: "fixed",
          bottom: "20px",
          left: "20px",
          background: toast.type === "success" ? "#d1e7dd" : "#f8d7da",
          color: toast.type === "success" ? "#0f5132" : "#842029",
          padding: "1rem 1.5rem",
          borderRadius: "8px",
          boxShadow: "0 0 10px rgba(0,0,0,0.15)",
          zIndex: 1100
        }}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

// 🔧 Reusable styles
const modalOverlay = {
  position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
  backgroundColor: "rgba(0,0,0,0.4)", display: "flex",
  alignItems: "center", justifyContent: "center", zIndex: 1000
};

const modalBox = {
  background: "#fff", padding: "2rem", borderRadius: "10px",
  boxShadow: "0 0 15px rgba(0,0,0,0.2)", width: "400px"
};

const selectStyle = {
  width: "100%", marginBottom: "1rem", padding: "0.5rem",
  borderRadius: "5px", border: "1px solid #ccc"
};

const inputStyle = { ...selectStyle };

const submitBtnStyle = {
  background: "#0d6efd", color: "white", padding: "0.5rem 1rem", border: "none", borderRadius: "6px"
};

const cancelBtnStyle = {
  background: "#6c757d", color: "white", padding: "0.5rem 1rem", border: "none", borderRadius: "6px"
};

const iconStyle = {
  cursor: "pointer", marginRight: "0.5rem", fontSize: "1.1rem", color: "#333"
};

const thStyle = {
  padding: "0.75rem", textAlign: "center", fontWeight: "600", borderBottom: "2px solid #ccc"
};

export default UserForm;
