import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { sendMessage } from '../services/geminiService';
import { Send, Copy, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'luocha_chat_history_v1';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
          try {
              const parsed = JSON.parse(saved);
              const hydrated = parsed.map((m: any) => ({...m, timestamp: new Date(m.timestamp)}));
              setMessages(hydrated);
          } catch(e) {
              console.error("Failed to load chat", e);
          }
      } else {
           setMessages([{
              id: 'welcome',
              role: 'model',
              text: "오셨군요. 기다리고 있었습니다. 오늘은 어떤 거래를 하시겠습니까?",
              timestamp: new Date()
            }]);
      }
  }, []);

  useEffect(() => {
      if (messages.length > 0) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      }
      scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const historyContext = messages.slice(-5).map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
      }));
      
      const responseText = await sendMessage(userMsg.text, historyContext);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopy = () => {
      // Includes both User and AI content
      const text = messages.map(m => `[${m.role === 'model' ? 'LUOCHA' : 'YOU'}] ${m.text.replace(/<br\/>/g, '\n')}`).join('\n\n');
      navigator.clipboard.writeText(text);
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2000);
  };
  
  const handleClear = () => {
      if(window.confirm("대화 기록을 폐기하시겠습니까?")) {
          localStorage.removeItem(STORAGE_KEY);
          setMessages([{
              id: Date.now().toString(),
              role: 'model',
              text: "기록을 폐기했습니다. 다시 시작하죠.",
              timestamp: new Date()
          }]);
      }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full max-h-[90vh] relative">
      <header className="mb-4 flex justify-between items-end border-b-2 border-black pb-2">
        <div>
            <h1 className="text-4xl md:text-5xl font-serif italic">The Salon</h1>
            <span className="font-mono text-[10px] text-editorial-accent">PRIVATE ENCRYPTED CHANNEL</span>
        </div>
        <div className="flex gap-2">
            <button onClick={handleCopy} className="p-1.5 hover:bg-black hover:text-white transition-colors border border-transparent hover:border-black rounded-full" title="Copy Log">
                <Copy size={14} />
            </button>
            <button onClick={handleClear} className="p-1.5 hover:bg-red-500 hover:text-white transition-colors border border-transparent hover:border-red-500 rounded-full" title="Reset Chat">
                <Trash2 size={14} />
            </button>
        </div>
      </header>

      {/* Copy Toast */}
      {showCopyToast && (
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 bg-black text-white px-3 py-1 font-mono text-[10px] z-50">
              LOG COPIED
          </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-6 pr-2 mb-4 scrollbar-hide">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] md:max-w-[70%] p-4 text-sm leading-relaxed relative border border-black ${
                msg.role === 'user'
                  ? 'bg-black text-white font-mono rounded-none'
                  : 'bg-white text-editorial-text rounded-none font-serif shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]'
              }`}
            >
              {msg.role === 'model' && (
                 <div className="absolute -top-2 -left-2 bg-editorial-accent text-white px-1 py-0.5 text-[8px] font-mono">
                    LUOCHA
                 </div>
              )}
              <div dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br/>') }} />
              <div className={`text-[9px] mt-2 uppercase tracking-widest opacity-50 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-black p-3 shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-black animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 bg-black animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 bg-black animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative group">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="말씀하십시오..."
          className="w-full bg-editorial-bg border-b border-black p-3 pr-10 font-serif text-base focus:outline-none focus:bg-white focus:border-editorial-accent transition-colors placeholder:text-gray-400 placeholder:italic"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="absolute right-2 top-2 bottom-2 px-2 text-black hover:text-editorial-accent disabled:opacity-30 transition-colors"
        >
          <Send size={20} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;