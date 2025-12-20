import React, { useState, useMemo, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import ProgressBar from '../components/ProgressBar';
import { iconMap } from '../utils/iconMap'; // Import shared icon map
import { useNavigate } from 'react-router-dom';
import { getYouTubeEmbedUrl } from '../utils/youtubeUtils';
// AI chat feature removed from backend; component disabled
import './HomePage.css'; // Keep the same styles

const SelectorPage = () => {
  // Authentication and Navigation
  const { authState, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Data State
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  // Selection State
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- Data Fetching ---

  // Initial fetch for grades
  useEffect(() => {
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

    if (authState.isAuthenticated) {
      fetchGrades();
    }
  }, [authState.isAuthenticated, authState.token]);


  const fetchAndSetChildren = async (type, parentId, setChildren) => {
    setLoading(true);
    setError('');
    try {
        const response = await fetch(`http://localhost:5000/api/curriculum/${type}/${parentId}`, {
          headers: { 'Authorization': `Bearer ${authState.token}` },
        });
        if (!response.ok) throw new Error(`Failed to fetch ${type}.`);
        const data = await response.json();
        setChildren(data);
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  }


  // --- Selection Handlers ---

  const handleGradeSelect = (grade) => {
    setSelectedGrade(grade);
    setSelectedSubject(null);
    setSelectedChapter(null);
    setSelectedTopic(null);
    setSubjects([]); // Clear previous subjects
    setChapters([]);
    setTopics([]);
    fetchAndSetChildren('subjects', grade.id, setSubjects);
  };

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    setSelectedTopic(null);
    setChapters([]);
    setTopics([]);
    fetchAndSetChildren('chapters', subject.id, setChapters);
  };

  const handleChapterSelect = (chapter) => {
    setSelectedChapter(chapter);
    setSelectedTopic(null);
    setTopics([]);
    fetchAndSetChildren('topics', chapter.id, setTopics);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
  };

  const resetSelection = (level) => {
    setSelectedTopic(null);
    if (level === 'chapter') {
        setSelectedChapter(null);
        setTopics([]);
        return;
    }
    if (level === 'subject') {
        setSelectedSubject(null);
        setChapters([]);
        setTopics([]);
        return;
    }
    if (level === 'grade') {
        setSelectedGrade(null);
        setSelectedSubject(null);
        setSelectedChapter(null);
        setSubjects([]);
        setChapters([]);
        setTopics([]);
    }
  }

  // --- Memoized Values & Render Functions ---

  const progress = useMemo(() => {
    if (selectedTopic) return 4;
    if (selectedChapter) return 3;
    if (selectedSubject) return 2;
    if (selectedGrade) return 1;
    return 0;
  }, [selectedGrade, selectedSubject, selectedChapter, selectedTopic]);

  const renderBreadcrumbs = () => (
    <div className="selection-path">
      {selectedGrade && (
        <span className="path-item" onClick={() => resetSelection('grade')}>{selectedGrade.name}</span>
      )}
      {selectedSubject && (
        <>
          <span className="path-separator">{'>'}</span>
          <span className="path-item" onClick={() => resetSelection('subject')}>{selectedSubject.name}</span>
        </>
      )}
      {selectedChapter && (
        <>
          <span className="path-separator">{'>'}</span>
          <span className="path-item" onClick={() => resetSelection('chapter')}>{selectedChapter.name}</span>
        </>
      )}
    </div>
  );

  const renderListItem = (item, onClick, IconComponent) => (
      <div key={item.id} className="list-item" onClick={() => onClick(item)}>
          {IconComponent && <div className="list-item-icon"><IconComponent /></div>}
          <div className="list-item-name">{item.name}</div>
      </div>
  );


  if (error) {
    return <div className="homepage"><p className="error-message">{error}</p></div>;
  }
  
  if (loading && grades.length === 0) {
      return <div className="homepage"><p>Loading curriculum...</p></div>;
  }


  return (
    <div className="homepage">
      <div className="selection-wizard">
        {(progress > 0) && <ProgressBar currentStep={progress} totalSteps={4} />}
        {renderBreadcrumbs()}

        {/* Grade Selector */}
        {!selectedGrade && (
          <div className="selector animate-in">
            <h2>Select Grade</h2>
            <div className="list-container">
              {grades.map((grade) => renderListItem(grade, handleGradeSelect, iconMap[grade.icon]))}
            </div>
          </div>
        )}

        {/* Subject Selector */}
        {selectedGrade && !selectedSubject && (
          <div className="selector animate-in">
            <h2>Select Subject</h2>
            {loading && <p>Loading subjects...</p>}
            <div className="list-container">
              {subjects.map((subject) => renderListItem(subject, handleSubjectSelect, iconMap[subject.icon]))}
            </div>
          </div>
        )}
        
        {/* Chapter Selector */}
        {selectedSubject && !selectedChapter && (
            <div className="selector animate-in">
                <h2>Select Chapter</h2>
                {loading && <p>Loading chapters...</p>}
                <div className="list-container">
                    {chapters.map((chapter) => renderListItem(chapter, handleChapterSelect))}
                </div>
            </div>
        )}

        {/* Topic Selector */}
        {selectedChapter && !selectedTopic && (
          <div className="selector animate-in">
            <h2>Select Topic</h2>
            {loading && <p>Loading topics...</p>}
            <div className="list-container">
              {topics.map((topic) => renderListItem(topic, handleTopicSelect))}
            </div>
          </div>
        )}
      </div>

      {selectedTopic && (
        <div className="topic-content animate-in">
          <h2>{selectedTopic.name}</h2>
          <div className="topic-view-container">
            {/* Right Column: Video and Resources */}
            <div className="topic-view-right">
              <div className="video-container">
                <iframe
                  src={getYouTubeEmbedUrl(selectedTopic.video)}
                  title={selectedTopic.name}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <a href={selectedTopic.pdf} download className="download-button">
                Download Notes (PDF)
              </a>
            </div>

            {/* Left Column: AI Chat (removed) */}
            <div className="topic-view-left">
              <div className="ai-removed-note">AI chat feature is not available.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectorPage;
