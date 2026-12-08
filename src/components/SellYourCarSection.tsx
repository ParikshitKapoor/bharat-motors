import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { submitCustomerEnquiry } from '../services/dealershipService';

export const SellYourCarSection: React.FC = () => {
  const [brand, setBrand] = useState('Porsche');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2023');
  const [mileage, setMileage] = useState('6500');
  const [city, setCity] = useState('New Delhi / NCR');
  const [phone, setPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const res = await submitCustomerEnquiry({
      customerName: customerName.trim() || 'Seller Enquiry',
      phone,
      interestedVehicleName: `${year} ${brand} ${model}`.trim(),
      enquiryType: 'valuation',
      message: `Sell / Valuation Request — ${year} ${brand} ${model}, ${mileage} km, City: ${city}`,
    });

    setSubmitting(false);
    if (!res.ok) {
      setSubmitError(res.error || 'Could not submit request. Please try again.');
      return;
    }
    setSubmittedRef(res.referenceId);
  };

  return (
    <section
      id="sell-your-car"
      className="py-24 sm:py-32 bg-white text-slate-900 border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="border border-slate-200 bg-[#0B1528] text-white p-7 sm:p-12 lg:p-14 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Pitch Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 border border-blue-400/40 bg-blue-500/10 text-[10px] font-mono uppercase tracking-[0.22em] text-blue-300">
                <Sparkles className="w-3 h-3" />
                05 / SELL OR TRADE-IN
              </div>

              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-white leading-[1.04]">
                Sell your vehicle in{' '}
                <span className="italic accent-highlight font-normal">
                  24 hours.
                </span>
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed">
                Receive an immediate RTGS settlement after a doorstep
                technical inspection, or consign your car at our New Delhi
                showroom with transparent terms.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-3">
                <div className="p-4 border border-white/15 bg-white/5">
                  <p className="font-serif text-2xl sm:text-3xl text-white">
                    24 Hrs
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-slate-300 mt-1">
                    Direct Bank Transfer
                  </p>
                </div>
                <div className="p-4 border border-white/15 bg-white/5">
                  <p className="font-serif text-2xl sm:text-3xl text-white">
                    Doorstep
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-slate-300 mt-1">
                    Pan-India Evaluation
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Evaluation Form */}
            <div className="lg:col-span-7">
              {submittedRef ? (
                <div className="border border-white/15 bg-white text-slate-900 p-8 sm:p-10 text-center space-y-5">
                  <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7 text-[#1D4ED8]" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-mono text-xs tracking-[0.2em] text-[#1D4ED8] font-semibold">
                      REFERENCE {submittedRef}
                    </p>
                    <h3 className="font-serif text-3xl text-[#0B1528]">
                      Valuation Request Logged
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Our {city} Acquisitions Specialist will contact you
                      shortly to arrange a convenient evaluation for your{' '}
                      <span className="text-[#0B1528] font-medium">
                        {year} {brand} {model || 'Vehicle'}
                      </span>
                      .
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-6 py-2.5 border border-[#0B1528] text-xs uppercase tracking-[0.16em] text-[#0B1528] hover:bg-[#0B1528] hover:text-white transition-colors cursor-pointer"
                  >
                    Submit Another Vehicle
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="bg-white text-slate-900 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div>
                      <h3 className="font-serif text-2xl text-[#0B1528]">
                        Request Free Valuation
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Confidential appraisal for well-maintained luxury &amp; sports cars
                      </p>
                    </div>
                    <Clock className="w-5 h-5 text-[#1D4ED8] hidden sm:block" />
                  </div>

                  {submitError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-name"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="sell-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Rohan Kapoor"
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm text-slate-900 outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sell-phone"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        Mobile / WhatsApp
                      </label>
                      <input
                        id="sell-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm font-mono text-slate-900 outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sell-brand"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        Brand
                      </label>
                      <select
                        id="sell-brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm text-slate-900 outline-none"
                      >
                        <option>Porsche</option>
                        <option>Mercedes-AMG</option>
                        <option>BMW M</option>
                        <option>Lamborghini</option>
                        <option>Ferrari</option>
                        <option>Rolls-Royce</option>
                        <option>Range Rover</option>
                        <option>Bentley</option>
                        <option>Audi / Other</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sell-model"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        Model &amp; Variant
                      </label>
                      <input
                        id="sell-model"
                        type="text"
                        required
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        placeholder="e.g. 911 Carrera S / M340i"
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm text-slate-900 outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sell-year"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        Manufacturing Year
                      </label>
                      <select
                        id="sell-year"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm text-slate-900 outline-none"
                      >
                        {['2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018'].map(
                          (yr) => (
                            <option key={yr} value={yr}>
                              {yr}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sell-mileage"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        Kilometres Driven
                      </label>
                      <input
                        id="sell-mileage"
                        type="number"
                        required
                        min={0}
                        value={mileage}
                        onChange={(e) => setMileage(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm font-mono text-slate-900 outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="sell-city"
                        className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
                      >
                        City / Registration State
                      </label>
                      <select
                        id="sell-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm text-slate-900 outline-none"
                      >
                        <option>New Delhi / NCR</option>
                        <option>Mumbai</option>
                        <option>Bengaluru</option>
                        <option>Hyderabad</option>
                        <option>Chennai / Pune / Chandigarh</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 bg-[#0B1528] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Request Valuation'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
