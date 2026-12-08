import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useMotionConfig } from '../hooks/useMotionConfig';

export const CustomCursor: React.FC = () => {
  const { isTouch, isMobile, reducedMotion } = useMotionConfig();
  const cursorRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (isTouch || isMobile || reducedMotion || !cursorRef.current) return;

    const el = cursorRef.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      gsap.to(el, { opacity: 1, duration: 0.2, overwrite: 'auto' });
      xTo(e.clientX);
      yTo(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        'a, button'
      );
      setActive(Boolean(target));
    };

    const onLeave = () => {
      gsap.to(el, { opacity: 0, duration: 0.2 });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isTouch, isMobile, reducedMotion]);

  if (isTouch || isMobile || reducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[999] pointer-events-none flex items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-300 ease-out ${
        active
          ? 'w-9 h-9 border border-slate-400/60 bg-slate-400/10'
          : 'w-4 h-4 border border-slate-400/70 bg-transparent'
      }`}
    />
  );
};
