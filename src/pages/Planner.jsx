import React, { useState, useEffect, useMemo } from 'react';
import { useTimer } from '../context/TimerContext';
import { 
  Plus, Trash2, Edit3, Calendar, Clock, 
  CheckCircle, Circle, ArrowRight, ToggleRight, 
  ToggleLeft, AlertCircle, Save, X, ChevronRight,
  TrendingUp, Activity, Briefcase, Coffee, Star, Target, ListTodo, Sparkles
} from 'lucide-react';

import { useToast } from '../context/ToastContext';

const Planner = () => {
  const { showToast } = useToast();
  const { 
    activeMode, activeTimetable, plannerTasks, completionStats, taskSummary, TASK_CATEGORIES,
    addTimetableSlot, updateTimetableSlot, deleteTimetableSlot,
    addPlannerTask, updatePlannerTask, deletePlannerTask,
    togglePlannerMode, isTaskOverdue, generateSuggestedDayPlan
  } = useTimer();

  const [isAddingSlot, setIsAddingSlot] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredVisibleTasks = useMemo(() => {
    return plannerTasks.filter(t => {
      const sameDate = new Date(t.deadline || t.dueDate).toISOString().split('T')[0] === selectedDate;
      const sameCat = activeCategory === 'all' || t.type === activeCategory;
      return sameDate && sameCat;
    }).sort((a, b) => {
       const aOverdue = isTaskOverdue(a);
       const bOverdue = isTaskOverdue(b);
       if (aOverdue && !bOverdue) return -1;
       if (!aOverdue && bOverdue) return 1;
       return new Date(a.deadline || a.dueDate) - new Date(b.deadline || b.dueDate);
    });
  }, [plannerTasks, selectedDate, activeCategory]);
  
  const handleToggleTask = (task) => {
    updatePlannerTask(task.id, { completed: !task.completed });
    if (!task.completed) {
      showToast(`Power up! Task "${task.title}" completed.`, 'success');
    }
  };

  // Slot Form State
  const [slotForm, setSlotForm] = useState({ start: '09:00', end: '10:00', activity: '', taskId: '' });
  // Task Form State
  const [taskForm, setTaskForm] = useState({ 
    title: '', 
    subject: '', 
    priority: 'Medium', 
    type: 'revision',
    dueDate: new Date().toISOString().split('T')[0], 
    timeSlotId: '', 
    notes: '' 
  });

  const handleAddSlot = () => {
    if (!slotForm.activity) {
      showToast('Activity name is required!', 'error');
      return;
    }
    addTimetableSlot(slotForm);
    showToast(`Slot "${slotForm.activity}" added!`, 'success');
    setSlotForm({ start: '09:00', end: '10:00', activity: '', taskId: '' });
    setIsAddingSlot(false);
  };

  const handleAddTask = () => {
    if (!taskForm.title) {
      showToast('Task title is required!', 'error');
      return;
    }
    
    // Merge dueDate and dueTime into a single ISO deadline
    const deadline = new Date(`${taskForm.dueDate}T${taskForm.dueTime || '23:59'}`);

    addPlannerTask({
      title: taskForm.title,
      subject: taskForm.subject,
      priority: taskForm.priority,
      type: taskForm.type,
      deadline: deadline.toISOString(),
      notes: taskForm.notes
    });
    
    showToast(`Task "${taskForm.title}" created!`, 'success');
    setTaskForm({ title: '', subject: '', priority: 'Medium', dueDate: new Date().toISOString().split('T')[0], dueTime: '12:00', notes: '' });
    setIsAddingTask(false);
  };

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '80px' }}>
      
      {/* Header & Mode Switch */}
      <div className="flex-between reveal" style={{ gap: '20px' }}>
        <div>
          <h1 className="section-title" style={{ margin: 0, fontSize: 'clamp(24px, 6vw, 32px)' }}>Student Planner</h1>
          <p className="text-dim" style={{ margin: '4px 0 0 0', fontSize: '14px', fontFamily: 'var(--font-primary)' }}>Architect your perfect study routine.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <div className="glass-panel" style={{ display: 'flex', gap: '4px', padding: '6px', borderRadius: '40px' }}>
            <button 
              className="btn" 
              onClick={() => activeMode !== 'working' && togglePlannerMode()}
              style={{ 
                borderRadius: '30px', 
                background: activeMode === 'working' ? 'var(--color-primary)' : 'transparent',
                color: activeMode === 'working' ? 'white' : 'var(--color-text-dim)',
                padding: '8px 16px', 
                fontSize: '12px', 
                fontFamily: 'var(--font-ui)',
                fontWeight: activeMode === 'working' ? 700 : 500,
                boxShadow: activeMode === 'working' ? '0 4px 15px rgba(var(--color-primary-rgb), 0.25)' : 'none'
              }}
            >
              <Briefcase size={12} style={{ marginRight: '6px' }} /> Working
            </button>
            <button 
              className="btn" 
              onClick={() => activeMode !== 'holiday' && togglePlannerMode()}
              style={{ 
                borderRadius: '30px', 
                background: activeMode === 'holiday' ? 'var(--color-primary)' : 'transparent',
                color: activeMode === 'holiday' ? 'white' : 'var(--color-text-dim)',
                padding: '8px 16px', 
                fontSize: '12px', 
                fontFamily: 'var(--font-ui)',
                fontWeight: activeMode === 'holiday' ? 700 : 500,
                boxShadow: activeMode === 'holiday' ? '0 4px 15px rgba(var(--color-primary-rgb), 0.25)' : 'none'
              }}
            >
              <Coffee size={12} style={{ marginRight: '6px' }} /> Holidays
            </button>
          </div>
        </div>
      </div>

      {/* Task Summary Dash */}
      <div className="flex-center" style={{ gap: '16px', flexWrap: 'wrap' }}>
        <div className="glass-panel" style={{ 
          padding: '24px 32px', flex: 1, minWidth: '200px', 
          display: 'flex', alignItems: 'center', gap: '20px',
          border: '1px solid var(--color-primary)',
          background: 'rgba(var(--color-primary-rgb), 0.05)'
        }}>
           <div style={{ padding: '12px', background: 'var(--color-primary)', borderRadius: '14px', color: 'white' }}>
              <ListTodo size={24} />
           </div>
           <div>
              <p className="highlight-title" style={{ fontSize: '24px', margin: 0 }}>{taskSummary.dueToday} Tasks</p>
              <p className="text-dim" style={{ fontSize: '13px', margin: 0 }}>Active for today 🔥</p>
           </div>
        </div>
        
        <div className="glass-panel" style={{ 
          padding: '24px 32px', flex: 1, minWidth: '200px', 
          display: 'flex', alignItems: 'center', gap: '20px',
          border: '1px solid var(--color-error)',
          background: 'rgba(239, 68, 68, 0.05)'
        }}>
           <div style={{ padding: '12px', background: 'var(--color-error)', borderRadius: '14px', color: 'white' }}>
              <AlertCircle size={24} />
           </div>
           <div>
              <p className="highlight-title" style={{ fontSize: '24px', margin: 0, color: 'var(--color-error)' }}>{taskSummary.overdue} Missed</p>
              <p className="text-dim" style={{ fontSize: '13px', margin: 0 }}>Needs attention ⚠️</p>
           </div>
        </div>
      </div>

      {/* Agenda Scroller & Filters */}
      <div className="surface-panel reveal" style={{ padding: '30px' }}>
         <div className="flex-between" style={{ marginBottom: '24px' }}>
            <h3 className="card-title" style={{ margin: 0 }}>Tactical Agenda</h3>
            <div className="flex-center" style={{ gap: '8px' }}>
               <button 
                 className={`btn ${activeCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                 onClick={() => setActiveCategory('all')}
                 style={{ padding: '6px 14px', fontSize: '12px' }}
               >All</button>
               {Object.keys(TASK_CATEGORIES).map(type => (
                 <button 
                   key={type}
                   className={`btn ${activeCategory === type ? 'btn-primary' : 'btn-secondary'}`}
                   onClick={() => setActiveCategory(type)}
                   style={{ padding: '6px 14px', fontSize: '12px' }}
                 >
                   {TASK_CATEGORIES[type].icon} {TASK_CATEGORIES[type].label}
                 </button>
               ))}
            </div>
         </div>

         {/* Simple Date Scroller (Simulated) */}
         <div className="flex-center" style={{ justifyContent: 'flex-start', overflowX: 'auto', gap: '12px', paddingBottom: '10px', scrollbarWidth: 'none' }}>
            {[0, 1, 2, 3, 4, 5, 6].map(offset => {
               const date = new Date();
               date.setDate(date.getDate() + offset);
               const dateIso = date.toISOString().split('T')[0];
               const isSelected = selectedDate === dateIso;
               return (
                 <button 
                   key={offset}
                   onClick={() => setSelectedDate(dateIso)}
                   className="glass-panel"
                   style={{ 
                     minWidth: '80px', padding: '12px', textAlign: 'center', 
                     cursor: 'pointer', border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                     background: isSelected ? 'rgba(var(--color-primary-rgb), 0.1)' : 'transparent',
                     transition: '0.3s'
                   }}
                 >
                   <p style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-text-dim)', margin: 0 }}>{date.toLocaleDateString([], { weekday: 'short' })}</p>
                   <p className="highlight-title" style={{ fontSize: '18px', margin: '4px 0 0' }}>{date.getDate()}</p>
                 </button>
               );
            })}
         </div>
      </div>

      {/* Primary Grid Layout */}
      <div className="responsive-grid" style={{ alignItems: 'start' }}>
        
        {/* Timetable Panel */}
        <section className="surface-panel reveal delay-100">
          <div className="flex-between" style={{ marginBottom: '24px' }}>
             <h2 className="card-title" style={{ margin: 0, fontSize: 'clamp(18px, 4vw, 22px)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={20} color="var(--color-primary)" /> Daily Core Loop
             </h2>
             <button className="btn btn-primary" style={{ padding: '8px 16px', borderRadius: '12px', fontSize: '13px', width: 'auto' }} onClick={() => setIsAddingSlot(true)}>
                <Plus size={16} /> Add Slot
             </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
             {activeTimetable.length > 0 ? activeTimetable.sort((a,b) => a.start.localeCompare(b.start)).map(slot => (
               <div key={slot.id} className="card-panel reveal" style={{ 
                 display: 'flex', alignItems: 'center', gap: 'clamp(12px, 3vw, 24px)', padding: 'var(--card-padding)'
               }}>
                  <div style={{ textAlign: 'center', minWidth: '70px', paddingRight: '12px', borderRight: '2px solid var(--color-border)' }}>
                     <p className="highlight-title" style={{ margin: 0, fontSize: '14px' }}>{slot.start}</p>
                     <p style={{ margin: '2px 0 0 0', fontSize: '10px', color: 'var(--color-text-dim)', fontWeight: 700 }}>{slot.end}</p>
                  </div>
                  <div style={{ flex: 1 }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                       <h4 className="card-title" style={{ margin: 0, fontSize: '15px' }}>{slot.activity}</h4>
                       {slot.taskId?.startsWith('task_') && (
                         <span style={{ fontSize: '8px', fontWeight: 900, color: 'var(--color-primary)', background: 'rgba(var(--color-primary-rgb), 0.1)', padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.5px' }}>LINKED</span>
                       )}
                     </div>
                     {slot.taskId && (
                       <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                          {plannerTasks.find(t => t.id === slot.taskId)?.completed ? 
                            <CheckCircle size={12} color="var(--color-success)" /> : 
                            <Circle size={12} color="var(--color-primary)" />
                          }
                          <span style={{ 
                            fontSize: '11px', 
                            color: plannerTasks.find(t => t.id === slot.taskId)?.completed ? 'var(--color-success)' : 'var(--color-primary)', 
                            fontWeight: 700 
                          }}>
                            {plannerTasks.find(t => t.id === slot.taskId)?.completed ? 'Complete' : 'Active Task'}
                          </span>
                       </div>
                     )}
                  </div>
                  <button className="btn-secondary" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0, flexShrink: 0 }} onClick={() => deleteTimetableSlot(slot.id)}>
                     <Trash2 size={14} color="var(--color-error)" />
                  </button>
               </div>
             )) : (
               <div className="reveal" style={{ padding: '60px 40px', textAlign: 'center', border: '2.5px dashed var(--color-border)', borderRadius: '28px', background: 'rgba(var(--color-primary-rgb), 0.02)' }}>
                  <div style={{ fontSize: '56px', marginBottom: '24px', filter: 'grayscale(1) opacity(0.5)' }}>📅</div>
                  <p className="card-title" style={{ fontSize: '18px', marginBottom: '8px' }}>No slots scheduled yet</p>
                  <p className="text-dim" style={{ marginBottom: '32px', maxWidth: '300px', margin: '0 auto 32px' }}>Plan your day by adding study blocks to your core routine.</p>
                  <button className="btn btn-primary" onClick={() => setIsAddingSlot(true)}>
                    Create First Slot
                  </button>
               </div>
             )}
          </div>
        </section>

        {/* Dynamic Task Planner */}
        <section className="surface-panel reveal delay-200">
           <div className="flex-between" style={{ marginBottom: '24px' }}>
              <h2 className="card-title" style={{ margin: 0, fontSize: 'clamp(18px, 4vw, 22px)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                 <ListTodo size={20} color="var(--color-primary)" /> Dynamic List
              </h2>
              <button className="btn btn-secondary" style={{ padding: '8px 16px', borderRadius: '12px', border: '2px solid var(--color-primary)', color: 'var(--color-primary)', fontSize: '13px', width: 'auto' }} onClick={() => setIsAddingTask(true)}>
                 <Plus size={16} /> New Task
              </button>
           </div>

           <div className="flex-col" style={{ gap: '16px' }}>
              {filteredVisibleTasks.length > 0 ? filteredVisibleTasks.map(task => {
                const overdue = isTaskOverdue(task);
                const cat = TASK_CATEGORIES[task.type || 'revision'];
                return (
                  <div key={task.id} className="card-panel reveal" style={{ 
                    padding: 'var(--card-padding)', display: 'flex', alignItems: 'center', gap: 'clamp(12px, 3vw, 20px)',
                    opacity: task.completed ? 0.55 : 1,
                    background: task.completed ? 'transparent' : 'var(--color-card)',
                    borderLeft: `5px solid ${overdue ? 'var(--color-error)' : cat.color}`,
                    boxShadow: overdue ? '0 0 20px rgba(var(--color-error-rgb), 0.1)' : 'none'
                  }}>
                     <button 
                       onClick={() => handleToggleTask(task)}
                       style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0 }}
                     >
                       {task.completed ? <CheckCircle size={24} color="var(--color-primary)" fill="rgba(var(--color-primary-rgb), 0.1)" /> : <Circle size={24} color={overdue ? 'var(--color-error)' : 'var(--color-text-dim)'} />}
                     </button>
                     <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                           <span style={{ fontSize: '16px' }}>{cat.icon}</span>
                           <h4 className="card-title" style={{ margin: 0, fontSize: '15px', textDecoration: task.completed ? 'line-through' : 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.title || task.text}</h4>
                           {overdue && (
                             <span style={{ 
                               fontSize: '8px', fontWeight: 900, background: 'var(--color-error)', color: 'white', 
                               padding: '2px 6px', borderRadius: '4px', letterSpacing: '1px' 
                             }}>MISSED</span>
                           )}
                        </div>
                        <div style={{ display: 'flex', gap: '12px', marginTop: '4px', alignItems: 'center', flexWrap: 'wrap' }}>
                           <span style={{ fontSize: '10px', color: cat.color, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{cat.label}</span>
                           <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--color-text-dim)' }}>
                             <Clock size={10} />
                             <span>{task.deadline || task.dueDate ? new Date(task.deadline || task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No Time'}</span>
                           </div>
                           <span className="highlight-title" style={{ fontSize: '9px', background: task.priority === 'High' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: task.priority === 'High' ? 'var(--color-error)' : 'var(--color-warning)', padding: '2px 6px', borderRadius: '4px' }}>{(task.priority || 'Medium').toUpperCase()}</span>
                        </div>
                     </div>
                     <button className="btn-secondary" style={{ width: '32px', height: '32px', borderRadius: '50%', padding: 0, flexShrink: 0 }} onClick={() => deletePlannerTask(task.id)}>
                        <Trash2 size={13} color="var(--color-error)" />
                     </button>
                  </div>
                );
              }) : (
                <div className="reveal" style={{ padding: '60px', textAlign: 'center', background: 'rgba(var(--color-primary-rgb), 0.02)', borderRadius: '24px', border: '1px solid var(--color-border)' }}>
                   <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎯</div>
                   <p className="card-title" style={{ fontSize: '18px', marginBottom: '8px' }}>Agenda is clear</p>
                   <p className="text-dim" style={{ marginBottom: '24px' }}>No tasks scheduled for this day.</p>
                   <button className="btn btn-secondary" onClick={() => setIsAddingTask(true)} style={{ border: '2px solid var(--color-primary)', color: 'var(--color-primary)' }}>
                      Schedule Task
                   </button>
                </div>
              )}
           </div>
        </section>
      </div>

      {/* Premium Glass Modals */}
      {isAddingSlot && (
        <div className="animate-fade" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backdropFilter: 'blur(10px)' }} onClick={() => setIsAddingSlot(false)}>
           <div className="glass-panel" style={{ padding: 'clamp(24px, 5vw, 48px)', width: '100%', maxWidth: '480px', boxShadow: '0 25px 60px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '32px' }} onClick={e => e.stopPropagation()}>
              <h3 className="section-title" style={{ fontSize: 'clamp(22px, 5vw, 28px)', marginBottom: '24px' }}>Configure Slot</h3>
              <div className="flex-col" style={{ gap: '20px' }}>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="flex-col">
                       <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>START TIME</label>
                       <input type="time" value={slotForm.start} onChange={e => setSlotForm({...slotForm, start: e.target.value})} />
                    </div>
                    <div className="flex-col">
                       <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>END TIME</label>
                       <input type="time" value={slotForm.end} onChange={e => setSlotForm({...slotForm, end: e.target.value})} />
                    </div>
                 </div>
                 <div className="flex-col">
                    <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>ACTIVITY NAME</label>
                    <input type="text" value={slotForm.activity} onChange={e => setSlotForm({...slotForm, activity: e.target.value})} placeholder="e.g. Distributed Systems" />
                 </div>
                 <div className="flex-col">
                    <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>LINK ANALYSED TASK</label>
                    <select value={slotForm.taskId} onChange={e => setSlotForm({...slotForm, taskId: e.target.value})}>
                       <option value="">Independent Activity</option>
                       {plannerTasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </select>
                 </div>
                 <button className="btn btn-primary" style={{ marginTop: '8px', padding: '16px' }} onClick={handleAddSlot}>Deploy Slot</button>
              </div>
           </div>
        </div>
      )}

      {isAddingTask && (
        <div className="animate-fade" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backdropFilter: 'blur(10px)' }} onClick={() => setIsAddingTask(false)}>
           <div className="glass-panel" style={{ padding: 'clamp(24px, 5vw, 48px)', width: '100%', maxWidth: '480px', boxShadow: '0 25px 60px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '32px' }} onClick={e => e.stopPropagation()}>
              <h3 className="section-title" style={{ fontSize: 'clamp(22px, 5vw, 28px)', marginBottom: '24px' }}>Initialize Task</h3>
              <div className="flex-col" style={{ gap: '20px' }}>
                 <div className="flex-col">
                    <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>TASK TITLE</label>
                    <input type="text" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} placeholder="e.g. Solve 5 calculus problems" />
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                     <div className="flex-col">
                        <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>SUBJECT</label>
                        <input type="text" value={taskForm.subject} onChange={e => setTaskForm({...taskForm, subject: e.target.value})} placeholder="e.g. Math" />
                     </div>
                     <div className="flex-col">
                        <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>TASK TYPE</label>
                        <select value={taskForm.type} onChange={e => setTaskForm({...taskForm, type: e.target.value})}>
                           {Object.keys(TASK_CATEGORIES).map(type => (
                             <option key={type} value={type}>{TASK_CATEGORIES[type].label}</option>
                           ))}
                        </select>
                     </div>
                  </div>
                  <div className="flex-col">
                     <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>PRIORITY</label>
                     <select value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})}>
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                     </select>
                  </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="flex-col">
                       <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>DUE DATE</label>
                       <input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
                    </div>
                    <div className="flex-col">
                       <label style={{ fontSize: '11px', fontWeight: 800, opacity: 0.6, letterSpacing: '1px' }}>DUE TIME</label>
                       <input type="time" value={taskForm.dueTime} onChange={e => setTaskForm({...taskForm, dueTime: e.target.value})} />
                    </div>
                 </div>
                 <button className="btn btn-primary" style={{ marginTop: '8px', padding: '16px' }} onClick={handleAddTask}>Create Resource Task</button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default Planner;
