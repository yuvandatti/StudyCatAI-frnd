import React, { useState, useEffect } from 'react';
import { useTimer } from '../context/TimerContext';
import { 
  Brain, Zap, Plus, Sparkles, BookOpen, 
  RotateCcw, ChevronRight, Award, Trash2,
  Calendar, Clock, CheckCircle, BarChart2
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import RevisionSession from '../components/RevisionSession';

const Flashcards = () => {
  const { 
    flashcards, generateFlashcards, updateFlashcardSRS, 
    gainXp, user, catMood, setCatMood 
  } = useTimer();
  const { showToast } = useToast();
  const [view, setView] = useState('home'); // home, revise, generate, library
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Derive Stats
  const now = new Date();
  const pendingReviews = flashcards.filter(card => new Date(card.nextReviewDate) <= now);
  const accuracy = flashcards.length > 0 
    ? Math.round((flashcards.filter(c => c.difficulty === 'easy').length / flashcards.length) * 100) 
    : 100;

  const handleGenerate = async () => {
    if (!topic.trim()) return showToast("Enter a topic first! 🐾", "warning");
    
    setIsGenerating(true);
    setCatMood('motivated');
    
    try {
      // Logic from context
      await generateFlashcards(topic, "");
      showToast(`AI spawned 5 new cards for ${topic}! ✨`, "success");
      setTopic('');
      setView('home');
      setCatMood('happy');
    } catch (err) {
      showToast("AI misfire. Try again? 😿", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="animate-slide-up" style={{ minHeight: '80vh' }}>
      
      {/* Dynamic Header */}
      <div className="flex-between" style={{ marginBottom: 'clamp(20px, 5vw, 32px)', gap: '12px' }}>
        <div>
          <h1 className="section-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Brain color="var(--color-primary)" size={window.innerWidth < 768 ? 24 : 32} /> {window.innerWidth < 768 ? 'Cards' : 'Smart Flashcards'}
          </h1>
          <p className="text-dim desktop-only">Level up your memory with StudyCat AI 😼</p>
          <p className="text-dim mobile-only" style={{ fontSize: '11px' }}>Boost your memory 😼</p>
        </div>
        
        {view !== 'home' && (
          <button className="btn btn-secondary" style={{ width: 'auto', padding: '8px 16px', fontSize: '13px' }} onClick={() => setView('home')}>
            Back Hub
          </button>
        )}
      </div>

      {view === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--section-gap)' }}>
          
          {/* Main Revision Hero */}
          <section className="surface-panel reveal" style={{ 
            background: 'linear-gradient(135deg, var(--color-surface) 0%, rgba(var(--color-primary-rgb), 0.08) 100%)',
            textAlign: 'center',
            padding: 'clamp(24px, 8vw, 48px)',
            borderRadius: '32px'
          }}>
            <div className="flex-center" style={{ flexDirection: 'column', gap: 'clamp(12px, 3vw, 20px)' }}>
              <div style={{ 
                width: 'clamp(60px, 15vw, 80px)', height: 'clamp(60px, 15vw, 80px)', borderRadius: '50%', background: 'rgba(var(--color-primary-rgb), 0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)'
              }}>
                <Zap size={window.innerWidth < 768 ? 32 : 40} fill="currentColor" />
              </div>
              <div>
                <h2 className="card-title" style={{ fontSize: 'clamp(20px, 6vw, 28px)', marginBottom: '4px' }}>
                  {pendingReviews.length} Cards Due Today
                </h2>
                <p className="text-dim" style={{ fontSize: 'clamp(12px, 3vw, 15px)' }}>Your memory queue is primed.</p>
              </div>
              
              <button 
                className="btn btn-primary" 
                style={{ padding: 'clamp(14px, 4vw, 16px) clamp(30px, 8vw, 40px)', fontSize: 'clamp(15px, 4vw, 18px)', width: 'auto' }}
                disabled={pendingReviews.length === 0}
                onClick={() => setView('revise')}
              >
                Start Revision
              </button>
            </div>
          </section>

          {/* Stats Grid */}
          <div className="responsive-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            <div className="card-panel" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
               <div style={{ padding: '10px', background: 'rgba(var(--color-success-rgb), 0.1)', color: 'var(--color-success)', borderRadius: '12px' }}>
                 <BarChart2 size={20} />
               </div>
               <div style={{ minWidth: 0 }}>
                 <p className="text-dim" style={{ fontSize: '10px', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>ACCURACY</p>
                 <h4 className="card-title" style={{ margin: 0, fontSize: '15px' }}>{accuracy}% Mastered</h4>
               </div>
            </div>
            
            <div className="card-panel" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
               <div style={{ padding: '10px', background: 'rgba(var(--color-primary-rgb), 0.1)', color: 'var(--color-primary)', borderRadius: '12px' }}>
                 <BookOpen size={20} />
               </div>
               <div style={{ minWidth: 0 }}>
                 <p className="text-dim" style={{ fontSize: '10px', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>LIBRARY</p>
                 <h4 className="card-title" style={{ margin: 0, fontSize: '15px' }}>{flashcards.length} Cards</h4>
               </div>
            </div>

            <div className="card-panel" onClick={() => setView('generate')} style={{ cursor: 'pointer', border: '1.5px dashed var(--color-border)', background: 'transparent' }}>
               <div className="flex-center" style={{ height: '100%', gap: '10px' }}>
                  <Plus size={18} />
                  <span className="highlight-title" style={{ fontSize: '14px' }}>New AI Topic</span>
               </div>
            </div>
          </div>
        </div>
      )}

      {view === 'generate' && (
        <section className="surface-panel animate-slide-up" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(var(--color-primary-rgb), 0.1)', borderRadius: '50%', marginBottom: '20px' }}>
              <Sparkles color="var(--color-primary)" size={32} />
            </div>
            <h2 className="card-title" style={{ fontSize: '24px' }}>AI Architect</h2>
            <p className="text-dim">Feed StudyCat a topic, and it will spawn tactical flashcards instantly.</p>
          </div>

          <div className="flex-col" style={{ gap: '24px' }}>
            <div className="flex-col">
              <label style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-primary)', letterSpacing: '0.5px' }}>STUDY TOPIC</label>
              <input 
                type="text" 
                placeholder="e.g. OS Deadlock, Photosynthesis, React Hooks..." 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                style={{ width: '100%', fontSize: '18px', padding: '18px' }}
              />
            </div>

            <button 
              className="btn btn-primary" 
              onClick={handleGenerate}
              disabled={isGenerating}
              style={{ width: '100%', padding: '18px' }}
            >
              {isGenerating ? <div className="spinner" /> : "Deploy Flashcards"}
            </button>
            <p className="text-dim" style={{ textAlign: 'center', fontSize: '12px' }}>
              StudyCat AI will generate 5–10 cards based on latest pedagogical standards. 🐾
            </p>
          </div>
        </section>
      )}

      {view === 'revise' && (
        <RevisionSession 
          cards={pendingReviews} 
          onComplete={() => setView('home')} 
        />
      )}

    </div>
  );
};

export default Flashcards;
