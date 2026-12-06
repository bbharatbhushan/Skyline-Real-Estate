import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Link2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Share2,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SkylineEmblem } from './SkylineLogo';
import { DUBAI_RESIDENCES, formatAEDShort, formatINRCrore } from '../data/properties';

interface InstagramReelsFeedProps {
  onBookViewing: (propertyTitle: string) => void;
}

interface ReelItem {
  id: string;
  kind: 'video' | 'portrait-motion' | 'ig-embed';
  mediaSrc: string;
  posterSrc?: string;
  embedUrl?: string;
  handle: string;
  district: string;
  residenceTitle: string;
  caption: string;
  priceAED?: number;
  priceINR?: number;
  likes: number;
  saves: number;
  durationSec: number;
  isCustom?: boolean;
}

const CUSTOM_REELS_KEY = 'skyline_custom_ig_reels_v1';

const BASE_REELS: ReelItem[] = [
  {
    id: 'reel-skyline-film',
    kind: 'video',
    mediaSrc: '/assets/aistudio/Hero_Intro_Video_193c8209.mp4',
    posterSrc: '/src/assets/images/reel_burj_skyline_1796595551515.jpg',
    handle: '@skyline.dubai',
    district: 'Downtown Dubai',
    residenceTitle: DUBAI_RESIDENCES[0].title,
    caption:
      'Step inside the future of Dubai architectural living—private sky floors curated by Skyline Real Estate.',
    priceAED: DUBAI_RESIDENCES[0].priceAED,
    priceINR: DUBAI_RESIDENCES[0].priceINR,
    likes: 4820,
    saves: 912,
    durationSec: 15,
  },
  {
    id: 'reel-burj-crown',
    kind: 'portrait-motion',
    mediaSrc: '/src/assets/images/reel_burj_skyline_1796595551515.jpg',
    handle: '@skyline.dubai',
    district: 'Downtown Boulevard',
    residenceTitle: DUBAI_RESIDENCES[0].title,
    caption:
      '74th-floor emerald marble sky terrace with a cantilevered plunge pool aligned to the Burj Khalifa spire.',
    priceAED: DUBAI_RESIDENCES[0].priceAED,
    priceINR: DUBAI_RESIDENCES[0].priceINR,
    likes: 3640,
    saves: 745,
    durationSec: 9,
  },
  {
    id: 'reel-palm-crescent',
    kind: 'portrait-motion',
    mediaSrc: '/src/assets/images/reel_palm_villa_1796595552397.jpg',
    handle: '@skyline.dubai',
    district: 'Palm Jumeirah Frond N',
    residenceTitle: DUBAI_RESIDENCES[1].title,
    caption:
      '45 meters of private crescent sand paired with a 22m heated emerald infinity pool facing sunset.',
    priceAED: DUBAI_RESIDENCES[1].priceAED,
    priceINR: DUBAI_RESIDENCES[1].priceINR,
    likes: 5190,
    saves: 1280,
    durationSec: 9,
  },
  {
    id: 'reel-marina-yacht',
    kind: 'portrait-motion',
    mediaSrc: '/src/assets/images/reel_marina_yacht_1796595552753.jpg',
    handle: '@skyline.dubai',
    district: 'Dubai Marina Promenade',
    residenceTitle: DUBAI_RESIDENCES[2].title,
    caption:
      'Twilight harbourfront duplex with wrap-around glass entertaining deck and private 75ft yacht berth.',
    priceAED: DUBAI_RESIDENCES[2].priceAED,
    priceINR: DUBAI_RESIDENCES[2].priceINR,
    likes: 2980,
    saves: 618,
    durationSec: 9,
  },
  {
    id: 'reel-creek-atrium',
    kind: 'portrait-motion',
    mediaSrc: '/src/assets/images/reel_creek_lobby_1796595553993.jpg',
    handle: '@skyline.dubai',
    district: 'Dubai Creek Harbour',
    residenceTitle: DUBAI_RESIDENCES[3].title,
    caption:
      'Triple-height bookmatched emerald marble atrium and fluted brushed-gold columns overlooking Creek Island.',
    priceAED: DUBAI_RESIDENCES[3].priceAED,
    priceINR: DUBAI_RESIDENCES[3].priceINR,
    likes: 2410,
    saves: 504,
    durationSec: 9,
  },
];

function extractInstagramReelEmbed(rawUrl: string): { code: string; embedUrl: string } | null {
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
  if (!match || !match[1]) return null;
  const code = match[1];
  return {
    code,
    embedUrl: `https://www.instagram.com/reel/${code}/embed/`,
  };
}

function formatCompactCount(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(n);
}

export const InstagramReelsFeed: React.FC<InstagramReelsFeedProps> = ({ onBookViewing }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const feedScrollRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const [customReels, setCustomReels] = useState<ReelItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_REELS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as ReelItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const reels = useMemo(() => [...customReels, ...BASE_REELS], [customReels]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sectionInView, setSectionInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isCinemaFullscreen, setIsCinemaFullscreen] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const progressRef = useRef(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [igInputUrl, setIgInputUrl] = useState('');
  const [igInputCaption, setIgInputCaption] = useState('');
  const [igInputError, setIgInputError] = useState('');

  const activeReel = reels[activeIndex] ?? reels[0];

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_REELS_KEY, JSON.stringify(customReels));
    } catch {
      // Ignore storage quota errors
    }
  }, [customReels]);

  // Detect when Reels section enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setSectionInView(entry.isIntersecting);
      },
      { threshold: 0.45 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Scroll to a specific Reel inside the vertical portrait snap feed
  const goToReel = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(reels.length - 1, nextIdx));
      setActiveIndex(clamped);
      setIsPaused(false);
      progressRef.current = 0;
      setProgressPct(0);
      const container = feedScrollRef.current;
      if (container) {
        const cardHeight = container.clientHeight;
        container.scrollTo({
          top: clamped * cardHeight,
          behavior: 'smooth',
        });
      }
    },
    [reels.length]
  );

  // Sync activeIndex when user swipes / scrolls inside the snap-mandatory portrait container
  const handleFeedScroll = () => {
    const container = feedScrollRef.current;
    if (!container || container.clientHeight === 0) return;
    const idx = Math.round(container.scrollTop / container.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < reels.length) {
      setActiveIndex(idx);
      setIsPaused(false);
      progressRef.current = 0;
      setProgressPct(0);
    }
  };

  // Keyboard navigation while section is active or in full-screen mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!sectionInView && !isCinemaFullscreen) return;
      if (showAddModal) {
        if (e.key === 'Escape') setShowAddModal(false);
        return;
      }
      if (e.key === 'Escape' && isCinemaFullscreen) {
        setIsCinemaFullscreen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        goToReel(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goToReel(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sectionInView, isCinemaFullscreen, showAddModal, activeIndex, goToReel]);

  // Sync browser native fullscreen exit with state
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsCinemaFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullScreen = () => {
    if (!isCinemaFullscreen) {
      setIsCinemaFullscreen(true);
      const target = sectionRef.current;
      if (target && typeof target.requestFullscreen === 'function') {
        target.requestFullscreen().catch(() => {
          // CSS fixed inset-0 fallback still applies cleanly in iframe environments
        });
      }
    } else {
      setIsCinemaFullscreen(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  // Manage playback & progress timer for video vs portrait-motion reels
  useEffect(() => {
    const shouldRun = (sectionInView || isCinemaFullscreen) && !isPaused;

    // Sync HTML5 video elements
    reels.forEach((item, idx) => {
      if (item.kind !== 'video') return;
      const vid = videoRefs.current[item.id];
      if (!vid) return;
      vid.muted = isMuted;
      if (idx === activeIndex && shouldRun) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });

    if (!shouldRun || !activeReel || activeReel.kind === 'ig-embed') return;

    if (activeReel.kind === 'video') {
      const vid = videoRefs.current[activeReel.id];
      if (!vid) return;
      const onTime = () => {
        if (vid.duration > 0) {
          const pct = (vid.currentTime / vid.duration) * 100;
          progressRef.current = pct;
          setProgressPct(pct);
        }
      };
      vid.addEventListener('timeupdate', onTime);
      return () => vid.removeEventListener('timeupdate', onTime);
    }

    // Smooth auto-advancing timer for 9:16 portrait motion reels
    const totalMs = activeReel.durationSec * 1000;
    const start = performance.now() - (progressRef.current / 100) * totalMs;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      progressRef.current = pct;
      setProgressPct(pct);
      if (pct >= 100) {
        if (activeIndex < reels.length - 1) {
          goToReel(activeIndex + 1);
        } else {
          goToReel(0);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeIndex, activeReel, isPaused, isMuted, sectionInView, isCinemaFullscreen, reels, goToReel]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleShare = (reel: ReelItem) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#reels`;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(reel.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === reel.id ? null : cur));
    }, 1800);
  };

  const handleAddInstagramReel = (e: React.FormEvent) => {
    e.preventDefault();
    setIgInputError('');
    const parsed = extractInstagramReelEmbed(igInputUrl);
    if (!parsed) {
      setIgInputError('Enter a valid Instagram Reel link (e.g. https://www.instagram.com/reel/...).');
      return;
    }

    const newReel: ReelItem = {
      id: `ig-${parsed.code}-${Date.now()}`,
      kind: 'ig-embed',
      mediaSrc: '/src/assets/images/reel_burj_skyline_1796595551515.jpg',
      embedUrl: parsed.embedUrl,
      handle: '@skyline.dubai',
      district: 'Instagram Reel',
      residenceTitle: DUBAI_RESIDENCES[0].title,
      caption: igInputCaption.trim() || 'Featured Dubai luxury property showcase from Instagram.',
      likes: 1200,
      saves: 240,
      durationSec: 15,
      isCustom: true,
    };

    setCustomReels((prev) => [newReel, ...prev]);
    setIgInputUrl('');
    setIgInputCaption('');
    setShowAddModal(false);
    window.setTimeout(() => goToReel(0), 60);
  };

  const removeCustomReel = (id: string) => {
    setCustomReels((prev) => prev.filter((r) => r.id !== id));
    setActiveIndex(0);
  };

  return (
    <section
      ref={sectionRef}
      id="reels"
      aria-label="Instagram Reels Portrait Feeds"
      className={
        isCinemaFullscreen
          ? 'fixed inset-0 z-50 h-[100dvh] w-screen bg-[#020806] overflow-hidden flex items-center justify-center'
          : 'relative z-10 h-[100dvh] w-full bg-[#020806] overflow-hidden flex items-center justify-center border-y border-[#D4AF37]/20'
      }
    >
      {/* Ambient Deep Blurred Portrait Backdrop (keeps full-screen stage lush while preserving true 9:16 portrait geometry) */}
      {activeReel && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          <img
            src={activeReel.posterSrc ?? activeReel.mediaSrc}
            alt=""
            className="w-full h-full object-cover scale-110 blur-3xl opacity-25 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#020806]/85 via-[#020806]/55 to-[#020806]/90" />
        </div>
      )}

      {/* Subtle Left Editorial Anchor (Desktop Wide Screens Only — Zero Viewport Occlusion) */}
      <div className="hidden xl:flex flex-col justify-between absolute left-10 top-24 bottom-12 w-72 z-20 pointer-events-auto">
        <div className="space-y-3">
          <p className="text-xs font-mono-data tracking-[0.22em] uppercase text-[#10B981]">
            Portrait Reels Feed
          </p>
          <h2 className="font-display text-4xl font-semibold text-[#F4F6F4] tracking-tight leading-tight text-balance">
            Dubai in <span className="text-gold-metallic">9:16 Reels</span>
          </h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            Swipe or scroll vertically inside the portrait frame to tour Dubai&apos;s finest penthouses, beachfront villas, and marina duplexes.
          </p>
        </div>

        {/* Clickable Vertical Reel Queue Selector */}
        <div className="space-y-2">
          {reels.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToReel(idx)}
                className={`w-full flex items-center gap-3 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#071D15]/95 border-[#D4AF37]/55 text-[#F5E1A4]'
                    : 'bg-[#04100B]/70 border-[#10B981]/15 text-[#94A3B8] hover:text-[#F4F6F4] hover:border-[#10B981]/35'
                }`}
              >
                <div className="w-8 h-12 rounded-md overflow-hidden shrink-0 bg-[#020806]">
                  <img
                    src={item.posterSrc ?? item.mediaSrc}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate">{item.residenceTitle}</div>
                  <div className="text-[11px] text-[#6EE7B7] truncate">{item.district}</div>
                </div>
                <span className="font-mono-data text-[11px] text-[#D4AF37] shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CENTERED FULL-SCREEN 9:16 PORTRAIT REELS FEED CONTAINER */}
      <div
        className={`relative z-20 flex items-center justify-center gap-4 ${
          isCinemaFullscreen
            ? 'h-[100dvh] w-full sm:w-auto sm:py-3'
            : 'h-[100dvh] w-full sm:w-auto pt-16 pb-3 sm:pt-20 sm:pb-6'
        }`}
      >
        {/* True 9:16 Portrait Feed Frame */}
        <div
          className={`relative h-full w-full sm:w-auto sm:aspect-[9/16] max-w-[100vw] sm:max-w-[460px] bg-[#030A07] overflow-hidden ${
            isCinemaFullscreen
              ? 'sm:rounded-2xl sm:border sm:border-[#D4AF37]/40'
              : 'sm:rounded-2xl sm:border sm:border-[#D4AF37]/35 shadow-[0_28px_90px_rgba(0,0,0,0.85)]'
          }`}
        >
          {/* Top Story / Reel Segmented Progress Bar */}
          <div
            aria-hidden="true"
            className="absolute top-2.5 inset-x-3 z-30 flex items-center gap-1 pointer-events-none"
          >
            {reels.map((r, idx) => {
              const fill =
                idx < activeIndex ? 100 : idx === activeIndex ? progressPct : 0;
              return (
                <div
                  key={r.id}
                  className="flex-1 h-0.5 rounded-full bg-white/25 overflow-hidden"
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#10B981] to-[#F5E1A4] transition-[width] duration-100"
                    style={{ width: `${fill}%` }}
                  />
                </div>
              );
            })}
          </div>

          {/* Top Portrait Reels Header Controls */}
          <div className="absolute top-5 inset-x-3.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-2 pointer-events-auto">
              <span className="font-display text-lg font-semibold text-[#F4F6F4] tracking-tight drop-shadow">
                Reels
              </span>
              <span className="font-mono-data text-[11px] text-[#F5E1A4]">
                {String(activeIndex + 1).padStart(2, '0')} / {String(reels.length).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                aria-label="Add Instagram Reel URL"
                title="Watch or add an Instagram Reel URL"
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-[#020806]/65 border border-[#D4AF37]/35 text-[11px] font-medium text-[#F5E1A4] hover:border-[#D4AF37] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Reel</span>
              </button>

              {activeReel?.kind === 'video' && (
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'Unmute reel audio' : 'Mute reel audio'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#020806]/65 border border-[#D4AF37]/35 text-[#F5E1A4] hover:border-[#D4AF37] transition-colors cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullScreen}
                aria-label={isCinemaFullscreen ? 'Exit full screen' : 'Expand full screen'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#020806]/65 border border-[#D4AF37]/35 text-[#F5E1A4] hover:border-[#D4AF37] transition-colors cursor-pointer"
              >
                {isCinemaFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Vertical Snap-Scrolling Portrait Feed */}
          <div
            ref={feedScrollRef}
            onScroll={handleFeedScroll}
            className="h-full w-full overflow-y-auto snap-y snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {reels.map((item, idx) => {
              const isActive = idx === activeIndex;
              const isLiked = !!likedIds[item.id];
              const isSaved = !!savedIds[item.id];
              const displayLikes = item.likes + (isLiked ? 1 : 0);
              const displaySaves = item.saves + (isSaved ? 1 : 0);

              return (
                <article
                  key={item.id}
                  className="relative h-full w-full snap-start snap-always shrink-0 overflow-hidden bg-[#020806]"
                >
                  {/* Reel Media Surface in 9:16 Portrait */}
                  {item.kind === 'ig-embed' && item.embedUrl ? (
                    <iframe
                      src={item.embedUrl}
                      title={`Instagram Reel ${item.id}`}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0 bg-[#020806]"
                    />
                  ) : item.kind === 'video' ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[item.id] = el;
                      }}
                      src={item.mediaSrc}
                      poster={item.posterSrc}
                      muted={isMuted}
                      loop
                      playsInline
                      preload={isActive ? 'auto' : 'metadata'}
                      onClick={() => setIsPaused((p) => !p)}
                      className="w-full h-full object-cover cursor-pointer"
                    />
                  ) : (
                    <div
                      onClick={() => setIsPaused((p) => !p)}
                      className="w-full h-full overflow-hidden cursor-pointer"
                    >
                      <img
                        src={item.mediaSrc}
                        alt={item.residenceTitle}
                        loading={idx <= 1 ? 'eager' : 'lazy'}
                        referrerPolicy="no-referrer"
                        style={{
                          transform:
                            isActive && !isPaused ? 'scale(1.08) translateY(-1.5%)' : 'scale(1)',
                          transition: `transform ${item.durationSec}s linear`,
                        }}
                        className="w-full h-full object-cover will-change-transform"
                      />
                    </div>
                  )}

                  {/* Paused Play Indicator */}
                  {isActive && isPaused && item.kind !== 'ig-embed' && (
                    <button
                      type="button"
                      onClick={() => setIsPaused(false)}
                      aria-label="Resume reel"
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-16 h-16 rounded-full bg-[#020806]/65 border border-[#D4AF37]/50 text-[#F5E1A4] flex items-center justify-center cursor-pointer"
                    >
                      <Play className="w-7 h-7 ml-0.5" />
                    </button>
                  )}

                  {/* Top & Bottom Measured Scrims for Contrast */}
                  {item.kind !== 'ig-embed' && (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#020806]/80 to-transparent pointer-events-none"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#020806]/95 via-[#020806]/65 to-transparent pointer-events-none"
                      />
                    </>
                  )}

                  {/* Right-Side Portrait Reels Action Rail */}
                  <div className="absolute right-3 bottom-6 z-20 flex flex-col items-center gap-4">
                    {item.kind !== 'ig-embed' && (
                      <button
                        type="button"
                        onClick={() => setIsPaused((p) => !p)}
                        aria-label={isPaused ? 'Play reel' : 'Pause reel'}
                        className="flex flex-col items-center gap-1 text-[#F4F6F4] hover:text-[#F5E1A4] transition-colors cursor-pointer"
                      >
                        <span className="w-10 h-10 rounded-full bg-[#020806]/60 border border-white/15 flex items-center justify-center">
                          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleLike(item.id)}
                      aria-label="Like reel"
                      className="flex flex-col items-center gap-1 text-[#F4F6F4] cursor-pointer"
                    >
                      <span
                        className={`w-10 h-10 rounded-full bg-[#020806]/60 border flex items-center justify-center transition-colors ${
                          isLiked
                            ? 'border-[#F5E1A4]/70 text-[#F5E1A4]'
                            : 'border-white/15 text-[#F4F6F4] hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#F5E1A4]' : ''}`} />
                      </span>
                      <span className="font-mono-data text-[11px] text-[#E2E8F0]">
                        {formatCompactCount(displayLikes)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSave(item.id)}
                      aria-label="Save reel"
                      className="flex flex-col items-center gap-1 text-[#F4F6F4] cursor-pointer"
                    >
                      <span
                        className={`w-10 h-10 rounded-full bg-[#020806]/60 border flex items-center justify-center transition-colors ${
                          isSaved
                            ? 'border-[#10B981]/80 text-[#6EE7B7]'
                            : 'border-white/15 text-[#F4F6F4] hover:border-[#10B981]/50'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#6EE7B7]' : ''}`} />
                      </span>
                      <span className="font-mono-data text-[11px] text-[#E2E8F0]">
                        {formatCompactCount(displaySaves)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      aria-label="Share reel link"
                      className="flex flex-col items-center gap-1 text-[#F4F6F4] cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-full bg-[#020806]/60 border border-white/15 hover:border-[#D4AF37]/50 flex items-center justify-center">
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4 text-[#10B981]" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </span>
                      <span className="text-[10px] text-[#CBD5E1]">
                        {copiedId === item.id ? 'Copied' : 'Share'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isCinemaFullscreen) toggleFullScreen();
                        onBookViewing(item.residenceTitle);
                      }}
                      aria-label={`Book private viewing for ${item.residenceTitle}`}
                      className="flex flex-col items-center gap-1 text-[#020806] cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-full bg-[#D4AF37] hover:bg-[#E8C85E] flex items-center justify-center transition-colors">
                        <Calendar className="w-4 h-4" />
                      </span>
                      <span className="text-[10px] font-medium text-[#F5E1A4]">View</span>
                    </button>

                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => removeCustomReel(item.id)}
                        aria-label="Remove added reel"
                        className="w-9 h-9 rounded-full bg-[#020806]/70 border border-red-400/35 text-red-300 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Lower-Left Reel Profile, Residence Caption & AED/INR Price */}
                  {item.kind !== 'ig-embed' && (
                    <div className="absolute left-4 right-16 bottom-6 z-20 space-y-2 pointer-events-auto">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-[#051811] border border-[#D4AF37]/45 flex items-center justify-center overflow-hidden shrink-0">
                          <SkylineEmblem size={26} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5E1A4]">
                            <span>{item.handle}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#6EE7B7] font-normal truncate">
                              {item.district}
                            </span>
                          </div>
                          <div className="text-xs font-medium text-[#F4F6F4] truncate">
                            {item.residenceTitle}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs sm:text-[13px] text-[#E2E8F0] leading-relaxed line-clamp-2">
                        {item.caption}
                      </p>

                      {item.priceAED && item.priceINR && (
                        <div className="flex items-center gap-2 text-xs font-mono-data">
                          <span className="text-[#F5E1A4] font-medium">
                            {formatAEDShort(item.priceAED)}
                          </span>
                          <span aria-hidden="true" className="text-[#64748B]">
                            ·
                          </span>
                          <span className="text-[#6EE7B7]">
                            {formatINRCrore(item.priceINR)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (isCinemaFullscreen) toggleFullScreen();
                              onBookViewing(item.residenceTitle);
                            }}
                            className="ml-auto inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-[#F5E1A4] hover:text-[#D4AF37] cursor-pointer"
                          >
                            <span>Book Tour</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Desktop Up/Down Portrait Feed Navigation Controls */}
        <div className="hidden sm:flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => goToReel(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous reel"
            className="w-11 h-11 rounded-full bg-[#05150F]/90 border border-[#D4AF37]/35 text-[#F5E1A4] hover:border-[#D4AF37] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => goToReel(activeIndex + 1)}
            disabled={activeIndex === reels.length - 1}
            aria-label="Next reel"
            className="w-11 h-11 rounded-full bg-[#05150F]/90 border border-[#D4AF37]/35 text-[#F5E1A4] hover:border-[#D4AF37] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Add Real Instagram Reel URL Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-reel-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020806]/85"
          onClick={() => setShowAddModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#05120D] border border-[#D4AF37]/40 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#D4AF37]" />
                <h3 id="add-reel-title" className="font-display text-xl font-semibold text-[#F5E1A4]">
                  Add Instagram Reel to Feed
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg bg-[#020806] border border-[#D4AF37]/25 text-[#CBD5E1] hover:text-[#F5E1A4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddInstagramReel} className="space-y-3.5">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CBD5E1]">Instagram Reel URL</span>
                <input
                  type="url"
                  required
                  value={igInputUrl}
                  onChange={(e) => setIgInputUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#020806] border border-[#10B981]/30 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F4F6F4] placeholder:text-[#475569]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CBD5E1]">Optional Caption</span>
                <input
                  type="text"
                  value={igInputCaption}
                  onChange={(e) => setIgInputCaption(e.target.value)}
                  placeholder="Penthouse walkthrough in Downtown Dubai"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#020806] border border-[#10B981]/30 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F4F6F4] placeholder:text-[#475569]"
                />
              </label>

              {igInputError && (
                <p role="alert" className="text-xs text-[#FCA5A5]">
                  {igInputError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#10B981]/25 text-xs text-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E8C85E] text-[#020806] text-xs font-semibold cursor-pointer"
                >
                  Add to Portrait Feed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
