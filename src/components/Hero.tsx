import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowRight, MessageCircle, Search } from 'lucide-react';
import { useMotionConfig } from '../hooks/useMotionConfig';
import { VehicleBodyType } from '../types/dealership';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

const Hero3DCanvas = lazy(() => import('./Hero3DCanvas'));

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface HeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedBody: VehicleBodyType | 'All';
  onBodyChange: (b: VehicleBodyType | 'All') => void;
  selectedBudget: string;
  onBudgetChange: (b: string) => void;
  onExploreClick: () => void;
  onSellClick: () => void;
  totalVehicles: number;
  introFinished: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  searchQuery,
  onSearchChange,
  selectedBody,
  onBodyChange,
  selectedBudget,
  onBudgetChange,
  onExploreClick,
  onSellClick,
  totalVehicles,
  introFinished,
}) => {
  const { isMobile, reducedMotion } = useMotionConfig();
  const sectionRef = useRef<HTMLElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subBlockRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);

  // Refs prevent per-frame React re-renders on mousemove and scroll
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgRef = useRef(0);
  const lastInteractionRef = useRef(
    typeof performance !== 'undefined' ? performance.now() : 0
  );
  const wakeRenderRef = useRef<(() => void) | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);
  const [viewMode, setViewMode] = useState<'studio' | '3d'>('studio');

  // Defer 3D WebGL initialization until after intro & first idle frame so initial load stays instant
  useEffect(() => {
    if (isMobile || reducedMotion || !introFinished) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setCanvasReady(true), { timeout: 300 });
      return () => win.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setCanvasReady(true), 120);
    return () => window.clearTimeout(t);
  }, [isMobile, reducedMotion, introFinished]);

  // Pause 3D canvas frameloop when scrolled past the Hero
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          lastInteractionRef.current = performance.now();
          wakeRenderRef.current?.();
        }
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Preserve exact entrance & scroll-driven parallax choreography
  useEffect(() => {
    if (reducedMotion || !introFinished) return;

    lastInteractionRef.current = performance.now();

    const ctx = gsap.context(() => {
      const lines = headlineRef.current?.querySelectorAll('.hero-line-inner');
      if (lines && lines.length > 0) {
        gsap.fromTo(
          lines,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.11,
            ease: 'power4.out',
          }
        );
      }

      gsap.fromTo(
        subBlockRef.current,
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, delay: 0.3, ease: 'power3.out' }
      );

      gsap.fromTo(
        filterBarRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, delay: 0.45, ease: 'power3.out' }
      );

      if (bgImgRef.current) {
        gsap.to(bgImgRef.current, {
          yPercent: 14,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => {
              scrollProgRef.current = self.progress;
              lastInteractionRef.current = performance.now();
              wakeRenderRef.current?.();
            },
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [introFinished, reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isMobile || reducedMotion) return;
    pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    lastInteractionRef.current = performance.now();
    wakeRenderRef.current?.();
  };

  const handleViewModeChange = (mode: 'studio' | '3d') => {
    lastInteractionRef.current = performance.now();
    setViewMode(mode);
    wakeRenderRef.current?.();
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[100svh] flex flex-col justify-between pt-28 sm:pt-32 pb-8 sm:pb-12 overflow-hidden bg-[#070E1C]"
    >
      {/* Layered Studio Photography + Existing 3D Wind-Tunnel Stage */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          ref={bgImgRef}
          src="/images/hero-gt.webp"
          srcSet="/images/hero-gt-md.webp 760w, /images/hero-gt.webp 1440w"
          sizes="100vw"
          width={1440}
          height={810}
          fetchPriority="high"
          decoding="sync"
          alt="Bharat Motors Showroom Studio Vehicle"
          style={{ willChange: 'transform' }}
          className={`w-full h-full object-cover object-center scale-[1.04] transition-opacity duration-700 ${
            viewMode === '3d' && !isMobile ? 'opacity-25' : 'opacity-80'
          }`}
        />

        {!isMobile && !reducedMotion && canvasReady && (
          <div
            className={`absolute inset-0 transition-opacity duration-700 ${
              viewMode === '3d' ? 'opacity-100' : 'opacity-45 mix-blend-screen'
            }`}
          >
            <CanvasErrorBoundary>
              <Suspense fallback={null}>
                <Hero3DCanvas
                  pointerRef={pointerRef}
                  scrollProgressRef={scrollProgRef}
                  lastInteractionRef={lastInteractionRef}
                  wakeRenderRef={wakeRenderRef}
                  viewMode={viewMode}
                  active={heroVisible}
                />
              </Suspense>
            </CanvasErrorBoundary>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#070E1C] via-[#070E1C]/35 to-[#070E1C]/75 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070E1C]/95 via-[#070E1C]/45 to-transparent pointer-events-none" />
      </div>

      {/* Top Row: Eyebrow + 3D / Film Stage Toggle */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-blue-300">
          <span className="w-8 h-px bg-blue-400" />
          <span>New Delhi</span>
        </div>

        {!isMobile && !reducedMotion && (
          <div className="flex items-center gap-1 p-1 border border-white/15 bg-[#0B1528]/90">
            <button
              type="button"
              onClick={() => handleViewModeChange('studio')}
              className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                viewMode === 'studio'
                  ? 'bg-white text-[#0B1528] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Studio Film
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('3d')}
              className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-white text-[#0B1528] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              3D Wind-Tunnel
            </button>
          </div>
        )}
      </div>

      {/* Middle Asymmetric Editorial Composition */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 my-auto py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h1
              ref={headlineRef}
              className="font-serif text-[3.1rem] sm:text-[5.2rem] lg:text-[6.8rem] font-medium leading-[0.94] tracking-[-0.02em] text-white"
            >
              <span className="block overflow-hidden">
                <span className="hero-line-inner block">EVERY DRIVE</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line-inner block">
                  HAS A{' '}
                  <span className="italic accent-highlight font-normal">
                    STORY.
                  </span>
                </span>
              </span>
            </h1>
          </div>

          <div ref={subBlockRef} className="lg:col-span-4 space-y-5 lg:pb-3">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light border-l border-blue-400/60 pl-4">
              Certified pre-owned hatchbacks, executive sedans, SUVs, and sports
              cars — verified across 151 mechanical, telemetry, and service
              history checkpoints.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton
                type="button"
                onClick={onExploreClick}
                data-cursor="EXPLORE"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-white hover:bg-blue-50 text-[#0B1528] text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Explore {totalVehicles} Vehicles
                <ArrowRight className="w-3.5 h-3.5" />
              </MagneticButton>

              <button
                type="button"
                onClick={onSellClick}
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/25 hover:border-white text-white text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Sell Your Car
                <ArrowDownRight className="w-3.5 h-3.5 text-blue-300" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Integrated Minimal Search & Quick Concierge Strip */}
      <div
        ref={filterBarRef}
        className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8"
      >
        <div className="border border-white/15 bg-[#0B1528]/95 p-3 sm:p-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-blue-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search marque, model, city (e.g. Swift, City, Creta, Fortuner)..."
                aria-label="Search cars by brand or model"
                className="w-full bg-[#111C33] border border-white/15 focus:border-blue-400 pl-10 pr-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-400 outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedBody}
                onChange={(e) =>
                  onBodyChange(e.target.value as VehicleBodyType | 'All')
                }
                aria-label="Filter by category"
                className="w-full bg-[#111C33] border border-white/15 focus:border-blue-400 px-3.5 py-3 text-xs sm:text-sm text-white outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Hatchback">Hatchbacks</option>
                <option value="Sedan">Sedans</option>
                <option value="MPV">MPVs</option>
                <option value="SUV">SUVs</option>
                <option value="Sports Car">Sports &amp; Performance</option>
                <option value="Luxury">Entry-Level Luxury</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedBudget}
                onChange={(e) => onBudgetChange(e.target.value)}
                aria-label="Filter by budget"
                className="w-full bg-[#111C33] border border-white/15 focus:border-blue-400 px-3.5 py-3 text-xs sm:text-sm text-white outline-none cursor-pointer"
              >
                <option value="all">Every Budget</option>
                <option value="under-15l">Under ₹15 Lakh</option>
                <option value="15l-to-40l">₹15 – ₹40 Lakh</option>
                <option value="40l-to-1cr">₹40 Lakh – ₹1.0 Cr</option>
                <option value="above-1cr">₹1.0 Cr+</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="button"
                onClick={onExploreClick}
                className="flex-1 py-3 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Find Drive
              </button>
              <a
                href="https://wa.me/911149028800?text=Hello%20Bharat%20Motors%2C%20I%20would%20like%20to%20enquire%20about%20your%20inventory."
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Concierge"
                className="px-3.5 py-3 border border-white/20 bg-white/5 hover:bg-emerald-600 hover:border-emerald-600 text-white flex items-center justify-center transition-colors"
                title="Direct WhatsApp Concierge"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
