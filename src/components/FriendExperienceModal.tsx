import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock, MailOpen, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FriendFull, FriendPublic } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { DigitalEnvelope } from './DigitalEnvelope';
import { PolaroidCard } from './PolaroidCard';

interface FriendExperienceModalProps {
  friend: FriendPublic | null;
  authToken: string | null;
  isDesignMode: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const FLOATING_EMBERS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 7) % 84)}%`,
  delay: (i % 5) * 0.7,
  duration: 4.5 + (i % 4) * 1.1,
  size: i % 3 === 0 ? 5 : 3.2,
}));

export function FriendExperienceModal({
  friend,
  authToken,
  isDesignMode,
  onClose,
  onPrev,
  onNext,
}: FriendExperienceModalProps) {
  const [stage, setStage] = useState<'reveal' | 'opening' | 'letter'>('reveal');
  const [letterData, setLetterData] = useState<FriendFull | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setStage('reveal');
    setLetterData(null);
    setErrorMsg(null);
  }, [friend?.id]);

  useEffect(() => {
    if (!friend) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [friend, onClose, onPrev, onNext]);

  const handleOpenEnvelope = async () => {
    if (!friend || loading) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const headers: Record<string, string> = {};
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch(`/api/friends/${friend.id}/letter`, { headers });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'This letter is still sealed.');
        setLoading(false);
        return;
      }

      soundEngine.playEnvelopeOpen();
      setLetterData(data.friend as FriendFull);
      setStage('opening');
      setTimeout(() => {
        setStage('letter');
        setLoading(false);
      }, 1050);
    } catch {
      setErrorMsg('Could not open the letter right now. Please try again.');
      setLoading(false);
    }
  };

  if (!friend) return null;

  const paragraphs = (letterData?.letter ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <AnimatePresence>
      <motion.div
        key={`friend-backdrop-${friend.id}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#060814]/90 p-4 sm:p-6 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${friend.name}'s New Year letter`}
          initial={{ opacity: 0, scale: 0.86, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E8C98A]/26 bg-[#101026]/95 shadow-[0_32px_95px_rgba(2,4,14,0.88)]"
        >
          {/* Floating upward golden bokeh embers inside the modal */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {FLOATING_EMBERS.map((e) => (
              <motion.span
                key={e.id}
                className="absolute bottom-0 rounded-full bg-[#F6E2B3]"
                style={{
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  boxShadow: '0 0 12px rgba(246, 226, 179, 0.85)',
                }}
                animate={{
                  y: [0, -520],
                  opacity: [0, 0.65, 0.45, 0],
                  x: [0, e.id % 2 === 0 ? 18 : -18, 0],
                }}
                transition={{
                  duration: e.duration,
                  repeat: Infinity,
                  delay: e.delay,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>

          {/* Modal Star Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full opacity-40 blur-3xl"
            style={{ backgroundColor: friend.starColor }}
          />

          {/* Modal Header Controls */}
          <div className="relative z-20 flex items-center justify-between border-b border-[#E8C98A]/14 px-5 py-4 sm:px-8">
            <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.18em] text-[#E8C98A]">
              <span>Star in 2026</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F8F5F0]">{friend.name}</span>
              {isDesignMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tracking-normal text-[#B7B2C7]">
                    Design Preview (locks after midnight until ready)
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous friend"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8C98A]/18 text-[#D6CFDF] transition-colors hover:border-[#E8C98A]/60 hover:text-[#F8F5F0] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next friend"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8C98A]/18 text-[#D6CFDF] transition-colors hover:border-[#E8C98A]/60 hover:text-[#F8F5F0] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-[#E8C98A]/22 bg-[#211638]/70 text-[#F8F5F0] transition-colors hover:border-[#E8C98A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {stage !== 'letter' ? (
              <motion.div
                key="stage-reveal"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-12 sm:py-12 md:grid-cols-2"
              >
                {/* Polaroid Portrait with rotating golden sunburst halo */}
                <div className="relative mx-auto w-full max-w-[270px] sm:max-w-[300px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-8 rounded-full opacity-35 animate-spin-slow"
                    style={{
                      background: `conic-gradient(from 0deg, transparent, ${friend.starColor}44, transparent 22%, transparent 50%, ${friend.starColor}33, transparent 74%)`,
                    }}
                  />
                  <motion.div
                    initial={{ opacity: 0, rotate: -10, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: -2.2, scale: 1 }}
                    transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                    className="relative animate-polaroid-bob"
                  >
                    <PolaroidCard
                      name={friend.name}
                      caption={friend.caption}
                      photoUrl={friend.photoUrl}
                      starColor={friend.starColor}
                      size="lg"
                    />
                  </motion.div>
                </div>

                {/* Name Reveal & Interactive 3D Envelope */}
                <div className="flex flex-col items-center text-center">
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 }}
                    className="text-xs tracking-[0.2em] text-[#E8C98A]"
                  >
                    {friend.caption}
                  </motion.p>
                  <motion.h3
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22 }}
                    className="font-display mt-2 text-4xl sm:text-5xl font-medium text-[#F8F5F0]"
                  >
                    {friend.name}
                  </motion.h3>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.34, duration: 0.65 }}
                    className="mt-10"
                  >
                    <DigitalEnvelope
                      size="md"
                      isOpen={stage === 'opening'}
                      sealText="2027"
                      ariaLabel={`Open ${friend.name}'s sealed letter`}
                      onClick={handleOpenEnvelope}
                    />
                  </motion.div>

                  <motion.button
                    type="button"
                    onClick={handleOpenEnvelope}
                    disabled={loading}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.48 }}
                    className="shimmer-hover mt-8 inline-flex items-center gap-2 rounded-full bg-[#E8C98A] px-6 py-2.5 text-sm font-semibold text-[#151120] transition-transform hover:scale-[1.04] disabled:opacity-60 cursor-pointer"
                  >
                    <MailOpen className="h-4 w-4" />
                    <span>{loading ? 'Breaking the seal...' : 'Open Your Letter'}</span>
                  </motion.button>

                  {errorMsg && (
                    <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#F6C8B0]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="stage-letter"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 max-h-[80vh] overflow-y-auto px-4 py-8 sm:px-10 sm:py-10"
              >
                <div className="paper-surface relative mx-auto max-w-2xl rounded-xl px-6 py-10 sm:px-12 sm:py-14 text-[#231e1a]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 left-4 h-6 w-6 border-t border-l border-[#b8924d]/45"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t border-r border-[#b8924d]/45"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b border-l border-[#b8924d]/45"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 border-b border-r border-[#b8924d]/45"
                  />

                  <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#b8924d]/25 pb-5">
                    <div>
                      <p className="text-[11px] tracking-[0.2em] text-[#7a6856]">
                        January 1, 2027 · A personal note
                      </p>
                      <h3 className="font-hand mt-1 text-3xl sm:text-4xl font-bold text-[#1e1813]">
                        {letterData?.greeting || `Dear ${friend.name},`}
                      </h3>
                    </div>

                    {friend.photoUrl && (
                      <motion.img
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                        src={friend.photoUrl}
                        alt={friend.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-full object-cover object-top ring-2 ring-[#b8924d]/45 shadow-md"
                      />
                    )}
                  </div>

                  {/* Staggered Handwritten Letter Body */}
                  <div className="space-y-5 font-hand text-[1.45rem] sm:text-[1.68rem] leading-[1.52] text-[#282019]">
                    {paragraphs.map((paragraph, idx) => {
                      const isGreetingHighlight = paragraph.includes('Happy New Year 2027');
                      return (
                        <motion.p
                          key={idx}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.6,
                            delay: Math.min(idx * 0.09, 0.9),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={
                            isGreetingHighlight
                              ? 'pt-2 text-center text-[1.8rem] sm:text-[2.05rem] font-bold text-[#8a5d17]'
                              : ''
                          }
                        >
                          {paragraph}
                        </motion.p>
                      );
                    })}
                  </div>

                  {letterData?.quote && (
                    <motion.blockquote
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.65 }}
                      className="my-8 border-y border-[#b8924d]/30 py-4 text-center font-display italic text-lg sm:text-xl text-[#5a4630]"
                    >
                      “{letterData.quote}”
                    </motion.blockquote>
                  )}

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.78 }}
                    className="mt-8 flex flex-wrap items-end justify-between gap-6"
                  >
                    <div className="font-hand text-[1.55rem] sm:text-[1.82rem] leading-snug text-[#231e1a] whitespace-pre-line font-semibold">
                      {letterData?.signOff || 'With warm wishes,\nYour friend'}
                    </div>

                    <button
                      type="button"
                      onClick={() => setStage('reveal')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#b8924d]/40 px-4 py-1.5 font-sans text-xs font-medium text-[#5a4630] transition-colors hover:bg-[#b8924d]/10 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Close envelope</span>
                    </button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
