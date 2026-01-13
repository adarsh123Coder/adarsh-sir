
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import { Copy, Check, Heart, Terminal } from 'lucide-react';

interface CodeBlockProps {
  children: string;
  language?: string;
  theme: 'light' | 'dark';
}

const CodeBlock: React.FC<CodeBlockProps> = ({ children, language, theme }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`group relative my-6 rounded-md overflow-hidden border-2 transition-all ${
      theme === 'dark' ? 'bg-[#000] border-white/5' : 'bg-[#0f172a] border-black/5'
    }`}>
      <div className={`flex items-center justify-between px-4 py-2 text-[10px] font-black uppercase tracking-widest ${
        theme === 'dark' ? 'bg-white/5 text-white/30 border-b border-white/5' : 'bg-white/5 text-white/40 border-b border-white/5'
      }`}>
        <div className="flex items-center gap-1.5">
          <Terminal size={10} />
          <span>{language || 'code'}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 transition-all hover:text-white"
        >
          {copied ? (
            <span className="text-emerald-400">DONE</span>
          ) : (
            <span>COPY</span>
          )}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="font-mono text-[13px] text-[#e2e8f0] leading-relaxed">
          <code>{children.trim()}</code>
        </pre>
      </div>
    </div>
  );
};

interface MessageBubbleProps {
  message: Message;
  theme: 'light' | 'dark';
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, theme }) => {
  const isUser = message.role === 'user';
  const isDark = theme === 'dark';
  const [liked, setLiked] = useState(false);

  if (!message.content && !isUser) return null;

  return (
    <div className={`flex w-full animate-in fade-in slide-in-from-bottom-2 duration-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[90%] md:max-w-[80%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`relative px-6 py-4 transition-all duration-300 ${
          isUser 
            ? (isDark 
                ? 'bg-white text-black rounded-lg rounded-tr-none' 
                : 'bg-black text-white rounded-lg rounded-tr-none shadow-md')
            : (isDark
                ? 'bg-[#0c0c0c] border border-white/5 text-[#f0f0f0] rounded-lg rounded-tl-none'
                : 'bg-[#fafafa] border border-black/5 text-[#111111] rounded-lg rounded-tl-none')
        }`}>
          <div className="text-[14px] leading-relaxed markdown-container font-medium tracking-tight">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline ? (
                    <CodeBlock 
                      language={match ? match[1] : ''} 
                      theme={theme}
                    >
                      {String(children).replace(/\n$/, '')}
                    </CodeBlock>
                  ) : (
                    <code className={`px-1.5 py-0.5 rounded font-mono text-xs font-bold ${
                      isDark ? 'bg-white/10 text-white' : 'bg-black/10 text-black'
                    }`} {...props}>
                      {children}
                    </code>
                  );
                },
                p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc ml-4 mb-4 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal ml-4 mb-4 space-y-1">{children}</ol>,
                h1: ({ children }) => <h1 className="text-xl font-black mb-4 mt-2">{children}</h1>,
                h2: ({ children }) => <h2 className="text-lg font-black mb-3 mt-2">{children}</h2>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
          
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-current/5 gap-4">
            <span className={`text-[8px] font-black tracking-widest uppercase opacity-30`}>
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            
            {!isUser && message.content && (
              <button 
                onClick={() => setLiked(!liked)}
                className={`transition-all transform active:scale-125 ${
                  liked ? 'text-rose-500 opacity-100' : 'text-gray-400 opacity-20 hover:opacity-100'
                }`}
              >
                <Heart size={12} fill={liked ? "currentColor" : "none"} strokeWidth={3} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
