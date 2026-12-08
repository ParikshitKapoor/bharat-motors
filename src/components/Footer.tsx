import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  Lock,
  MessageCircle,
  PhoneCall,
  RotateCcw,
} from 'lucide-react';
import { useMotionConfig } from '../hooks/useMotionConfig';

gsap.registerPlugin(ScrollTrigger);

interface FooterProps {
  onReplayIntro: () => void;
  onNavigateAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onReplayIntro,
  onNavigateAdmin,
}) => {
  const { reducedMotion } = useMotionConfig();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const brandWordmarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !footerRef.current || !brandWordmarkRef.current) return;

    const ctx = gsap.context(() => {
      const letters = brandWordmarkRef.current?.querySelectorAll('.footer-bm-char');
      if (!letters || letters.length === 0) return;

      gsap.fromTo(
        letters,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.028,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: brandWordmarkRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const monumentalTitle = 'BHARAT MOTORS';

  return (
    <footer
      ref={footerRef}
      className="bg-[#070E1C] text-white border-t border-white/10 pt-20 pb-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center bg-[#0B1528]">
                <span className="font-serif text-base font-semibold text-white">
                  BM
                </span>
              </div>
              <span className="font-serif text-xl tracking-[0.18em] text-white">
                BHARAT MOTORS
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-sm leading-relaxed">
              Certified pre-owned hatchbacks, executive sedans, SUVs, and
              sports cars backed by 151-point inspection and transparent service
              history.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="tel:+911149028800"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-300 hover:underline"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                +91 11 4902 8800
              </a>
              <a
                href="https://wa.me/911149028800"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-200 hover:text-blue-300 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                WhatsApp Concierge
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-200">
              <li>
                <a href="#collection" className="hover:text-blue-300 transition-colors">
                  Vehicle Inventory
                </a>
              </li>
              <li>
                <a href="#certification" className="hover:text-blue-300 transition-colors">
                  151-Point Standard
                </a>
              </li>
              <li>
                <a href="#sell-your-car" className="hover:text-blue-300 transition-colors">
                  Sell Your Car
                </a>
              </li>
              <li>
                <a href="#showrooms" className="hover:text-blue-300 transition-colors">
                  New Delhi Showroom
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Replay Film Intro
                </button>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateAdmin();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-300 transition-colors"
                >
                  <Lock className="w-3 h-3" />
                  Admin Dashboard
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
              New Arrival Alerts
            </h4>
            <p className="text-xs text-slate-300">
              Get notified when newly certified vehicles enter our showrooms.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-blue-300 py-2">
                <Check className="w-4 h-4" />
                <span>Subscribed to new arrival updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  aria-label="Email for new arrival alerts"
                  className="flex-1 bg-[#0B1528] border border-white/15 focus:border-blue-400 px-4 py-2.5 text-xs text-white placeholder:text-slate-400 outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="w-10 h-10 bg-white hover:bg-blue-100 text-[#0B1528] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Preserve Dramatic Oversized Edge-to-Edge Brand Reveal */}
        <div
          ref={brandWordmarkRef}
          aria-hidden="true"
          className="py-10 sm:py-14 border-b border-white/10 overflow-hidden select-none text-center"
        >
          <div className="font-serif font-semibold tracking-[0.06em] leading-[0.88] text-[10.8vw] sm:text-[9.5vw] lg:text-[8.6vw] whitespace-nowrap accent-highlight">
            {monumentalTitle.split('').map((ch, idx) => (
              <span key={idx} className="footer-bm-char inline-block">
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-300">
          <p>
            © {new Date().getFullYear()} Bharat Motors Pvt. Ltd. All rights
            reserved.
          </p>
          <p>
            151-Point Certified · Enclosed Pan-India Delivery · Verified
            Provenance
          </p>
        </div>
      </div>
    </footer>
  );
};
