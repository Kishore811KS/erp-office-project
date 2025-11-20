import React, { useState, useEffect } from "react";
import { 
  FaUser, FaPhone, FaEnvelope, FaBuilding, FaPlus, FaTimes, 
  FaSearch, FaEdit, FaTrash, FaCalendarAlt, FaChevronDown, 
  FaSort, FaSortUp, FaSortDown, FaHome, FaMapMarkerAlt 
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import axios from "axios";
import "../../styles/EmployeeForm.css";

const EmployeeForm = () => {
  // API Configuration
  const API_BASE_URL = "http://localhost:5000/api/employees";
  const API_ENDPOINTS = {
    EMPLOYEES: `${API_BASE_URL}/employees`,
    EMPLOYEE_BY_ID: (id) => `${API_BASE_URL}/employees/${id}`
  };

  // State Management
  const [formData, setFormData] = useState({
    employee_id: "",
    first_name: "",
    last_name: "",
    emp_phone: "",
    emp_email: "",
    emp_whatsapp: "",
    emp_department: "",
    emp_dob: "",
    emp_doj: new Date().toISOString().split('T')[0],
    address_1: "",
    address_2: "",
    city: "",
    zipcode: "",
    status: "1"
  });

  const [showPopup, setShowPopup] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("first_name");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: "first_name", direction: "asc" });
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  // API Functions
  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(API_ENDPOINTS.EMPLOYEES);
      setEmployees(response.data);
    } catch (error) {
      handleApiError(error, "Failed to fetch employees");
    } finally {
      setIsLoading(false);
    }
  };

  const createEmployee = async (employeeData) => {
    try {
      const response = await axios.post(API_ENDPOINTS.EMPLOYEES, employeeData);
      return response.data;
    } catch (error) {
      handleApiError(error, "Failed to create employee");
      throw error;
    }
  };

  const updateEmployee = async (id, employeeData) => {
    try {
      const response = await axios.put(API_ENDPOINTS.EMPLOYEE_BY_ID(id), employeeData);
      return response.data;
    } catch (error) {
      handleApiError(error, "Failed to update employee");
      throw error;
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await axios.delete(API_ENDPOINTS.EMPLOYEE_BY_ID(id));
      return true;
    } catch (error) {
      handleApiError(error, "Failed to delete employee");
      throw error;
    }
  };

  // Helper Functions
  const handleApiError = (error, defaultMessage) => {
    console.error("API Error:", error);
    const errorMessage = error.response?.data?.error || 
                       error.response?.data?.message || 
                       defaultMessage;
    showErrorMessage(errorMessage);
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

  const resetForm = () => {
    setFormData({
      employee_id: "",
      first_name: "",
      last_name: "",
      emp_phone: "",
      emp_email: "",
      emp_whatsapp: "",
      emp_department: "",
      emp_dob: "",
      emp_doj: new Date().toISOString().split('T')[0],
      address_1: "",
      address_2: "",
      city: "",
      zipcode: "",
      status: "1"
    });
    setEditId(null);
  };

  // Event Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (editId !== null) {
        await updateEmployee(editId, formData);
        showSuccessMessage("Employee updated successfully!");
      } else {
        await createEmployee(formData);
        showSuccessMessage("Employee added successfully!");
      }
      
      resetForm();
      setShowPopup(false);
      await fetchEmployees();
    } catch (error) {
      // Error already handled in API functions
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (employee) => {
    setFormData({
      employee_id: employee.employee_id,
      first_name: employee.first_name,
      last_name: employee.last_name,
      emp_phone: employee.emp_phone,
      emp_email: employee.emp_email,
      emp_whatsapp: employee.emp_whatsapp,
      emp_department: employee.emp_department,
      emp_dob: employee.emp_dob,
      emp_doj: employee.emp_doj,
      address_1: employee.address_1,
      address_2: employee.address_2,
      city: employee.city,
      zipcode: employee.zipcode,
      status: employee.status || "1"
    });
    setEditId(employee.employee_id);
    setShowPopup(true);
  };

  const handleDelete = async (employee) => {
    if (window.confirm(`Delete ${employee.first_name} ${employee.last_name}?`)) {
      try {
        await deleteEmployee(employee.employee_id);
        showSuccessMessage("Employee deleted successfully!");
        await fetchEmployees();
      } catch (error) {
        // Error already handled in API functions
      }
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
  };

  // Data Processing
  const sortedEmployees = [...employees].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? 1 : -1;
    }
    return 0;
  });

  const searchFields = [
    { value: "first_name", label: "First Name" },
    { value: "last_name", label: "Last Name" },
    { value: "employee_id", label: "Employee ID" },
    { value: "emp_department", label: "Department" }
  ];

  const filteredEmployees = sortedEmployees.filter(employee => {
    if (!searchQuery) return true;
    const fieldValue = employee[searchField]?.toString().toLowerCase() || "";
    return fieldValue.includes(searchQuery.toLowerCase());
  });

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort style={{ opacity: 0.3 }} />;
    return sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  // Effects
  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="employee-container">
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
          Employee Management
        </Typography>
      </div>

      <div className="stats-container">
        <div className="stat-card" style={{ background: "linear-gradient(135deg, #E0F7FA 0%, #80DEEA 100%)" }}>
          <div className="stat-icon"><FaUser /></div>
          <div className="stat-value">{employees.length}</div>
          <div className="stat-label">Total Employees</div>
        </div>
      </div>

      <div className="controls-container">
        <button className="add-button" onClick={() => setShowPopup(true)}>
          <FaPlus /> Add Employee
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
              placeholder={`Search by ${searchFields.find(f => f.value === searchField)?.label}`}
              className="search-input"
            />
          </div>
        </div>
      </div>

      {showPopup && (
        <div className="popup-overlay">
          <div className="popup">
            <div className="popup-header">
              <Typography variant="h5" className="popup-title">
                {editId !== null ? "Edit Employee" : "Add Employee"}
              </Typography>
              <button className="icon-button" onClick={() => { resetForm(); setShowPopup(false); }}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form">
              <div className="form-row">
                {/* Column 1 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">Employee ID *</label>
                    <div className="input-group">
                      <FaUser className="input-icon" />
                      <input
                        type="text"
                        name="employee_id"
                        value={formData.employee_id}
                        onChange={handleChange}
                        required
                        className="form-input"
                        placeholder="EMP-001"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">First Name *</label>
                    <div className="input-group">
                      <FaUser className="input-icon" />
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        required
                        className="form-input"
                        placeholder="John"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Last Name *</label>
                    <div className="input-group">
                      <FaUser className="input-icon" />
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                        className="form-input"
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <div className="input-group">
                      <FaPhone className="input-icon" />
                      <input
                        type="tel"
                        name="emp_phone"
                        value={formData.emp_phone}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="1234567890"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <div className="input-group">
                      <FaEnvelope className="input-icon" />
                      <input
                        type="email"
                        name="emp_email"
                        value={formData.emp_email}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">WhatsApp</label>
                    <div className="input-group">
                      <FaPhone className="input-icon" />
                      <input
                        type="tel"
                        name="emp_whatsapp"
                        value={formData.emp_whatsapp}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="1234567890"
                      />
                    </div>
                  </div>
                </div>

                {/* Column 3 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <div className="input-group">
                      <FaBuilding className="input-icon" />
                      <input
                        type="text"
                        name="emp_department"
                        value={formData.emp_department}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="IT"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <div className="input-group">
                      <FaCalendarAlt className="input-icon" />
                      <input
                        type="date"
                        name="emp_dob"
                        value={formData.emp_dob}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date of Joining</label>
                    <div className="input-group">
                      <FaCalendarAlt className="input-icon" />
                      <input
                        type="date"
                        name="emp_doj"
                        value={formData.emp_doj}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-row">
                {/* Column 1 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">Address Line 1</label>
                    <div className="input-group">
                      <FaHome className="input-icon" />
                      <input
                        type="text"
                        name="address_1"
                        value={formData.address_1}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Street address"
                      />
                    </div>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">Address Line 2</label>
                    <div className="input-group">
                      <FaHome className="input-icon" />
                      <input
                        type="text"
                        name="address_2"
                        value={formData.address_2}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Apartment, suite, etc."
                      />
                    </div>
                  </div>
                </div>

                {/* Column 3 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <div className="input-group">
                      <FaMapMarkerAlt className="input-icon" />
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="City"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-row">
                {/* Column 1 */}
                <div className="form-column">
                  <div className="form-group">
                    <label className="form-label">Zipcode</label>
                    <div className="input-group">
                      <FaMapMarkerAlt className="input-icon" />
                      <input
                        type="text"
                        name="zipcode"
                        value={formData.zipcode}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Postal code"
                      />
                    </div>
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
                    <CircularProgress size={20} style={{ color: 'white' }} />
                  ) : editId !== null ? (
                    <>
                      <FaEdit style={{ marginRight: 8 }} /> 
                      Update
                    </>
                  ) : (
                    <>
                      <FaPlus style={{ marginRight: 8 }} /> 
                      Add
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => { resetForm(); setShowPopup(false); }}
                >
                  <FaTimes style={{ marginRight: 8 }} /> 
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-container">
        {isLoading ? (
          <div className="loading-container">
            <CircularProgress />
            <Typography variant="h6" className="loading-text">
              Loading employees...
            </Typography>
          </div>
        ) : filteredEmployees.length > 0 ? (
          <div className="table-wrapper">
            <table className="employee-table">
              <thead>
                <tr className="table-header">
                  <th onClick={() => handleSort("employee_id")} className="table-header-cell">
                    <div className="sortable-header">
                      Emp ID {getSortIcon("employee_id")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("first_name")} className="table-header-cell">
                    <div className="sortable-header">
                      First Name {getSortIcon("first_name")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("last_name")} className="table-header-cell">
                    <div className="sortable-header">
                      Last Name {getSortIcon("last_name")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("emp_phone")} className="table-header-cell">
                    <div className="sortable-header">
                      Phone {getSortIcon("emp_phone")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("emp_email")} className="table-header-cell">
                    <div className="sortable-header">
                      Email {getSortIcon("emp_email")}
                    </div>
                  </th>
                  <th onClick={() => handleSort("emp_department")} className="table-header-cell">
                    <div className="sortable-header">
                      Department {getSortIcon("emp_department")}
                    </div>
                  </th>
                  <th className="table-header-cell">DOB</th>
                  <th className="table-header-cell">Date of Joining</th>
                  <th className="table-header-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee, index) => (
                  <tr key={index} className="table-row">
                    <td className="table-cell">{employee.employee_id}</td>
                    <td className="table-cell">{employee.first_name}</td>
                    <td className="table-cell">{employee.last_name}</td>
                    <td className="table-cell">{employee.emp_phone}</td>
                    <td className="table-cell">{employee.emp_email}</td>
                    <td className="table-cell">{employee.emp_department}</td>
                    <td className="table-cell">{employee.emp_dob}</td>
                    <td className="table-cell">{employee.emp_doj}</td>
                    <td className="table-cell">
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleEdit(employee)}
                          className="action-button edit-button"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => handleDelete(employee)}
                          className="action-button delete-button"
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
                ? "No matching employees found" 
                : "No employees added yet. Click 'Add Employee' to get started."}
            </Typography>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeForm;