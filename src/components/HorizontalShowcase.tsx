import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useMotionConfig } from '../hooks/useMotionConfig';
import { Vehicle } from '../types/dealership';
import { formatINR } from '../utils/format';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalShowcaseProps {
  vehicles: Vehicle[];
  onSelectCar: (car: Vehicle) => void;
}

export const HorizontalShowcase: React.FC<HorizontalShowcaseProps> = ({
  vehicles,
  onSelectCar,
}) => {
  const { isMobile, reducedMotion } = useMotionConfig();
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const featuredFilm = useMemo(() => {
    const featured = vehicles.filter((v) => v.isFeatured && v.status !== 'Sold');
    const source =
      featured.length >= 2
        ? featured
        : vehicles.filter((v) => v.status !== 'Sold');
    return (source.length > 0 ? source : vehicles).slice(0, 4);
  }, [vehicles]);

  useEffect(() => {
    if (
      isMobile ||
      reducedMotion ||
      !containerRef.current ||
      !trackRef.current ||
      featuredFilm.length === 0
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const totalScroll = track.scrollWidth - window.innerWidth;

      if (totalScroll <= 0) return;

      gsap.to(track, {
        x: -totalScroll,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          pin: true,
          scrub: 1,
          end: () => `+=${totalScroll}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(
                0.08,
                self.progress
              )})`;
            }
            const idx = Math.min(
              featuredFilm.length - 1,
              Math.floor(self.progress * featuredFilm.length)
            );
            if (idx !== activeIdxRef.current) {
              activeIdxRef.current = idx;
              setActiveIndex(idx);
            }
          },
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [isMobile, reducedMotion, featuredFilm.length]);

  if (featuredFilm.length === 0) return null;

  return (
    <section
      ref={containerRef}
      className="relative bg-[#0B1528] text-white border-t border-white/10 overflow-hidden"
    >
      {/* Top Filmstrip Header */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-blue-300">
            02 / FEATURED SHOWCASE
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium text-white mt-2">
            Signature{' '}
            <span className="italic accent-highlight font-normal">
              Vehicles
            </span>
          </h2>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <span className="font-mono text-xs text-blue-300">
            0{activeIndex + 1} / 0{featuredFilm.length}
          </span>
          <div className="w-40 h-[2px] bg-white/15 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-blue-400 origin-left"
              style={{ transform: 'scaleX(0.08)', willChange: 'transform' }}
            />
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-300">
            Scroll to Advance
          </span>
        </div>
      </div>

      {/* Horizontal Track (Pinned scrub on desktop, native horizontal scroll-snap on mobile) */}
      <div
        ref={trackRef}
        style={{ willChange: isMobile ? 'auto' : 'transform' }}
        className="flex gap-6 sm:gap-10 px-5 sm:px-12 pb-16 sm:pb-24 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none no-scrollbar"
      >
        {featuredFilm.map((car, index) => (
          <article
            key={car.id}
            onClick={() => onSelectCar(car)}
            className="snap-center shrink-0 w-[86vw] sm:w-[70vw] md:w-[64vw] lg:w-[56vw] group cursor-pointer"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-[#111C33] border border-white/15">
              <img
                src={car.primaryImage}
                srcSet={
                  car.imageMd
                    ? `${car.imageMd} 760w, ${car.primaryImage} 1440w`
                    : undefined
                }
                sizes="(max-width: 768px) 86vw, 56vw"
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
                alt={`${car.manufacturingYear} ${car.brand} ${car.model}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070E1C] via-transparent to-black/25" />

              <div className="absolute top-5 left-5 flex items-center gap-3">
                <span className="font-mono text-xs text-white bg-[#0B1528]/85 px-3 py-1 border border-white/25">
                  0{index + 1}
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-slate-200 bg-[#0B1528]/75 px-3 py-1 border border-white/15">
                  {car.bodyType}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-blue-300">
                    {car.manufacturingYear} · {car.brand}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-4xl text-white mt-0.5">
                    {car.model}
                  </h3>
                </div>

                <div className="text-right">
                  <p className="font-serif text-2xl sm:text-3xl text-white">
                    {formatINR(car.priceInr)}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-blue-300 mt-1">
                    View Details <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
