import React, { useState, useEffect } from 'react';
import "../../styles/enquiry.css";

const API_BASE_URL = 'http://localhost:5000/api/enquiry'; // Update with your API base URL

const EnquiryForm = () => {
  // Get user info from localStorage
  const userId = localStorage.getItem("user_id") || "";
  const userName = localStorage.getItem("user_name") || "";

  // Form state
  const [formData, setFormData] = useState({
    enquiryName: '',
    companyName: '',
    phoneNumber: '',
    whatsappNumber: '',
    emailId: '',
    address: '',
    enquiryStatus: 'New',
    enquiryNotes: ''
  });

  // UI state
  const [enquiries, setEnquiries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEnquiry, setCurrentEnquiry] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch enquiries from API
  const fetchEnquiries = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/enquiry`);
      if (!response.ok) {
        throw new Error('Failed to fetch enquiries');
      }
      const data = await response.json();
      setEnquiries(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching enquiries:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load enquiries on component mount
  useEffect(() => {
    fetchEnquiries();
  }, []);

  // Filter enquiries based on search term
  const filteredEnquiries = enquiries.filter(enquiry => {
    if (!enquiry) return false;
    const searchLower = searchTerm.toLowerCase();
    return (
      (enquiry.enquiry_name && enquiry.enquiry_name.toLowerCase().includes(searchLower)) ||
      (enquiry.company_name && enquiry.company_name.toLowerCase().includes(searchLower)) ||
      (enquiry.phone_number && enquiry.phone_number.includes(searchTerm)) ||
      (enquiry.email_id && enquiry.email_id.toLowerCase().includes(searchLower)) ||
      (enquiry.enquiry_status && enquiry.enquiry_status.toLowerCase().includes(searchLower)) ||
      (enquiry.enquiry_id && enquiry.enquiry_id.toString().includes(searchTerm)
    ));
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);
    
    try {
      const apiUrl = isEditMode && currentEnquiry 
        ? `${API_BASE_URL}/enquiry/${currentEnquiry.enquiry_id}` 
        : `${API_BASE_URL}/enquiry`;
      
      const method = isEditMode ? 'PUT' : 'POST';
      
      const payload = {
        enquiryName: formData.enquiryName,
        companyName: formData.companyName,
        phoneNumber: formData.phoneNumber,
        whatsappNumber: formData.whatsappNumber,
        emailId: formData.emailId,
        address: formData.address,
        createdBy: userId, // Using the userId from localStorage
        enquiryStatus: formData.enquiryStatus,
        enquiryNotes: formData.enquiryNotes
      };
      
      const response = await fetch(apiUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save enquiry');
      }
      
      // Refresh the enquiries list
      await fetchEnquiries();
      
      // Reset form
      resetForm();
      setShowForm(false);
    } catch (err) {
      setError(err.message);
      console.error('Error saving enquiry:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset form to initial state
  const resetForm = () => {
    setFormData({
      enquiryName: '',
      companyName: '',
      phoneNumber: '',
      whatsappNumber: '',
      emailId: '',
      address: '',
      enquiryStatus: 'New',
      enquiryNotes: ''
    });
    setIsEditMode(false);
    setCurrentEnquiry(null);
  };

  // Edit enquiry
  const handleEdit = (enquiry) => {
    setFormData({
      enquiryName: enquiry.enquiry_name,
      companyName: enquiry.company_name,
      phoneNumber: enquiry.phone_number,
      whatsappNumber: enquiry.whatsapp_number,
      emailId: enquiry.email_id,
      address: enquiry.address,
      enquiryStatus: enquiry.enquiry_status,
      enquiryNotes: enquiry.enquiry_notes
    });
    setIsEditMode(true);
    setCurrentEnquiry(enquiry);
    setShowForm(true);
    setShowViewModal(false);
  };

  // Delete enquiry
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this enquiry?')) {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/enquiry/${id}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) {
          throw new Error('Failed to delete enquiry');
        }
        
        // Refresh the enquiries list
        await fetchEnquiries();
      } catch (err) {
        setError(err.message);
        console.error('Error deleting enquiry:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // View enquiry details
  const handleView = (enquiry) => {
    setCurrentEnquiry(enquiry);
    setShowViewModal(true);
  };

  // Count enquiries by status
  const statusCounts = enquiries.reduce((acc, enquiry) => {
    if (enquiry && enquiry.enquiry_status) {
      acc[enquiry.enquiry_status] = (acc[enquiry.enquiry_status] || 0) + 1;
    }
    return acc;
  }, {});

  return (
    <div className="enquiry-container">
      <h1>Enquiry Management System</h1>
      
      {/* Error message */}
      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}
      
      {/* Loading indicator */}
      {isLoading && <div className="loading-overlay">Loading...</div>}
      
      {/* Status Cards */}
      <div className="status-cards">
        <div className="card new">
          <h3>New</h3>
          <p>{statusCounts['New'] || 0}</p>
        </div>
        <div className="card in-progress">
          <h3>In Progress</h3>
          <p>{statusCounts['In Progress'] || 0}</p>
        </div>
        <div className="card completed">
          <h3>Completed</h3>
          <p>{statusCounts['Completed'] || 0}</p>
        </div>
        <div className="card cancelled">
          <h3>Cancelled</h3>
          <p>{statusCounts['Cancelled'] || 0}</p>
        </div>
        <div className="card total">
          <h3>Total</h3>
          <p>{enquiries.length}</p>
        </div>
      </div>
      
      {/* Search Bar and Add Button */}
      <div className="action-bar">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search enquiries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
        <button 
          className="add-enquiry-btn" 
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          disabled={isLoading}
        >
          Add New Enquiry
        </button>
      </div>
      
      {/* Popup Form */}
      {showForm && (
        <div className="popup-form-overlay">
          <div className="popup-form">
            <div className="form-header">
              <h2>{isEditMode ? 'Edit Enquiry' : 'Add New Enquiry'}</h2>
              <button 
                className="close-btn" 
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                disabled={isLoading}
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="enquiry-form">
              {isEditMode && currentEnquiry && (
                <div className="form-group">
                  <label>Enquiry ID:</label>
                  <input 
                    type="text" 
                    value={currentEnquiry.enquiry_id} 
                    readOnly 
                  />
                </div>
              )}
              
              <div className="form-group">
                <label>Enquiry Name:</label>
                <input 
                  type="text" 
                  name="enquiryName" 
                  value={formData.enquiryName} 
                  onChange={handleChange} 
                  required 
                  disabled={isLoading}
                />
              </div>
              
              <div className="form-group">
                <label>Company Name:</label>
                <input 
                  type="text" 
                  name="companyName" 
                  value={formData.companyName} 
                  onChange={handleChange} 
                  disabled={isLoading}
                />
              </div>
              
              <div className="form-group">
                <label>Phone Number:</label>
                <input 
                  type="tel" 
                  name="phoneNumber" 
                  value={formData.phoneNumber} 
                  onChange={handleChange} 
                  required 
                  disabled={isLoading}
                />
              </div>
              
              <div className="form-group">
                <label>WhatsApp Number:</label>
                <input 
                  type="tel" 
                  name="whatsappNumber" 
                  value={formData.whatsappNumber} 
                  onChange={handleChange} 
                  disabled={isLoading}
                />
              </div>
              
              <div className="form-group">
                <label>Email ID:</label>
                <input 
                  type="email" 
                  name="emailId" 
                  value={formData.emailId} 
                  onChange={handleChange} 
                  required 
                  disabled={isLoading}
                />
              </div>
              
              <div className="form-group">
                <label>Address:</label>
                <textarea 
                  name="address" 
                  value={formData.address} 
                  onChange={handleChange} 
                  disabled={isLoading}
                />
              </div>
              
            
              <div className="form-group">
                <label>Enquiry Status:</label>
                <select 
                  name="enquiryStatus" 
                  value={formData.enquiryStatus} 
                  onChange={handleChange}
                  disabled={isLoading}
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Enquiry Notes:</label>
                <textarea 
                  name="enquiryNotes" 
                  value={formData.enquiryNotes} 
                  onChange={handleChange} 
                  disabled={isLoading}
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : isEditMode ? 'Update Enquiry' : 'Submit Enquiry'}
                </button>
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* View Enquiry Modal */}
      {showViewModal && currentEnquiry && (
        <div className="popup-form-overlay">
          <div className="view-modal">
            <div className="modal-header">
              <h2>Enquiry Details</h2>
              <button 
                className="close-btn" 
                onClick={() => setShowViewModal(false)}
                disabled={isLoading}
              >
                &times;
              </button>
            </div>
            
            <div className="enquiry-details">
              <div className="detail-row">
                <span className="detail-label">Enquiry ID:</span>
                <span className="detail-value">{currentEnquiry.enquiry_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Enquiry Name:</span>
                <span className="detail-value">{currentEnquiry.enquiry_name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Company Name:</span>
                <span className="detail-value">{currentEnquiry.company_name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone Number:</span>
                <span className="detail-value">{currentEnquiry.phone_number}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">WhatsApp Number:</span>
                <span className="detail-value">{currentEnquiry.whatsapp_number}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email ID:</span>
                <span className="detail-value">{currentEnquiry.email_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Address:</span>
                <span className="detail-value">{currentEnquiry.address}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Created By:</span>
                <span className="detail-value">{currentEnquiry.created_by}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Created On:</span>
                <span className="detail-value">
                  {new Date(currentEnquiry.created_on).toLocaleDateString()}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status:</span>
                <span className={`detail-value status-badge ${currentEnquiry.enquiry_status.toLowerCase().replace(' ', '-')}`}>
                  {currentEnquiry.enquiry_status}
                </span>
              </div>
              <div className="detail-row notes">
                <span className="detail-label">Notes:</span>
                <span className="detail-value">{currentEnquiry.enquiry_notes}</span>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                className="edit-btn"
                onClick={() => {
                  setShowViewModal(false);
                  handleEdit(currentEnquiry);
                }}
                disabled={isLoading}
              >
                Edit
              </button>
              <button 
                className="close-btn"
                onClick={() => setShowViewModal(false)}
                disabled={isLoading}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Enquiries Table */}
      <h2>Submitted Enquiries</h2>
      {isLoading && !showForm && !showViewModal ? (
        <p className="loading-message">Loading enquiries...</p>
      ) : filteredEnquiries.length > 0 ? (
        <table className="enquiry-table">
          <thead>
            <tr>
              <th>Enquiry ID</th>
              <th>Enquiry Name</th>
              <th>Company</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEnquiries.map((enquiry) => (
              <tr key={enquiry.enquiry_id}>
                <td>{enquiry.enquiry_id}</td>
                <td>{enquiry.enquiry_name}</td>
                <td>{enquiry.company_name}</td>
                <td>{enquiry.phone_number}</td>
                <td>
                  <span className={`status-badge ${enquiry.enquiry_status.toLowerCase().replace(' ', '-')}`}>
                    {enquiry.enquiry_status}
                  </span>
                </td>
                <td>
                  <button 
                    className="action-btn view"
                    onClick={() => handleView(enquiry)}
                    disabled={isLoading}
                  >
                    View
                  </button>
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEdit(enquiry)}
                    disabled={isLoading}
                  >
                    Edit
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDelete(enquiry.enquiry_id)}
                    disabled={isLoading}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="no-enquiries">
          {searchTerm ? 'No matching enquiries found' : 'No enquiries submitted yet'}
        </p>
      )}
    </div>
  );
};

export default EnquiryForm;