import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

export const ScrollGlowLayer: React.FC = () => {
  const { scrollYProgress } = useScroll();

  const emeraldY = useTransform(scrollYProgress, [0, 0.5, 1], ['-10%', '22%', '56%']);
  const emeraldX = useTransform(scrollYProgress, [0, 0.5, 1], ['-10%', '16%', '-8%']);
  const emeraldOpacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [0.24, 0.34, 0.38, 0.36, 0.40]
  );

  const goldY = useTransform(scrollYProgress, [0, 0.5, 1], ['26%', '-4%', '36%']);
  const goldX = useTransform(scrollYProgress, [0, 0.5, 1], ['18%', '-12%', '14%']);
  const goldOpacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [0.18, 0.28, 0.32, 0.30, 0.34]
  );

  return (
    <div
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Evenly Eased Emerald Scroll Aura */}
      <motion.div
        style={{
          x: emeraldX,
          y: emeraldY,
          opacity: emeraldOpacity,
          background:
            'radial-gradient(circle at center, rgba(16, 185, 129, 0.20) 0%, rgba(4, 120, 87, 0.08) 44%, transparent 72%)',
        }}
        className="absolute -top-32 left-1/4 w-[66vw] h-[66vw] max-w-[880px] max-h-[880px] rounded-full will-change-transform"
      />

      {/* Evenly Eased Brushed Gold Scroll Aura */}
      <motion.div
        style={{
          x: goldX,
          y: goldY,
          opacity: goldOpacity,
          background:
            'radial-gradient(circle at center, rgba(212, 175, 55, 0.16) 0%, rgba(166, 124, 30, 0.05) 46%, transparent 72%)',
        }}
        className="absolute top-1/3 right-1/6 w-[56vw] h-[56vw] max-w-[780px] max-h-[780px] rounded-full will-change-transform"
      />
    </div>
  );
};
