'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  documentId: string;
  chatId?: string;
  initialMessages?: Message[];
  onChatCreated?: (chatId: string) => void;
}

const suggestedQuestions = [
  "Summarize the key concepts",
  "What are the main takeaways?",
  "Explain this in simpler terms",
  "Give me practice questions",
];

export function ChatInterface({ documentId, chatId: initialChatId, initialMessages = [], onChatCreated }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(initialChatId);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, chatId, message: userMessage.content }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      if (!chatId) {
        setChatId(data.data.chatId);
        onChatCreated?.(data.data.chatId);
      }

      setMessages((prev) => [...prev, {
        id: data.data.message.id,
        role: 'assistant',
        content: data.data.message.content,
        timestamp: new Date(data.data.message.timestamp),
      }]);
    } catch {
      setMessages((prev) => [...prev, {
        id: 'error',
        role: 'assistant',
        content: 'Something went wrong. Let me try again — just resend your question.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSuggestion(question: string) {
    setInput(question);
    setTimeout(() => {
      const form = inputRef.current?.closest('form');
      if (form) {
        setInput(question);
        handleSendWithMessage(question);
      }
    }, 100);
  }

  async function handleSendWithMessage(message: string) {
    if (!message.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, chatId, message: userMessage.content }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      if (!chatId) {
        setChatId(data.data.chatId);
        onChatCreated?.(data.data.chatId);
      }

      setMessages((prev) => [...prev, {
        id: data.data.message.id,
        role: 'assistant',
        content: data.data.message.content,
        timestamp: new Date(data.data.message.timestamp),
      }]);
    } catch {
      setMessages((prev) => [...prev, {
        id: 'error',
        role: 'assistant',
        content: 'Something went wrong. Let me try again — just resend your question.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/[0.06] mb-5"
            >
              <Sparkles size={24} className="text-indigo-400" />
            </motion.div>
            <motion.h3
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg font-semibold text-white"
            >
              Ask about your document
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-2 text-sm text-[#8B8B9E] max-w-sm"
            >
              I can explain concepts, answer questions, and help you understand your material deeply.
            </motion.p>

            {/* Suggested questions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 flex flex-wrap justify-center gap-2 max-w-md"
            >
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSuggestion(q)}
                  className="rounded-xl bg-white/[0.04] border border-white/[0.06] px-4 py-2 text-xs text-[#8B8B9E] hover:text-white hover:bg-white/[0.08] hover:border-white/[0.1] transition-all duration-200"
                >
                  {q}
                </button>
              ))}
            </motion.div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              {msg.role === 'assistant' && (
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/[0.06]">
                  <Sparkles size={13} className="text-indigo-400" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-indigo-500/90 text-white rounded-br-lg'
                    : 'bg-[#12121A] border border-white/[0.06] text-[#d4d4e0] rounded-bl-lg'
                )}
              >
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm prose-invert max-w-none prose-p:leading-relaxed prose-p:text-[#d4d4e0] prose-headings:text-white prose-strong:text-white prose-code:text-indigo-300 prose-code:bg-white/[0.06] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-xs">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === 'user' && (
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                  <User size={13} className="text-indigo-300" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/[0.06]">
              <Sparkles size={13} className="text-indigo-400" />
            </div>
            <div className="rounded-2xl rounded-bl-lg border border-white/[0.06] bg-[#12121A] px-5 py-4">
              <div className="flex items-center gap-1.5">
                <motion.span
                  className="h-1.5 w-1.5 rounded-full bg-indigo-400/80"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                />
                <motion.span
                  className="h-1.5 w-1.5 rounded-full bg-indigo-400/80"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                />
                <motion.span
                  className="h-1.5 w-1.5 rounded-full bg-indigo-400/80"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
                />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-white/[0.04] px-4 py-4">
        <form onSubmit={handleSend} className="relative">
          <div className="flex items-end gap-3 rounded-2xl bg-[#12121A] border border-white/[0.06] px-4 py-3 focus-within:border-indigo-500/30 transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask something..."
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-white placeholder-[#5C5C6F] outline-none leading-relaxed max-h-[120px]"
              disabled={loading}
            />
            <motion.button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-indigo-400 transition-colors flex-shrink-0"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
            >
              <Send size={14} />
            </motion.button>
          </div>
          <p className="mt-2 text-[10px] text-[#5C5C6F] text-center">
            Shift + Enter for new line
          </p>
        </form>
      </div>
    </div>
  );
}
