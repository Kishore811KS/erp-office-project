import React, { useState, useEffect } from 'react';
import '../../styles/UserTypeForm.css';

const API_BASE_URL = 'http://localhost:5000/api'; // Replace with your actual API base URL

const UserTypeManager = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userType, setUserType] = useState('');
  const [userTypes, setUserTypes] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch user types from API
  const fetchUserTypes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/usertypes`);
      if (!response.ok) {
        throw new Error('Failed to fetch user types');
      }
      const data = await response.json();
      setUserTypes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserTypes();
  }, []);

  // Search across all fields
  const filteredUserTypes = userTypes.filter(user => {
    const searchTermLower = searchTerm.toLowerCase();
    return (
      user.id.toString().includes(searchTerm) ||
      user.type.toLowerCase().includes(searchTermLower) ||
      new Date(user.createdOn).toLocaleString().toLowerCase().includes(searchTermLower)
    );
  });

  const totalUserTypes = userTypes.length;
  const lastAdded = userTypes.length > 0 
    ? new Date(userTypes[userTypes.length - 1].createdOn).toLocaleDateString() 
    : 'N/A';

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userType.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      if (editingId) {
        // Update existing user type
        const response = await fetch(`${API_BASE_URL}/usertypes/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ type: userType }),
        });

        if (!response.ok) {
          throw new Error('Failed to update user type');
        }

        const updatedUserType = await response.json();
        setUserTypes(userTypes.map(item => 
          item.id === editingId ? updatedUserType : item
        ));
      } else {
        // Create new user type
        const response = await fetch(`${API_BASE_URL}/usertypes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ type: userType }),
        });

        if (!response.ok) {
          throw new Error('Failed to create user type');
        }

        const newUserType = await response.json();
        setUserTypes([...userTypes, newUserType]);
      }

      setUserType('');
      setEditingId(null);
      setIsModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/usertypes/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete user type');
      }

      setUserTypes(userTypes.filter(item => item.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const openEditModal = (user) => {
    setUserType(user.type);
    setEditingId(user.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setUserType('');
    setEditingId(null);
  };

  return (
    <div className="user-type-manager">
      {error && <div className="error-message">{error}</div>}
      {isLoading && <div className="loading-indicator">Loading...</div>}

      <div className="stats-container">
        <div className="stat-card total">
          <h3>Total User Types</h3>
          <p>{totalUserTypes}</p>
        </div>
        
        <div className="stat-card last-added">
          <h3>Last Added</h3>
          <p>{lastAdded}</p>
        </div>
      </div>

      <div className="controls">
        <input
          type="text"
          placeholder="Search by ID, Type, or Date..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="add-button"
          disabled={isLoading}
        >
          Add User Type
        </button>
      </div>

      <div className="table-container">
        {filteredUserTypes.length > 0 ? (
          <table className="user-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User Type</th>
                <th>Created On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUserTypes.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.type}</td>
                  <td>{new Date(user.createdOn).toLocaleString()}</td>
                  <td>
                    <td>
                    <button
                      onClick={() => openEditModal(user)}
                      className="action-button edit-button"
                      title="Edit"
                      disabled={isLoading}
                    >
                      ✏️
                    </button>
                    </td>
                    <td>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="action-button delete-button"
                      title="Delete"
                      disabled={isLoading}
                    >
                      🗑️
                    </button>
                    </td>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            {searchTerm ? 'No matching user types found' : 'No user types added yet'}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingId ? 'Edit User Type' : 'Add User Type'}</h2>
              <button onClick={closeModal} className="close-button">&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                className="form-input"
                placeholder="Enter user type"
                required
                autoFocus
                disabled={isLoading}
              />
              <button 
                type="submit" 
                className="submit-button"
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : (editingId ? 'Update' : 'Submit')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTypeManager;