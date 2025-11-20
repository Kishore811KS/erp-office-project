import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaBuilding, 
  FaWhatsapp, FaEdit, FaTrash, FaPlus, FaSearch, FaTimes, 
  FaChevronDown, FaEye, FaGlobe, FaPaperclip, FaDownload
} from "react-icons/fa";

const API_URL = 'http://localhost:5000/api/customers';

const CustomerForm = () => {
  const currentUser = {
    username: localStorage.getItem("user_name") || "admin",
    userId: localStorage.getItem("user_id") || "1"
  };

  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    companyName: "",
    email: "",
    phoneNo: "",
    whatsapp: "",
    address: "",
    city: "",
    state: "",
    country: ""
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showViewCard, setShowViewCard] = useState(false);
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(API_URL);
      setCustomers(data);
    } catch (err) {
      console.error("Error fetching customers:", err);
      alert("❌ Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      
      // Create preview for images
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          setFilePreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName) newErrors.firstName = "First name is required";
    if (!formData.lastName) newErrors.lastName = "Last name is required";
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Valid email is required";
    }
    if (!formData.phoneNo || !/^\d{10,15}$/.test(formData.phoneNo)) {
      newErrors.phoneNo = "Valid phone number is required";
    }
    if (!formData.address) newErrors.address = "Address is required";
    if (!formData.city) newErrors.city = "City is required";
    if (!formData.country) newErrors.country = "Country is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  try {
    const formPayload = new FormData();
    // Combine first and last name for backend
    formPayload.append('customer_name', `${formData.firstName} ${formData.lastName}`);
    formPayload.append('company_name', formData.companyName);
    formPayload.append('email_id', formData.email);
    formPayload.append('phone_no', formData.phoneNo);
    formPayload.append('whatsapp_no', formData.whatsapp);
    formPayload.append('address', formData.address);
    formPayload.append('city', formData.city);
    formPayload.append('state', formData.state);
    formPayload.append('country', formData.country);
    formPayload.append('created_by', currentUser.username);
    formPayload.append('modified_by', currentUser.username);
    
    if (file) {
      formPayload.append('attachment', file);
    }

    let response;
    if (editingId) {
      response = await axios.put(`${API_URL}/${editingId}`, formPayload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    } else {
      response = await axios.post(API_URL, formPayload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }

    if (response.data.message) {
      alert(`✅ ${response.data.message}`);
    } else {
      alert(`✅ ${editingId ? "Customer updated" : "Customer added"} successfully!`);
    }

    resetForm();
    fetchCustomers();
  } catch (err) {
    console.error("Error saving customer:", err);
    const errorMsg = err.response?.data?.error || 
                    err.response?.data?.message || 
                    "Failed to save customer";
    alert(`❌ ${errorMsg}`);
  }
};
  const handleEdit = (customer) => {
    const [firstName, lastName] = customer.customer_name.split(' ');
    setFormData({
      firstName: firstName || '',
      lastName: lastName || '',
      companyName: customer.company_name || '',
      email: customer.email_id || '',
      phoneNo: customer.phone_no || '',
      whatsapp: customer.whatsapp_no || '',
      address: customer.address || '',
      city: customer.city || '',
      state: customer.state || '',
      country: customer.country || ''
    });
    setEditingId(customer.id);
    setShowForm(true);
  };

  const handleView = (customer) => {
    setViewingCustomer(customer);
    setShowViewCard(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;
    
    try {
      await axios.delete(`${API_URL}/${id}`);
      alert("🗑️ Customer deleted successfully!");
      fetchCustomers();
    } catch (err) {
      console.error("Error deleting customer:", err);
      alert("❌ Failed to delete customer");
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      companyName: "",
      email: "",
      phoneNo: "",
      whatsapp: "",
      address: "",
      city: "",
      state: "",
      country: ""
    });
    setFile(null);
    setFilePreview(null);
    setEditingId(null);
    setShowForm(false);
    setShowViewCard(false);
    setErrors({});
  };

  const filteredCustomers = customers.filter(customer => {
    if (!searchQuery) return true;
    const searchStr = searchQuery.toLowerCase();
    return (
      customer.customer_name.toLowerCase().includes(searchStr) ||
      (customer.company_name && customer.company_name.toLowerCase().includes(searchStr)) ||
      customer.email_id.toLowerCase().includes(searchStr) ||
      customer.phone_no.includes(searchQuery) ||
      customer.id.toString().includes(searchQuery)
    );
  });

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const styles = {
    container: {
      padding: "20px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      maxWidth: "1400px",
      margin: "0 auto",
      backgroundColor: "#f8f9fa"
    },
    header: {
      color: "#2c3e50",
      marginBottom: "25px",
      fontSize: "28px",
      fontWeight: "600",
      borderBottom: "2px solid #e0e0e0",
      paddingBottom: "10px"
    },
    statsContainer: {
      display: "flex",
      gap: "20px",
      marginBottom: "25px",
      flexWrap: "wrap"
    },
    statCard: {
      flex: "1",
      minWidth: "200px",
      background: "#ffffff",
      padding: "20px",
      borderRadius: "10px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      transition: "transform 0.3s ease",
      ":hover": {
        transform: "translateY(-5px)"
      }
    },
    statValue: {
      fontSize: "24px",
      fontWeight: "bold",
      color: "#3498db",
      margin: "10px 0 0"
    },
    controls: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "25px",
      gap: "20px",
      flexWrap: "wrap"
    },
    addButton: {
      background: "#3498db",
      color: "white",
      border: "none",
      padding: "12px 20px",
      borderRadius: "8px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontWeight: "500",
      fontSize: "16px",
      transition: "background-color 0.3s ease",
      ":hover": {
        backgroundColor: "#2980b9"
      }
    },
    searchContainer: {
      position: "relative",
      flex: "1",
      minWidth: "300px"
    },
    searchIcon: {
      position: "absolute",
      left: "15px",
      top: "50%",
      transform: "translateY(-50%)",
      color: "#7f8c8d"
    },
    searchInput: {
      width: "100%",
      padding: "12px 15px 12px 40px",
      borderRadius: "8px",
      border: "1px solid #dfe6e9",
      fontSize: "16px",
      boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
      transition: "border-color 0.3s ease",
      ":focus": {
        outline: "none",
        borderColor: "#3498db"
      }
    },
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      backdropFilter: "blur(5px)"
    },
    modal: {
      background: "white",
      borderRadius: "12px",
      width: "850px",
      maxWidth: "95%",
      maxHeight: "90vh",
      overflowY: "auto",
      boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
    },
    viewCard: {
      background: "white",
      borderRadius: "12px",
      width: "500px",
      maxWidth: "95%",
      maxHeight: "90vh",
      overflowY: "auto",
      boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
    },
    modalHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px",
      borderBottom: "1px solid #ecf0f1",
      backgroundColor: "#f8f9fa",
      borderRadius: "12px 12px 0 0"
    },
    viewCardHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px",
      borderBottom: "1px solid #ecf0f1",
      backgroundColor: "#3498db",
      color: "white",
      borderRadius: "12px 12px 0 0"
    },
    viewCardBody: {
      padding: "20px"
    },
    viewCardRow: {
      display: "flex",
      alignItems: "center",
      gap: "15px",
      marginBottom: "15px",
      paddingBottom: "15px",
      borderBottom: "1px solid #f1f1f1"
    },
    viewCardIcon: {
      fontSize: "20px",
      color: "#3498db",
      minWidth: "30px"
    },
    viewCardLabel: {
      margin: "0",
      fontSize: "14px",
      color: "#7f8c8d",
      fontWeight: "500"
    },
    viewCardValue: {
      margin: "5px 0 0",
      fontSize: "16px",
      color: "#2c3e50",
      fontWeight: "500"
    },
    closeButton: {
      background: "none",
      border: "none",
      fontSize: "20px",
      cursor: "pointer",
      color: "#7f8c8d",
      transition: "color 0.3s ease",
      ":hover": {
        color: "#e74c3c"
      }
    },
    form: {
      padding: "20px"
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
      gap: "20px",
      marginBottom: "20px"
    },
    formGroup: {
      marginBottom: "15px"
    },
    inputGroup: {
      position: "relative",
      display: "flex",
      alignItems: "center"
    },
    inputIcon: {
      position: "absolute",
      left: "12px",
      color: "#7f8c8d",
      fontSize: "16px"
    },
    input: {
      width: "100%",
      padding: "12px 12px 12px 40px",
      borderRadius: "8px",
      border: "1px solid #dfe6e9",
      fontSize: "16px",
      transition: "border-color 0.3s ease, box-shadow 0.3s ease",
      ":focus": {
        outline: "none",
        borderColor: "#3498db",
        boxShadow: "0 0 0 3px rgba(52, 152, 219, 0.2)"
      }
    },
    errorInput: {
      borderColor: "#e74c3c",
      ":focus": {
        borderColor: "#e74c3c",
        boxShadow: "0 0 0 3px rgba(231, 76, 60, 0.2)"
      }
    },
    errorText: {
      color: "#e74c3c",
      fontSize: "14px",
      marginTop: "5px",
      display: "block"
    },
    formButtons: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "15px",
      paddingTop: "20px",
      borderTop: "1px solid #ecf0f1"
    },
    submitButton: {
      background: "#3498db",
      color: "white",
      border: "none",
      padding: "12px 20px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "16px",
      fontWeight: "500",
      transition: "background-color 0.3s ease",
      ":hover": {
        backgroundColor: "#2980b9"
      }
    },
    cancelButton: {
      background: "#95a5a6",
      color: "white",
      border: "none",
      padding: "12px 20px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "16px",
      fontWeight: "500",
      transition: "background-color 0.3s ease",
      ":hover": {
        backgroundColor: "#7f8c8d"
      }
    },
    tableContainer: {
      width: "100%",
      overflowX: "auto",
      borderRadius: "10px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      backgroundColor: "white"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse"
    },
    tableHeader: {
      backgroundColor: "#3498db",
      color: "white"
    },
    tableRow: {
      borderBottom: "1px solid #ecf0f1",
      transition: "background-color 0.3s ease",
      ":hover": {
        backgroundColor: "#f8f9fa"
      }
    },
    tableCell: {
      padding: "15px",
      textAlign: "left",
      fontSize: "15px"
    },
    actionButtons: {
      display: "flex",
      gap: "8px"
    },
    actionButton: {
      border: "none",
      padding: "8px 12px",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "14px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.3s ease"
    },
    viewButton: {
      backgroundColor: "#2ecc71",
      color: "white",
      ":hover": {
        backgroundColor: "#27ae60"
      }
    },
    editButton: {
      backgroundColor: "#3498db",
      color: "white",
      ":hover": {
        backgroundColor: "#2980b9"
      }
    },
    deleteButton: {
      backgroundColor: "#e74c3c",
      color: "white",
      ":hover": {
        backgroundColor: "#c0392b"
      }
    },
    loading: {
      textAlign: "center",
      padding: "40px",
      fontSize: "18px",
      color: "#7f8c8d"
    },
    noResults: {
      textAlign: "center",
      padding: "40px",
      fontSize: "18px",
      color: "#7f8c8d",
      backgroundColor: "white",
      borderRadius: "10px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
    },
    filePreview: {
      marginTop: '10px',
      border: '1px solid #ddd',
      padding: '10px',
      borderRadius: '5px'
    },
    previewImage: {
      maxWidth: '100%',
      maxHeight: '200px'
    },
    fileInfo: {
      marginTop: '5px',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      color: '#555'
    },
    existingFile: {
      marginTop: '5px',
      color: '#555'
    },
    downloadLink: {
      color: '#3498db',
      textDecoration: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      '&:hover': {
        textDecoration: 'underline'
      }
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>Customer Management</h2>

      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <h4>Total Customers</h4>
          <p style={styles.statValue}>{customers.length}</p>
        </div>
        <div style={styles.statCard}>
          <h4>Corporate</h4>
          <p style={styles.statValue}>{customers.filter(c => c.company_name).length}</p>
        </div>
        <div style={styles.statCard}>
          <h4>WhatsApp Users</h4>
          <p style={styles.statValue}>{customers.filter(c => c.whatsapp_no).length}</p>
        </div>
      </div>

      <div style={styles.controls}>
        <button onClick={() => setShowForm(true)} style={styles.addButton}>
          <FaPlus /> Add Customer
        </button>
        
        <div style={styles.searchContainer}>
          <FaSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      {showForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3>{editingId ? "Edit Customer" : "Add Customer"}</h3>
              <button onClick={resetForm} style={styles.closeButton}>
                <FaTimes />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label>First Name *</label>
                  <div style={styles.inputGroup}>
                    <FaUser style={styles.inputIcon} />
                    <input
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.firstName && styles.errorInput) }}
                      placeholder="John"
                    />
                  </div>
                  {errors.firstName && <span style={styles.errorText}>{errors.firstName}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>Last Name *</label>
                  <div style={styles.inputGroup}>
                    <FaUser style={styles.inputIcon} />
                    <input
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.lastName && styles.errorInput) }}
                      placeholder="Doe"
                    />
                  </div>
                  {errors.lastName && <span style={styles.errorText}>{errors.lastName}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>Company</label>
                  <div style={styles.inputGroup}>
                    <FaBuilding style={styles.inputIcon} />
                    <input
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      style={styles.input}
                      placeholder="Acme Inc"
                    />
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label>Email *</label>
                  <div style={styles.inputGroup}>
                    <FaEnvelope style={styles.inputIcon} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.email && styles.errorInput) }}
                      placeholder="john@example.com"
                    />
                  </div>
                  {errors.email && <span style={styles.errorText}>{errors.email}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>Phone *</label>
                  <div style={styles.inputGroup}>
                    <FaPhone style={styles.inputIcon} />
                    <input
                      name="phoneNo"
                      value={formData.phoneNo}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.phoneNo && styles.errorInput) }}
                      placeholder="1234567890"
                    />
                  </div>
                  {errors.phoneNo && <span style={styles.errorText}>{errors.phoneNo}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>WhatsApp</label>
                  <div style={styles.inputGroup}>
                    <FaWhatsapp style={styles.inputIcon} />
                    <input
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      style={styles.input}
                      placeholder="1234567890"
                    />
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label>Address *</label>
                  <div style={styles.inputGroup}>
                    <FaMapMarkerAlt style={styles.inputIcon} />
                    <input
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.address && styles.errorInput) }}
                      placeholder="123 Main St"
                    />
                  </div>
                  {errors.address && <span style={styles.errorText}>{errors.address}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>City *</label>
                  <div style={styles.inputGroup}>
                    <FaMapMarkerAlt style={styles.inputIcon} />
                    <input
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.city && styles.errorInput) }}
                      placeholder="New York"
                    />
                  </div>
                  {errors.city && <span style={styles.errorText}>{errors.city}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>State</label>
                  <div style={styles.inputGroup}>
                    <FaMapMarkerAlt style={styles.inputIcon} />
                    <input
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      style={styles.input}
                      placeholder="NY"
                    />
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label>Country *</label>
                  <div style={styles.inputGroup}>
                    <FaMapMarkerAlt style={styles.inputIcon} />
                    <input
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      style={{ ...styles.input, ...(errors.country && styles.errorInput) }}
                      placeholder="USA"
                    />
                  </div>
                  {errors.country && <span style={styles.errorText}>{errors.country}</span>}
                </div>

                <div style={styles.formGroup}>
                  <label>Attachment</label>
                  <div style={styles.inputGroup}>
                    <FaPaperclip style={styles.inputIcon} />
                    <input
                      type="file"
                      onChange={handleFileChange}
                      style={styles.input}
                      accept=".png,.jpg,.jpeg,.pdf"
                    />
                  </div>
                  {filePreview && (
                    <div style={styles.filePreview}>
                      <img src={filePreview} alt="Preview" style={styles.previewImage} />
                    </div>
                  )}
                  {file && !filePreview && (
                    <div style={styles.fileInfo}>
                      <FaPaperclip /> {file.name}
                    </div>
                  )}
                  {editingId && viewingCustomer?.attachment && (
                    <div style={styles.existingFile}>
                      <span>Current file: </span>
                      <a 
                        href={`${API_URL}/download/${editingId}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={styles.downloadLink}
                      >
                        <FaDownload /> Download
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div style={styles.formButtons}>
                <button type="submit" style={styles.submitButton}>
                  {editingId ? "Update Customer" : "Add Customer"}
                </button>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewCard && viewingCustomer && (
        <div style={styles.modalOverlay}>
          <div style={styles.viewCard}>
            <div style={styles.viewCardHeader}>
              <h3>Customer Details</h3>
              <button onClick={() => setShowViewCard(false)} style={styles.closeButton}>
                <FaTimes />
              </button>
            </div>
            
            <div style={styles.viewCardBody}>
              <div style={styles.viewCardRow}>
                <FaUser style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Customer Name</h4>
                  <p style={styles.viewCardValue}>{viewingCustomer.customer_name}</p>
                </div>
              </div>
              
              {viewingCustomer.company_name && (
                <div style={styles.viewCardRow}>
                  <FaBuilding style={styles.viewCardIcon} />
                  <div>
                    <h4 style={styles.viewCardLabel}>Company</h4>
                    <p style={styles.viewCardValue}>{viewingCustomer.company_name}</p>
                  </div>
                </div>
              )}
              
              <div style={styles.viewCardRow}>
                <FaEnvelope style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Email</h4>
                  <p style={styles.viewCardValue}>{viewingCustomer.email_id}</p>
                </div>
              </div>
              
              <div style={styles.viewCardRow}>
                <FaPhone style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Phone</h4>
                  <p style={styles.viewCardValue}>{viewingCustomer.phone_no}</p>
                </div>
              </div>
              
              {viewingCustomer.whatsapp_no && (
                <div style={styles.viewCardRow}>
                  <FaWhatsapp style={styles.viewCardIcon} />
                  <div>
                    <h4 style={styles.viewCardLabel}>WhatsApp</h4>
                    <p style={styles.viewCardValue}>{viewingCustomer.whatsapp_no}</p>
                  </div>
                </div>
              )}
              
              <div style={styles.viewCardRow}>
                <FaMapMarkerAlt style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Address</h4>
                  <p style={styles.viewCardValue}>{viewingCustomer.address}</p>
                </div>
              </div>
              
              <div style={styles.viewCardRow}>
                <FaGlobe style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Location</h4>
                  <p style={styles.viewCardValue}>
                    {viewingCustomer.city}, {viewingCustomer.state || ''} {viewingCustomer.country}
                  </p>
                </div>
              </div>

              {viewingCustomer.attachment && (
                <div style={styles.viewCardRow}>
                  <FaPaperclip style={styles.viewCardIcon} />
                  <div>
                    <h4 style={styles.viewCardLabel}>Attachment</h4>
                    <p style={styles.viewCardValue}>
                      <a 
                        href={`${API_URL}/download/${viewingCustomer.id}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={styles.downloadLink}
                      >
                        <FaDownload /> Download File
                      </a>
                    </p>
                  </div>
                </div>
              )}
              
              <div style={styles.viewCardRow}>
                <FaUser style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Created By</h4>
                  <p style={styles.viewCardValue}>{viewingCustomer.created_by}</p>
                </div>
              </div>
              
              <div style={styles.viewCardRow}>
                <FaUser style={styles.viewCardIcon} />
                <div>
                  <h4 style={styles.viewCardLabel}>Created On</h4>
                  <p style={styles.viewCardValue}>{formatDate(viewingCustomer.created_on)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div style={styles.loading}>
          <p>Loading customers...</p>
        </div>
      ) : filteredCustomers.length > 0 ? (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.tableCell}>ID</th>
                <th style={styles.tableCell}>Customer Name</th>
                <th style={styles.tableCell}>Company</th>
                <th style={styles.tableCell}>Email</th>
                <th style={styles.tableCell}>Phone</th>
                <th style={styles.tableCell}>WhatsApp</th>
                <th style={styles.tableCell}>Created By</th>
                <th style={styles.tableCell}>Created On</th>
                <th style={styles.tableCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(customer => (
                <tr key={customer.id} style={styles.tableRow}>
                  <td style={styles.tableCell}>{customer.id}</td>
                  <td style={styles.tableCell}>
                    <FaUser style={{ marginRight: 8 }} />
                    {customer.customer_name}
                  </td>
                  <td style={styles.tableCell}>{customer.company_name || '-'}</td>
                  <td style={styles.tableCell}>{customer.email_id}</td>
                  <td style={styles.tableCell}>{customer.phone_no}</td>
                  <td style={styles.tableCell}>{customer.whatsapp_no || '-'}</td>
                  <td style={styles.tableCell}>{customer.created_by}</td>
                  <td style={styles.tableCell}>{formatDate(customer.created_on)}</td>
                  <td style={styles.tableCell}>
                    <div style={styles.actionButtons}>
                      <button 
                        onClick={() => handleView(customer)} 
                        style={{ ...styles.actionButton, ...styles.viewButton }}
                        title="View"
                      >
                        <FaEye />
                      </button>
                      <button 
                        onClick={() => handleEdit(customer)} 
                        style={{ ...styles.actionButton, ...styles.editButton }}
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDelete(customer.id)} 
                        style={{ ...styles.actionButton, ...styles.deleteButton }}
                        title="Delete"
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
        <div style={styles.noResults}>
          <p>{searchQuery ? "No matching customers found" : "No customers available"}</p>
        </div>
      )}
    </div>
  );
};

export default CustomerForm;