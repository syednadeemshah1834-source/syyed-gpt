
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && email.includes('@')) {
      onLogin(email);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-white overflow-x-hidden relative font-sans p-4">
      {/* Immersive Dynamic Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-50/50 blur-[60px] md:blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-slate-100/50 blur-[60px] md:blur-[120px] rounded-full"></div>
        
        <div className="absolute inset-0 opacity-[0.1] md:opacity-[0.2]" 
          style={{ 
            backgroundImage: `linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)`,
            backgroundSize: '30px 30px md:40px 40px' 
          }}>
        </div>
      </div>

      <div className="w-full max-w-[540px] px-6 md:px-16 py-10 md:py-16 relative z-10 flex flex-col items-center">
        {/* Unique Hex-Core Architectural Logo */}
        <div className="relative mb-8 md:mb-16 group">
          <div className="absolute -inset-6 md:-inset-10 bg-blue-600/5 rounded-full blur-[40px] md:blur-[60px] group-hover:bg-blue-600/10 transition-all duration-1000"></div>
          
          <div className="relative w-24 h-24 md:w-32 md:h-32 bg-white border border-slate-200 rounded-[2rem] md:rounded-[3rem] flex items-center justify-center shadow-[0_24px_48px_-12px_rgba(0,0,0,0.1)] transition-all duration-700 group-hover:scale-110">
            <svg className="w-12 h-12 md:w-16 md:h-16 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
              <path d="M12 22V12" />
              <path d="M12 12L3 7" />
              <path d="M12 12l9-5" />
            </svg>
            <div className="absolute -top-2 -right-2 px-2 py-0.5 md:px-3 md:py-1 bg-slate-900 rounded-full border-2 md:border-4 border-white shadow-xl">
               <span className="text-[7px] md:text-[8px] font-black text-white uppercase tracking-widest">Active</span>
            </div>
          </div>
        </div>

        <div className="text-center mb-10 md:mb-12 space-y-3 md:space-y-4">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900">
            SYYED <span className="text-blue-600">GPT</span>
          </h1>
          <div className="flex flex-col items-center gap-1.5 md:gap-2">
            <p className="text-[9px] md:text-[11px] text-slate-400 font-black uppercase tracking-[0.4em] md:tracking-[0.6em] pl-1 text-center">Senior Architect Node</p>
            <div className="h-[2px] w-16 md:w-24 bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-6 md:space-y-8">
          <div className="space-y-3 md:space-y-4">
            <div className="flex justify-between items-center px-1">
              <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Operator Access</label>
              <span className="text-[8px] md:text-[9px] text-blue-600 font-black tracking-widest uppercase hidden sm:inline">RSA-4096 Verified</span>
            </div>
            
            <div className="relative group/input">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl md:rounded-[2rem] blur opacity-0 group-focus-within/input:opacity-10 transition duration-500"></div>
              <input 
                type="email" 
                required
                placeholder="operator@syyed.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="relative w-full bg-slate-50 border border-slate-200 rounded-xl md:rounded-[1.5rem] px-6 md:px-8 py-5 md:py-6 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 transition-all text-sm font-bold shadow-sm"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="group relative w-full overflow-hidden rounded-xl md:rounded-[1.5rem] bg-slate-900 px-6 md:px-8 py-5 md:py-6 transition-all duration-500 active:scale-[0.97] shadow-lg"
          >
            <div className="absolute inset-0 bg-blue-600 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
            <span className="relative w-full text-center text-[10px] md:text-xs font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-white">
              Initialize Architect Mode
            </span>
          </button>
        </form>

        <div className="mt-12 md:mt-20 w-full grid grid-cols-2 gap-4 md:gap-8">
           <div className="flex flex-col items-center gap-1.5 md:gap-2 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 bg-slate-50/50">
             <span className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Context</span>
             <span className="text-sm md:text-xl font-mono font-black text-slate-900 tracking-tighter">7,000+ <span className="text-blue-600 text-[8px] md:text-[10px] tracking-normal">LN</span></span>
           </div>
           <div className="flex flex-col items-center gap-1.5 md:gap-2 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 bg-slate-50/50">
             <span className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Security</span>
             <span className="text-sm md:text-xl font-mono font-black text-slate-900 tracking-tighter">v4.2 <span className="text-emerald-500 text-[8px] md:text-[10px] tracking-normal">FIX</span></span>
           </div>
        </div>
        
        <p className="mt-10 md:mt-12 text-[8px] md:text-[10px] text-slate-300 font-bold uppercase tracking-widest text-center">
          Encrypted Architectural Telemetry
        </p>
      </div>
    </div>
  );
};

export default Login;
