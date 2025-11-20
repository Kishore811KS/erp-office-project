import React, { useState, useEffect } from "react";
import { 
  FaIdCard, FaUser, FaCalendarAlt, FaSignOutAlt, FaCheckCircle, 
  FaPlus, FaTimes, FaSearch, FaEdit, FaTrash, FaStickyNote,
  FaSort, FaSortUp, FaSortDown, FaChevronDown
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import axios from 'axios';
import '../../styles/leave.css';

// Configure axios instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api/leaves',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});

// Add response interceptor for handling 401 errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // Redirect to login if unauthorized
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const LeaveForm = () => {
  // State management
  const [formData, setFormData] = useState({
    id: "",
    employeeId: "",
    leaveType: "",
    startDate: "",
    endDate: "",
    status: "Pending",
    reason: ""
  });

  const [showPopup, setShowPopup] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("employeeId");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "employeeId", direction: "asc" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    pages: 1
  });

  // Fetch initial data
  useEffect(() => {
    fetchLeaveTypes();
    fetchLeaves();
    fetchLeaveStats();
  }, [pagination.page, searchQuery, searchField]);

  // API call functions
  const fetchLeaveTypes = async () => {
    try {
      const response = await api.get('/types');
      // Transform the data into consistent format
      const types = response.data.leave_types || [];
      const formattedTypes = types.map(type => ({
        value: typeof type === 'string' ? type.toLowerCase() : type.value || type.id,
        label: typeof type === 'string' 
          ? type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()
          : type.label || type.name || type.description
      }));
      
      setLeaveTypes(formattedTypes);
      
      // Set default leave type if none is selected
      if (!formData.leaveType && formattedTypes.length > 0) {
        setFormData(prev => ({ ...prev, leaveType: formattedTypes[0].value }));
      }
    } catch (error) {
      console.error("Leave types error:", error.response?.data || error.message);
      showErrorMessage(error.response?.data?.error || "Failed to fetch leave types");
    }
  };

  const fetchLeaves = async () => {
    setIsLoading(true);
    try {
      const params = {
        page: pagination.page,
        per_page: pagination.per_page,
        search: searchQuery,
        status: searchField === 'status' ? searchQuery : ''
      };
      
      const response = await api.get('/search', { params });
      
      if (response.data && response.data.data) {
        setLeaves(response.data.data);
        setPagination({
          page: response.data.current_page || 1,
          per_page: response.data.per_page || pagination.per_page,
          total: response.data.total || 0,
          pages: response.data.pages || 1
        });
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Leaves fetch error:", error);
      if (error.response && error.response.status !== 401) {
        showErrorMessage(error.response?.data?.error || "Failed to fetch leaves");
      }
      setLeaves([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLeaveStats = async () => {
    try {
      const response = await api.get('/stats');
      console.log("Leave stats:", response.data);
    } catch (error) {
      console.error("Stats error:", error.response?.data || error.message);
      if (error.response && error.response.status !== 401) {
        showErrorMessage(error.response?.data?.error || "Failed to fetch leave stats");
      }
    }
  };

  // Form handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.employeeId) {
      showErrorMessage("Employee ID is required");
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      showErrorMessage("Please select both start and end dates");
      return;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      showErrorMessage("End date must be after start date");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const leaveData = {
        employee_id: formData.employeeId,
        leave_type: formData.leaveType,
        start_date: formData.startDate,
        end_date: formData.endDate,
        status: formData.status,
        reason: formData.reason
      };

      if (editIndex !== null) {
        // Update existing leave
        await api.put(`/${formData.id}`, leaveData);
        showSuccessMessage("Leave updated successfully!");
      } else {
        // Add new leave
        await api.post('/apply', leaveData);
        showSuccessMessage("Leave added successfully!");
      }
      
      // Reset form and refresh data
      resetForm();
      fetchLeaves();
      fetchLeaveStats();
    } catch (error) {
      console.error("Submit error:", error.response?.data || error.message);
      const errorMsg = error.response?.data?.error || error.message || "Failed to process leave";
      if (error.response?.status !== 401) {
        showErrorMessage(errorMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: "",
      employeeId: "",
      leaveType: leaveTypes.length > 0 ? leaveTypes[0].value : "",
      startDate: "",
      endDate: "",
      status: "Pending",
      reason: ""
    });
    setShowPopup(false);
    setEditIndex(null);
  };

  const handleCancel = () => {
    resetForm();
  };

  const handleEdit = async (index) => {
    try {
      const leaveId = leaves[index].id;
      const response = await api.get(`/${leaveId}`);
      const leaveData = response.data;
      
      setFormData({
        id: leaveData.id,
        employeeId: leaveData.employee_id,
        leaveType: leaveData.leave_type,
        startDate: leaveData.start_date,
        endDate: leaveData.end_date,
        status: leaveData.status,
        reason: leaveData.reason
      });
      
      setEditIndex(index);
      setShowPopup(true);
    } catch (error) {
      console.error("Edit error:", error.response?.data || error.message);
      if (error.response?.status !== 401) {
        showErrorMessage(error.response?.data?.error || "Failed to fetch leave details");
      }
    }
  };

  const handleDelete = async (index) => {
    if (window.confirm("Are you sure you want to delete this leave?")) {
      try {
        const leaveId = leaves[index].id;
        await api.delete(`/${leaveId}`);
        showSuccessMessage("Leave deleted successfully!");
        fetchLeaves();
        fetchLeaveStats();
      } catch (error) {
        console.error("Delete error:", error.response?.data || error.message);
        if (error.response?.status !== 401) {
          showErrorMessage(error.response?.data?.error || "Failed to delete leave");
        }
      }
    }
  };

  // UI helpers
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const showSuccessMessage = (message) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };

  const showErrorMessage = (message) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("error");
    setSnackbarOpen(true);
  };

  const searchFields = [
    { value: "employeeId", label: "Employee ID" },
    { value: "id", label: "Leave ID" },
    { value: "leaveType", label: "Leave Type" },
    { value: "status", label: "Status" }
  ];

  const sortedLeaves = [...leaves].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const filteredLeaves = sortedLeaves.filter(leave => {
    if (!searchQuery) return true;
    const value = leave[searchField]?.toString().toLowerCase();
    return value?.includes(searchQuery.toLowerCase());
  });

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort style={{ opacity: 0.3 }} />;
    return sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  return (
    <div className="styled-container">
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      <div className="header-container">
        <Typography variant="h4" className="topic">
          <FaSignOutAlt className="topic-icon" /> Leave Management
        </Typography>
      </div>

      <div className="stats-container">
        <StatCard 
          value={leaves.length} 
          label="Total Leaves" 
          icon={<FaSignOutAlt />}
          gradient="linear-gradient(135deg, #E0F7FA 0%, #80DEEA 100%)"
        />
        <StatCard 
          value={leaves.filter(l => l.status === "Pending").length} 
          label="Pending Leaves" 
          icon={<FaCheckCircle />}
          gradient="linear-gradient(135deg, #E1F5FE 0%, #4FC3F7 100%)"
        />
        <StatCard 
          value={leaves.filter(l => l.status === "Approved").length} 
          label="Approved Leaves" 
          icon={<FaCheckCircle />}
          gradient="linear-gradient(135deg, #E8F5E9 0%, #81C784 100%)"
        />
        <StatCard 
          value={leaves.filter(l => l.status === "Rejected").length} 
          label="Rejected Leaves" 
          icon={<FaTimes />}
          gradient="linear-gradient(135deg, #FFEBEE 0%, #EF9A9A 100%)"
        />
      </div>

      <div className="controls-container">
        <button className="styled-add-button" onClick={() => setShowPopup(true)}>
          <FaPlus /> Add Leave
        </button>
        
        <div className="search-container">
          <div 
            className="search-dropdown"
            onClick={() => setShowSearchDropdown(!showSearchDropdown)}
          >
            <span>{searchFields.find(f => f.value === searchField)?.label}</span>
            <FaChevronDown className="dropdown-icon" />
            {showSearchDropdown && (
              <div className="dropdown-menu">
                {searchFields.map((field) => (
                  <div 
                    key={field.value}
                    className="dropdown-item"
                    onClick={() => {
                      setSearchField(field.value);
                      setShowSearchDropdown(false);
                    }}
                  >
                    {field.label}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="search-input-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search by ${searchField === 'employeeId' ? 'employee ID' : searchField === 'id' ? 'leave ID' : searchField === 'leaveType' ? 'leave type' : 'status'}`}
              className="search-input"
            />
          </div>
        </div>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="loading-indicator">
            <CircularProgress />
          </div>
        ) : leaves.length === 0 ? (
          <div className="no-results">
            <Typography variant="h6" className="no-results-text">
              {searchQuery 
                ? "No matching leaves found" 
                : "No leaves recorded yet. Click 'Add Leave' to get started."}
            </Typography>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr className="table-header">
                  <th onClick={() => handleSort("id")} className="table-header-cell">
                    <div className="sortable-header">
                      Leave ID {getSortIcon("id")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("employeeId")} className="table-header-cell">
                    <div className="sortable-header">
                      Employee ID {getSortIcon("employeeId")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("leaveType")} className="table-header-cell">
                    <div className="sortable-header">
                      Leave Type {getSortIcon("leaveType")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("startDate")} className="table-header-cell">
                    <div className="sortable-header">
                      Start Date {getSortIcon("startDate")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("endDate")} className="table-header-cell">
                    <div className="sortable-header">
                      End Date {getSortIcon("endDate")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("status")} className="table-header-cell">
                    <div className="sortable-header">
                      Status {getSortIcon("status")}
                    </div>
                  </th>
                  <th className="table-header-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave, index) => (
                  <tr key={index} className="table-row">
                    <td className="table-cell">{leave.id}</td>
                    <td className="table-cell">{leave.employee_id}</td>
                    <td className="table-cell">{leave.leave_type}</td>
                    <td className="table-cell">{leave.start_date}</td>
                    <td className="table-cell">{leave.end_date}</td>
                    <td className="table-cell">
                      <span className={`role-badge status-${leave.status.toLowerCase()}`}>
                        {leave.status}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleEdit(index)}
                          className="action-button-edit"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => handleDelete(index)}
                          className="action-button-delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {leaves.length > 0 && (
          <div className="pagination-controls">
            <button 
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="pagination-button"
            >
              Previous
            </button>
            
            <span className="pagination-info">
              Page {pagination.page} of {pagination.pages}
            </span>
            
            <button 
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="pagination-button"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showPopup && (
        <div className="popup-overlay">
          <div className="styled-popup">
            <div className="popup-header">
              <Typography variant="h5" className="popup-title">
                {editIndex !== null ? "Edit Leave" : "Add Leave"}
              </Typography>
              <button className="icon-button" onClick={handleCancel}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form">
              <div className="two-column-grid">
                {[
                  { label: 'Leave ID', name: 'id', type: 'text', icon: <FaIdCard />, required: true, disabled: editIndex !== null },
                  { label: 'Employee ID', name: 'employeeId', type: 'text', icon: <FaUser />, required: true },
                  { 
                    label: 'Leave Type', 
                    name: 'leaveType', 
                    type: 'select', 
                    icon: <FaSignOutAlt />, 
                    required: true,
                    options: leaveTypes 
                  },
                  { label: 'Start Date', name: 'startDate', type: 'date', icon: <FaCalendarAlt />, required: true },
                  { label: 'End Date', name: 'endDate', type: 'date', icon: <FaCalendarAlt />, required: true },
                  { 
                    label: 'Status', 
                    name: 'status', 
                    type: 'select', 
                    icon: <FaCheckCircle />, 
                    required: true,
                    options: [
                      { value: 'Pending', label: 'Pending' },
                      { value: 'Approved', label: 'Approved' },
                      { value: 'Rejected', label: 'Rejected' },
                      { value: 'Cancelled', label: 'Cancelled' }
                    ]
                  },
                ].map(({ label, name, type, icon, required, disabled, options }) => (
                  <div key={name} className="form-group">
                    <label className="form-label">
                      {label} {required && <span className="required">*</span>}
                    </label>
                    <div className="input-group">
                      <span className="input-icon">{icon}</span>
                      {type === 'select' ? (
                        <select
                          name={name}
                          value={formData[name]}
                          onChange={handleChange}
                          required={required}
                          className="form-input"
                          disabled={disabled}
                        >
                          {options?.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={type}
                          name={name}
                          value={formData[name]}
                          onChange={handleChange}
                          required={required}
                          className="form-input"
                          placeholder={label}
                          disabled={disabled}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-group full-width">
                <label className="form-label">Reason</label>
                <div className="input-group">
                  <span className="input-icon"><FaStickyNote /></span>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    rows="3"
                    className="form-input textarea"
                    placeholder="Enter reason for leave..."
                  />
                </div>
              </div>

              <div className="button-group">
                <button
                  type="submit"
                  className="styled-submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <CircularProgress size={20} style={{ color: 'white' }} />
                  ) : editIndex !== null ? (
                    <>
                      <FaEdit style={{ marginRight: 8 }} /> 
                      Update
                    </>
                  ) : (
                    <>
                      <FaPlus style={{ marginRight: 8 }} /> 
                      Submit
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={handleCancel}
                  className="styled-cancel-button"
                >
                  <FaTimes style={{ marginRight: 8 }} /> 
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ value, label, icon, gradient }) => (
  <div className="stat-card" style={{ background: gradient }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

export default LeaveForm;