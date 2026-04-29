import React, { useEffect } from 'react';
import { useTimer } from '../context/TimerContext';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, Moon, Sun, Shield, HelpCircle, 
  Trash2, ChevronLeft, Save, Sparkles, LogOut,
  Brain, RefreshCcw
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Settings = () => {
  const { showToast } = useToast();
  const { theme, setTheme, logout, deleteProfile, activeProfileId, user, updateProfileData, activeProfile, updateActiveSecrets } = useTimer();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Session disconnected.', 'info');
    navigate('/');
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete your profile? This cannot be undone.')) {
      deleteProfile(activeProfileId);
      navigate('/');
    }
  };

  return (
    <div className="animate-slide-up" style={{ gap: '40px', maxWidth: '850px', margin: '0 auto', paddingBottom: '60px', display: 'flex', flexDirection: 'column' }}>
      
      {/* Settings Navigation Header */}
      <div className="flex-between">
        <div className="flex-center" style={{ gap: '18px' }}>
           <div style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', padding: '14px', borderRadius: '18px', color: 'var(--color-primary)' }}>
              <Sparkles size={26} />
           </div>
           <div>
              <h1 className="section-title" style={{ margin: 0, fontSize: '32px', letterSpacing: '-0.5px' }}>App Configuration</h1>
              <p className="text-dim" style={{ margin: '4px 0 0 0', fontSize: '14px', fontFamily: 'var(--font-primary)' }}>Personalize your study environment.</p>
           </div>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/profile')} style={{ borderRadius: '30px', padding: '10px 24px' }}>
           <ChevronLeft size={18} style={{ marginRight: '6px' }} /> Return to Journey
        </button>
      </div>

      {/* Primary Configuration Panel - surface panel layout */}
      <section className="surface-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '32px 40px', borderBottom: '2px solid var(--color-border)', background: 'rgba(128,128,128,0.02)' }}>
          <h3 className="card-title" style={{ margin: 0, fontSize: '20px' }}>Interface Preferences</h3>
        </div>
        
        <div className="flex-col" style={{ gap: 0 }}>
          {/* Theme Logic - glassmorphism inspired toggle */}
          <div className="flex-between" style={{ padding: '28px 40px', borderBottom: '1px solid var(--color-border)' }}>
            <div className="flex-center" style={{ gap: '20px' }}>
              <div style={{ background: 'var(--color-card)', padding: '12px', borderRadius: '15px', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-small)' }}>
                 {theme === 'dark' ? <Moon size={22} color="var(--color-primary)" /> : <Sun size={22} color="var(--color-primary)" />}
              </div>
              <div>
                <p className="card-title" style={{ margin: 0, fontSize: '16px' }}>Chromatic Theme</p>
                <p className="text-dim" style={{ margin: 0, fontSize: '13px', fontFamily: 'var(--font-primary)' }}>Switch between the soft light and rich dark visual modes.</p>
              </div>
            </div>
            <button 
              className="btn" 
              onClick={() => {
                const newTheme = theme === 'dark' ? 'light' : 'dark';
                setTheme(newTheme);
                showToast(`${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} mode activated!`, 'info');
              }}
              style={{ 
                padding: '10px 24px', 
                borderRadius: '30px', 
                fontWeight: 800, 
                fontSize: '13px',
                background: theme === 'dark' ? 'var(--color-primary)' : 'var(--color-surface)',
                color: theme === 'dark' ? 'white' : 'var(--color-text)',
                border: theme === 'dark' ? 'none' : '1.5px solid var(--color-border)',
                fontFamily: 'var(--font-ui)'
              }}
            >
              {theme === 'dark' ? 'ACTIVATE LIGHT' : 'ACTIVATE DARK'}
            </button>
          </div>

          {/* Temporal Alerts placeholder */}
          <div className="flex-between" style={{ padding: '28px 40px', borderBottom: '1px solid var(--color-border)' }}>
            <div className="flex-center" style={{ gap: '20px' }}>
              <div style={{ background: 'var(--color-card)', padding: '12px', borderRadius: '15px', border: '1px solid var(--color-border)' }}>
                 <Bell size={22} />
              </div>
              <div>
                <p className="card-title" style={{ margin: 0, fontSize: '16px' }}>Temporal Alerts</p>
                <p className="text-dim" style={{ margin: 0, fontSize: '13px', fontFamily: 'var(--font-primary)' }}>Visual task-completion signals and session reminders.</p>
              </div>
            </div>
            <div style={{ 
              width: '52px', height: '28px', 
              background: 'var(--color-primary)', 
              borderRadius: '20px', position: 'relative',
              cursor: 'pointer'
            }}>
               <div style={{ 
                 width: '22px', height: '22px', 
                 background: 'white', borderRadius: '50%', 
                 position: 'absolute', top: '3px', right: '3px',
                 boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
               }}></div>
            </div>
          </div>

          {/* Encrypted Data summary */}
          <div className="flex-between" style={{ padding: '28px 40px' }}>
            <div className="flex-center" style={{ gap: '20px' }}>
              <div style={{ background: 'var(--color-card)', padding: '12px', borderRadius: '15px', border: '1px solid var(--color-border)' }}>
                 <Shield size={22} />
              </div>
              <div>
                <p className="card-title" style={{ margin: 0, fontSize: '16px' }}>Terminal Privacy</p>
                <p className="text-dim" style={{ margin: 0, fontSize: '13px', fontFamily: 'var(--font-primary)' }}>Your study data is encrypted and localized to this browser cluster.</p>
              </div>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-success)', background: 'rgba(16,185,129,0.1)', padding: '6px 14px', borderRadius: '20px' }}>
              VERIFIED
            </span>
          </div>
        </div>
      </section>

      {/* Neural Engine Configuration - API Keys */}
      <section className="surface-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '32px 40px', borderBottom: '2px solid var(--color-border)', background: 'rgba(139, 92, 246, 0.05)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Brain size={22} color="#8B5CF6" />
          <h3 className="card-title" style={{ margin: 0, fontSize: '20px' }}>Neural Engine Configuration</h3>
        </div>
        
        <div className="flex-col" style={{ padding: '32px 40px', gap: '32px' }}>
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', width: '100%' }}>
              <div className="flex-col" style={{ gap: '10px' }}>
                 <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', letterSpacing: '1px' }}>OPENAI API KEY</label>
                 <div style={{ position: 'relative' }}>
                    <Shield size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                    <input 
                      type="password" 
                      placeholder="sk-..." 
                      value={user?.secrets?.openAiKey || ''}
                      onChange={e => updateActiveSecrets({ openAiKey: e.target.value })}
                      style={{ paddingLeft: '45px', width: '100%' }}
                    />
                 </div>
              </div>
              <div className="flex-col" style={{ gap: '10px' }}>
                 <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', letterSpacing: '1px' }}>GEMINI API KEY</label>
                 <div style={{ position: 'relative' }}>
                    <Shield size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                    <input 
                      type="password" 
                      placeholder="AIza..." 
                      value={user?.secrets?.geminiKey || ''}
                      onChange={e => updateActiveSecrets({ geminiKey: e.target.value })}
                      style={{ paddingLeft: '45px', width: '100%' }}
                    />
                 </div>
              </div>
              <div className="flex-col" style={{ gap: '10px' }}>
                 <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', letterSpacing: '1px' }}>GROQ API KEY</label>
                 <div style={{ position: 'relative' }}>
                    <Shield size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                    <input 
                      type="password" 
                      placeholder="gsk_..." 
                      value={user?.secrets?.groqKey || ''}
                      onChange={e => updateActiveSecrets({ groqKey: e.target.value })}
                      style={{ paddingLeft: '45px', width: '100%' }}
                    />
                 </div>
              </div>
           </div>

           <div className="flex-between" style={{ background: 'rgba(128,128,128,0.03)', padding: '20px 24px', borderRadius: '16px', border: '1px solid var(--color-border)' }}>
              <div className="flex-center" style={{ gap: '16px' }}>
                 <RefreshCcw size={18} color="var(--color-primary)" />
                 <div>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: 700 }}>Active Intelligence Model</p>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-dim)' }}>Select the primary brain for the AI Tutor.</p>
                 </div>
              </div>
              <select 
                value={user?.secrets?.model || 'gemini-1.5-flash'} 
                onChange={e => updateActiveSecrets({ model: e.target.value })}
                style={{ width: 'auto', minWidth: '180px', borderRadius: '12px' }}
              >
                 <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Groq)</option>
                 <option value="llama-3.1-70b-versatile">Llama 3.1 70B (Groq)</option>
                 <option value="mixtral-8x7b-32768">Mixtral 8x7B (Groq)</option>
                 <option value="gemini-3-flash-preview">Gemini 3 Flash (Preview)</option>
                 <option value="gemini-1.5-pro-latest">Gemini 1.5 Pro</option>
                 <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                 <option value="gpt-4o">GPT-4o (OpenAI)</option>
                 <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              </select>
           </div>
        </div>
      </section>

      {/* Critical Actions - Danger Zone with Layering */}
      <section className="surface-panel" style={{ 
        padding: '40px', 
        border: '1.5px solid rgba(239, 68, 68, 0.2)', 
        background: 'linear-gradient(135deg, var(--color-surface) 0%, rgba(239, 68, 68, 0.03) 100%)' 
      }}>
        <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '14px', marginBottom: '16px' }}>
           <Trash2 size={24} color="var(--color-error)" />
           <h3 className="card-title" style={{ color: 'var(--color-error)', margin: 0, fontSize: '20px' }}>Critical Zone</h3>
        </div>
        <p className="text-dim" style={{ fontSize: '14px', marginBottom: '32px', maxWidth: '600px', fontFamily: 'var(--font-primary)', lineHeight: 1.7 }}>
          De-initializing your profile will permanently erase all temporal study history, level milestones, and timetable configurations. This action cannot be reversed within the current sector.
        </p>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-error)', border: '1.5px solid var(--color-error)' }} onClick={handleDelete}>
            WIPE PROFILE PERMANENTLY
          </button>
          <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={handleLogout}>
            <LogOut size={18} style={{ marginRight: '8px' }} /> DISCONNECT SESSION
          </button>
        </div>
      </section>

      {/* Support Metadata */}
      <div className="flex-center" style={{ marginTop: '20px', opacity: 0.5 }}>
         <HelpCircle size={14} />
         <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-ui)', letterSpacing: '0.5px' }}>STUDYCAT CORE v2.5.0-LEGACY</span>
      </div>

    </div>
  );
};

export default Settings;
