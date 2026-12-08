import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMotionConfig } from '../hooks/useMotionConfig';

export const CustomCursor: React.FC = () => {
  const { isTouch, isMobile, reducedMotion } = useMotionConfig();
  const cursorRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(false);

  useEffect(() => {
    if (isTouch || isMobile || reducedMotion || !cursorRef.current) return;

    const el = cursorRef.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      el.style.opacity = '1';
      xTo(e.clientX);
      yTo(e.clientY);

      const isOverInteractive = Boolean(
        (e.target as HTMLElement | null)?.closest('a, button')
      );
      if (isOverInteractive !== activeRef.current) {
        activeRef.current = isOverInteractive;
        el.classList.toggle('w-9', isOverInteractive);
        el.classList.toggle('h-9', isOverInteractive);
        el.classList.toggle('bg-slate-400/10', isOverInteractive);
        el.classList.toggle('w-4', !isOverInteractive);
        el.classList.toggle('h-4', !isOverInteractive);
        el.classList.toggle('bg-transparent', !isOverInteractive);
      }
    };

    const onLeave = () => {
      el.style.opacity = '0';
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
      style={{ willChange: 'transform' }}
      className="fixed top-0 left-0 z-[999] pointer-events-none rounded-full w-4 h-4 border border-slate-400/65 bg-transparent transition-[width,height,background-color] duration-200 ease-out"
    />
  );
};
