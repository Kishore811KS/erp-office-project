import React, { useState, useEffect } from "react";
import { 
  FaIdBadge, FaUser, FaClipboardCheck, FaCalendarAlt, FaPen, 
  FaPlus, FaTimes, FaSearch, FaEdit, FaTrash, FaSort, 
  FaSortUp, FaSortDown, FaChevronDown 
} from "react-icons/fa";
import { Typography, CircularProgress, Snackbar, Alert } from "@mui/material";
import { styled } from '@mui/system';

const LeadsHistoryPage = () => {
  // State management
  const [formData, setFormData] = useState({
    lead_id: "",
    status_id: "",
    created_by: "",
    created_on: new Date().toISOString().split('T')[0],
    modified_by: "",
    status_note: ""
  });

  const [showPopup, setShowPopup] = useState(false);
  const [leadsHistory, setLeadsHistory] = useState([]);
  const [editId, setEditId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("lead_id");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "lead_id", direction: "asc" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  // Configuration constants
  const searchFields = [
    { value: "lead_id", label: "Lead ID" },
    { value: "status_id", label: "Status ID" },
    { value: "created_by", label: "Created By" }
  ];

  const formFields = [
    { label: 'Lead ID', name: 'lead_id', type: 'text', icon: <FaIdBadge />, required: true },
    { label: 'Status ID', name: 'status_id', type: 'text', icon: <FaClipboardCheck />, required: true },
    { label: 'Status Note', name: 'status_note', type: 'text', icon: <FaClipboardCheck />, required: false },
    { label: 'Created By', name: 'created_by', type: 'text', icon: <FaUser />, required: true },
    { label: 'Created On', name: 'created_on', type: 'date', icon: <FaCalendarAlt />, required: true, disabledOnEdit: true },
    { label: 'Modified By', name: 'modified_by', type: 'text', icon: <FaPen />, required: false, onlyOnEdit: true },
  ];

  // API base URL - adjust this to match your Flask route
  const API_BASE_URL = 'http://localhost:5000/api/leads_history/leads_history';

  // Styled Components
  const Container = styled('div')({
    width: '100%',
    margin: '0 auto',
    padding: '2rem',
    background: '#FAFAFA',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  });

  const Header = styled('div')({
    marginBottom: '2.5rem',
    textAlign: "left",
    padding: "2rem 0 1rem 0",
  });

  const Controls = styled('div')({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    flexWrap: "wrap",
    gap: "1rem",
    width: "100%",
  });

  const Button = styled('button')({
    padding: "0.75rem 1.5rem",
    border: "none",
    borderRadius: "6px",
    fontSize: "1rem",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
    '&:hover': {
      transform: "translateY(-2px)",
      boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
    },
  });

  const AddButton = styled(Button)({
    background: 'linear-gradient(135deg, #4DB6AC 0%, #26A69A 100%)',
    color: "white",
  });

  const SearchContainer = styled('div')({
    display: "flex",
    alignItems: "center",
    border: "1px solid #CFD8DC",
    borderRadius: "6px",
    backgroundColor: "white",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    transition: "all 0.2s ease",
    flex: 1,
    maxWidth: "600px",
    minWidth: "300px",
    '&:focus-within': {
      borderColor: '#4FC3F7',
      boxShadow: '0 0 0 2px rgba(79, 195, 247, 0.2)',
    },
  });

  const SearchDropdown = styled('div')({
    position: "relative",
    padding: "0.75rem 1rem",
    backgroundColor: "#ECEFF1",
    borderRight: "1px solid #CFD8DC",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minWidth: "120px",
    borderRadius: "5px 0 0 5px",
    fontWeight: "500",
    color: "#37474F",
  });

  const DropdownMenu = styled('div')({
    position: "absolute",
    top: "100%",
    left: 0,
    backgroundColor: "white",
    border: "1px solid #CFD8DC",
    borderRadius: "0 0 5px 5px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
    zIndex: 10,
    width: "100%",
  });

  const DropdownItem = styled('div')({
    padding: "0.75rem 1rem",
    cursor: "pointer",
    '&:hover': {
      backgroundColor: "#ECEFF1",
    }
  });

  const SearchInput = styled('input')({
    width: "100%",
    padding: "0.75rem 1rem 0.75rem 2.5rem",
    border: "none",
    outline: "none",
    fontSize: "1rem",
    borderRadius: "0 5px 5px 0",
    color: '#37474F',
    '&::placeholder': {
      color: '#90A4AE',
    },
  });

  const ModalOverlay = styled('div')({
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    backdropFilter: "blur(3px)",
  });

  const Modal = styled('div')({
    background: "white",
    padding: "2rem",
    borderRadius: "10px",
    boxShadow: "0 5px 15px rgba(0, 0, 0, 0.1)",
    width: "100%",
    maxWidth: "800px",
    maxHeight: "90vh",
    overflowY: "auto",
    border: "1px solid #CFD8DC",
  });

  const ModalHeader = styled('div')({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    paddingBottom: "1rem",
    borderBottom: "1px solid #CFD8DC",
  });

  const Form = styled('form')({
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  });

  const FormGrid = styled('div')({
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "1.5rem",
  });

  const FormField = styled('div')({
    marginBottom: "1.5rem",
    position: "relative",
  });

  const Label = styled('label')({
    display: "block",
    marginBottom: "0.5rem",
    color: "#455A64",
    fontWeight: "500",
    fontSize: "0.9rem",
  });

  const Required = styled('span')({
    color: "#EF5350",
    marginLeft: "0.25rem",
  });

  const InputContainer = styled('div')({
    position: "relative",
    display: "flex",
    alignItems: "center",
    width: "100%",
  });

  const InputIcon = styled('span')({
    position: "absolute",
    left: "1rem",
    color: "#546E7A",
    fontSize: "1rem",
  });

  const Input = styled('input')({
    width: "100%",
    padding: "0.75rem 1rem 0.75rem 2.5rem",
    border: "1px solid #B0BEC5",
    borderRadius: "6px",
    outline: "none",
    fontSize: "1rem",
    transition: "all 0.2s ease",
    color: '#37474F',
    '&:focus': {
      borderColor: '#4FC3F7',
      boxShadow: '0 0 0 2px rgba(79, 195, 247, 0.2)',
    },
  });

  const FormButtons = styled('div')({
    display: "flex",
    gap: "1rem",
    marginTop: "1.5rem",
  });

  const SubmitButton = styled(Button)({
    background: 'linear-gradient(135deg, #4FC3F7 0%, #29B6F6 100%)',
    color: "white",
    flex: 1,
    '&:disabled': {
      background: "#B0BEC5",
      cursor: "not-allowed",
    },
  });

  const CancelButton = styled(Button)({
    background: 'linear-gradient(135deg, #EF5350 0%, #E53935 100%)',
    color: "white",
    flex: 1,
  });

  const TableContainer = styled('div')({
    width: "100%",
    overflowX: "auto",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
    backgroundColor: "white",
    border: "1px solid #CFD8DC",
  });

  const Table = styled('table')({
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1000px",
  });

  const TableHeader = styled('tr')({
    backgroundColor: "#37474F",
    color: "white",
  });

  const TableHeaderCell = styled('th')({
    padding: "1rem",
    textAlign: "left",
    fontSize: "0.9rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    '&:hover': {
      backgroundColor: '#455A64',
    },
  });

  const SortHeader = styled('div')({
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  });

  const TableRow = styled('tr')({
    backgroundColor: "#fff",
    borderBottom: "1px solid #CFD8DC",
    transition: "all 0.2s ease",
    '&:hover': {
      backgroundColor: "#ECEFF1",
    },
  });

  const TableCell = styled('td')({
    padding: "1rem",
    textAlign: "left",
    fontSize: "0.9rem",
    verticalAlign: "middle",
    color: '#37474F',
    height: "60px",
  });

  const ActionButtons = styled('div')({
    display: "flex",
    gap: "0.5rem",
  });

  const ActionButton = styled('button')({
    border: "none",
    borderRadius: "6px",
    padding: "0.5rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    fontSize: '0.9rem',
  });

  const EditButton = styled(ActionButton)({
    backgroundColor: "#4FC3F7",
    color: "white",
    '&:hover': {
      backgroundColor: "#29B6F6",
    }
  });

  const DeleteButton = styled(ActionButton)({
    backgroundColor: "#EF5350",
    color: "white",
    '&:hover': {
      backgroundColor: "#E53935",
    }
  });

  const EmptyState = styled('div')({
    padding: "3rem",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAFAFA",
    borderRadius: "8px",
  });

  const CloseButton = styled('button')({
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    color: '#546E7A',
    fontSize: '1rem',
    '&:hover': {
      backgroundColor: '#ECEFF1',
      color: '#37474F',
    },
  });

  // Fetch leads history on component mount
  useEffect(() => {
    fetchLeadsHistory();
  }, []);

  const fetchLeadsHistory = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch leads history');
      }
      const data = await response.json();
      setLeadsHistory(data);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Event handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const url = editId ? `${API_BASE_URL}/${editId}` : API_BASE_URL;
      const method = editId ? 'PUT' : 'POST';
      
      // Prepare payload with only necessary fields
      const payload = {
        lead_id: formData.lead_id,
        status_id: formData.status_id,
        status_note: formData.status_note || '',
        created_by: formData.created_by,
      };

      // Only include created_on for new records
      if (!editId) {
        payload.created_on = formData.created_on;
      }
      
      // Only include modified_by for updates
      if (editId) {
        payload.modified_by = formData.modified_by || "System";
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || (editId ? 'Failed to update lead history' : 'Failed to add lead history'));
      }

      showSuccess(editId ? "Lead history updated successfully!" : "Lead history added successfully!");
      fetchLeadsHistory();
      resetForm();
    } catch (error) {
      showError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    resetForm();
  };

  const handleEdit = (id) => {
    const historyToEdit = leadsHistory.find(history => history.id === id);
    if (historyToEdit) {
      setFormData({
        lead_id: historyToEdit.lead_id,
        status_id: historyToEdit.status_id,
        status_note: historyToEdit.status_note || "",
        created_by: historyToEdit.created_by,
        created_on: historyToEdit.created_on ? historyToEdit.created_on.split('T')[0] : new Date().toISOString().split('T')[0],
        modified_by: historyToEdit.modified_by || ""
      });
      setEditId(id);
      setShowPopup(true);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this lead history?")) {
      try {
        // Make sure API_BASE_URL includes '/leads_history'
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to delete lead history');
        }

        showSuccess("Lead history deleted successfully!");
        fetchLeadsHistory();
      } catch (error) {
        showError(error.message);
      }
    }
};

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Helper functions
  const resetForm = () => {
    setFormData({
      lead_id: "", 
      status_id: "", 
      status_note: "",
      created_by: "", 
      created_on: new Date().toISOString().split('T')[0], 
      modified_by: "", 
    });
    setShowPopup(false);
    setEditId(null);
  };

  const showSuccess = (message) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };

  const showError = (message) => {
    setSnackbarMessage(message);
    setSnackbarSeverity("error");
    setSnackbarOpen(true);
  };

  const sortedLeadsHistory = [...leadsHistory].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? 1 : -1;
    }
    return 0;
  });

  const filteredLeadsHistory = sortedLeadsHistory.filter((leadHistory) => {
    if (!searchQuery) return true;
    const fieldValue = leadHistory[searchField]?.toString().toLowerCase() || "";
    return fieldValue.includes(searchQuery.toLowerCase());
  });

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort style={{ opacity: 0.3 }} />;
    return sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  return (
    <Container>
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

      <Header>
        <Typography variant="h4" component="h1">
          Leads History Management
        </Typography>
      </Header>

      <Controls>
        <AddButton onClick={() => setShowPopup(true)}>
          <FaPlus /> Add Lead History
        </AddButton>
        
        <SearchContainer>
          <SearchDropdown onClick={() => setShowSearchDropdown(!showSearchDropdown)}>
            <span>{searchFields.find(f => f.value === searchField)?.label}</span>
            <FaChevronDown style={{ fontSize: "0.8rem", marginLeft: "0.5rem", color: "#546E7A" }} />
            {showSearchDropdown && (
              <DropdownMenu>
                {searchFields.map((field) => (
                  <DropdownItem 
                    key={field.value}
                    onClick={() => {
                      setSearchField(field.value);
                      setShowSearchDropdown(false);
                    }}
                  >
                    {field.label}
                  </DropdownItem>
                ))}
              </DropdownMenu>
            )}
          </SearchDropdown>
          <InputContainer>
            <FaSearch style={{ position: "absolute", left: "1rem", color: "#546E7A", fontSize: "0.9rem" }} />
            <SearchInput
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search by ${searchField === 'lead_id' ? 'lead ID' : searchField === 'status_id' ? 'status ID' : 'creator'}`}
            />
          </InputContainer>
        </SearchContainer>
      </Controls>

      {showPopup && (
        <ModalOverlay>
          <Modal>
            <ModalHeader>
              <Typography variant="h5">
                {editId !== null ? "Edit Lead History" : "Add Lead History"}
              </Typography>
              <CloseButton onClick={handleCancel}>
                <FaTimes />
              </CloseButton>
            </ModalHeader>

            <Form onSubmit={handleSubmit}>
              <FormGrid>
                {formFields.map(({ label, name, type, icon, required, disabledOnEdit, onlyOnEdit }) => {
                  // Skip fields that should only appear in edit mode when we're not editing
                  if (onlyOnEdit && !editId) return null;
                  
                  return (
                    <FormField key={name}>
                      <Label>
                        {label} {required && <Required>*</Required>}
                      </Label>
                      <InputContainer>
                        <InputIcon>{icon}</InputIcon>
                        <Input
                          type={type}
                          name={name}
                          required={required}
                          placeholder={label}
                          disabled={disabledOnEdit && editId !== null}
                        />
                      </InputContainer>
                    </FormField>
                  );
                })}
              </FormGrid>

              <FormButtons>
                <SubmitButton
                  type="submit"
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
                      Submit
                    </>
                  )}
                </SubmitButton>
                
                <CancelButton
                  type="button"
                  onClick={handleCancel}
                >
                  <FaTimes style={{ marginRight: 8 }} /> 
                  Cancel
                </CancelButton>
              </FormButtons>
            </Form>
          </Modal>
        </ModalOverlay>
      )}

      <TableContainer>
        {isLoading ? (
          <EmptyState>
            <CircularProgress />
            <Typography variant="h6" style={{ marginTop: '1rem' }}>
              Loading leads history...
            </Typography>
          </EmptyState>
        ) : leadsHistory.length === 0 ? (
          <EmptyState>
            <Typography variant="h6">
              {searchQuery 
                ? "No matching lead history found" 
                : "No lead history recorded yet. Click 'Add Lead History' to get started."}
            </Typography>
          </EmptyState>
        ) : (
          <Table>
            <thead>
              <TableHeader>
                <TableHeaderCell onClick={() => handleSort("lead_id")}>
                  <SortHeader>
                    Lead ID {getSortIcon("lead_id")}
                  </SortHeader>
                </TableHeaderCell>
                <TableHeaderCell onClick={() => handleSort("status_id")}>
                  <SortHeader>
                    Status ID {getSortIcon("status_id")}
                  </SortHeader>
                </TableHeaderCell>
                <TableHeaderCell onClick={() => handleSort("created_by")}>
                  <SortHeader>
                    Created By {getSortIcon("created_by")}
                  </SortHeader>
                </TableHeaderCell>
                <TableHeaderCell onClick={() => handleSort("created_on")}>
                  <SortHeader>
                    Created On {getSortIcon("created_on")}
                  </SortHeader>
                </TableHeaderCell>
                <TableHeaderCell>Status Note</TableHeaderCell>
                <TableHeaderCell>Modified By</TableHeaderCell>
                <TableHeaderCell>Modified On</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableHeader>
            </thead>
            <tbody>
              {filteredLeadsHistory.map((leadHistory) => (
                <TableRow key={leadHistory.id}>
                  <TableCell>{leadHistory.lead_id}</TableCell>
                  <TableCell>{leadHistory.status_id}</TableCell>
                  <TableCell>{leadHistory.created_by}</TableCell>
                  <TableCell>
                    {leadHistory.created_on ? new Date(leadHistory.created_on).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell>{leadHistory.status_note || "-"}</TableCell>
                  <TableCell>{leadHistory.modified_by || "-"}</TableCell>
                  <TableCell>
                    {leadHistory.modified_on ? new Date(leadHistory.modified_on).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell>
                    <ActionButtons>
                      <EditButton onClick={() => handleEdit(leadHistory.id)}>
                        <FaEdit />
                      </EditButton>
                      <DeleteButton onClick={() => handleDelete(leadHistory.id)}>
                        <FaTrash />
                      </DeleteButton>
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        )}
      </TableContainer>
    </Container>
  );
};

export default LeadsHistoryPage;