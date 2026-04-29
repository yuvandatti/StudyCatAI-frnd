import React, { useState } from 'react';
import { useTimer } from '../context/TimerContext';
import { 
  X, Check, HelpCircle, 
  RotateCw, ChevronRight, 
  Smile, Frown, Meh, Sparkles
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Cat from './Cat';

const RevisionSession = ({ cards, onComplete }) => {
  const { updateFlashcardSRS, setCatMood, user } = useTimer();
  const { showToast } = useToast();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [swipeDir, setSwipeDir] = useState(null); // 'left' or 'right'

  const currentCard = cards[currentIndex];

  if (!currentCard || currentIndex >= cards.length) {
    return (
      <div className="surface-panel animate-fade" style={{ textAlign: 'center', padding: '60px' }}>
        <Sparkles size={48} color="var(--color-primary)" style={{ marginBottom: '24px' }} />
        <h2 className="section-title">Session Complete!</h2>
        <p className="text-dim" style={{ marginBottom: '32px' }}>You've cleared your current revision queue. Your brain is 😼-approved!</p>
        <button className="btn btn-primary" onClick={onComplete}>Back to Hub</button>
      </div>
    );
  }

  const handleSRS = (difficulty) => {
    if (isAnimating) return;
    
    // Cat Reaction Logic
    if (difficulty === 'easy') {
      setCatMood('happy');
      showToast("Celebration! 🎉 Mastered.", "success");
      setSwipeDir('right');
    } else if (difficulty === 'medium') {
      setCatMood('neutral');
      showToast("Saved for tomorrow! 🤔", "info");
      setSwipeDir('right');
    } else {
      setCatMood('sad');
      showToast("Let's try again today 🐾", "warning");
      setSwipeDir('left');
    }

    setIsAnimating(true);
    
    setTimeout(() => {
      updateFlashcardSRS(currentCard.id, difficulty);
      setIsAnimating(false);
      setIsFlipped(false);
      setSwipeDir(null);
      setCurrentIndex(prev => prev + 1);
    }, 500);
  };

  return (
    <div className="flex-center" style={{ flexDirection: 'column', gap: '40px', padding: '20px 0' }}>
      
      {/* Progress Indicator */}
      <div className="flex-between" style={{ width: '100%', maxWidth: '420px' }}>
        <span className="text-dim" style={{ fontSize: '13px', fontWeight: 700 }}>CARD {currentIndex + 1} OF {cards.length}</span>
        <div style={{ flex: 1, height: '4px', background: 'var(--color-border)', margin: '0 16px', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: 'var(--color-primary)', width: `${((currentIndex + 1) / cards.length) * 100}%`, transition: 'width 0.3s ease' }} />
        </div>
      </div>

      {/* The 3D Card */}
      <div 
        className={`flashcard-container ${isFlipped ? 'is-flipped' : ''} ${swipeDir === 'left' ? 'animate-swipe-left' : (swipeDir === 'right' ? 'animate-swipe-right' : '')}`}
        onClick={() => !isAnimating && setIsFlipped(!isFlipped)}
      >
        <div className="flashcard-inner">
          {/* Front */}
          <div className="flashcard-front">
            <span style={{ fontSize: '10px', fontWeight: 900, color: 'var(--color-primary)', opacity: 0.6, textTransform: 'uppercase', marginBottom: '20px' }}>
              {currentCard.type.replace('_', ' ')}
            </span>
            <p style={{ fontSize: '20px', fontWeight: 700, lineHeight: 1.4 }}>{currentCard.question}</p>
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-dim)', fontSize: '12px' }}>
              <RotateCw size={14} /> Tap to reveal answer
            </div>
          </div>

          {/* Back */}
          <div className="flashcard-back">
             <span style={{ fontSize: '10px', fontWeight: 900, color: 'var(--color-success)', textTransform: 'uppercase', marginBottom: '20px' }}>
              ANSWER
            </span>
            <p style={{ fontSize: '18px', fontWeight: 500, lineHeight: 1.5 }}>{currentCard.answer}</p>
            <div style={{ marginTop: 'auto', width: '100%' }}>
               <p style={{ fontSize: '11px', color: 'var(--color-text-dim)', marginBottom: '16px' }}>How was this?</p>
               <div className="flex-between" style={{ gap: '10px' }}>
                  <button 
                    className="btn btn-secondary" 
                    onClick={(e) => { e.stopPropagation(); handleSRS('hard'); }}
                    style={{ flex: 1, padding: '12px', borderColor: 'var(--color-error)' }}
                  >
                    Hard 😵
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    onClick={(e) => { e.stopPropagation(); handleSRS('medium'); }}
                    style={{ flex: 1, padding: '12px', borderColor: 'var(--color-warning)' }}
                  >
                    Mid 🤔
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={(e) => { e.stopPropagation(); handleSRS('easy'); }}
                    style={{ flex: 1, padding: '12px' }}
                  >
                    Easy 😌
                  </button>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Personality Reaction */}
      <div className="flex-col" style={{ alignItems: 'center', gap: '16px' }}>
         <Cat type={user.catType} mood={isFlipped ? 'happy' : 'neutral'} size={100} />
         <p className="text-dim" style={{ fontSize: '14px', fontStyle: 'italic' }}>
            {isFlipped ? "“Is that what you expected? 😼”" : "“Take your time, let it sink in... 🐾”"}
         </p>
      </div>

    </div>
  );
};

export default RevisionSession;
