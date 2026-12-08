import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, X } from 'lucide-react';
import { submitCustomerEnquiry } from '../services/dealershipService';

interface PrivateViewingModalProps {
  open: boolean;
  defaultCity?: string;
  onClose: () => void;
}

export const PrivateViewingModal: React.FC<PrivateViewingModalProps> = ({
  open,
  defaultCity = 'New Delhi',
  onClose,
}) => {
  const [city, setCity] = useState(defaultCity);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEffect(() => {
    setCity(defaultCity);
  }, [defaultCity, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await submitCustomerEnquiry({
      customerName: name,
      phone,
      interestedVehicleName: `${city} Showroom Appointment`,
      enquiryType: 'viewing',
      message: `Private viewing requested at ${city} showroom on ${date || 'flexible date'}.`,
    });

    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Could not schedule appointment. Please try again.');
      return;
    }
    setConfirmedRef(res.referenceId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070E1C]/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg border border-slate-200 bg-white text-slate-900 p-6 sm:p-8 shadow-2xl space-y-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#1D4ED8] font-semibold">
              Showroom Appointment
            </p>
            <h3 className="font-serif text-3xl text-[#0B1528] mt-1">
              Schedule a Viewing
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 border border-slate-300 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedRef ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7 text-[#1D4ED8]" />
            </div>
            <p className="font-mono text-xs text-[#1D4ED8] font-semibold">
              APPOINTMENT {confirmedRef}
            </p>
            <h4 className="font-serif text-2xl text-[#0B1528]">
              Your Showroom Visit is Requested
            </h4>
            <p className="text-xs text-slate-600">
              Our {city} showroom team will confirm your preferred bay and
              timing shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmedRef(null);
                onClose();
              }}
              className="px-6 py-2.5 bg-[#0B1528] text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              Return to Showroom
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="viewing-city"
                className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
              >
                Preferred Showroom
              </label>
              <select
                id="viewing-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-3 text-sm text-slate-900 outline-none"
              >
                <option value="New Delhi">New Delhi — Naraina Vihar Flagship</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="viewing-name"
                className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="viewing-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Arjun Malhotra"
                className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-3 text-sm text-slate-900 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="viewing-phone"
                  className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                >
                  Mobile / WhatsApp
                </label>
                <input
                  id="viewing-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-3 text-sm font-mono text-slate-900 outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="viewing-date"
                  className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                >
                  Preferred Date
                </label>
                <input
                  id="viewing-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-3 text-sm font-mono text-slate-900 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#0B1528] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Calendar className="w-4 h-4" />
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
