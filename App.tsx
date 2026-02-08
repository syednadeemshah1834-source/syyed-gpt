
import React, { useState, useEffect } from 'react';
import { Message, Role, ViewMode, LogEntry, Attachment, User } from './types';
import { gemini } from './geminiService';
import { INITIAL_LOGS } from './constants';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Dashboard from './components/Dashboard';
import Login from './components/Login';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CHAT);
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load persistence data on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('syyed_logs');
    const savedUsers = localStorage.getItem('syyed_users');
    
    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    } else {
      setLogs(INITIAL_LOGS.map(l => ({ ...l, userEmail: 'system@syyed.gpt' })));
    }

    if (savedUsers) {
      setRegisteredUsers(JSON.parse(savedUsers));
    }
  }, []);

  // Save logs and users whenever they change
  useEffect(() => {
    if (logs.length > 0) {
      localStorage.setItem('syyed_logs', JSON.stringify(logs));
    }
    if (registeredUsers.length > 0) {
      localStorage.setItem('syyed_users', JSON.stringify(registeredUsers));
    }
  }, [logs, registeredUsers]);

  const handleLogin = (email: string) => {
    const newUser: User = {
      email,
      loginTime: Date.now(),
      sessionId: `SESS-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    };
    setUser(newUser);
    
    setRegisteredUsers(prev => {
      if (!prev.includes(email)) return [...prev, email];
      return prev;
    });
    
    const loginLog: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      sessionId: newUser.sessionId,
      userEmail: email,
      action: 'Authenticated Session Started',
      status: 'allowed'
    };
    setLogs(prev => [loginLog, ...prev]);
  };

  const handleSendMessage = async (text: string, attachments: Attachment[]) => {
    if (!user || (!text.trim() && attachments.length === 0)) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: text,
      timestamp: Date.now(),
      attachments: attachments.length > 0 ? attachments : undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    const promptLog: LogEntry = {
      id: (Date.now() + 1).toString(),
      timestamp: new Date().toISOString(),
      sessionId: user.sessionId,
      userEmail: user.email,
      action: `Architect Prompt (${attachments.length} attachments)`,
      status: 'allowed'
    };
    setLogs(prev => [promptLog, ...prev]);

    try {
      const responseText = await gemini.chat(messages, text, attachments);
      const assistantMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: Role.ASSISTANT,
        content: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const clearHistory = () => {
    setMessages([]);
    if (user) {
      const log: LogEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        sessionId: user.sessionId,
        userEmail: user.email,
        action: 'History Purged',
        status: 'allowed'
      };
      setLogs(prev => [log, ...prev]);
    }
    setIsSidebarOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
    setMessages([]);
    setViewMode(ViewMode.CHAT);
    setIsSidebarOpen(false);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[#09090b] text-[#e4e4e7] overflow-hidden selection:bg-blue-500/30 font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        user={user}
        viewMode={viewMode} 
        setViewMode={(mode) => {
          setViewMode(mode);
          setIsSidebarOpen(false);
        }} 
        clearHistory={clearHistory}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-br from-[#09090b] to-[#0c0c0e]">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none"></div>
        
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between px-6 py-4 bg-white/5 backdrop-blur-md border-b border-white/5 z-30">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
                </svg>
             </div>
             <span className="text-sm font-black tracking-tighter text-white">SYYED GPT</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
          </button>
        </div>

        {viewMode === ViewMode.CHAT ? (
          <ChatWindow 
            messages={messages} 
            isTyping={isTyping} 
            onSendMessage={handleSendMessage} 
          />
        ) : (
          <Dashboard logs={logs} currentUser={user} registeredUsers={registeredUsers} />
        )}
      </main>
    </div>
  );
};

export default App;
