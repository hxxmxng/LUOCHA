import React, { useState, useEffect } from 'react';
import { getDailyQuote, getTaskMotivation, getStaticResetMission, getCheckInMessage } from '../services/geminiService';
import { DailyQuote, Task, CheckInState } from '../types';
import { Plus, X, Check, Loader2, RefreshCw, Sun, Moon, ArrowRight } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [quote, setQuote] = useState<DailyQuote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(true);
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  const [checkInState, setCheckInState] = useState<CheckInState>({
      date: new Date().toDateString(),
      amChecked: false,
      pmChecked: false
  });
  const [loadingCheckIn, setLoadingCheckIn] = useState(false);

  useEffect(() => {
    // Load Quote
    const fetchQuote = async () => {
      try {
        const data = await getDailyQuote();
        setQuote(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingQuote(false);
      }
    };
    fetchQuote();

    // Load CheckIn State
    const savedCheckIn = localStorage.getItem('luocha_checkin_state');
    if (savedCheckIn) {
        const parsed = JSON.parse(savedCheckIn);
        if (parsed.date === new Date().toDateString()) {
            setCheckInState(parsed);
        }
    }
  }, []);

  const handleCheckIn = async (type: 'AM' | 'PM') => {
      if ((type === 'AM' && checkInState.amChecked) || (type === 'PM' && checkInState.pmChecked)) return;
      
      setLoadingCheckIn(true);
      const message = await getCheckInMessage(type);
      
      const newState = {
          ...checkInState,
          amChecked: type === 'AM' ? true : checkInState.amChecked,
          pmChecked: type === 'PM' ? true : checkInState.pmChecked,
          message: message
      };
      
      setCheckInState(newState);
      localStorage.setItem('luocha_checkin_state', JSON.stringify(newState));
      setLoadingCheckIn(false);
  };

  const handleAddTask = async () => {
      if (!newTask.trim()) return;
      setAddingTask(true);
      
      const tempId = Date.now().toString();
      const motivation = await getTaskMotivation(newTask);
      
      setTasks(prev => [...prev, {
          id: tempId,
          text: newTask,
          completed: false,
          aiMotivation: motivation
      }]);
      setNewTask('');
      setAddingTask(false);
  };

  const handleQuickReset = () => {
      const mission = getStaticResetMission();
      setTasks(prev => [...prev, {
          id: Date.now().toString(),
          text: "Quick Reset",
          completed: false,
          aiMotivation: mission
      }]);
  };

  const toggleTask = (id: string) => {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const removeTask = (id: string) => {
      setTasks(prev => prev.filter(t => t.id !== id));
  };

  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-2 border-black pb-2">
        <div>
          <h2 className="font-mono text-[10px] tracking-tighter uppercase mb-1 text-editorial-muted">Daily Overview</h2>
          <h1 className="font-serif text-5xl md:text-6xl font-bold leading-none tracking-tight">
            The Atelier
          </h1>
        </div>
        <div className="text-right font-mono text-xs mt-2 md:mt-0 flex flex-col items-end">
          <p className="border-b border-black pb-0.5 mb-1">{dateStr}</p>
          <p className="text-white bg-editorial-accent inline-block px-1.5 py-0.5 text-[9px] font-bold">VOL. 01</p>
        </div>
      </header>

      {/* Grid Layout */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* LEFT COLUMN: QUOTE & CHECK-IN */}
        <div className="md:col-span-5 flex flex-col gap-4">
            
            {/* Check-in Section */}
            <div className="border border-black p-4 bg-white shadow-sm flex flex-col gap-3">
                 <h3 className="font-mono text-[10px] text-gray-400 uppercase tracking-widest">Attendance</h3>
                 <div className="flex gap-2">
                     <button 
                        onClick={() => handleCheckIn('AM')}
                        disabled={checkInState.amChecked || loadingCheckIn}
                        className={`flex-1 py-3 px-2 border border-gray-200 transition-all flex flex-col items-center justify-center gap-1 ${checkInState.amChecked ? 'bg-black text-white' : 'hover:border-black'}`}
                     >
                        <Sun size={14} />
                        <span className="font-mono text-[10px] font-bold">AM CHECK-IN</span>
                     </button>
                     <button 
                        onClick={() => handleCheckIn('PM')}
                        disabled={!checkInState.amChecked || checkInState.pmChecked || loadingCheckIn}
                        className={`flex-1 py-3 px-2 border border-gray-200 transition-all flex flex-col items-center justify-center gap-1 ${checkInState.pmChecked ? 'bg-black text-white' : 'hover:border-black disabled:opacity-30'}`}
                     >
                        <Moon size={14} />
                        <span className="font-mono text-[10px] font-bold">PM CHECK-OUT</span>
                     </button>
                 </div>
                 {checkInState.message && (
                     <div className="bg-editorial-bg p-2 text-xs font-serif italic text-center text-editorial-text border-l-2 border-editorial-accent">
                         "{checkInState.message}"
                     </div>
                 )}
            </div>

            {/* Quote Section */}
            <div className="flex-1 border border-black p-4 bg-white shadow-sm flex flex-col relative justify-center">
                <div className="absolute top-0 left-0 bg-black text-white px-2 py-0.5 font-mono text-[9px] font-bold">
                    QUOTE OF THE MOMENT
                </div>
                
                {loadingQuote ? (
                    <div className="flex items-center justify-center h-20">
                        <Loader2 className="animate-spin text-editorial-accent" size={20} />
                    </div>
                ) : quote ? (
                    <div className="mt-4 space-y-4">
                        <div>
                            <p className="font-serif text-xl md:text-2xl italic leading-snug">
                                "{quote.quote}"
                            </p>
                            <p className="font-mono text-[10px] text-right mt-2 text-gray-500 uppercase">
                                — {quote.author}
                            </p>
                        </div>
                        <div className="pt-2 border-t border-gray-100">
                             <p className="font-sans text-xs text-editorial-muted">
                                LUOCHA: <span className="text-black">{quote.comment}</span>
                             </p>
                        </div>
                    </div>
                ) : (
                    <div className="mt-4 text-xs">Unreachable.</div>
                )}
            </div>
        </div>

        {/* RIGHT COLUMN: PROTOCOL (TODO) */}
        <div className="md:col-span-7 flex flex-col h-full gap-4">
             <div className="flex justify-between items-end border-b border-black pb-2">
                 <h2 className="font-serif text-2xl italic">The Protocol</h2>
                 <button 
                    onClick={handleQuickReset}
                    className="font-mono text-[10px] border border-black px-2 py-0.5 hover:bg-black hover:text-white transition-colors flex items-center gap-1"
                 >
                    <RefreshCw size={10} /> QUICK RESET
                 </button>
             </div>

             <div className="bg-editorial-bg flex-1 flex flex-col gap-2 overflow-y-auto pr-1 max-h-[400px]">
                 {tasks.length === 0 && (
                     <div className="flex-1 flex items-center justify-center text-gray-400 font-mono text-xs italic">
                         No active protocols.
                     </div>
                 )}
                 {tasks.map((task) => (
                     <div key={task.id} className="group flex flex-col bg-white border border-gray-200 hover:border-black transition-colors p-3 shadow-sm">
                         <div className="flex items-start justify-between gap-3">
                             <div className="flex items-start gap-3 flex-1">
                                 <button 
                                    onClick={() => toggleTask(task.id)}
                                    className={`mt-1 min-w-[1.25rem] w-5 h-5 border border-black flex items-center justify-center transition-colors ${task.completed ? 'bg-black' : 'bg-transparent'}`}
                                 >
                                     {task.completed && <Check size={12} className="text-white" strokeWidth={3} />}
                                 </button>
                                 <div className={task.completed ? 'opacity-30 line-through' : ''}>
                                     <p className="font-mono text-xs font-bold">{task.text}</p>
                                     <p className="font-serif text-xs text-editorial-accent mt-0.5 italic">
                                         {task.aiMotivation}
                                     </p>
                                 </div>
                             </div>
                             <button onClick={() => removeTask(task.id)} className="text-gray-300 hover:text-red-500 self-start">
                                 <X size={14} />
                             </button>
                         </div>
                     </div>
                 ))}
             </div>
                 
             {/* Input Area */}
             <div className="mt-auto flex gap-0 border border-black">
                 <input 
                    type="text" 
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                    placeholder="New Directive..."
                    className="flex-1 p-3 font-mono text-xs focus:outline-none bg-white placeholder:text-gray-400"
                    disabled={addingTask}
                 />
                 <button 
                    onClick={handleAddTask}
                    disabled={addingTask || !newTask}
                    className="bg-black text-white px-4 hover:bg-editorial-accent transition-colors disabled:opacity-50"
                 >
                     {addingTask ? <Loader2 size={16} className="animate-spin" /> : <Plus size={18} />}
                 </button>
             </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;