import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import { saveData, getData, clearAllData, isSameDay, isYesterday } from '../utils/storage';
import { useToast } from './ToastContext';

const TimerContext = createContext();

export const useTimer = () => useContext(TimerContext);

const STUDENT_AVATARS = {
  male: [
    { id: 'm1', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=transparent" },
    { id: 'm2', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Jasper&backgroundColor=transparent" },
    { id: 'm3', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Oliver&backgroundColor=transparent" },
    { id: 'm4', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Milo&backgroundColor=transparent" },
    { id: 'm5', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Leo&backgroundColor=transparent" },
    { id: 'm6', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Max&backgroundColor=transparent" },
    { id: 'm7', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Jack&backgroundColor=transparent" },
    { id: 'm8', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Harry&backgroundColor=transparent" }
  ],
  female: [
    { id: 'f1', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Aneka&backgroundColor=transparent" },
    { id: 'f2', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Maya&backgroundColor=transparent" },
    { id: 'f3', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Sophie&backgroundColor=transparent" },
    { id: 'f4', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Zara&backgroundColor=transparent" },
    { id: 'f5', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Lola&backgroundColor=transparent" },
    { id: 'f6', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Emily&backgroundColor=transparent" },
    { id: 'f7', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Mia&backgroundColor=transparent" },
    { id: 'f8', url: "https://api.dicebear.com/7.x/notionists/svg?seed=Ava&backgroundColor=transparent" }
  ]
};

const CAT_TYPES = {
  ginger: { name: 'Ginger', fur: '#F39C12', cream: '#FDEBD0', stripe: '#E67E22', nose: '#FF8A80' },
  stormy: { name: 'Stormy', fur: '#7F8C8D', cream: '#BDC3C7', stripe: '#2C3E50', nose: '#FFB3B3' },
  tuxedo: { name: 'Tuxedo', fur: '#2C3E50', cream: '#FFFFFF', stripe: '#1A252F', nose: '#FF9999' },
  midnight: { name: 'Midnight', fur: '#1A1A1A', cream: '#333333', stripe: '#000000', nose: '#FF8A80' },
  snow: { name: 'Snow', fur: '#FDFEFE', cream: '#FBFCFC', stripe: '#D5DBDB', nose: '#FFB6C1' }
};

const DEFAULT_TIMER_PREFS = {
  focusDuration: 25 * 60,
  breakDuration: 5 * 60
};

export const TimerProvider = ({ children }) => {
  // --- Multi-Profile State ---
  const { showToast } = useToast();
  const [profiles, setProfiles] = useState(() => getData('profiles', []));
  const [activeProfileId, setActiveProfileId] = useState(() => getData('active-profile-id', null));

  // Derive active profile safely
  const activeProfile = profiles.find(p => p.id === activeProfileId) || null;

  // --- Theme Management ---
  const [theme, setTheme] = useState(() => {
    if (activeProfile && activeProfile.theme) return activeProfile.theme;
    return getData('theme', 'dark');
  });

  // --- Maintenance Engine (Daily Reset / Streak Control) ---
  useEffect(() => {
    if (!activeProfile) return;

    const lastDate = activeProfile.stats?.lastStudyDate;
    const now = new Date();

    if (lastDate) {
      // Check if day changed to reset daily study time
      if (!isSameDay(lastDate, now)) {
        updateActiveStats({ dailyStudyTime: 0 });
      }

      // Check if streak should reset (skipped a full calendar day)
      if (!isSameDay(lastDate, now) && !isYesterday(lastDate)) {
        updateActiveStats({ streak: 0 });
      }
    }
  }, [activeProfileId]);

  // --- Persistence Sync ---
  useEffect(() => {
    // Initial pre-fill for the provided Groq key and auto-selection of high-speed model
    if (activeProfileId && activeProfile) {
       const hasKey = activeProfile.secrets?.groqKey;
       const currentModel = activeProfile.secrets?.model;
       
       if (!hasKey) {
          updateActiveSecrets({ 
            groqKey: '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',
            // Default to Groq if we just added the key
            model: 'llama-3.3-70b-versatile'
          });
          showToast?.("Groq Intelligence Sector activated! ⚡", "success");
       }
    }
  }, [activeProfileId, activeProfile]);

  useEffect(() => {
    saveData('profiles', profiles);
  }, [profiles]);

  useEffect(() => {
    saveData('active-profile-id', activeProfileId);
  }, [activeProfileId]);

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-mode' : '';
    saveData('theme', theme);
    if (activeProfile && activeProfile.id) {
       updateProfileData(activeProfile.id, { theme });
    }
  }, [theme, activeProfileId]);

  // --- Active Timer State (Volatile) ---
  const [timeLeft, setTimeLeft] = useState(activeProfile?.timerPrefs?.focusDuration || 1500);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [totalDuration, setTotalDuration] = useState(activeProfile?.timerPrefs?.focusDuration || 1500);
  const [catMood, setCatMood] = useState(activeProfile?.catMood || 'neutral');
  const [selectedSubject, setSelectedSubject] = useState('Other');
  const [sessionsCompletedToday, setSessionsCompletedToday] = useState(0);

  useEffect(() => {
    if (activeProfile && !isActive) {
      const prefs = activeProfile.timerPrefs || DEFAULT_TIMER_PREFS;
      const duration = isBreak ? prefs.breakDuration : prefs.focusDuration;
      setTimeLeft(duration);
      setTotalDuration(duration);
    }
  }, [activeProfileId, isBreak, activeProfile?.timerPrefs]);

  // --- Timer Logic ---
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
        if (!isBreak && activeProfile) {
          updateActiveStats({ dailyStudyTime: (activeProfile.stats?.dailyStudyTime || 0) + 1 });
        }
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleSessionEnd();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, activeProfileId]);

  const handleSessionEnd = () => {
    setIsActive(false);
    if (!isBreak && activeProfile) {
      const now = new Date();
      const lastDate = activeProfile.stats?.lastStudyDate;
      const isAlreadyStudiedToday = lastDate && isSameDay(lastDate, now);
      
      const newStreak = isAlreadyStudiedToday 
        ? (activeProfile.stats?.streak || 0) 
        : (activeProfile.stats?.streak || 0) + 1;

      setCatMood('happy');
      gainXp(100);

      const minsSpent = Math.floor(totalDuration / 60);
      const newSession = {
        id: Date.now(),
        type: 'focus',
        subject: selectedSubject,
        duration: totalDuration,
        timestamp: now.toISOString()
      };

      const newSessionsCount = sessionsCompletedToday + 1;
      setSessionsCompletedToday(newSessionsCount);

      const oldHistory = activeProfile.stats?.history || [];
      const oldSubjectMinutes = activeProfile.stats?.subjectMinutes || {};
      const newSubjectMinutes = {
        ...oldSubjectMinutes,
        [selectedSubject]: (oldSubjectMinutes[selectedSubject] || 0) + minsSpent
      };

      updateActiveStats({ 
        history: [newSession, ...oldHistory],
        subjectMinutes: newSubjectMinutes,
        streak: newStreak,
        lastStudyDate: now.toISOString(),
        totalLifetimeStudyTime: (activeProfile.stats?.totalLifetimeStudyTime || 0) + (totalDuration / 60)
      });
      
      updateProfileData(activeProfileId, { catMood: 'happy' });

      // Smart Cycle: After 4 focus sessions, a Long Break is required
      if (newSessionsCount >= 4) {
        setIsBreak(true);
        setTimeLeft(20 * 60); // 20m Long Break
        setTotalDuration(20 * 60);
        setSessionsCompletedToday(0); // Reset cycle
      } else {
        setIsBreak(true);
        const breakDur = activeProfile.timerPrefs?.breakDuration || 300;
        setTimeLeft(breakDur);
        setTotalDuration(breakDur);
      }

      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
    } else {
      setCatMood('neutral');
      updateProfileData(activeProfileId, { catMood: 'neutral' });
      setIsBreak(false); // Back to focus after any break
    }
  };

  // --- Profile Actions ---
  const createProfile = (data) => {
    const newProfile = {
      id: Date.now().toString(),
      name: data.name || 'New Buddy',
      subtitle: data.subtitle || 'StudyCat Scholar',
      bio: data.bio || 'Ready to learn!',
      goal: data.goal || '2 hours',
      avatar: data.avatar || STUDENT_AVATARS[data.gender === 'girl' ? 'female' : 'male'][0].url,
      gender: data.gender || 'boy',
      catType: data.catType || 'ginger',
      theme: 'dark',
      catMood: 'neutral',
      notificationsEnabled: true,
      stats: { 
        xp: 0, 
        level: 1, 
        nextLevelXp: 100, 
        streak: 0, 
        dailyStudyTime: 0, 
        totalLifetimeStudyTime: 0,
        lastStudyDate: null,
        history: [],
        subjectMinutes: {} // subject: minutes
      },
      sessionsCompletedToday: 0,
      timerPrefs: { ...DEFAULT_TIMER_PREFS },
      soundscapePrefs: { 
        selected: 'none', 
        volume: 0.5 
      },
      // Planner Core
      activeMode: 'working',
      workingTimetable: [],
      holidayTimetable: [],
      plannerTasks: [],
      // Flashcard System
      flashcards: [],
      studyLogs: [],
      // Quick Notes
      quickNotes: [],
      // AI Tutor Context
      chatHistory: [
        { id: 'initial', role: 'cat', content: "Hi! I'm your AI Study Helper. Need a summary, a quiz, or just want to clear a doubt? I'm ready to learn with you! 🐾", type: 'text', timestamp: new Date().toISOString() }
      ],
      // Secret Configuration (Localized Only)
      secrets: {
        openAiKey: '',
        geminiKey: '',
        groqKey: '',
        model: 'gemini-1.5-flash'
      }
    };
    setProfiles(prev => [...prev, newProfile]);
    setActiveProfileId(newProfile.id);
  };

  const hardReset = () => {
    clearAllData();
    window.location.reload();
  };

  const selectProfile = (id) => {
    setActiveProfileId(id);
    setIsActive(false);
    setIsBreak(false);
  };

  const logout = () => { setActiveProfileId(null); setIsActive(false); };

  const updateProfileData = (id, updates) => {
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const updateActiveStats = (statUpdates) => {
    if (!activeProfileId) return;
    setProfiles(prev => prev.map(p => 
      p.id === activeProfileId ? { ...p, stats: { ...(p.stats || {}), ...statUpdates } } : p
    ));
  };

  const updateActivePrefs = (prefs) => {
    if (!activeProfileId) return;
    setProfiles(prev => prev.map(p => 
      p.id === activeProfileId ? { ...p, timerPrefs: { ...(p.timerPrefs || {}), ...prefs } } : p
    ));
  };

  const deleteProfile = (id) => {
    if (activeProfileId === id) logout();
    setProfiles(prev => prev.filter(p => p.id !== id));
  };

  const gainXp = (amount) => {
    if (!activeProfile || !activeProfile.stats) return;
    let { xp = 0, level = 1, nextLevelXp = 100 } = activeProfile.stats;
    let newXp = xp + amount;
    let newLevel = level;
    let newTargetXp = nextLevelXp;
    while (newXp >= newTargetXp) {
      newXp -= newTargetXp;
      newLevel += 1;
      newTargetXp = Math.floor(newTargetXp * 1.25);
    }
    updateActiveStats({ xp: newXp, level: newLevel, nextLevelXp: newTargetXp });
  };

  // --- Task Constants ---
  const TASK_CATEGORIES = {
    homework: { label: 'Homework', icon: '📚', color: '#10B981', colorRgb: '16, 185, 129' },
    assignment: { label: 'Assignment', icon: '📝', color: '#8B5CF6', colorRgb: '139, 92, 246' },
    exam: { label: 'Exam', icon: '📅', color: '#EF4444', colorRgb: '239, 68, 68' },
    revision: { label: 'Revision', icon: '🔁', color: '#F59E0B', colorRgb: '245, 158, 11' }
  };

  // --- Planner Logic ---
  const activeMode = activeProfile?.activeMode || 'working';
  const plannerTasks = activeProfile?.plannerTasks || [];
  const activeTimetable = activeMode === 'working' ? (activeProfile?.workingTimetable || []) : (activeProfile?.holidayTimetable || []);

  const addTimetableSlot = (slot) => {
    const key = activeMode === 'working' ? 'workingTimetable' : 'holidayTimetable';
    updateProfileData(activeProfileId, { [key]: [...activeTimetable, { ...slot, id: Date.now().toString() }] });
  };

  const updateTimetableSlot = (slotId, updates) => {
    const key = activeMode === 'working' ? 'workingTimetable' : 'holidayTimetable';
    const updated = activeTimetable.map(s => s.id === slotId ? { ...s, ...updates } : s);
    updateProfileData(activeProfileId, { [key]: updated });
  };

  const deleteTimetableSlot = (slotId) => {
    const key = activeMode === 'working' ? 'workingTimetable' : 'holidayTimetable';
    const updated = activeTimetable.filter(s => s.id !== slotId);
    updateProfileData(activeProfileId, { [key]: updated });
  };

  const addPlannerTask = (task) => {
    updateProfileData(activeProfileId, { plannerTasks: [...plannerTasks, { ...task, id: Date.now().toString(), completed: false, type: task.type || 'revision' }] });
    setCatMood('happy');
  };

  const updatePlannerTask = (taskId, updates) => {
    const updated = plannerTasks.map(t => t.id === taskId ? { ...t, ...updates } : t);
    updateProfileData(activeProfileId, { plannerTasks: updated });
    
    // Trigger celebration on completion
    if (updates.completed === true) {
      setCatMood('happy');
      gainXp(15);
    }
  };

  const deletePlannerTask = (taskId) => {
    updateProfileData(activeProfileId, { plannerTasks: plannerTasks.filter(t => t.id !== taskId) });
  };

  // --- Flashcard & SRS Logic ---
  const flashcards = activeProfile?.flashcards || [];
  const studyLogs = activeProfile?.studyLogs || [];

  const addStudyLog = (log) => {
    const newLog = { 
      id: Date.now().toString(), 
      timestamp: new Date().toISOString(), 
      ...log 
    };
    updateProfileData(activeProfileId, { studyLogs: [newLog, ...studyLogs] });
  };

  const generateFlashcards = async (topic, notes) => {
    // Simulated AI generation logic based on the user's prompt rules
    const mockCards = [
      { question: `What is the core definition of ${topic}?`, answer: `Standard definition based on student-friendly concepts.`, type: 'definition' },
      { question: `True or False: ${topic} is mandatory in all scenarios?`, answer: `False. It depends on system load.`, type: 'true_false' },
      { question: `${topic} is used primarily for _____, fill in the blank?`, answer: `Optimizing resource allocation and state management.`, type: 'fill_blanks' },
      { question: `Explain the key role of ${topic}.`, answer: `It acts as a primary bridge between logic and data storage.`, type: 'explanation' },
      { question: `Identify one specific formula related to ${topic}.`, answer: `Efficiency = (Success Rate / Total Attempts) * 100`, type: 'formula' }
    ].map(card => ({
      ...card,
      id: Math.random().toString(36).substr(2, 9),
      topic,
      difficulty: 'none',
      lastReviewed: null,
      nextReviewDate: new Date().toISOString() // Ready for initial review
    }));

    updateProfileData(activeProfileId, { flashcards: [...flashcards, ...mockCards] });
    return mockCards;
  };

  const updateFlashcardSRS = (id, difficulty) => {
    const now = new Date();
    let nextReview = new Date();

    // SRS Logic: Easy -> +3 days, Medium -> +1 day, Hard -> Today
    if (difficulty === 'easy') nextReview.setDate(now.getDate() + 3);
    else if (difficulty === 'medium') nextReview.setDate(now.getDate() + 1);
    else nextReview.setHours(now.getHours() + 1); // Review soon

    const updated = flashcards.map(card => 
      card.id === id ? { 
        ...card, 
        difficulty, 
        lastReviewed: now.toISOString(),
        nextReviewDate: nextReview.toISOString()
      } : card
    );

    updateProfileData(activeProfileId, { flashcards: updated });
    gainXp(difficulty === 'easy' ? 20 : (difficulty === 'medium' ? 10 : 5));
  };

  // --- Quick Notes Logic ---
  const quickNotes = activeProfile?.quickNotes || [];
  const SUBJECT_LIST = ['Math', 'Physics', 'Chemistry', 'DBMS', 'OS', 'Java', 'Python', 'DSA', 'Other'];

  const addQuickNote = (subject = 'Other') => {
    const newNote = {
      id: Date.now().toString(),
      title: 'New Note',
      content: '',
      subject,
      tag: '',
      pinned: false,
      important: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    updateProfileData(activeProfileId, { quickNotes: [newNote, ...quickNotes] });
    return newNote;
  };

  const updateQuickNote = (id, updates) => {
    const now = new Date().toISOString();
    const updated = quickNotes.map(n => n.id === id ? { ...n, ...updates, updatedAt: now } : n);
    updateProfileData(activeProfileId, { quickNotes: updated });
  };

  const deleteQuickNote = (id) => {
    updateProfileData(activeProfileId, { quickNotes: quickNotes.filter(n => n.id !== id) });
  };

  const togglePinNote = (id) => {
    const updated = quickNotes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n);
    updateProfileData(activeProfileId, { quickNotes: updated });
  };

  const toggleImportantNote = (id) => {
    const updated = quickNotes.map(n => n.id === id ? { ...n, important: !n.important } : n);
    updateProfileData(activeProfileId, { quickNotes: updated });
  };

  // --- AI Tutor Logic ---
  const chatHistory = activeProfile?.chatHistory || [];

  const addChatMessage = (role, content, type = 'text', metadata = {}) => {
    const newMessage = {
      id: Date.now().toString(),
      role,
      content,
      type,
      metadata,
      timestamp: new Date().toISOString()
    };
    
    setProfiles(prev => prev.map(p => 
      p.id === activeProfileId ? { 
        ...p, 
        chatHistory: [...(p.chatHistory || []), newMessage] 
      } : p
    ));
    
    return newMessage;
  };

  const clearChatHistory = () => {
    updateProfileData(activeProfileId, { chatHistory: [
      { id: 'reset', role: 'cat', content: "History cleared! What should we tackle next? 🐾", type: 'text', timestamp: new Date().toISOString() }
    ] });
  };

  const updateActiveSecrets = (updates) => {
    if (!activeProfileId) return;
    updateProfileData(activeProfileId, { secrets: { ...(activeProfile?.secrets || {}), ...updates } });
  };

  const tutorService = async (query, mode = 'ask') => {
    const secrets = activeProfile?.secrets || {};
    const key = secrets.geminiKey?.trim();
    const groqKey = secrets.groqKey?.trim();
    const model = secrets.model || 'gemini-1.5-flash';
    const isGroq = model.toLowerCase().includes('llama') || model.toLowerCase().includes('mixtral');

    // If no key for the selected mode, fallback to mock
    if (isGroq && !groqKey) return mockAIService(query, mode);
    if (!isGroq && !key) return mockAIService(query, mode);

    try {
      const systemPrompt = `You are StudyCat AI, a friendly and tactical academic tutor. Tone: supportive, slightly playful, use emojis (🐾, 😼, 😸). 
      Current Mode: ${mode}. 
      If mode is 'flashcards', return ONLY a JSON array: [{"q": "...", "a": "..."}]. 
      If mode is 'summarize', provide a clear tactical summary with bullet points.
      If mode is 'quiz', provide 3 specific questions.`;

      // Branching logic for different API providers
      const url = isGroq 
        ? "https://api.groq.com/openai/v1/chat/completions"
        : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

      const headers = { 'Content-Type': 'application/json' };
      if (isGroq) headers['Authorization'] = `Bearer ${groqKey}`;

      const body = isGroq ? {
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: query }
        ],
        temperature: 0.7,
        max_tokens: 1024
      } : {
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\nTask: ${query}` }] }
        ],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(body)
      });

      const data = await response.json();
      
      if (data.error) {
         throw new Error(`API Error: ${data.error.message || JSON.stringify(data.error)}`);
      }

      const text = isGroq 
        ? data.choices?.[0]?.message?.content
        : data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
         console.error("Degraded Response Data:", data);
         throw new Error("Empty response from intelligence engine.");
      }

      let type = 'text';
      let metadata = {};

      if (mode === 'summarize') type = 'summary';
      if (mode === 'quiz') {
        type = 'quiz';
        metadata = { questions: text.split('\n').filter(l => l.match(/^\d\./)) };
      }
      if (mode === 'flashcards') {
        type = 'flashcard_preview';
        try {
          const jsonMatch = text.match(/\[.*\]/s);
          if (jsonMatch) {
            const cards = JSON.parse(jsonMatch[0]);
            metadata = { cards: cards.map(c => ({ q: c.q || c.question, a: c.a || c.answer })) };
          }
        } catch (e) {
            console.error("Flashcard parse error:", e);
        }
      }

      return addChatMessage('cat', text, type, metadata);

    } catch (err) {
      console.error("Neural Link failed:", err);
      // Surface the error if it's likely a configuration issue
      const errorMsg = err.message || "Intelligence Link failed.";
      showToast?.(`Tutor AI Error: ${errorMsg}. Falling back to simulated engine.`, "error");
      return mockAIService(query, mode); // Automatic fallback
    }
  };

  const mockAIService = async (query, mode = 'ask') => {
    // Keep existing mock logic as a robust fallback
    await new Promise(r => setTimeout(r, 1200));
    let response = "";
    let type = 'text';
    let metadata = {};

    if (mode === 'summarize') {
       type = 'summary';
       response = `🐾 **Study Summary:**\n\n- **Core Concept:** ${query.substring(0, 30)}...\n- **Key Point 1:** Efficient resource allocation is vital for system stability.\n- **Key Point 2:** Avoid unnecessary overhead by simplifying complex logic.\n- **Conclusion:** Consistency is the bridge between goals and accomplishment!`;
    } else if (mode === 'quiz') {
       type = 'quiz';
       response = `Let's test your knowledge! 😼\n\n1. What is the primary purpose of ${query}?\n2. Name one common challenge when implementing ${query}.\n3. True/False: ${query} is always more efficient than its alternatives.`;
       metadata = { questions: ["Question 1", "Question 2", "Question 3"]};
    } else if (mode === 'flashcards') {
       type = 'flashcard_preview';
       response = "I've generated some tactical flashcards for you! 🃏";
       metadata = { cards: [{ q: `Sample Question about ${query}`, a: "Sample Answer" }]};
    } else {
       response = `That's a great question! 😸 In simple terms, **${query}** is like a coordinator that ensures everything stays in sync.`;
    }

    return addChatMessage('cat', response, type, metadata);
  };

  // --- Completion Logic ---
  const completionStats = useMemo(() => {
    if (!plannerTasks.length) return { day: 100, week: 100, month: 100 };
    
    const now = new Date();
    
    // Improved Helper: Check if task is overdue (strictly past its deadline and uncompleted)
    const isOverdueInternal = (t) => {
      if (t.completed) return false;
      const deadline = new Date(t.deadline || t.dueDate);
      return deadline < now;
    };

    const isToday = (dateStr) => {
      const d = new Date(dateStr);
      return d.toDateString() === now.toDateString();
    };

    const isThisWeek = (dateStr) => {
      const d = new Date(dateStr);
      const diff = (now - d) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 7;
    };

    const calculatePercent = (list) => {
      if (!list.length) return 100; // Start at 100% efficiency
      const totalCount = list.length;
      const completedCount = list.filter(t => t.completed).length;
      const overdueUncompletedCount = list.filter(t => isOverdueInternal(t)).length;
      
      // Penalty Logic: Overdue tasks weigh as 1.5x failure
      const raw = (completedCount / totalCount) * 100;
      const penalty = (overdueUncompletedCount * 10); // 10% drop per overdue task
      return Math.max(0, Math.round(raw - penalty));
    };

    const dailyList = plannerTasks.filter(t => isToday(t.deadline || t.dueDate) || isOverdueInternal(t));
    const weeklyList = plannerTasks.filter(t => isThisWeek(t.deadline || t.dueDate) || isOverdueInternal(t));
    
    return {
      day: calculatePercent(dailyList),
      week: calculatePercent(weeklyList),
      month: calculatePercent(plannerTasks)
    };
  }, [plannerTasks]);

  const isTaskOverdue = (task) => {
     if (task.completed) return false;
     const deadline = new Date(task.deadline || task.dueDate);
     return deadline < new Date();
  };

  const taskSummary = useMemo(() => {
    const now = new Date();
    const isToday = (dateStr) => {
      const d = new Date(dateStr);
      return d.toDateString() === now.toDateString();
    };

    return {
      dueToday: plannerTasks.filter(t => !t.completed && isToday(t.deadline || t.dueDate)).length,
      overdue: plannerTasks.filter(t => isTaskOverdue(t)).length,
      completedToday: plannerTasks.filter(t => t.completed && isToday(t.updatedAt || t.deadline)).length
    };
  }, [plannerTasks]);

  // --- Timer Controls ---
  const startTimer = () => { setIsActive(true); setCatMood(isBreak ? 'neutral' : 'happy'); };
  const pauseTimer = () => { setIsActive(false); setCatMood('sad'); };
  const resetTimer = () => { setIsActive(false); setTimeLeft(totalDuration); setCatMood('neutral'); };
  const toggleMode = () => { setIsActive(false); setIsBreak(prev => !prev); };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const formatHoursMinutes = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  return (
    <TimerContext.Provider value={{
      // Active Profile Info
      activeProfile, activeProfileId, profiles, user: activeProfile,
      
      // Timer State
      timeLeft, isActive, isBreak, catMood, totalDuration,
      dailyStudyTime: activeProfile?.stats?.dailyStudyTime || 0,
      streak: activeProfile?.stats?.streak || 0,
      totalLifetimeStudyTime: activeProfile?.stats?.totalLifetimeStudyTime || 0,
      history: activeProfile?.stats?.history || [],
      xp: activeProfile?.stats?.xp || 0,
      level: activeProfile?.stats?.level || 1,
      nextLevelXp: activeProfile?.stats?.nextLevelXp || 100,
      timerPrefs: activeProfile?.timerPrefs || DEFAULT_TIMER_PREFS,
      
      // Planner Core
      activeMode, plannerTasks, activeTimetable, completionStats, taskSummary, TASK_CATEGORIES,
      addTimetableSlot, updateTimetableSlot, deleteTimetableSlot,
      addPlannerTask, updatePlannerTask, deletePlannerTask,
      isTaskOverdue,
      togglePlannerMode: () => updateProfileData(activeProfileId, { activeMode: activeMode === 'working' ? 'holiday' : 'working' }),
      
      // Flashcard System
      flashcards, studyLogs,
      addStudyLog, generateFlashcards, updateFlashcardSRS,
      
      // Quick Notes
      quickNotes, SUBJECT_LIST,
      addQuickNote, updateQuickNote, deleteQuickNote,
      togglePinNote, toggleImportantNote,
      
      // AI Tutor
      chatHistory, addChatMessage, clearChatHistory, tutorService, updateActiveSecrets,
      
      // Global/Shared
      theme, setTheme,
      
      // Logic
      createProfile, selectProfile, deleteProfile, logout, hardReset,
      updateProfileData, updateActivePrefs,
      startTimer, pauseTimer, resetTimer, toggleMode, gainXp,
      formatTime, formatHoursMinutes, setCatMood,
      selectedSubject, setSelectedSubject, sessionsCompletedToday,
      STUDENT_AVATARS, CAT_TYPES
    }}>
      {children}
    </TimerContext.Provider>
  );
};
