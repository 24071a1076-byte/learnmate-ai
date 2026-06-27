'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Shuffle, Check, Eye } from 'lucide-react';

interface FlashcardData {
  id: string;
  question: string;
  answer: string;
}

interface FlashcardViewerProps {
  flashcards: FlashcardData[];
}

export function FlashcardViewer({ flashcards }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState(0);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [shuffled, setShuffled] = useState(false);
  const [cards, setCards] = useState(flashcards);

  const current = cards[currentIndex];
  const progress = ((currentIndex + 1) / cards.length) * 100;

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  function next() {
    if (currentIndex < cards.length - 1) {
      setDirection(1);
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((i) => i + 1), 100);
    }
  }

  function prev() {
    if (currentIndex > 0) {
      setDirection(-1);
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((i) => i - 1), 100);
    }
  }

  function reset() {
    setIsFlipped(false);
    setCurrentIndex(0);
    setMastered(new Set());
  }

  function shuffleCards() {
    const shuffledCards = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffledCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShuffled(!shuffled);
  }

  function markMastered() {
    const newMastered = new Set(mastered);
    if (newMastered.has(current.id)) {
      newMastered.delete(current.id);
    } else {
      newMastered.add(current.id);
    }
    setMastered(newMastered);
  }

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(y * -8);
    rotateY.set(x * 8);
  }, [rotateX, rotateY]);

  const handleMouseLeave = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
  }, [rotateX, rotateY]);

  if (!flashcards.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-4">
          <Layers size={24} className="text-[#5C5C6F]" />
        </div>
        <p className="text-[#8B8B9E] text-sm">No flashcards generated yet</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 py-4">
      {/* Progress bar */}
      <div className="w-full max-w-lg space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#8B8B9E] font-medium">
            Card {currentIndex + 1} of {cards.length}
          </span>
          <span className="text-indigo-400 font-medium">
            {mastered.size} mastered
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          />
        </div>
      </div>

      {/* Card */}
      <div
        className="perspective-1000 w-full max-w-lg cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -60, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
          >
            <motion.div
              className="relative h-80 w-full"
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.7, type: 'spring', stiffness: 80, damping: 20 }}
              style={{
                transformStyle: 'preserve-3d',
                rotateX,
                rotateY: useTransform(rotateY, (v) => v + (isFlipped ? 180 : 0)),
              }}
            >
              {/* Front */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1a1a2e] via-[#16162a] to-[#1a1a2e] p-8 shadow-2xl shadow-black/30"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="absolute top-5 left-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-400/70">
                    Question
                  </span>
                </div>

                {mastered.has(current.id) && (
                  <div className="absolute top-5 right-5">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500/30">
                      <Check size={10} className="text-emerald-400" />
                    </div>
                  </div>
                )}

                <p className="text-center text-lg font-medium text-white leading-relaxed max-w-sm">
                  {current.question}
                </p>

                <div className="absolute bottom-5 flex items-center gap-1.5 text-[#5C5C6F]">
                  <Eye size={11} />
                  <span className="text-[11px]">Tap to reveal</span>
                </div>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1a2e1a] via-[#162a1a] to-[#1a2e1e] p-8 shadow-2xl shadow-black/30"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="absolute top-5 left-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400/70">
                    Answer
                  </span>
                </div>

                <p className="text-center text-base text-[#d4d4e0] leading-relaxed max-w-sm">
                  {current.answer}
                </p>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={prev}
          disabled={currentIndex === 0}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#8B8B9E] hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          onClick={markMastered}
          className={`flex h-10 items-center gap-2 rounded-xl px-4 border text-sm font-medium transition-all ${
            mastered.has(current.id)
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-white/[0.04] border-white/[0.06] text-[#8B8B9E] hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <Check size={14} />
          {mastered.has(current.id) ? 'Mastered' : 'Mark mastered'}
        </button>

        <button
          onClick={shuffleCards}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#8B8B9E] hover:text-white hover:bg-white/[0.08] transition-all"
        >
          <Shuffle size={15} />
        </button>

        <button
          onClick={reset}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#8B8B9E] hover:text-white hover:bg-white/[0.08] transition-all"
        >
          <RotateCcw size={15} />
        </button>

        <button
          onClick={next}
          disabled={currentIndex === cards.length - 1}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#8B8B9E] hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Dot indicators */}
      <div className="flex gap-1.5 flex-wrap justify-center max-w-sm">
        {cards.map((card, i) => (
          <button
            key={card.id}
            onClick={() => { setIsFlipped(false); setDirection(i > currentIndex ? 1 : -1); setCurrentIndex(i); }}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === currentIndex
                ? 'w-6 bg-indigo-500'
                : mastered.has(card.id)
                ? 'w-2 bg-emerald-500/60'
                : 'w-2 bg-white/[0.15] hover:bg-white/30'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Layers({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
  );
}
