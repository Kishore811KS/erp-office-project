import React, { useState, useEffect } from 'react';
import { FaEye, FaEdit, FaTrash, FaPlus, FaSearch, FaUser, FaCheck, FaTimes } from 'react-icons/fa';
import axios from 'axios';

const PermissionLeaveSystem = () => {
  // Get current user from localStorage
  const userId = localStorage.getItem("user_id") || "";
  const userName = localStorage.getItem("user_name") || "";
  const userRole = localStorage.getItem("user_type") || "employee";

  const currentUser = {
    id: userId,
    name: userName,
    role: userRole
  };

  // State management
  const [formData, setFormData] = useState({
    leaveType: 'permission',
    permissionType: 'firstHalf',
    leaveDuration: 'fullDay',
    startTime: '',
    endTime: '',
    reason: 'sick',
    mcFile: null,
    explanation: '',
    user_id: userId,
    user_name: userName,
    status: 'pending' // New status field
  });

  const [submissions, setSubmissions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // API base URL
  const API_URL = 'http://localhost:5000/api/permission_leave/';

  // Fetch all permission leaves
  const fetchLeaves = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(API_URL);
      // Filter leaves to show only current user's leaves unless admin
      const filteredLeaves = currentUser.role === 'admin' 
        ? response.data 
        : response.data.filter(leave => leave.user_id === currentUser.id);
      setSubmissions(filteredLeaves);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setSubmissions([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // Calculate statistics
  const stats = {
    total: submissions.length,
    pending: submissions.filter(s => s.status === 'pending').length,
    approved: submissions.filter(s => s.status === 'approved').length,
    rejected: submissions.filter(s => s.status === 'rejected').length,
  };

  // Filter submissions based on search term
  const filteredSubmissions = submissions.filter(submission =>
    submission.permission_id && submission.permission_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    
    // Handle checkbox differently
    if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: checked ? 'leave' : 'permission'
      });
    } else {
      setFormData({
        ...formData,
        [name]: files ? files[0] : value,
      });
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const formDataToSend = new FormData();
      // Map frontend field names to backend field names
      formDataToSend.append('leave_type', formData.leaveType);
      formDataToSend.append('permission_type', formData.permissionType);
      formDataToSend.append('leave_duration', formData.leaveDuration);
      formDataToSend.append('start_time', formData.startTime);
      formDataToSend.append('end_time', formData.endTime);
      formDataToSend.append('reason', formData.reason);
      formDataToSend.append('explanation', formData.explanation);
      formDataToSend.append('user_id', currentUser.id);
      formDataToSend.append('user_name', currentUser.name);
      formDataToSend.append('status', formData.status); // Include status
      
      if (formData.mcFile) {
        formDataToSend.append('mc_file', formData.mcFile);
      }

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formDataToSend, config);
      } else {
        await axios.post(API_URL, formDataToSend, config);
      }

      await fetchLeaves();
      
      // Reset form
      setFormData({
        leaveType: 'permission',
        permissionType: 'firstHalf',
        leaveDuration: 'fullDay',
        startTime: '',
        endTime: '',
        reason: 'sick',
        mcFile: null,
        explanation: '',
        user_id: userId,
        user_name: userName,
        status: 'pending'
      });
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };
 
  // Handle edit action
  const handleEdit = (id) => {
    const leaveToEdit = submissions.find(leave => leave._id === id);
    if (leaveToEdit) {
      setFormData({
        leaveType: leaveToEdit.leave_type || 'permission',
        permissionType: leaveToEdit.permission_type || 'firstHalf',
        leaveDuration: leaveToEdit.leave_duration || 'fullDay',
        startTime: leaveToEdit.start_time || '',
        endTime: leaveToEdit.end_time || '',
        reason: leaveToEdit.reason || 'sick',
        mcFile: null,
        explanation: leaveToEdit.explanation || '',
        user_id: currentUser.id,
        user_name: currentUser.name,
        status: leaveToEdit.status || 'pending'
      });
      setEditingId(id);
      setShowForm(true);
    }
  };

  // Handle delete action
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setIsLoading(true);
      try {
        await axios.delete(`${API_URL}/${id}`);
        await fetchLeaves();
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Color palette
  const colors = {
    primary: '#4a6bff',
    secondary: '#6c757d',
    success: '#28a745',
    danger: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',
    light: '#f8f9fa',
    dark: '#343a40',
    background: '#f5f7fa',
    cardBg1: '#e3f2fd',
    cardBg2: '#e8f5e9',
    cardBg3: '#fff3cd',
    textDark: '#2c3e50',
    textLight: '#ffffff',
    border: '#e2e8f0',
  };

  // Stat Card Component
  const StatCard = ({ title, value, color }) => (
    <div style={{
      flex: '1',
      minWidth: '150px',
      margin: '0 10px 20px',
      borderRadius: '10px',
      overflow: 'hidden',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
      backgroundColor: color,
      transition: 'transform 0.3s ease'
    }}>
      <div style={{ padding: '15px', textAlign: 'center' }}>
        <div style={{ 
          fontSize: '14px',
          color: colors.textDark,
          marginBottom: '5px',
          fontWeight: '600'
        }}>{title}</div>
        <div style={{ 
          fontSize: '24px',
          fontWeight: '700',
          color: colors.dark
        }}>{value}</div>
      </div>
    </div>
  );

  if (isLoading && submissions.length === 0) {
    return (
      <div style={{
        backgroundColor: colors.background,
        padding: '30px',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (error && submissions.length === 0) {
    return (
      <div style={{
        backgroundColor: colors.background,
        padding: '30px',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      }}>
        <div style={{ color: colors.danger }}>Error: {error}</div>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: colors.background,
      padding: '30px',
      minHeight: '100vh',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    }}>
      {/* Header Section */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap'
      }}>
        <div>
          <h1 style={{
            color: colors.textDark,
            margin: '0',
            fontSize: '28px',
            fontWeight: '700'
          }}>Permission/Leave Management</h1>
          <div style={{ display: 'flex', alignItems: 'center', marginTop: '5px' }}>
            <FaUser style={{ marginRight: '8px', color: colors.primary }} />
            <span>{currentUser.name} ({currentUser.role})</span>
          </div>
        </div>
        
        <button 
          style={{
            backgroundColor: colors.primary,
            color: colors.textLight,
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
            transition: 'all 0.3s ease'
          }}
          onClick={() => setShowForm(true)}
        >
          <FaPlus style={{ marginRight: '8px' }} />
          Add Permission/Leave
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        margin: '0 -10px 20px',
        justifyContent: 'center'
      }}>
        <StatCard title="Total Requests" value={stats.total} color={colors.cardBg1} />
        <StatCard title="Pending" value={stats.pending} color={colors.cardBg2} />
        <StatCard title="Approved" value={stats.approved} color={colors.cardBg3} />
      </div>

      {/* Search Bar */}
      <div style={{
        marginBottom: '30px',
        position: 'relative'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: colors.textLight,
          borderRadius: '6px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          <div style={{
            padding: '10px 15px',
            backgroundColor: '#e9ecef',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <FaSearch style={{ color: colors.secondary }} />
          </div>
          <input
            type="text"
            placeholder="Search by Permission ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: '1',
              padding: '12px 15px',
              border: 'none',
              outline: 'none',
              fontSize: '14px'
            }}
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '10px 15px',
          borderRadius: '4px',
          marginBottom: '20px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: '1000',
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: colors.textLight,
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            width: '100%',
            maxWidth: '700px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              backgroundColor: colors.primary,
              color: colors.textLight,
              padding: '15px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: `1px solid ${colors.primary}`
            }}>
              <h3 style={{ margin: '0', fontSize: '18px' }}>
                {editingId ? 'Edit Request' : 'Add New Permission/Leave'}
              </h3>
              <button 
                style={{
                  background: 'none',
                  border: 'none',
                  color: colors.textLight,
                  fontSize: '20px',
                  cursor: 'pointer',
                  padding: '5px'
                }}
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ padding: '20px' }}>
              <form onSubmit={handleSubmit}>
                {/* Leave Type Checkbox */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '20px',
                  padding: '10px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '6px'
                }}>
                  <input
                    type="checkbox"
                    id="leaveTypeCheckbox"
                    name="leaveType"
                    checked={formData.leaveType === 'leave'}
                    onChange={handleInputChange}
                    style={{
                      marginRight: '10px',
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer'
                    }}
                  />
                  <label htmlFor="leaveTypeCheckbox" style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: colors.textDark,
                    cursor: 'pointer'
                  }}>
                    This is a Leave Request (uncheck for Permission)
                  </label>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                  gap: '20px',
                  marginBottom: '20px'
                }}>
                  {formData.leaveType === 'permission' ? (
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        color: colors.textDark,
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>Permission Type</label>
                      <select 
                        name="permissionType" 
                        value={formData.permissionType} 
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '6px',
                          border: `1px solid ${colors.border}`,
                          fontSize: '14px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="firstHalf">First Half</option>
                        <option value="secondHalf">Second Half</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        color: colors.textDark,
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>Leave Duration</label>
                      <select 
                        name="leaveDuration" 
                        value={formData.leaveDuration} 
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '6px',
                          border: `1px solid ${colors.border}`,
                          fontSize: '14px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="fullDay">Full Day</option>
                        <option value="firstHalf">First Half</option>
                        <option value="secondHalf">Second Half</option>
                      </select>
                    </div>
                  )}
                </div>

                {formData.leaveType === 'permission' && (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '20px',
                    marginBottom: '20px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        color: colors.textDark,
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>Start Time</label>
                      <input 
                        type="time" 
                        name="startTime" 
                        value={formData.startTime} 
                        onChange={handleInputChange} 
                        required 
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '6px',
                          border: `1px solid ${colors.border}`,
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        color: colors.textDark,
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>End Time</label>
                      <input 
                        type="time" 
                        name="endTime" 
                        value={formData.endTime} 
                        onChange={handleInputChange} 
                        required 
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '6px',
                          border: `1px solid ${colors.border}`,
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>
                )}

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                  gap: '20px',
                  marginBottom: '20px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '8px',
                      color: colors.textDark,
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>Reason</label>
                    <select 
                      name="reason" 
                      value={formData.reason} 
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '6px',
                        border: `1px solid ${colors.border}`,
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="sick">Sick</option>
                      <option value="personal">Personal</option>
                      <option value="vacation">Vacation</option>
                      <option value="family">Family Event</option>
                      <option value="emergency">Emergency</option>
                      <option value="official">Official Duty</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  {formData.reason === 'sick' && (
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        color: colors.textDark,
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>Medical Certificate (MC)</label>
                      <input 
                        type="file" 
                        accept="image/*,.pdf,.doc,.docx" 
                        onChange={handleInputChange}
                        name="mcFile"
                        required={formData.reason === 'sick'}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '6px',
                          border: `1px solid ${colors.border}`,
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Status Field (only visible when editing and user is admin) */}
                {editingId && currentUser.role === 'admin' && (
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      marginBottom: '8px',
                      color: colors.textDark,
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>Status</label>
                    <select 
                      name="status" 
                      value={formData.status} 
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '6px',
                        border: `1px solid ${colors.border}`,
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                )}

                {(formData.reason !== 'sick' && formData.reason !== 'vacation') && (
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      marginBottom: '8px',
                      color: colors.textDark,
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>
                      {formData.reason === 'personal' ? 'Personal Reason Explanation' : 
                       formData.reason === 'family' ? 'Family Event Details' :
                       formData.reason === 'emergency' ? 'Emergency Details' :
                       formData.reason === 'official' ? 'Official Duty Details' : 'Reason Explanation'}
                    </label>
                    <textarea 
                      name="explanation" 
                      value={formData.explanation} 
                      onChange={handleInputChange} 
                      required 
                      rows="3"
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '6px',
                        border: `1px solid ${colors.border}`,
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                      placeholder={
                        formData.reason === 'personal' ? 'Please explain your personal reason...' : 
                        formData.reason === 'family' ? 'Please provide details about the family event...' :
                        formData.reason === 'emergency' ? 'Please describe the emergency situation...' :
                        formData.reason === 'official' ? 'Please provide details about the official duty...' : 
                        'Please explain your reason...'
                      }
                    />
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  paddingTop: '20px',
                  borderTop: `1px solid ${colors.border}`
                }}>
                  <button 
                    type="button" 
                    style={{
                      padding: '10px 20px',
                      borderRadius: '6px',
                      border: `1px solid ${colors.secondary}`,
                      backgroundColor: colors.textLight,
                      color: colors.secondary,
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{
                      padding: '10px 20px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: colors.primary,
                      color: colors.textLight,
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Processing...' : (editingId ? 'Update' : 'Submit')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Submissions Table */}
      <div style={{
        backgroundColor: colors.textLight,
        borderRadius: '10px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '600px'
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#f8f9fa',
                borderBottom: `2px solid ${colors.border}`
              }}>
                <th style={{
                  padding: '15px',
                  textAlign: 'left',
                  color: colors.textDark,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>Permission ID</th>
                <th style={{
                  padding: '15px',
                  textAlign: 'left',
                  color: colors.textDark,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>Type</th>
                <th style={{
                  padding: '15px',
                  textAlign: 'left',
                  color: colors.textDark,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>Duration</th>
                <th style={{
                  padding: '15px',
                  textAlign: 'left',
                  color: colors.textDark,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>Reason</th>
                <th style={{
                  padding: '15px',
                  textAlign: 'left',
                  color: colors.textDark,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>Status</th>
                <th style={{
                  padding: '15px',
                  textAlign: 'left',
                  color: colors.textDark,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.length > 0 ? (
                filteredSubmissions.map((submission) => (
                  <tr 
                    key={submission._id} 
                    style={{
                      borderBottom: `1px solid ${colors.border}`,
                      backgroundColor: submissions.indexOf(submission) % 2 === 0 ? colors.textLight : '#f8f9fa',
                      transition: 'background-color 0.3s ease'
                    }}
                  >
                    <td style={{
                      padding: '15px',
                      color: colors.textDark,
                      fontSize: '14px'
                    }}>{submission.permission_id}</td>
                    <td style={{
                      padding: '15px',
                      color: colors.textDark,
                      fontSize: '14px'
                    }}>
                      {submission.leave_type === 'permission' ? (
                        <span style={{ color: colors.primary, fontWeight: '600' }}>Permission</span>
                      ) : (
                        <span style={{ color: colors.success, fontWeight: '600' }}>Leave</span>
                      )}
                    </td>
                    <td style={{
                      padding: '15px',
                      color: colors.textDark,
                      fontSize: '14px'
                    }}>
                      {submission.leave_type === 'leave' ? (
                        submission.leave_duration === 'fullDay' ? 'Full Day' : 
                        submission.leave_duration === 'firstHalf' ? 'First Half' : 'Second Half'
                      ) : (
                        `${submission.start_time} - ${submission.end_time}`
                      )}
                    </td>
                    <td style={{
                      padding: '15px',
                      color: colors.textDark,
                      fontSize: '14px'
                    }}>
                      {submission.reason === 'sick' ? (
                        <span style={{ color: colors.danger, fontWeight: '600' }}>Sick</span>
                      ) : submission.reason === 'personal' ? (
                        <span style={{ color: colors.warning, fontWeight: '600' }}>Personal</span>
                      ) : submission.reason === 'vacation' ? (
                        <span style={{ color: '#17a2b8', fontWeight: '600' }}>Vacation</span>
                      ) : submission.reason === 'family' ? (
                        <span style={{ color: '#6f42c1', fontWeight: '600' }}>Family Event</span>
                      ) : submission.reason === 'emergency' ? (
                        <span style={{ color: '#fd7e14', fontWeight: '600' }}>Emergency</span>
                      ) : submission.reason === 'official' ? (
                        <span style={{ color: '#20c997', fontWeight: '600' }}>Official Duty</span>
                      ) : (
                        <span style={{ color: '#9c27b0', fontWeight: '600' }}>Other</span>
                      )}
                    </td>
                    <td style={{
                      padding: '15px',
                      color: colors.textDark,
                      fontSize: '14px'
                    }}>
                      {submission.status === 'pending' ? (
                        <span style={{ 
                          backgroundColor: '#fff3cd',
                          color: '#856404',
                          padding: '5px 10px',
                          borderRadius: '20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          <FaEye style={{ marginRight: '5px' }} />
                          Pending
                        </span>
                      ) : submission.status === 'approved' ? (
                        <span style={{ 
                          backgroundColor: '#d4edda',
                          color: '#155724',
                          padding: '5px 10px',
                          borderRadius: '20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          <FaCheck style={{ marginRight: '5px' }} />
                          Approved
                        </span>
                      ) : (
                        <span style={{ 
                          backgroundColor: '#f8d7da',
                          color: '#721c24',
                          padding: '5px 10px',
                          borderRadius: '20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          <FaTimes style={{ marginRight: '5px' }} />
                          Rejected
                        </span>
                      )}
                    </td>
                    <td style={{
                      padding: '15px',
                      color: colors.textDark,
                      fontSize: '14px'
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '8px'
                      }}>
                        <button 
                          style={{
                            backgroundColor: 'transparent',
                            border: `1px solid ${colors.primary}`,
                            color: colors.primary,
                            borderRadius: '4px',
                            padding: '6px 10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s ease'
                          }}
                          onClick={() => handleEdit(submission._id)}
                        >
                          <FaEdit style={{ marginRight: '5px' }} />
                          Edit
                        </button>
                        <button 
                          style={{
                            backgroundColor: 'transparent',
                            border: `1px solid ${colors.danger}`,
                            color: colors.danger,
                            borderRadius: '4px',
                            padding: '6px 10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s ease'
                          }}
                          onClick={() => handleDelete(submission._id)}
                        >
                          <FaTrash style={{ marginRight: '5px' }} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td 
                    colSpan="6" 
                    style={{
                      padding: '30px',
                      textAlign: 'center',
                      color: colors.secondary,
                      fontSize: '16px'
                    }}
                  >
                    {submissions.length === 0 ? 
                      'No submissions yet. Click "Add Permission/Leave" to create one.' : 
                      'No matching records found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PermissionLeaveSystem;