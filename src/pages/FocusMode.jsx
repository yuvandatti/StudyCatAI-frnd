import React, { useEffect, useState, useRef } from 'react';
import { useTimer } from '../context/TimerContext';
import Cat from '../components/Cat';
import { 
  Play, Pause, RotateCcw, Coffee, Zap, 
  ChevronLeft, CloudRain, Trees, Music, 
  Volume2, VolumeX, Settings, X, Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

/**
 * 🎧 Curated Tactical Soundscapes
 */
const SOUNDSCAPES = [
  { id: 'none', name: 'Silent', icon: VolumeX, url: '' },
  { id: 'rain', name: 'Rain', icon: CloudRain, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3' },
  { id: 'cafe', name: 'Cafe', icon: Coffee, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3' },
  { id: 'forest', name: 'Forest', icon: Trees, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3' },
  { id: 'lofi', name: 'Lo-Fi', icon: Music, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
];

const FocusMode = () => {
  const { showToast } = useToast();
  const {
    timeLeft, isActive, isBreak, startTimer, pauseTimer, resetTimer,
    toggleMode, formatTime, catMood, totalDuration, user,
    updateProfileData, activeProfileId, updateActivePrefs,
    selectedSubject, setSelectedSubject, sessionsCompletedToday, SUBJECT_LIST,
    streak: currentStreak
  } = useTimer();
  
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const isFirstMount = useRef(true);
  
  // Audio state
  const [selectedSound, setSelectedSound] = useState(user?.soundscapePrefs?.selected || 'none');
  const [volume, setVolume] = useState(user?.soundscapePrefs?.volume ?? 0.5);
  const [isPlaying, setIsPlaying] = useState(false);

  // Timer Configuration state
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [tempFocus, setTempFocus] = useState(Math.floor((user?.timerPrefs?.focusDuration || 1500) / 60));
  const [tempBreak, setTempBreak] = useState(Math.floor((user?.timerPrefs?.breakDuration || 300) / 60));

  const progress = ((totalDuration - timeLeft) / totalDuration) * 100;

  // Initial Hydration from Profile
  useEffect(() => {
    if (user?.soundscapePrefs) {
      setSelectedSound(user.soundscapePrefs.selected || 'none');
      setVolume(user.soundscapePrefs.volume ?? 0.5);
    }
  }, [user?.id]);

  // Sync with persistent preferences (Skip first mount to avoid default overwrite)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (activeProfileId) {
      updateProfileData(activeProfileId, {
        soundscapePrefs: { selected: selectedSound, volume }
      });
    }
  }, [selectedSound, volume]);

  // Audio Engine Management
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isPlaying && selectedSound !== 'none') {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.warn("Audio playback inhibited until user interaction:", error);
            setIsPlaying(false);
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, selectedSound, volume]);

  const toggleSound = (soundId) => {
    if (selectedSound === soundId) {
       setIsPlaying(prev => !prev);
    } else {
       setSelectedSound(soundId);
       setIsPlaying(true);
    }
  };

  const handleSaveConfig = () => {
    const focusSecs = tempFocus * 60;
    const breakSecs = tempBreak * 60;
    
    updateActivePrefs({
      focusDuration: focusSecs,
      breakDuration: breakSecs
    });
    
    setIsConfigOpen(false);
    showToast('Timer configuration updated!', 'success');
  };

  const setPreset = (f, b) => {
    setTempFocus(f);
    setTempBreak(b);
    showToast(`${f}m focus preset ready!`, 'info');
  };

  // Identitiy Shield: Prevent crash if user data is missing
  if (!user) {
    return (
      <div className="flex-center" style={{ height: '80vh', flexDirection: 'column', gap: '30px' }}>
        <div className="surface-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <p className="highlight-title" style={{ fontSize: '20px', marginBottom: '10px' }}>Identity Link Severed</p>
          <p className="text-dim">Establishing secure protocol to Dashboard...</p>
          <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => navigate('/')}>Reconnect</button>
        </div>
      </div>
    );
  }

  // Find active sound object safely
  const activeSoundObj = SOUNDSCAPES.find(s => s.id === selectedSound) || SOUNDSCAPES[0];

  return (
    <div className="animate-slide-up" style={{ 
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
      minHeight: '80vh', gap: '32px', position: 'relative', paddingBottom: '140px'
    }}>
      
      {/* Hidden Acoustic Engine */}
      <audio 
        key={selectedSound}
        ref={audioRef} 
        src={activeSoundObj.url} 
        loop 
      />

      {/* Navigation Control */}
      <div style={{ position: 'absolute', top: '20px', left: '20px', right: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
        <button 
          onClick={() => navigate('/')} 
          className="glass-panel"
          style={{ 
            padding: '12px 24px', borderRadius: '40px', 
            display: 'flex', alignItems: 'center', gap: '8px',
            fontWeight: 700, fontSize: '14px', fontFamily: 'var(--font-ui)',
            cursor: 'pointer', border: '1px solid var(--glass-border)'
          }}
        >
          <ChevronLeft size={18} /> Exit Unit
        </button>

        <button 
          onClick={() => setIsConfigOpen(!isConfigOpen)} 
          className="glass-panel"
          style={{ 
            padding: '12px', borderRadius: '50%',
            display: 'flex', alignItems: 'center',
            cursor: 'pointer', border: '1px solid var(--glass-border)',
            color: isConfigOpen ? 'var(--color-primary)' : 'inherit'
          }}
        >
          {isConfigOpen ? <X size={22} /> : <Settings size={22} />}
        </button>
      </div>
      {/* Temporal Configuration Panel - Overlay */}
      {isConfigOpen && (
        <div className="glass-panel animate-slide-up" style={{
          position: 'absolute', top: '80px', right: '20px',
          padding: '24px', borderRadius: '24px', zIndex: 20,
          width: '280px', border: '1.5px solid var(--color-primary)',
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(30px)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)'
        }}>
          <h3 className="highlight-title" style={{ fontSize: '18px', marginBottom: '20px' }}>Tuning Panel</h3>
          
          <div style={{ marginBottom: '10px' }}>
            <label className="text-dim" style={{ fontSize: '10px', display: 'block', marginBottom: '10px', fontWeight: 800, letterSpacing: '1px' }}>PRESETS</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
               <button onClick={() => setPreset(25, 5)} className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '12px', flex: 1 }}>25m</button>
               <button onClick={() => setPreset(50, 10)} className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '12px', flex: 1 }}>50m</button>
               <button onClick={() => setPreset(90, 15)} className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '12px', flex: 1 }}>90m</button>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label className="text-dim" style={{ fontSize: '11px', display: 'block', marginBottom: '8px', fontWeight: 800 }}>FOCUS PHASE (MINS)</label>
            <input 
              type="number" min="1" max="120"
              value={tempFocus}
              onChange={(e) => setTempFocus(parseInt(e.target.value) || 0)}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)',
                borderRadius: '8px', padding: '10px', color: 'white', fontWeight: 700
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label className="text-dim" style={{ fontSize: '11px', display: 'block', marginBottom: '8px', fontWeight: 800 }}>RESTORE PHASE (MINS)</label>
            <input 
              type="number" min="1" max="60"
              value={tempBreak}
              onChange={(e) => setTempBreak(parseInt(e.target.value) || 0)}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)',
                borderRadius: '8px', padding: '10px', color: 'white', fontWeight: 700
              }}
            />
          </div>

          <button 
            className="btn btn-primary" 
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onClick={handleSaveConfig}
          >
            <Check size={18} /> Apply Sync
          </button>
        </div>
      )}

      {/* Subject Selector & Streak Display */}
      {!isActive && (
        <div className="flex-col animate-fade" style={{ width: '100%', maxWidth: '600px', alignItems: 'center', gap: '24px' }}>
           <div className="flex-center" style={{ gap: '15px' }}>
              <div className="glass-panel" style={{ padding: '8px 20px', borderRadius: '40px', fontSize: '13px', fontWeight: 800, color: 'var(--color-primary)', border: '1px solid var(--color-primary)' }}>
                🔥 {currentStreak} DAY STREAK
              </div>
              <div className="glass-panel" style={{ padding: '8px 20px', borderRadius: '40px', fontSize: '13px', fontWeight: 800, color: 'var(--color-text-dim)' }}>
                ⏱️ {(user.stats?.dailyStudyTime / 60).toFixed(0)} MINS TODAY
              </div>
           </div>

           <div className="flex-center" style={{ width: '100%', overflowX: 'auto', padding: '10px 0', gap: '10px', scrollbarWidth: 'none' }}>
              {SUBJECT_LIST.map(s => (
                <button 
                  key={s}
                  onClick={() => setSelectedSubject(s)}
                  className="btn"
                  style={{ 
                    padding: '10px 20px', 
                    fontSize: '13px',
                    whiteSpace: 'nowrap',
                    background: selectedSubject === s ? 'var(--color-primary)' : 'var(--color-surface)',
                    color: selectedSubject === s ? 'white' : 'var(--color-text-dim)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '30px'
                  }}
                >
                  {s}
                </button>
              ))}
           </div>
        </div>
      )}

      {/* Main Chronometer Module */}
      <div className="surface-panel" style={{ 
        padding: '60px 80px', display: 'flex', flexDirection: 'column', alignItems: 'center', 
        gap: '40px', width: '100%', maxWidth: '580px', textAlign: 'center',
        background: 'linear-gradient(135deg, var(--color-surface) 0%, rgba(var(--color-primary-rgb), 0.02) 100%)',
        boxShadow: 'var(--shadow-large)'
      }}>
        
        <div style={{ position: 'relative', width: '300px', height: '300px' }}>
          {/* Progress Visualizer */}
          <svg width="300" height="300" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="150" cy="150" r="140" stroke="var(--color-border)" strokeWidth="8" fill="transparent" style={{ opacity: 0.1 }} />
            <circle
              cx="150" cy="150" r="140" stroke="var(--color-primary)" strokeWidth="10" fill="transparent"
              strokeDasharray={2 * Math.PI * 140} strokeDashoffset={2 * Math.PI * 140 * (1 - progress / 100)}
              strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear', filter: 'drop-shadow(0 0 10px rgba(var(--color-primary-rgb), 0.3))' }}
            />
          </svg>
          
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <div className="animate-float" style={{ marginBottom: '5px' }}>
               <Cat 
                 type={user.catType} 
                 mood={catMood} 
                 size={100} 
                 isStudying={isActive && !isBreak} 
                 isCelebrating={catMood === 'happy'}
               />
            </div>
            <h1 className="highlight-title" style={{ fontSize: '70px', margin: '0', letterSpacing: '-3px', lineHeight: 1 }}>
              {formatTime(timeLeft)}
            </h1>
            <p className="highlight-title" style={{ fontWeight: 900, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--color-primary)', marginTop: '4px', fontFamily: 'var(--font-ui)', opacity: 0.6 }}>
              {isBreak ? 'NEURAL COOLDOWN' : `${selectedSubject} PROTOCOL`}
            </p>
            
            {/* Round Tracker */}
            <div className="flex-center" style={{ gap: '6px', marginTop: '12px' }}>
               {[1, 2, 3, 4].map(r => (
                 <div 
                   key={r}
                   style={{ 
                     width: '8px', 
                     height: '8px', 
                     borderRadius: '50%', 
                     background: r <= sessionsCompletedToday ? 'var(--color-primary)' : 'var(--color-border)',
                     boxShadow: r <= sessionsCompletedToday ? '0 0 10px var(--color-primary)' : 'none',
                     transition: '0.4s'
                   }}
                 />
               ))}
            </div>
          </div>
        </div>

        {/* Chrono Controls */}
        <div className="flex-center" style={{ gap: '24px', width: '100%' }}>
          <button className="btn btn-secondary" style={{ width: '56px', height: '56px', borderRadius: '50%', padding: 0 }} onClick={() => { resetTimer(); showToast('Reset complete.', 'info'); }}>
            <RotateCcw size={22} />
          </button>
          
          <button 
            className="btn btn-primary" 
            style={{ width: '84px', height: '84px', borderRadius: '50%', padding: 0, boxShadow: '0 8px 30px rgba(var(--color-primary-rgb), 0.3)' }}
            onClick={() => {
              if (isActive) { pauseTimer(); showToast('Session paused.', 'info'); } 
              else { startTimer(); showToast(isBreak ? 'Restore initiated!' : 'Happy studying!', 'success'); }
            }}
          >
            {isActive ? <Pause size={38} fill="white" /> : <Play size={38} fill="white" style={{ marginLeft: '4px' }} />}
          </button>

          <button className="btn btn-secondary" style={{ width: '56px', height: '56px', borderRadius: '50%', padding: 0 }} onClick={() => { toggleMode(); showToast(`Mode: ${!isBreak ? 'Break' : 'Focus'}`, 'info'); }}>
            <Coffee size={22} />
          </button>
        </div>
      </div>

      {/* Motivational Unit */}
      <div className="glass-panel" style={{ padding: '20px 40px', maxWidth: '500px', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid var(--glass-border)' }}>
        <div style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', padding: '10px', borderRadius: '12px', color: 'var(--color-primary)' }}>
           <Zap size={24} fill="currentColor" />
        </div>
        <p className="text-dim" style={{ margin: 0, fontStyle: 'italic', lineHeight: 1.5, fontFamily: 'var(--font-primary)', fontSize: '14px' }}>
          {isBreak ? "Cognitive restoration is a tactical necessity." : "Elite students prioritize clarity over volume. Focus is your primary asset."}
        </p>
      </div>

      {/* Acoustic Control Array - Floating Glass Pill */}
      <div className="glass-panel animate-slide-up" style={{ 
        position: 'fixed', bottom: '40px', display: 'flex', alignItems: 'center', gap: '16px',
        padding: '12px 24px', borderRadius: '50px', border: '1.5px solid var(--glass-border)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.4)', zIndex: 1000
      }}>
        <div style={{ display: 'flex', gap: '10px', paddingRight: '16px', borderRight: '1.5px solid var(--color-border)' }}>
          {SOUNDSCAPES.map((s) => {
            const Icon = s.icon;
            const isSelected = selectedSound === s.id && isPlaying;
            return (
              <button
                key={s.id}
                onClick={() => toggleSound(s.id)}
                className="btn"
                style={{
                  width: '42px', height: '42px', borderRadius: '50%', padding: 0,
                  background: isSelected ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                  color: isSelected ? 'white' : 'var(--color-text-dim)',
                  transition: '0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  position: 'relative'
                }}
                title={s.name}
              >
                <Icon size={18} />
                {isSelected && (
                   <div style={{ position: 'absolute', bottom: -8, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: '50%', background: 'white' }}></div>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '8px' }}>
           {volume === 0 ? <VolumeX size={16} color="var(--color-text-dim)" /> : <Volume2 size={16} color="var(--color-primary)" />}
           <input 
             type="range" min="0" max="1" step="0.01" value={volume}
             onChange={(e) => setVolume(parseFloat(e.target.value))}
             style={{ 
               width: '80px', height: '4px', appearance: 'none', background: 'var(--glass-border)', 
               borderRadius: '10px', cursor: 'pointer', outline: 'none'
             }}
           />
        </div>
      </div>
    </div>
  );
};

export default FocusMode;
