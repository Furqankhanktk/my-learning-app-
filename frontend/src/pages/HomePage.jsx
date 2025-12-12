import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

// Placeholder Icons for features (in a real app, these would be proper SVG components)
const IconBook = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V6.5A2.5 2.5 0 0 0 17.5 4h-11A2.5 2.5 0 0 0 4 6.5v13z"></path><path d="M14 8H8"></path><path d="M16 12H8"></path></svg>;
const IconChart = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>;
const IconVideo = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect><line x1="7" y1="2" x2="7" y2="22"></line><line x1="17" y1="2" x2="17" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="2" y1="7" x2="7" y2="7"></line><line x1="2" y1="17" x2="7" y2="17"></line><line x1="17" y1="7" x2="22" y2="7"></line><line x1="17" y1="17" x2="22" y2="17"></line></svg>;


const HomePage = () => {
  return (
    <div className="homepage">
      <div className="hero-section">
        <div className="hero-text">
          <h1>Your Learning Adventure Starts Here</h1>
          <p>Unlock your potential with engaging lessons and personalized progress tracking.</p>
        </div>
        <div className="hero-illustration"></div>
      </div>
      <div className="selector-prompt">
        <Link to="/selector" className="cta-button">
          Start Learning
        </Link>
      </div>

      {/* Why Learn With Us? Section */}
      <section className="features-section">
        <h2>Why Choose Our Platform?</h2>
        <div className="feature-cards">
          <div className="feature-card">
            <div className="feature-icon"><IconVideo /></div>
            <h3>Engaging Video Lessons</h3>
            <p>Master complex topics with our easy-to-follow, interactive video tutorials.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><IconChart /></div>
            <h3>Track Your Growth</h3>
            <p>Stay motivated by visualizing your progress and achievements every step of the way.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><IconBook /></div>
            <h3>Expert Study Notes</h3>
            <p>Download comprehensive PDF notes and resources to study anytime, anywhere.</p>
          </div>
        </div>
      </section>

      {/* What Our Students Say Section */}
      <section className="testimonials-section">
        <h2>What Our Students Say</h2>
        <div className="testimonial-cards">
          <div className="testimonial-card">
            <p>"This platform made learning so much fun and easy! My grades improved significantly."</p>
            <div className="student-info">
              <span className="student-name">- Alex M.</span>
              <span className="student-grade">Grade 7</span>
            </div>
          </div>
          <div className="testimonial-card">
            <p>"The bite-sized videos and downloadable notes are perfect for quick revisions."</p>
            <div className="student-info">
              <span className="student-name">- Maya L.</span>
              <span className="student-grade">Grade 9</span>
            </div>
          </div>
          <div className="testimonial-card">
            <p>"I love how I can track my progress and see what I've mastered. Highly recommend!"</p>
            <div className="student-info">
              <span className="student-name">- Ben C.</span>
              <span className="student-grade">Grade 11</span>
            </div>
          </div>
        </div>
      </section>

      {/* Your Learning Journey Section */}
      <section className="journey-section">
        <h2>Your Personalized Learning Journey</h2>
        <div className="journey-graphic">
          {/* Simple visual representation of a path or progress */}
          <div className="path-segment start">Start</div>
          <div className="path-segment">Select Grade</div>
          <div className="path-segment">Choose Subject</div>
          <div className="path-segment">Learn Topic</div>
          <div className="path-segment end">Mastery!</div>
        </div>
        <p>Follow a clear path tailored to your needs and achieve your learning goals.</p>
      </section>
    </div>
  );
};

export default HomePage;
