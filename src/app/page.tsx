'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { GraduationCap, ArrowRight, Brain, Layers, MessageSquare, ClipboardList, Sparkles } from 'lucide-react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const features = [
    { icon: Brain, title: 'AI Summaries', description: 'Structured key concepts, formulas, and revision notes from any document.' },
    { icon: Layers, title: 'Smart Flashcards', description: 'Interactive cards with 3D animations, mastery tracking, and shuffle mode.' },
    { icon: ClipboardList, title: 'Adaptive Quizzes', description: 'Auto-generated questions with instant feedback and detailed explanations.' },
    { icon: MessageSquare, title: 'Document Chat', description: 'Ask questions about your material and get contextual, cited answers.' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0F] relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-indigo-600/[0.04] blur-[150px]" />
        <div className="absolute bottom-1/4 left-1/4 h-[400px] w-[500px] rounded-full bg-violet-600/[0.03] blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 lg:px-12 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
            <GraduationCap size={16} className="text-white" />
          </div>
          <span className="text-base font-semibold text-white tracking-tight">LearnMate</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-[#8B8B9E] hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link href="/signup">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/[0.08] px-4 py-2 text-sm font-medium text-white hover:bg-white/[0.1] transition-all"
            >
              Get started
              <ArrowRight size={14} />
            </motion.button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10">
        <section className="flex flex-col items-center px-6 pt-24 pb-32 text-center lg:pt-36 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500/[0.08] border border-indigo-500/[0.15] px-4 py-1.5 mb-8"
          >
            <Sparkles size={12} className="text-indigo-400" />
            <span className="text-xs font-medium text-indigo-300">Powered by Gemini AI</span>
          </motion.div>

          <motion.h1
            className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-white md:text-5xl lg:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
          >
            Your personal{' '}
            <span className="text-gradient-accent">AI study companion</span>{' '}
            for deeper learning
          </motion.h1>

          <motion.p
            className="mt-6 max-w-xl text-base text-[#8B8B9E] leading-relaxed"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Upload your documents and transform them into summaries, flashcards, quizzes, and conversations. Built for students who study late and think deeply.
          </motion.p>

          <motion.div
            className="mt-10 flex items-center gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Link href="/signup">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-medium text-white shadow-xl shadow-indigo-500/20 hover:bg-indigo-400 transition-colors"
              >
                Start learning free
                <ArrowRight size={15} />
              </motion.button>
            </Link>
          </motion.div>
        </section>

        {/* Features */}
        <section className="px-6 pb-32 lg:px-12 max-w-6xl mx-auto">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.08, ease: [0.23, 1, 0.32, 1] }}
                className="rounded-2xl bg-[#12121A] border border-white/[0.06] p-6 transition-all duration-300 hover:border-white/[0.1] hover:bg-[#14141F] group"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/[0.08] border border-indigo-500/[0.1] text-indigo-400 group-hover:bg-indigo-500/[0.12] transition-colors">
                  <feature.icon size={20} />
                </div>
                <h3 className="text-sm font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm text-[#5C5C6F] leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer accent */}
        <section className="pb-16 text-center">
          <p className="text-xs text-[#5C5C6F]">
            Built for students who care about how they learn.
          </p>
        </section>
      </main>
    </div>
  );
}
