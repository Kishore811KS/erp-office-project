import React, { useState, useEffect } from "react";
import { FaFileAlt, FaReceipt, FaCheck, FaTimes, FaCalendarAlt, FaEdit, FaTrash, FaPlus, FaSearch, FaUser, FaIdCard } from "react-icons/fa";
import { Typography } from "@mui/material";
import axios from 'axios';

const ExpensesApproval = () => {
  // API configuration
  const API_BASE_URL = 'http://localhost:5000/api';
  const ENDPOINTS = {
    APPROVALS: '/expense_approvals',
    APPROVAL_BY_ID: (id) => `/expense_approvals/${id}`
  };

  // State management
  const [approvals, setApprovals] = useState([]);
  const [formData, setFormData] = useState({
    exp_id: "",
    emp_id: "",
    status_enum: "",
    apr_description: "",
    created_by: "",
  });
  const [editId, setEditId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState({ 
    show: false, 
    message: "", 
    type: "" 
  });

  // Status options for dropdown
  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" }
  ];

  // Fetch approvals from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}${ENDPOINTS.APPROVALS}`);
        setApprovals(response.data);
      } catch (error) {
        showNotification("Failed to fetch approvals", "error");
        console.error("Fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Notification helper
  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 5000);
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Form validation
  const validateForm = () => {
    const requiredFields = ['exp_id', 'emp_id', 'status_enum', 'created_by'];
    const errors = {};
    
    requiredFields.forEach(field => {
      if (!formData[field]) {
        errors[field] = `${field.replace('_', ' ')} is required`;
      }
    });

    if (Object.keys(errors).length > 0) {
      showNotification("Please fill all required fields", "error");
      return false;
    }
    
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (editId) {
        // Update existing approval
        await axios.put(
          `${API_BASE_URL}${ENDPOINTS.APPROVAL_BY_ID(editId)}`, 
          formData
        );
        setApprovals(approvals.map(item => 
          item.exp_apr_id === editId ? { ...item, ...formData } : item
        ));
        showNotification("Approval updated successfully", "success");
      } else {
        // Create new approval
        const response = await axios.post(
          `${API_BASE_URL}${ENDPOINTS.APPROVALS}`, 
          formData
        );
        setApprovals([...approvals, response.data]);
        showNotification("Approval created successfully", "success");
      }
      
      handleCancel();
    } catch (error) {
      let errorMsg = "An error occurred";
      if (error.response) {
        if (error.response.status === 500) {
          errorMsg = "Server error: Please check all required fields";
        } else {
          errorMsg = error.response.data?.message || errorMsg;
        }
      }
      showNotification(errorMsg, "error");
      console.error("Submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle edit action
  const handleEdit = async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}${ENDPOINTS.APPROVAL_BY_ID(id)}`);
      setFormData(response.data);
      setEditId(id);
      setShowPopup(true);
    } catch (error) {
      showNotification("Failed to load approval details", "error");
      console.error("Edit error:", error);
    }
  };

  // Handle delete action
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this approval?")) return;

    try {
      await axios.delete(`${API_BASE_URL}${ENDPOINTS.APPROVAL_BY_ID(id)}`);
      setApprovals(approvals.filter(item => item.exp_apr_id !== id));
      showNotification("Approval deleted successfully", "success");
    } catch (error) {
      showNotification("Failed to delete approval", "error");
      console.error("Delete error:", error);
    }
  };

  // Reset form and close popup
  const handleCancel = () => {
    setFormData({
      exp_id: "",
      emp_id: "",
      status_enum: "",
      apr_description: "",
      created_by: "",
    });
    setEditId(null);
    setShowPopup(false);
  };

  // Filter approvals based on search query
  const filteredApprovals = approvals.filter(approval => 
    Object.values(approval).some(
      value => value && 
      value.toString().toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <div style={styles.container}>
      {/* Notification */}
      {notification.show && (
        <div style={{
          ...styles.notification,
          backgroundColor: notification.type === "error" ? "#dc3545" : "#28a745"
        }}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div style={styles.header}>
        <Typography variant="h4" style={styles.title}>
          Expense Approvals
        </Typography>
        <button 
          style={styles.addButton}
          onClick={() => setShowPopup(true)}
        >
          <FaPlus /> Add Approval
        </button>
      </div>

      {/* Search */}
      <div style={styles.searchContainer}>
        <FaSearch style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search approvals..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Approval Form Popup */}
      {showPopup && (
        <div style={styles.popupOverlay}>
          <div style={styles.popup}>
            <div style={styles.popupHeader}>
              <h2 style={styles.popupTitle}>
                {editId ? "Edit Approval" : "Add New Approval"}
              </h2>
              <button 
                style={styles.closeButton}
                onClick={handleCancel}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Expense ID*</label>
                  <div style={styles.inputGroup}>
                    <FaReceipt style={styles.inputIcon} />
                    <input
                      type="text"
                      name="exp_id"
                      value={formData.exp_id}
                      onChange={handleInputChange}
                      style={styles.input}
                      placeholder="Enter expense ID"
                      required
                    />
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Employee ID*</label>
                  <div style={styles.inputGroup}>
                    <FaIdCard style={styles.inputIcon} />
                    <input
                      type="text"
                      name="emp_id"
                      value={formData.emp_id}
                      onChange={handleInputChange}
                      style={styles.input}
                      placeholder="Enter employee ID"
                      required
                    />
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Status*</label>
                  <div style={styles.inputGroup}>
                    <FaCheck style={styles.inputIcon} />
                    <select
                      name="status_enum"
                      value={formData.status_enum}
                      onChange={handleInputChange}
                      style={styles.input}
                      required
                    >
                      <option value="">Select status</option>
                      {statusOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Created By*</label>
                  <div style={styles.inputGroup}>
                    <FaUser style={styles.inputIcon} />
                    <input
                      type="text"
                      name="created_by"
                      value={formData.created_by}
                      onChange={handleInputChange}
                      style={styles.input}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <div style={styles.inputGroup}>
                  <FaFileAlt style={styles.inputIcon} />
                  <textarea
                    name="apr_description"
                    value={formData.apr_description}
                    onChange={handleInputChange}
                    style={{...styles.input, height: '80px'}}
                    placeholder="Enter approval description"
                  />
                </div>
              </div>

              <div style={styles.formActions}>
                <button
                  type="submit"
                  style={styles.submitButton}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Processing..." : (editId ? "Update" : "Submit")}
                </button>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approvals Table */}
      <div style={styles.tableContainer}>
        {isLoading ? (
          <div style={styles.loading}>Loading approvals...</div>
        ) : filteredApprovals.length === 0 ? (
          <div style={styles.noResults}>
            {searchQuery ? "No matching approvals found" : "No approvals available"}
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.tableHeaderCell}>Approval ID</th>
                <th style={styles.tableHeaderCell}>Expense ID</th>
                <th style={styles.tableHeaderCell}>Employee ID</th>
                <th style={styles.tableHeaderCell}>Status</th>
                <th style={styles.tableHeaderCell}>Description</th>
                <th style={styles.tableHeaderCell}>Created By</th>
                <th style={styles.tableHeaderCell}>Created On</th>
                <th style={styles.tableHeaderCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApprovals.map(approval => (
                <tr key={approval.exp_apr_id} style={styles.tableRow}>
                  <td style={styles.tableCell}>{approval.exp_apr_id}</td>
                  <td style={styles.tableCell}>{approval.exp_id}</td>
                  <td style={styles.tableCell}>{approval.emp_id || '-'}</td>
                  <td style={styles.tableCell}>
                    <span style={getStatusStyle(approval.status_enum)}>
                      {approval.status_enum}
                    </span>
                  </td>
                  <td style={styles.tableCell}>
                    {approval.apr_description || "-"}
                  </td>
                  <td style={styles.tableCell}>{approval.created_by}</td>
                  <td style={styles.tableCell}>
                    {new Date(approval.created_on).toLocaleDateString()}
                  </td>
                  <td style={styles.tableCell}>
                    <div style={styles.actionButtons}>
                      <button
                        style={styles.editButton}
                        onClick={() => handleEdit(approval.exp_apr_id)}
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        style={styles.deleteButton}
                        onClick={() => handleDelete(approval.exp_apr_id)}
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Helper function for status styling
const getStatusStyle = (status) => {
  switch (status) {
    case 'approved':
      return { ...styles.status, ...styles.statusApproved };
    case 'rejected':
      return { ...styles.status, ...styles.statusRejected };
    default:
      return { ...styles.status, ...styles.statusPending };
  }
};

// Styles
const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
    fontFamily: 'Arial, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  title: {
    color: '#2c3e50',
    fontWeight: '600'
  },
  addButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#2980b9'
    }
  },
  searchContainer: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '20px',
    backgroundColor: 'white',
    borderRadius: '4px',
    padding: '8px 12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },
  searchIcon: {
    marginRight: '8px',
    color: '#7f8c8d'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    width: '100%',
    fontSize: '14px'
  },
  notification: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '12px 20px',
    borderRadius: '4px',
    color: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    zIndex: 1000,
    animation: 'fadeIn 0.3s ease-in-out'
  },
  popupOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999
  },
  popup: {
    backgroundColor: 'white',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '800px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
  },
  popupHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: '1px solid #ecf0f1'
  },
  popupTitle: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '20px'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#7f8c8d',
    fontSize: '18px',
    '&:hover': {
      color: '#34495e'
    }
  },
  form: {
    padding: '20px'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '20px'
  },
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#34495e',
    fontSize: '14px',
    fontWeight: '500'
  },
  inputGroup: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    color: '#7f8c8d'
  },
  input: {
    width: '100%',
    padding: '10px 15px 10px 40px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
    '&:focus': {
      outline: 'none',
      borderColor: '#3498db'
    }
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '20px'
  },
  submitButton: {
    backgroundColor: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#27ae60'
    },
    '&:disabled': {
      backgroundColor: '#95a5a6',
      cursor: 'not-allowed'
    }
  },
  cancelButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#c0392b'
    }
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    overflow: 'hidden'
  },
  loading: {
    padding: '40px',
    textAlign: 'center',
    color: '#7f8c8d'
  },
  noResults: {
    padding: '40px',
    textAlign: 'center',
    color: '#7f8c8d'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  tableHeader: {
    backgroundColor: '#34495e',
    color: 'white'
  },
  tableHeaderCell: {
    padding: '12px 15px',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: '500'
  },
  tableRow: {
    borderBottom: '1px solid #ecf0f1',
    '&:hover': {
      backgroundColor: '#f8f9fa'
    }
  },
  tableCell: {
    padding: '12px 15px',
    fontSize: '14px'
  },
  status: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize'
  },
  statusApproved: {
    backgroundColor: '#d5f5e3',
    color: '#27ae60'
  },
  statusRejected: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c'
  },
  statusPending: {
    backgroundColor: '#fef9e7',
    color: '#f39c12'
  },
  actionButtons: {
    display: 'flex',
    gap: '8px'
  },
  editButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#2980b9'
    }
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#c0392b'
    }
  }
};

export default ExpensesApproval;