import React, { useState } from 'react';
import { useTimer } from '../context/TimerContext';
import Cat from '../components/Cat';
import { ArrowRight, Sparkles, Target, Zap, Heart } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Welcome = () => {
  const { showToast } = useToast();
  const { createProfile, STUDENT_AVATARS, CAT_TYPES } = useTimer();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    gender: 'male',
    avatar: '',
    catType: 'ginger',
    goal: '2 hours dedication',
    bio: 'I am a dedicated student ready to conquer my goals with StudyCat!',
    subtitle: 'Passionate Scholar'
  });

  // Set default avatar when gender changes
  const handleGenderChange = (g) => {
    const list = STUDENT_AVATARS[g];
    setFormData({ ...formData, gender: g, avatar: list[0].url });
  };

  // Initialize first avatar
  useState(() => {
    setFormData(prev => ({ ...prev, avatar: STUDENT_AVATARS.male[0].url }));
  }, []);

  const handleCreate = () => {
    if (!formData.name) {
      showToast('Please enter your identity name!', 'error');
      return;
    }
    createProfile(formData);
    showToast(`Welcome to StudyCat, ${formData.name}!`, 'success');
  };

  const renderStep1 = () => (
    <div className="flex-col" style={{ gap: '40px' }}>
      <div className="animate-float" style={{ animationDuration: '4s' }}>
         <Cat mood="neutral" size={180} />
      </div>
      <div>
        <h1 className="section-title" style={{ fontSize: '42px', marginBottom: '16px', letterSpacing: '-1px' }}>Welcome to StudyCat</h1>
        <p className="text-dim" style={{ fontSize: '20px', lineHeight: 1.7, fontFamily: 'var(--font-primary)', maxWidth: '440px', margin: '0 auto' }}>
          Transform your focus into a gamified journey with your new intelligent study companion.
        </p>
      </div>
      <button className="btn btn-primary" style={{ padding: '20px 48px', fontSize: '18px', borderRadius: '40px' }} onClick={() => setStep(2)}>
        Initialize Sequence <ArrowRight size={22} style={{ marginLeft: '10px' }} />
      </button>
    </div>
  );

  const renderStep2 = () => (
    <div className="flex-col animate-slide-up" style={{ gap: '28px', textAlign: 'left' }}>
      <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '18px' }}>
         <div style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', padding: '14px', borderRadius: '15px' }}>
            <Heart size={26} color="var(--color-primary)" fill="currentColor" />
         </div>
         <h2 className="card-title" style={{ margin: 0, fontSize: '26px' }}>Identity Configuration</h2>
      </div>

      <div className="flex-col">
        <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '8px', letterSpacing: '1.5px' }}>DESIGNATION (NAME)</label>
        <input 
          type="text" 
          placeholder="How shall we address you?" 
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
          autoFocus
          style={{ width: '100%' }}
        />
      </div>

      <div className="flex-col">
        <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '12px', letterSpacing: '1.5px' }}>CHOOSE YOUR AVATAR</label>
        
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          {['male', 'female'].map(g => (
            <button 
              key={g}
              onClick={() => handleGenderChange(g)}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                background: formData.gender === g ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                color: formData.gender === g ? 'white' : 'var(--color-text-dim)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {STUDENT_AVATARS[formData.gender].map((av) => (
            <button
              key={av.id}
              onClick={() => setFormData({ ...formData, avatar: av.url })}
              style={{
                padding: '4px',
                borderRadius: '14px',
                background: formData.avatar === av.url ? 'var(--color-primary)' : 'rgba(255,255,255,0.03)',
                border: `2px solid ${formData.avatar === av.url ? 'var(--color-primary)' : 'transparent'}`,
                cursor: 'pointer',
                transition: '0.2s',
                aspectRatio: '1/1',
                overflow: 'hidden'
              }}
            >
              <img src={av.url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </button>
          ))}
        </div>
      </div>

      <button className="btn btn-primary" style={{ marginTop: '12px', padding: '20px', borderRadius: '16px' }} onClick={() => setStep(3)}>
        Next: Choose Companion <ArrowRight size={18} style={{ marginLeft: '8px' }} />
      </button>
    </div>
  );

  const renderStep3 = () => (
    <div className="flex-col animate-slide-up" style={{ gap: '28px', textAlign: 'left' }}>
      <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '18px' }}>
         <div style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', padding: '14px', borderRadius: '15px' }}>
            <Zap size={26} color="var(--color-primary)" fill="currentColor" />
         </div>
         <h2 className="card-title" style={{ margin: 0, fontSize: '26px' }}>Companion Selection</h2>
      </div>

      <div className="flex-col">
        <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '16px', letterSpacing: '1.5px' }}>CHOOSE YOUR STUDY BUDDY</label>
        
        <div className="flex-col" style={{ gap: '12px' }}>
          {Object.entries(CAT_TYPES).map(([key, config]) => (
            <div 
              key={key}
              onClick={() => setFormData({ ...formData, catType: key })}
              className="card-panel"
              style={{ 
                padding: '16px 24px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '20px',
                cursor: 'pointer',
                border: `2px solid ${formData.catType === key ? 'var(--color-primary)' : 'transparent'}`,
                background: formData.catType === key ? 'rgba(var(--color-primary-rgb), 0.1)' : 'var(--color-surface)',
                transition: '0.2s'
              }}
            >
              <Cat type={key} size={60} mood="happy" />
              <div style={{ flex: 1 }}>
                <h4 className="card-title" style={{ margin: 0, fontSize: '18px' }}>{config.name} Tutor</h4>
                <p className="text-dim" style={{ margin: '2px 0 0 0', fontSize: '12px' }}>Intelligent & Ready to focus</p>
              </div>
              {formData.catType === key && <Heart size={18} color="var(--color-primary)" fill="currentColor" />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-col">
          <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '8px', letterSpacing: '1.5px' }}>DAILY FOCUS TARGET</label>
          <select value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value})} style={{ width: '100%' }}>
            <option>1 hour dedication</option>
            <option>2 hours standard</option>
            <option>4 hours advanced</option>
            <option>6 hours research level</option>
          </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px', marginTop: '12px' }}>
        <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
        <button className="btn btn-primary" style={{ padding: '20px' }} onClick={handleCreate}>
          Adopt {CAT_TYPES[formData.catType].name} Unit 🐾
        </button>
      </div>
    </div>
  );

  return (
    <div className="animate-slide-up" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '85vh',
      padding: '24px'
    }}>
      
      <div className="surface-panel" style={{ 
        width: '100%', 
        maxWidth: '580px', 
        padding: '60px', 
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-large)'
      }}>
        <div style={{ position: 'absolute', top: -30, left: -30, opacity: 0.1, transform: 'rotate(-15deg)' }}>
           <Sparkles size={120} color="var(--color-primary)" />
        </div>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>

    </div>
  );
};

export default Welcome;
