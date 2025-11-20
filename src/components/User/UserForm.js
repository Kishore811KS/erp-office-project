import React, { useState, useEffect } from "react";
import { 
  FaUser, FaLock, FaEye, FaEyeSlash, FaIdBadge, 
  FaTimes, FaPlus, FaEdit, FaTrash, FaSearch, 
  FaSort, FaSortUp, FaSortDown, FaUserShield,
  FaUsers, FaEnvelope, FaPhone, FaUserCog,
  FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaBuilding,
  FaUserTag, FaKey, FaAddressCard, FaEyeDropper, FaUserEdit
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import axios from "axios";
import "../../styles/userform.css";

// API Configuration
const API_BASE_URL = "http://localhost:5000/api";
const USERS_ENDPOINT = "/users/";
const USER_TYPES_ENDPOINT = "/usertypes";
const DEPARTMENT_ENDPOINT = "/departments/";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const UserForm = () => {
  // State management
  const [formData, setFormData] = useState({
    user_name: "",
    user_password: "",
    user_type: "user",
    email_id: "",
    phone_no: "",
    status: "1",
    created_on: new Date().toISOString().split('T')[0],
    departments: ""
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [users, setUsers] = useState([]);
  const [userTypes, setUserTypes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "user_id", direction: "asc" });
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingUserTypes, setLoadingUserTypes] = useState(true);
  const [loadingDepartments, setLoadingDepartments] = useState(true);

  const statusOptions = [
    { value: "1", label: "Active" },
    { value: "0", label: "Inactive" }
  ];

  // API Functions
  const fetchUsers = async () => {
    try {
      const response = await api.get(USERS_ENDPOINT);
      return response.data.map(user => ({
        ...user,
        status: user.status.toString(),
        created_on: user.created_on ? user.created_on.split('T')[0] : new Date().toISOString().split('T')[0],
        departments: user.departments?.toString() || ''
      }));
    } catch (error) {
      console.error("Failed to fetch users:", error.response?.data || error.message);
      throw error.response?.data || { error: "Failed to fetch users" };
    }
  };

  const fetchUserTypes = async () => {
    try {
      const response = await api.get(USER_TYPES_ENDPOINT);
      if (response.data && response.data.length > 0) {
        return response.data.map(type => ({
          value: type.type,
          label: type.type.charAt(0).toUpperCase() + type.type.slice(1)
        }));
      }
      return [
        { value: "super_admin", label: "Super Admin" },
        { value: "admin", label: "Admin" },
        { value: "user", label: "User" }
      ];
    } catch (error) {
      console.error("Failed to fetch user types:", error);
      return [
        { value: "super_admin", label: "Super Admin" },
        { value: "admin", label: "Admin" },
        { value: "user", label: "User" }
      ];
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get(DEPARTMENT_ENDPOINT);
      return response.data.map(dept => ({
        value: dept.dept_id.toString(),
        label: dept.dept_name
      }));
    } catch (error) {
      console.error("Failed to fetch departments:", error.response?.data || error.message);
      throw error.response?.data || { error: "Failed to fetch departments" };
    }
  };

  const createNewUser = async (userData) => {
    try {
      const response = await api.post(USERS_ENDPOINT, {
        user_name: userData.user_name,
        user_password: userData.user_password,
        user_type: userData.user_type,
        email_id: userData.email_id,
        phone_no: userData.phone_no,
        status: parseInt(userData.status),
        departments: userData.departments || null
      });
      return {
        ...response.data.user,
        departments: response.data.user.departments,
        status: response.data.user.status.toString()
      };
    } catch (error) {
      console.error("User creation failed:", error.response?.data || error.message);
      throw error.response?.data || { error: "User creation failed" };
    }
  };

  const updateExistingUser = async (userId, userData) => {
    try {
      const response = await api.put(`${USERS_ENDPOINT}${userId}`, {
        user_name: userData.user_name,
        user_type: userData.user_type,
        email_id: userData.email_id,
        phone_no: userData.phone_no,
        status: parseInt(userData.status),
        departments: userData.departments || null,
        ...(userData.user_password && { user_password: userData.user_password })
      });
      return {
        ...response.data.user,
        departments: response.data.user.departments,
        status: response.data.user.status.toString()
      };
    } catch (error) {
      console.error("User update failed:", error.response?.data || error.message);
      throw error.response?.data || { error: "User update failed" };
    }
  };

const deleteExistingUser = async (userId) => {
  try {
    const response = await api.delete(`${USERS_ENDPOINT}${userId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data.deleted_id;
  } catch (error) {
    console.error("Full delete error:", {
      status: error.response?.status,
      data: error.response?.data,
      headers: error.response?.headers
    });
    throw error;
  }
};

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoadingUsers(true);
        setLoadingUserTypes(true);
        setLoadingDepartments(true);
        
        const [usersData, typesData, deptsData] = await Promise.all([
          fetchUsers(),
          fetchUserTypes(),
          fetchDepartments()
        ]);
        
        setUsers(usersData || []);
        setUserTypes(typesData);
        setDepartments(deptsData || []);
      } catch (error) {
        showErrorMessage(error.error || "Failed to load initial data");
      } finally {
        setLoadingUsers(false);
        setLoadingUserTypes(false);
        setLoadingDepartments(false);
      }
    };
    
    loadInitialData();
  }, []);

  // Form handling
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.user_name) {
      newErrors.user_name = "Name is required";
    } else if (formData.user_name.length < 3) {
      newErrors.user_name = "Name must be at least 3 characters";
    }
    
    if (editIndex === null && !formData.user_password) {
      newErrors.user_password = "Password is required";
    } else if (formData.user_password && formData.user_password.length < 6) {
      newErrors.user_password = "Password must be at least 6 characters";
    }
    
    if (!formData.email_id) {
      newErrors.email_id = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_id)) {
      newErrors.email_id = "Invalid email format";
    }
    
    if (formData.phone_no && !/^[\d\s\-()+]*$/.test(formData.phone_no)) {
      newErrors.phone_no = "Invalid phone number format";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      const payload = {
        user_name: formData.user_name,
        user_type: formData.user_type,
        email_id: formData.email_id,
        phone_no: formData.phone_no,
        status: formData.status,
        departments: formData.departments || null,
        ...(formData.user_password && { user_password: formData.user_password })
      };

      let updatedUsers = [...users];
      
      if (editIndex !== null) {
        const updatedUser = await updateExistingUser(formData.user_id, payload);
        updatedUsers[editIndex] = updatedUser;
        showSuccessMessage("User updated successfully!");
      } else {
        const newUser = await createNewUser(payload);
        updatedUsers = [newUser, ...updatedUsers];
        showSuccessMessage("User added successfully!");
      }
      
      setUsers(updatedUsers);
      resetForm();
    } catch (error) {
      console.error("Submission error:", error);
      const errorMsg = error.error || 
                      error.message || 
                      (error.response?.data?.error || "Operation failed. Please try again.");
      showErrorMessage(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ 
      user_name: "", 
      user_password: "", 
      user_type: "user",
      email_id: "",
      phone_no: "",
      status: "1",
      created_on: new Date().toISOString().split('T')[0],
      departments: ""
    });
    setShowPopup(false);
    setEditIndex(null);
    setErrors({});
  };

  const handleEdit = async (index) => {
    try {
      const userToEdit = users[index];
      setFormData({
        user_id: userToEdit.user_id,
        user_name: userToEdit.user_name,
        user_password: '',
        user_type: userToEdit.user_type,
        email_id: userToEdit.email_id,
        phone_no: userToEdit.phone_no || '',
        status: userToEdit.status.toString(),
        created_on: userToEdit.created_on,
        departments: userToEdit.departments || ''
      });
      setEditIndex(index);
      setShowPopup(true);
    } catch (error) {
      showErrorMessage(error.error || "Failed to load user data");
      console.error("Edit error:", error);
    }
  };

  const handleView = (index) => {
    const userToView = users[index];
    setFormData({
      user_id: userToView.user_id,
      user_name: userToView.user_name,
      user_password: '',
      user_type: userToView.user_type,
      email_id: userToView.email_id,
      phone_no: userToView.phone_no || '',
      status: userToView.status.toString(),
      created_on: userToView.created_on,
      departments: userToView.departments || ''
    });
    setShowPopup(true);
  };

  const handleDelete = async (index) => {
    const user = users[index];
    if (window.confirm(`Are you sure you want to delete user ${user.user_name}?`)) {
      try {
        const deletedUserId = await deleteExistingUser(user.user_id);
        setUsers(users.filter(u => user.user_id !== deletedUserId));
        showSuccessMessage("User deleted successfully!");
      } catch (error) {
        showErrorMessage(error.error || "Failed to delete user");
      }
    }
  };

  // Search and sort functionality
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? 1 : -1;
    }
    return 0;
  });

  const filteredUsers = sortedUsers.filter((user) => {
    if (!searchQuery) return true;
    const searchableFields = [
      user.user_id?.toString(),
      user.user_name?.toLowerCase(),
      user.email_id?.toLowerCase(),
      user.user_type?.toLowerCase(),
      user.departments?.toString(),
      user.status === "1" ? "active" : "inactive",
      user.created_on
    ].join(" ");
    return searchableFields.includes(searchQuery.toLowerCase());
  });

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="sort-icon" />;
    return sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  // Notification helpers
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

  return (
    <div className="container">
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

      <div className="stats-container">
        <div className="stat-card total-users">
          <div className="stat-icon"><FaUserTag /></div>
          <div className="stat-value">{users.length}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card admins">
          <div className="stat-icon"><FaUserShield /></div>
          <div className="stat-value">{users.filter(u => u.user_type === "admin" || u.user_type === "super_admin").length}</div>
          <div className="stat-label">Admins</div>
        </div>
        <div className="stat-card regular-users">
          <div className="stat-icon"><FaUsers /></div>
          <div className="stat-value">{users.filter(u => u.user_type === "user").length}</div>
          <div className="stat-label">Regular Users</div>
        </div>
        <div className="stat-card active-users">
          <div className="stat-icon"><FaCheckCircle /></div>
          <div className="stat-value">{users.filter(u => u.status === "1").length}</div>
          <div className="stat-label">Active Users</div>
        </div>
      </div>

      <div className="controls-container">
        <button 
          className="add-button" 
          onClick={() => setShowPopup(true)}
        >
          <FaPlus /> Add User
        </button>
        
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users..."
            className="search-input"
          />
        </div>
      </div>

      {showPopup && (
        <div className="popup-overlay">
          <div className="popup">
            <div className="popup-header">
              <Typography variant="h5" className="popup-title">
                {editIndex !== null ? "Edit User" : "Add New User"}
              </Typography>
              <button 
                className="close-popup"
                onClick={resetForm}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-row">
                {editIndex !== null && (
                  <div className="form-group">
                    <label className="form-label">User ID</label>
                    <div className="input-group">
                      <FaAddressCard className="form-icon" />
                      <input
                        type="text"
                        value={formData.user_id}
                        className="form-input disabled"
                        disabled
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">
                    Full Name <span className="required">*</span>
                  </label>
                  <div className="input-group">
                    <FaUserEdit className="form-icon" />
                    <input
                      type="text"
                      name="user_name"
                      value={formData.user_name}
                      onChange={handleChange}
                      required
                      className={`form-input ${errors.user_name ? 'error' : ''}`}
                      placeholder="Enter full name"
                    />
                  </div>
                  {errors.user_name && (
                    <div className="error-message">
                      {errors.user_name}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Email <span className="required">*</span>
                  </label>
                  <div className="input-group">
                    <FaEnvelope className="form-icon" />
                    <input
                      type="email"
                      name="email_id"
                      value={formData.email_id}
                      onChange={handleChange}
                      required
                      className={`form-input ${errors.email_id ? 'error' : ''}`}
                      placeholder="Enter email address"
                    />
                  </div>
                  {errors.email_id && (
                    <div className="error-message">
                      {errors.email_id}
                    </div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Phone Number
                  </label>
                  <div className="input-group">
                    <FaPhone className="form-icon" />
                    <input
                      type="text"
                      name="phone_no"
                      value={formData.phone_no}
                      onChange={handleChange}
                      className={`form-input ${errors.phone_no ? 'error' : ''}`}
                      placeholder="Enter phone number"
                    />
                  </div>
                  {errors.phone_no && (
                    <div className="error-message">
                      {errors.phone_no}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    User Type <span className="required">*</span>
                  </label>
                  <div className="input-group">
                    <FaUserCog className="form-icon" />
                    {loadingUserTypes ? (
                      <div className="loading-text">Loading user types...</div>
                    ) : (
                      <select
                        name="user_type"
                        value={formData.user_type}
                        onChange={handleChange}
                        className="form-input select-input"
                        required
                      >
                        {userTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Status <span className="required">*</span>
                  </label>
                  <div className="input-group">
                    <FaEyeDropper className="form-icon" />
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="form-input select-input"
                      required
                    >
                      {statusOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Department
                  </label>
                  <div className="input-group">
                    <FaBuilding className="form-icon" />
                    {loadingDepartments ? (
                      <div className="loading-text">Loading departments...</div>
                    ) : (
                      <select
                        name="departments"
                        value={formData.departments}
                        onChange={handleChange}
                        className="form-input select-input"
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept.value} value={dept.value}>
                            {dept.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {editIndex !== null ? "New Password" : "Password"} 
                    {editIndex === null && <span className="required">*</span>}
                  </label>
                  <div className="input-group">
                    <FaKey className="form-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="user_password"
                      value={formData.user_password}
                      onChange={handleChange}
                      required={editIndex === null}
                      className={`form-input ${errors.user_password ? 'error' : ''}`}
                      placeholder={editIndex !== null ? "Leave blank to keep current" : "Enter password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="toggle-password"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {errors.user_password && (
                    <div className="error-message">
                      {errors.user_password}
                    </div>
                  )}
                  {editIndex !== null && (
                    <div className="password-note">
                      Leave blank to keep current password
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Created On
                  </label>
                  <div className="input-group">
                    <FaCalendarAlt className="form-icon" />
                    <input
                      type="text"
                      name="created_on"
                      value={formData.created_on}
                      onChange={handleChange}
                      className="form-input disabled"
                      placeholder="Creation date"
                      disabled
                    />
                  </div>
                </div>
              </div>

              <div className="button-group">
                <button
                  type="submit"
                  className="submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <CircularProgress size={20} className="submit-spinner" />
                  ) : editIndex !== null ? (
                    <>
                      <FaEdit className="button-icon" /> 
                      Update User
                    </>
                  ) : (
                    <>
                      <FaPlus className="button-icon" /> 
                      Add User
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  <FaTimes className="button-icon" /> 
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-container">
        {loadingUsers ? (
          <div className="loading-container">
            <CircularProgress />
            <Typography variant="body1" className="loading-text">
              Loading users...
            </Typography>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="table-responsive">
            <table className="users-table">
              <thead>
                <tr>
                  <th 
                    onClick={() => handleSort("user_id")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      User ID {getSortIcon("user_id")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("user_name")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      User Name {getSortIcon("user_name")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("email_id")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      Email {getSortIcon("email_id")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("phone_no")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      Phone {getSortIcon("phone_no")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("user_type")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      User Type {getSortIcon("user_type")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("departments")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      Department {getSortIcon("departments")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("status")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      Status {getSortIcon("status")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("created_on")} 
                    className="table-header-cell"
                  >
                    <div className="sortable-header">
                      Created On {getSortIcon("created_on")}
                    </div>
                  </th>
                  <th className="table-header-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <tr 
                    key={user.user_id} 
                    className="table-row"
                  >
                    <td className="table-cell">{user.user_id}</td>
                    <td className="table-cell">
                      <div className="cell-content">
                        <FaUser className="cell-icon" />
                        {user.user_name}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="cell-content">
                        <FaEnvelope className="cell-icon" />
                        {user.email_id}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="cell-content">
                        <FaPhone className="cell-icon" />
                        {user.phone_no || 'N/A'}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`role-badge ${user.user_type}`}>
                        {user.user_type}  {/* Raw value with styling */}
                      </span>
                    </td>
                    <td className="table-cell">
                      {departments.find(d => d.value === user.departments)?.label || 'N/A'}
                    </td>
                    <td className="table-cell">
                      <div className="status-cell">
                        {user.status === "1" ? (
                          <>
                            <FaCheckCircle className="status-icon active" />
                            Active
                          </>
                        ) : (
                          <>
                            <FaTimesCircle className="status-icon inactive" />
                            Inactive
                          </>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="cell-content">
                        <FaCalendarAlt className="cell-icon" />
                        {user.created_on}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleView(index)}
                          className="view-button"
                          title="View User"
                        >
                          <FaEye />
                        </button>
                        <button 
                          onClick={() => handleEdit(index)}
                          className="edit-button"
                          title="Edit User"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => handleDelete(index)}
                          className="delete-button"
                          title="Delete User"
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
        ) : (
          <div className="no-results">
            <Typography variant="h6" className="no-results-text">
              {searchQuery 
                ? "No matching users found" 
                : "No users available. Click 'Add User' to create one."}
            </Typography>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserForm