import React from 'react';
import { Flame, Clock, User, Moon, Sun, Brain } from 'lucide-react';
import { useTimer } from '../context/TimerContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const Header = () => {
  const { streak, dailyStudyTime, formatHoursMinutes, user, theme, setTheme } = useTimer();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="glass-panel" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 16px',
      margin: '12px var(--spacing-base)',
      height: 'auto',
      minHeight: '64px',
      borderRadius: '24px',
      position: 'relative',
      zIndex: 100,
      border: '1px solid var(--glass-border)',
      boxShadow: 'var(--shadow-small)',
      width: 'calc(100% - (var(--spacing-base) * 2))'
    }}>
      {/* Branding - Sora */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} 
        onClick={() => navigate('/')}
      >
        <div className="logo" style={{ fontSize: 'clamp(18px, 4vw, 22px)' }}>StudyCat</div>
      </div>

      {/* Navigation - Desktop Only */}
      <nav className="nav-links desktop-only" style={{ display: 'flex', gap: '16px' }}>
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Dashboard</Link>
        <Link to="/helper" className={`nav-link ${location.pathname === '/helper' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Brain size={16} /> AI Tutor
        </Link>
      </nav>

      {/* Stats - Central Dashboard Hierarchy */}
      <div style={{ display: 'flex', gap: 'clamp(8px, 3vw, 20px)' }}>
        <div className="flex-center" style={{ gap: '4px', color: 'var(--color-primary)' }}>
          <Flame size={18} fill="currentColor" />
          <span className="highlight-title" style={{ fontSize: '14px' }}>{streak}</span>
        </div>
        <div className="flex-center" style={{ gap: '4px', color: 'var(--color-primary)' }}>
          <Clock size={16} />
          <span className="highlight-title" style={{ fontSize: '14px' }}>{formatHoursMinutes(dailyStudyTime)}</span>
        </div>
      </div>

      {/* Profile & Controls */}
      <div style={{ display: 'flex', gap: 'clamp(8px, 3vw, 20px)', alignItems: 'center' }}>
        <button 
          className="btn-secondary" 
          style={{ 
            width: '40px', height: '40px', borderRadius: '12px', 
            padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' 
          }}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="flex-center" style={{
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          backgroundColor: 'rgba(var(--color-primary-rgb), 0.1)',
          cursor: 'pointer',
          transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          border: '2px solid var(--color-border)',
          overflow: 'hidden',
          boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
          flexShrink: 0
        }} onMouseOver={(e) => {
             e.currentTarget.style.borderColor = 'var(--color-primary)';
             e.currentTarget.style.transform = 'scale(1.1)';
           }}
           onMouseOut={(e) => {
             e.currentTarget.style.borderColor = 'var(--color-border)';
             e.currentTarget.style.transform = 'scale(1)';
           }}
           onClick={() => navigate('/profile')}>
          <img src={user.avatar} alt="User" width="100%" height="100%" />
        </div>
      </div>
    </header>
  );
};

export default Header;
