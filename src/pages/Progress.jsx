import React, { useMemo, useEffect, useState } from 'react';
import { useTimer } from '../context/TimerContext';
import Cat from '../components/Cat';
import { 
  TrendingUp, Award, Calendar, Clock, 
  CheckCircle, BarChart3, List, Activity,
  Zap, Flame, Target, ChevronRight, Play
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Progress = () => {
  const { streak, dailyStudyTime, formatHoursMinutes, xp, level, history, user } = useTimer();
  const navigate = useNavigate();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Safe data extraction
  const safeHistory = Array.isArray(history) ? history : [];
  const safeDailyTime = Number(dailyStudyTime) || 0;
  const safeStreak = Number(streak) || 0;
  const safeXp = Number(xp) || 0;
  const safeLevel = Number(level) || 1;
  const totalSessions = safeHistory.length;

  // Calculate weekly stats - Poppins / Montserrat Hierarchy
  const weeklyData = useMemo(() => {
    try {
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const dayHistory = safeHistory.filter(h => {
          if (!h || !h.timestamp) return false;
          const hd = new Date(h.timestamp);
          return hd.getDate() === d.getDate() && hd.getMonth() === d.getMonth();
        });
        const totalSecs = dayHistory.reduce((acc, curr) => acc + (Number(curr.duration) || 0), 0);
        return {
          day: d.toLocaleDateString('en-US', { weekday: 'short' }),
          hours: totalSecs / 3600,
          sessions: dayHistory.length
        };
      });
    } catch (e) {
      return [];
    }
  }, [safeHistory]);

  const maxHours = Math.max(...(weeklyData.length > 0 ? weeklyData.map(d => d.hours) : [0]), 1);

  // Empty State - Glassmorphism Style
  if (totalSessions === 0 && safeDailyTime === 0) {
    return (
      <div className="flex-center animate-slide-up" style={{ flexDirection: 'column', minHeight: '75vh', gap: '40px', textAlign: 'center' }}>
        <Cat type={user?.catType} mood="sleepy" size={240} />
        <div className="glass-panel reveal visible" style={{ padding: '48px', maxWidth: '500px' }}>
          <h2 className="section-title" style={{ marginBottom: '16px', fontSize: '28px' }}>Your Data Engine is Quiet 🐾</h2>
          <p className="text-dim" style={{ marginBottom: '40px', lineHeight: '1.8', fontFamily: 'var(--font-primary)' }}>
            Insights, trends, and level milestones will materialize here as you begin your focused study journey. Ready to start?
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/focus')} style={{ width: '100%', padding: '20px', fontSize: '18px' }}>
             Initialize Study Engine
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: 'var(--section-gap)', 
      maxWidth: '1200px', 
      margin: '0 auto', 
      paddingBottom: '60px' 
    }}>
      
      {/* Analytics Header - Premium Feel */}
      <div className="flex-between reveal" style={{ 
        flexWrap: 'wrap', 
        gap: '24px',
        justifyContent: 'center',
        textAlign: 'center'
      }}>
         <div className="flex-center" style={{ 
           gap: 'clamp(16px, 4vw, 28px)',
           flexDirection: window.innerWidth < 768 ? 'column' : 'row'
         }}>
            <div className="animate-float">
               <Cat type={user?.catType} mood="motivated" size={window.innerWidth < 768 ? 100 : 130} />
            </div>
            <div>
               <h1 className="section-title" style={{ margin: 0, fontSize: 'clamp(28px, 6vw, 36px)', letterSpacing: '-1px' }}>Performance</h1>
               <p className="text-dim" style={{ margin: '4px 0 0 0', fontFamily: 'var(--font-primary)', fontSize: 'clamp(13px, 4vw, 15px)' }}>Study analytics dashboard.</p>
            </div>
         </div>
         <div className="glass-panel" style={{ 
           padding: '12px 24px', 
           display: 'flex', 
           alignItems: 'center', 
           gap: '16px', 
           background: 'rgba(var(--color-primary-rgb), 0.08)', 
           border: '1.5px solid rgba(var(--color-primary-rgb), 0.15)',
           width: 'auto'
         }}>
            <Flame size={24} color="var(--color-primary)" fill="currentColor" />
            <div>
               <p className="highlight-title" style={{ margin: 0, fontSize: '20px', color: 'var(--color-primary)', lineHeight: 1 }}>{safeStreak} DAYS</p>
               <p style={{ margin: '4px 0 0 0', fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.6 }}>STREAK</p>
            </div>
         </div>
      </div>

      {/* Hero Analytics Metrics */}
      <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
        {[
          { icon: Clock, label: 'Studied Time', value: formatHoursMinutes(safeDailyTime) },
          { icon: Award, label: 'Scholar Rank', value: `Level ${safeLevel}` },
          { icon: CheckCircle, label: 'Verified Focus', value: totalSessions },
          { icon: Zap, label: 'Energy Points', value: `${safeXp} XP` },
        ].map((stat, i) => (
          <div key={i} className="card-panel reveal" style={{ padding: '32px', display: 'flex', alignItems: 'center', gap: '24px', transitionDelay: `${i * 100}ms` }}>
             <div style={{ background: 'rgba(var(--color-primary-rgb), 0.06)', padding: '16px', borderRadius: '20px', color: 'var(--color-primary)' }}>
                <stat.icon size={30} />
             </div>
             <div>
                <p className="card-title" style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</p>
                <h3 className="highlight-title" style={{ margin: 0, fontSize: '24px' }}>{stat.value}</h3>
             </div>
          </div>
        ))}
      </div>

      {/* Efficiency Chart */}
      <section className="surface-panel reveal delay-200" style={{ padding: 'var(--card-padding)' }}>
        <div className="flex-between" style={{ marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
           <div className="flex-center" style={{ gap: '12px' }}>
              <BarChart3 size={24} color="var(--color-primary)" />
              <h3 className="card-title" style={{ margin: 0, fontSize: 'clamp(18px, 4vw, 22px)' }}>Consistency</h3>
           </div>
           <p className="text-dim desktop-only" style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>Weekly hour distribution (h)</p>
        </div>
        <div style={{ height: '240px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '20px 0', borderBottom: '2px solid var(--color-border)', gap: '4px' }}>
          {weeklyData.map((data, index) => (
            <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', flex: 1 }}>
              <div style={{ 
                width: window.innerWidth < 768 ? 'clamp(20px, 8vw, 30px)' : '40px', 
                height: isLoaded ? `${Math.max((data.hours / maxHours) * 100, 6)}%` : '0%',
                background: index === 6 ? 'var(--color-primary)' : 'rgba(var(--color-primary-rgb), 0.15)',
                borderRadius: '8px 8px 0 0',
                transition: 'height 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                position: 'relative',
                boxShadow: index === 6 ? '0 8px 25px rgba(var(--color-primary-rgb), 0.15)' : 'none'
              }}>
                {data.hours >= 0.1 && (
                  <span className="highlight-title" style={{ position: 'absolute', top: '-28px', left: '50%', transform: 'translateX(-50%)', fontSize: '11px', color: 'var(--color-primary)' }}>
                    {data.hours.toFixed(1)}
                  </span>
                )}
              </div>
              <span style={{ fontSize: '11px', color: index === 6 ? 'var(--color-primary)' : 'var(--color-text-dim)', fontWeight: 800 }}>{data.day.substring(0, 1)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Temporal History Log */}
      <section className="surface-panel reveal delay-300" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px var(--card-padding)', borderBottom: '2px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
           <List size={20} color="var(--color-primary)" />
           <h3 className="card-title" style={{ margin: 0, fontSize: 'clamp(18px, 4vw, 22px)' }}>Logs</h3>
        </div>
        <div className="flex-col" style={{ maxHeight: '420px', overflowY: 'auto', gap: 0 }}>
           {safeHistory.length > 0 ? safeHistory.map((session, idx) => (
             <div key={session.id || idx} className="flex-between reveal" style={{ padding: '16px var(--card-padding)', borderBottom: idx === safeHistory.length-1 ? 'none' : '1px solid var(--color-border)', transition: '0.3s' }}>
                <div className="flex-center" style={{ gap: '16px' }}>
                   <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-primary)', flexShrink: 0 }}></div>
                   <div style={{ minWidth: 0 }}>
                      <h4 className="card-title" style={{ margin: 0, fontSize: '14px' }}>Verified</h4>
                      <p className="text-dim" style={{ margin: '2px 0 0 0', fontSize: '11px' }}>
                        {session.timestamp ? new Date(session.timestamp).toLocaleDateString([], { day: '2-digit', month: 'short' }) : 'N/A'} • {session.timestamp ? new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                      </p>
                   </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                   <p className="highlight-title" style={{ margin: 0, fontSize: '20px', color: 'var(--color-primary)' }}>{Math.floor((Number(session.duration) || 0) / 60)}m</p>
                   <span style={{ fontSize: '12px', color: 'var(--color-success)', fontWeight: 900, fontFamily: 'var(--font-ui)' }}>+100 XP REWARD</span>
                </div>
             </div>
           )) : (
             <div className="reveal" style={{ padding: '80px', textAlign: 'center', background: 'rgba(var(--color-primary-rgb), 0.02)', borderRadius: '20px', margin: '20px' }}>
                <div style={{ fontSize: '40px', marginBottom: '16px', opacity: 0.4 }}>📊</div>
                <p className="card-title" style={{ fontSize: '18px', marginBottom: '8px' }}>No session logs available</p>
                <p className="text-dim" style={{ fontFamily: 'var(--font-primary)' }}>Your activity history will appear here once you complete your first focus session.</p>
             </div>
           )}
        </div>
      </section>

    </div>
  );
};

export default Progress;
