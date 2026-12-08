import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMotionConfig } from '../hooks/useMotionConfig';

interface CinematicIntroProps {
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const { reducedMotion } = useMotionConfig();
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const letters = wordmarkRef.current?.querySelectorAll('.bm-char');
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete();
        },
      });
      tlRef.current = tl;

      tl.fromTo(
        lineRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power3.inOut' }
      )
        .fromTo(
          letters ?? [],
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.032,
            ease: 'power3.out',
          },
          '-=0.25'
        )
        .fromTo(
          subRef.current,
          { opacity: 0, letterSpacing: '0.5em' },
          {
            opacity: 1,
            letterSpacing: '0.32em',
            duration: 0.6,
            ease: 'power2.out',
          },
          '-=0.3'
        )
        .to(rootRef.current, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.85,
          delay: 0.45,
          ease: 'power4.inOut',
        });
    }, rootRef);

    return () => ctx.revert();
  }, [onComplete, reducedMotion]);

  const handleSkip = () => {
    if (tlRef.current) {
      tlRef.current.kill();
    }
    if (rootRef.current) {
      gsap.to(rootRef.current, {
        opacity: 0,
        duration: 0.3,
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  if (reducedMotion) return null;

  const title = 'BHARAT MOTORS';

  return (
    <div
      ref={rootRef}
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[100] bg-[#070E1C] flex flex-col items-center justify-center px-6 select-none overflow-hidden"
    >
      {/* Subtle studio lighting radial glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(59,130,246,0.16),transparent_60%)] pointer-events-none"
      />

      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-6 right-6 sm:top-8 sm:right-10 text-[10px] uppercase tracking-[0.26em] text-slate-300 hover:text-white transition-colors border border-white/15 px-4 py-2 rounded-sm cursor-pointer"
      >
        Skip Intro →
      </button>

      <div className="relative z-10 text-center space-y-5">
        {/* Monogram Crest */}
        <div className="w-14 h-14 mx-auto rounded-full border border-white/25 flex items-center justify-center bg-[#0B1528]">
          <span className="font-serif text-xl font-semibold tracking-widest text-white">
            BM
          </span>
        </div>

        {/* Wordmark */}
        <div
          ref={wordmarkRef}
          className="font-serif text-3xl sm:text-5xl md:text-6xl tracking-[0.22em] font-medium text-white overflow-hidden"
        >
          {title.split('').map((ch, idx) => (
            <span key={idx} className="bm-char inline-block">
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>

        {/* Hairline Studio Light Bar */}
        <div
          ref={lineRef}
          className="w-48 sm:w-72 h-px mx-auto bg-gradient-to-r from-transparent via-blue-400 to-transparent origin-center"
        />

        <p
          ref={subRef}
          className="text-[10px] sm:text-xs uppercase tracking-[0.32em] text-slate-300"
        >
          New Delhi
        </p>
      </div>
    </div>
  );
};
