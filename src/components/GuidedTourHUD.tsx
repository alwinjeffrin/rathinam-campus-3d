import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, X } from 'lucide-react';
import type { TourStop } from '../types/campus';

interface GuidedTourHUDProps {
  stops: TourStop[];
  currentIndex: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onJumpTo: (index: number) => void;
  onExit: () => void;
}

export function GuidedTourHUD({
  stops,
  currentIndex,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
  onJumpTo,
  onExit,
}: GuidedTourHUDProps) {
  const stop = stops[currentIndex];
  if (!stop) return null;

  const progress = ((currentIndex + 1) / stops.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      className="pointer-events-auto mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-400/35 bg-navy-900/95 shadow-glass backdrop-blur-xl"
      role="region"
      aria-label="Guided virtual tour controls"
    >
      {/* Top Progress Bar */}
      <div className="h-1 w-full bg-white/10">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-400 to-teal-400"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>

      <div className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300 ring-1 ring-cyan-400/30">
                Stop {currentIndex + 1} of {stops.length}
              </span>
              <span className="hidden items-center gap-1 text-[11px] text-amber-200/90 sm:flex">
                <Sparkles className="h-3 w-3" /> {stop.highlightFact}
              </span>
            </div>
            <h3 className="mt-1.5 font-display text-base font-bold text-white sm:text-lg">
              {stop.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {stop.narration}
            </p>
          </div>
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit guided tour"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Controls & Dots */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {stops.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onJumpTo(idx)}
                aria-label={`Jump to stop ${idx + 1}: ${s.title}`}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIndex
                    ? 'w-6 bg-cyan-400'
                    : idx < currentIndex
                      ? 'w-2 bg-teal-400/60 hover:bg-teal-300'
                      : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Auto-Play
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={currentIndex >= stops.length - 1}
              className="flex items-center gap-1 rounded-xl bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-navy-950 transition hover:bg-cyan-400 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
