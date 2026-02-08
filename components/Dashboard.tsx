
import React from 'react';
import { LogEntry, User } from '../types';

interface DashboardProps {
  logs: LogEntry[];
  currentUser: User;
  registeredUsers: string[];
}

const Dashboard: React.FC<DashboardProps> = ({ logs, currentUser, registeredUsers }) => {
  return (
    <div className="flex-1 p-4 md:p-8 lg:p-14 overflow-y-auto bg-slate-50 relative z-10 selection:bg-blue-600/10 custom-scrollbar">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-10">
        
        {/* Header Section */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-1 md:w-1.5 h-8 md:h-10 bg-blue-600 rounded-full"></div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter">Command</h2>
            </div>
            <p className="text-slate-500 text-[10px] md:text-sm font-bold pl-4 md:pl-5 uppercase tracking-widest opacity-60">
              Protocol Active <span className="text-blue-600 ml-1 truncate max-w-[150px] md:max-w-none inline-block align-bottom">{currentUser.email}</span>
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:flex items-center gap-3 md:gap-4">
            <div className="bg-white border border-slate-200 px-4 md:px-8 py-3 md:py-5 rounded-2xl md:rounded-[2rem] shadow-sm flex-1">
              <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Operators</p>
              <p className="text-xl md:text-3xl font-mono text-slate-900 font-black tracking-tighter">
                {registeredUsers.length}<span className="text-blue-600 text-[10px] md:text-sm ml-1">id</span>
              </p>
            </div>
            
            <div className="bg-white border border-slate-200 px-4 md:px-8 py-3 md:py-5 rounded-2xl md:rounded-[2rem] shadow-sm flex-1">
              <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Events</p>
              <p className="text-xl md:text-3xl font-mono text-slate-900 font-black tracking-tighter">
                {logs.length}<span className="text-emerald-600 text-[10px] md:text-sm ml-1">ev</span>
              </p>
            </div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
          
          {/* Operator Directory */}
          <div className="lg:col-span-1 space-y-6 md:space-y-8">
            <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] shadow-sm relative overflow-hidden">
              <h3 className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 md:mb-6">Registry</h3>
              <div className="space-y-3 max-h-[300px] lg:max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {registeredUsers.map((email, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2 md:p-3 bg-slate-50 rounded-xl md:rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors">
                    <div className="w-7 h-7 md:w-8 md:h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white text-[9px] md:text-[10px] font-black uppercase shrink-0">
                      {email.charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[10px] md:text-[11px] font-black text-slate-900 truncate">{email}</p>
                      <p className="text-[8px] md:text-[9px] text-slate-400 font-bold uppercase tracking-tighter">ID: 00{idx + 1}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Health Metrics */}
            <div className="bg-slate-900 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] shadow-2xl text-white">
              <h4 className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-4 md:mb-6">Health</h4>
              <div className="space-y-5 md:space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[9px] md:text-[10px] font-black uppercase tracking-widest">
                    <span className="opacity-60">Engine</span>
                    <span className="text-emerald-400">99.8%</span>
                  </div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[99.8%] shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[9px] md:text-[10px] font-black uppercase tracking-widest">
                    <span className="opacity-60">Buffer</span>
                    <span className="text-blue-400">Stable</span>
                  </div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-[74%] shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Logs */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-slate-200 rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-sm flex flex-col h-full min-h-[400px]">
              <div className="px-6 md:px-10 py-6 md:py-8 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base md:text-lg font-black text-slate-900 tracking-tight">Stream</h3>
                  <p className="text-[9px] md:text-[10px] text-slate-400 uppercase font-black tracking-widest mt-0.5">Real-time audit</p>
                </div>
              </div>
              
              <div className="overflow-x-auto flex-1 custom-scrollbar">
                <table className="w-full text-left min-w-[600px]">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 md:px-10 py-4 md:py-5 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500">Timestamp</th>
                      <th className="px-6 md:px-10 py-4 md:py-5 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500">Subject</th>
                      <th className="px-6 md:px-10 py-4 md:py-5 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500">Vector</th>
                      <th className="px-6 md:px-10 py-4 md:py-5 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 md:px-10 py-5 md:py-6 font-mono text-slate-400 text-[10px] md:text-[11px] font-bold">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        <td className="px-6 md:px-10 py-5 md:py-6">
                          <span className="text-[11px] md:text-xs font-black text-slate-600 tracking-tight truncate max-w-[120px] inline-block">{log.userEmail}</span>
                        </td>
                        <td className="px-6 md:px-10 py-5 md:py-6">
                           <span className="text-[11px] md:text-xs font-bold text-slate-900 tracking-tight uppercase opacity-80">{log.action}</span>
                        </td>
                        <td className="px-6 md:px-10 py-5 md:py-6 text-right">
                          <span className={`inline-flex items-center gap-2 px-2.5 md:px-3.5 py-1 md:py-1.5 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest border transition-all ${
                            log.status === 'allowed' 
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                              : 'bg-red-50 text-red-600 border-red-100'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
