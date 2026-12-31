import { AnimatePresence, motion } from 'framer-motion';
import { Lock, MailOpen, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { MainWish } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { DigitalEnvelope } from './DigitalEnvelope';

interface MainWishSectionProps {
  authToken: string | null;
}

export function MainWishSection({ authToken }: MainWishSectionProps) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'open'>('sealed');
  const [wish, setWish] = useState<MainWish | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    if (loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = {};
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/main-wish', { headers });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'This message unlocks at midnight IST.');
        setLoading(false);
        return;
      }
      soundEngine.playEnvelopeOpen();
      setWish(data.wish as MainWish);
      setStage('opening');
      setTimeout(() => {
        setStage('open');
        setLoading(false);
      }, 950);
    } catch {
      setErrorMsg('Unable to open the wish right now.');
      setLoading(false);
    }
  };

  return (
    <section id="main-wish" className="relative mx-auto max-w-4xl px-5 py-20 sm:px-10 sm:py-28">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <p className="text-xs sm:text-sm tracking-[0.22em] text-[#E8C98A]">
          Chapter 02 · For Everyone
        </p>
        <h2 className="font-display text-balance mt-3 text-4xl sm:text-5xl font-medium text-[#F8F5F0]">
          A letter before 2027 begins
        </h2>
      </motion.div>

      <div className="mt-12">
        <AnimatePresence mode="wait">
          {stage !== 'open' ? (
            <motion.div
              key="main-sealed"
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="glass-midnight flex flex-col items-center rounded-3xl px-6 py-14 sm:py-16 text-center"
            >
              <DigitalEnvelope
                size="lg"
                isOpen={stage === 'opening'}
                sealText="2027"
                ariaLabel="Open the main New Year 2027 letter"
                onClick={handleOpen}
              />

              <button
                type="button"
                onClick={handleOpen}
                disabled={loading}
                className="shimmer-hover mt-10 inline-flex items-center gap-2 rounded-full bg-[#E8C98A] px-7 py-3 text-sm font-semibold text-[#151120] transition-transform hover:scale-[1.03] disabled:opacity-60 cursor-pointer"
              >
                <MailOpen className="h-4 w-4" />
                <span>{loading ? 'Unfolding letter...' : 'Read the Main New Year Wish'}</span>
              </button>

              {errorMsg && (
                <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#F6C8B0]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>{errorMsg}</span>
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="main-open"
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="paper-surface relative mx-auto max-w-2xl rounded-2xl px-7 py-12 sm:px-14 sm:py-16 text-[#231e1a]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-5 left-5 h-7 w-7 border-t border-l border-[#b8924d]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-5 right-5 h-7 w-7 border-t border-r border-[#b8924d]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b border-l border-[#b8924d]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 border-b border-r border-[#b8924d]/45"
              />

              <p className="text-[11px] tracking-[0.22em] text-[#7a6856]">
                The 12:00 Time Capsule · January 1, 2027
              </p>
              <h3 className="font-hand mt-2 text-4xl font-bold text-[#1f1914]">
                {wish?.title}
              </h3>

              <div className="mt-7 space-y-4 font-display text-[1.18rem] sm:text-[1.28rem] leading-[1.78] text-[#2c241d]">
                {wish?.paragraphs.map((line, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.09, duration: 0.55 }}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.78 }}
                className="mt-9 font-display text-2xl sm:text-3xl font-semibold text-[#7c5619]"
              >
                {wish?.closing}
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="mt-6 flex flex-wrap items-end justify-between gap-6 border-t border-[#b8924d]/25 pt-6"
              >
                <p className="font-hand text-2xl sm:text-[1.75rem] leading-snug text-[#231e1a] whitespace-pre-line font-semibold">
                  {wish?.signOff}
                </p>

                <button
                  type="button"
                  onClick={() => setStage('sealed')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#b8924d]/40 px-4 py-1.5 text-xs font-medium text-[#5a4630] transition-colors hover:bg-[#b8924d]/10 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Seal again</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
