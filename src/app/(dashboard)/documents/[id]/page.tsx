'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { SummaryViewer } from '@/components/summary/SummaryViewer';
import { FlashcardViewer } from '@/components/flashcards/FlashcardViewer';
import { QuizViewer } from '@/components/quiz/QuizViewer';
import { ChatInterface } from '@/components/chat/ChatInterface';
import {
  FileText,
  Brain,
  Layers,
  ClipboardList,
  MessageSquare,
  ArrowLeft,
  Loader2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DocumentData {
  _id: string;
  title: string;
  fileName: string;
  fileType: string;
  summary: string;
  flashcards: { id: string; question: string; answer: string }[];
  quiz: { questions: { id: string; question: string; options: string[]; correctAnswer: number; explanation: string }[] };
  createdAt: string;
}

export default function DocumentDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [document, setDocument] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards' | 'quiz' | 'chat'>('summary');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && id) fetchDocument();
  }, [user, id]);

  async function fetchDocument() {
    try {
      const res = await fetch(`/api/documents/${id}`);
      const data = await res.json();
      if (data.success) setDocument(data.data);
      else toast.error('Document not found');
    } catch {
      toast.error('Failed to load document');
    } finally {
      setLoading(false);
    }
  }

  async function generateContent(type: 'summary' | 'flashcards' | 'quiz') {
    setGenerating(type);
    try {
      const res = await fetch(`/api/ai/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: id }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setDocument((prev) => {
        if (!prev) return prev;
        if (type === 'summary') return { ...prev, summary: data.data.summary };
        if (type === 'flashcards') return { ...prev, flashcards: data.data.flashcards };
        if (type === 'quiz') return { ...prev, quiz: data.data.quiz };
        return prev;
      });

      toast.success(`Generated successfully`);
      setActiveTab(type);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Failed to generate ${type}`);
    } finally {
      setGenerating(null);
    }
  }

  if (authLoading || !user || loading) return <PageSkeleton />;
  if (!document) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <FileText size={32} className="text-[#5C5C6F] mb-4" />
        <p className="text-[#8B8B9E]">Document not found</p>
      </div>
    );
  }

  const tabs = [
    { key: 'summary' as const, label: 'Summary', icon: Brain },
    { key: 'flashcards' as const, label: 'Flashcards', icon: Layers },
    { key: 'quiz' as const, label: 'Quiz', icon: ClipboardList },
    { key: 'chat' as const, label: 'Chat', icon: MessageSquare },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 lg:px-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <button
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#8B8B9E] hover:text-white hover:bg-white/[0.08] transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-semibold text-white truncate">{document.title}</h1>
          <p className="text-xs text-[#5C5C6F] mt-0.5">
            {document.fileType.toUpperCase()} · Uploaded {new Date(document.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
      </motion.div>

      {/* AI Generation actions */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        {[
          { type: 'summary' as const, label: 'Summary', desc: 'Key concepts & notes', icon: Brain, gradient: 'from-purple-500/[0.08] to-indigo-500/[0.04]', border: 'hover:border-purple-500/20', iconColor: 'text-purple-400', bgIcon: 'bg-purple-500/10' },
          { type: 'flashcards' as const, label: 'Flashcards', desc: 'Study cards for retention', icon: Layers, gradient: 'from-emerald-500/[0.08] to-teal-500/[0.04]', border: 'hover:border-emerald-500/20', iconColor: 'text-emerald-400', bgIcon: 'bg-emerald-500/10' },
          { type: 'quiz' as const, label: 'Quiz', desc: 'Test your knowledge', icon: ClipboardList, gradient: 'from-amber-500/[0.08] to-orange-500/[0.04]', border: 'hover:border-amber-500/20', iconColor: 'text-amber-400', bgIcon: 'bg-amber-500/10' },
        ].map((item) => {
          const hasContent = item.type === 'summary' ? !!document.summary :
            item.type === 'flashcards' ? document.flashcards?.length > 0 :
            document.quiz?.questions?.length > 0;

          return (
            <motion.button
              key={item.type}
              onClick={() => hasContent ? setActiveTab(item.type) : generateContent(item.type)}
              disabled={generating !== null}
              className={`relative flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-gradient-to-br ${item.gradient} p-4 text-left transition-all duration-300 ${item.border} disabled:opacity-50 group`}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bgIcon}`}>
                {generating === item.type ? (
                  <Loader2 size={17} className={`${item.iconColor} animate-spin`} />
                ) : (
                  <item.icon size={17} className={item.iconColor} />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  {hasContent ? item.label : `Generate ${item.label}`}
                </p>
                <p className="text-[11px] text-[#5C5C6F] mt-0.5">{item.desc}</p>
              </div>
              {hasContent && (
                <div className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500/30">
                  <Sparkles size={9} className="text-emerald-400" />
                </div>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-2xl bg-[#12121A] border border-white/[0.06] p-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
              activeTab === tab.key
                ? 'text-white'
                : 'text-[#5C5C6F] hover:text-[#8B8B9E]'
            }`}
          >
            {activeTab === tab.key && (
              <motion.div
                layoutId="doc-tab-active"
                className="absolute inset-0 rounded-xl bg-white/[0.06] border border-white/[0.06]"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <tab.icon size={14} />
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      {/* Content area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="min-h-[500px] rounded-2xl bg-[#12121A] border border-white/[0.06] overflow-hidden"
        >
          {activeTab === 'summary' && (
            document.summary ? (
              <SummaryViewer summary={document.summary} />
            ) : (
              <EmptyState
                icon={Brain}
                title="Generate a summary"
                description="AI will extract key concepts, important formulas, and create structured revision notes from your document."
                action={() => generateContent('summary')}
                actionLabel="Generate Summary"
                loading={generating === 'summary'}
              />
            )
          )}

          {activeTab === 'flashcards' && (
            document.flashcards?.length > 0 ? (
              <div className="p-6">
                <FlashcardViewer flashcards={document.flashcards} />
              </div>
            ) : (
              <EmptyState
                icon={Layers}
                title="Generate flashcards"
                description="Create study cards from your document. Flip through them to reinforce your understanding and boost retention."
                action={() => generateContent('flashcards')}
                actionLabel="Generate Flashcards"
                loading={generating === 'flashcards'}
              />
            )
          )}

          {activeTab === 'quiz' && (
            document.quiz?.questions?.length > 0 ? (
              <div className="p-6">
                <QuizViewer questions={document.quiz.questions} />
              </div>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title="Generate a quiz"
                description="Test yourself with AI-generated questions based on your document. Get instant feedback and explanations."
                action={() => generateContent('quiz')}
                actionLabel="Generate Quiz"
                loading={generating === 'quiz'}
              />
            )
          )}

          {activeTab === 'chat' && (
            <div className="h-[600px]">
              <ChatEmbed documentId={id} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ChatEmbed({ documentId }: { documentId: string }) {
  return <ChatInterface documentId={documentId} />;
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  loading,
}: {
  icon: typeof FileText;
  title: string;
  description: string;
  action: () => void;
  actionLabel: string;
  loading: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-5">
        <Icon size={26} className="text-[#5C5C6F]" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-[#8B8B9E] max-w-sm leading-relaxed">{description}</p>
      <motion.button
        onClick={action}
        disabled={loading}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-colors disabled:opacity-50"
      >
        {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
        {actionLabel}
      </motion.button>
    </div>
  );
}
