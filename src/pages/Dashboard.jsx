import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimer } from '../context/TimerContext';
import Cat from '../components/Cat';
import { 
  Play, Plus, Calendar, BarChart2, Flame, Award, Zap, 
  Clock, CheckSquare, Target, Activity, ChevronRight, Brain, CheckCircle
} from 'lucide-react';

import { useToast } from '../context/ToastContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { 
    catMood, streak, xp, level, nextLevelXp, user,
    activeTimetable, activeMode, completionStats, flashcards,
    plannerTasks, TASK_CATEGORIES, isTaskOverdue, updatePlannerTask
  } = useTimer();

  const urgentTasks = useMemo(() => {
    return (plannerTasks || [])
      .filter(t => !t.completed)
      .sort((a, b) => {
        const aOverdue = isTaskOverdue(a);
        const bOverdue = isTaskOverdue(b);
        if (aOverdue && !bOverdue) return -1;
        if (!aOverdue && bOverdue) return 1;
        if (a.priority === 'High' && b.priority !== 'High') return -1;
        if (a.priority !== 'High' && b.priority === 'High') return 1;
        return new Date(a.deadline || a.dueDate) - new Date(b.deadline || b.dueDate);
      })
      .slice(0, 3);
  }, [plannerTasks]);

  const now = new Date();
  const pendingReviewsCount = flashcards.filter(c => new Date(c.nextReviewDate) <= now).length;

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    showToast(`Welcome back, ${user?.name || 'Scholar'}! Ready to focus?`, 'info');
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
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

  const currentSlot = activeTimetable?.find(slot => {
    const nowStr = `${currentTime.getHours().toString().padStart(2, '0')}:${currentTime.getMinutes().toString().padStart(2, '0')}`;
    return nowStr >= slot.start && nowStr <= slot.end;
  });

  return (
    <div className="animate-slide-up" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: 'var(--section-gap)', 
      maxWidth: '1200px', 
      margin: '0 auto', 
      paddingBottom: '40px' 
    }}>
      
      {/* Welcome Hero Section */}
      <section className="surface-panel reveal" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        background: 'linear-gradient(135deg, var(--color-surface) 0%, rgba(var(--color-primary-rgb), 0.04) 100%)',
        flexWrap: 'wrap',
        gap: '40px',
        textAlign: window.innerWidth < 768 ? 'center' : 'left'
      }}>
        <div style={{ flex: '1 1 300px' }}>
          <h1 className="section-title" style={{ fontSize: 'var(--title-size)', marginBottom: '12px', letterSpacing: '-1.5px', lineHeight: 1.1 }}>
            Hello, {user?.name || 'Scholar'} 👋
          </h1>
          <p className="text-dim" style={{ fontSize: 'var(--subtitle-size)', marginBottom: '32px', fontFamily: 'var(--font-primary)' }}>
            {user?.subtitle || 'Ready to learn!'}
          </p>
          
          <div className="flex-col" style={{ maxWidth: '420px', gap: '14px', margin: window.innerWidth < 768 ? '0 auto' : '0' }}>
            <div className="flex-between" style={{ alignItems: 'flex-end' }}>
              <span className="card-title" style={{ fontSize: '12px', marginBottom: 0, letterSpacing: '0.5px', textTransform: 'uppercase', opacity: 0.8 }}>Level {level || 1} Scholar</span>
              <span className="highlight-title" style={{ fontSize: '13px', color: 'var(--color-primary)' }}>{xp || 0} / {nextLevelXp || 100} XP</span>
            </div>
            <div className="progress-container" style={{ height: '10px' }}>
              <div className="progress-fill" style={{ width: `${((xp || 0) / (nextLevelXp || 100)) * 100}%` }}></div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', margin: '0 auto', flex: '1 1 200px' }}>
           <div className="animate-float">
              <Cat type={user?.catType || 'ginger'} mood={catMood || 'neutral'} size={window.innerWidth < 768 ? 140 : 180} />
           </div>
           <div style={{ 
             padding: '8px 20px', 
             borderRadius: '40px',
             background: 'rgba(var(--color-primary-rgb), 0.1)', 
             color: 'var(--color-primary)', 
             border: '1.5px solid rgba(var(--color-primary-rgb), 0.2)',
             fontWeight: 800,
             fontSize: '12px',
             fontFamily: 'var(--font-ui)',
             boxShadow: '0 4px 15px rgba(var(--color-primary-rgb), 0.1)',
             textAlign: 'center'
           }}>
             {currentSlot ? `Currently: ${currentSlot.activity}` : 'Ready to focus?'}
           </div>
        </div>
      </section>

        {/* Tactical Focus & Companion */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px', marginBottom: '40px' }}>
          
          {/* Urgent Tasks Card */}
          <section className="surface-panel reveal" style={{ padding: '32px' }}>
             <div className="flex-between" style={{ marginBottom: '24px' }}>
                <h2 className="card-title" style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                   <CheckSquare size={20} color="var(--color-primary)" /> Tactical Focus
                </h2>
                <button 
                  onClick={() => navigate('/tasks')}
                  style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-ui)' }}
                >
                   View Agenda <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
                </button>
             </div>

             <div className="flex-col" style={{ gap: '12px' }}>
                {urgentTasks?.length > 0 ? urgentTasks.map(task => {
                  const catData = TASK_CATEGORIES[task?.type || 'revision'] || TASK_CATEGORIES['revision'];
                  const overdue = isTaskOverdue(task);
                  return (
                    <div 
                      key={task.id} 
                      className="card-panel" 
                      style={{ 
                        padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px',
                        borderLeft: `4px solid ${overdue ? 'var(--color-error)' : catData.color}`,
                        cursor: 'pointer'
                      }}
                      onClick={() => navigate('/tasks')}
                    >
                       <span style={{ fontSize: '18px' }}>{catData.icon}</span>
                       <div style={{ flex: 1 }}>
                          <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{task.title}</h4>
                          <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--color-text-dim)', fontWeight: 700 }}>{task.subject} • {catData.label}</p>
                       </div>
                       <div style={{ textAlign: 'right' }}>
                          <p style={{ margin: 0, fontSize: '10px', fontWeight: 800, color: overdue ? 'var(--color-error)' : 'var(--color-text-dim)' }}>
                             {overdue ? 'MISSED' : new Date(task.deadline || task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: task.priority === 'High' ? 'var(--color-error)' : 'var(--color-warning)', marginLeft: 'auto', marginTop: '4px' }}></div>
                       </div>
                    </div>
                  );
                }) : (
                  <div style={{ padding: '40px 20px', textAlign: 'center', border: '1px dashed var(--color-border)', borderRadius: '16px' }}>
                     <CheckCircle size={32} style={{ marginBottom: '12px', opacity: 0.3 }} />
                     <p style={{ margin: 0, fontSize: '14px', opacity: 0.6 }}>Agenda Clear. Focus mode ready.</p>
                  </div>
                )}
             </div>
          </section>

          {/* User Profile Summary */}
          <section className="surface-panel reveal delay-100" style={{ 
            padding: '32px',
            border: completionStats.day < 70 ? '2px solid #FF5252' : '1px solid var(--color-border)',
            boxShadow: completionStats.day < 70 ? '0 0 20px rgba(255, 82, 82, 0.15)' : 'none'
          }}>
           <div className="flex-between" style={{ marginBottom: '24px' }}>
              <h2 className="card-title" style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                 <Activity size={20} color={completionStats.day < 70 ? '#FF5252' : 'var(--color-primary)'} /> Productivity Pulse
              </h2>
              {completionStats.day < 70 && (
                <span style={{ fontSize: '10px', fontWeight: 900, color: '#FF5252', background: 'rgba(255, 82, 82, 0.1)', padding: '4px 10px', borderRadius: '30px', letterSpacing: '1px' }}>
                  PENALTY ACTIVE
                </span>
              )}
           </div>
           
           <div className="flex-col" style={{ gap: '24px' }}>
              {[
                { label: 'Daily Pulse', percent: completionStats.day },
                { label: 'Weekly Momentum', percent: completionStats.week },
                { label: 'Monthly Growth', percent: completionStats.month },
              ].map((stat, i) => (
                <div key={i}>
                   <div className="flex-between" style={{ marginBottom: '8px' }}>
                      <span className="card-title" style={{ fontSize: '14px', marginBottom: 0 }}>{stat.label}</span>
                      <span className="highlight-title" style={{ fontSize: '14px', color: stat.percent < 70 && i === 0 ? '#FF5252' : 'var(--color-primary)' }}>{stat.percent}%</span>
                   </div>
                   <div className="progress-container" style={{ height: '8px' }}>
                      <div className="progress-fill" style={{ 
                        width: `${stat.percent}%`,
                        background: stat.percent < 70 && i === 0 ? '#FF5252' : 'var(--color-primary)' 
                      }}></div>
                   </div>
                </div>
              ))}
           </div>
        </section>

        <section className="card-panel reveal delay-200" style={{ 
          padding: '32px', 
          background: 'var(--color-card)', 
          border: currentSlot ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
          position: 'relative',
          overflow: 'hidden'
        }}>
           {currentSlot && (
             <div className="highlight-title" style={{ position: 'absolute', top: 0, right: 0, padding: '6px 16px', background: 'var(--color-primary)', color: 'white', fontSize: '10px', borderRadius: '0 0 0 16px' }}>
               LIVE
             </div>
           )}
           <div className="flex-center" style={{ gap: '12px', justifyContent: 'flex-start', marginBottom: '20px' }}>
              <Clock size={22} color={currentSlot ? 'var(--color-primary)' : 'var(--color-text-dim)'} />
              <h2 className="card-title" style={{ margin: 0, fontSize: '20px' }}>Next Up</h2>
           </div>
           
           {currentSlot ? (
             <div className="flex-col" style={{ gap: '16px' }}>
                <h3 className="section-title" style={{ margin: 0, fontSize: '24px', fontFamily: 'var(--font-titles)' }}>{currentSlot.activity}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-dim)' }}>
                   <Activity size={18} />
                   <span className="highlight-title" style={{ fontSize: '14px' }}>{currentSlot.start} – {currentSlot.end}</span>
                </div>
                <button className="btn btn-primary" style={{ marginTop: '8px', padding: '14px' }} onClick={() => navigate('/focus')}>
                   Jump to Session
                </button>
             </div>
           ) : (
             <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <p className="text-dim" style={{ marginBottom: '24px', fontSize: '14px' }}>Your timetable is clear right now. Good time for a quick review!</p>
                <button className="btn btn-secondary" style={{ width: '100%', padding: '14px' }} onClick={() => navigate('/tasks')}>
                   Open Planner
                </button>
             </div>
           )}
        </section>

        {pendingReviewsCount > 0 && (
          <section className="card-panel reveal animate-pulse-subtle" onClick={() => navigate('/flashcards')} style={{ 
            gridColumn: '1 / -1', 
            background: 'linear-gradient(90deg, var(--color-surface) 0%, rgba(var(--color-primary-rgb), 0.1) 100%)',
            border: '2px solid var(--color-primary)',
            padding: '24px 32px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ padding: '12px', background: 'rgba(var(--color-primary-rgb), 0.15)', color: 'var(--color-primary)', borderRadius: '12px' }}>
                   <Brain size={32} />
                </div>
                <div>
                  <h3 className="card-title" style={{ margin: 0, fontSize: '20px' }}>Memory Maintenance Due</h3>
                  <p className="text-dim" style={{ margin: 0, fontSize: '13px' }}>You have {pendingReviewsCount} cards waiting for Spaced Repetition. 😼</p>
                </div>
             </div>
             <button className="btn btn-primary" style={{ padding: '12px 24px' }}>Revise Today</button>
          </section>
        )}
      </div>

      {/* Quick Access Quick Cards */}
      <section className="reveal" style={{ animationDelay: '0.2s' }}>
        <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
           {[
             { label: 'Deep Focus', sub: 'Timer Session', icon: Play, path: '/focus' },
             { label: 'Daily Goals', sub: 'Timetable', icon: Target, path: '/tasks' },
             { label: 'Analytics', sub: 'Performance', icon: BarChart2, path: '/progress' },
             { label: 'My Journey', sub: 'Achievements', icon: Award, path: '/profile' },
           ].map((action, i) => (
             <div key={i} className="card-panel reveal delay-100" onClick={() => navigate(action.path)} style={{ padding: '28px', cursor: 'pointer', display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', color: 'var(--color-primary)', padding: '14px', borderRadius: '18px' }}>
                   <action.icon size={26} />
                </div>
                <div>
                  <h4 className="card-title" style={{ margin: 0, fontSize: '16px' }}>{action.label}</h4>
                  <p className="text-dim" style={{ margin: 0, fontSize: '12px', fontWeight: 600 }}>{action.sub}</p>
                </div>
             </div>
           ))}
        </div>
      </section>

    </div>
  );
};

export default Dashboard;
