'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Trophy, ChevronRight, ChevronLeft, RotateCcw, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuizViewerProps {
  questions: QuizQuestion[];
}

interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  answers: { questionId: string; selected: number; correct: boolean }[];
}

export function QuizViewer({ questions }: QuizViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [direction, setDirection] = useState(1);

  const current = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const hasAnswered = selectedAnswers[current?.id] !== undefined;

  function selectOption(optionIndex: number) {
    if (showFeedback) return;
    setSelectedAnswers((prev) => ({ ...prev, [current.id]: optionIndex }));
    setShowFeedback(true);

    setTimeout(() => {
      setShowFeedback(false);
      if (currentIndex < questions.length - 1) {
        setDirection(1);
        setCurrentIndex((i) => i + 1);
      }
    }, 1500);
  }

  function next() {
    if (currentIndex < questions.length - 1) {
      setDirection(1);
      setShowFeedback(false);
      setCurrentIndex((i) => i + 1);
    }
  }

  function prev() {
    if (currentIndex > 0) {
      setDirection(-1);
      setShowFeedback(false);
      setCurrentIndex((i) => i - 1);
    }
  }

  function submit() {
    const answers = questions.map((q) => ({
      questionId: q.id,
      selected: selectedAnswers[q.id] ?? -1,
      correct: selectedAnswers[q.id] === q.correctAnswer,
    }));

    const correctAnswers = answers.filter((a) => a.correct).length;
    const percentage = Math.round((correctAnswers / questions.length) * 100);

    setResult({ totalQuestions: questions.length, correctAnswers, percentage, answers });
    setSubmitted(true);
  }

  function retry() {
    setSelectedAnswers({});
    setSubmitted(false);
    setResult(null);
    setCurrentIndex(0);
    setShowFeedback(false);
  }

  if (!questions.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-4">
          <Zap size={24} className="text-[#5C5C6F]" />
        </div>
        <p className="text-[#8B8B9E] text-sm">No quiz generated yet</p>
      </div>
    );
  }

  if (submitted && result) {
    return <QuizResults result={result} questions={questions} selectedAnswers={selectedAnswers} onRetry={retry} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-4">
      {/* Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#8B8B9E]">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-xs text-[#5C5C6F]">
            {Object.keys(selectedAnswers).length} answered
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          />
        </div>
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentIndex}
          custom={direction}
          initial={{ opacity: 0, x: direction * 40, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: direction * -40, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
          className="rounded-2xl bg-[#12121A] border border-white/[0.06] p-8"
        >
          <h3 className="text-lg font-medium text-white leading-relaxed mb-8">
            {current.question}
          </h3>

          <div className="space-y-3">
            {current.options.map((option, optIdx) => {
              const isSelected = selectedAnswers[current.id] === optIdx;
              const isCorrect = optIdx === current.correctAnswer;
              const showResult = showFeedback && hasAnswered;

              let stateClass = 'border-white/[0.06] bg-white/[0.02] text-[#d4d4e0] hover:border-white/[0.12] hover:bg-white/[0.04]';
              if (showResult && isCorrect) {
                stateClass = 'border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-300';
              } else if (showResult && isSelected && !isCorrect) {
                stateClass = 'border-red-500/30 bg-red-500/[0.08] text-red-300';
              } else if (isSelected && !showResult) {
                stateClass = 'border-indigo-500/30 bg-indigo-500/[0.08] text-indigo-300';
              }

              return (
                <motion.button
                  key={optIdx}
                  onClick={() => !hasAnswered && selectOption(optIdx)}
                  disabled={hasAnswered}
                  className={cn(
                    'w-full rounded-xl border p-4 text-left text-sm font-medium transition-all duration-300',
                    stateClass,
                    !hasAnswered && 'cursor-pointer',
                    hasAnswered && 'cursor-default'
                  )}
                  whileHover={!hasAnswered ? { scale: 1.01 } : undefined}
                  whileTap={!hasAnswered ? { scale: 0.99 } : undefined}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-all',
                      showResult && isCorrect ? 'border-emerald-500/50 bg-emerald-500/20' :
                      showResult && isSelected && !isCorrect ? 'border-red-500/50 bg-red-500/20' :
                      isSelected ? 'border-indigo-500/50 bg-indigo-500/20' :
                      'border-white/[0.1] bg-white/[0.03]'
                    )}>
                      {showResult && isCorrect ? <CheckCircle size={13} /> :
                       showResult && isSelected && !isCorrect ? <XCircle size={13} /> :
                       String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="flex-1">{option}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Explanation — shown after answer */}
          <AnimatePresence>
            {showFeedback && hasAnswered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 overflow-hidden"
              >
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.04] px-5 py-4">
                  <p className="text-xs text-[#8B8B9E] leading-relaxed">
                    {current.explanation}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={prev}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-[#8B8B9E] hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        {currentIndex === questions.length - 1 && Object.keys(selectedAnswers).length === questions.length ? (
          <motion.button
            onClick={submit}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-colors"
          >
            Finish Quiz
            <Trophy size={15} />
          </motion.button>
        ) : (
          <button
            onClick={next}
            disabled={currentIndex === questions.length - 1}
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-[#8B8B9E] hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            Next
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

function QuizResults({
  result,
  questions,
  selectedAnswers,
  onRetry,
}: {
  result: QuizResult;
  questions: QuizQuestion[];
  selectedAnswers: Record<string, number>;
  onRetry: () => void;
}) {
  const getMessage = () => {
    if (result.percentage >= 90) return { text: "Outstanding. You've mastered this.", emoji: '🎯' };
    if (result.percentage >= 70) return { text: "Solid understanding. A few areas to revisit.", emoji: '💪' };
    if (result.percentage >= 50) return { text: "Good start. Review the missed concepts.", emoji: '📖' };
    return { text: "This material needs more time. That's okay.", emoji: '🌱' };
  };

  const message = getMessage();

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-4">
      {/* Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="text-center py-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
          className="inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-white/[0.08] mb-6"
        >
          <span className="text-4xl">{message.emoji}</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <AnimatedScore value={result.percentage} />
            <span className="text-2xl font-bold text-[#8B8B9E]">%</span>
          </div>
          <p className="text-sm text-[#8B8B9E]">
            {result.correctAnswers} of {result.totalQuestions} correct
          </p>
          <p className="text-sm text-[#5C5C6F] mt-2 italic">{message.text}</p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={onRetry}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/[0.08] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1] transition-all"
        >
          <RotateCcw size={14} />
          Try again
        </motion.button>
      </motion.div>

      {/* Review */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-white px-1">Review</h3>
        {questions.map((q, i) => {
          const userAnswer = selectedAnswers[q.id];
          const isCorrect = userAnswer === q.correctAnswer;
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="rounded-xl bg-[#12121A] border border-white/[0.06] p-5"
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg flex-shrink-0 mt-0.5',
                  isCorrect ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'
                )}>
                  {isCorrect ? <CheckCircle size={13} className="text-emerald-400" /> : <XCircle size={13} className="text-red-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{q.question}</p>
                  <div className="mt-3 space-y-1.5">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={cn(
                          'rounded-lg px-3 py-2 text-xs',
                          optIdx === q.correctAnswer && 'bg-emerald-500/[0.06] text-emerald-300 border border-emerald-500/[0.15]',
                          optIdx === userAnswer && optIdx !== q.correctAnswer && 'bg-red-500/[0.06] text-red-300 border border-red-500/[0.15] line-through opacity-70',
                          optIdx !== q.correctAnswer && optIdx !== userAnswer && 'text-[#5C5C6F]'
                        )}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-[#8B8B9E] leading-relaxed">{q.explanation}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function AnimatedScore({ value }: { value: number }) {
  return (
    <motion.span
      className="text-5xl font-bold text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      {value}
    </motion.span>
  );
}
