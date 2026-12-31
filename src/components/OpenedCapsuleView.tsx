import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useEffect } from 'react';
import type { FriendFull } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { FireworksCanvas } from './FireworksCanvas';
import { PolaroidCard } from './PolaroidCard';

interface OpenedCapsuleViewProps {
  friend: FriendFull | null;
  loading: boolean;
  errorMsg: string | null;
  onBack: () => void;
}

const FLOATING_EMBERS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${3 + ((i * 4.2) % 94)}%`,
  delay: (i % 6) * 0.55,
  duration: 4.5 + (i % 4) * 1.1,
  size: i % 3 === 0 ? 6 : 3.5,
  isHeart: i % 5 === 0,
}));

const CONFETTI_PETALS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${2 + ((i * 3.3) % 96)}%`,
  delay: (i % 8) * 0.1,
  duration: 3.4 + (i % 4) * 0.9,
  color: i % 4 === 0 ? '#F7E1B5' : i % 3 === 0 ? '#F4A992' : i % 2 === 0 ? '#9FD5E8' : '#FFF6E8',
  drift: (i % 2 === 0 ? 1 : -1) * (20 + (i % 4) * 16),
}));

const PHOTO_QUOTE = 'Unexpected friendships often become the best ones.';

const STAR_SHAPE =
  'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)';

export function OpenedCapsuleView({
  friend,
  loading,
  errorMsg,
  onBack,
}: OpenedCapsuleViewProps) {
  useEffect(() => {
    soundEngine.playEnvelopeOpen();
  }, []);

  // Interactive 3D tilt for Vishrutha's Polaroid frame
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 20,
  });

  const handlePhotoMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePhotoLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const paragraphs = (friend?.letter ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center overflow-x-clip px-4 pt-20 pb-24 sm:px-8 sm:pt-24">
      {/* Top-Left Back Arrow */}
      <motion.button
        type="button"
        onClick={onBack}
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        whileHover={{ x: -3, scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Go back"
        className="glass-ocean fixed top-4 left-4 sm:top-5 sm:left-6 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-wide text-[#FAF5EC] hover:border-[#E8C48A]/70 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 text-[#E8C48A]" />
        <span>Back</span>
      </motion.button>

      {/* Deep animated sapphire-teal & rose aurora waves */}
      <div
        aria-hidden="true"
        className="animate-aurora-ocean pointer-events-none fixed -inset-24 z-0"
        style={{
          background:
            'radial-gradient(circle at 18% 30%, rgba(22,102,136,0.38) 0%, transparent 50%), radial-gradient(circle at 82% 62%, rgba(244,169,146,0.24) 0%, transparent 48%), radial-gradient(circle at 50% 90%, rgba(232,196,138,0.14) 0%, transparent 45%)',
        }}
      />

      {/* Full celebratory background fireworks */}
      <FireworksCanvas
        active
        intensity="celebration"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-90"
      />

      {/* Opening Confetti / Petal Shower */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        {CONFETTI_PETALS.map((c) => (
          <motion.span
            key={c.id}
            initial={{ y: -24, x: 0, opacity: 1, rotate: 0 }}
            animate={{
              y: 960,
              x: c.drift,
              opacity: [1, 0.92, 0],
              rotate: 260 + c.id * 28,
            }}
            transition={{
              duration: c.duration,
              delay: c.delay,
              ease: 'easeOut',
            }}
            className="absolute top-0 h-3 w-1.5 rounded-full"
            style={{
              left: c.left,
              backgroundColor: c.color,
              boxShadow: `0 0 12px ${c.color}`,
            }}
          />
        ))}
      </div>

      {/* Continuous upward golden embers & delicate floating hearts */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {FLOATING_EMBERS.map((e) =>
          e.isHeart ? (
            <motion.span
              key={e.id}
              className="absolute bottom-0 text-sm select-none text-[#F4A992]"
              style={{
                left: e.left,
                textShadow: '0 0 14px rgba(244,169,146,0.9)',
              }}
              animate={{
                y: [0, -860],
                opacity: [0, 0.78, 0.45, 0],
                x: [0, e.id % 2 === 0 ? 28 : -28, 0],
                scale: [0.7, 1.15, 0.8],
              }}
              transition={{
                duration: e.duration + 2.2,
                repeat: Infinity,
                delay: e.delay,
                ease: 'easeInOut',
              }}
            >
              ♥
            </motion.span>
          ) : (
            <motion.span
              key={e.id}
              className="absolute bottom-0 rounded-full"
              style={{
                left: e.left,
                width: e.size,
                height: e.size,
                backgroundColor: e.id % 2 === 0 ? '#F7E1B5' : '#9FD5E8',
                boxShadow:
                  e.id % 2 === 0
                    ? '0 0 16px rgba(247,225,181,0.95)'
                    : '0 0 14px rgba(159,213,232,0.9)',
              }}
              animate={{
                y: [0, -880],
                opacity: [0, 0.8, 0.45, 0],
                x: [0, e.id % 2 === 0 ? 24 : -24, 0],
              }}
              transition={{
                duration: e.duration,
                repeat: Infinity,
                delay: e.delay,
                ease: 'easeInOut',
              }}
            />
          )
        )}
      </div>

      <main className="relative z-10 w-full max-w-5xl">
        {loading ? (
          <div className="glass-ocean mx-auto max-w-md rounded-2xl p-10 text-center">
            <p className="font-display italic text-2xl text-[#F7E1B5]">Unfolding your letter...</p>
          </div>
        ) : errorMsg ? (
          <div className="glass-ocean mx-auto max-w-md rounded-2xl p-10 text-center">
            <p className="font-display text-2xl text-[#FAF5EC]">Still Sealed</p>
            <p className="mt-2 text-sm text-[#B0C2CF]">{errorMsg}</p>
            <button
              type="button"
              onClick={onBack}
              className="mt-6 rounded-full bg-[#E8C48A] px-5 py-2 text-xs font-semibold text-[#0A1826] cursor-pointer"
            >
              Back
            </button>
          </div>
        ) : (
          /* LEFT SIDE: Full-length glowing letter (page scrolls) | RIGHT SIDE: Sticky 3D animated Polaroid */
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
            {/* LEFT SIDE */}
            <motion.div
              initial={{ opacity: 0, x: -48, y: 20, rotate: -1.5 }}
              animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="relative lg:col-span-7"
            >
              <div className="relative pt-8">
                {/* Twinkling corner diamond stars around the letter */}
                <span
                  aria-hidden="true"
                  className="animate-diamond pointer-events-none absolute -top-1 -left-2 z-30 h-4 w-4 bg-[#F7E1B5]"
                  style={{ clipPath: STAR_SHAPE }}
                />
                <span
                  aria-hidden="true"
                  className="animate-diamond pointer-events-none absolute top-14 -right-3 z-30 h-3.5 w-3.5 bg-[#F4A992]"
                  style={{ clipPath: STAR_SHAPE, animationDelay: '0.9s' }}
                />
                <span
                  aria-hidden="true"
                  className="animate-diamond pointer-events-none absolute -bottom-2 -left-3 z-30 h-3.5 w-3.5 bg-[#9FD5E8]"
                  style={{ clipPath: STAR_SHAPE, animationDelay: '1.7s' }}
                />

                {/* Back open envelope flap */}
                <motion.div
                  aria-hidden="true"
                  initial={{ rotateX: 90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute top-0 left-1/2 h-16 w-[88%] -translate-x-1/2 origin-bottom"
                >
                  <svg viewBox="0 0 400 70" preserveAspectRatio="none" className="h-full w-full">
                    <path
                      d="M 0 70 L 200 4 L 400 70 Z"
                      fill="#13344d"
                      stroke="rgba(244,169,146,0.58)"
                      strokeWidth="1.6"
                    />
                  </svg>
                </motion.div>

                {/* Breathing golden-glow parchment letter card */}
                <div className="paper-surface animate-letter-glow relative z-10 mx-auto rounded-2xl px-6 py-9 sm:px-11 sm:py-12 text-[#221d18]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 left-4 h-6 w-6 border-t border-l border-[#bc904e]/50"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t border-r border-[#bc904e]/50"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b border-l border-[#bc904e]/50"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 border-b border-r border-[#bc904e]/50"
                  />

                  <div className="flex items-baseline justify-between gap-4 border-b border-[#bc904e]/25 pb-4">
                    <motion.h2
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.7 }}
                      className="font-hand text-3xl sm:text-4xl font-bold text-[#1d1712]"
                    >
                      {friend?.greeting || `Dear ${friend?.name || 'Friend'},`}
                    </motion.h2>
                    <span className="text-[10px] tracking-[0.2em] text-[#7a6856] whitespace-nowrap">
                      01 · 01 · 2027
                    </span>
                  </div>

                  <div className="mt-6 space-y-5 font-hand text-[1.45rem] sm:text-[1.62rem] leading-[1.52] text-[#282019]">
                    {paragraphs.map((p, idx) => (
                      <motion.p
                        key={idx}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        className={
                          p.includes('Happy New Year 2027')
                            ? 'pt-2 text-center text-[1.8rem] sm:text-[2.05rem] font-bold text-[#8c4f3d]'
                            : ''
                        }
                      >
                        {p}
                      </motion.p>
                    ))}

                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7 }}
                      className="pt-5 border-t border-[#bc904e]/25 font-hand text-[1.58rem] sm:text-[1.78rem] font-semibold text-[#1d1712] whitespace-pre-line"
                    >
                      {friend?.signOff || 'With warm wishes,\nHarshal N Raj'}
                    </motion.div>
                  </div>
                </div>

                {/* Envelope bottom pocket lip */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-20 -mt-3 mx-auto h-4 w-[96%] rounded-b-xl border-x border-b border-[#E8C48A]/45 bg-gradient-to-b from-[#0b2033] to-[#06131f] shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
                />
              </div>
            </motion.div>

            {/* RIGHT SIDE: Sticky 3D Interactive Tilt Polaroid with triple orbiting star halos */}
            <motion.div
              initial={{ opacity: 0, x: 48, scale: 0.84, rotate: 6 }}
              animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center lg:col-span-5 lg:sticky lg:top-28"
            >
              <div
                onPointerMove={handlePhotoMove}
                onPointerLeave={handlePhotoLeave}
                style={{ perspective: '1000px' }}
                className="relative w-full max-w-[280px] sm:max-w-[320px] py-4"
              >
                {/* Expanding glowing aura pulse rings around photo */}
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F4A992]/40"
                />
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E8C48A]/40"
                  style={{ animationDelay: '1.9s' }}
                />

                {/* Rotating champagne & rose-gold sunburst */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-12 rounded-full opacity-55 animate-spin-slow"
                  style={{
                    background:
                      'conic-gradient(from 0deg, transparent, rgba(232,196,138,0.52), transparent 20%, transparent 48%, rgba(244,169,146,0.48), transparent 72%, rgba(159,213,232,0.32), transparent 90%)',
                  }}
                />

                {/* Orbiting dashed celestial ring with glowing moons */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-8 rounded-full border border-[#E8C48A]/32 border-dashed animate-spin-reverse-slow"
                >
                  <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#F7E1B5] shadow-[0_0_18px_#F7E1B5]" />
                  <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#F4A992] shadow-[0_0_16px_#F4A992]" />
                </div>

                {/* Twinkling diamond stars floating around Polaroid corners */}
                <span
                  aria-hidden="true"
                  className="animate-diamond pointer-events-none absolute -top-2 -right-2 z-30 h-4 w-4 bg-[#F7E1B5]"
                  style={{ clipPath: STAR_SHAPE }}
                />
                <span
                  aria-hidden="true"
                  className="animate-diamond pointer-events-none absolute top-1/3 -left-5 z-30 h-3.5 w-3.5 bg-[#F4A992]"
                  style={{ clipPath: STAR_SHAPE, animationDelay: '0.7s' }}
                />
                <span
                  aria-hidden="true"
                  className="animate-diamond pointer-events-none absolute bottom-10 -right-4 z-30 h-3.5 w-3.5 bg-[#9FD5E8]"
                  style={{ clipPath: STAR_SHAPE, animationDelay: '1.4s' }}
                />

                {/* 3D tilting + gentle floating sway Polaroid */}
                <motion.div
                  style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                  className="relative"
                >
                  <div className="animate-polaroid-sway">
                    <div className="polaroid-sheen relative overflow-hidden rounded-[4px]">
                      <PolaroidCard
                        name={friend?.name || 'Vishrutha'}
                        caption={
                          friend?.caption && friend.caption !== 'A special person in my 2026.'
                            ? friend.caption
                            : PHOTO_QUOTE
                        }
                        photoUrl={friend?.photoUrl}
                        starColor="#F4A992"
                        size="lg"
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
