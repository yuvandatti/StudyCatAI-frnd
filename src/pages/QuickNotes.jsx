import React, { useState, useMemo } from 'react';
import { useTimer } from '../context/TimerContext';
import { 
  Plus, Search, Filter, StickyNote, 
  Sparkles, Pin, Star, LayoutGrid, Trash2
} from 'lucide-react';
import NoteCard from '../components/NoteCard';
import { useToast } from '../context/ToastContext';

const QuickNotes = () => {
  const { 
    quickNotes, addQuickNote, SUBJECT_LIST, setCatMood, user 
  } = useTimer();
  const { showToast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSubject, setActiveSubject] = useState('All');
  const [filterType, setFilterType] = useState('all'); // all, pinned, important

  const handleAddNote = () => {
    const defaultSubject = activeSubject === 'All' ? 'Other' : activeSubject;
    addQuickNote(defaultSubject);
    setCatMood('happy');
    showToast("Captured! 🐾 Save those ideas.", "success");
    
    if (quickNotes.length > 10) {
      showToast("You're building a smart knowledge bank! 😼", "info");
    }
  };

  const filteredNotes = useMemo(() => {
    return quickNotes.filter(note => {
      const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           note.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSubject = activeSubject === 'All' || note.subject === activeSubject;
      const matchesType = filterType === 'all' || 
                        (filterType === 'pinned' && note.pinned) || 
                        (filterType === 'important' && note.important);
      
      return matchesSearch && matchesSubject && matchesType;
    }).sort((a, b) => {
      // Pinned notes always first
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      // Then sort by updatedAt
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
  }, [quickNotes, searchTerm, activeSubject, filterType]);

  return (
    <div className="animate-slide-up" style={{ minHeight: '100vh', paddingBottom: '100px' }}>
      
      {/* Search & Tool Bar */}
      <div className="surface-panel" style={{ marginBottom: 'clamp(20px, 5vw, 32px)', padding: 'clamp(16px, 4vw, 24px)', borderRadius: '24px' }}>
        <div className="flex-between" style={{ marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search 
              style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} 
              size={18} 
            />
            <input 
              type="text"
              placeholder="Search concepts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '44px', width: '100%', fontSize: '14px', borderRadius: '16px' }}
            />
          </div>
          
          <button className="btn btn-primary" onClick={handleAddNote} style={{ width: window.innerWidth < 768 ? '100%' : 'auto', padding: '12px 24px' }}>
            <Plus size={18} />
            <span style={{ fontSize: '14px' }}>New Note</span>
          </button>
        </div>

        {/* Global Filters */}
        <div className="flex-center" style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
          <button 
            className={`btn ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterType('all')}
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            All
          </button>
          <button 
            className={`btn ${filterType === 'pinned' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterType('pinned')}
            style={{ padding: '8px 16px', fontSize: '13px', gap: '6px' }}
          >
            <Pin size={14} /> Pinned
          </button>
          <button 
            className={`btn ${filterType === 'important' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterType('important')}
            style={{ padding: '8px 16px', fontSize: '13px', gap: '6px' }}
          >
            <Star size={14} /> Important
          </button>
          
          <div style={{ width: '1px', height: '20px', background: 'var(--color-border)', margin: '0 10px' }} />
          
          {['All', ...SUBJECT_LIST].map(subj => (
            <button 
              key={subj}
              className={`btn ${activeSubject === subj ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubject(subj)}
              style={{ 
                padding: '8px 14px', 
                fontSize: '11px',
                fontWeight: 700,
                background: activeSubject === subj ? 'rgba(var(--color-primary-rgb), 0.15)' : 'var(--color-card)',
                color: activeSubject === subj ? 'var(--color-primary)' : 'var(--color-text-dim)',
                border: activeSubject === subj ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                borderRadius: '10px',
                whiteSpace: 'nowrap'
              }}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length > 0 ? (
        <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(260px, 45vw, 300px), 1fr))', gap: 'var(--spacing-base)' }}>
          {filteredNotes.map(note => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      ) : (
        <div className="flex-center" style={{ flexDirection: 'column', padding: '60px 0', opacity: 0.5, textAlign: 'center' }}>
          <StickyNote size={window.innerWidth < 768 ? 48 : 64} style={{ marginBottom: '16px', strokeWidth: 1 }} />
          <h2 className="card-title" style={{ fontSize: '18px' }}>Empty Vault</h2>
          <p className="text-dim" style={{ fontSize: '13px' }}>Capture your first formula instantly. 🐾</p>
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '20px', width: 'auto' }}
            onClick={handleAddNote}
          >
            Create Note
          </button>
        </div>
      )}

      {/* Cat Milestones / Motivation */}
      {quickNotes.length > 0 && (
         <div 
          className="glass-panel animate-fade" 
          style={{ 
            marginTop: '48px', 
            padding: '24px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '20px',
            border: '1px dashed var(--color-primary)'
          }}
        >
          <div style={{ padding: '12px', background: 'rgba(var(--color-primary-rgb), 0.1)', color: 'var(--color-primary)', borderRadius: '12px' }}>
             <Sparkles size={24} />
          </div>
          <div>
            <h4 className="card-title" style={{ margin: 0 }}>Smart Knowledge Bank</h4>
            <p className="text-dim" style={{ margin: 0, fontSize: '13px' }}>
              You have {quickNotes.length} tactical notes saved. Perfect for those last-minute revision bursts! 😼🔥
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickNotes;
