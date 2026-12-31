import { AnimatePresence, motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { SkyWish } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface QuotesAndWishesProps {
  quotes: string[];
  wishes: SkyWish[];
  onWishAdded: (wish: SkyWish) => void;
}

export function QuotesAndWishes({ quotes, wishes, onWishAdded }: QuotesAndWishesProps) {
  const [selectedWish, setSelectedWish] = useState<SkyWish | null>(wishes[0] ?? null);
  const [authorName, setAuthorName] = useState('');
  const [wishText, setWishText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [launchingStar, setLaunchingStar] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!wishText.trim() || submitting) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorName: authorName.trim(), wishText: wishText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Could not send your wish.' });
        setSubmitting(false);
        return;
      }

      const created = data.wish as SkyWish;
      soundEngine.playWishChime();
      setLaunchingStar(true);
      onWishAdded(created);
      setSelectedWish(created);
      setWishText('');
      setAuthorName('');
      setFeedback({ type: 'ok', text: 'Your wish is now shining in the 2027 sky.' });
      setTimeout(() => setLaunchingStar(false), 1200);
    } catch {
      setFeedback({ type: 'err', text: 'Network issue. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Words That Matter */}
      <section id="quotes" className="relative mx-auto max-w-4xl px-5 py-20 sm:px-10 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <p className="text-xs sm:text-sm tracking-[0.22em] text-[#E8C98A]">
            Chapter 04 · Words That Matter
          </p>
          <h2 className="font-display text-balance mt-3 text-4xl sm:text-5xl font-medium text-[#F8F5F0]">
            Quiet truths worth keeping
          </h2>
        </motion.div>

        <div className="mt-14 divide-y divide-[#E8C98A]/14 border-y border-[#E8C98A]/14">
          {quotes.map((quote, idx) => (
            <motion.blockquote
              key={idx}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.75,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="py-9 sm:py-11 text-center"
            >
              <p className="font-display italic text-2xl sm:text-3xl leading-[1.35] text-[#F8F5F0]/95 text-balance mx-auto max-w-2xl">
                “{quote}”
              </p>
            </motion.blockquote>
          ))}
        </div>
      </section>

      {/* Make a Wish for 2027 */}
      <section id="wishes" className="relative mx-auto max-w-6xl px-5 py-20 sm:px-10 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs sm:text-sm tracking-[0.22em] text-[#E8C98A]">
            Chapter 05 · Make a Wish for 2027
          </p>
          <h2 className="font-display text-balance mt-3 text-4xl sm:text-5xl font-medium text-[#F8F5F0]">
            Click a glowing star to read a wish
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#C7C2D5]">
            Or send your own wish rising into the night sky for the year ahead.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Interactive Wishing Sky */}
          <div className="glass-midnight relative min-h-[340px] lg:col-span-7 overflow-hidden rounded-3xl p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 60%, rgba(232,201,138,0.12), rgba(33,22,56,0.35) 55%, rgba(8,11,26,0.6) 100%)',
              }}
            />

            {/* Rising star launch effect */}
            <AnimatePresence>
              {launchingStar && (
                <motion.span
                  initial={{ bottom: 0, left: '50%', opacity: 1, scale: 1.4 }}
                  animate={{ bottom: '85%', left: '50%', opacity: 0, scale: 0.4 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute z-30 h-4 w-4 -translate-x-1/2 rounded-full bg-[#FFF5DA] shadow-[0_0_24px_#F6E2B3]"
                />
              )}
            </AnimatePresence>

            {wishes.slice(0, 14).map((wish, idx) => {
              const active = selectedWish?.id === wish.id;
              return (
                <motion.button
                  key={wish.id}
                  type="button"
                  onClick={() => setSelectedWish(wish)}
                  aria-label={`Reveal wish by ${wish.authorName}`}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05, type: 'spring', stiffness: 220, damping: 18 }}
                  whileHover={{ scale: 1.35 }}
                  style={{
                    left: `${wish.posX}%`,
                    top: `${wish.posY}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C98A] rounded-full"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      active
                        ? 'h-4 w-4 bg-[#FFF6DF] shadow-[0_0_26px_rgba(246,226,179,1),0_0_48px_rgba(232,201,138,0.65)]'
                        : 'h-3 w-3 bg-[#E8C98A] shadow-[0_0_16px_rgba(232,201,138,0.85)] animate-star-pulse'
                    }`}
                  />
                </motion.button>
              );
            })}

            {/* Revealed wish overlay card at bottom */}
            <AnimatePresence mode="wait">
              {selectedWish && (
                <motion.div
                  key={selectedWish.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-x-5 bottom-5 rounded-2xl border border-[#E8C98A]/28 bg-[#0c0e22]/88 p-5 backdrop-blur-md"
                >
                  <p className="font-display italic text-xl sm:text-2xl leading-snug text-[#F8F5F0]">
                    “{selectedWish.wishText}”
                  </p>
                  <p className="mt-2 text-xs tracking-[0.16em] text-[#E8C98A]">
                    {selectedWish.authorName}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Add Your Wish Form */}
          <form
            onSubmit={handleSubmit}
            className="glass-midnight lg:col-span-5 flex flex-col justify-between rounded-3xl p-6 sm:p-8"
          >
            <div>
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] text-[#E8C98A]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Add a star to the sky</span>
              </div>
              <h3 className="font-display mt-2 text-3xl font-medium text-[#F8F5F0]">
                Leave a wish for 2027
              </h3>

              <label className="mt-6 block">
                <span className="text-xs text-[#C7C2D5]">Your name (optional)</span>
                <input
                  type="text"
                  maxLength={40}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g., Harshal"
                  className="mt-2 w-full rounded-xl border border-[#E8C98A]/20 bg-[#080B1A]/75 px-4 py-2.5 text-sm text-[#F8F5F0] placeholder:text-[#7E7891] focus:border-[#E8C98A]/70 focus:outline-none"
                />
              </label>

              <label className="mt-4 block">
                <span className="text-xs text-[#C7C2D5]">Your wish</span>
                <textarea
                  required
                  rows={4}
                  maxLength={260}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write a kind wish for everyone stepping into 2027..."
                  className="mt-2 w-full resize-none rounded-xl border border-[#E8C98A]/20 bg-[#080B1A]/75 px-4 py-3 text-sm leading-relaxed text-[#F8F5F0] placeholder:text-[#7E7891] focus:border-[#E8C98A]/70 focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={submitting || wishText.trim().length < 4}
                className="shimmer-hover inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E8C98A] px-6 py-3 text-sm font-semibold text-[#151120] transition-transform hover:scale-[1.01] disabled:opacity-55 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Sending star...' : 'Send Wish to the Sky'}</span>
              </button>

              {feedback && (
                <p
                  className={`mt-3 text-center text-xs ${
                    feedback.type === 'ok' ? 'text-[#F6E2B3]' : 'text-[#F6B8A8]'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
