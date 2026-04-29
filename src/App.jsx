import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { TimerProvider, useTimer } from './context/TimerContext';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import FocusMode from './pages/FocusMode';
import Planner from './pages/Planner';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Welcome from './pages/Welcome';
import StudyHelper from './pages/StudyHelper';
import Flashcards from './pages/Flashcards';
import QuickNotes from './pages/QuickNotes';

const AppContent = () => {
  const { activeProfileId, activeProfile } = useTimer();

  // If no profile is selected, show the Welcome screen as the primary view
  if (!activeProfileId || !activeProfile) {
    return <Welcome />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Header />
      <Navigation />
      <main style={{ 
        flex: 1, 
        padding: 'var(--app-padding)', 
        maxWidth: '1200px', 
        margin: '0 auto', 
        width: '100%', 
        marginBottom: '60px' 
      }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/focus" element={<FocusMode />} />
          <Route path="/tasks" element={<Planner />} />
          <Route path="/helper" element={<StudyHelper />} />
          <Route path="/notes" element={<QuickNotes />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

import { ToastProvider } from './context/ToastContext';

const App = () => {
  return (
    <ToastProvider>
      <TimerProvider>
        <Router>
          <AppContent />
        </Router>
      </TimerProvider>
    </ToastProvider>
  );
};

export default App;
