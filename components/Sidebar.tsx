
import React from 'react';
import { ViewMode, User } from '../types';

interface SidebarProps {
  user: User;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  clearHistory: () => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, viewMode, setViewMode, clearHistory, onLogout, isOpen, setIsOpen }) => {
  return (
    <aside className={`
      fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 flex flex-col h-full shrink-0 z-50 
      shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-transform duration-300 ease-in-out
      lg:relative lg:translate-x-0
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      <div className="p-8 pb-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative w-11 h-11 flex items-center justify-center group cursor-pointer">
            <div className="absolute inset-0 bg-blue-600/10 rotate-12 rounded-2xl group-hover:rotate-45 transition-transform duration-500"></div>
            <div className="absolute inset-0 border-2 border-blue-600/20 rotate-45 rounded-2xl group-hover:rotate-90 transition-transform duration-700"></div>
            <svg className="w-6 h-6 text-blue-600 relative z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
              <path d="M12 22V12" />
              <path d="M12 12L3 7" />
              <path d="M12 12l9-5" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-slate-900 leading-none">SYYED GPT</h1>
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-[0.2em] mt-1">Architect AI</p>
          </div>
        </div>
        {/* Mobile Close Button */}
        <button 
          onClick={() => setIsOpen(false)}
          className="lg:hidden p-2 text-slate-400 hover:text-slate-900 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        <div className="px-5 mb-4">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Main Control</span>
        </div>
        
        <button 
          onClick={() => setViewMode(ViewMode.CHAT)}
          className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-[1.25rem] transition-all text-sm font-bold tracking-tight ${
            viewMode === ViewMode.CHAT 
            ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/10 translate-x-1' 
            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          Workspace
        </button>

        <button 
          onClick={() => setViewMode(ViewMode.DASHBOARD)}
          className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-[1.25rem] transition-all text-sm font-bold tracking-tight ${
            viewMode === ViewMode.DASHBOARD 
            ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/10 translate-x-1' 
            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          Analytics
        </button>

        <div className="pt-8 pb-2 px-5">
           <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Maintenance</span>
        </div>

        <button 
          onClick={clearHistory}
          className="w-full flex items-center gap-3.5 px-5 py-4 rounded-[1.25rem] text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all text-sm font-bold tracking-tight"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          Purge History
        </button>
      </nav>

      <div className="mt-auto p-4 m-6 bg-slate-50 border border-slate-200 rounded-[2rem]">
        <div className="flex items-center gap-3 mb-4 p-1">
          <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center font-black text-white uppercase text-sm shadow-lg shrink-0">
            {user.email.charAt(0)}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-black text-slate-900 truncate">{user.email}</p>
            <p className="text-[9px] text-blue-600 font-black uppercase tracking-tight">Operator Active</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full py-3 rounded-xl bg-white text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-600 transition-all border border-slate-200 hover:border-rose-200 hover:bg-rose-50/50"
        >
          Terminate
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
