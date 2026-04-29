import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { useTimer } from '../context/TimerContext';
import { useToast } from '../context/ToastContext';
import Cat from './Cat';

const EditProfileModal = ({ isOpen, onClose }) => {
  const { showToast } = useToast();
  const { activeProfile, updateProfileData, activeProfileId, STUDENT_AVATARS, CAT_TYPES } = useTimer();
  
  // Use state with effect handle or safe fallback to prevent crash on null activeProfile
  const [formData, setFormData] = useState(activeProfile || {
    name: '', gender: 'boy', avatar: '', catType: 'ginger', goal: '2 hours', bio: '', subtitle: ''
  });

  // Keep state sync with activeProfile when it loads
  React.useEffect(() => {
    if (activeProfile && isOpen) {
      setFormData({ ...activeProfile });
    }
  }, [activeProfile, isOpen]);

  if (!isOpen || !activeProfile) return null;

  const handleAvatarClick = (url) => setFormData(prev => ({ ...prev, avatar: url }));
  const handleGenderChange = (g) => {
    const list = STUDENT_AVATARS[g === 'female' ? 'female' : 'male'];
    setFormData(prev => ({ ...prev, gender: g === 'female' ? 'girl' : 'boy', avatar: list[0].url }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    updateProfileData(activeProfileId, formData);
    showToast('Identity updated successfully!', 'success');
    onClose();
  };

  return (
    <div className="animate-fade" style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '24px'
    }} onClick={onClose}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '40px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        position: 'relative',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: 'var(--shadow-large)',
        border: '1px solid var(--glass-border)'
      }} onClick={e => e.stopPropagation()}>
        
        <div className="flex-between">
          <h2 className="section-title" style={{ margin: 0, fontSize: '24px' }}>Edit Identity</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-dim)' }}>
            <X size={24} />
          </button>
        </div>

        <div className="flex-col" style={{ gap: '20px' }}>
          <div className="flex-center" style={{ flexDirection: 'column', gap: '24px' }}>
            <div style={{ position: 'relative', width: '120px', height: '120px' }}>
              <div style={{ 
                position: 'absolute', inset: -8, 
                background: 'linear-gradient(45deg, var(--color-primary), var(--color-accent))', 
                borderRadius: '50%', opacity: 0.3, filter: 'blur(10px)' 
              }}></div>
              <img src={formData.avatar} alt="Avatar" style={{ position: 'relative', width: '100%', height: '100%', borderRadius: '50%', border: '4px solid var(--color-surface)', backgroundColor: 'var(--color-card)', zIndex: 2 }} />
            </div>
            
            <div style={{ display: 'flex', gap: '8px', width: '100%', justifyContent: 'center' }}>
              {['male', 'female'].map(g => (
                <button 
                  key={g}
                  onClick={() => handleGenderChange(g)}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    background: (formData.gender === 'girl' ? 'female' : 'male') === g ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                    color: (formData.gender === 'girl' ? 'female' : 'male') === g ? 'white' : 'var(--color-text-dim)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {g} set
                </button>
              ))}
            </div>

            <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', width: '100%' }}>
              {STUDENT_AVATARS[formData.gender === 'girl' ? 'female' : 'male'].map((av) => (
                <button
                  key={av.id}
                  onClick={() => handleAvatarClick(av.url)}
                  style={{
                    padding: '4px',
                    borderRadius: '12px',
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

          <div className="flex-col">
            <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '12px', letterSpacing: '1.5px' }}>STUDY COMPANION</label>
            <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {Object.entries(CAT_TYPES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setFormData({ ...formData, catType: key })}
                  style={{
                    padding: '12px',
                    borderRadius: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    background: formData.catType === key ? 'rgba(var(--color-primary-rgb), 0.1)' : 'rgba(255,255,255,0.02)',
                    border: `2px solid ${formData.catType === key ? 'var(--color-primary)' : 'transparent'}`,
                    cursor: 'pointer',
                    transition: '0.2s'
                  }}
                >
                  <Cat type={key} size={40} mood="happy" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: formData.catType === key ? 'var(--color-primary)' : 'var(--color-text-dim)' }}>
                    {config.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="flex-col">
            <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-dim)', opacity: 0.7 }}>DISPLAY NAME</label>
            <input 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              placeholder="How should we call you?"
              style={{ width: '100%' }}
              autoFocus
            />
          </div>

          <div className="flex-col">
            <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-dim)', opacity: 0.7 }}>SUBTITLE DESIGNATION</label>
            <input 
              name="subtitle" 
              value={formData.subtitle} 
              onChange={handleChange} 
              placeholder="e.g. Master Scholar"
              style={{ width: '100%' }}
            />
          </div>

          <div className="flex-col">
            <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-dim)', opacity: 0.7 }}>PROFESSIONAL BIO</label>
            <textarea 
              name="bio" 
              value={formData.bio} 
              onChange={handleChange} 
              placeholder="Briefly describe your focus style..."
              rows={3}
              style={{ width: '100%' }}
            />
          </div>

          <div className="flex-col">
            <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-dim)', opacity: 0.7 }}>PRIMARY STUDY OBJECTIVE</label>
            <select 
              name="goal" 
              value={formData.goal} 
              onChange={handleChange}
              style={{ width: '100%' }}
            >
              <option value="1 hour">1 hour devotion</option>
              <option value="2 hours">2 hours standard</option>
              <option value="3 hours">3 hours focused</option>
              <option value="4 hours">4 hours intense</option>
              <option value="5+ hours">Elite 5+ hours</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Discard</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave}>
            <Save size={18} /> Update Profile
          </button>
        </div>

      </div>
    </div>
  );
};

export default EditProfileModal;
