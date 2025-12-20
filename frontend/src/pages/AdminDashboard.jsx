import React, { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AddUserForm from '../components/AddUserForm';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { authState, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddUserForm, setShowAddUserForm] = useState(false);

  // Effect to fetch users
  useEffect(() => {
    if (authState.user && authState.user.role === 'admin') {
      fetchUsers();
    } else if (authState.user) {
      // If user is authenticated but not an admin, redirect them
      navigate('/');
    }
  }, [authState.user]);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        headers: {
          'Authorization': `Bearer ${authState.token}`,
        },
      });

      // Read the body ONCE, as it can only be consumed once.
      const data = await response.json();

      if (!response.ok) {
        // Use the 'data' object which contains the error message from the backend.
        throw new Error(data.message || 'Failed to fetch users');
      }

      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message);
      if (err.message.includes('token') || err.message.includes('Forbidden')) {
        logout();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <button onClick={logout} className="logout-button">Logout</button>
      </div>

      {loading && <p>Loading users...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <div className="user-management">
          <h3>Registered Users</h3>
          <div className="users-list">
            {users.length === 0 ? (
              <p>No users registered yet.</p>
            ) : (
              <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>
                        <button className="action-button edit">Edit</button>
                        <button className="action-button delete">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </div>

          <div className="add-user-section">
             <div className="add-user-header">
              <h3>Add New User</h3>
              <button className="add-button" onClick={() => setShowAddUserForm(!showAddUserForm)}>
                {showAddUserForm ? 'Hide Form' : 'Register New User'}
              </button>
            </div>
            {showAddUserForm && (
              <AddUserForm onUserAdded={() => { fetchUsers(); setShowAddUserForm(false); }} onCancel={() => setShowAddUserForm(false)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
