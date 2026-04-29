import React, { useState, useEffect, useCallback } from 'react';
import { useTimer } from '../context/TimerContext';
import { 
  Pin, Star, Trash2, Clock, ChevronRight, 
  MoreVertical, Check, X, Maximize2
} from 'lucide-react';

const NoteCard = ({ note }) => {
  const { 
    updateQuickNote, deleteQuickNote, togglePinNote, 
    toggleImportantNote, SUBJECT_LIST, setCatMood 
  } = useTimer();
  
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [subject, setSubject] = useState(note.subject);

  // Debounce Auto-Save
  useEffect(() => {
    if (title === note.title && content === note.content && subject === note.subject) return;

    const handler = setTimeout(() => {
      updateQuickNote(note.id, { title, content, subject });
      setCatMood('happy');
    }, 800);

    return () => clearTimeout(handler);
  }, [title, content, subject]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div 
      className={`card-panel animate-fade ${note.important ? 'important-glow' : ''}`}
      style={{ 
        position: 'relative', 
        minHeight: '220px', 
        display: 'flex', 
        flexDirection: 'column',
        padding: '20px',
        background: isEditing ? 'var(--color-surface)' : 'var(--color-card)',
        borderLeft: note.pinned ? '4px solid var(--color-primary)' : '1px solid var(--color-border)'
      }}
    >
      <style>
        {`
          .important-glow {
            border-color: rgba(var(--color-warning-rgb), 0.5) !important;
            box-shadow: 0 0 15px rgba(245, 158, 11, 0.1);
          }
          .note-textarea {
            background: transparent;
            border: none;
            width: 100%;
            resize: none;
            padding: 0;
            color: var(--color-text);
            font-size: 14px;
            line-height: 1.5;
            min-height: 80px;
          }
          .note-textarea:focus {
            transform: none;
            box-shadow: none;
            border: none;
          }
        `}
      </style>

      {/* Header: Subject + Icons */}
      <div className="flex-between" style={{ marginBottom: '16px' }}>
        <select 
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="text-dim"
          style={{ 
            fontSize: '11px', 
            fontWeight: 800, 
            padding: '4px 8px', 
            borderRadius: '6px',
            background: 'rgba(255,255,255,0.05)',
            border: 'none',
            textTransform: 'uppercase'
          }}
        >
          {SUBJECT_LIST.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <div className="flex-center" style={{ gap: '10px' }}>
          <button 
            onClick={() => togglePinNote(note.id)}
            style={{ 
              background: 'none', border: 'none', cursor: 'pointer',
              color: note.pinned ? 'var(--color-primary)' : 'var(--color-text-dim)',
              transition: '0.3s'
            }}
          >
            <Pin size={16} fill={note.pinned ? 'currentColor' : 'none'} />
          </button>
          <button 
            onClick={() => toggleImportantNote(note.id)}
            style={{ 
              background: 'none', border: 'none', cursor: 'pointer',
              color: note.important ? 'var(--color-warning)' : 'var(--color-text-dim)',
              transition: '0.3s'
            }}
          >
            <Star size={16} fill={note.important ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Title Input */}
      <input 
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note Title..."
        style={{ 
          background: 'none', 
          border: 'none', 
          fontSize: '18px', 
          fontWeight: 700, 
          padding: 0, 
          marginBottom: '10px',
          width: '100%',
          boxShadow: 'none',
          transform: 'none'
        }}
      />

      {/* Content Area */}
      <textarea 
        className="note-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Type formula or concept here... 🐾"
        onFocus={() => setIsEditing(true)}
        onBlur={() => setIsEditing(false)}
      />

      {/* Footer: Date + Trash */}
      <div className="flex-between" style={{ marginTop: 'auto', paddingTop: '16px' }}>
        <div className="flex-center" style={{ gap: '6px', color: 'var(--color-text-dim)', fontSize: '11px' }}>
          <Clock size={12} />
          {formatDate(note.updatedAt)}
        </div>
        
        <button 
          onClick={() => deleteQuickNote(note.id)}
          className="text-dim"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default NoteCard;
