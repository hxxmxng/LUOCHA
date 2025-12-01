import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Sparkles } from 'lucide-react';
import { getTimerFeedback } from '../services/geminiService';

const FocusRitual: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'FOCUS' | 'REST' | 'TIDY'>('FOCUS');
  
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const toggleTimer = () => setIsActive(!isActive);

  const switchMode = (newMode: 'FOCUS' | 'REST' | 'TIDY') => {
      setMode(newMode);
      setIsActive(false);
      setFeedback(null);
      if (newMode === 'FOCUS') setTimeLeft(25 * 60);
      else if (newMode === 'REST') setTimeLeft(5 * 60);
      else if (newMode === 'TIDY') setTimeLeft(5 * 60);
  }

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setFeedback(null);
    if (mode === 'FOCUS') setTimeLeft(25 * 60);
    else if (mode === 'REST') setTimeLeft(5 * 60);
    else if (mode === 'TIDY') setTimeLeft(5 * 60);
  }, [mode]);

  useEffect(() => {
    let interval: number | null = null;
    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      handleTimerComplete();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = async () => {
      setLoadingFeedback(true);
      const msg = await getTimerFeedback(mode);
      setFeedback(msg);
      setLoadingFeedback(false);
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col justify-center items-center relative transition-colors duration-500">
        <div className="absolute top-0 left-0">
             <h2 className="font-serif text-3xl italic">The Ritual</h2>
             <p className="font-mono text-[10px] text-gray-500 mt-1 tracking-widest">
                 {mode === 'TIDY' ? 'ENVIRONMENT RESET PROTOCOL' : 'DOPAMINE REGULATION IN PROGRESS'}
             </p>
        </div>

      <div className="relative z-10 text-center">
        {feedback ? (
            <div className="animate-in zoom-in duration-300 max-w-md p-6 border-2 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="font-serif text-xl italic mb-4">"{feedback}"</p>
                <button onClick={resetTimer} className="font-mono text-xs bg-black text-white px-4 py-2 hover:bg-editorial-accent transition-colors">
                    ACKNOWLEDGED
                </button>
            </div>
        ) : (
            <div className={`font-mono text-[12vw] md:text-[8rem] leading-none tracking-tighter select-none transition-colors duration-500 ${mode === 'TIDY' ? 'text-editorial-accent' : 'text-black'}`}>
            {formatTime(timeLeft)}
            </div>
        )}
      </div>

      {!feedback && (
          <>
            <div className="mt-10 flex gap-6 items-center">
                <button
                onClick={toggleTimer}
                className={`w-16 h-16 rounded-full border-2 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all duration-300 group ${mode === 'TIDY' ? 'border-editorial-accent text-editorial-accent hover:bg-editorial-accent' : ''}`}
                >
                {isActive ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                </button>
                <button
                    onClick={resetTimer}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-400 hover:border-black hover:text-black transition-all"
                >
                    <RotateCcw size={16} />
                </button>
            </div>

            <div className="mt-10 flex gap-3">
                <button 
                        onClick={() => switchMode('FOCUS')}
                        className={`px-3 py-1 border rounded-full font-mono text-[10px] transition-colors ${mode === 'FOCUS' ? 'bg-black text-white border-black' : 'text-gray-400 border-gray-200 hover:border-black'}`}
                >
                    DEEP WORK
                </button>
                <button 
                        onClick={() => switchMode('REST')}
                        className={`px-3 py-1 border rounded-full font-mono text-[10px] transition-colors ${mode === 'REST' ? 'bg-editorial-highlight text-black border-editorial-highlight' : 'text-gray-400 border-gray-200 hover:border-black'}`}
                >
                    REFUEL
                </button>
                <button 
                        onClick={() => switchMode('TIDY')}
                        className={`px-3 py-1 border rounded-full font-mono text-[10px] transition-colors flex items-center gap-1 ${mode === 'TIDY' ? 'bg-editorial-accent text-white border-editorial-accent' : 'text-gray-400 border-gray-200 hover:border-editorial-accent hover:text-editorial-accent'}`}
                >
                    <Sparkles size={10} /> 5MIN TIDY
                </button>
            </div>
          </>
      )}

      <div className="absolute bottom-0 w-full text-center">
          <p className="font-serif italic text-gray-400 text-sm">
            {isActive 
                ? (mode === 'TIDY' ? "Move fast. Don't think." : "Silence is the language of focus.")
                : (mode === 'TIDY' ? "5 minutes to clear the chaos." : "Begin when you are ready.")}
          </p>
      </div>
    </div>
  );
};

export default FocusRitual;