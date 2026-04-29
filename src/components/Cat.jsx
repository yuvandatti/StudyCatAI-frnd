import React from 'react';

const CAT_VARIATIONS = {
  ginger: { fur: '#F39C12', cream: '#FDEBD0', stripe: '#E67E22', nose: '#FF8A80' },
  stormy: { fur: '#7F8C8D', cream: '#BDC3C7', stripe: '#2C3E50', nose: '#FFB3B3' },
  tuxedo: { fur: '#2C3E50', cream: '#FFFFFF', stripe: '#1A252F', nose: '#FF9999' },
  midnight: { fur: '#1A1A1A', cream: '#333333', stripe: '#000000', nose: '#FF8A80' },
  snow: { fur: '#FDFEFE', cream: '#FBFCFC', stripe: '#D5DBDB', nose: '#FFB6C1' }
};

const Cat = ({ mood = 'neutral', size = 180, type = 'ginger', isStudying = false, isCelebrating = false }) => {
  const colors = CAT_VARIATIONS[type] || CAT_VARIATIONS.ginger;
  colors.bg = '#0F0F0F'; // Midnight eye backing

  const getEyeComponent = () => {
    switch(mood) {
      case 'happy':
        return (
          <>
            <path d="M 35 45 Q 45 35 55 45" stroke="var(--color-bg)" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 95 45 Q 105 35 115 45" stroke="var(--color-bg)" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        );
      case 'motivated':
        return (
          <>
            <path d="M 35 35 L 55 55 M 35 55 L 55 35" stroke="var(--color-primary)" strokeWidth="3" fill="none" />
            <path d="M 95 35 L 115 55 M 95 55 L 115 35" stroke="var(--color-primary)" strokeWidth="3" fill="none" />
          </>
        );
      case 'sleepy':
        return (
          <>
            <path d="M 35 50 Q 45 55 55 50" stroke="rgba(0,0,0,0.5)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M 95 50 Q 105 55 115 50" stroke="rgba(0,0,0,0.5)" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'sad':
        return (
          <>
             <ellipse cx="45" cy="48" rx="5" ry="8" fill="rgba(0,0,0,0.6)" />
             <ellipse cx="105" cy="48" rx="5" ry="8" fill="rgba(0,0,0,0.6)" />
             <path d="M 35 30 Q 45 25 55 35" stroke="rgba(0,0,0,0.4)" strokeWidth="2.5" fill="none" />
             <path d="M 95 35 Q 105 25 115 30" stroke="rgba(0,0,0,0.4)" strokeWidth="2.5" fill="none" />
          </>
        );
      case 'neutral':
      default:
        return (
          <>
            <circle cx="45" cy="45" r="7" fill="rgba(0,0,0,0.8)" />
            <circle cx="105" cy="45" r="7" fill="rgba(0,0,0,0.8)" />
          </>
        );
    }
  };

  const getMouthComponent = () => {
     switch(mood) {
      case 'happy':
      case 'motivated':
        return <path d="M 65 65 Q 75 75 85 65" stroke="rgba(0,0,0,0.6)" strokeWidth="3" fill="none" strokeLinecap="round" />;
      case 'sad':
        return <path d="M 65 72 Q 75 62 85 72" stroke="rgba(0,0,0,0.6)" strokeWidth="3" fill="none" strokeLinecap="round" />;
      case 'sleepy':
        return <path d="M 70 70 Q 75 73 80 70" stroke="rgba(0,0,0,0.4)" strokeWidth="2" fill="none" />;
      case 'neutral':
      default:
        return <path d="M 68 68 Q 75 72 82 68" stroke="rgba(0,0,0,0.5)" strokeWidth="2" fill="none" strokeLinecap="round" />;
     }
  };
  
  const getGlowColor = () => {
    switch(mood) {
      case 'happy': return 'var(--color-primary)';
      case 'motivated': return 'var(--color-warning)';
      case 'sleepy': return 'rgba(155, 93, 229, 0.4)';
      case 'sad': return 'var(--color-error)';
      default: return colors.fur;
    }
  };

  return (
    <div className={`cat-container mood-${mood}`} style={{ 
        width: size, 
        height: size, 
        transition: 'all 0.5s ease',
        filter: `drop-shadow(0 0 25px ${getGlowColor()})`,
        animation: (mood === 'happy' || mood === 'motivated') ? 'float 3s ease-in-out infinite' : (mood === 'sleepy' ? 'pulse-sleepy 4s ease-in-out infinite' : 'none'),
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-12px); }
          }
          @keyframes bounce-celebrate {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-30px) scale(1.1); }
          }
          @keyframes pulse-sleepy {
            0%, 100% { transform: scale(1); opacity: 0.9; }
            50% { transform: scale(0.98); opacity: 0.7; }
          }
          .cat-body { transition: fill 0.5s ease; }
          .cat-ear { transition: transform 0.3s ease; }
          .mood-happy .ear-l { transform: rotate(-8deg); transform-origin: 40px 50px; }
          .mood-happy .ear-r { transform: rotate(8deg); transform-origin: 110px 50px; }
          .mood-sleepy .ear-l, .mood-sleepy .ear-r { transform: translateY(5px); }
        `}
      </style>
      <svg viewBox="0 0 150 120" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style={{ overflow: 'visible' }}>
        {/* Ears */}
        <g className="cat-ear ear-l">
          <path d="M 20 50 L 10 5 L 65 35 Z" fill={colors.fur} />
          <path d="M 25 45 L 20 18 L 55 35 Z" fill={colors.cream} opacity="0.8" />
        </g>
        <g className="cat-ear ear-r">
          <path d="M 130 50 L 140 5 L 85 35 Z" fill={colors.fur} />
          <path d="M 125 45 L 130 18 L 95 35 Z" fill={colors.cream} opacity="0.8" />
        </g>
        
        {/* Body/Head (Ginger) */}
        <ellipse cx="75" cy="65" rx="65" ry="52" fill={colors.fur} className="cat-body" />
        
        {/* Face Inlay (Cream) */}
        <path d="M 35 85 Q 75 105 115 85 Q 115 45 75 45 Q 35 45 35 85" fill={colors.cream} opacity="0.4" />
        
        {/* Stripes */}
        <g fill={colors.stripe} opacity="0.4">
          <rect x="70" y="15" width="10" height="20" rx="5" />
          <rect x="55" y="18" width="6" height="15" rx="3" />
          <rect x="89" y="18" width="6" height="15" rx="3" />
        </g>

        {/* Features */}
        {getEyeComponent()}
        <path d="M 72 60 L 78 60 L 75 64 Z" fill={colors.nose} />
        {getMouthComponent()}

        {/* Sleep ZZZs */}
        {mood === 'sleepy' && (
          <g fill="rgba(155, 93, 229, 0.6)" fontSize="14" fontWeight="bold">
            <text x="130" y="30" className="animate-float">Z</text>
            <text x="145" y="15" style={{ animationDelay: '1s' }} className="animate-float">z</text>
          </g>
        )}

        {/* Whiskers */}
        <g stroke="rgba(0,0,0,0.1)" strokeWidth="1.5" strokeLinecap="round">
            <path d="M 15 65 L 40 68" /> <path d="M 10 75 L 38 75" />
            <path d="M 135 65 L 110 68" /> <path d="M 140 75 L 112 75" />
        </g>

        {/* Tactical Study Gear */}
        {isStudying && (
          <g className="animate-fade">
             {/* Glasses */}
             <g fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="2">
                <circle cx="45" cy="45" r="12" />
                <circle cx="105" cy="45" r="12" />
                <path d="M 57 45 L 93 45" />
             </g>
             {/* Tiny Book */}
             <g transform="translate(50, 85)">
                <rect x="0" y="0" width="50" height="30" rx="4" fill="#FFFFFF" stroke="#000" strokeWidth="1" />
                <line x1="25" y1="5" x2="25" y2="25" stroke="#CCC" strokeWidth="1" />
                <rect x="5" y="5" width="15" height="2" fill="#EEE" />
                <rect x="30" y="5" width="15" height="2" fill="#EEE" />
             </g>
          </g>
        )}
      </svg>
    </div>
  );
};

export default Cat;
