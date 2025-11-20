import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner, Alert, Badge, Card, Row, Col, InputGroup } from 'react-bootstrap';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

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
    let variant = 'secondary';
    if (status === 'Completed') variant = 'success';
    else if (status === 'In Progress') variant = 'primary';
    else if (status === 'On Hold') variant = 'warning';
    return <Badge bg={variant}>{status}</Badge>;
  };

  return (
    <div className="container-fluid py-4">
      <h1 className="mb-4">Project Management</h1>

      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" onClose={() => setSuccess(null)} dismissible>
          {success}
        </Alert>
      )}

      <Row className="mb-4 g-4">
        <Col md={3}>
          <Card className="text-white bg-primary h-100">
            <Card.Body className="p-3">
              <Card.Title className="mb-0">Total Projects</Card.Title>
              <Card.Text className="display-6 mb-0">{projects.length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-info h-100">
            <Card.Body className="p-3">
              <Card.Title className="mb-0">In Progress</Card.Title>
              <Card.Text className="display-6 mb-0">{projects.filter(p => p.status === 'In Progress').length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-success h-100">
            <Card.Body className="p-3">
              <Card.Title className="mb-0">Completed</Card.Title>
              <Card.Text className="display-6 mb-0">{projects.filter(p => p.status === 'Completed').length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-warning h-100">
            <Card.Body className="p-3">
              <Card.Title className="mb-0">On Hold</Card.Title>
              <Card.Text className="display-6 mb-0">{projects.filter(p => p.status === 'On Hold').length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Search projects by title, enquiry ID, category, type or status"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button variant="outline-secondary">
              <i className="bi bi-search"></i>
            </Button>
          </InputGroup>
        </Col>
        <Col md={6} className="text-end">
          <Button
            variant="success"
            onClick={() => {
              resetForm();
              setShowFormModal(true);
            }}
            disabled={isLoading}
          >
            <i className="bi bi-plus-circle"></i> Add Project
          </Button>
        </Col>
      </Row>

      <Card>
        <Card.Header className="bg-white">
          <h5 className="mb-0">Project List</h5>
        </Card.Header>
        <Card.Body>
          {isLoading && !showFormModal && !showViewModal ? (
            <div className="text-center py-5">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Enquiry ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project) => (
                    <tr key={project.project_id}>
                      <td>{project.enquiry_id}</td>
                      <td>{project.title}</td>
                      <td>{project.category}</td>
                      <td>{project.type}</td>
                      <td>{getStatusBadge(project.status)}</td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <Button variant="primary" size="sm" onClick={() => handleView(project)}>
                            <i className="bi bi-eye"></i>
                          </Button>
                          <Button variant="warning" size="sm" onClick={() => handleEdit(project)}>
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(project.project_id)}>
                            <i className="bi bi-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-folder-x text-muted" style={{ fontSize: '3rem' }}></i>
              <p className="text-muted mt-3">
                {searchTerm ? 'No projects match your search.' : 'No projects found. Add your first project.'}
              </p>
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showFormModal} onHide={() => setShowFormModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? 'Edit Project' : 'Add Project'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Col md={4}>
                <Form.Group controlId="enquiry_id">
                  <Form.Label>Enquiry</Form.Label>
                  <Form.Select
                    name="enquiry_id"
                    value={formData.enquiry_id}
                    onChange={handleChange}
                    required
                    disabled={!!editingId}
                  >
                    <option value="">Select Enquiry</option>
                    {enquiryOptions.map(option => (
                      <option key={option.enquiry_id} value={option.enquiry_id}>
                        {option.enquiry_id} - {option.enquiry_name} ({option.company_name})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="title">
                  <Form.Label>Project Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="category">
                  <Form.Label>Category</Form.Label>
                  <Form.Control
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="type">
                  <Form.Label>Type</Form.Label>
                  <Form.Control
                    type="text"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="status">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="modules">
                  <Form.Label>Modules</Form.Label>
                  <Form.Control
                    type="text"
                    name="modules"
                    value={formData.modules}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="startDate">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="endDate">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group controlId="objective">
                  <Form.Label>Objective</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="objective"
                    value={formData.objective}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group controlId="problemStatement">
                  <Form.Label>Problem Statement</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="problemStatement"
                    value={formData.problemStatement}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group controlId="proposedSolution">
                  <Form.Label>Proposed Solution</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="proposedSolution"
                    value={formData.proposedSolution}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="frontend">
                  <Form.Label>Frontend Technologies</Form.Label>
                  <Form.Control
                    type="text"
                    name="frontend"
                    value={formData.frontend}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="backend">
                  <Form.Label>Backend Technologies</Form.Label>
                  <Form.Control
                    type="text"
                    name="backend"
                    value={formData.backend}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="database">
                  <Form.Label>Database</Form.Label>
                  <Form.Control
                    type="text"
                    name="database"
                    value={formData.database}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="tools">
                  <Form.Label>Tools/IDE</Form.Label>
                  <Form.Control
                    type="text"
                    name="tools"
                    value={formData.tools}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="otherTech">
                  <Form.Label>Other Technologies</Form.Label>
                  <Form.Control
                    type="text"
                    name="otherTech"
                    value={formData.otherTech}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="hardware">
                  <Form.Label>Hardware Requirements</Form.Label>
                  <Form.Control
                    type="text"
                    name="hardware"
                    value={formData.hardware}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="software">
                  <Form.Label>Software Requirements</Form.Label>
                  <Form.Control
                    type="text"
                    name="software"
                    value={formData.software}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={8}>
                <Form.Group controlId="remarks">
                  <Form.Label>Remarks</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <div className="mt-4 d-flex justify-content-end">
              <Button variant="secondary" onClick={() => setShowFormModal(false)} className="me-2">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner as="span" size="sm" animation="border" role="status" aria-hidden="true" />
                    {editingId ? ' Updating...' : ' Saving...'}
                  </>
                ) : editingId ? 'Update Project' : 'Save Project'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>Project Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {viewingProject && (
            <Row>
              <Col md={4} className="mb-3">
                <h6>Enquiry ID</h6>
                <p>{viewingProject.enquiry_id}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Title</h6>
                <p>{viewingProject.title}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Status</h6>
                <p>{getStatusBadge(viewingProject.status)}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Category</h6>
                <p>{viewingProject.category || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Type</h6>
                <p>{viewingProject.type || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Modules</h6>
                <p>{viewingProject.modules || 'N/A'}</p>
              </Col>
              <Col md={6} className="mb-3">
                <h6>Start Date</h6>
                <p>{viewingProject.start_date || 'N/A'}</p>
              </Col>
              <Col md={6} className="mb-3">
                <h6>End Date</h6>
                <p>{viewingProject.end_date || 'N/A'}</p>
              </Col>
              <Col md={12} className="mb-3">
                <h6>Objective</h6>
                <p className="text-pre-wrap">{viewingProject.objective || 'N/A'}</p>
              </Col>
              <Col md={12} className="mb-3">
                <h6>Problem Statement</h6>
                <p className="text-pre-wrap">{viewingProject.problem_statement || 'N/A'}</p>
              </Col>
              <Col md={12} className="mb-3">
                <h6>Proposed Solution</h6>
                <p className="text-pre-wrap">{viewingProject.proposed_solution || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Frontend</h6>
                <p>{viewingProject.frontend || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Backend</h6>
                <p>{viewingProject.backend || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Database</h6>
                <p>{viewingProject.database || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Tools/IDE</h6>
                <p>{viewingProject.tools || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Other Technologies</h6>
                <p>{viewingProject.other_tech || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Hardware</h6>
                <p>{viewingProject.hardware || 'N/A'}</p>
              </Col>
              <Col md={4} className="mb-3">
                <h6>Software</h6>
                <p>{viewingProject.software || 'N/A'}</p>
              </Col>
              <Col md={12} className="mb-3">
                <h6>Remarks</h6>
                <p className="text-pre-wrap">{viewingProject.remarks || 'N/A'}</p>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowViewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ProjectDetailsForm;