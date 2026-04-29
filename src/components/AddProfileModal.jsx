import React, { useState } from 'react';
import { X, Save, User, UserPlus, Trash2 } from 'lucide-react';
import { useTimer } from '../context/TimerContext';
import Cat from './Cat';

const AddProfileModal = ({ isOpen, onClose }) => {
  const { createProfile, STUDENT_AVATARS, CAT_TYPES } = useTimer();
  const [formData, setFormData] = useState({
    name: '',
    subtitle: '',
    goal: '2 hours',
    gender: 'male',
    avatar: STUDENT_AVATARS.male[0].url,
    catType: 'ginger'
  });

  if (!isOpen) return null;

  const handleGenderChange = (g) => {
    const list = STUDENT_AVATARS[g];
    setFormData({ ...formData, gender: g, avatar: list[0].url });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    if (!formData.name.trim()) return alert('Please enter a name');
    createProfile(formData);
    onClose();
    setFormData({ 
      name: '', subtitle: '', goal: '2 hours', 
      gender: 'male', avatar: STUDENT_AVATARS.male[0].url, catType: 'ginger' 
    });
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '24px'
    }} onClick={onClose}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '520px',
        padding: '40px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        position: 'relative',
        maxHeight: '90vh',
        overflowY: 'auto'
      }} onClick={e => e.stopPropagation()}>
        
        <div className="flex-between">
          <h2 className="section-title" style={{ margin: 0, fontSize: '28px' }}>Create New Identity</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-dim)' }}>
            <X size={28} />
          </button>
        </div>

        {/* Avatar Picker */}
        <div className="flex-col">
          <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '12px', letterSpacing: '1.5px' }}>IDENTITY TYPE & AVATAR</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {['male', 'female'].map(g => (
              <button 
                key={g}
                onClick={() => handleGenderChange(g)}
                style={{
                  padding: '6px 16px', borderRadius: '8px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase',
                  background: formData.gender === g ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                  color: formData.gender === g ? 'white' : 'var(--color-text-dim)',
                  border: 'none', cursor: 'pointer'
                }}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {STUDENT_AVATARS[formData.gender].map((av) => (
              <button
                key={av.id}
                onClick={() => setFormData({ ...formData, avatar: av.url })}
                style={{
                  padding: '4px', borderRadius: '12px',
                  background: formData.avatar === av.url ? 'var(--color-primary)' : 'rgba(255,255,255,0.03)',
                  border: `2px solid ${formData.avatar === av.url ? 'var(--color-primary)' : 'transparent'}`,
                  cursor: 'pointer', transition: '0.2s', aspectRatio: '1/1', overflow: 'hidden'
                }}
              >
                <img src={av.url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Companion Picker */}
        <div className="flex-col">
          <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '12px', letterSpacing: '1.5px' }}>INITIAL COMPANION</label>
          <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {Object.entries(CAT_TYPES).slice(0, 3).map(([key, config]) => (
              <button
                key={key}
                onClick={() => setFormData({ ...formData, catType: key })}
                style={{
                  padding: '12px', borderRadius: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  background: formData.catType === key ? 'rgba(var(--color-primary-rgb), 0.1)' : 'rgba(255,255,255,0.02)',
                  border: `2px solid ${formData.catType === key ? 'var(--color-primary)' : 'transparent'}`,
                  cursor: 'pointer', transition: '0.2s'
                }}
              >
                <Cat type={key} size={30} mood="happy" />
                <span style={{ fontSize: '10px', fontWeight: 700, color: formData.catType === key ? 'var(--color-primary)' : 'var(--color-text-dim)' }}>{config.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="flex-col">
            <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '4px' }}>DISPLAY NAME</label>
            <input 
              name="name" 
              value={formData.name} 
              onChange={handleChange}
              placeholder="e.g. Yuvan" 
              style={{ width: '100%' }}
            />
          </div>

          <div className="flex-col">
            <label style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-text-dim)', marginBottom: '4px' }}>DAILY FOCUS TARGET</label>
            <select 
              name="goal" v
              alue={formData.goal} 
              onChange={handleChange}
              style={{ width: '100%' }}
            >
              <option value="1 hour devotion">1 hour</option>
              <option value="2 hours standard">2 hours</option>
              <option value="4 hours advanced">4 hours</option>
              <option value="6 hours research">6 hours</option>
            </select>
          </div>
        </div>

        <button className="btn btn-primary" style={{ padding: '20px', fontSize: '18px', borderRadius: '16px' }} onClick={handleSave}>
          <UserPlus size={20} /> Deploy Identity
        </button>
      </div>
    </div>
  );
};

export default AddProfileModal;
