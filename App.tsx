
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Goals from './pages/Goals';
import Report from './pages/Report';
import BottomNav from './components/BottomNav';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen pb-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/report" element={<Report />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
};

export default App;
