import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, UserCheck } from 'lucide-react';
import { SHOWROOMS } from '../data/inventory';
import { MagneticButton } from './MagneticButton';

interface ShowroomSectionProps {
  onBookViewing: (city: string) => void;
}

export const ShowroomSection: React.FC<ShowroomSectionProps> = ({
  onBookViewing,
}) => {
  const [activeId, setActiveId] = useState(SHOWROOMS[0].id);
  const activeShowroom =
    SHOWROOMS.find((s) => s.id === activeId) ?? SHOWROOMS[0];

  return (
    <section
      id="showrooms"
      className="py-24 sm:py-32 bg-[#F8FAFC] text-slate-900 border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#1D4ED8] font-semibold">
              06 / SHOWROOM
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#0B1528]">
              Visit Our{' '}
              <span className="italic text-[#1D4ED8] font-normal">
                Showroom
              </span>
            </h2>
          </div>

          {SHOWROOMS.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {SHOWROOMS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveId(s.id)}
                  className={`px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition-all cursor-pointer border ${
                    activeId === s.id
                      ? 'bg-[#0B1528] border-[#0B1528] text-white font-semibold'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B1528]'
                  }`}
                >
                  {s.city}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 relative overflow-hidden border border-slate-200 min-h-[320px] sm:min-h-[430px] bg-slate-900">
            <img
              src="/images/showroom-atelier.webp"
              srcSet="/images/showroom-atelier-md.webp 760w, /images/showroom-atelier.webp 1440w"
              sizes="(max-width: 1024px) 100vw, 58vw"
              width={1440}
              height={810}
              loading="lazy"
              decoding="async"
              alt="Bharat Motors Flagship Showroom"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070E1C]/90 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-blue-300">
                  By Appointment &amp; Walk-In
                </p>
                <p className="font-serif text-2xl sm:text-3xl text-white mt-1">
                  {activeShowroom.atelierName}
                </p>
              </div>
              <span className="px-3.5 py-1.5 bg-[#0B1528]/85 backdrop-blur-md border border-white/20 text-[11px] font-mono text-slate-100">
                {activeShowroom.bayCapacity}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 border border-slate-200 bg-white p-7 sm:p-9 flex flex-col justify-between space-y-8 shadow-xs">
            <div className="space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#1D4ED8] font-semibold">
                  {activeShowroom.city} Flagship
                </p>
                <h3 className="font-serif text-3xl text-[#0B1528] mt-1">
                  {activeShowroom.atelierName}
                </h3>
              </div>

              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                  <span>{activeShowroom.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                  <span>{activeShowroom.hours}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                  <a
                    href={`tel:${activeShowroom.phone.replace(/\s+/g, '')}`}
                    className="font-mono text-[#0B1528] hover:text-[#1D4ED8] transition-colors"
                  >
                    {activeShowroom.phone}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <UserCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                  <span>
                    Showroom Lead:{' '}
                    <strong className="text-[#0B1528] font-medium">
                      {activeShowroom.conciergeLead}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <MagneticButton
                type="button"
                onClick={() => onBookViewing(activeShowroom.city)}
                className="w-full py-3.5 bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                Schedule {activeShowroom.city} Visit
              </MagneticButton>
              <p className="text-center text-[11px] text-slate-500">
                Chauffeured airport pickup &amp; private evening viewings available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
