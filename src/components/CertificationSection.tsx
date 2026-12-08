import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, CheckCircle2, FileSearch, ShieldCheck, Truck } from 'lucide-react';
import { useMotionConfig } from '../hooks/useMotionConfig';

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  {
    icon: FileSearch,
    code: '01 / TELEMETRY & PAINT',
    title: '151-Point Inspection',
    desc: 'Every vehicle undergoes ECU diagnostics, ultrasonic paint-micron checks for original panels, and thorough mechanical inspection by brand specialists.',
    metric: 'Verified Original Factory Panels',
  },
  {
    icon: ShieldCheck,
    code: '02 / COVERAGE',
    title: 'Comprehensive Warranty',
    desc: 'Drive with confidence. Engine, transmission, and critical electrical coverage backed directly by Bharat Motors.',
    metric: 'Up to 18 Months Coverage',
  },
  {
    icon: Truck,
    code: '03 / LOGISTICS',
    title: 'Enclosed Pan-India Delivery',
    desc: 'From our New Delhi showroom directly to your doorstep in hydraulic enclosed carriers with real-time GPS tracking.',
    metric: '28+ Cities Served Nationwide',
  },
  {
    icon: Award,
    code: '04 / CONTINUITY',
    title: 'Assured Upgrade Buyback',
    desc: 'Seamless upgrade privileges within 24 months with pre-agreed valuation protection when trading up to your next car.',
    metric: 'Priority Trade-In Valuation',
  },
];

export const CertificationSection: React.FC = () => {
  const { reducedMotion } = useMotionConfig();
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 60%',
              end: 'bottom 80%',
              scrub: true,
            },
          }
        );
      }

      const items = sectionRef.current?.querySelectorAll('.pillar-chapter');
      items?.forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, x: 24 },
          {
            opacity: 1,
            x: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="certification"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#F1F5F9] text-slate-900 border-t border-slate-200 relative"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Editorial Left Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#1D4ED8] font-semibold">
              04 / THE BHARAT STANDARD
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.02] text-[#0B1528]">
              Quality without{' '}
              <span className="italic text-[#1D4ED8] font-normal">compromise.</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Only non-accidental, flood-free vehicles with documented
              dealership service records pass into our showroom inventory.
            </p>

            <div className="pt-5 space-y-3 border-t border-slate-300">
              {[
                'Verified odometer readings via OEM diagnostic logs',
                'Clear RTO hypothecation & pan-India NOC transfer support',
                'Tailored zero-depreciation insurance & bank financing',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Scrolling Chapters with Animated Progress Rail */}
          <div className="lg:col-span-7 relative pl-6 sm:pl-10">
            <div className="absolute left-0 top-2 bottom-2 w-[2px] bg-slate-300">
              <div
                ref={progressLineRef}
                className="w-full h-full bg-[#0B1528] origin-top"
              />
            </div>

            <div className="space-y-6">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.code}
                    className="pillar-chapter border border-slate-200 bg-white p-6 sm:p-8 space-y-4 hover:border-[#0B1528] transition-colors shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-[11px] tracking-[0.18em] text-[#1D4ED8] font-semibold">
                        {pillar.code}
                      </span>
                      <Icon className="w-5 h-5 text-[#0B1528]" />
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#0B1528]">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {pillar.desc}
                    </p>
                    <div className="pt-3 border-t border-slate-100 font-mono text-[11px] text-slate-500">
                      {pillar.metric}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
