import React, { useState } from 'react';
import {
  Bookmark,
  Calculator,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Gauge,
  MapPin,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { submitCustomerEnquiry } from '../services/dealershipService';
import { Vehicle } from '../types/dealership';
import {
  calculateMonthlyEMI,
  formatINR,
  formatRupeesCompact,
} from '../utils/format';

interface VehicleDossierModalProps {
  car: Vehicle | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
}

export const VehicleDossierModal: React.FC<VehicleDossierModalProps> = ({
  car,
  isSaved,
  onToggleSave,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'specs' | 'inspection' | 'emi'>('specs');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [downPaymentPct, setDownPaymentPct] = useState(25);
  const [tenureMonths, setTenureMonths] = useState(60);
  const [interestRate, setInterestRate] = useState(8.95);
  const [conciergeMode, setConciergeMode] = useState<
    'viewing' | 'reserve' | 'video' | null
  >(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookedTicket, setBookedTicket] = useState<string | null>(null);

  if (!car) return null;

  const displayImage =
    selectedImage && car.images.includes(selectedImage)
      ? selectedImage
      : car.primaryImage;

  const emi = calculateMonthlyEMI(
    car.priceInr,
    downPaymentPct,
    tenureMonths,
    interestRate
  );

  const handleConciergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conciergeMode) return;
    setSubmitting(true);
    setSubmitError(null);

    const res = await submitCustomerEnquiry({
      customerName: clientName,
      phone: clientPhone,
      interestedVehicleId: car.id.length === 36 ? car.id : null,
      interestedVehicleName: `${car.manufacturingYear} ${car.brand} ${car.model}`,
      enquiryType: conciergeMode,
      message: `${conciergeMode.toUpperCase()} request for ${car.manufacturingYear} ${car.brand} ${car.model} (${car.chassisTag})`,
    });

    setSubmitting(false);
    if (!res.ok) {
      setSubmitError(res.error || 'Unable to submit enquiry. Please try again.');
      return;
    }
    setBookedTicket(res.referenceId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070E1C]/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl border border-slate-200 bg-white text-slate-900 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-[#F8FAFC]">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1D4ED8] font-semibold">
              {car.chassisTag}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-xs uppercase tracking-[0.16em] text-slate-600">
              {car.manufacturingYear} {car.brand} {car.model}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(car.id)}
              className={`px-3 py-1.5 border text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
                isSaved
                  ? 'bg-[#0B1528] border-[#0B1528] text-white font-semibold'
                  : 'border-slate-300 text-slate-700 hover:border-[#0B1528]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close vehicle details"
              className="w-9 h-9 border border-slate-300 bg-white hover:border-[#0B1528] flex items-center justify-center text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="relative aspect-[16/10] overflow-hidden border border-slate-200 bg-slate-900">
                <img
                  src={displayImage}
                  alt={`${car.brand} ${car.model}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 px-3 py-1 bg-[#0B1528]/90 backdrop-blur-md border border-white/15 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-white">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
                  151-Point Certified
                </div>
              </div>

              {car.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {car.images.map((imgUrl, idx) => (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`w-20 h-14 shrink-0 border overflow-hidden cursor-pointer ${
                        displayImage === imgUrl
                          ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/40'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${car.model} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Telemetry Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Driven', value: `${car.kilometresDriven.toLocaleString('en-IN')} km`, icon: Gauge },
                  { label: 'Fuel', value: car.fuelType, icon: Zap },
                  { label: 'Ownership', value: car.ownership, icon: Sparkles },
                  { label: 'City', value: car.registrationCity.split('(')[0].trim(), icon: MapPin },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="border border-slate-200 bg-[#F8FAFC] p-3"
                    >
                      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">
                        <Icon className="w-3 h-3 text-[#1D4ED8]" />
                        {stat.label}
                      </div>
                      <p className="font-mono text-xs sm:text-sm text-[#0B1528] mt-1 font-medium">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Summary & Concierge */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#1D4ED8] font-semibold">
                  {car.brand} · {car.manufacturingYear}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0B1528] mt-1">
                  {car.model}
                </h2>
                <p className="text-sm text-slate-500">{car.variant}</p>
              </div>

              {car.description && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {car.description}
                </p>
              )}

              <div className="p-4 border border-slate-200 bg-[#F8FAFC] space-y-1">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  Dealership Asking Price
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B1528]">
                    {formatINR(car.priceInr)}
                  </span>
                  {car.originalExShowroomInr && (
                    <span className="text-xs font-mono text-slate-500 line-through">
                      New {formatINR(car.originalExShowroomInr)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  Estimated EMI from{' '}
                  <span className="text-[#1D4ED8] font-mono font-medium">
                    {formatRupeesCompact(emi.monthlyEMI)}/month
                  </span>
                </p>
              </div>

              {/* Highlights */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Key Features
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {car.highlights.map((h) => (
                    <div
                      key={h}
                      className="flex items-center gap-2 text-xs text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Concierge Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={car.status === 'Sold'}
                  onClick={() => {
                    setBookedTicket(null);
                    setSubmitError(null);
                    setConciergeMode('viewing');
                  }}
                  className="w-full py-3.5 bg-[#0B1528] hover:bg-[#1D4ED8] disabled:bg-slate-400 text-white text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  {car.status === 'Sold' ? 'Vehicle Sold' : 'Schedule Showroom Viewing'}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={car.status === 'Sold'}
                    onClick={() => {
                      setBookedTicket(null);
                      setSubmitError(null);
                      setConciergeMode('reserve');
                    }}
                    className="py-2.5 px-3 border border-slate-300 hover:border-[#0B1528] disabled:opacity-50 text-xs uppercase tracking-[0.12em] text-slate-800 cursor-pointer transition-colors"
                  >
                    Reserve Vehicle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBookedTicket(null);
                      setSubmitError(null);
                      setConciergeMode('video');
                    }}
                    className="py-2.5 px-3 border border-slate-300 hover:border-[#0B1528] text-xs uppercase tracking-[0.12em] text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Video className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    Live Video Tour
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={`https://wa.me/911149028800?text=${encodeURIComponent(
                      `Hello Bharat Motors, I would like to enquire about the ${car.manufacturingYear} ${car.brand} ${car.model} (${car.chassisTag}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs uppercase tracking-[0.12em] text-emerald-800 flex items-center justify-center gap-1.5 transition-colors font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href="tel:+911149028800"
                    className="py-2.5 px-3 border border-slate-300 hover:border-[#0B1528] text-xs uppercase tracking-[0.12em] text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    Call Showroom
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Inline Concierge Booking Form */}
          {conciergeMode && (
            <div className="border border-blue-200 bg-[#F8FAFC] p-5 sm:p-6">
              {bookedTicket ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-mono text-xs text-[#1D4ED8] font-semibold">
                      ENQUIRY REF: {bookedTicket}
                    </p>
                    <h4 className="font-serif text-2xl text-[#0B1528]">
                      Request Confirmed for {car.brand} {car.model}
                    </h4>
                    <p className="text-xs text-slate-600">
                      Our showroom specialist will contact {clientName || 'you'} on{' '}
                      {clientPhone || 'your mobile'} shortly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConciergeMode(null)}
                    className="px-4 py-2 border border-slate-300 text-xs uppercase tracking-wider text-slate-800 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleConciergeSubmit}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  {submitError && (
                    <div className="sm:col-span-12 text-xs text-rose-600">
                      {submitError}
                    </div>
                  )}
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="dossier-client-name"
                      className="block text-[10px] uppercase tracking-[0.16em] text-slate-500 mb-1"
                    >
                      {conciergeMode === 'reserve'
                        ? 'Reservation Request — Full Name'
                        : conciergeMode === 'video'
                        ? 'Video Walkaround — Full Name'
                        : 'Showroom Viewing — Full Name'}
                    </label>
                    <input
                      id="dossier-client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-white border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm text-slate-900 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="dossier-client-phone"
                      className="block text-[10px] uppercase tracking-[0.16em] text-slate-500 mb-1"
                    >
                      Mobile / WhatsApp Number
                    </label>
                    <input
                      id="dossier-client-phone"
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full bg-white border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4 flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2.5 px-4 bg-[#0B1528] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                    >
                      {submitting ? 'Sending...' : 'Confirm Request'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConciergeMode(null)}
                      className="px-3 py-2.5 border border-slate-300 text-xs text-slate-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Dossier Sub-Tabs */}
          <div>
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-6">
              {[
                { id: 'specs', label: 'Specifications & Provenance', icon: FileCheck2 },
                { id: 'inspection', label: '151-Point Audit Report', icon: ShieldCheck },
                { id: 'emi', label: 'EMI Calculator', icon: Calculator },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`px-4 py-2 text-xs uppercase tracking-[0.12em] flex items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0B1528] text-white font-semibold'
                        : 'text-slate-600 hover:text-[#0B1528] bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  ['Manufacturing / Reg Year', `${car.manufacturingYear} / ${car.registrationYear}`],
                  ['Transmission', car.transmission],
                  ['Fuel Type & Power', `${car.fuelType}${car.horsepower ? ` · ${car.horsepower} HP` : ''}`],
                  ['Exterior Colour', car.colour || 'Factory Finish'],
                  ['Ownership', car.ownership],
                  ['Registration City', car.registrationCity],
                  ['Service History', car.serviceHistory],
                  ['Insurance Validity', car.insuranceValidTill],
                  ['Warranty Coverage', car.warranty],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="border border-slate-200 bg-[#F8FAFC] p-4"
                  >
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
                      {label}
                    </p>
                    <p className="text-sm text-[#0B1528] mt-1 font-medium">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'inspection' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {car.inspection.map((item) => (
                  <div
                    key={item.category}
                    className="border border-slate-200 bg-[#F8FAFC] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-xl text-[#0B1528]">
                        {item.category}
                      </h4>
                      <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 font-mono text-xs text-emerald-700 font-medium">
                        {item.score}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.notes}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'emi' && (
              <div className="border border-slate-200 bg-[#F8FAFC] p-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-7 space-y-5">
                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <label htmlFor="emi-downpayment" className="uppercase tracking-wider text-slate-600">
                        Down Payment
                      </label>
                      <span className="font-mono text-[#1D4ED8] font-semibold">
                        {downPaymentPct}% (
                        {formatINR((car.priceInr * downPaymentPct) / 100)})
                      </span>
                    </div>
                    <input
                      id="emi-downpayment"
                      type="range"
                      min={15}
                      max={60}
                      step={5}
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                      className="w-full accent-[#1D4ED8] cursor-pointer"
                    />
                  </div>

                  <div>
                    <span className="block text-xs uppercase tracking-wider text-slate-600 mb-2">
                      Tenure (Months)
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {[24, 36, 48, 60].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setTenureMonths(m)}
                          className={`py-2 font-mono text-xs border cursor-pointer transition-colors ${
                            tenureMonths === m
                              ? 'bg-[#0B1528] border-[#0B1528] text-white font-semibold'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B1528]'
                          }`}
                        >
                          {m} Mo
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <label htmlFor="emi-rate" className="uppercase tracking-wider text-slate-600">
                        Interest Rate (p.a.)
                      </label>
                      <span className="font-mono text-[#1D4ED8] font-semibold">
                        {interestRate}%
                      </span>
                    </div>
                    <input
                      id="emi-rate"
                      type="range"
                      min={7.5}
                      max={11.5}
                      step={0.15}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full accent-[#1D4ED8] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="md:col-span-5 border border-slate-200 bg-white p-6 space-y-4 text-center">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                    Estimated Monthly EMI
                  </p>
                  <p className="font-serif text-4xl font-semibold text-[#0B1528]">
                    {formatRupeesCompact(emi.monthlyEMI)}
                  </p>
                  <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-500">Loan Amount</p>
                      <p className="font-mono text-[#0B1528] mt-0.5 font-medium">
                        ₹{emi.loanAmountLakhs} L
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Total Interest</p>
                      <p className="font-mono text-[#0B1528] mt-0.5 font-medium">
                        ₹{emi.totalInterestLakhs} L
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
