import React, { useEffect, useRef, useState } from 'react';
import { MotionValue } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';

interface HeroIntroVideoProps {
  isActive: boolean;
  volumeMotion: MotionValue<number>;
}

const HERO_VIDEO_SRC = '/assets/aistudio/Hero_Intro_Video_193c8209.mp4';
const HERO_VIDEO_POSTER = '/src/assets/images/dubai_penthouse_interior_1796585971253.jpg';

export const HeroIntroVideo: React.FC<HeroIntroVideoProps> = ({
  isActive,
  volumeMotion,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [userMuted, setUserMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [volumePct, setVolumePct] = useState(0);

  const userMutedRef = useRef(false);
  const isActiveRef = useRef(isActive);
  const targetVolRef = useRef(0);
  const currentVolRef = useRef(0);

  useEffect(() => {
    userMutedRef.current = userMuted;
  }, [userMuted]);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  // Real-time smoothed volume ramp driven by scroll progress (low-to-high on entry, slowly eases to mute on exit)
  useEffect(() => {
    targetVolRef.current = Math.max(0, Math.min(1, volumeMotion.get()));
    const unsub = volumeMotion.on('change', (rawVol: number) => {
      targetVolRef.current = Math.max(0, Math.min(1, rawVol));
    });

    let rafId = 0;
    const stepVolume = () => {
      const target = isActiveRef.current ? targetVolRef.current : 0;
      const cur = currentVolRef.current;
      const factor = target < cur ? 0.075 : 0.12;
      const next = Math.abs(target - cur) < 0.004 ? target : cur + (target - cur) * factor;
      currentVolRef.current = next;

      const pct = Math.round(next * 100);
      setVolumePct((prev) => (Math.abs(prev - pct) >= 2 || pct === 0 || pct === 100 ? pct : prev));

      const video = videoRef.current;
      if (video) {
        video.volume = Math.max(0, Math.min(1, next));
        if (!userMutedRef.current && !autoplayBlocked) {
          video.muted = next <= 0.008;
        }
        // Pause gracefully only after audio has slowed down and faded completely to mute
        if (target <= 0.008 && next <= 0.008 && !video.paused) {
          video.pause();
        }
      }

      rafId = requestAnimationFrame(stepVolume);
    };

    rafId = requestAnimationFrame(stepVolume);
    return () => {
      unsub();
      cancelAnimationFrame(rafId);
    };
  }, [volumeMotion, autoplayBlocked]);

  // Attempt playback when active and audible; gracefully fall back to muted autoplay if blocked prior to tap
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleScrollResume = (rawVol: number) => {
      if (!isActiveRef.current || userPaused) return;
      if (rawVol > 0.02 && video.paused) {
        video.volume = currentVolRef.current;
        video.muted = userMutedRef.current || autoplayBlocked || currentVolRef.current <= 0.008;
        video.play().catch(() => {});
      }
    };

    const unsubResume = volumeMotion.on('change', handleScrollResume);

    if (isActive && !userPaused && volumeMotion.get() > 0.01) {
      const targetVol = Math.max(0, Math.min(1, volumeMotion.get()));
      targetVolRef.current = targetVol;
      video.volume = currentVolRef.current;
      video.muted = userMutedRef.current || currentVolRef.current <= 0.008;

      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          video.muted = true;
          setAutoplayBlocked(true);
          video.play().catch(() => {});
        });
      }
    }

    return () => {
      unsubResume();
    };
  }, [isActive, userPaused, volumeMotion, autoplayBlocked]);

  // Unlock unmuted scroll-volume audio on any user pointer/key gesture across the page
  useEffect(() => {
    const unlockAudio = () => {
      const video = videoRef.current;
      if (!video || userMutedRef.current) return;
      setAutoplayBlocked(false);
      const targetVol = Math.max(0, Math.min(1, volumeMotion.get()));
      targetVolRef.current = targetVol;
      if (isActiveRef.current) {
        video.muted = currentVolRef.current <= 0.008 && targetVol <= 0.008;
        if (video.paused && !userPaused) {
          video.play().catch(() => {});
        }
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, [volumeMotion, userPaused]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      if (!userMuted) {
        setAutoplayBlocked(false);
        video.muted = volumeMotion.get() <= 0.01;
      }
      video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (autoplayBlocked || userMuted) {
      setUserMuted(false);
      setAutoplayBlocked(false);
      const vol = Math.max(0.15, Math.min(1, volumeMotion.get()));
      video.muted = false;
      video.volume = vol;
      if (video.paused) {
        setUserPaused(false);
        video.play().catch(() => {});
      }
    } else {
      setUserMuted(true);
      video.muted = true;
    }
  };

  const isEffectivelyMuted = userMuted || autoplayBlocked || volumePct <= 1;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#020806]">
      {/* Pure Full-Screen 100vw x 100vh Video Surface (No Overlay Text) */}
      <video
        ref={videoRef}
        src={HERO_VIDEO_SRC}
        poster={HERO_VIDEO_POSTER}
        preload={isActive ? 'auto' : 'metadata'}
        muted={userMuted || autoplayBlocked}
        loop
        playsInline
        onClick={togglePlay}
        className="w-full h-full object-cover block cursor-pointer"
        aria-label="Skyline Real Estate Dubai Full Screen Intro Video"
      />

      {/* Minimal Icon-Only Audio Toggle (No Text Overlays) */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isEffectivelyMuted ? 'Unmute intro video' : 'Mute intro video'}
        className="absolute bottom-6 right-6 z-20 inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D4AF37]/35 bg-[#020806]/65 text-[#F5E1A4] hover:border-[#D4AF37] transition-colors cursor-pointer"
      >
        {isEffectivelyMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
    </div>
  );
};
