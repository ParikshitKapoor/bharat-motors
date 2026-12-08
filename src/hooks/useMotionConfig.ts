import { useEffect, useState } from 'react';

export interface MotionConfig {
  reducedMotion: boolean;
  isTouch: boolean;
  isMobile: boolean;
}

export function useMotionConfig(): MotionConfig {
  const [config, setConfig] = useState<MotionConfig>(() => {
    if (typeof window === 'undefined') {
      return { reducedMotion: false, isTouch: false, isMobile: false };
    }
    return {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      isTouch: window.matchMedia('(pointer: coarse)').matches,
      isMobile: window.innerWidth < 768,
    };
  });

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqTouch = window.matchMedia('(pointer: coarse)');

    const update = () => {
      setConfig({
        reducedMotion: mqMotion.matches,
        isTouch: mqTouch.matches,
        isMobile: window.innerWidth < 768,
      });
    };

    mqMotion.addEventListener('change', update);
    mqTouch.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      mqMotion.removeEventListener('change', update);
      mqTouch.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return config;
}
