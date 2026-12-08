import React, { useEffect, useState } from 'react';
import { Bookmark, Menu, MessageCircle, PhoneCall, ShieldCheck, X } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  savedCount: number;
  onOpenSaved: () => void;
  onBookViewing: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  savedCount,
  onOpenSaved,
  onBookViewing,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Collection', href: '#collection' },
    { label: 'Inspection', href: '#certification' },
    { label: 'Sell Your Car', href: '#sell-your-car' },
    { label: 'Showrooms', href: '#showrooms' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 py-3.5 shadow-sm'
          : 'bg-gradient-to-b from-[#070E1C]/90 via-[#070E1C]/45 to-transparent text-white py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 group">
          <div
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
              scrolled
                ? 'border-[#0B1528] bg-[#0B1528] text-white'
                : 'border-white/35 bg-[#0B1528]/80 text-white group-hover:border-blue-400'
            }`}
          >
            <span className="font-serif text-base font-semibold tracking-wider">
              BM
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-lg sm:text-xl tracking-[0.18em] font-semibold leading-none">
              BHARAT MOTORS
            </span>
            <span
              className={`text-[9px] tracking-[0.26em] uppercase mt-1 ${
                scrolled ? 'text-slate-500' : 'text-slate-300'
              }`}
            >
              Pre-Owned Luxury &amp; Sports
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`relative text-xs uppercase tracking-[0.18em] transition-colors font-medium group py-1 ${
                scrolled
                  ? 'text-slate-700 hover:text-[#1D4ED8]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 bottom-0 w-full h-[1.5px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left ${
                  scrolled ? 'bg-[#1D4ED8]' : 'bg-blue-400'
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href="tel:+911149028800"
            className={`hidden xl:flex items-center gap-1.5 text-xs transition-colors pr-1 ${
              scrolled
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="font-mono">+91 11 4902 8800</span>
          </a>

          <button
            type="button"
            onClick={onOpenSaved}
            className={`relative flex items-center gap-2 px-3.5 py-2 border text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              scrolled
                ? 'border-slate-300 bg-slate-50 hover:border-[#0B1528] text-slate-800'
                : 'border-white/20 bg-white/5 hover:border-white/50 text-white'
            }`}
            title="Saved Garage"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#1D4ED8] text-white font-mono text-[10px] font-semibold">
                {savedCount}
              </span>
            )}
          </button>

          <MagneticButton
            type="button"
            onClick={onBookViewing}
            className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              scrolled
                ? 'bg-[#0B1528] hover:bg-[#1D4ED8] text-white'
                : 'bg-white hover:bg-blue-50 text-[#0B1528]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Book Viewing
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className={`lg:hidden p-2 border cursor-pointer ${
              scrolled
                ? 'border-slate-300 text-slate-900'
                : 'border-white/20 text-white'
            }`}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white text-slate-900 border-b border-slate-200 px-6 py-6 space-y-4 shadow-lg">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs uppercase tracking-[0.2em] text-slate-800 hover:text-[#1D4ED8] py-2 border-b border-slate-100"
            >
              {item.label}
            </a>
          ))}
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBookViewing();
              }}
              className="py-3 bg-[#0B1528] text-white text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Book Viewing
            </button>
            <a
              href="https://wa.me/911149028800"
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 border border-slate-300 text-slate-800 text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
