import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';
import { DigitalEnvelope } from './DigitalEnvelope';
import { FireworksCanvas } from './FireworksCanvas';

interface UnlockCeremonyProps {
  onComplete: () => void;
}

const RING_SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 16;
  return {
    id: i,
    x: Math.cos(angle) * 190,
    y: Math.sin(angle) * 190,
    color: i % 3 === 0 ? '#F7E1B5' : i % 2 === 0 ? '#F4A992' : '#9FD5E8',
  };
});

export function UnlockCeremony({ onComplete }: UnlockCeremonyProps) {
  const [phase, setPhase] = useState<'3' | '2' | '1' | 'midnight' | 'open' | 'fade'>('3');
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Empty dependency array ensures parent countdown ticks NEVER reset the 3 -> 2 -> 1 timers!
  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase('2'), 820));
    timers.push(window.setTimeout(() => setPhase('1'), 1640));
    timers.push(
      window.setTimeout(() => {
        setPhase('midnight');
        soundEngine.playStarChime();
      }, 2460)
    );
    timers.push(
      window.setTimeout(() => {
        setPhase('open');
        soundEngine.playEnvelopeOpen();
      }, 3300)
    );
    timers.push(window.setTimeout(() => setPhase('fade'), 5000));
    timers.push(window.setTimeout(() => onCompleteRef.current(), 5700));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const isCounting = phase === '3' || phase === '2' || phase === '1';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'fade' ? 0 : 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#040B14]"
    >
      {/* Drifting sapphire & rose aurora */}
      <div
        aria-hidden="true"
        className="animate-aurora-ocean pointer-events-none absolute -inset-24"
        style={{
          background:
            'radial-gradient(circle at 35% 40%, rgba(20,94,126,0.38) 0%, transparent 50%), radial-gradient(circle at 68% 60%, rgba(244,169,146,0.22) 0%, transparent 48%)',
        }}
      />

      <FireworksCanvas
        active={phase === 'midnight' || phase === 'open' || phase === 'fade'}
        intensity="celebration"
        className="absolute inset-0 h-full w-full"
      />

      {/* Expanding shockwave rings on each beat */}
      <motion.div
        key={`ring-${phase}`}
        aria-hidden="true"
        initial={{ scale: 0.25, opacity: 0.8 }}
        animate={{ scale: isCounting ? 4.8 : 7.2, opacity: 0 }}
        transition={{ duration: isCounting ? 0.78 : 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute h-40 w-40 rounded-full border-2"
        style={{
          borderColor:
            phase === '2' ? '#F4A992' : phase === '1' ? '#9FD5E8' : '#F7E1B5',
        }}
      />

      {/* Radial sparkle burst on 12:00 / open */}
      {(phase === 'midnight' || phase === 'open') && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {RING_SPARKS.map((s) => (
            <motion.span
              key={s.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.5 }}
              animate={{ x: s.x, y: s.y, opacity: 0, scale: 1.5 }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: s.color,
                boxShadow: `0 0 18px ${s.color}`,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <AnimatePresence mode="wait">
          {isCounting ? (
            <motion.div
              key={phase}
              initial={{ scale: 0.35, opacity: 0, rotate: -6 }}
              animate={{ scale: 1.12, opacity: 1, rotate: 0 }}
              exit={{ scale: 1.95, opacity: 0, rotate: 6 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <span
                className="font-display text-[9rem] sm:text-[12rem] font-semibold leading-none"
                style={{
                  color: phase === '2' ? '#F4A992' : phase === '1' ? '#9FD5E8' : '#F7E1B5',
                  textShadow:
                    phase === '2'
                      ? '0 0 70px rgba(244,169,146,0.75)'
                      : phase === '1'
                        ? '0 0 70px rgba(159,213,232,0.75)'
                        : '0 0 70px rgba(232,196,138,0.75)',
                }}
              >
                {phase}
              </span>
            </motion.div>
          ) : phase === 'midnight' ? (
            <motion.div
              key="midnight-flash"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.05, opacity: 1 }}
              exit={{ scale: 1.35, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <p className="font-display text-6xl sm:text-8xl font-semibold text-[#F7E1B5]"
                style={{ textShadow: '0 0 65px rgba(247,225,181,0.75)' }}
              >
                12:00
              </p>
              <p className="font-hand mt-3 text-3xl sm:text-4xl text-[#F4A992]">
                Happy New Year 2027
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="open-reveal"
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <h2 className="font-display text-4xl sm:text-6xl font-medium text-[#FAF5EC]">
                Happy New Year 2027
              </h2>

              <div className="mt-12">
                <DigitalEnvelope
                  isOpen
                  isLocked={false}
                  sealText="2027"
                  size="lg"
                  ariaLabel="Opening envelope"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
