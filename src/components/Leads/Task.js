import React, { useState, useEffect } from 'react';

// API configuration
const API_BASE_URL = 'http://localhost:5000/api/daily_task';
const USERS_API_URL = 'http://localhost:5000/api/users';
const PROJECTS_API_URL = 'http://localhost:5000/api/project';

// API service functions
const fetchTasks = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/`);
    if (!response.ok) throw new Error('Failed to fetch tasks');
    return await response.json();
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw error;
  }
};

const fetchUsers = async () => {
  try {
    const response = await fetch(USERS_API_URL);
    if (!response.ok) throw new Error('Failed to fetch users');
    const data = await response.json();
    return Array.isArray(data) ? data.map(user => ({
      id: user.user_id,
      name: user.user_name
    })) : [];
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

const fetchProjects = async () => {
  try {
    const response = await fetch(PROJECTS_API_URL);
    if (!response.ok) throw new Error('Failed to fetch projects');
    const data = await response.json();
    const projectsData = data.data || data;
    return Array.isArray(projectsData) ? projectsData.map(project => ({
      id: project.project_id || project.id,
      title: project.title
    })) : [];
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
};

const createTask = async (taskData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    });
    if (!response.ok) throw new Error('Failed to create task');
    return await response.json();
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
};

const updateTask = async (taskId, taskData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    });
    if (!response.ok) throw new Error('Failed to update task');
    return await response.json();
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
};

const deleteTask = async (taskId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${taskId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete task');
    }
    return await response.json();
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};

const Task = () => {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0
  });

  const [formData, setFormData] = useState({
    userId: '',
    projectId: '',
    startDate: '',
    deadline: '',
    dailyTask: '',
    dailyWorkHours: 8,
    priority: 'medium'
  });

  const [formErrors, setFormErrors] = useState({
    userId: '',
    projectId: '',
    startDate: '',
    deadline: '',
    dailyTask: ''
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [usersResponse, projectsResponse, tasksResponse] = await Promise.all([
          fetchUsers(),
          fetchProjects(),
          fetchTasks()
        ]);
        
        setUsers(usersResponse);
        setProjects(projectsResponse);
        setTasks(Array.isArray(tasksResponse) ? tasksResponse : []);
        updateStats(Array.isArray(tasksResponse) ? tasksResponse : []);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to fetch data. Please try again.');
        setUsers([]);
        setProjects([]);
        setTasks([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const updateStats = (tasks) => {
    const now = new Date();
    const tasksArray = Array.isArray(tasks) ? tasks : [];
    
    setStats({
      totalTasks: tasksArray.length,
      completedTasks: tasksArray.filter(t => t.status === 'completed').length,
      inProgressTasks: tasksArray.filter(t => t.status === 'in_progress').length,
      overdueTasks: tasksArray.filter(t => new Date(t.deadline) < now && t.status !== 'completed').length
    });
  };

  const validateForm = () => {
    let valid = true;
    const newErrors = {
      userId: '',
      projectId: '',
      startDate: '',
      deadline: '',
      dailyTask: ''
    };

    if (!formData.userId) {
      newErrors.userId = 'User is required';
      valid = false;
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
      valid = false;
    }

    if (!formData.deadline) {
      newErrors.deadline = 'Deadline is required';
      valid = false;
    } else if (formData.startDate && new Date(formData.deadline) < new Date(formData.startDate)) {
      newErrors.deadline = 'Deadline must be after start date';
      valid = false;
    }

    if (!formData.projectId) {
      newErrors.projectId = 'Project is required';
      valid = false;
    }

    if (!formData.dailyTask) {
      newErrors.dailyTask = 'Daily task is required';
      valid = false;
    }

    setFormErrors(newErrors);
    return valid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openNewTaskModal = () => {
    setFormData({
      userId: '',
      projectId: '',
      startDate: '',
      deadline: '',
      dailyTask: '',
      dailyWorkHours: 8,
      priority: 'medium'
    });
    setFormErrors({
      userId: '',
      projectId: '',
      startDate: '',
      deadline: '',
      dailyTask: ''
    });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const taskData = {
        user_id: parseInt(formData.userId),
        project_id: parseInt(formData.projectId),
        start_date: formData.startDate,
        deadline: formData.deadline,
        priority: formData.priority,
        daily_task: formData.dailyTask,
        daily_work_hours: parseInt(formData.dailyWorkHours)
      };

      if (editingId) {
        await updateTask(editingId, taskData);
        setTasks(tasks.map(task => 
          task.task_id === editingId ? { ...task, ...taskData } : task
        ));
      } else {
        const newTask = await createTask(taskData);
        setTasks(prev => [...prev, newTask.task]);
      }

      setIsModalOpen(false);
      updateStats(tasks);
    } catch (error) {
      console.error('Error saving task:', error);
      setError(error.message || 'Failed to save task. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const handleEdit = (task) => {
    setFormData({
      userId: task.user_id ? task.user_id.toString() : '',
      projectId: task.project_id ? task.project_id.toString() : '',
      startDate: task.start_date || '',
      deadline: task.deadline || '',
      dailyTask: task.daily_task || '',
      dailyWorkHours: task.daily_work_hours || 8,
      priority: task.priority || 'medium'
    });
    setEditingId(task.task_id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setIsLoading(true);
      setError(null);
      try {
        await deleteTask(id);
        setTasks(prevTasks => prevTasks.filter(task => task.task_id !== id));
        updateStats(tasks.filter(task => task.task_id !== id));
      } catch (error) {
        console.error('Error deleting task:', error);
        setError(error.message || 'Failed to delete task. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleView = (task) => {
    setSelectedTask(task);
    setViewModalOpen(true);
  };

  const filteredTasks = Array.isArray(tasks) ? tasks.filter(task => {
    if (!task) return false;
    const user = users.find(u => u.id === task.user_id);
    const project = projects.find(p => p.id === task.project_id);
    return (
      (user && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (project && project.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (task.daily_task && task.daily_task.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }) : [];

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown User';
  };

  const getProjectTitle = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project ? project.title : 'Unknown Project';
  };

  const styles = {
    container: {
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      padding: '20px',
      marginBottom: '20px'
    },
    statsCard: {
      borderRadius: '8px',
      padding: '15px',
      color: '#fff',
      marginBottom: '15px',
      height: '100%'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    tableHeader: {
      backgroundColor: '#f5f5f5',
      padding: '12px',
      textAlign: 'left',
      borderBottom: '1px solid #ddd'
    },
    tableCell: {
      padding: '12px',
      borderBottom: '1px solid #ddd'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      marginRight: '8px'
    },
    primaryButton: {
      backgroundColor: '#007bff',
      color: 'white'
    },
    secondaryButton: {
      backgroundColor: '#6c757d',
      color: 'white'
    },
    dangerButton: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    warningButton: {
      backgroundColor: '#ffc107',
      color: 'black'
    },
    infoButton: {
      backgroundColor: '#17a2b8',
      color: 'white'
    },
    input: {
      padding: '10px',
      borderRadius: '4px',
      border: '1px solid #ddd',
      width: '100%',
      marginBottom: '10px'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '8px',
      width: '80%',
      maxWidth: '800px',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalHeader: {
      padding: '15px',
      borderBottom: '1px solid #ddd',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalBody: {
      padding: '20px'
    },
    modalFooter: {
      padding: '15px',
      borderTop: '1px solid #ddd',
      display: 'flex',
      justifyContent: 'flex-end'
    },
    badge: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: 'bold'
    },
    badgeHigh: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    badgeMedium: {
      backgroundColor: '#ffc107',
      color: 'black'
    },
    badgeLow: {
      backgroundColor: '#28a745',
      color: 'white'
    },
    loadingOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2000,
      color: 'white',
      fontSize: '24px'
    },
    detailRow: {
      display: 'flex',
      marginBottom: '15px'
    },
    detailLabel: {
      fontWeight: 'bold',
      width: '150px'
    },
    detailValue: {
      flex: 1
    },
    errorMessage: {
      color: '#dc3545',
      backgroundColor: '#f8d7da',
      padding: '10px',
      borderRadius: '4px',
      marginBottom: '20px',
      border: '1px solid #f5c6cb'
    }
  };

  return (
    <div style={styles.container}>
      {isLoading && (
        <div style={styles.loadingOverlay}>
          Loading...
        </div>
      )}
      
      <h1 style={{ marginBottom: '20px' }}>Task Assignment</h1>
      
      {error && (
        <div style={styles.errorMessage}>
          {error}
        </div>
      )}
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
        <div style={{ ...styles.statsCard, backgroundColor: '#007bff', flex: '1', minWidth: '200px' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Total Tasks</h3>
          <h2 style={{ margin: '0', fontSize: '24px' }}>{stats.totalTasks}</h2>
        </div>
        <div style={{ ...styles.statsCard, backgroundColor: '#28a745', flex: '1', minWidth: '200px' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Completed</h3>
          <h2 style={{ margin: '0', fontSize: '24px' }}>{stats.completedTasks}</h2>
        </div>
        <div style={{ ...styles.statsCard, backgroundColor: '#ffc107', flex: '1', minWidth: '200px' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>In Progress</h3>
          <h2 style={{ margin: '0', fontSize: '24px' }}>{stats.inProgressTasks}</h2>
        </div>
        <div style={{ ...styles.statsCard, backgroundColor: '#dc3545', flex: '1', minWidth: '200px' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Overdue</h3>
          <h2 style={{ margin: '0', fontSize: '24px' }}>{stats.overdueTasks}</h2>
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <button 
          style={{ ...styles.button, ...styles.primaryButton }}
          onClick={openNewTaskModal}
          disabled={isLoading}
        >
          Add New Task
        </button>
        <div style={{ display: 'flex', width: '300px' }}>
          <input 
            type="text" 
            style={{ ...styles.input, marginBottom: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0' }}
            placeholder="Search tasks..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={isLoading}
          />
          <button 
            style={{ ...styles.button, borderTopLeftRadius: '0', borderBottomLeftRadius: '0' }}
            disabled={isLoading}
          >
            Search
          </button>
        </div>
      </div>
      
      <div style={styles.card}>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Task ID</th>
                <th style={styles.tableHeader}>User</th>
                <th style={styles.tableHeader}>Project</th>
                <th style={styles.tableHeader}>Daily Task</th>
                <th style={styles.tableHeader}>Work Hours</th>
                <th style={styles.tableHeader}>Start Date</th>
                <th style={styles.tableHeader}>Deadline</th>
                <th style={styles.tableHeader}>Priority</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length > 0 ? (
                filteredTasks.map(task => (
                  <tr key={task.task_id}>
                    <td style={styles.tableCell}>{task.task_id}</td>
                    <td style={styles.tableCell}>{getUserName(task.user_id)}</td>
                    <td style={styles.tableCell}>{getProjectTitle(task.project_id)}</td>
                    <td style={styles.tableCell}>{task.daily_task || 'N/A'}</td>
                    <td style={styles.tableCell}>{task.daily_work_hours || 0}h</td>
                    <td style={styles.tableCell}>{formatDate(task.start_date)}</td>
                    <td style={styles.tableCell}>{formatDate(task.deadline)}</td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        ...(task.priority === 'high' ? styles.badgeHigh : 
                             task.priority === 'medium' ? styles.badgeMedium : styles.badgeLow)
                      }}>
                        {task.priority || 'N/A'}
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: task.status === 'completed' ? '#28a745' : 
                                        task.status === 'in_progress' ? '#17a2b8' : '#6c757d',
                        color: 'white'
                      }}>
                        {task.status ? task.status.replace('_', ' ') : 'N/A'}
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          style={{ ...styles.button, ...styles.infoButton, padding: '6px 8px' }}
                          onClick={() => handleView(task)}
                          disabled={isLoading}
                        >
                          View
                        </button>
                        <button 
                          style={{ ...styles.button, ...styles.warningButton, padding: '6px 8px' }}
                          onClick={() => handleEdit(task)}
                          disabled={isLoading}
                        >
                          Edit
                        </button>
                        <button 
                          style={{ ...styles.button, ...styles.dangerButton, padding: '6px 8px' }}
                          onClick={() => handleDelete(task.task_id)}
                          disabled={isLoading}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" style={{ ...styles.tableCell, textAlign: 'center', padding: '40px' }}>
                    {isLoading ? 'Loading tasks...' : `No tasks found. ${searchTerm ? 'Try a different search term.' : ''}`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {isModalOpen && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: '0' }}>{editingId ? 'Edit Task' : 'Add New Task'}</h3>
              <button 
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}
                onClick={() => setIsModalOpen(false)}
                disabled={isLoading}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={styles.modalBody}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>User</label>
                    <select
                      name="userId"
                      value={formData.userId}
                      onChange={handleChange}
                      style={{ ...styles.input, height: '40px', backgroundColor: formErrors.userId ? '#ffeeee' : 'white' }}
                      disabled={isLoading}
                    >
                      <option value="">Select User</option>
                      {users.map(user => (
                        <option key={user.id} value={user.id}>{user.name}</option>
                      ))}
                    </select>
                    {formErrors.userId && <div style={{ color: 'red', fontSize: '14px', marginTop: '-8px', marginBottom: '10px' }}>{formErrors.userId}</div>}
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Project</label>
                    <select
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleChange}
                      style={{ ...styles.input, height: '40px', backgroundColor: formErrors.projectId ? '#ffeeee' : 'white' }}
                      disabled={isLoading}
                    >
                      <option value="">Select Project</option>
                      {projects.map(project => (
                        <option key={project.id} value={project.id}>{project.title}</option>
                      ))}
                    </select>
                    {formErrors.projectId && <div style={{ color: 'red', fontSize: '14px', marginTop: '-8px', marginBottom: '10px' }}>{formErrors.projectId}</div>}
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      style={{ ...styles.input, height: '40px', backgroundColor: formErrors.startDate ? '#ffeeee' : 'white' }}
                      disabled={isLoading}
                    />
                    {formErrors.startDate && <div style={{ color: 'red', fontSize: '14px', marginTop: '-8px', marginBottom: '10px' }}>{formErrors.startDate}</div>}
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Deadline</label>
                    <input
                      type="date"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleChange}
                      style={{ ...styles.input, height: '40px', backgroundColor: formErrors.deadline ? '#ffeeee' : 'white' }}
                      disabled={isLoading}
                    />
                    {formErrors.deadline && <div style={{ color: 'red', fontSize: '14px', marginTop: '-8px', marginBottom: '10px' }}>{formErrors.deadline}</div>}
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Priority</label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      style={{ ...styles.input, height: '40px' }}
                      disabled={isLoading}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Daily Work Hours</label>
                    <input
                      type="number"
                      name="dailyWorkHours"
                      value={formData.dailyWorkHours}
                      onChange={handleChange}
                      min="1"
                      max="24"
                      style={{ ...styles.input, height: '40px' }}
                      disabled={isLoading}
                    />
                  </div>
                  
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>Daily Task</label>
                    <textarea
                      name="dailyTask"
                      value={formData.dailyTask}
                      onChange={handleChange}
                      style={{ ...styles.input, minHeight: '80px', backgroundColor: formErrors.dailyTask ? '#ffeeee' : 'white' }}
                      placeholder="Enter daily task description"
                      disabled={isLoading}
                    />
                    {formErrors.dailyTask && <div style={{ color: 'red', fontSize: '14px', marginTop: '-8px', marginBottom: '10px' }}>{formErrors.dailyTask}</div>}
                  </div>
                </div>
              </div>
              
              <div style={styles.modalFooter}>
                <button 
                  type="button"
                  style={{ ...styles.button, ...styles.secondaryButton }}
                  onClick={() => setIsModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ ...styles.button, ...styles.primaryButton }}
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : editingId ? 'Update Task' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewModalOpen && selectedTask && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: '0' }}>Task Details</h3>
              <button 
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}
                onClick={() => setViewModalOpen(false)}
              >
                ×
              </button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Task ID:</div>
                <div style={styles.detailValue}>{selectedTask.id}</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>User:</div>
                <div style={styles.detailValue}>{getUserName(selectedTask.user_id)}</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Project:</div>
                <div style={styles.detailValue}>{getProjectTitle(selectedTask.project_id)}</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Daily Task:</div>
                <div style={styles.detailValue}>{selectedTask.daily_task || 'N/A'}</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Work Hours:</div>
                <div style={styles.detailValue}>{selectedTask.daily_work_hours || 0}h</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Start Date:</div>
                <div style={styles.detailValue}>{formatDate(selectedTask.start_date)}</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Deadline:</div>
                <div style={styles.detailValue}>{formatDate(selectedTask.deadline)}</div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Priority:</div>
                <div style={styles.detailValue}>
                  <span style={{
                    ...styles.badge,
                    ...(selectedTask.priority === 'high' ? styles.badgeHigh : 
                         selectedTask.priority === 'medium' ? styles.badgeMedium : styles.badgeLow)
                  }}>
                    {selectedTask.priority || 'N/A'}
                  </span>
                </div>
              </div>
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Status:</div>
                <div style={styles.detailValue}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: selectedTask.status === 'completed' ? '#28a745' : 
                                    selectedTask.status === 'in_progress' ? '#17a2b8' : '#6c757d',
                    color: 'white'
                  }}>
                    {selectedTask.status ? selectedTask.status.replace('_', ' ') : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
            
            <div style={styles.modalFooter}>
              <button 
                type="button"
                style={{ ...styles.button, ...styles.secondaryButton }}
                onClick={() => setViewModalOpen(false)}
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

export default Task;