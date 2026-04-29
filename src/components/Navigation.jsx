import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Home, Target, ListTodo, BarChart2, Settings, User, 
  Brain, StickyNote, LayoutGrid, X 
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: Home },
  { name: 'Focus', path: '/focus', icon: Target },
  { name: 'Planner', path: '/tasks', icon: ListTodo },
  { name: 'AI Helper', path: '/helper', icon: Brain },
  { name: 'Quick Notes', path: '/notes', icon: StickyNote },
  { name: 'Smart Cards', path: '/flashcards', icon: Brain },
  { name: 'Progress', path: '/progress', icon: BarChart2 },
  { name: 'Profile', path: '/profile', icon: User },
  { name: 'Settings', path: '/settings', icon: Settings },
];

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMoreOpen(false); // Close menu on navigation
  }, [location.pathname]);

  // Split items: first 4 are main, rest are in 'More'
  const mainItems = navItems.slice(0, 4);
  const moreItems = navItems.slice(4);

  useEffect(() => {
    const handleScroll = () => {
      const scrollThreshold = 40;
      setIsScrolled(window.scrollY > scrollThreshold);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Desktop Floating Navigation */}
      <nav className={`nav-main ${isScrolled ? 'nav-scrolled' : ''}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.name} to={item.path} className="nav-link">
              <Icon size={isScrolled ? 16 : 18} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-nav">
        {mainItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.name} to={item.path} className="mobile-nav-link">
              <Icon />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
        {/* 'More' Toggle Button */}
        <button 
          className={`mobile-nav-link ${isMoreOpen ? 'active' : ''}`}
          onClick={() => setIsMoreOpen(!isMoreOpen)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <LayoutGrid />
          <span>More</span>
        </button>
      </nav>

      {/* More Actions Drawer (Bottom Sheet) */}
      {isMoreOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setIsMoreOpen(false)} />
          <div className="drawer-content">
            <div className="drawer-header">
               <h3 className="drawer-title">Study Tools</h3>
               <button 
                className="btn-secondary" 
                style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }}
                onClick={() => setIsMoreOpen(false)}
               >
                 <X size={18} />
               </button>
            </div>
            <div className="drawer-grid">
              {moreItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.name} to={item.path} className="drawer-item">
                    <Icon />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Navigation;
