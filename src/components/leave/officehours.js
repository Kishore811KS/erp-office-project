import React, { useState, useEffect } from 'react';
import '../../styles/officehours.css';
import axios from 'axios';

const UserOfficeHours = () => {
  // State management
  const [formData, setFormData] = useState({
    user_id: '',
    user_name: '',
    date_in_office: '',
    leaving_office: ''
  });
  
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [viewUser, setViewUser] = useState(null);

  // API base URL
  const API_URL = 'http://localhost:5000/api/office-hours'; // Adjust this to your API URL

  // Fetch data on component mount
  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(API_URL);
      setUsers(response.data);
    } catch (err) {
      setError('Failed to fetch user records');
      console.error('Error fetching users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`);
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const [stats, setStats] = useState({
    total_records: 0,
    currently_in_office: 0
  });

  // Calculate hours between two dates
  const calculateHours = (start, end) => {
    if (!start || !end) return 0;
    const startTime = new Date(start);
    const endTime = new Date(end);
    const diffMs = endTime - startTime;
    return Math.round((diffMs / (1000 * 60 * 60)) || 0);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const payload = {
        ...formData,
        // Convert dates to ISO format if they exist
        date_in_office: formData.date_in_office ? new Date(formData.date_in_office).toISOString() : null,
        leaving_office: formData.leaving_office ? new Date(formData.leaving_office).toISOString() : null
      };

      if (editingId) {
        // Update existing record
        await axios.put(`${API_URL}/${editingId}`, payload);
      } else {
        // Create new record
        await axios.post(API_URL, payload);
      }
      
      // Refresh data
      await fetchUsers();
      await fetchStats();
      
      // Reset form and close modal
      resetForm();
      setShowModal(false);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to save data';
      setError(errorMsg);
      console.error('Error saving data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      user_id: '',
      user_name: '',
      date_in_office: '',
      leaving_office: ''
    });
    setEditingId(null);
  };

  const handleEdit = (user) => {
    setFormData({
      user_id: user.user_id,
      user_name: user.user_name,
      date_in_office: user.date_in_office ? user.date_in_office.slice(0, 16) : '',
      leaving_office: user.leaving_office ? user.leaving_office.slice(0, 16) : ''
    });
    setEditingId(user.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setIsLoading(true);
      try {
        await axios.delete(`${API_URL}/${id}`);
        await fetchUsers();
        await fetchStats();
      } catch (err) {
        const errorMsg = err.response?.data?.error || 'Failed to delete data';
        setError(errorMsg);
        console.error('Error deleting data:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleView = (user) => {
    setViewUser(user);
  };

  const closeViewModal = () => {
    setViewUser(null);
  };

  const handleCancel = () => {
    resetForm();
    setShowModal(false);
  };

  // Calculate stats from local data (fallback if API fails)
  const totalUsers = users.length;
  const currentlyInOffice = users.filter(user => {
    if (!user.date_in_office || !user.leaving_office) return false;
    const now = new Date();
    const inOffice = new Date(user.date_in_office);
    const leaving = new Date(user.leaving_office);
    return now >= inOffice && now <= leaving;
  }).length;

  return (
    <div className="office-hours-container">
      {/* Bootstrap Icons */}
      <link 
        rel="stylesheet" 
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.8.0/font/bootstrap-icons.css" 
      />
      
      <h2 className="mb-4 text-center text-primary">
        <i className="bi bi-clock-history me-2"></i>User Office Hours
      </h2>
      
      {error && (
        <div className="alert alert-danger" onAnimationEnd={() => setError('')}>
          {error}
        </div>
      )}
      
      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card text-white bg-primary stats-card">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-people-fill me-2"></i>Total Users
              </h5>
              <p className="card-text display-4">{stats.total_records || totalUsers}</p>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="card text-white bg-success stats-card">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-building me-2"></i>Currently in Office
              </h5>
              <p className="card-text display-4">{stats.currently_in_office || currentlyInOffice}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="d-flex justify-content-between mb-3">
        <button 
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i>Add Attendance
        </button>
        <div className="text-muted">
          Showing {users.length} records
        </div>
      </div>
      
      {/* Modal for Add/Edit Form */}
      {showModal && (
        <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg" style={{ marginTop: '100px' }}>
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">
                  {editingId ? 'Edit Attendance Record' : 'Add New Attendance'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={handleCancel}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">User ID</label>
                      <input
                        type="text"
                        className="form-control"
                        name="user_id"
                        value={formData.user_id}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Date in Office</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        name="date_in_office"
                        value={formData.date_in_office}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Leaving Office</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        name="leaving_office"
                        value={formData.leaving_office}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="modal-footer">
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          {editingId ? 'Updating...' : 'Submitting...'}
                        </>
                      ) : (
                        editingId ? 'Update Record' : 'Add Record'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* View User Modal */}
      {viewUser && (
        <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg" style={{ marginTop: '100px' }}>
            <div className="modal-content">
              <div className="modal-header bg-info text-white">
                <h5 className="modal-title">User Attendance Details</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={closeViewModal}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row mb-3">
                  <div className="col-md-4 fw-bold">User ID:</div>
                  <div className="col-md-8">{viewUser.user_id}</div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-4 fw-bold">User Name:</div>
                  <div className="col-md-8">{viewUser.user_name}</div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-4 fw-bold">Date in Office:</div>
                  <div className="col-md-8">
                    {viewUser.date_in_office ? new Date(viewUser.date_in_office).toLocaleString() : 'N/A'}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-4 fw-bold">Leaving Office:</div>
                  <div className="col-md-8">
                    {viewUser.leaving_office ? new Date(viewUser.leaving_office).toLocaleString() : 'N/A'}
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-md-4 fw-bold">Total Hours Worked:</div>
                  <div className="col-md-8">
                    {viewUser.total_hours || calculateHours(viewUser.date_in_office, viewUser.leaving_office)} hours
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-info" 
                  onClick={closeViewModal}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Users Table */}
      {isLoading && !users.length ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : users.length === 0 ? (
        <div className="alert alert-info text-center">
          <i className="bi bi-info-circle me-2"></i>No attendance records found. Add your first record!
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover table-bordered">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>User ID</th>
                <th>User Name</th>
                <th>Date in Office</th>
                <th>Leaving Office</th>
                <th>Total Hours</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.user_id}</td>
                  <td>{user.user_name}</td>
                  <td>{user.date_in_office ? new Date(user.date_in_office).toLocaleString() : 'N/A'}</td>
                  <td>{user.leaving_office ? new Date(user.leaving_office).toLocaleString() : 'N/A'}</td>
                  <td>{user.total_hours || calculateHours(user.date_in_office, user.leaving_office)} hours</td>
                  <td className="action-buttons">
                    <button 
                      onClick={() => handleView(user)}
                      className="btn btn-sm btn-info"
                      title="View"
                    >
                      <i className="bi bi-eye"></i>
                    </button>
                    <button 
                      onClick={() => handleEdit(user)}
                      className="btn btn-sm btn-warning"
                      title="Edit"
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button 
                      onClick={() => handleDelete(user.id)}
                      className="btn btn-sm btn-danger"
                      title="Delete"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserOfficeHours;