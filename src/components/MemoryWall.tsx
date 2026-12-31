import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FriendPublic } from '../types';
import { PolaroidCard } from './PolaroidCard';

interface MemoryWallProps {
  friends: FriendPublic[];
  onOpenLetter: (friend: FriendPublic) => void;
}

const TILTS = [-2.6, 1.8, -1.2, 2.4, -2.0, 1.5];

export function MemoryWall({ friends, onOpenLetter }: MemoryWallProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i === null ? 0 : (i + 1) % friends.length));
      if (e.key === 'ArrowLeft')
        setActiveIndex((i) => (i === null ? 0 : (i - 1 + friends.length) % friends.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, friends.length]);

  const activeFriend = activeIndex !== null ? friends[activeIndex] ?? null : null;

  return (
    <section id="memories" className="relative mx-auto max-w-6xl px-5 py-20 sm:px-10 sm:py-28">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-xs sm:text-sm tracking-[0.22em] text-[#E8C98A]">
          Chapter 03 · A Little Memory Wall
        </p>
        <h2 className="font-display text-balance mt-3 text-4xl sm:text-5xl font-medium text-[#F8F5F0]">
          The faces of 2026
        </h2>
        <p className="mt-4 text-sm sm:text-base text-[#C7C2D5]">
          Tap any photograph to view it closer or step straight into their New Year note.
        </p>
      </motion.div>

      <div className="mt-14 grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-11">
        {friends.map((friend, idx) => (
          <motion.div
            key={friend.id}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.75,
              delay: (idx % 3) * 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            whileHover={{ y: -12, rotate: 0, scale: 1.035 }}
            className="mx-auto w-full max-w-[300px] animate-polaroid-bob"
            style={{ animationDelay: `${(idx % 3) * 1.1}s` }}
          >
            <PolaroidCard
              name={friend.name}
              caption={friend.caption}
              photoUrl={friend.photoUrl}
              starColor={friend.starColor}
              tiltDeg={TILTS[idx % TILTS.length]}
              onClick={() => setActiveIndex(idx)}
            />
          </motion.div>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activeFriend && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060814]/92 p-5 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#E8C98A]/30 bg-[#211638]/80 text-[#F8F5F0] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex - 1 + friends.length) % friends.length);
              }}
              aria-label="Previous photo"
              className="hidden sm:flex absolute left-6 h-11 w-11 items-center justify-center rounded-full border border-[#E8C98A]/25 bg-[#211638]/75 text-[#F8F5F0] hover:border-[#E8C98A] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={activeFriend.id}
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-6"
            >
              <div className="w-[290px] sm:w-[340px]">
                <PolaroidCard
                  name={activeFriend.name}
                  caption={activeFriend.caption}
                  photoUrl={activeFriend.photoUrl}
                  starColor={activeFriend.starColor}
                  size="lg"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = activeFriend;
                    setActiveIndex(null);
                    onOpenLetter(chosen);
                  }}
                  className="shimmer-hover rounded-full bg-[#E8C98A] px-6 py-2.5 text-sm font-semibold text-[#151120] cursor-pointer"
                >
                  Open {activeFriend.name}’s Letter
                </button>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex + 1) % friends.length);
              }}
              aria-label="Next photo"
              className="hidden sm:flex absolute right-6 h-11 w-11 items-center justify-center rounded-full border border-[#E8C98A]/25 bg-[#211638]/75 text-[#F8F5F0] hover:border-[#E8C98A] cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
