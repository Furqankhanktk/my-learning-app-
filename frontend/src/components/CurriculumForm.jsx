import React, { useState, useContext, useEffect } from 'react';
import AuthContext from '../context/AuthContext';
import { iconMap } from '../utils/iconMap'; // To display icon options

const CurriculumForm = ({ type, parentId, itemToEdit, onCurriculumUpdated, onCancel }) => {
  const { authState } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(''); // For grade/subject
  const [video, setVideo] = useState(''); // For topic
  const [pdf, setPdf] = useState(''); // For topic
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill form if editing
  useEffect(() => {
    if (itemToEdit) {
      setName(itemToEdit.name || '');
      if (type === 'grade' || type === 'subject') {
        setIcon(itemToEdit.icon || '');
      } else if (type === 'topic') {
        setVideo(itemToEdit.video || '');
        setPdf(itemToEdit.pdf || '');
      }
    } else {
        // Reset form for adding new
        setName('');
        setIcon('');
        setVideo('');
        setPdf('');
        setError('');
    }
  }, [itemToEdit, type]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const method = itemToEdit ? 'PUT' : 'POST';
    const url = itemToEdit ?
      `http://localhost:5000/api/curriculum/${type}/${itemToEdit.id}` :
      `http://localhost:5000/api/curriculum/${type}`;

    let body = { name };

    if (type === 'grade' || type === 'subject') {
      body = { ...body, icon: icon || 'FaBook' }; // Default icon if not provided
      if (type === 'subject') body.gradeId = parentId;
    } else if (type === 'chapter') {
      body.subjectId = parentId;
    } else if (type === 'topic') {
      body = { ...body, video, pdf };
      body.chapterId = parentId;
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authState.token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${itemToEdit ? 'update' : 'add'} ${type}.`);
      }

      onCurriculumUpdated(data); // Notify parent of success

      if (!itemToEdit) {
        setName('');
        setIcon('');
        setVideo('');
        setPdf('');
      }

    } catch (err) {
      console.error(`Error ${itemToEdit ? 'updating' : 'adding'} ${type}:`, err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (itemToEdit) return `Edit ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    return `Add New ${type.charAt(0).toUpperCase() + type.slice(1)}`;
  };

  const getParentInfo = () => {
    if (type === 'subject') return ` to Grade: ${parentId}`;
    if (type === 'chapter') return ` to Subject: ${parentId}`;
    if (type === 'topic') return ` to Chapter: ${parentId}`;
    return '';
  };

  return (
    <div className="curriculum-form-container">
      <h4>{getTitle()}{getParentInfo()}</h4>
      <form onSubmit={handleSubmit} className="curriculum-form">
        {error && <p className="error-message">{error}</p>}
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        {(type === 'grade' || type === 'subject') && (
          <div className="form-group">
            <label htmlFor="icon">Icon (e.g., FaBook, FaCalculator)</label>
            <select id="icon" value={icon} onChange={(e) => setIcon(e.target.value)} disabled={loading}>
              <option value="">-- Select Icon --</option>
              {Object.keys(iconMap).map(iconName => (
                <option key={iconName} value={iconName}>{iconName}</option>
              ))}
            </select>
            {icon && iconMap[icon] && (
                <div className="selected-icon-preview">
                    Selected Icon: {React.createElement(iconMap[icon])}
                </div>
            )}
          </div>
        )}

        {type === 'topic' && (
          <>
            <div className="form-group">
              <label htmlFor="video">Video URL</label>
              <input
                type="url"
                id="video"
                value={video}
                onChange={(e) => setVideo(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label htmlFor="pdf">PDF URL</label>
              <input
                type="url"
                id="pdf"
                value={pdf}
                onChange={(e) => setPdf(e.target.value)}
                disabled={loading}
              />
            </div>
          </>
        )}

        <div className="form-actions">
            <button type="submit" className="submit-button" disabled={loading}>
                {loading ? 'Submitting...' : (itemToEdit ? 'Update' : 'Add')}
            </button>
            {onCancel && <button type="button" className="cancel-button" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </div>
  );
};

export default CurriculumForm;