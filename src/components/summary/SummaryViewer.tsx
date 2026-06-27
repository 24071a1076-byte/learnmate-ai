'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { BookOpen, Lightbulb, AlertCircle, CheckCircle } from 'lucide-react';

interface SummaryViewerProps {
  summary: string;
  loading?: boolean;
}

export function SummaryViewer({ summary, loading }: SummaryViewerProps) {
  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div className="space-y-3">
          <div className="h-5 w-36 rounded-lg bg-white/[0.04] animate-pulse" />
          <div className="h-3 w-full rounded-md bg-white/[0.03] animate-pulse" />
          <div className="h-3 w-5/6 rounded-md bg-white/[0.03] animate-pulse" />
          <div className="h-3 w-4/5 rounded-md bg-white/[0.03] animate-pulse" />
        </div>
        <div className="space-y-3">
          <div className="h-5 w-44 rounded-lg bg-white/[0.04] animate-pulse" />
          <div className="h-3 w-full rounded-md bg-white/[0.03] animate-pulse" />
          <div className="h-3 w-3/4 rounded-md bg-white/[0.03] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-4">
          <BookOpen size={24} className="text-[#5C5C6F]" />
        </div>
        <p className="text-[#8B8B9E] text-sm">No summary generated yet</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="p-6 lg:p-8"
    >
      <div className="prose prose-invert prose-sm max-w-none">
        <ReactMarkdown
          components={{
            h1: ({ children }) => (
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-white mt-0 mb-6 tracking-tight"
              >
                {children}
              </motion.h1>
            ),
            h2: ({ children }) => (
              <div className="mt-10 mb-5 flex items-center gap-3">
                <div className="h-6 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500" />
                <h2 className="text-lg font-semibold text-white m-0">
                  {children}
                </h2>
              </div>
            ),
            h3: ({ children }) => (
              <h3 className="text-base font-medium text-indigo-300 mt-6 mb-3 flex items-center gap-2">
                <Lightbulb size={14} className="text-indigo-400/70" />
                {children}
              </h3>
            ),
            strong: ({ children }) => (
              <strong className="text-white font-semibold">{children}</strong>
            ),
            li: ({ children }) => (
              <li className="text-[#b4b4c8] leading-relaxed pl-1 my-1.5">
                {children}
              </li>
            ),
            p: ({ children }) => (
              <p className="text-[#b4b4c8] leading-[1.8] mb-4 text-sm">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="space-y-1 my-4 list-none pl-0">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="space-y-2 my-4 pl-0 list-none counter-reset-item">
                {children}
              </ol>
            ),
            blockquote: ({ children }) => (
              <div className="my-5 rounded-xl bg-indigo-500/[0.06] border border-indigo-500/[0.12] px-5 py-4 not-italic">
                <div className="flex items-start gap-3">
                  <AlertCircle size={16} className="text-indigo-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-indigo-200/80 leading-relaxed [&>p]:m-0">
                    {children}
                  </div>
                </div>
              </div>
            ),
            code: ({ children, className }) => {
              const isBlock = className?.includes('language-');
              if (isBlock) {
                return (
                  <div className="my-5 rounded-xl bg-[#0d0d14] border border-white/[0.06] overflow-hidden">
                    <div className="px-4 py-2 border-b border-white/[0.04] flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-white/[0.08]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/[0.08]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/[0.08]" />
                      </div>
                    </div>
                    <pre className="p-4 overflow-x-auto">
                      <code className="text-xs text-indigo-200 font-mono">{children}</code>
                    </pre>
                  </div>
                );
              }
              return (
                <code className="text-xs text-indigo-300 bg-indigo-500/[0.1] border border-indigo-500/[0.15] px-1.5 py-0.5 rounded-md font-mono">
                  {children}
                </code>
              );
            },
            hr: () => (
              <div className="my-8 flex items-center gap-3">
                <div className="flex-1 h-px bg-white/[0.06]" />
                <div className="flex gap-1">
                  <span className="h-1 w-1 rounded-full bg-white/[0.15]" />
                  <span className="h-1 w-1 rounded-full bg-white/[0.1]" />
                  <span className="h-1 w-1 rounded-full bg-white/[0.06]" />
                </div>
                <div className="flex-1 h-px bg-white/[0.06]" />
              </div>
            ),
            table: ({ children }) => (
              <div className="my-5 overflow-hidden rounded-xl border border-white/[0.06]">
                <table className="w-full text-sm">
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th className="bg-white/[0.04] px-4 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider border-b border-white/[0.06]">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="px-4 py-2.5 text-sm text-[#b4b4c8] border-b border-white/[0.04]">
                {children}
              </td>
            ),
          }}
        >
          {summary}
        </ReactMarkdown>
      </div>
    </motion.div>
  );
}
