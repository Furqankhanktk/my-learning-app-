import React, { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import CurriculumNode from '../components/CurriculumNode';
import CurriculumForm from '../components/CurriculumForm';
import './TeacherDashboard.css';

const TeacherDashboard = () => {
  const { authState, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingItem, setEditingItem] = useState(null); // Holds {type, item, parentId} for editing
  const [addingItem, setAddingItem] = useState(null); // Holds {type, parentId} for adding

  useEffect(() => {
    if (authState.isAuthenticated && authState.user && ['admin', 'teacher'].includes(authState.user.role)) {
      fetchGrades();
    } else if (authState.isInitialized) {
      logout();
      navigate('/login');
    }
  }, [authState.isAuthenticated, authState.isInitialized, authState.user, navigate, logout]);

  const handleDataUpdate = () => {
    setEditingItem(null);
    setAddingItem(null);
    fetchGrades();
  };

  const fetchGrades = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/curriculum/grades', {
        headers: { 'Authorization': `Bearer ${authState.token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch grades.');
      const data = await response.json();
      setGrades(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (type, parentId) => {
    setEditingItem(null); // Clear editing state
    setAddingItem({ type, parentId });
  };

  const handleEdit = (type, item, parentId) => {
    setAddingItem(null); // Clear adding state
    setEditingItem({ type, item, parentId });
  };

  const handleDelete = async (type, id, parentId) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}? This action may be irreversible.`)) {
        return;
    }
    try {
        const url = `http://localhost:5000/api/curriculum/${type}/${id}`;
        let body = {};
        if (type === 'subject') body.gradeId = parentId;
        if (type === 'chapter') body.subjectId = parentId;
        if (type === 'topic') body.chapterId = parentId;

        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authState.token}`,
            },
            body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
        });

        if (!response.ok) throw new Error(`Failed to delete ${type}.`);
        
        alert(`${type} deleted successfully!`);
        fetchGrades();
    } catch (err) {
        setError(err.message);
    }
  };
  
  const renderDetailPanel = () => {
      if (editingItem) {
          return <CurriculumForm 
                    key={editingItem.item.id} // Add key to force re-mount
                    type={editingItem.type} 
                    itemToEdit={editingItem.item} 
                    parentId={editingItem.parentId} 
                    onCurriculumUpdated={handleDataUpdate} 
                    onCancel={() => setEditingItem(null)} 
                 />;
      }
      if (addingItem) {
          return <CurriculumForm 
                    key={addingItem.parentId || 'new-grade'}
                    type={addingItem.type} 
                    parentId={addingItem.parentId} 
                    onCurriculumUpdated={handleDataUpdate}
                    onCancel={() => setAddingItem(null)} 
                 />;
      }
      return (
        <div className="detail-panel-placeholder">
            <h3>Curriculum Management</h3>
            <p>Select an item on the left to edit, or click an "Add" button to create a new item.</p>
        </div>
      );
  };

  return (
    <div className="teacher-dashboard">
      <div className="teacher-header">
        <h2>Teacher Dashboard</h2>
        <button onClick={logout} className="logout-button">Logout</button>
      </div>

      <div className="teacher-dashboard-layout">
        {/* Left Column: Curriculum Tree */}
        <div className="curriculum-tree-panel">
            <div className="tree-panel-header">
                <h3>Curriculum Structure</h3>
                <button className="add-button" onClick={() => handleAdd('grade', null)}>Add Grade</button>
            </div>
            {loading && <p>Loading...</p>}
            {error && <p className="error-message">{error}</p>}
            {!loading && !error && (
                <div className="grades-list">
                    {grades.map(grade => (
                    <CurriculumNode
                        key={grade.id}
                        type="grade"
                        item={grade}
                        onAdd={handleAdd}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                    ))}
                </div>
            )}
        </div>

        {/* Right Column: Detail/Form Panel */}
        <div className="detail-panel">
            {renderDetailPanel()}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
