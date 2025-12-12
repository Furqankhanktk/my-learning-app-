import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ currentStep, totalSteps }) => {
  const width = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;
  const steps = ['Grade', 'Subject', 'Chapter', 'Topic'];

  return (
    <div className="progress-bar-container">
      <div className="progress-bar">
        <div className="progress-bar-filler" style={{ width: `${width}%` }}></div>
      </div>
      <div className="progress-steps">
        {steps.map((step, index) => (
          <div key={step} className={`step ${index < currentStep ? 'completed' : ''} ${index === currentStep -1 ? 'active' : ''}`}>
            <div className="step-number">{index + 1}</div>
            <div className="step-name">{step}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressBar;
