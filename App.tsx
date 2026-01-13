
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Role } from './types';
import { geminiService } from './services/geminiService';
import MessageBubble from './components/MessageBubble';
import { Send, Sparkles, Sun, Moon } from 'lucide-react';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('nexus-theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello, I am Nexus. How can I assist you today?',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    localStorage.setItem('nexus-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior,
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMessage]);

    try {
      let fullContent = '';
      const stream = geminiService.sendMessageStream(messages, userMessage.content);
      
      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === assistantMessageId 
              ? { ...msg, content: fullContent } 
              : msg
          )
        );
      }
    } catch (error) {
      console.error('Error in chat:', error);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === assistantMessageId 
            ? { ...msg, content: 'Neural link failed. Retry transmission.' } 
            : msg
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className={`flex flex-col h-screen max-w-4xl mx-auto transition-colors duration-500 overflow-hidden ${
      theme === 'dark' ? 'bg-[#050505] text-[#ffffff]' : 'bg-[#ffffff] text-[#111111]'
    }`}>
      {/* Header - Compact and Minimal */}
      <header className={`flex items-center justify-between px-6 py-4 border-b transition-colors duration-500 z-30 ${
        theme === 'dark' ? 'bg-[#050505]/90 border-white/5' : 'bg-white/90 border-black/5'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-500 transform hover:scale-110 ${
            theme === 'dark' ? 'bg-white text-black' : 'bg-black text-white'
          }`}>
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-black tracking-tighter uppercase leading-none">Nexus</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className={`text-[8px] uppercase tracking-[0.2em] font-bold opacity-50 ${
                theme === 'dark' ? 'text-white' : 'text-black'
              }`}>Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className={`p-2 transition-all rounded-lg border flex items-center justify-center ${
              theme === 'dark' 
                ? 'text-white bg-white/5 border-white/5 hover:bg-white/10' 
                : 'text-black bg-black/5 border-black/5 hover:bg-black/10'
            }`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Chat Area - Spacious and Clean */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-8 sm:px-12 space-y-10 scroll-smooth"
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} theme={theme} />
        ))}
        {isTyping && messages[messages.length-1].content === '' && (
           <div className="flex justify-start">
             <div className={`px-4 py-3 rounded-xl border ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'}`}>
                <div className="flex space-x-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'dark' ? 'bg-white/30' : 'bg-black/30'}`}></div>
                  <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'dark' ? 'bg-white/30' : 'bg-black/30'}`} style={{ animationDelay: '150ms' }}></div>
                  <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'dark' ? 'bg-white/30' : 'bg-black/30'}`} style={{ animationDelay: '300ms' }}></div>
                </div>
             </div>
           </div>
        )}
      </main>

      {/* Input Area - Minimal Sharp Design */}
      <footer className="p-6 sm:p-10 relative z-10 bg-transparent">
        <div className="max-w-3xl mx-auto">
          <form 
            onSubmit={handleSendMessage}
            className={`group relative flex items-end gap-3 p-2 border transition-all duration-300 ${
              theme === 'dark' 
                ? 'bg-[#0c0c0c] border-white/10 rounded-lg focus-within:border-white/30' 
                : 'bg-white border-black/5 rounded-lg focus-within:border-black/40'
            }`}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="System prompt..."
              className={`flex-1 px-3 py-3 bg-transparent outline-none resize-none border-none ring-0 focus:ring-0 text-[15px] font-medium leading-relaxed max-h-40 min-h-[48px] ${
                theme === 'dark' ? 'text-white placeholder-white/20' : 'text-black placeholder-black/20'
              }`}
              style={{ height: 'auto' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className={`p-3 rounded-md transition-all flex items-center justify-center ${
                input.trim() && !isTyping 
                  ? (theme === 'dark' ? 'bg-white text-black' : 'bg-black text-white')
                  : (theme === 'dark' ? 'bg-white/5 text-white/10' : 'bg-black/5 text-black/10')
              }`}
            >
              <Send size={18} strokeWidth={2.5} />
            </button>
          </form>
          <div className="text-center mt-6">
             <span className={`text-[9px] font-black tracking-[0.4em] uppercase opacity-20 ${
                theme === 'dark' ? 'text-white' : 'text-black'
              }`}>
                Neural Link v3.1
              </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
