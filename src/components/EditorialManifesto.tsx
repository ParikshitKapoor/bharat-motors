import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionConfig } from '../hooks/useMotionConfig';

gsap.registerPlugin(ScrollTrigger);

export const EditorialManifesto: React.FC = () => {
  const { reducedMotion, isMobile } = useMotionConfig();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const maskWrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const words = headlineRef.current?.querySelectorAll('.manifesto-word');
      if (words && words.length > 0) {
        gsap.fromTo(
          words,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headlineRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      if (maskWrapRef.current) {
        gsap.fromTo(
          maskWrapRef.current,
          { clipPath: 'inset(18% 0% 18% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.15,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: maskWrapRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }

      if (!isMobile && imgRef.current) {
        gsap.fromTo(
          imgRef.current,
          { yPercent: -8, scale: 1.12 },
          {
            yPercent: 8,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: maskWrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, isMobile]);

  const words = ['YOUR', 'NEXT', 'CHAPTER', 'STARTS', 'HERE.'];

  return (
    <section
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#F8FAFC] text-[#0F172A] border-t border-slate-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Asymmetric Editorial Statement */}
          <div className="lg:col-span-6 space-y-8">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#1D4ED8] font-semibold">
                01 / ABOUT BHARAT MOTORS
              </span>
              <span className="h-px flex-1 max-w-[120px] bg-slate-300" />
            </div>

            <h2
              ref={headlineRef}
              className="font-serif text-4xl sm:text-6xl lg:text-[4.2rem] font-medium leading-[0.98] tracking-tight text-[#0B1528]"
            >
              {words.map((w, idx) => (
                <span key={w} className="inline-block overflow-hidden mr-3.5 sm:mr-4">
                  <span
                    className={`manifesto-word inline-block ${
                      idx === 4 ? 'italic text-[#1D4ED8] font-normal' : ''
                    }`}
                  >
                    {w}
                  </span>
                </span>
              ))}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
              Whether you are acquiring an agile hot hatchback for daily
              driving, an executive sedan, or a collector sports car, Bharat
              Motors curates verified pre-owned vehicles with transparent
              history, single-owner provenance, and dealership-backed peace of
              mind.
            </p>

            {/* Clean Typographic Ledger */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200">
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B1528]">
                  151
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500 mt-1">
                  Inspection Checks
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#1D4ED8]">
                  100%
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500 mt-1">
                  Verified Service Logs
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B1528]">
                  24 Hr
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500 mt-1">
                  Direct Buyout
                </p>
              </div>
            </div>
          </div>

          {/* Right Overlapping Masked Photograph */}
          <div className="lg:col-span-6 relative">
            <div
              ref={maskWrapRef}
              className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] overflow-hidden bg-slate-900 border border-slate-200"
            >
              <img
                ref={imgRef}
                src="/images/showroom-atelier.webp"
                srcSet="/images/showroom-atelier-md.webp 760w, /images/showroom-atelier.webp 1440w"
                sizes="(max-width: 1024px) 100vw, 50vw"
                width={1440}
                height={810}
                loading="lazy"
                decoding="async"
                alt="Bharat Motors Architectural Showroom Lounge"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/70 via-transparent to-transparent" />
            </div>

            {/* Layered Overlapping Offset Caption Plate */}
            <div className="relative sm:absolute sm:-bottom-6 sm:-left-8 bg-[#0B1528] text-white px-6 py-5 max-w-xs shadow-lg mt-4 sm:mt-0 border-l-4 border-[#2563EB]">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-blue-300">
                Certified Selection
              </p>
              <p className="font-serif text-xl mt-1">
                9 out of 10 offered vehicles are declined at inspection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
