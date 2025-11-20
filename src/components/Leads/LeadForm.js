import React, { useState, useEffect } from "react";
import { 
  FaIdCard, FaUser, FaBuilding, FaPhone, FaWhatsapp, FaEnvelope, 
  FaMapMarkerAlt, FaCity, FaGlobe, FaUserTie, FaCalendarAlt, 
  FaEdit, FaCheckCircle, FaPlus, FaTimes, FaSearch, FaTrash, 
  FaStickyNote, FaSort, FaSortUp, FaSortDown, FaChevronDown,
  FaEye
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import "../../styles/Leads.css";

const LeadsPage = () => {
  const [formData, setFormData] = useState({
    leadId: "",
    leadName: "",
    companyName: "",
    phoneNo: "",
    WhatsAppNo: "",
    emailId: "",
    address: "",
    city: "",
    state: "",
    country: "",
    leadOwner: "",
    leadStatus: "new",
    statusNote: "",
    createdBy: "",
    createdOn: ""
  });

  const [showPopup, setShowPopup] = useState(false);
  const [leads, setLeads] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("leadName");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "leadName", direction: "asc" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [isLoading, setIsLoading] = useState(true);
  const [viewLead, setViewLead] = useState(null);

  // API Integration
  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/leads', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch leads');
      }
      
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid data format received from server');
      }

      const formattedLeads = data.map(lead => ({
        leadId: lead.id,
        leadName: lead.lead_name || '',
        companyName: lead.company_name || '',
        phoneNo: lead.phone_no || '',
        WhatsAppNo: lead.whatsapp_no || '',
        emailId: lead.email_id || '',
        address: lead.address || '',
        city: lead.city || '',
        state: lead.state || '',
        country: lead.country || '',
        leadOwner: lead.lead_owner || '',
        leadStatus: lead.lead_status || 'new',
        statusNote: lead.status_note || '',
        createdBy: lead.created_by || '',
        createdOn: lead.created_on ? new Date(lead.created_on).toISOString().split('T')[0] : ''
      }));
      
      setLeads(formattedLeads);
    } catch (error) {
      console.error('Error fetching leads:', error);
      showErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const createLead = async (leadData) => {
    try {
      const response = await fetch('http://localhost:5000/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          lead_name: leadData.leadName,
          company_name: leadData.companyName,
          phone_no: leadData.phoneNo,
          whatsapp_no: leadData.WhatsAppNo,
          email_id: leadData.emailId,
          address: leadData.address,
          city: leadData.city,
          state: leadData.state,
          country: leadData.country,
          lead_owner: leadData.leadOwner,
          lead_status: leadData.leadStatus,
          status_note: leadData.statusNote,
          created_by: leadData.createdBy
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to create lead');
      }
      
      const newLead = await response.json();
      return {
        leadId: newLead.id,
        leadName: newLead.lead_name || '',
        companyName: newLead.company_name || '',
        phoneNo: newLead.phone_no || '',
        WhatsAppNo: newLead.whatsapp_no || '',
        emailId: newLead.email_id || '',
        address: newLead.address || '',
        city: newLead.city || '',
        state: newLead.state || '',
        country: newLead.country || '',
        leadOwner: newLead.lead_owner || '',
        leadStatus: newLead.lead_status || 'new',
        statusNote: newLead.status_note || '',
        createdBy: newLead.created_by || '',
        createdOn: newLead.created_on ? new Date(newLead.created_on).toISOString().split('T')[0] : ''
      };
    } catch (error) {
      console.error('Error creating lead:', error);
      throw error;
    }
  };

  const updateLead = async (leadId, leadData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          lead_name: leadData.leadName,
          company_name: leadData.companyName,
          phone_no: leadData.phoneNo,
          whatsapp_no: leadData.WhatsAppNo,
          email_id: leadData.emailId,
          address: leadData.address,
          city: leadData.city,
          state: leadData.state,
          country: leadData.country,
          lead_owner: leadData.leadOwner,
          lead_status: leadData.leadStatus,
          status_note: leadData.statusNote,
          created_by: leadData.createdBy
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Update failed:', errorData);
        throw new Error(errorData.message || 'Failed to update lead');
      }
      
      const updatedLead = await response.json();
      return {
        leadId: updatedLead.id,
        leadName: updatedLead.lead_name || '',
        companyName: updatedLead.company_name || '',
        phoneNo: updatedLead.phone_no || '',
        WhatsAppNo: updatedLead.whatsapp_no || '',
        emailId: updatedLead.email_id || '',
        address: updatedLead.address || '',
        city: updatedLead.city || '',
        state: updatedLead.state || '',
        country: updatedLead.country || '',
        leadOwner: updatedLead.lead_owner || '',
        leadStatus: updatedLead.lead_status || 'new',
        statusNote: updatedLead.status_note || '',
        createdBy: updatedLead.created_by || '',
        createdOn: updatedLead.created_on ? new Date(updatedLead.created_on).toISOString().split('T')[0] : ''
      };
    } catch (error) {
      console.error('Update error:', error);
      throw error;
    }
  };

  const deleteLead = async (Id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/leads/${Id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Delete failed:', errorData);
        throw new Error(errorData.message || 'Failed to delete lead');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Delete error:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (editIndex !== null) {
        // Update existing lead
        const updatedLead = await updateLead(formData.leadId, formData);
        const updatedLeads = [...leads];
        updatedLeads[editIndex] = updatedLead;
        setLeads(updatedLeads);
        showSuccessMessage("Lead updated successfully!");
      } else {
        // Add new lead
        const newLead = await createLead(formData);
        setLeads(prev => [...prev, newLead]);
        showSuccessMessage("Lead added successfully!");
      }
      
      setShowPopup(false);
      resetForm();
    } catch (error) {
      console.error('Submit error:', error);
      showErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      leadId: "",
      leadName: "",
      companyName: "",
      phoneNo: "",
      WhatsAppNo: "",
      emailId: "",
      address: "",
      city: "",
      state: "",
      country: "",
      leadOwner: "",
      leadStatus: "new",
      statusNote: "",
      createdBy: "",
      createdOn: ""
    });
    setEditIndex(null);
  };

  const handleCancel = () => {
    setShowPopup(false);
    resetForm();
  };

  const handleEdit = (index) => {
    setFormData(leads[index]);
    setEditIndex(index);
    setShowPopup(true);
  };

  const handleView = (lead) => {
    setViewLead(lead);
  };

  const handleCloseView = () => {
    setViewLead(null);
  };

  const handleDelete = async (index) => {
    if (window.confirm("Are you sure you want to delete this lead?")) {
      try {
        const leadId = leads[index].leadId;
        await deleteLead(leadId);
        const updatedLeads = [...leads];
        updatedLeads.splice(index, 1);
        setLeads(updatedLeads);
        showSuccessMessage("Lead deleted successfully!");
      } catch (error) {
        console.error('Delete error:', error);
        showErrorMessage(error.message);
      }
    }
  };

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
    { value: "leadName", label: "Lead Name" },
    { value: "companyName", label: "Company" },
    { value: "leadId", label: "Lead ID" },
    { value: "leadStatus", label: "Status" }
  ];

  const sortedLeads = [...leads].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const filteredLeads = sortedLeads.filter(lead => {
    if (!searchQuery) return true;
    const value = lead[searchField]?.toString().toLowerCase();
    return value?.includes(searchQuery.toLowerCase());
  });

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort style={{ opacity: 0.3 }} />;
    return sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      new: { label: "New", color: "#4FC3F7" },
      open: { label: "Open", color: "#26A69A" },
      initial_contact: { label: "Initial Contact", color: "#5C6BC0" },
      second_contact: { label: "Second Contact", color: "#7E57C2" },
      no_response: { label: "No Response", color: "#78909C" },
      unqualified: { label: "Unqualified", color: "#EF5350" },
      close: { label: "Closed", color: "#66BB6A" }
    };
    
    const statusInfo = statusMap[status] || { label: status, color: "#546E7A" };
    
    return (
      <span 
        className="status-badge" 
        style={{ backgroundColor: statusInfo.color }}
      >
        {statusInfo.label}
      </span>
    );
  };

  return (
    <div className="leads-container">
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
          Leads Management
        </Typography>
      </div>

      <div className="stats-container">
        <StatCard 
          value={leads.length} 
          label="Total Leads" 
          icon={<FaUser />}
          gradient="linear-gradient(135deg, #E0F7FA 0%, #80DEEA 100%)"
        />
        <StatCard 
          value={leads.filter(l => l.leadStatus === "new").length} 
          label="New Leads" 
          icon={<FaPlus />}
          gradient="linear-gradient(135deg, #E1F5FE 0%, #4FC3F7 100%)"
        />
        <StatCard 
          value={leads.filter(l => l.leadStatus === "close").length} 
          label="Closed Leads" 
          icon={<FaCheckCircle />}
          gradient="linear-gradient(135deg, #E3F2FD 0%, #64B5F6 100%)"
        />
      </div>

      <div className="controls-container">
        <button className="add-button" onClick={() => setShowPopup(true)}>
          <FaPlus /> Add Lead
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
              placeholder={`Search by ${searchField === 'leadName' ? 'lead name' : searchField === 'companyName' ? 'company' : searchField === 'leadId' ? 'lead_id' : 'status'}`}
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
                {editIndex !== null ? "Edit Lead" : "Add Lead"}
              </Typography>
              <button className="icon-button" onClick={handleCancel}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form">
              <div className="three-column-grid">
                {[
                  { label: 'Lead ID', name: 'leadId', type: 'text', icon: <FaIdCard />, required: true, disabled: editIndex !== null },
                  { label: 'Lead Name', name: 'leadName', type: 'text', icon: <FaUser />, required: true },
                  { label: 'Company Name', name: 'companyName', type: 'text', icon: <FaBuilding />, required: true },
                  { label: 'Phone Number', name: 'phoneNo', type: 'tel', icon: <FaPhone />, required: true },
                  { label: 'WhatsApp Number', name: 'WhatsAppNo', type: 'tel', icon: <FaWhatsapp /> },
                  { label: 'Email ID', name: 'emailId', type: 'email', icon: <FaEnvelope />, required: true },
                  { label: 'City', name: 'city', type: 'text', icon: <FaCity /> },
                  { label: 'State', name: 'state', type: 'text', icon: <FaGlobe /> },
                  { label: 'Country', name: 'country', type: 'text', icon: <FaGlobe /> },
                  { label: 'Lead Owner', name: 'leadOwner', type: 'text', icon: <FaUserTie /> },
                  { label: 'Created By', name: 'createdBy', type: 'text', icon: <FaUserTie /> },
                  { label: 'Created On', name: 'createdOn', type: 'date', icon: <FaCalendarAlt /> },
                ].map(({ label, name, type, icon, required, disabled }) => (
                  <div className="form-group" key={name}>
                    <label className="form-label">
                      {label} {required && <span className="required">*</span>}
                    </label>
                    <div className="input-group">
                      <span className="input-icon">{icon}</span>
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
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-group full-width">
                <label className="form-label">Address</label>
                <div className="input-group">
                  <span className="input-icon"><FaMapMarkerAlt /></span>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="2"
                    className="form-textarea"
                    placeholder="Enter full address"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Lead Status <span className="required">*</span></label>
                <div className="input-group">
                  <span className="input-icon"><FaCheckCircle /></span>
                  <select
                    name="leadStatus"
                    value={formData.leadStatus}
                    onChange={handleChange}
                    required
                    className="form-input"
                  >
                    <option value="" disabled>Select Lead Status</option>
                    <option value="new">New</option>
                    <option value="open">Open</option>
                    <option value="initial_contact">Initial Contact</option>
                    <option value="second_contact">Second Contact</option>
                    <option value="no_response">No Response</option>
                    <option value="unqualified">Unqualified</option>
                    <option value="close">Closed</option>
                  </select>
                </div>
              </div>

              <div className="form-group full-width">
                <label className="form-label">Status Note</label>
                <div className="input-group">
                  <span className="input-icon"><FaStickyNote /></span>
                  <textarea
                    name="statusNote"
                    value={formData.statusNote}
                    onChange={handleChange}
                    rows="3"
                    className="form-textarea"
                    placeholder="Enter status notes..."
                  />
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
                  className="cancel-button"
                  onClick={handleCancel}
                >
                  <FaTimes style={{ marginRight: 8 }} /> 
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewLead && (
        <div className="popup-overlay">
          <div className="popup">
            <div className="popup-header">
              <Typography variant="h5" className="popup-title">
                Lead Details
              </Typography>
              <button className="icon-button" onClick={handleCloseView}>
                <FaTimes />
              </button>
            </div>
            
            <div className="lead-details">
              <div className="detail-row">
                <span className="detail-label">Lead ID:</span>
                <span className="detail-value">{viewLead.leadId}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Lead Name:</span>
                <span className="detail-value">{viewLead.leadName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Company:</span>
                <span className="detail-value">{viewLead.companyName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{viewLead.phoneNo}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{viewLead.emailId}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Address:</span>
                <span className="detail-value">{viewLead.address || '-'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">City:</span>
                <span className="detail-value">{viewLead.city || '-'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status:</span>
                <span className="detail-value">
                  {getStatusBadge(viewLead.leadStatus)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status Note:</span>
                <span className="detail-value">{viewLead.statusNote || '-'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="loading-container">
          <CircularProgress />
          <Typography variant="h6" style={{ marginTop: '20px' }}>Loading leads...</Typography>
        </div>
      ) : (
        <div className="table-container">
          {filteredLeads.length === 0 ? (
            <div className="no-results">
              <Typography variant="h6" className="no-results-text">
                {searchQuery 
                  ? "No matching leads found" 
                  : "No leads recorded yet. Click 'Add Lead' to get started."}
              </Typography>
            </div>
          ) : (
            <table className="leads-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('leadId')}>
                    <div className="table-header">
                      lead_id {getSortIcon('leadId')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('leadName')}>
                    <div className="table-header">
                      Lead Name {getSortIcon('leadName')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('companyName')}>
                    <div className="table-header">
                      Company {getSortIcon('companyName')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('phoneNo')}>
                    <div className="table-header">
                      Phone {getSortIcon('phoneNo')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('emailId')}>
                    <div className="table-header">
                      Email {getSortIcon('emailId')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('leadStatus')}>
                    <div className="table-header">
                      Status {getSortIcon('leadStatus')}
                    </div>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead, index) => (
                  <tr key={index}>
                    <td>{lead.leadId}</td>
                    <td>{lead.leadName}</td>
                    <td>{lead.companyName}</td>
                    <td>{lead.phoneNo}</td>
                    <td>{lead.emailId}</td>
                    <td>
                      {getStatusBadge(lead.leadStatus)}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-button view"
                          onClick={() => handleView(lead)}
                        >
                          <FaEye /> View
                        </button>
                        <button 
                          className="action-button edit"
                          onClick={() => handleEdit(index)}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button 
                          className="action-button delete"
                          onClick={() => handleDelete(index)}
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

export default LeadsPage;