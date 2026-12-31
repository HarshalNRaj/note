import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollConstellationBar() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-transparent"
    >
      <motion.div
        style={{ scaleX: smooth, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-gradient-to-r from-[#8f6bd8] via-[#E8C98A] to-[#FFF4D6] shadow-[0_0_14px_rgba(232,201,138,0.85)]"
      />
    </div>
  );
}
