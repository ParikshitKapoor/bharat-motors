import React, { useRef } from 'react';
import gsap from 'gsap';
import { useMotionConfig } from '../hooks/useMotionConfig';

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  strength = 0.28,
  children,
  className = '',
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const { isTouch, isMobile, reducedMotion } = useMotionConfig();

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isTouch || isMobile || reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left - rect.width / 2) * strength;
    const relY = (e.clientY - rect.top - rect.height / 2) * strength;

    gsap.to(btnRef.current, {
      x: relX,
      y: relY,
      duration: 0.35,
      ease: 'power3.out',
    });
  };

  const handleLeave = () => {
    if (!btnRef.current) return;
    gsap.to(btnRef.current, {
      x: 0,
      y: 0,
      duration: 0.55,
      ease: 'elastic.out(1, 0.45)',
    });
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
      {...rest}
    >
      {children}
    </button>
  );
};
