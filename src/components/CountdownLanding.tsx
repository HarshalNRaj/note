import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useRef, useState } from 'react';
import { DigitalEnvelope } from './DigitalEnvelope';
import { FireworksCanvas } from './FireworksCanvas';

interface CountdownLandingProps {
  remainingMs: number;
  canOpenNow: boolean;
  friendName: string;
  onOpenEnvelope: () => void;
}

const LANTERNS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 5.6) % 92)}%`,
  delay: (i % 6) * 0.8,
  duration: 7.5 + (i % 4) * 2.1,
  size: i % 3 === 0 ? 7.5 : 4.5,
  color: i % 3 === 0 ? '#F7E1B5' : i % 2 === 0 ? '#F4A992' : '#9FD5E8',
}));

function splitRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    { label: 'DAYS', value: pad(days) },
    { label: 'HOURS', value: pad(hours) },
    { label: 'MINUTES', value: pad(minutes) },
    { label: 'SECONDS', value: pad(seconds) },
  ];
}

export function CountdownLanding({
  remainingMs,
  canOpenNow,
  friendName,
  onOpenEnvelope,
}: CountdownLandingProps) {
  const [lockedNoteVisible, setLockedNoteVisible] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const hideTimerRef = useRef<number | null>(null);
  const units = splitRemaining(remainingMs);

  const handleEnvelopeClick = () => {
    if (canOpenNow) {
      onOpenEnvelope();
    } else {
      setLockedNoteVisible(true);
      setShakeTick((n) => n + 1);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => setLockedNoteVisible(false), 3200);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-8 text-center">
      {/* Distant gentle fireworks sparkling across the countdown sky */}
      <FireworksCanvas
        active
        intensity="gentle"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-45"
      />

      {/* Drifting sapphire-teal & rose aurora waves */}
      <div
        aria-hidden="true"
        className="animate-aurora-ocean pointer-events-none fixed -inset-24 z-0"
        style={{
          background:
            'radial-gradient(circle at 24% 26%, rgba(18,96,128,0.36) 0%, transparent 48%), radial-gradient(circle at 76% 74%, rgba(244,169,146,0.22) 0%, transparent 46%)',
        }}
      />

      {/* Rising glowing floating sky lanterns */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {LANTERNS.map((l) => (
          <motion.span
            key={l.id}
            className="absolute -bottom-6 rounded-full"
            style={{
              left: l.left,
              width: l.size,
              height: l.size,
              backgroundColor: l.color,
              boxShadow: `0 0 20px ${l.color}`,
            }}
            animate={{
              y: [0, -920],
              x: [0, l.id % 2 === 0 ? 32 : -32, l.id % 2 === 0 ? -14 : 14],
              opacity: [0, 0.78, 0.55, 0],
            }}
            transition={{
              duration: l.duration,
              repeat: Infinity,
              delay: l.delay,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <main className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-[11px] sm:text-xs font-medium tracking-[0.28em] text-[#E8C48A]"
        >
          THE 12:00 TIME CAPSULE
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="mt-2 inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-[#A9BFCE]"
        >
          <Lock className="h-3 w-3 text-[#E8C48A]" />
          <span>Opens at midnight · January 1, 2027</span>
        </motion.p>

        {/* Sleek animated countdown bar with corner diamond sparkles */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.16 }}
          className="glass-ocean relative mt-4 inline-flex items-center gap-3 sm:gap-5 rounded-2xl px-5 py-3 sm:px-8 sm:py-4"
        >
          <span
            aria-hidden="true"
            className="animate-diamond pointer-events-none absolute -top-1.5 -left-1.5 h-3 w-3 bg-[#F7E1B5]"
            style={{ clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)' }}
          />
          <span
            aria-hidden="true"
            className="animate-diamond pointer-events-none absolute -bottom-1.5 -right-1.5 h-3 w-3 bg-[#F4A992]"
            style={{
              animationDelay: '1.3s',
              clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
            }}
          />

          {units.map((u, idx) => (
            <div key={u.label} className="flex items-center gap-3 sm:gap-5">
              <div className="flex flex-col items-center min-w-[42px] sm:min-w-[54px]">
                <motion.span
                  key={`${u.label}-${u.value}`}
                  initial={{ y: -8, opacity: 0.35, scale: 1.12 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display tabular-nums text-2xl sm:text-4xl leading-none font-medium text-[#F7E1B5]"
                  style={{ textShadow: '0 0 24px rgba(232,196,138,0.45)' }}
                >
                  {u.value}
                </motion.span>
                <span className="mt-1.5 text-[9px] sm:text-[10px] tracking-[0.2em] text-[#9BB4C5]">
                  {u.label}
                </span>
              </div>
              {idx < units.length - 1 && (
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.15, 0.95] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="font-display text-xl text-[#E8C48A] -mt-3"
                >
                  :
                </motion.span>
              )}
            </div>
          ))}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="font-display animate-text-shimmer text-balance mt-8 max-w-2xl text-[clamp(2.3rem,5.4vw,4rem)] font-medium leading-[1.06]"
        >
          Before the year changes, there’s something I want you to know...
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.4 }}
          className="font-hand mt-4 text-3xl sm:text-[2.3rem] text-[#F4A992]"
          style={{ textShadow: '0 0 26px rgba(244,169,146,0.45)' }}
        >
          To my dear {friendName}
        </motion.p>

        {/* Floating Glowing Sealed Envelope with expanding pulse rings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-10 sm:mt-12 animate-float"
        >
          <span
            aria-hidden="true"
            className="animate-pulse-ring pointer-events-none absolute top-1/2 left-1/2 h-44 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E8C48A]/40"
          />
          <span
            aria-hidden="true"
            className="animate-pulse-ring pointer-events-none absolute top-1/2 left-1/2 h-44 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F4A992]/35"
            style={{ animationDelay: '1.8s' }}
          />
          <motion.div
            key={shakeTick}
            animate={shakeTick > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.45 }}
          >
            <DigitalEnvelope
              size="lg"
              isOpen={false}
              isLocked={!canOpenNow}
              showFrontLabel
              ariaLabel="Open envelope"
              onClick={handleEnvelopeClick}
            />
          </motion.div>

          {/* Floating locked pill overlapping bottom edge of the envelope */}
          <AnimatePresence>
            {lockedNoteVisible && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.95 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute -bottom-4 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full border border-[#E8C48A]/55 bg-[#061421]/92 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-[#FAF5EC] shadow-[0_12px_32px_rgba(0,0,0,0.72),0_0_24px_rgba(232,196,138,0.22)] backdrop-blur-md"
              >
                Patience ✨ Opens right at 12:00 AM on Jan 1, 2027
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
