import React, { useState, useEffect } from 'react';
import { analyzeJournal } from '../services/geminiService';
import { Save, Loader2, Copy } from 'lucide-react';

const JOURNAL_KEY = 'luocha_journal_entry_v1';

const Journal: React.FC = () => {
  const [entry, setEntry] = useState('');
  const [analysis, setAnalysis] = useState<{title: string, body: string} | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);

  useEffect(() => {
      const saved = localStorage.getItem(JOURNAL_KEY);
      if (saved) setEntry(saved);
  }, []);

  useEffect(() => {
      localStorage.setItem(JOURNAL_KEY, entry);
  }, [entry]);

  const handleAnalyze = async () => {
    if (!entry.trim()) return;
    setIsAnalyzing(true);
    const result = await analyzeJournal(entry);
    
    // Simple parsing assumption
    const parts = result.split('\n').filter(line => line.trim().length > 0);
    setAnalysis({
        title: parts[0] || "ANALYSIS",
        body: parts.slice(1).join(' ') || result
    });
    setIsAnalyzing(false);
  };

  const handleCopy = () => {
      if(!entry) return;
      let textToCopy = `[JOURNAL ENTRY]\n${entry}`;
      
      if (analysis) {
          textToCopy += `\n\n[LUOCHA'S INSIGHT]\n${analysis.title}\n${analysis.body}`;
      }
      
      navigator.clipboard.writeText(textToCopy);
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2000);
  }

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 relative">
       {/* Copy Toast */}
      {showCopyToast && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black text-white px-3 py-1 font-mono text-[10px] z-50">
              COPIED
          </div>
      )}

      {/* Writing Area */}
      <div className="flex-1 flex flex-col">
        <header className="mb-4 flex justify-between items-end">
            <h2 className="font-serif text-3xl md:text-4xl">The Archive</h2>
            <div className="flex gap-2">
                 <button 
                    onClick={handleCopy}
                    className="flex items-center gap-1 font-mono text-[10px] border border-black px-3 py-1 hover:bg-black hover:text-white transition-colors"
                >
                    <Copy size={12} /> COPY ALL
                </button>
                <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !entry}
                    className="flex items-center gap-1 font-mono text-[10px] bg-black text-white px-3 py-1 hover:bg-editorial-accent transition-colors disabled:opacity-50"
                >
                    {isAnalyzing ? <Loader2 size={12} className="animate-spin"/> : <Save size={12} />}
                    {isAnalyzing ? '...' : 'ANALYZE'}
                </button>
            </div>
        </header>
        <textarea
          className="flex-1 w-full bg-white border border-gray-200 p-6 font-serif text-base leading-loose resize-none focus:outline-none focus:border-black transition-colors placeholder:text-gray-300 placeholder:italic"
          placeholder="Unload your mind. I will handle the rest..."
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
        />
      </div>

      {/* Analysis Area / Sidebar */}
      <div className="md:w-1/3 border-t md:border-t-0 md:border-l border-black pt-4 md:pt-0 md:pl-6 flex flex-col justify-center">
        {analysis ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <span className="font-mono text-[9px] text-gray-400 tracking-widest uppercase mb-3 block">
                    Essence Extraction
                </span>
                <h3 className="font-serif text-2xl italic mb-4 leading-tight text-editorial-accent">
                    {analysis.title}
                </h3>
                <p className="font-sans text-sm leading-relaxed text-gray-600 border-l-2 border-editorial-highlight pl-3">
                    {analysis.body}
                </p>
                <div className="mt-6 font-mono text-[10px] text-right text-gray-400">
                    -- LUOCHA
                </div>
            </div>
        ) : (
            <div className="text-center text-gray-300 flex flex-col items-center opacity-50">
                <div className="w-12 h-12 border border-gray-200 rounded-full flex items-center justify-center mb-3">
                    <span className="font-serif italic text-xl">i</span>
                </div>
                <p className="font-mono text-[10px] max-w-[150px]">
                    Waiting for input...
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Journal;