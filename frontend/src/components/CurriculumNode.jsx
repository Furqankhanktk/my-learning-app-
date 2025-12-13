import React, { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { iconMap } from '../utils/iconMap';
import CurriculumForm from './CurriculumForm';
import './CurriculumNode.css';

const CurriculumNode = ({ type, item, level = 0, onDelete, onAdd, onEdit, parentId = null }) => {
  const { authState, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canManage = authState.user && ['admin', 'teacher'].includes(authState.user.role);

  const getChildType = () => {
    if (type === 'grade') return 'subject';
    if (type === 'subject') return 'chapter';
    if (type === 'chapter') return 'topic';
    return null;
  };

  const childType = getChildType();

  const fetchChildren = async () => {
    if (!childType) return;
    setLoading(true);
    setError('');
    const endpoint = `${childType}s/${item.id}`;

    try {
      const response = await fetch(`http://localhost:5000/api/curriculum/${endpoint}`, {
        headers: { 'Authorization': `Bearer ${authState.token}` },
      });
      if (!response.ok) throw new Error(`Failed to fetch ${childType}s`);
      const data = await response.json();
      setChildren(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExpand = () => {
    const newIsExpanded = !isExpanded;
    setIsExpanded(newIsExpanded);
    if (newIsExpanded && children.length === 0) {
      fetchChildren();
    }
  };

  return (
    <div className={`curriculum-node level-${level}`}>
      <div className="node-header">
        <div className="node-name" onClick={handleToggleExpand}>
          {childType && (
            <span className="expand-toggle">{isExpanded ? '▼' : '►'}</span>
          )}
          {item.icon && React.createElement(iconMap[item.icon])}
          <span className="name-text">{item.name}</span>
        </div>
        {canManage && (
          <div className="node-actions">
            {childType && (
              <button title={`Add ${childType}`} className="action-button add" onClick={() => onAdd(childType, item.id)}>
                Add {childType}
              </button>
            )}
            <button title={`Edit ${type}`} className="action-button edit" onClick={() => onEdit(type, item, parentId)}>
              Edit
            </button>
            <button title={`Delete ${type}`} className="action-button delete" onClick={() => onDelete(type, item.id, parentId)}>
              Delete
            </button>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="node-children">
          {loading && <p className="loading-message">Loading...</p>}
          {error && <p className="error-message">{error}</p>}
          {children.map(child => (
            <CurriculumNode
              key={child.id}
              type={childType}
              item={child}
              level={level + 1}
              parentId={item.id}
              onAdd={onAdd}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CurriculumNode;