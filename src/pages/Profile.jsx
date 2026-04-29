import React, { useState } from 'react';
import { useTimer } from '../context/TimerContext';
import { useNavigate } from 'react-router-dom';
import Cat from '../components/Cat';
import EditProfileModal from '../components/EditProfileModal';
import {
  Play, Plus, Calendar, TrendingUp,
  BookOpen, CheckSquare, Brain, Trophy,
  Edit3, Moon, Sun, Bell, LogOut, Flame, Zap, Target,
  Star, ChevronRight, Info, Award
} from 'lucide-react';

const Profile = () => {
  const {
    streak, dailyStudyTime, totalLifetimeStudyTime, catMood, xp, level, nextLevelXp,
    isActive, timeLeft, formatTime, user, theme, setTheme,
    history, hardReset
  } = useTimer();

  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleHardReset = () => {
    if (window.confirm("⚠️ SYSTEM BROADCAST: This will permanently delete your identity protocol and all study data. Proceed with Disconnect?")) {
      hardReset();
    }
  };

  if (!user) {
    return (
      <div className="flex-center" style={{ height: '60vh', flexDirection: 'column', gap: '20px' }}>
        <div className="animate-spin" style={{ width: '40px', height: '40px', border: '4px solid var(--color-primary)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
        <p className="text-dim">Retrieving identity protocol...</p>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>Return to Base</button>
      </div>
    );
  }

  // Use real history for heatmap (last 28 entries or days)
  const days = Array.from({ length: 28 }, (_, i) => {
    const dayHistory = history.filter(h => {
      const d = new Date(h.timestamp);
      const today = new Date();
      return d.getDate() === (today.getDate() - (27 - i));
    });
    return {
      id: i,
      intensity: Math.min(dayHistory.length, 3)
    };
  });

  return (
    <div className="flex-col animate-slide-up" style={{ gap: '32px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      
      {/* Profile Header Block - Premium surface panel */}
      <section className="surface-panel" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '24px', 
        padding: 'clamp(24px, 5vw, 56px)',
        flexWrap: 'wrap',
        background: 'linear-gradient(135deg, var(--color-surface) 0%, rgba(var(--color-primary-rgb), 0.03) 100%)',
        justifyContent: 'center'
      }}>
        <div style={{ position: 'relative', width: 'clamp(120px, 20vw, 180px)', height: 'clamp(120px, 20vw, 180px)', flexShrink: 0 }}>
          <div style={{ 
            position: 'absolute', inset: '-8px', 
            background: 'linear-gradient(45deg, var(--color-primary), var(--color-accent))',
            borderRadius: '50%', filter: 'blur(20px)', opacity: 0.5,
            animation: 'animate-float 8s ease-in-out infinite'
          }}></div>
          <div style={{ 
            width: '100%', height: '100%', borderRadius: '50%', 
            border: '4px solid var(--color-surface)', background: 'var(--color-card)',
            overflow: 'hidden', position: 'relative', zIndex: 2,
            boxShadow: 'var(--shadow-large)'
          }}>
            <img src={user.avatar} alt={user.name} width="100%" height="100%" />
          </div>
          <button
            className="btn btn-primary"
            style={{
              position: 'absolute', bottom: 4, right: 4,
              width: 36, height: 36, borderRadius: '50%', padding: 0,
              zIndex: 10, border: '3px solid var(--color-surface)',
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
            }}
            onClick={() => setIsEditModalOpen(true)}
          >
            <Edit3 size={16} />
          </button>
        </div>

        <div style={{ flex: 1, minWidth: '280px', textAlign: 'center' }}>
          <div className="flex-col" style={{ alignItems: 'center', marginBottom: '20px', gap: '8px' }}>
            <h1 className="section-title" style={{ fontSize: 'clamp(28px, 8vw, 42px)', marginBottom: 0, letterSpacing: '-1px' }}>{user.name}</h1>
            <p className="highlight-title" style={{ color: 'var(--color-primary)', fontSize: '18px', fontFamily: 'var(--font-ui)' }}>Level {level} Scholar</p>
          </div>

          <div className="progress-container" style={{ height: '14px', marginBottom: '20px', borderRadius: '40px' }}>
            <div className="progress-fill" style={{ width: `${(xp / nextLevelXp) * 100}%` }}></div>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '40px', background: 'rgba(var(--color-primary-rgb), 0.1)', color: 'var(--color-primary)', fontWeight: 800, fontSize: '12px' }}>
              <Flame size={14} fill="currentColor" /> {streak} DAYS
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '40px', background: 'var(--color-card)', border: '1.5px solid var(--color-border)', color: 'var(--color-text-dim)', fontWeight: 700, fontSize: '12px' }}>
              <Star size={14} fill="currentColor" color="var(--color-primary)" /> {user.goal}
            </div>
          </div>
        </div>
      </section>

      {/* Grid: depth alignment check */}
      <div className="responsive-grid">
        <section className="card-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '12px' }}>
            <Brain size={22} color="var(--color-primary)" />
            <h3 className="card-title" style={{ margin: 0, fontSize: '20px' }}>Cognitive Bio</h3>
          </div>
          <p className="text-dim" style={{ margin: 0, lineHeight: 1.7, fontSize: '14px', fontFamily: 'var(--font-primary)' }}>{user.bio}</p>
          <div style={{ marginTop: 'auto', padding: '14px', background: 'rgba(var(--color-primary-rgb), 0.04)', borderRadius: '12px', fontSize: '13px', fontWeight: 600, border: '1px solid rgba(var(--color-primary-rgb), 0.08)' }}>
             "{user.subtitle}"
          </div>
        </section>

        <section className="card-panel" style={{ padding: '40px', borderLeft: `8px solid ${isActive ? 'var(--color-success)' : 'var(--color-primary)'}`, background: 'var(--color-card)' }}>
          <div className="flex-between" style={{ marginBottom: '28px' }}>
            <h3 className="card-title" style={{ margin: 0, fontSize: '22px' }}>Session Analysis</h3>
            <div className="highlight-title" style={{ color: isActive ? 'var(--color-success)' : 'var(--color-text-dim)', fontSize: '12px', letterSpacing: '1px' }}>
              {isActive ? '● SYSTEM ACTIVE' : '○ IDLE MODE'}
            </div>
          </div>
          <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '28px' }}>
            <div className="highlight-title" style={{ fontSize: '56px', letterSpacing: '-3px', lineHeight: 1 }}>
              {formatTime(timeLeft)}
            </div>
            <div>
              <p className="text-dim" style={{ margin: 0, fontSize: '12px', fontWeight: 800, textTransform: 'uppercase' }}>TYPE</p>
              <h4 className="card-title" style={{ margin: 0, fontSize: '18px' }}>{isActive ? 'Deep Work' : 'No Buffer'}</h4>
            </div>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '36px', padding: '18px' }} onClick={() => navigate('/focus')}>
            {isActive ? 'Access Focus Unit' : 'Initialize Instant Focus'}
          </button>
        </section>
      </div>

      {/* Consistency Heatmap - surface panel Level */}
      <section className="surface-panel" style={{ padding: '40px' }}>
        <div className="flex-between" style={{ marginBottom: '40px' }}>
          <div className="flex-center" style={{ gap: '14px' }}>
            <Calendar size={26} color="var(--color-primary)" />
            <h3 className="card-title" style={{ margin: 0, fontSize: '22px' }}>Temporal Persistence</h3>
          </div>
          <span className="text-dim" style={{ fontSize: '13px', fontWeight: 800, fontFamily: 'var(--font-ui)' }}>QUAD-WEEK VIEW</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '14px', width: 'fit-content' }}>
          {days.map(d => (
            <div 
              key={d.id} 
              style={{ 
                width: '36px', height: '36px', borderRadius: '10px',
                background: d.intensity === 0 ? 'rgba(128,128,128,0.06)' : 
                           d.intensity === 1 ? 'rgba(var(--color-primary-rgb), 0.2)' :
                           d.intensity === 2 ? 'rgba(var(--color-primary-rgb), 0.6)' : 'var(--color-primary)',
                transition: '0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                boxShadow: d.intensity > 0 ? `0 4px 10px rgba(var(--color-primary-rgb), ${d.intensity * 0.1})` : 'none'
              }} 
              title={`${d.intensity} sessions completed`}
              onMouseOver={e => e.currentTarget.style.transform = 'scale(1.15)'}
              onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
            ></div>
          ))}
        </div>
      </section>

      {/* Mascot Wisdom - Glassmorphism Card */}
      <section className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '48px', padding: '48px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -50, top: -50, opacity: 0.04, transform: 'scale(2.5)' }}>
          <Cat type={user.catType} mood={catMood} size={150} />
        </div>
        <div className="animate-float">
           <Cat type={user.catType} mood={catMood} size={120} />
        </div>
        <div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
          <h3 className="card-title" style={{ color: 'var(--color-primary)', fontSize: '22px' }}>Companion Diagnostics: {catMood.toUpperCase()}</h3>
          <p className="text-dim" style={{ margin: 0, fontStyle: 'italic', fontSize: '18px', lineHeight: 1.7, fontFamily: 'var(--font-primary)' }}>
            "You're demonstrating exceptional cognitive persistence, {user.name}. Your Tier {level} status is currently unmatched in this study sector. Continue the loop!"
          </p>
        </div>
      </section>

      {/* System Actions List */}
      <section className="surface-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {[
          { icon: Edit3, label: 'Identity Protocol', action: () => setIsEditModalOpen(true), sub: 'Modify name, bio, and avatar' },
          { icon: Moon, label: 'Appearance Mode', toggle: true, value: theme === 'dark', action: () => setTheme(theme === 'dark' ? 'light' : 'dark'), sub: 'Toggle dark/light chromatics' },
          { icon: Info, label: 'Lifetime Insight', sub: `Total impact: ${Math.round(totalLifetimeStudyTime)} focus minutes` },
          { icon: LogOut, label: 'Disconnect Unit', color: 'var(--color-error)', action: handleHardReset, sub: 'Factory reset identity protocol' },
        ].map((item, idx, arr) => {
          const ItemIcon = item.icon || ChevronRight;
          return (
            <div
              key={idx}
              className="flex-between"
              style={{
                padding: '28px 40px',
                borderBottom: idx === arr.length - 1 ? 'none' : '1.5px solid var(--color-border)',
                cursor: 'pointer',
                transition: '0.3s',
                background: 'transparent',
                userSelect: 'none'
              }}
              onClick={item.action}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(128,128,128,0.02)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
              <div className="flex-center" style={{ gap: '20px', color: item.color || 'inherit' }}>
                <div style={{ background: item.color ? `${item.color}15` : 'rgba(var(--color-primary-rgb), 0.05)', padding: '12px', borderRadius: '15px' }}>
                   <ItemIcon size={22} />
                </div>
                <div>
                  <span className="card-title" style={{ margin: 0, fontSize: '17px' }}>{item.label}</span>
                  <p className="text-dim" style={{ margin: 0, fontSize: '12px', fontWeight: 600 }}>{item.sub}</p>
                </div>
              </div>
              {item.toggle ? (
                <div style={{ 
                  width: '52px', height: '28px', 
                  background: item.value ? 'var(--color-primary)' : 'var(--color-border)', 
                  borderRadius: '30px', position: 'relative', transition: '0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)' 
                }}>
                  <div style={{ 
                    width: '22px', height: '22px', background: 'white', borderRadius: '50%', 
                    position: 'absolute', top: '3px', 
                    left: item.value ? '27px' : '3px', 
                    transition: '0.4s cubic-bezier(1, 0, 0, 1)',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                  }}></div>
                </div>
              ) : <ChevronRight size={22} color="var(--color-text-dim)" />}
            </div>
          );
        })}
      </section>

      <EditProfileModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} />
    </div>
  );
};

export default Profile;
