import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';

interface DigitalEnvelopeProps {
  isOpen?: boolean;
  isLocked?: boolean;
  showFrontLabel?: boolean;
  sealText?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  ariaLabel?: string;
}

const BURST_PETALS = Array.from({ length: 18 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 18 + (i % 2 === 0 ? 0.08 : -0.06);
  const dist = 100 + (i % 3) * 34;
  return {
    id: i,
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist - 24,
    size: i % 3 === 0 ? 9 : 6,
    color: i % 4 === 0 ? '#FFF6DE' : i % 3 === 0 ? '#E8C48A' : i % 2 === 0 ? '#F4A992' : '#9FD5E8',
  };
});

export function DigitalEnvelope({
  isOpen = false,
  isLocked = false,
  showFrontLabel = false,
  sealText = '2027',
  size = 'lg',
  onClick,
  ariaLabel = 'Open digital envelope',
}: DigitalEnvelopeProps) {
  const dimensions =
    size === 'sm'
      ? 'w-[210px] h-[136px]'
      : size === 'md'
        ? 'w-[270px] h-[176px]'
        : 'w-[290px] sm:w-[344px] h-[186px] sm:h-[214px]';

  const isInteractive = typeof onClick === 'function';

  return (
    <div className="relative flex flex-col items-center">
      {/* Warm champagne & sapphire-teal aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-14 rounded-full transition-opacity duration-700 ${
          isOpen ? 'opacity-100 scale-110' : 'animate-aura opacity-70'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(232,196,138,0.28) 0%, rgba(28,92,126,0.24) 45%, transparent 72%)',
        }}
      />

      {/* Dual counter-rotating celestial orbit rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-7 rounded-full border border-[#E8C48A]/20 animate-spin-slow"
        style={{ borderStyle: 'dashed' }}
      >
        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#F7E1B5] shadow-[0_0_14px_#F7E1B5]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-11 rounded-full border border-[#9FD5E8]/12 animate-spin-reverse-slow"
      >
        <span className="absolute bottom-2 right-5 h-1.5 w-1.5 rounded-full bg-[#F4A992] shadow-[0_0_10px_#F4A992]" />
      </div>

      {/* Explosive star-petal burst when envelope opens */}
      <AnimatePresence>
        {isOpen && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40">
            {BURST_PETALS.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                animate={{
                  x: p.tx,
                  y: p.ty,
                  opacity: [1, 1, 0],
                  scale: [0.5, 1.3, 0.25],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-1/2 left-1/2 rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  boxShadow: `0 0 12px ${p.color}`,
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        whileHover={isInteractive ? { y: -6, scale: 1.025 } : undefined}
        whileTap={isInteractive ? { scale: 0.975 } : undefined}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className={`group shimmer-hover relative ${dimensions} ${
          isInteractive ? 'cursor-pointer' : 'cursor-default'
        } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C48A] rounded-xl`}
        style={{ perspective: '1200px' }}
      >
        {/* Outer sapphire-teal velvet envelope back */}
        <div
          className="absolute inset-0 rounded-xl shadow-[0_28px_72px_rgba(1,5,14,0.82),0_0_0_1px_rgba(232,196,138,0.42)]"
          style={{
            background:
              'linear-gradient(160deg, #123149 0%, #091b2c 58%, #050f1a 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-[5px] rounded-lg border border-[#E8C48A]/22" />

        {/* Rising Parchment Letter inside */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? { y: size === 'sm' ? -52 : -76, scale: 1.02, opacity: 1 }
              : { y: 4, scale: 0.95, opacity: 0 }
          }
          transition={{ duration: 0.85, delay: isOpen ? 0.2 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="paper-surface absolute inset-x-4 top-3 bottom-3 z-10 flex select-none flex-col items-center justify-center rounded-md px-4 text-center"
        >
          <span className="font-hand text-xl text-[#2d251d]">
            {isOpen ? 'Dear Vishrutha...' : ''}
          </span>
          {isOpen && (
            <>
              <span className="mt-1 h-px w-12 bg-[#bc904e]/50" />
              <span className="mt-1 text-[10px] tracking-[0.2em] text-[#7a6856]">
                2027
              </span>
            </>
          )}
        </motion.div>

        {/* Sapphire-teal envelope triangular folds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-xl overflow-hidden"
        >
          <svg viewBox="0 0 340 214" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="oceanEnvLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#123047" />
                <stop offset="100%" stopColor="#071522" />
              </linearGradient>
              <linearGradient id="oceanEnvRight" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#173a54" />
                <stop offset="100%" stopColor="#061420" />
              </linearGradient>
              <linearGradient id="oceanEnvBottom" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stopColor="#081a2b" />
                <stop offset="100%" stopColor="#122e44" />
              </linearGradient>
            </defs>
            <polygon points="0,0 175,116 0,214" fill="url(#oceanEnvLeft)" />
            <polygon points="340,0 165,116 340,214" fill="url(#oceanEnvRight)" />
            <polygon points="0,214 170,100 340,214" fill="url(#oceanEnvBottom)" />
            <polyline
              points="0,214 170,100 340,214"
              fill="none"
              stroke="rgba(232,196,138,0.34)"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Top 3D hinged flap */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ rotateX: isOpen ? 180 : 0 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[56%] origin-top"
          style={{ zIndex: isOpen ? 5 : 30, transformStyle: 'preserve-3d' }}
        >
          <svg
            viewBox="0 0 340 124"
            preserveAspectRatio="none"
            className="h-full w-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.48)]"
          >
            <defs>
              <linearGradient id="oceanEnvFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#19425f" />
                <stop offset="100%" stopColor="#0b2033" />
              </linearGradient>
            </defs>
            <path d="M 6 0 L 334 0 L 170 120 Z" fill="url(#oceanEnvFlap)" />
            <path
              d="M 6 0 L 170 120 L 334 0"
              fill="none"
              stroke="rgba(244,169,146,0.58)"
              strokeWidth="1.5"
            />
          </svg>
        </motion.div>

        {/* Heartbeat Rose-Champagne Wax Seal */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? { scale: 0.2, opacity: 0, rotate: 90 }
              : { scale: 1, opacity: 1, rotate: 0 }
          }
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute left-1/2 z-40 flex items-center justify-center rounded-full ${
            showFrontLabel ? 'top-[40%]' : 'top-[50%]'
          } ${isOpen ? '-translate-x-1/2 -translate-y-1/2' : 'animate-seal-heartbeat'} ${
            size === 'sm' ? 'h-11 w-11' : 'h-13 w-13 sm:h-14 sm:w-14'
          }`}
          style={{
            background:
              'radial-gradient(circle at 30% 26%, #fff1d6 0%, #e8c48a 38%, #d48976 82%, #7f4438 100%)',
            boxShadow:
              '0 10px 26px rgba(0,0,0,0.6), 0 0 32px rgba(244,169,146,0.5), inset 0 1px 2px rgba(255,250,235,0.75)',
          }}
        >
          <div className="flex h-[80%] w-[80%] items-center justify-center rounded-full border border-[#6e3d32]/35">
            {isLocked ? (
              <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-[#2a1c14]" strokeWidth={2.1} />
            ) : (
              <span className="font-display text-xs font-semibold tracking-wider text-[#261a12]">
                {sealText}
              </span>
            )}
          </div>
        </motion.div>

        {/* Reference-matched front caption inside sealed envelope */}
        {showFrontLabel && !isOpen && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-col items-center text-center">
            <span className="font-display text-lg sm:text-xl font-medium text-[#FAF5EC]">
              A Surprise Inside
            </span>
            <span className="font-hand text-base text-[#F4A992]">
              {isLocked ? 'Sealed until 12:00 AM' : 'Tap to open'}
            </span>
          </div>
        )}
      </motion.button>
    </div>
  );
}
