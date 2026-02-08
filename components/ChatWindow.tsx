
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Role, Attachment } from '../types';
import { jsPDF } from "jspdf";

interface ChatWindowProps {
  messages: Message[];
  isTyping: boolean;
  onSendMessage: (text: string, attachments: Attachment[]) => void;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isTyping, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // INITIALIZE VOICE RECOGNITION
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  // VOICE RESPONSE LOGIC (TTS)
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === Role.ASSISTANT && !isTyping) {
      const utterance = new SpeechSynthesisUtterance(lastMessage.content);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      window.speechSynthesis.cancel(); // Stop any current speaking
      window.speechSynthesis.speak(utterance);
    }
  }, [messages, isTyping]);

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleExportPDF = async (message: Message) => {
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    let cursorY = 20;
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("SYYED GPT ARCHITECT EXPORT", margin, 10);
    doc.text(new Date(message.timestamp).toLocaleString(), pageWidth - margin - 40, 10);
    doc.setDrawColor(230);
    doc.line(margin, 12, pageWidth - margin, 12);
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(message.role.toUpperCase(), margin, 18);
    doc.setFontSize(11);
    doc.setTextColor(0);
    const lines = doc.splitTextToSize(message.content, pageWidth - (margin * 2));
    doc.text(lines, margin, 25);
    cursorY = 25 + (lines.length * 7);
    if (message.attachments) {
      for (const att of message.attachments) {
        if (att.type === 'image') {
          if (cursorY + 100 > doc.internal.pageSize.getHeight()) { doc.addPage(); cursorY = 20; }
          try {
            const format = att.mimeType.split('/')[1].toUpperCase();
            doc.addImage(att.content, format as any, margin, cursorY, 180, 120);
            cursorY += 130;
          } catch (e) { console.error(e); }
        } else if (att.type === 'code' || att.type === 'file') {
          if (cursorY + 40 > doc.internal.pageSize.getHeight()) { doc.addPage(); cursorY = 20; }
          doc.setFontSize(9);
          doc.text("[FILE: " + att.name + "]", margin, cursorY);
          cursorY += 5;
          doc.setFont("courier", "normal");
          const codeLines = doc.splitTextToSize(att.content, pageWidth - (margin * 2));
          doc.text(codeLines, margin, cursorY);
          cursorY += (codeLines.length * 5) + 10;
        }
      }
    }
    doc.save("SYYED-Export-" + message.id + ".pdf");
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = (event) => {
              setAttachments(prev => [...prev, {
                type: 'image',
                name: "screenshot-" + Date.now() + ".png",
                content: event.target?.result as string,
                mimeType: blob.type,
                size: blob.size
              }]);
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const type = file.type.startsWith('image/') ? 'image' : 'file';
        setAttachments(prev => [...prev, {
          type,
          name: file.name,
          content: event.target?.result as string,
          mimeType: file.type,
          size: file.size
        }]);
      };
      if (file.type.startsWith('image/')) reader.readAsDataURL(file);
      else reader.readAsText(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => setAttachments(prev => prev.filter((_, i) => i !== index));

  const handleSend = () => {
    if (!inputText.trim() && attachments.length === 0) return;
    onSendMessage(inputText, attachments);
    setInputText('');
    setAttachments([]);
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-12 lg:px-24 py-8 md:py-12 space-y-8 md:space-y-10 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-4xl mx-auto py-10">
            <div className="relative group mb-8 md:mb-12">
              <div className="absolute -inset-6 md:-inset-10 bg-blue-600/10 rounded-full blur-[60px] md:blur-[80px] opacity-40 group-hover:opacity-100 transition-opacity duration-1000"></div>
              <div className="relative w-24 h-24 md:w-32 md:h-32 bg-[#0c0c0e] border border-white/5 rounded-[2.5rem] md:rounded-[3.5rem] flex items-center justify-center shadow-[0_0_50px_-12px_rgba(59,130,246,0.2)]">
                 <svg className="w-12 h-12 md:w-16 md:h-16 text-blue-500 relative z-10 transition-transform duration-700 group-hover:rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" /><path d="M12 22V12" /><path d="M12 12L3 7" /><path d="M12 12l9-5" /><circle cx="12" cy="12" r="2" className="fill-blue-500/20"></circle>
                 </svg>
              </div>
            </div>
            <div className="space-y-3 mb-10 md:mb-16">
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase">SYYED GPT <span className="text-blue-600">ARCHITECT</span></h2>
              <p className="text-zinc-500 font-bold uppercase tracking-[0.2em] md:tracking-[0.4em] text-[8px] md:text-[10px]">Professional Grade Software Intelligence</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 w-full">
              {[
                { title: "Infinite Context", desc: "Send up to 7,000+ lines of raw code for line-by-line review.", icon: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" },
                { title: "Logic Verification", desc: "Identify race conditions and memory leaks with senior architect precision.", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { title: "Visual Blueprint", desc: "Bridge Figma designs and codebase with instant UX audit reports.", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" }
              ].map((card, idx) => (
                <div key={idx} className="bg-[#0c0c0e]/40 border border-white/5 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] text-left backdrop-blur-md group hover:border-blue-500/30 transition-all duration-500">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600/10 rounded-xl md:rounded-2xl flex items-center justify-center text-blue-500 mb-4 md:mb-6">
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} /></svg>
                  </div>
                  <h4 className="font-black text-white text-[10px] md:text-xs uppercase tracking-widest mb-2 md:mb-3">{card.title}</h4>
                  <p className="text-zinc-500 text-xs md:text-[13px] leading-relaxed font-medium">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === Role.USER ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[95%] md:max-w-[85%] rounded-[1.5rem] md:rounded-[2rem] ${m.role === Role.USER ? 'bg-[#121214] border border-white/5 p-5 md:p-6 text-zinc-100 shadow-xl' : 'bg-transparent text-zinc-200 w-full'}`}>
              <div className="flex items-center gap-3 mb-4 md:mb-5 px-1">
                {m.role === Role.ASSISTANT && (
                  <div className="w-7 h-7 md:w-8 md:h-8 bg-blue-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                    <svg className="w-3 h-3 md:w-4 md:h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" /></svg>
                  </div>
                )}
                <span className="text-[9px] md:text-[10px] font-black tracking-[0.1em] md:tracking-[0.2em] text-white/90 uppercase truncate">{m.role === Role.USER ? 'You' : 'SYYED GPT Architect'}</span>
                <div className="ml-auto flex items-center gap-2">
                  <button onClick={() => handleExportPDF(m)} className="p-1.5 md:p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-colors flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    <span className="text-[9px] font-black uppercase tracking-widest hidden md:inline">PDF</span>
                  </button>
                  <button onClick={() => navigator.clipboard.writeText(m.content)} className="p-1.5 md:p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                  </button>
                </div>
              </div>
              {m.attachments && m.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 md:gap-3 mb-4">
                  {m.attachments.map((att, i) => (
                    <div key={i} className="relative group rounded-xl md:rounded-2xl overflow-hidden border border-white/5 bg-black shadow-2xl max-w-full">
                      {att.type === 'image' ? <img src={att.content} alt="Attachment" className="max-h-60 md:max-h-72 w-full object-contain" /> : (
                        <div className="p-3 md:p-5 flex items-center gap-3 md:gap-4">
                           <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-500/10 rounded-lg md:rounded-xl flex items-center justify-center text-blue-500">
                            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                           </div>
                           <div className="text-left overflow-hidden">
                             <p className="text-xs md:text-sm font-black text-white truncate max-w-[150px] md:max-w-[200px]">{att.name}</p>
                             <p className="text-[9px] md:text-[10px] text-zinc-600 uppercase font-black tracking-widest">{formatSize(att.size)}</p>
                           </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-[15px] px-0.5 prose prose-invert max-w-none font-medium overflow-x-auto">{m.content}</div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start animate-in fade-in duration-300">
             <div className="flex items-center gap-3 md:gap-4 bg-[#121214] border border-white/5 px-4 md:px-6 py-3 md:py-4 rounded-[1.5rem] md:rounded-[2rem] shadow-xl">
               <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                 <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                 <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
               </div>
               <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em] md:tracking-[0.2em] text-zinc-400">SYYED GPT is typing...</span>
             </div>
          </div>
        )}
      </div>

      <div className="px-4 md:px-12 lg:px-24 pb-6 md:pb-10 pt-2">
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#121214] border border-white/5 rounded-[1.5rem] md:rounded-[2.5rem] p-2 md:p-3 shadow-2xl focus-within:border-blue-500/30 focus-within:shadow-blue-500/5 transition-all relative">
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 p-2 mb-2 bg-black/40 rounded-xl md:rounded-[1.5rem] border border-white/5">
                {attachments.map((att, i) => (
                  <div key={i} className="relative bg-[#1a1a1c] border border-white/5 pl-3 pr-1.5 py-1.5 md:py-2.5 rounded-lg flex items-center gap-2">
                    <span className="max-w-[100px] md:max-w-[140px] truncate text-[10px] text-zinc-300 font-black tracking-tight uppercase">{att.name}</span>
                    <button onClick={() => removeAttachment(i)} className="p-1 hover:bg-red-500/20 hover:text-red-400 text-zinc-600 rounded-md transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-end gap-1 md:gap-2 px-1">
              <button onClick={() => fileInputRef.current?.click()} className="p-3 md:p-4 text-zinc-600 hover:text-blue-500 transition-all hover:scale-110"><svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg></button>
              <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileChange} />
              <button onClick={toggleVoice} className={`p-3 md:p-4 transition-all hover:scale-110 ${isListening ? 'text-red-500 animate-pulse' : 'text-zinc-600 hover:text-blue-500'}`}>
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              </button>
              <textarea
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={isListening ? "Listening..." : "Paste code or prompt..."}
                className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-zinc-700 text-sm md:text-[16px] py-3 md:py-4 px-1 md:px-2 resize-none max-h-32 md:max-h-48 scrollbar-hide font-medium leading-relaxed"
              />
              <button onClick={handleSend} disabled={!inputText.trim() && attachments.length === 0} className={`p-3 md:p-4 rounded-xl md:rounded-2xl transition-all ${inputText.trim() || attachments.length > 0 ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-xl shadow-blue-500/20' : 'text-zinc-800 cursor-not-allowed opacity-50'}`}>
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;