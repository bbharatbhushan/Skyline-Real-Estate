/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { SkylineEmblem } from './components/SkylineLogo';
import { ScrollGlowLayer } from './components/ScrollGlowLayer';
import { ScrollHeroSequence } from './components/ScrollHeroSequence';

const ThreeDubaiBackdrop = lazy(() =>
  import('./components/ThreeDubaiBackdrop').then((m) => ({ default: m.ThreeDubaiBackdrop }))
);
const PropertyShowcase3D = lazy(() =>
  import('./components/PropertyShowcase3D').then((m) => ({ default: m.PropertyShowcase3D }))
);
const InstagramReelsFeed = lazy(() =>
  import('./components/InstagramReelsFeed').then((m) => ({ default: m.InstagramReelsFeed }))
);
const InteractiveSkylineViewer = lazy(() =>
  import('./components/InteractiveSkylineViewer').then((m) => ({
    default: m.InteractiveSkylineViewer,
  }))
);
const AdvisoryAndContact = lazy(() =>
  import('./components/AdvisoryAndContact').then((m) => ({ default: m.AdvisoryAndContact }))
);

export default function App() {
  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [headerElevated, setHeaderElevated] = useState(false);
  const [selectedPropertyForBooking, setSelectedPropertyForBooking] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = ratio;
      setHeaderElevated(window.scrollY > 40);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookViewing = (propertyTitle: string) => {
    setSelectedPropertyForBooking(propertyTitle);
    scrollToSection('contact');
  };

  return (
    <div className="relative min-h-screen bg-[#020806] text-[#F4F6F4]">
      {/* Fixed 3D WebGL Architectural Backdrop with 3D Emerald Diamonds (lazy-loaded) */}
      <Suspense fallback={null}>
        <ThreeDubaiBackdrop scrollProgressRef={scrollProgressRef} mouseRef={mouseRef} />
      </Suspense>

      {/* Plain-Canvas Emerald & Gold Scroll Glow Layer */}
      <ScrollGlowLayer />

      {/* Top Bar Contract: 3 clean single-line zones */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
          headerElevated
            ? 'bg-[#020806]/95 border-b border-[#D4AF37]/20'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Shiny Brand Crest Logo Only (Brand Name reveals in scroll sequence) */}
          <a
            href="#hero-sequence"
            aria-label="Skyline Real Estate Home"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-md shrink-0"
          >
            <SkylineEmblem size={50} />
          </a>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
          >
            <a
              href="#residences"
              className="hover:text-[#F5E1A4] transition-colors whitespace-nowrap shrink-0"
            >
              Residences
            </a>
            <a
              href="#reels"
              className="hover:text-[#F5E1A4] transition-colors whitespace-nowrap shrink-0"
            >
              Reels
            </a>
            <a
              href="#skyline-3d"
              className="hover:text-[#F5E1A4] transition-colors whitespace-nowrap shrink-0"
            >
              3D Skyline
            </a>
            <a
              href="#advisory"
              className="hover:text-[#F5E1A4] transition-colors whitespace-nowrap shrink-0"
            >
              Advisory
            </a>
            <a
              href="#contact"
              className="hover:text-[#F5E1A4] transition-colors whitespace-nowrap shrink-0"
            >
              Concierge
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E8C85E] text-[#020806] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Book Viewing
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Flow */}
      <main className="relative z-10">
        {/* 5-Stage Scroll Hero: Burj Khalifa -> DUBAI Behind -> Brand Reveal -> Hero Intro Video -> Website */}
        <ScrollHeroSequence />

        <Suspense
          fallback={
            <div className="py-24 text-center text-xs font-mono-data text-[#6EE7B7]">
              Loading Dubai Residences...
            </div>
          }
        >
          {/* Dynamic 3D Residence Cards & Dossier Modal */}
          <PropertyShowcase3D onBookViewing={handleBookViewing} />

          {/* Full-Screen Portrait 9:16 Instagram Reels Feeds */}
          <InstagramReelsFeed onBookViewing={handleBookViewing} />

          {/* Interactive 3D Three.js Downtown Dubai Architectural Massing */}
          <InteractiveSkylineViewer />

          {/* Private Advisory & Consultation Form */}
          <AdvisoryAndContact preselectedProperty={selectedPropertyForBooking} />
        </Suspense>
      </main>

      {/* Quiet Luxury Footer */}
      <footer className="relative z-10 border-t border-[#D4AF37]/20 bg-[#020806]/95">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <SkylineEmblem size={68} />
            <div>
              <div className="font-display text-lg font-semibold text-[#F5E1A4]">
                Skyline Real Estate
              </div>
              <div className="text-xs text-[#94A3B8]">
                Downtown Dubai · Palm Jumeirah · Dubai Marina
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
            <a href="#residences" className="hover:text-[#F5E1A4] transition-colors">
              Residences
            </a>
            <a href="#reels" className="hover:text-[#F5E1A4] transition-colors">
              Reels
            </a>
            <a href="#skyline-3d" className="hover:text-[#F5E1A4] transition-colors">
              3D Skyline
            </a>
            <a href="#advisory" className="hover:text-[#F5E1A4] transition-colors">
              Advisory
            </a>
            <a href="#contact" className="hover:text-[#F5E1A4] transition-colors">
              Private Viewing
            </a>
            <span className="text-[#64748B]">© 2026 Skyline Real Estate</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
