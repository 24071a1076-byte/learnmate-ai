'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { PageSkeleton } from '@/components/ui/Skeleton';
import {
  FileText,
  Brain,
  Layers,
  ClipboardList,
  Plus,
  ArrowRight,
  Flame,
  TrendingUp,
  Sparkles,
  BookOpen,
  Target,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';

interface DocumentItem {
  _id: string;
  title: string;
  fileName: string;
  fileType: string;
  createdAt: string;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return 'Late night session';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Burning the midnight oil';
}

function getMotivationalQuote(): string {
  const quotes = [
    "Small steps compound. You're building something.",
    "The fact that you showed up today matters.",
    "Consistency beats intensity. Keep going.",
    "Your future self will thank you for this session.",
    "Learning is the only thing the mind never exhausts.",
    "You don't have to be perfect. Just be present.",
  ];
  const dayIndex = new Date().getDate() % quotes.length;
  return quotes[dayIndex];
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) fetchDocuments();
  }, [user]);

  async function fetchDocuments() {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success) setDocuments(data.data);
    } catch {
      console.error('Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || !user) return <PageSkeleton />;

  const firstName = user.name.split(' ')[0];
  const greeting = getGreeting();
  const quote = getMotivationalQuote();

  return (
    <div className="mx-auto max-w-6xl px-6 lg:px-8 space-y-10">
      {/* Hero — Personalized greeting */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#12121A] via-[#15152B] to-[#12121A] border border-white/[0.04] p-8 lg:p-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/[0.05] rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-500/[0.04] rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className="text-sm text-[#8B8B9E] font-medium">{greeting}</p>
              <h1 className="text-3xl lg:text-4xl font-bold text-white mt-1 tracking-tight">
                {firstName} 👋
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
              className="text-[#8B8B9E] text-sm max-w-md leading-relaxed"
            >
              {documents.length > 0
                ? `You have ${documents.length} document${documents.length > 1 ? 's' : ''} in your study library. Ready to continue learning?`
                : "Your study desk is ready. Upload your first document to get started."
              }
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center gap-6"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] px-5 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10">
                <Flame size={18} className="text-orange-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">{documents.length}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#5C5C6F] font-medium">Documents</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] px-5 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10">
                <Target size={18} className="text-indigo-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">{Math.min(documents.length * 3, 15)}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#5C5C6F] font-medium">Study Sets</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Motivation — subtle, not in your face */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="flex items-center gap-3 px-1"
      >
        <Sparkles size={13} className="text-indigo-400/60" />
        <p className="text-sm text-[#5C5C6F] italic">{quote}</p>
      </motion.div>

      {/* Continue Learning — instant resume */}
      {documents.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <BookOpen size={16} className="text-[#8B8B9E]" />
              <h2 className="text-base font-semibold text-white">Continue Learning</h2>
            </div>
            <Link
              href="/documents"
              className="flex items-center gap-1 text-xs text-[#5C5C6F] hover:text-indigo-400 transition-colors"
            >
              View all <ChevronRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Featured document — larger */}
            {documents[0] && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="md:col-span-2"
              >
                <Link href={`/documents/${documents[0]._id}`}>
                  <div className="group relative h-full rounded-2xl bg-gradient-to-br from-indigo-500/[0.08] via-[#12121A] to-violet-500/[0.06] border border-white/[0.06] p-6 transition-all duration-500 hover:border-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/[0.05]">
                    <div className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight size={14} className="text-white" />
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                        <FileText size={20} className="text-indigo-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-lg font-semibold text-white truncate">{documents[0].title}</p>
                        <p className="text-sm text-[#5C5C6F] mt-1">
                          {documents[0].fileType.toUpperCase()} · Added {new Date(documents[0].createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-500/10 border border-purple-500/10 px-3 py-1.5 text-xs text-purple-300 font-medium">
                        <Brain size={11} /> Summary
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 font-medium">
                        <Layers size={11} /> Flashcards
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/10 px-3 py-1.5 text-xs text-amber-300 font-medium">
                        <ClipboardList size={11} /> Quiz
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}

            {/* Secondary documents — stacked */}
            <div className="flex flex-col gap-4">
              {documents.slice(1, 3).map((doc, i) => (
                <motion.div
                  key={doc._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
                >
                  <Link href={`/documents/${doc._id}`}>
                    <div className="group rounded-2xl bg-[#12121A] border border-white/[0.06] p-5 transition-all duration-300 hover:border-white/[0.1] hover:bg-[#14141F]">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04]">
                          <FileText size={15} className="text-[#8B8B9E]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{doc.title}</p>
                          <p className="text-xs text-[#5C5C6F] mt-0.5">
                            {new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <ChevronRight size={14} className="text-[#5C5C6F] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* AI Study Insights + Quick Actions — Asymmetric */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Insights — takes more space */}
        <div className="lg:col-span-3 rounded-2xl bg-[#12121A] border border-white/[0.06] p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <TrendingUp size={15} className="text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Study Insights</h3>
          </div>

          {documents.length > 0 ? (
            <div className="space-y-4">
              <InsightRow
                icon={<Brain size={14} className="text-purple-400" />}
                text="You have summaries ready for all your documents"
                tag="Available"
                tagColor="purple"
              />
              <InsightRow
                icon={<Layers size={14} className="text-emerald-400" />}
                text="Flashcards can boost retention by 40%"
                tag="Try it"
                tagColor="emerald"
              />
              <InsightRow
                icon={<ClipboardList size={14} className="text-amber-400" />}
                text="Test yourself with quizzes to reinforce learning"
                tag="Recommended"
                tagColor="amber"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Sparkles size={24} className="text-[#5C5C6F] mb-3" />
              <p className="text-sm text-[#8B8B9E]">Upload documents to unlock AI insights</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/documents">
            <motion.div
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="rounded-2xl bg-gradient-to-br from-indigo-500/[0.12] to-violet-500/[0.08] border border-indigo-500/[0.15] p-6 transition-all duration-300 hover:border-indigo-500/30 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20">
                  <Plus size={18} className="text-indigo-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Upload Document</p>
                  <p className="text-xs text-[#8B8B9E] mt-0.5">PDF, DOCX or text files</p>
                </div>
              </div>
            </motion.div>
          </Link>

          <Link href="/chat">
            <motion.div
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="rounded-2xl bg-[#12121A] border border-white/[0.06] p-6 transition-all duration-300 hover:border-white/[0.1] cursor-pointer mt-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                  <MessageSquare size={18} className="text-[#8B8B9E]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Ask LearnMate</p>
                  <p className="text-xs text-[#8B8B9E] mt-0.5">Chat with your documents</p>
                </div>
              </div>
            </motion.div>
          </Link>
        </div>
      </section>

      {/* All Documents — only if more than 3 */}
      {documents.length > 3 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-white">All Documents</h2>
            <span className="text-xs text-[#5C5C6F]">{documents.length} total</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {documents.slice(3, 9).map((doc, i) => (
              <motion.div
                key={doc._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Link href={`/documents/${doc._id}`}>
                  <div className="group rounded-xl bg-[#12121A] border border-white/[0.06] p-4 transition-all duration-300 hover:border-white/[0.1]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.04]">
                        <FileText size={14} className="text-[#8B8B9E]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{doc.title}</p>
                        <p className="text-[11px] text-[#5C5C6F] mt-0.5">
                          {doc.fileType.toUpperCase()} · {new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Empty state — beautiful and encouraging */}
      {!loading && documents.length === 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/[0.06]">
              <FileText size={32} className="text-[#5C5C6F]" />
            </div>
            <div className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/30">
              <Plus size={12} className="text-indigo-300" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-white mt-6">Start your study journey</h3>
          <p className="text-sm text-[#8B8B9E] mt-2 max-w-sm">
            Upload a document and LearnMate will generate summaries, flashcards, and quizzes tailored to your material.
          </p>
          <Link href="/documents">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-indigo-400"
            >
              <Plus size={16} />
              Upload your first document
            </motion.button>
          </Link>
        </motion.section>
      )}
    </div>
  );
}

function InsightRow({ icon, text, tag, tagColor }: { icon: React.ReactNode; text: string; tag: string; tagColor: string }) {
  const colorMap: Record<string, string> = {
    purple: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  };

  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/[0.02] border border-white/[0.04] px-4 py-3">
      <div className="flex-shrink-0">{icon}</div>
      <p className="flex-1 text-sm text-[#8B8B9E]">{text}</p>
      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${colorMap[tagColor]}`}>
        {tag}
      </span>
    </div>
  );
}
