import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

export function AmbientMusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.42);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let handled = false;
    const unlockOnFirstGesture = () => {
      if (handled) return;
      handled = true;
      const ok = soundEngine.start();
      if (ok) setPlaying(true);
      window.removeEventListener('pointerdown', unlockOnFirstGesture);
    };
    window.addEventListener('pointerdown', unlockOnFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnFirstGesture);
      soundEngine.stop();
    };
  }, []);

  const handleToggle = () => {
    const next = soundEngine.toggle();
    setPlaying(next);
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    soundEngine.setVolume(next);
  };

  return (
    <div
      className="fixed top-4 right-4 sm:top-5 sm:right-6 z-40 flex items-center gap-2"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {expanded && (
        <motion.div
          initial={{ opacity: 0, x: 8, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          className="glass-ocean hidden sm:flex items-center gap-2 rounded-full px-3 py-1.5"
        >
          <Volume2 className="h-3.5 w-3.5 text-[#E8C48A]" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={volume}
            aria-label="Music volume"
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="w-16 accent-[#E8C48A] cursor-pointer"
          />
        </motion.div>
      )}

      <motion.button
        type="button"
        onClick={handleToggle}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label={playing ? 'Pause midnight music' : 'Play midnight music'}
        className="glass-ocean inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-[#F7E1B5] transition-colors hover:border-[#E8C48A]/65 cursor-pointer whitespace-nowrap"
      >
        {playing ? (
          <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
            {[0, 1, 2].map((bar) => (
              <motion.span
                key={bar}
                className="w-[2px] rounded-full bg-[#F7E1B5]"
                animate={{ height: ['35%', '100%', '45%', '85%', '35%'] }}
                transition={{
                  duration: 0.85 + bar * 0.18,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: bar * 0.14,
                }}
              />
            ))}
          </span>
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-[#A9BFCE]" />
        )}
        <span>{playing ? 'MUSIC ON' : 'PLAY MUSIC'}</span>
      </motion.button>
    </div>
  );
}
