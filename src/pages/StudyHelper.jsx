import React, { useState, useRef, useEffect } from 'react';
import { useTimer } from '../context/TimerContext';
import Cat from '../components/Cat';
import { 
  Send, Sparkles, Brain, BookOpen, 
  HelpCircle, Copy, Save, PlusCircle, 
  RefreshCcw, Trash2, ChevronRight, MessageSquare,
  Stars, Zap, ShieldCheck, Command
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

const StudyHelper = () => {
    const { 
        chatHistory, addChatMessage, clearChatHistory, 
        tutorService, user, addQuickNote, 
        flashcards: currentFlashcards, updateProfileData, activeProfileId 
    } = useTimer();

    const isLive = !!(user?.secrets?.openAiKey || user?.secrets?.geminiKey || user?.secrets?.groqKey);
    
    const { showToast } = useToast();
    const [input, setInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [activeMode, setActiveMode] = useState('ask'); // ask | summarize | flashcards | quiz
    const scrollRef = useRef(null);

    const scrollToBottom = () => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, isThinking]);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        const text = input.trim();
        if (!text || isThinking) return;

        // Dispatch user message first
        const userMsg = addChatMessage('user', text);
        
        // Clear input only after message is saved/dispatched
        if (userMsg) setInput('');
        
        setIsThinking(true);
        try {
            await tutorService(text, activeMode);
        } catch (err) {
            console.error(err);
            showToast("System latency detected. Try again!", "error");
        } finally {
            setIsThinking(false);
        }
    };

    const handleSaveToNotes = (content) => {
        addQuickNote('AI Assistant');
        showToast("Intelligence exported to your Vault! 💾", "success");
    };

    const handleExportToCards = (cards) => {
        if (!cards || !Array.isArray(cards)) return;
        
        const newCards = cards.map(c => ({
            id: Math.random().toString(36).substr(2, 9),
            topic: "AI Generation",
            question: c.q || c.question,
            answer: c.a || c.answer,
            difficulty: 'none',
            lastReviewed: null,
            nextReviewDate: new Date().toISOString()
        }));

        updateProfileData(activeProfileId, { flashcards: [...currentFlashcards, ...newCards] });
        showToast("Flashcards synchronized! 🃏", "success");
    };

    const MODES = [
        { id: 'ask', label: 'Ask Doubt', icon: <HelpCircle size={16} />, color: '#8B5CF6', desc: 'Clear any concept or doubt instanty.' },
        { id: 'summarize', label: 'Summarize', icon: <BookOpen size={16} />, color: 'var(--color-warning)', desc: 'Paste notes for tactical summaries.' },
        { id: 'flashcards', label: 'Flashcards', icon: <Stars size={16} />, color: '#FF70A6', desc: 'Generate SRS-ready memory cards.' },
        { id: 'quiz', label: 'Quiz Me', icon: <Brain size={16} />, color: 'var(--color-success)', desc: 'Test your knowledge with AI questions.' }
    ];

    const QUICK_PROMPTS = [
        "Explain Quantum Physics simply",
        "Summarize my recent history notes",
        "Quiz me on Database Normalization",
        "How to focus better during exams?"
    ];

    return (
        <div className="animate-slide-up" style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            height: 'calc(100vh - clamp(140px, 20vh, 180px))', 
            gap: 'var(--spacing-base)',
            maxWidth: '900px',
            margin: '0 auto',
            width: '100%'
        }}>
            
            {/* Header Section */}
            <header style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                padding: '0 var(--spacing-base)',
                flexWrap: 'wrap',
                gap: '12px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="desktop-only" style={{ 
                        background: 'linear-gradient(135deg, rgba(var(--color-primary-rgb), 0.2), rgba(139, 92, 246, 0.2))',
                        padding: '12px',
                        borderRadius: '16px',
                        color: 'var(--color-primary)'
                    }}>
                        <Brain size={32} />
                    </div>
                    <div>
                        <h1 className="section-title" style={{ margin: 0, fontSize: 'clamp(20px, 5vw, 24px)', letterSpacing: '-0.5px' }}>AI Helper</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                             <span className="text-dim mobile-only" style={{ fontSize: '11px' }}>Study Buddy</span>
                             <span className="text-dim desktop-only" style={{ fontSize: '13px' }}>Your tactical study companion</span>
                             <div style={{ 
                                 padding: '2px 8px', 
                                 borderRadius: '20px', 
                                 background: 'rgba(var(--color-primary-rgb), 0.1)',
                                 color: 'var(--color-primary)',
                                 fontSize: '10px',
                                 fontWeight: 800,
                                 display: 'flex',
                                 alignItems: 'center',
                                 gap: '4px'
                             }}>
                                <Zap size={10} fill="currentColor" /> Premium
                             </div>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                     <div className="glass-panel" style={{ 
                        padding: '6px 10px', borderRadius: '10px', fontSize: '9px', fontWeight: 900,
                        display: 'flex', alignItems: 'center', gap: '6px',
                        background: isLive ? 'rgba(16,185,129,0.05)' : 'rgba(245,158,11,0.05)',
                        border: isLive ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(245,158,11,0.2)',
                        color: isLive ? 'var(--color-success)' : 'var(--color-warning)',
                        width: 'auto'
                    }}>
                        {isLive ? 'ACTIVE' : 'SIMULATED'}
                    </div>
                    <button className="btn btn-secondary" onClick={clearChatHistory} style={{ width: '40px', height: '40px', padding: 0, borderRadius: '12px' }}>
                        <Trash2 size={16} />
                    </button>
                </div>
            </header>

            {/* Chat Area Container */}
            <div className="surface-panel" style={{ 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column', 
                overflow: 'hidden',
                padding: '0',
                background: 'rgba(var(--color-surface-rgb), 0.3)',
                borderColor: 'var(--color-border)',
                position: 'relative',
                borderRadius: '24px'
            }}>
                
                {/* Scrollable Messages */}
                <div style={{ 
                    flex: 1, 
                    overflowY: 'auto', 
                    padding: 'clamp(16px, 4vw, 32px)',
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '20px'
                }}>
                    {chatHistory.length === 1 && chatHistory[0].id === 'initial' ? (
                        /* Empty State / Welcome Hero */
                        <div className="flex-col animate-slide-up" style={{ 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            height: '100%', 
                            textAlign: 'center',
                            gap: '24px'
                        }}>
                             <div style={{ position: 'relative' }}>
                                <div className="animate-float" style={{ animationDuration: '4s' }}>
                                    <Cat mood="happy" size={window.innerWidth < 768 ? 120 : 160} />
                                </div>
                                <div style={{ 
                                    position: 'absolute', top: -10, right: -10,
                                    background: 'var(--color-primary)', padding: '8px', borderRadius: '50%',
                                    boxShadow: '0 4px 15px rgba(var(--color-primary-rgb), 0.3)', color: 'white'
                                }}>
                                    <Sparkles size={16} />
                                </div>
                             </div>
 
                             <div>
                                <h2 style={{ fontSize: 'clamp(20px, 6vw, 28px)', marginBottom: '8px', letterSpacing: '-0.5px' }}>Ready to study smarter?</h2>
                                <p className="text-dim" style={{ maxWidth: '400px', margin: '0 auto', fontSize: 'clamp(13px, 3.5vw, 15px)' }}>
                                    I'm your intelligent study buddy. I can explain complex topics, summarize notes, and generate quizzes!
                                </p>
                             </div>
 
                             <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', 
                                gap: '12px', 
                                maxWidth: '500px', 
                                width: '100%' 
                             }}>
                                {MODES.map(m => (
                                    <div 
                                        key={m.id} 
                                        className="card-panel" 
                                        onClick={() => setActiveMode(m.id)}
                                        style={{ 
                                            padding: 'clamp(12px, 3vw, 20px)', textAlign: 'left', cursor: 'pointer',
                                            border: activeMode === m.id ? `2px solid ${m.color}` : '1px solid var(--color-border)',
                                            background: activeMode === m.id ? `rgba(${m.id === 'ask' ? '139, 92, 246' : 'var(--color-primary-rgb)'}, 0.05)` : 'var(--color-card)',
                                            borderRadius: '16px'
                                        }}
                                    >
                                        <div style={{ color: m.color, marginBottom: '8px' }}>{m.icon}</div>
                                        <h4 style={{ fontSize: '12px', marginBottom: '2px' }}>{m.label}</h4>
                                        <p style={{ fontSize: '10px', color: 'var(--color-text-dim)', margin: 0, opacity: 0.8 }} className="desktop-only">{m.desc}</p>
                                    </div>
                                ))}
                             </div>
                        </div>
                    ) : (
                        /* Active Chat */
                        chatHistory.map((msg, i) => (
                            <div key={msg.id} style={{ 
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: window.innerWidth < 768 ? '92%' : '85%',
                                display: 'flex',
                                gap: 'clamp(8px, 2vw, 16px)',
                                alignItems: 'flex-start',
                                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                            }}>
                                {msg.role === 'cat' && (
                                    <div style={{ 
                                        width: '32px', height: '32px', borderRadius: '10px', 
                                        background: 'rgba(var(--color-primary-rgb), 0.1)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0, marginTop: '4px'
                                    }}>
                                        <Cat size={22} />
                                    </div>
                                )}
                                <div className="flex-col" style={{ alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: '6px' }}>
                                    <div className={`message-bubble ${msg.role}`} style={{ 
                                        padding: 'clamp(12px, 3vw, 16px) clamp(16px, 4vw, 20px)',
                                        borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '4px 20px 20px 20px',
                                        background: msg.role === 'user' ? 'var(--color-primary)' : 'var(--color-card)',
                                        color: msg.role === 'user' ? 'white' : 'var(--color-text)',
                                        border: msg.role === 'user' ? 'none' : '1px solid var(--color-border)',
                                        boxShadow: msg.role === 'user' ? '0 4px 15px rgba(var(--color-primary-rgb), 0.15)' : 'var(--shadow-small)',
                                        fontSize: 'clamp(14px, 3.8vw, 15px)',
                                        lineHeight: 1.5,
                                        whiteSpace: 'pre-wrap',
                                        width: 'auto'
                                    }}>
                                        {msg.content}

                                        {msg.role === 'cat' && msg.type !== 'text' && (
                                            <div style={{ 
                                                marginTop: '20px', 
                                                paddingTop: '16px', 
                                                borderTop: '1px solid rgba(255,255,255,0.05)', 
                                                display: 'flex', 
                                                gap: '8px',
                                                flexWrap: 'wrap'
                                            }}>
                                                {msg.type === 'summary' && (
                                                    <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '11px', background: 'rgba(255,255,255,0.03)' }} onClick={() => handleSaveToNotes(msg.content)}>
                                                        <Save size={12} /> Save to Vault
                                                    </button>
                                                )}
                                                {msg.type === 'flashcard_preview' && (
                                                    <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '11px' }} onClick={() => handleExportToCards(msg.metadata?.cards)}>
                                                        <Sparkles size={12} /> Sync Flashcards
                                                    </button>
                                                )}
                                                {msg.type === 'quiz' && (
                                                    <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '11px' }} onClick={() => showToast("Quiz logic pending integration! 🧠", "info")}>
                                                        <ShieldCheck size={12} /> Start Practice
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <span style={{ fontSize: '10px', color: 'var(--color-text-dim)', opacity: 0.6, fontWeight: 700, letterSpacing: '0.5px' }}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}

                    {isThinking && (
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                            <div style={{ 
                                width: '40px', height: '40px', borderRadius: '12px', 
                                background: 'rgba(var(--color-primary-rgb), 0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <Cat size={28} />
                            </div>
                            <div className="card-panel" style={{ padding: '12px 20px', borderRadius: '4px 20px 20px 20px', border: '1px solid var(--color-border)' }}>
                                <div className="flex-center" style={{ gap: '6px' }}>
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="typing-dot" style={{ animationDelay: '0.4s' }}></div>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-dim)', marginLeft: '8px' }}>Thinking...</span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </div>

            {/* Bottom Actions & Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 4px 12px' }}>
                
                {/* Mode Selector & Quick Prompts */}
                <div style={{ 
                    display: 'flex', 
                    gap: '10px', 
                    alignItems: 'center', 
                    overflowX: 'auto', 
                    paddingBottom: '8px' 
                }} className="hide-scrollbar">
                    {MODES.map(m => (
                        <button 
                            key={m.id}
                            onClick={() => setActiveMode(m.id)}
                            style={{ 
                                padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px',
                                fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                                borderRadius: '12px',
                                border: activeMode === m.id ? `2px solid ${m.color}` : '1px solid var(--color-border)',
                                background: activeMode === m.id ? `rgba(${m.id === 'ask' ? '139, 92, 246' : 'var(--color-primary-rgb)'}, 0.1)` : 'var(--color-card)',
                                color: activeMode === m.id ? m.color : 'var(--color-text-dim)',
                                transition: '0.2s',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {m.icon} {window.innerWidth < 768 ? m.label.split(' ')[0] : m.label}
                        </button>
                    ))}
                    <div style={{ width: '1px', height: '16px', background: 'var(--color-border)', margin: '0 4px', flexShrink: 0 }}></div>
                    {QUICK_PROMPTS.map((p, i) => (
                        <button 
                            key={i}
                            onClick={() => setInput(p)}
                            style={{ 
                                padding: '8px 14px', fontSize: '11px', fontWeight: 600,
                                borderRadius: '12px', border: '1px solid var(--color-border)',
                                background: 'transparent', color: 'var(--color-text-dim)',
                                cursor: 'pointer', whiteSpace: 'nowrap', transition: '0.2s'
                            }}
                        >
                            {p}
                        </button>
                    ))}
                </div>

                {/* Main Composer */}
                <form onSubmit={handleSubmit} style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                    <div className="desktop-only" style={{ position: 'absolute', left: '20px', color: 'var(--color-primary)' }}>
                        <Command size={18} />
                    </div>
                    <input 
                        type="text" 
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder={window.innerWidth < 768 ? "Type here..." : `Ask anything in ${MODES.find(m => m.id === activeMode)?.label} mode...`}
                        style={{ 
                            flex: 1, 
                            padding: window.innerWidth < 768 ? '14px 60px 14px 20px' : '18px 70px 18px 50px', 
                            borderRadius: '24px', 
                            fontSize: '15px',
                            background: 'var(--color-surface)',
                            border: '2px solid var(--color-border)',
                            boxShadow: 'var(--shadow-small)',
                            width: '100%',
                            outline: 'none'
                        }}
                    />
                    <button 
                        type="submit" 
                        disabled={!input.trim() || isThinking}
                        style={{ 
                            position: 'absolute', 
                            right: '8px',
                            width: '40px',
                            height: '40px',
                            borderRadius: '16px',
                            background: 'var(--color-primary)',
                            color: 'white',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s',
                            boxShadow: '0 4px 12px rgba(var(--color-primary-rgb), 0.3)'
                        }}
                    >
                        {isThinking ? <RefreshCcw className="animate-spin" size={18} /> : <Send size={18} />}
                    </button>
                </form>
            </div>

            <style>{`
                .message-bubble { position: relative; }
                .online { background: #10B981; }
                .simulated { background: #F59E0B; }
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                
                .typing-dot {
                    width: 6px;
                    height: 6px;
                    background: var(--color-primary);
                    border-radius: 50%;
                    animation: typing 1s infinite ease-in-out;
                }
                
                @keyframes typing {
                    0%, 100% { transform: translateY(0); opacity: 0.3; }
                    50% { transform: translateY(-4px); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default StudyHelper;
