import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const ProjectDetailsForm = () => {
  const initialFormState = {
    enquiry_id: '',
    title: '',
    category: '',
    type: '',
    objective: '',
    problemStatement: '',
    proposedSolution: '',
    modules: '',
    frontend: '',
    backend: '',
    database: '',
    tools: '',
    otherTech: '',
    hardware: '',
    software: '',
    startDate: '',
    endDate: '',
    status: 'Not Started',
    remarks: ''
  };

  const [formData, setFormData] = useState(initialFormState);
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [enquiryOptions, setEnquiryOptions] = useState([]);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingProject, setViewingProject] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProjects();
    fetchEnquiryOptions();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProjects(projects);
    } else {
      const filtered = projects.filter(project =>
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.enquiry_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.category && project.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (project.type && project.type.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (project.status && project.status.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredProjects(filtered);
    }
  }, [searchTerm, projects]);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/project`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setProjects(response.data.data);
      setFilteredProjects(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Fetch projects error:', err);
      let errorMessage = 'Failed to fetch projects';
      if (err.response) {
        errorMessage = err.response.data?.error || errorMessage;
      } else if (err.request) {
        errorMessage = 'No response received from server. Check your connection and ensure the backend is running.';
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEnquiryOptions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/project/enquiry-options`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setEnquiryOptions(response.data.data);
    } catch (err) {
      console.error('Fetch enquiry options error:', err);
      setError(err.response?.data?.error || 'Failed to fetch enquiry options');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.enquiry_id) errors.push('Enquiry ID is required');
    if (!formData.title) errors.push('Title is required');
    
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (start > end) errors.push('End date must be after start date');
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        enquiry_id: formData.enquiry_id,
        title: formData.title,
        category: formData.category,
        type: formData.type,
        objective: formData.objective,
        problem_statement: formData.problemStatement,
        proposed_solution: formData.proposedSolution,
        modules: formData.modules,
        frontend: formData.frontend,
        backend: formData.backend,
        database: formData.database,
        tools: formData.tools,
        other_tech: formData.otherTech,
        hardware: formData.hardware,
        software: formData.software,
        start_date: formData.startDate || null,
        end_date: formData.endDate || null,
        status: formData.status,
        remarks: formData.remarks
      };

      let response;
      if (editingId) {
        response = await axios.put(`${API_BASE_URL}/project/${editingId}`, payload, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        setSuccess('Project updated successfully');
      } else {
        response = await axios.post(`${API_BASE_URL}/project/`, payload, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        setSuccess('Project created successfully');
      }

      await Promise.all([fetchProjects(), fetchEnquiryOptions()]);
      resetForm();
      setShowFormModal(false);
    } catch (err) {
      console.error('API error:', err);
      console.error('Error details:', err.response?.data);
      
      let errorMessage = 'Failed to save project. Please try again.';
      if (err.response) {
        if (err.response.data) {
          errorMessage = err.response.data.error || 
                        err.response.data.message || 
                        JSON.stringify(err.response.data);
        }
      } else if (err.request) {
        errorMessage = 'No response received from server. Check your connection and ensure the backend is running.';
      } else {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (project) => {
    setFormData({
      enquiry_id: project.enquiry_id,
      title: project.title,
      category: project.category,
      type: project.type,
      objective: project.objective,
      problemStatement: project.problem_statement,
      proposedSolution: project.proposed_solution,
      modules: project.modules,
      frontend: project.frontend,
      backend: project.backend,
      database: project.database,
      tools: project.tools,
      otherTech: project.other_tech,
      hardware: project.hardware,
      software: project.software,
      startDate: project.start_date ? project.start_date.split('T')[0] : '',
      endDate: project.end_date ? project.end_date.split('T')[0] : '',
      status: project.status,
      remarks: project.remarks
    });
    setEditingId(project.project_id);
    setShowFormModal(true);
  };

  const handleDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      setIsLoading(true);
      try {
        await axios.delete(`${API_BASE_URL}/project/${projectId}`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        setSuccess('Project deleted successfully');
        fetchProjects();
        fetchEnquiryOptions();
      } catch (err) {
        console.error('Delete error:', err);
        setError(err.response?.data?.error || 'Failed to delete project');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleView = (project) => {
    setViewingProject(project);
    setShowViewModal(true);
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setEditingId(null);
  };

  const getStatusBadge = (status) => {
    let backgroundColor = '#6c757d';
    let color = 'white';
    
    if (status === 'Completed') backgroundColor = '#198754';
    else if (status === 'In Progress') backgroundColor = '#0d6efd';
    else if (status === 'On Hold') backgroundColor = '#ffc107';
    
    return (
      <span style={{
        backgroundColor,
        color,
        padding: '0.25em 0.4em',
        borderRadius: '0.25rem',
        fontSize: '0.875em',
        fontWeight: '700'
      }}>
        {status}
      </span>
    );
  };

  const modalStyle = {
    position: 'fixed',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '1000'
  };

  const modalContentStyle = {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    maxWidth: '90%',
    maxHeight: '90vh',
    overflowY: 'auto',
    width: '800px'
  };

  const closeButtonStyle = {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer'
  };

  const cardStyle = {
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '20px',
    overflow: 'hidden'
  };

  const cardHeaderStyle = {
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderBottom: '1px solid #dee2e6'
  };

  const cardBodyStyle = {
    padding: '20px'
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse'
  };

  const thTdStyle = {
    padding: '12px 15px',
    textAlign: 'left',
    borderBottom: '1px solid #dee2e6'
  };

  const thStyle = {
    backgroundColor: '#f8f9fa',
    fontWeight: '600'
  };

  const buttonStyle = {
    padding: '8px 12px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    marginRight: '5px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  const primaryButton = {
    ...buttonStyle,
    backgroundColor: '#0d6efd',
    color: 'white'
  };

  const successButton = {
    ...buttonStyle,
    backgroundColor: '#198754',
    color: 'white'
  };

  const dangerButton = {
    ...buttonStyle,
    backgroundColor: '#dc3545',
    color: 'white'
  };

  const warningButton = {
    ...buttonStyle,
    backgroundColor: '#ffc107',
    color: 'black'
  };

  const secondaryButton = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: 'white'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #ced4da',
    marginBottom: '15px'
  };

  const selectStyle = {
    ...inputStyle,
    height: '40px'
  };

  const textareaStyle = {
    ...inputStyle,
    minHeight: '100px'
  };

  const formGroupStyle = {
    marginBottom: '15px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    fontWeight: '600'
  };

  const spinnerStyle = {
    display: 'inline-block',
    width: '1rem',
    height: '1rem',
    verticalAlign: 'text-bottom',
    border: '0.25em solid currentColor',
    borderRightColor: 'transparent',
    borderRadius: '50%',
    animation: 'spinner-border 0.75s linear infinite'
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '20px' }}>Project Management</h1>

      {error && (
        <div style={{
          padding: '15px',
          backgroundColor: '#f8d7da',
          color: '#721c24',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          marginBottom: '20px',
          position: 'relative'
        }}>
          {error}
          <button 
            onClick={() => setError(null)} 
            style={{
              position: 'absolute',
              top: '5px',
              right: '5px',
              background: 'none',
              border: 'none',
              fontSize: '1.25rem',
              cursor: 'pointer'
            }}
          >
            &times;
          </button>
        </div>
      )}
      
      {success && (
        <div style={{
          padding: '15px',
          backgroundColor: '#d1e7dd',
          color: '#0f5132',
          border: '1px solid #badbcc',
          borderRadius: '4px',
          marginBottom: '20px',
          position: 'relative'
        }}>
          {success}
          <button 
            onClick={() => setSuccess(null)} 
            style={{
              position: 'absolute',
              top: '5px',
              right: '5px',
              background: 'none',
              border: 'none',
              fontSize: '1.25rem',
              cursor: 'pointer'
            }}
          >
            &times;
          </button>
        </div>
      )}

      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '20px'
      }}>
        <div style={{
          backgroundColor: '#0d6efd',
          color: 'white',
          padding: '15px',
          borderRadius: '8px'
        }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '1.25rem' }}>Total Projects</h3>
          <p style={{ margin: '0', fontSize: '2rem' }}>{projects.length}</p>
        </div>
        
        <div style={{
          backgroundColor: '#0dcaf0',
          color: 'white',
          padding: '15px',
          borderRadius: '8px'
        }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '1.25rem' }}>In Progress</h3>
          <p style={{ margin: '0', fontSize: '2rem' }}>{projects.filter(p => p.status === 'In Progress').length}</p>
        </div>
        
        <div style={{
          backgroundColor: '#198754',
          color: 'white',
          padding: '15px',
          borderRadius: '8px'
        }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '1.25rem' }}>Completed</h3>
          <p style={{ margin: '0', fontSize: '2rem' }}>{projects.filter(p => p.status === 'Completed').length}</p>
        </div>
        
        <div style={{
          backgroundColor: '#ffc107',
          color: 'black',
          padding: '15px',
          borderRadius: '8px'
        }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '1.25rem' }}>On Hold</h3>
          <p style={{ margin: '0', fontSize: '2rem' }}>{projects.filter(p => p.status === 'On Hold').length}</p>
        </div>
      </div>

      <div style={{ 
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ flex: '1', minWidth: '300px' }}>
          <div style={{ display: 'flex' }}>
            <input
              type="text"
              placeholder="Search projects by title, enquiry ID, category, type or status"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: '1',
                padding: '10px',
                borderRadius: '4px 0 0 4px',
                border: '1px solid #ced4da'
              }}
            />
            <button style={{
              padding: '10px',
              backgroundColor: '#f8f9fa',
              border: '1px solid #ced4da',
              borderRadius: '0 4px 4px 0',
              cursor: 'pointer'
            }}>
              <span>🔍</span>
            </button>
          </div>
        </div>
        
        <div>
          <button
            onClick={() => {
              resetForm();
              setShowFormModal(true);
            }}
            disabled={isLoading}
            style={{
              ...successButton,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <span>+</span> Add Project
          </button>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={cardHeaderStyle}>
          <h2 style={{ margin: '0', fontSize: '1.25rem' }}>Project List</h2>
        </div>
        <div style={cardBodyStyle}>
          {isLoading && !showFormModal && !showViewModal ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={spinnerStyle}></div>
              <span style={{ marginLeft: '10px' }}>Loading...</span>
            </div>
          ) : filteredProjects.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={{ ...thStyle, ...thTdStyle }}>Enquiry ID</th>
                    <th style={{ ...thStyle, ...thTdStyle }}>Title</th>
                    <th style={{ ...thStyle, ...thTdStyle }}>Category</th>
                    <th style={{ ...thStyle, ...thTdStyle }}>Type</th>
                    <th style={{ ...thStyle, ...thTdStyle }}>Status</th>
                    <th style={{ ...thStyle, ...thTdStyle }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project) => (
                    <tr key={project.project_id}>
                      <td style={thTdStyle}>{project.enquiry_id}</td>
                      <td style={thTdStyle}>{project.title}</td>
                      <td style={thTdStyle}>{project.category}</td>
                      <td style={thTdStyle}>{project.type}</td>
                      <td style={thTdStyle}>{getStatusBadge(project.status)}</td>
                      <td style={thTdStyle}>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button 
                            onClick={() => handleView(project)} 
                            style={primaryButton}
                          >
                            <span>👁️</span>
                          </button>
                          <button 
                            onClick={() => handleEdit(project)} 
                            style={warningButton}
                          >
                            <span>✏️</span>
                          </button>
                          <button 
                            onClick={() => handleDelete(project.project_id)} 
                            style={dangerButton}
                          >
                            <span>🗑️</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '3rem', color: '#6c757d', marginBottom: '10px' }}>📁</div>
              <p style={{ color: '#6c757d' }}>
                {searchTerm ? 'No projects match your search.' : 'No projects found. Add your first project.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {showFormModal && (
        <div style={modalStyle}>
          <div style={{ ...modalContentStyle, width: '800px' }}>
            <button 
              onClick={() => setShowFormModal(false)} 
              style={closeButtonStyle}
            >
              &times;
            </button>
            <h2 style={{ marginTop: '0' }}>{editingId ? 'Edit Project' : 'Add Project'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '20px'
              }}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Enquiry</label>
                  <select
                    name="enquiry_id"
                    value={formData.enquiry_id}
                    onChange={handleChange}
                    required
                    disabled={!!editingId}
                    style={selectStyle}
                  >
                    <option value="">Select Enquiry</option>
                    {enquiryOptions.map(option => (
                      <option key={option.enquiry_id} value={option.enquiry_id}>
                        {option.enquiry_id} - {option.enquiry_name} ({option.company_name})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Project Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Category</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Type</label>
                  <input
                    type="text"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    style={selectStyle}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Modules</label>
                  <input
                    type="text"
                    name="modules"
                    value={formData.modules}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>Objective</label>
                <textarea
                  rows={3}
                  name="objective"
                  value={formData.objective}
                  onChange={handleChange}
                  style={textareaStyle}
                />
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>Problem Statement</label>
                <textarea
                  rows={3}
                  name="problemStatement"
                  value={formData.problemStatement}
                  onChange={handleChange}
                  style={textareaStyle}
                />
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>Proposed Solution</label>
                <textarea
                  rows={3}
                  name="proposedSolution"
                  value={formData.proposedSolution}
                  onChange={handleChange}
                  style={textareaStyle}
                />
              </div>
              
              <div style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '20px'
              }}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Frontend Technologies</label>
                  <input
                    type="text"
                    name="frontend"
                    value={formData.frontend}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Backend Technologies</label>
                  <input
                    type="text"
                    name="backend"
                    value={formData.backend}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Database</label>
                  <input
                    type="text"
                    name="database"
                    value={formData.database}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Tools/IDE</label>
                  <input
                    type="text"
                    name="tools"
                    value={formData.tools}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Other Technologies</label>
                  <input
                    type="text"
                    name="otherTech"
                    value={formData.otherTech}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Hardware Requirements</label>
                  <input
                    type="text"
                    name="hardware"
                    value={formData.hardware}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
                
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Software Requirements</label>
                  <input
                    type="text"
                    name="software"
                    value={formData.software}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>Remarks</label>
                <textarea
                  rows={3}
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  style={textareaStyle}
                />
              </div>
              
              <div style={{ 
                marginTop: '20px',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px'
              }}>
                <button 
                  type="button" 
                  onClick={() => setShowFormModal(false)} 
                  style={secondaryButton}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading}
                  style={{
                    ...primaryButton,
                    opacity: isLoading ? '0.7' : '1'
                  }}
                >
                  {isLoading ? (
                    <>
                      <div style={spinnerStyle}></div>
                      {editingId ? ' Updating...' : ' Saving...'}
                    </>
                  ) : editingId ? 'Update Project' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && viewingProject && (
        <div style={modalStyle}>
          <div style={{ ...modalContentStyle, width: '800px' }}>
            <button 
              onClick={() => setShowViewModal(false)} 
              style={closeButtonStyle}
            >
              &times;
            </button>
            <h2 style={{ marginTop: '0' }}>Project Details</h2>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Enquiry ID</h3>
                <p style={{ margin: '0' }}>{viewingProject.enquiry_id}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Title</h3>
                <p style={{ margin: '0' }}>{viewingProject.title}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Status</h3>
                <p style={{ margin: '0' }}>{getStatusBadge(viewingProject.status)}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Category</h3>
                <p style={{ margin: '0' }}>{viewingProject.category || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Type</h3>
                <p style={{ margin: '0' }}>{viewingProject.type || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Modules</h3>
                <p style={{ margin: '0' }}>{viewingProject.modules || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Start Date</h3>
                <p style={{ margin: '0' }}>{viewingProject.start_date || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>End Date</h3>
                <p style={{ margin: '0' }}>{viewingProject.end_date || 'N/A'}</p>
              </div>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Objective</h3>
              <p style={{ 
                margin: '0',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {viewingProject.objective || 'N/A'}
              </p>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Problem Statement</h3>
              <p style={{ 
                margin: '0',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {viewingProject.problem_statement || 'N/A'}
              </p>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Proposed Solution</h3>
              <p style={{ 
                margin: '0',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {viewingProject.proposed_solution || 'N/A'}
              </p>
            </div>
            
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '20px'
            }}>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Frontend</h3>
                <p style={{ margin: '0' }}>{viewingProject.frontend || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Backend</h3>
                <p style={{ margin: '0' }}>{viewingProject.backend || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Database</h3>
                <p style={{ margin: '0' }}>{viewingProject.database || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Tools/IDE</h3>
                <p style={{ margin: '0' }}>{viewingProject.tools || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Other Technologies</h3>
                <p style={{ margin: '0' }}>{viewingProject.other_tech || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Hardware</h3>
                <p style={{ margin: '0' }}>{viewingProject.hardware || 'N/A'}</p>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Software</h3>
                <p style={{ margin: '0' }}>{viewingProject.software || 'N/A'}</p>
              </div>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '5px' }}>Remarks</h3>
              <p style={{ 
                margin: '0',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {viewingProject.remarks || 'N/A'}
              </p>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowViewModal(false)} 
                style={secondaryButton}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetailsForm;