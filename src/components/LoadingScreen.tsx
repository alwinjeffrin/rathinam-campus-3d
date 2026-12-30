import { motion } from 'framer-motion';

export function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-950"
      role="status"
      aria-live="polite"
    >
      <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-cyan-400/15" />
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
        <svg viewBox="0 0 24 24" className="absolute h-7 w-7 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" strokeLinejoin="round" />
          <path d="M3 7l9 5 9-5M12 12v10" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="font-display text-xl font-bold tracking-tight text-white">
        Rathinam <span className="text-cyan-300">Campus 3D</span>
      </h1>
      <p className="mt-1.5 text-xs text-slate-400">
        Initializing interactive 3D campus model &amp; pedestrian graph…
      </p>
    </motion.div>
  );
}
