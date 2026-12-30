import { motion } from 'framer-motion';
import { getRelativeDirectionLabel } from '../utils/geo';

interface DirectionArrowProps {
  /** Signed angle delta in [-180, 180]: 0 = ahead, +90 = right, -90 = left */
  relativeAngleDeg: number;
  arrived: boolean;
  sensorAvailable: boolean;
}

/**
 * High-contrast, compass-coupled SVG directional arrow for Live Camera Navigation.
 */
export function DirectionArrow({
  relativeAngleDeg,
  arrived,
  sensorAvailable,
}: DirectionArrowProps) {
  const label = arrived ? 'You Have Arrived' : getRelativeDirectionLabel(relativeAngleDeg);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-cyan-400/35 bg-navy-950/55 shadow-glow backdrop-blur-md">
        {/* Outer compass tick ring */}
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full opacity-70" aria-hidden="true">
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(34,211,238,0.25)" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="6"
              x2="60"
              y2={deg % 90 === 0 ? '14' : '10'}
              stroke={deg === 0 ? '#22d3ee' : 'rgba(148,163,184,0.6)'}
              strokeWidth={deg % 90 === 0 ? '2.5' : '1.5'}
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </svg>

        {arrived ? (
          <motion.div
            initial={{ scale: 0.7 }}
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/25 ring-2 ring-emerald-400"
          >
            <svg viewBox="0 0 24 24" className="h-11 w-11 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        ) : (
          <motion.div
            animate={{ rotate: relativeAngleDeg }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="flex items-center justify-center"
            aria-label={`Direction arrow pointing ${label}`}
          >
            <svg viewBox="0 0 64 64" className="h-20 w-20 drop-shadow-[0_0_16px_rgba(34,211,238,0.85)]">
              <path
                d="M32 6 L52 46 L32 37 L12 46 Z"
                fill="#22d3ee"
                stroke="#ecfeff"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        )}
      </div>

      <span
        className={`mt-2.5 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-md ${
          arrived
            ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
            : 'border-cyan-400/40 bg-navy-950/75 text-cyan-200'
        }`}
      >
        {label}
      </span>

      {!sensorAvailable && !arrived && (
        <span className="mt-1 text-[11px] text-amber-300/90">
          Compass sensor unavailable — showing relative route bearing
        </span>
      )}
    </div>
  );
}
