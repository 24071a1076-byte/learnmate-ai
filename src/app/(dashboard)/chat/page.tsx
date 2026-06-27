'use client';

import { Suspense } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { MessageSquare, Trash2, FileText, Plus, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

interface ChatHistoryItem {
  _id: string;
  title: string;
  documentTitle: string;
  createdAt: string;
}

interface DocumentItem {
  _id: string;
  title: string;
}

function ChatPageContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const docId = searchParams.get('doc');

  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<string>(docId || '');
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(!!docId);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchHistory();
      fetchDocuments();
    }
  }, [user]);

  async function fetchHistory() {
    try {
      const res = await fetch('/api/chat/history');
      const data = await res.json();
      if (data.success) setChatHistory(data.data);
    } catch {
      console.error('Failed to fetch chat history');
    } finally {
      setLoading(false);
    }
  }

  async function fetchDocuments() {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success) setDocuments(data.data);
    } catch {
      console.error('Failed to fetch documents');
    }
  }

  async function deleteChat(id: string) {
    try {
      const res = await fetch(`/api/chat/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setChatHistory((prev) => prev.filter((c) => c._id !== id));
        toast.success('Chat deleted');
      }
    } catch {
      toast.error('Failed to delete chat');
    }
  }

  function startNewChat() {
    if (!selectedDoc) {
      toast.error('Select a document first');
      return;
    }
    setShowChat(true);
  }

  if (authLoading || !user) return <PageSkeleton />;

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-4 px-6 lg:px-8 mx-auto max-w-7xl">
      {/* Sidebar */}
      <div className="w-72 flex-shrink-0 hidden lg:flex flex-col gap-4 py-2">
        <div className="space-y-3">
          <select
            value={selectedDoc}
            onChange={(e) => { setSelectedDoc(e.target.value); setShowChat(false); }}
            className="w-full rounded-xl bg-[#12121A] border border-white/[0.06] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/30 transition-colors appearance-none cursor-pointer"
          >
            <option value="" className="bg-[#12121A]">Select a document</option>
            {documents.map((doc) => (
              <option key={doc._id} value={doc._id} className="bg-[#12121A]">
                {doc.title}
              </option>
            ))}
          </select>

          <motion.button
            onClick={startNewChat}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-500/10 border border-indigo-500/[0.15] py-2.5 text-sm font-medium text-indigo-300 hover:bg-indigo-500/[0.15] transition-all"
          >
            <Plus size={14} />
            New chat
          </motion.button>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto space-y-1.5 mt-2">
          <p className="text-[10px] uppercase tracking-wider text-[#5C5C6F] font-medium px-1 mb-2">History</p>
          {chatHistory.length === 0 && !loading && (
            <p className="text-xs text-[#5C5C6F] px-1">No conversations yet</p>
          )}
          {chatHistory.map((chat) => (
            <div
              key={chat._id}
              className="group flex items-center gap-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] px-3 py-2.5 hover:bg-white/[0.04] hover:border-white/[0.08] transition-all cursor-pointer"
            >
              <MessageSquare size={13} className="text-[#5C5C6F] flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium text-[#d4d4e0]">{chat.title}</p>
                <p className="truncate text-[10px] text-[#5C5C6F] mt-0.5">{chat.documentTitle}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteChat(chat._id); }}
                className="opacity-0 group-hover:opacity-100 flex h-6 w-6 items-center justify-center rounded-md text-[#5C5C6F] hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col rounded-2xl bg-[#12121A] border border-white/[0.06] overflow-hidden">
        {showChat && selectedDoc ? (
          <ChatInterface
            documentId={selectedDoc}
            onChatCreated={() => fetchHistory()}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/[0.06] mx-auto mb-5">
                <Sparkles size={24} className="text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Chat with your documents</h3>
              <p className="mt-2 text-sm text-[#8B8B9E] max-w-sm">
                Select a document above and start a conversation. Ask questions, get explanations, and deepen your understanding.
              </p>
              {documents.length === 0 && (
                <Link href="/documents">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-6 flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/[0.08] px-4 py-2.5 text-sm text-[#8B8B9E] hover:text-white hover:bg-white/[0.1] transition-all mx-auto"
                  >
                    <FileText size={14} />
                    Upload a document first
                  </motion.button>
                </Link>
              )}

              {/* Mobile document selector */}
              <div className="mt-6 lg:hidden space-y-3 max-w-xs mx-auto">
                <select
                  value={selectedDoc}
                  onChange={(e) => setSelectedDoc(e.target.value)}
                  className="w-full rounded-xl bg-[#0A0A0F] border border-white/[0.06] px-4 py-2.5 text-sm text-white outline-none"
                >
                  <option value="">Select a document</option>
                  {documents.map((doc) => (
                    <option key={doc._id} value={doc._id}>{doc.title}</option>
                  ))}
                </select>
                <button
                  onClick={startNewChat}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-500 py-2.5 text-sm font-medium text-white"
                >
                  <Plus size={14} />
                  Start chat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChatPageContent />
    </Suspense>
  );
}
