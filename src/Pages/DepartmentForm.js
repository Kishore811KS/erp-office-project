import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaBuilding, FaEdit, FaTrash, FaPlus, FaSearch, 
  FaTimes, FaSort, FaSortUp, FaSortDown, FaChevronDown
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import { Container, Row, Col, Form, Card } from "react-bootstrap";
import "../../src/styles/DepartmentForm.css";

const API_BASE_URL = "http://localhost:5000/api";

const DepartmentManagement = () => {
  const searchFields = [
    { value: "departmentName", label: "Department Name" },
    { value: "departmentId", label: "Department ID" },
    { value: "status", label: "Status" }
  ];

  const [formData, setFormData] = useState({
    departmentId: "",
    departmentName: "",
    status: "Active",
  });

  const [errors, setErrors] = useState({});
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });
  const [search, setSearch] = useState({
    query: "",
    field: "departmentName"
  });
  const [sort, setSort] = useState({
    field: "departmentName",
    direction: "asc"
  });
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/departments`, {
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const formatted = response.data.map(dept => ({
        departmentId: dept.dept_id,
        departmentName: dept.dept_name,
        status: dept.status === '1' ? 'Active' : 'Inactive',
      }));
      setDepartments(formatted);
    } catch (error) {
      showAlert("Failed to fetch departments", "error");
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSort = (field) => {
    setSort(prev => ({
      field,
      direction: prev.field === field ? 
        (prev.direction === "asc" ? "desc" : "asc") : "asc"
    }));
  };

  const getSortIcon = (field) => {
    if (sort.field !== field) return <FaSort />;
    return sort.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.departmentName) {
      setErrors({ departmentName: "Department name is required" });
      return;
    }

    try {
      setLoading(true);
      const payload = {
        dept_name: formData.departmentName,
        status: formData.status === "Active" ? "1" : "0"
      };

      const config = {
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      };

      if (editMode) {
        await axios.put(
          `${API_BASE_URL}/departments/${formData.departmentId}`,
          payload,
          config
        );
        showAlert("Department updated successfully", "success");
      } else {
        await axios.post(
          `${API_BASE_URL}/departments/`,
          payload,
          config
        );
        showAlert("Department added successfully", "success");
      }

      fetchDepartments();
      handleClose();
    } catch (error) {
      showAlert(error.response?.data?.error || "Operation failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (dept) => {
    setFormData({
      departmentId: dept.departmentId,
      departmentName: dept.departmentName,
      status: dept.status
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this department?")) return;

  try {
    setLoading(true);
    await axios.delete(`${API_BASE_URL}/departments/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    showAlert("Department deleted successfully", "success");

    // ✅ Remove the deleted department from the current state
    setDepartments(prev => prev.filter(dept => dept.departmentId !== id));
  } catch (error) {
    showAlert("Delete failed", "error");
  } finally {
    setLoading(false);
  }
};

  const handleClose = () => {
    setShowModal(false);
    setEditMode(false);
    setFormData({ departmentId: "", departmentName: "", status: "Active" });
    setErrors({});
  };

  const filteredData = departments
    .filter(dept => {
      if (!search.query) return true;
      const value = dept[search.field]?.toString().toLowerCase() || "";
      return value.includes(search.query.toLowerCase());
    })
    .sort((a, b) => {
      const fieldA = a[sort.field]?.toString().toLowerCase() || "";
      const fieldB = b[sort.field]?.toString().toLowerCase() || "";
      return sort.direction === "asc" 
        ? fieldA.localeCompare(fieldB) 
        : fieldB.localeCompare(fieldA);
    });

  return (
    <Container fluid className="department-management">
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <div className="page-header">
        <Typography variant="h4" className="page-title">
          Department Management
        </Typography>
        <button 
          className="btn-primary"
          onClick={() => setShowModal(true)}
        >
          <FaPlus /> Add Department
        </button>
      </div>

      <Card className="search-card">
        <Card.Body>
          <Row>
            <Col md={4}>
              <div className="search-field-select">
                <div 
                  className="select-header"
                  onClick={() => setShowSearchDropdown(!showSearchDropdown)}
                >
                  <span>{searchFields.find(f => f.value === search.field)?.label}</span>
                  <FaChevronDown />
                </div>
                {showSearchDropdown && (
                  <div className="dropdown-options">
                    {searchFields.map(field => (
                      <div 
                        key={field.value}
                        onClick={() => {
                          setSearch(prev => ({ ...prev, field: field.value }));
                          setShowSearchDropdown(false);
                        }}
                      >
                        {field.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Col>
            <Col md={8}>
              <div className="search-input-wrapper">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  value={search.query}
                  onChange={(e) => setSearch(prev => ({ ...prev, query: e.target.value }))}
                  placeholder={`Search by ${searchFields.find(f => f.value === search.field)?.label}`}
                />
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editMode ? "Edit Department" : "Add Department"}</h3>
              <button onClick={handleClose} className="close-btn">
                <FaTimes />
              </button>
            </div>
            
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={12} className="form-group">
                  <label>Department Name <span className="required">*</span></label>
                  <div className="input-with-icon">
                    
                    <input
                      type="text"
                      name="departmentName"
                      value={formData.departmentName}
                      onChange={handleChange}
                      placeholder="Enter department name"
                      className={errors.departmentName ? "error" : ""}
                    />
                  </div>
                  {errors.departmentName && (
                    <div className="error-message">{errors.departmentName}</div>
                  )}
                </Col>

                <Col md={12} className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </Col>
              </Row>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={handleClose}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : editMode ? (
                    <>
                      <FaEdit /> Update
                    </>
                  ) : (
                    <>
                      <FaPlus /> Add
                    </>
                  )}
                </button>
              </div>
            </Form>
          </div>
        </div>
      )}

      <Card className="data-card">
        <Card.Body>
          {loading && !filteredData.length ? (
            <div className="loading-indicator">
              <CircularProgress />
            </div>
          ) : filteredData.length > 0 ? (
            <div className="table-responsive">
              <table className="departments-table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort("departmentId")}>
                      <div className="table-header-content">
                        ID {getSortIcon("departmentId")}
                      </div>
                    </th>
                    <th onClick={() => handleSort("departmentName")}>
                      <div className="table-header-content">
                        Name {getSortIcon("departmentName")}
                      </div>
                    </th>
                    <th onClick={() => handleSort("status")}>
                      <div className="table-header-content">
                        Status {getSortIcon("status")}
                      </div>
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((dept) => (
                    <tr key={dept.departmentId}>
                      <td>{dept.departmentId}</td>
                      <td>{dept.departmentName}</td>
                      <td>
                        <span className={`status-badge ${dept.status.toLowerCase()}`}>
                          {dept.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <button 
                          className="btn-edit"
                          onClick={() => handleEdit(dept)}
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(dept.departmentId)}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-data">
              <Typography variant="h6">
                {search.query 
                  ? "No departments match your search criteria" 
                  : "No departments found. Add one to get started."}
              </Typography>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default DepartmentManagement;