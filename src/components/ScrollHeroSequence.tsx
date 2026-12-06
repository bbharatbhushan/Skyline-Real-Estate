import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import { createTransparentBurj4KPng } from '../utils/burjCutout';
import { HeroIntroVideo } from './HeroIntroVideo';
import { SkylineEmblem } from './SkylineLogo';

const RAW_BURJ_SRC = '/src/assets/images/burj_khalifa_uhd_spire_1796587530315.jpg';

export const ScrollHeroSequence: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [burjPngUrl, setBurjPngUrl] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<number>(0);

  // Subtle 3D mouse parallax between Burj Khalifa (foreground) & DUBAI (behind Burj)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 90, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 90, damping: 24 });

  const burjParallaxX = useTransform(smoothPointerX, [-1, 1], [-14, 14]);
  const burjParallaxY = useTransform(smoothPointerY, [-1, 1], [-8, 8]);
  const dubaiParallaxX = useTransform(smoothPointerX, [-1, 1], [10, -10]);
  const dubaiParallaxY = useTransform(smoothPointerY, [-1, 1], [6, -6]);

  // Generate 4K UHD transparent-BG PNG off the critical first-paint path
  useEffect(() => {
    let mounted = true;
    let objectUrlToRevoke: string | null = null;

    const runCutout = () => {
      createTransparentBurj4KPng(RAW_BURJ_SRC)
        .then((url) => {
          if (mounted) {
            if (url.startsWith('blob:')) objectUrlToRevoke = url;
            setBurjPngUrl(url);
          } else if (url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
          }
        })
        .catch(() => {
          // Fallback keeps raw image with screen blend if canvas keying fails
        });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(runCutout, { timeout: 600 });
    } else {
      timeoutId = window.setTimeout(runCutout, 120);
    }

    return () => {
      mounted = false;
      if (idleId !== undefined && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Smooth cinematic dolly physics
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 78,
    damping: 24,
    mass: 0.9,
    restDelta: 0.0005,
  });

  useEffect(() => {
    return smoothProgress.on('change', (v) => {
      if (v < 0.14) setActiveStage(0);
      else if (v < 0.50) setActiveStage(1);
      else if (v < 0.74) setActiveStage(2);
      else if (v < 0.92) setActiveStage(3);
      else setActiveStage(4);
    });
  }, [smoothProgress]);

  // STAGE 1 -> 2: 4K Burj Khalifa stays strictly IN FRONT (z-30) with smooth, even opacity fade-out
  const burjScale = useTransform(
    smoothProgress,
    [0, 0.12, 0.28, 0.42, 0.52],
    [1, 1.15, 2.35, 4.5, 6.6]
  );
  const burjY = useTransform(
    smoothProgress,
    [0, 0.14, 0.34, 0.50],
    ['0%', '2%', '7%', '14%']
  );
  const burjOpacity = useTransform(
    smoothProgress,
    [0, 0.28, 0.36, 0.44, 0.52],
    [1, 1, 0.68, 0.34, 0]
  );

  // Evenly eased emerald luminous spire halo behind Burj
  const auraOpacity = useTransform(
    smoothProgress,
    [0, 0.18, 0.40, 0.65, 0.9],
    [0.52, 0.72, 0.56, 0.32, 0.22]
  );
  const auraScale = useTransform(smoothProgress, [0, 0.45], [0.95, 1.48]);

  // STAGE 2 -> 3: "DUBAI" stays strictly BEHIND Burj Khalifa (z-10) with symmetric even opacity ramp
  const dubaiOpacity = useTransform(
    smoothProgress,
    [0.10, 0.17, 0.24, 0.31, 0.43, 0.50, 0.56, 0.62],
    [0, 0.33, 0.67, 1, 1, 0.67, 0.33, 0]
  );
  const dubaiScale = useTransform(
    smoothProgress,
    [0.10, 0.28, 0.42, 0.52, 0.62],
    [0.58, 0.96, 1.14, 3.8, 11.2]
  );
  const dubaiLetterSpacing = useTransform(
    smoothProgress,
    [0.10, 0.30, 0.44, 0.60],
    ['0.04em', '0.20em', '0.26em', '0.50em']
  );

  // STAGE 3 -> 4: Brand Name Reveal ("Skyline Real Estate") with even cross-dissolve after DUBAI
  const brandOpacity = useTransform(
    smoothProgress,
    [0.50, 0.56, 0.61, 0.66, 0.71, 0.76, 0.82],
    [0, 0.35, 0.72, 1, 0.72, 0.35, 0]
  );
  const brandScale = useTransform(
    smoothProgress,
    [0.50, 0.62, 0.71, 0.82],
    [0.76, 1.0, 1.08, 1.85]
  );
  const brandY = useTransform(
    smoothProgress,
    [0.50, 0.62, 0.71, 0.82],
    ['26px', '0px', '0px', '-22px']
  );

  // STAGE 4 -> 5: Hero Intro Video reveals evenly to FULL SCREEN after Brand Name
  const videoOpacity = useTransform(
    smoothProgress,
    [0.72, 0.77, 0.82, 0.87, 0.96, 1],
    [0, 0.35, 0.72, 1, 1, 0.96]
  );
  const videoScale = useTransform(
    smoothProgress,
    [0.72, 0.85, 0.96, 1],
    [0.76, 1, 1, 0.98]
  );
  const videoRotateX = useTransform(smoothProgress, [0.72, 0.85], [12, 0]);
  const videoY = useTransform(
    smoothProgress,
    [0.72, 0.85, 0.96, 1],
    ['44px', '0px', '0px', '-16px']
  );

  // Scroll-driven low-to-high audio volume curve, then smoothly slows down to full mute (0%) as user scrolls into website
  const videoVolume = useTransform(
    smoothProgress,
    [0.72, 0.77, 0.82, 0.86, 0.90, 0.93, 0.96, 0.985, 1],
    [0.0, 0.28, 0.68, 1.0, 1.0, 0.65, 0.32, 0.08, 0.0]
  );

  const handleStageMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  return (
    <section
      ref={containerRef}
      id="hero-sequence"
      aria-label="Dubai Burj Khalifa 3D Scroll Reveal"
      onMouseMove={handleStageMouseMove}
      className="relative h-[620vh] w-full"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center perspective-3d">
        {/* Emerald Luminous Spire Halo */}
        <motion.div
          style={{ opacity: auraOpacity, scale: auraScale }}
          className="absolute inset-0 z-[5] pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          <div
            className="w-[560px] h-[560px] sm:w-[780px] sm:h-[780px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(212,175,55,0.14) 42%, rgba(2,8,6,0) 72%)',
            }}
          />
        </motion.div>

        {/* LAYER 1 (z-10): Giant Metallic Gold "DUBAI" — Always strictly BEHIND Burj Khalifa during zoom */}
        <motion.div
          style={{
            opacity: dubaiOpacity,
            scale: dubaiScale,
            letterSpacing: dubaiLetterSpacing,
            x: dubaiParallaxX,
            y: dubaiParallaxY,
          }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none select-none will-change-transform"
        >
          <span className="font-display font-bold text-[19vw] sm:text-[17vw] lg:text-[15.5vw] leading-none text-gold-metallic drop-shadow-[0_14px_56px_rgba(212,175,55,0.3)]">
            DUBAI
          </span>
        </motion.div>

        {/* LAYER 2 (z-20): Brand Name Reveal — Appears AFTER DUBAI zooms past, before Hero Intro Video */}
        <motion.div
          style={{
            opacity: brandOpacity,
            scale: brandScale,
            y: brandY,
          }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 pointer-events-none select-none will-change-transform"
        >
          <SkylineEmblem size={126} className="mb-5" />
          <h1 className="font-display font-semibold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-gold-metallic text-balance drop-shadow-[0_8px_40px_rgba(212,175,55,0.25)]">
            Skyline Real Estate
          </h1>
        </motion.div>

        {/* LAYER 3 (z-30): 4K UHD Burj Khalifa Transparent-BG PNG — Strictly IN FRONT of DUBAI */}
        <motion.div
          style={{
            scale: burjScale,
            y: burjY,
            opacity: burjOpacity,
            transformOrigin: '50% 50%',
          }}
          className="relative z-30 h-[86vh] sm:h-[90vh] flex items-end justify-center pointer-events-none select-none will-change-transform"
        >
          <motion.div
            style={{ x: burjParallaxX, y: burjParallaxY }}
            className="h-full flex items-end justify-center will-change-transform"
          >
            <img
              src={burjPngUrl ?? RAW_BURJ_SRC}
              alt="Burj Khalifa 4K architectural spire in Dubai"
              referrerPolicy="no-referrer"
              className={`h-full w-auto max-w-[92vw] object-contain drop-shadow-[0_0_52px_rgba(16,185,129,0.28)] ${
                burjPngUrl ? '' : 'mix-blend-screen'
              }`}
            />
          </motion.div>
        </motion.div>

        {/* LAYER 4 (z-40): Full-Screen 3D Perspective Hero Intro Video Reveal */}
        <motion.div
          style={{
            opacity: videoOpacity,
            scale: videoScale,
            rotateX: videoRotateX,
            y: videoY,
            pointerEvents: activeStage >= 3 ? 'auto' : 'none',
          }}
          className="absolute inset-0 z-40 w-full h-full will-change-transform"
        >
          <HeroIntroVideo
            isActive={activeStage >= 3}
            volumeMotion={videoVolume}
          />
        </motion.div>
      </div>
    </section>
  );
};
