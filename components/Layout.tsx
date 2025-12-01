import React from 'react';
import { ViewState } from '../types';
import { Square, MessageSquare, Zap, FileText } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setView, children }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, label: 'ATELIER', icon: Square },
    { id: ViewState.CHAT, label: 'SALON', icon: MessageSquare },
    { id: ViewState.FOCUS, label: 'FOCUS', icon: Zap },
    { id: ViewState.JOURNAL, label: 'ARCHIVE', icon: FileText },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-editorial-bg flex-col md:flex-row font-sans">
      {/* Sidebar / Mobile Bottom Bar */}
      <nav className="z-50 w-full md:w-20 md:h-full h-14 bg-white border-t-2 md:border-t-0 md:border-r-2 border-black flex md:flex-col justify-between items-center py-2 md:py-6 px-4 md:px-0 fixed bottom-0 md:relative">
        <div className="hidden md:block font-serif font-bold text-xl tracking-widest rotate-180 writing-vertical text-center mb-6 select-none">
          LUOCHA
        </div>

        <div className="flex md:flex-col justify-between w-full md:w-auto md:space-y-12">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`group relative flex flex-col items-center justify-center transition-all duration-300 ${
                  isActive ? 'text-black' : 'text-gray-300 hover:text-black'
                }`}
              >
                <div className={`p-2 transition-transform duration-300 ${isActive ? 'scale-105' : 'group-hover:scale-105'}`}>
                  {/* Reduced icon size to 20 */}
                  <Icon 
                    size={20} 
                    strokeWidth={isActive ? 2.5 : 2} 
                    fill={isActive ? "currentColor" : "none"}
                    className="transition-all"
                  />
                </div>
                <span className="hidden md:block absolute left-14 bg-black text-white text-[10px] font-mono px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                  {item.label}
                </span>
                
                {/* Active Indicator */}
                {isActive && (
                    <div className="hidden md:block absolute -left-4 w-0.5 h-6 bg-editorial-accent" />
                )}
              </button>
            );
          })}
        </div>

        <div className="hidden md:block text-[9px] font-mono text-gray-300 -rotate-90 whitespace-nowrap mb-2">
          SYS.ONLINE
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative h-[calc(100vh-56px)] md:h-screen">
        <div className="w-full h-full p-4 md:p-6 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;