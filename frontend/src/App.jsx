import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import SelectorPage from './pages/SelectorPage';
import './App.css';

function App() {
  return (
    <>
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/selector" element={<SelectorPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
