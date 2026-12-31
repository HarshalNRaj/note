import { motion } from 'framer-motion';
import { ArrowUp, KeyRound, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { FireworksCanvas } from './FireworksCanvas';

interface FinalCelebrationProps {
  onOpenCreatorStudio: () => void;
  onReplayUnlock: () => void;
}

export function FinalCelebration({
  onOpenCreatorStudio,
  onReplayUnlock,
}: FinalCelebrationProps) {
  const [burstSignal, setBurstSignal] = useState(0);

  return (
    <section className="relative overflow-hidden border-t border-[#E8C98A]/14 pt-28 pb-16 sm:pt-36 sm:pb-20">
      <FireworksCanvas
        active
        intensity="celebration"
        burstSignal={burstSignal}
        className="absolute inset-0 h-full w-full opacity-90"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(33,22,56,0.28) 0%, rgba(8,11,26,0.78) 78%, #080B1A 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-xs sm:text-sm tracking-[0.26em] text-[#E8C98A]"
        >
          Happy New Year 2027
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-balance mt-5 text-4xl sm:text-6xl md:text-[4.2rem] font-medium leading-[1.08] text-[#F8F5F0]"
        >
          New year. New memories. Same special people.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-6 max-w-lg text-sm sm:text-base leading-relaxed text-[#C7C2D5]"
        >
          Thank you for making 2026 worth remembering. Here is to everything waiting for us in 2027.
        </motion.p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setBurstSignal((s) => s + 1)}
            className="shimmer-hover inline-flex items-center gap-2 rounded-full bg-[#E8C98A] px-7 py-3 text-sm font-semibold text-[#151120] transition-transform hover:scale-[1.03] cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>Launch Fireworks</span>
          </button>

          <button
            type="button"
            onClick={onReplayUnlock}
            className="inline-flex items-center gap-2 rounded-full border border-[#E8C98A]/35 bg-[#211638]/60 px-6 py-3 text-sm font-medium text-[#F8F5F0] transition-colors hover:border-[#E8C98A]/75 cursor-pointer"
          >
            <span>Replay Midnight Unlock</span>
          </button>

          <a
            href="#constellation"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C98A]/20 px-5 py-3 text-sm text-[#D6CFDF] transition-colors hover:border-[#E8C98A]/55 hover:text-[#F6E2B3]"
          >
            <ArrowUp className="h-4 w-4" />
            <span>Back to Stars</span>
          </a>
        </div>

        {/* Quiet Footer */}
        <footer className="mt-24 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#E8C98A]/12 pt-8 text-xs text-[#9C96AE]">
          <span>The 12:00 Time Capsule · 2026 → 2027</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenCreatorStudio}
            className="inline-flex items-center gap-1.5 underline decoration-[#E8C98A]/35 underline-offset-4 transition-colors hover:text-[#F6E2B3] cursor-pointer"
          >
            <KeyRound className="h-3 w-3" />
            <span>Manage Friends &amp; Photos</span>
          </button>
        </footer>
      </div>
    </section>
  );
}
