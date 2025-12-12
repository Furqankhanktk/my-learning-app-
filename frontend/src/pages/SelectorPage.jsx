import React, { useState, useMemo } from 'react';
import { lmsData } from '../data/mockData';
import ProgressBar from '../components/ProgressBar';
import './HomePage.css'; // We'll keep the same styles for now

const SelectorPage = () => {
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  // Set to true by default so the grade selector shows immediately
  const [isGradeSelectorOpen, setGradeSelectorOpen] = useState(true);

  const handleGradeSelect = (grade) => {
    setSelectedGrade(grade);
    setSelectedSubject(null);
    setSelectedChapter(null);
    setSelectedTopic(null);
    setGradeSelectorOpen(false); // Close the selector after selection
  };

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    setSelectedTopic(null);
  };

  const handleChapterSelect = (chapter) => {
    setSelectedChapter(chapter);
    setSelectedTopic(null);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
  };

  const resetSelection = (level) => {
    if (level === 'grade') {
        setSelectedGrade(null);
        setGradeSelectorOpen(true);
    }
    setSelectedSubject(null);
    setSelectedChapter(null);
    setSelectedTopic(null);
  }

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

  return (
    <div className="homepage"> {/* Using homepage class to keep styles */}
      <div className="selection-wizard">
        {(progress > 0 || isGradeSelectorOpen) && <ProgressBar currentStep={progress} totalSteps={4} />}
        
        {renderBreadcrumbs()}

        {/* Grade Selector Button is removed, we show the selector directly */}

        {/* Grade Selector Modal/List */}
        {isGradeSelectorOpen && !selectedGrade && (
          <div className="selector animate-in">
            <h2>Select Grade</h2>
            <div className="card-container">
              {lmsData.grades.map((grade) => {
                const IconComponent = grade.icon;
                return (
                  <div
                    key={grade.id}
                    className="card"
                    onClick={() => handleGradeSelect(grade)}
                  >
                    <div className="card-icon"><IconComponent /></div>
                    <div className="card-name">{grade.name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Subject Selector */}
        {selectedGrade && !selectedSubject && (
          <div className="selector animate-in">
            <h2>Select Subject</h2>
            <div className="card-container">
              {lmsData.subjects[selectedGrade.id]?.map((subject) => {
                const IconComponent = subject.icon;
                return (
                  <div
                    key={subject.id}
                    className="card"
                    onClick={() => handleSubjectSelect(subject)}
                  >
                    <div className="card-icon"><IconComponent /></div>
                    <div className="card-name">{subject.name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Chapter Selector */}
        {selectedSubject && !selectedChapter &&(
            <div className="selector animate-in">
                <h2>Select Chapter</h2>
                <div className="card-container">
                {(lmsData.chapters[selectedSubject.id] || []).map((chapter) => (
                    <div
                    key={chapter.id}
                    className="card"
                    onClick={() => handleChapterSelect(chapter)}
                    >
                    <div className="card-name">{chapter.name}</div>
                    </div>
                ))}
                </div>
            </div>
        )}

        {/* Topic Selector */}
        {selectedChapter && !selectedTopic &&(
          <div className="selector animate-in">
            <h2>Select Topic</h2>
            <div className="card-container">
              {(lmsData.topics[selectedChapter.id] || []).map((topic) => (
                <div
                  key={topic.id}
                  className="card"
                  onClick={() => handleTopicSelect(topic)}
                >
                  <div className="card-name">{topic.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedTopic && (
        <div className="topic-content animate-in">
          <h2>{selectedTopic.name}</h2>
          <div className="video-container">
            <iframe
              src={selectedTopic.video}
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
      )}
    </div>
  );
};

export default SelectorPage;