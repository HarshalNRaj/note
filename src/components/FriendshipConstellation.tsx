import { motion } from 'framer-motion';
import { useState } from 'react';
import type { FriendPublic } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface FriendshipConstellationProps {
  friends: FriendPublic[];
  onSelectFriend: (friend: FriendPublic) => void;
}

export function FriendshipConstellation({
  friends,
  onSelectFriend,
}: FriendshipConstellationProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const featured = friends.find((f) => f.isFeatured) ?? friends[0];
  const edges: Array<{ from: FriendPublic; to: FriendPublic; key: string; path: string }> = [];
  if (friends.length > 1) {
    for (let i = 0; i < friends.length; i++) {
      const curr = friends[i];
      const next = friends[(i + 1) % friends.length];
      if (curr && next && curr.id !== next.id) {
        const midX = (curr.posX + next.posX) / 2;
        const midY = (curr.posY + next.posY) / 2 + (i % 2 === 0 ? -3.4 : 3.4);
        edges.push({
          from: curr,
          to: next,
          key: `ring-${curr.id}-${next.id}`,
          path: `M ${curr.posX} ${curr.posY} Q ${midX} ${midY} ${next.posX} ${next.posY}`,
        });
      }
    }
    if (featured) {
      for (let i = 0; i < friends.length; i++) {
        const f = friends[i];
        if (f.id !== featured.id) {
          const midX = (featured.posX + f.posX) / 2;
          const midY = (featured.posY + f.posY) / 2 + (i % 2 === 0 ? 2.8 : -2.8);
          edges.push({
            from: featured,
            to: f,
            key: `hub-${featured.id}-${f.id}`,
            path: `M ${featured.posX} ${featured.posY} Q ${midX} ${midY} ${f.posX} ${f.posY}`,
          });
        }
      }
    }
  }

  const handleSelect = (friend: FriendPublic) => {
    soundEngine.playStarChime();
    onSelectFriend(friend);
  };

  return (
    <section
      id="constellation"
      className="relative mx-auto max-w-6xl px-5 py-20 sm:px-10 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-xs sm:text-sm tracking-[0.22em] text-[#E8C98A]">
          Chapter 01 · Friendship Constellation
        </p>
        <h2 className="font-display text-balance mt-3 text-4xl sm:text-5xl md:text-6xl font-medium text-[#F8F5F0]">
          Every star holds a story
        </h2>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#C7C2D5]">
          Tap your star to reveal your photograph and open the sealed New Year letter written for you.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="glass-midnight relative mt-12 h-[460px] sm:h-[560px] w-full overflow-hidden rounded-3xl"
      >
        {/* Drifting cosmic aurora haze */}
        <div
          aria-hidden="true"
          className="animate-aurora-drift pointer-events-none absolute -inset-12"
          style={{
            background:
              'radial-gradient(ellipse at 36% 42%, rgba(132,90,210,0.22) 0%, transparent 55%), radial-gradient(ellipse at 68% 58%, rgba(232,201,138,0.16) 0%, transparent 52%)',
          }}
        />

        {/* Delicate concentric celestial rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[310px] w-[310px] sm:h-[440px] sm:w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E8C98A]/12 animate-spin-reverse-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[180px] sm:h-[260px] sm:w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E8C98A]/16 border-dashed animate-spin-slow"
        />

        {/* SVG Constellation Lines + Traveling Starlight Pulses */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {edges.map((edge, idx) => {
            const highlighted = hoveredId === edge.from.id || hoveredId === edge.to.id;
            return (
              <g key={edge.key}>
                <path
                  d={edge.path}
                  fill="none"
                  stroke={highlighted ? '#F6E2B3' : '#E8C98A'}
                  strokeOpacity={highlighted ? 0.62 : 0.16}
                  strokeWidth={highlighted ? 0.36 : 0.18}
                  className="transition-all duration-500"
                />
                {/* Traveling glowing stardust bead along constellation edge */}
                <circle r={highlighted ? '0.68' : '0.42'} fill="#FFF6DE" opacity={highlighted ? 0.95 : 0.6}>
                  <animateMotion
                    dur={`${4.5 + (idx % 4) * 1.1}s`}
                    repeatCount="indefinite"
                    begin={`${idx * 0.4}s`}
                    path={edge.path}
                  />
                </circle>
              </g>
            );
          })}
        </svg>

        {/* Star Nodes */}
        {friends.map((friend, index) => {
          const isHovered = hoveredId === friend.id;
          const isMain = friend.isFeatured;
          return (
            <motion.div
              key={friend.id}
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.7,
                delay: 0.1 + index * 0.08,
                type: 'spring',
                stiffness: 220,
                damping: 18,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${friend.posX}%`,
                top: `${friend.posY}%`,
                zIndex: isHovered ? 30 : isMain ? 20 : 10,
              }}
            >
              <button
                type="button"
                onClick={() => handleSelect(friend)}
                onMouseEnter={() => setHoveredId(friend.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(friend.id)}
                onBlur={() => setHoveredId(null)}
                aria-label={`Open ${friend.name}'s star and sealed New Year letter`}
                className="group relative flex flex-col items-center p-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C98A] rounded-full"
              >
                {/* Radial bloom */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-500 group-hover:scale-150"
                  style={{
                    width: isMain ? 96 : 68,
                    height: isMain ? 96 : 68,
                    background: `radial-gradient(circle, ${friend.starColor}66 0%, ${friend.starColor}18 48%, transparent 74%)`,
                  }}
                />

                {/* Pulsing radar ring */}
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: isHovered ? [1, 1.85] : [0.85, 1.55],
                    opacity: isHovered ? [0.7, 0] : [0.38, 0],
                  }}
                  transition={{
                    duration: isHovered ? 1.2 : 2.8 + index * 0.25,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute top-1/2 left-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border"
                  style={{ borderColor: friend.starColor }}
                />

                {/* 4-point star emblem */}
                <motion.svg
                  viewBox="0 0 40 40"
                  animate={
                    isHovered
                      ? { scale: 1.4, rotate: 45 }
                      : {
                          scale: isMain ? [1.05, 1.22, 1.05] : [0.92, 1.08, 0.92],
                          rotate: isMain ? [0, 8, 0, -8, 0] : 0,
                        }
                  }
                  transition={
                    isHovered
                      ? { type: 'spring', stiffness: 320, damping: 16 }
                      : {
                          duration: 3.4 + index * 0.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                  className={`relative ${isMain ? 'h-10 w-10 sm:h-12 sm:w-12' : 'h-7 w-7 sm:h-9 sm:w-9'}`}
                  style={{
                    filter: `drop-shadow(0 0 14px ${friend.starColor})`,
                  }}
                >
                  <path
                    d="M20 1.5 L23.6 16.4 L38.5 20 L23.6 23.6 L20 38.5 L16.4 23.6 L1.5 20 L16.4 16.4 Z"
                    fill={friend.starColor}
                  />
                  <circle cx="20" cy="20" r="3.6" fill="#FFFDF6" />
                </motion.svg>

                <span
                  className={`mt-2 whitespace-nowrap font-display text-base sm:text-lg tracking-wide transition-colors ${
                    isHovered || isMain ? 'text-[#F8F5F0]' : 'text-[#D6CFDF]/85'
                  }`}
                  style={{ textShadow: '0 2px 14px rgba(8,11,26,0.95)' }}
                >
                  {friend.name}
                </span>

                {isHovered && (
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="whitespace-nowrap text-[11px] tracking-[0.14em] text-[#F6E2B3]"
                  >
                    Open envelope
                  </motion.span>
                )}
              </button>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
        {friends.map((friend) => (
          <button
            key={`quick-${friend.id}`}
            type="button"
            onClick={() => handleSelect(friend)}
            className="inline-flex items-center gap-2 border-b border-transparent pb-0.5 text-[#D6CFDF] transition-colors hover:border-[#E8C98A]/60 hover:text-[#F6E2B3] cursor-pointer whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: friend.starColor,
                boxShadow: `0 0 8px ${friend.starColor}`,
              }}
            />
            <span>{friend.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
