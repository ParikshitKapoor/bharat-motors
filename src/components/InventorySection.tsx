import React, { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  ArrowUpRight,
  Bookmark,
  Check,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Vehicle, VehicleBodyType } from '../types/dealership';
import { calculateMonthlyEMI, formatINR, formatRupeesCompact } from '../utils/format';

export type SortOption =
  | 'featured'
  | 'price-desc'
  | 'price-asc'
  | 'mileage-asc'
  | 'year-desc';

interface InventorySectionProps {
  cars: Vehicle[];
  loading: boolean;
  brands: string[];
  selectedBrand: string;
  onSelectBrand: (b: string) => void;
  selectedBody: VehicleBodyType | 'All';
  onSelectBody: (b: VehicleBodyType | 'All') => void;
  selectedBudget: string;
  onSelectBudget: (b: string) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  savedIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onSelectCar: (car: Vehicle) => void;
}

const CATEGORIES: (VehicleBodyType | 'All')[] = [
  'All',
  'Hatchback',
  'Sedan',
  'MPV',
  'SUV',
  'Sports Car',
  'Luxury',
];

export const InventorySection: React.FC<InventorySectionProps> = memo(({
  cars,
  loading,
  brands,
  selectedBrand,
  onSelectBrand,
  selectedBody,
  onSelectBody,
  selectedBudget,
  onSelectBudget,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
  savedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onSelectCar,
}) => {
  const statusBadgeClass = (status: Vehicle['status']) => {
    switch (status) {
      case 'Sold':
        return 'bg-rose-600 text-white';
      case 'Reserved':
        return 'bg-amber-500 text-slate-950';
      case 'Demo Miles':
        return 'bg-[#1D4ED8] text-white';
      default:
        return 'bg-[#0B1528] text-white';
    }
  };

  return (
    <section
      id="collection"
      className="py-24 sm:py-32 bg-white text-slate-900 border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Asymmetric Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#1D4ED8] font-semibold">
              03 / CERTIFIED INVENTORY
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#0B1528] leading-[0.98]">
              EVERY BUDGET.{' '}
              <span className="italic text-[#1D4ED8] font-normal block sm:inline">
                EVERY DREAM.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
            <select
              value={selectedBudget}
              onChange={(e) => onSelectBudget(e.target.value)}
              aria-label="Budget filter"
              className="bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-slate-800 outline-none cursor-pointer"
            >
              <option value="all">Budget: All</option>
              <option value="under-15l">Under ₹15 Lakh</option>
              <option value="15l-to-40l">₹15 – ₹40 Lakh</option>
              <option value="40l-to-1cr">₹40 Lakh – ₹1.0 Cr</option>
              <option value="above-1cr">₹1.0 Cr+</option>
            </select>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#1D4ED8] absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort inventory"
                className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] pl-9 pr-4 py-2.5 text-xs uppercase tracking-[0.12em] text-slate-800 outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="mileage-asc">Lowest Kilometres</option>
                <option value="year-desc">Newest Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Tabs + Brand Strip */}
        <div className="space-y-4 mb-10 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = selectedBody === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectBody(cat)}
                  className={`relative px-4 py-2 text-xs uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer ${active
                    ? 'text-white font-semibold'
                    : 'text-slate-600 hover:text-[#0B1528]'
                    }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeCategoryPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#0B1528] -z-0"
                    />
                  )}
                  <span className="relative z-10">
                    {cat === 'All' ? 'All Categories' : `${cat}s`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => onSelectBrand('All')}
                className={`px-3 py-1 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap cursor-pointer ${selectedBrand === 'All'
                  ? 'border-[#0B1528] bg-[#0B1528] text-white'
                  : 'border-slate-300 text-slate-600 hover:border-[#0B1528] hover:text-[#0B1528]'
                  }`}
              >
                All Brands
              </button>
              {brands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => onSelectBrand(brand)}
                  className={`px-3 py-1 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap cursor-pointer ${selectedBrand === brand
                    ? 'border-[#0B1528] bg-[#0B1528] text-white'
                    : 'border-slate-300 text-slate-600 hover:border-[#0B1528] hover:text-[#0B1528]'
                    }`}
                >
                  {brand}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <strong className="font-mono text-[#0B1528]">{cars.length}</strong>{' '}
                Vehicles
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline cursor-pointer font-medium"
                >
                  <X className="w-3.5 h-3.5" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="border border-slate-200 bg-slate-50 h-96 animate-pulse"
              />
            ))}
          </div>
        ) : cars.length === 0 ? (
          <div className="border border-slate-200 bg-[#F8FAFC] p-14 text-center space-y-4">
            <p className="font-serif text-3xl text-[#0B1528]">
              No Matching Vehicles Found
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Reset your active filters or contact our showroom concierge to
              request a specific vehicle specification.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-6 py-3 bg-[#0B1528] text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              Show All Vehicles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
            <AnimatePresence mode="popLayout">
              {cars.map((car, index) => {
                const isLeadSpread = index % 4 === 0 && cars.length > 2;
                const isSaved = savedIds.includes(car.id);
                const isCompared = compareIds.includes(car.id);
                const { monthlyEMI } = calculateMonthlyEMI(car.priceInr, 25, 60, 8.95);
                const waUrl = `https://wa.me/911149028800?text=${encodeURIComponent(
                  `Hello Bharat Motors, I am interested in the ${car.manufacturingYear} ${car.brand} ${car.model} (${car.chassisTag}).`
                )}`;

                if (isLeadSpread) {
                  return (
                    <motion.article
                      key={car.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="md:col-span-12 grid grid-cols-1 lg:grid-cols-12 border border-slate-200 bg-[#F8FAFC] hover:border-[#0B1528]/50 transition-colors group shadow-xs"
                    >
                      {/* Wide Feature Photograph */}
                      <div
                        onClick={() => onSelectCar(car)}
                        className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px] overflow-hidden cursor-pointer bg-slate-900"
                      >
                        <img
                          src={car.primaryImage}
                          srcSet={
                            car.imageMd
                              ? `${car.imageMd} 760w, ${car.primaryImage} 1440w`
                              : undefined
                          }
                          sizes="(max-width: 1024px) 100vw, 60vw"
                          width={1280}
                          height={800}
                          loading="lazy"
                          decoding="async"
                          alt={`${car.manufacturingYear} ${car.brand} ${car.model}`}
                          className={`w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out ${car.status === 'Sold' ? 'grayscale-[40%] opacity-85' : ''
                            }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
                        <div className="absolute top-4 left-4 flex items-center gap-2">
                          <span
                            className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${statusBadgeClass(
                              car.status
                            )}`}
                          >
                            {car.status}
                          </span>
                          <span className="px-3 py-1 bg-white/95 text-[#0B1528] font-mono text-[10px] font-medium">
                            {car.bodyType}
                          </span>
                        </div>
                        <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-white">
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
                          <span>151-Pt Certified · {car.chassisTag}</span>
                        </div>
                      </div>

                      {/* Spec Column */}
                      <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6 bg-white">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.2em] text-[#1D4ED8] font-semibold">
                                {car.manufacturingYear} · {car.brand}
                              </p>
                              <h3
                                onClick={() => onSelectCar(car)}
                                className="font-serif text-3xl sm:text-4xl text-[#0B1528] mt-1 group-hover:text-[#1D4ED8] transition-colors cursor-pointer"
                              >
                                {car.model}
                              </h3>
                              <p className="text-xs text-slate-500 mt-1">{car.variant}</p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onToggleCompare(car.id)}
                                className={`px-2.5 py-1.5 border text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${isCompared
                                  ? 'bg-[#0B1528] text-white border-[#0B1528] font-semibold'
                                  : 'border-slate-300 text-slate-600 hover:border-[#0B1528]'
                                  }`}
                              >
                                {isCompared ? (
                                  <span className="inline-flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Compare
                                  </span>
                                ) : (
                                  'Compare'
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleSave(car.id)}
                                aria-label="Save vehicle"
                                className={`p-2 border cursor-pointer transition-colors ${isSaved
                                  ? 'bg-[#0B1528] border-[#0B1528] text-white'
                                  : 'border-slate-300 text-slate-700 hover:border-[#0B1528]'
                                  }`}
                              >
                                <Bookmark
                                  className="w-3.5 h-3.5"
                                  fill={isSaved ? 'currentColor' : 'none'}
                                />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-200 text-xs">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                Kilometres
                              </span>
                              <p className="font-mono text-[#0B1528] mt-0.5 font-medium">
                                {car.kilometresDriven.toLocaleString('en-IN')} km
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                Fuel &amp; Ownership
                              </span>
                              <p className="text-[#0B1528] mt-0.5 font-medium">
                                {car.fuelType} · {car.ownership}
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                Transmission
                              </span>
                              <p className="text-[#0B1528] mt-0.5 truncate">
                                {car.transmission}
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                Registration
                              </span>
                              <p className="font-mono text-[#0B1528] mt-0.5">
                                {car.registrationCity}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-baseline justify-between">
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
                                Dealership Price
                              </p>
                              <div className="flex items-baseline gap-2.5 mt-0.5">
                                <span className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B1528]">
                                  {formatINR(car.priceInr)}
                                </span>
                                {car.originalExShowroomInr && (
                                  <span className="font-mono text-xs text-slate-500 line-through">
                                    {formatINR(car.originalExShowroomInr)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-[11px] font-mono text-[#1D4ED8]">
                              EMI {formatRupeesCompact(monthlyEMI)}/mo
                            </p>
                          </div>

                          <div className="flex gap-2.5">
                            <button
                              type="button"
                              onClick={() => onSelectCar(car)}
                              className="flex-1 py-3 px-4 bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                            >
                              View Vehicle Details
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-3 border border-slate-300 hover:border-emerald-600 text-slate-800 inline-flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider transition-colors"
                              title="Enquire on WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4 text-emerald-600" />
                              <span className="hidden sm:inline">WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                }

                // Balanced 6-col editorial cards
                return (
                  <motion.article
                    key={car.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="md:col-span-6 border border-slate-200 bg-white hover:border-[#0B1528]/50 transition-colors flex flex-col justify-between group shadow-xs"
                  >
                    <div>
                      <div
                        onClick={() => onSelectCar(car)}
                        className="relative aspect-[16/10] overflow-hidden bg-slate-900 cursor-pointer"
                      >
                        <img
                          src={car.primaryImage}
                          srcSet={
                            car.imageMd
                              ? `${car.imageMd} 760w, ${car.primaryImage} 1440w`
                              : undefined
                          }
                          sizes="(max-width: 768px) 100vw, 50vw"
                          width={1280}
                          height={800}
                          loading="lazy"
                          decoding="async"
                          alt={`${car.manufacturingYear} ${car.brand} ${car.model}`}
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out ${car.status === 'Sold' ? 'grayscale-[40%] opacity-85' : ''
                            }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />

                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${statusBadgeClass(
                                car.status
                              )}`}
                            >
                              {car.status}
                            </span>
                            <span className="px-2.5 py-1 bg-white/95 text-[#0B1528] font-mono text-[10px] font-medium">
                              {car.bodyType}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleCompare(car.id);
                              }}
                              className={`px-2.5 py-1 border text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${isCompared
                                ? 'bg-[#0B1528] text-white border-[#0B1528] font-semibold'
                                : 'bg-white/90 border-white text-[#0B1528] hover:bg-white'
                                }`}
                            >
                              {isCompared ? 'Added' : 'Compare'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSave(car.id);
                              }}
                              aria-label="Save vehicle"
                              className={`p-1.5 border cursor-pointer transition-colors ${isSaved
                                ? 'bg-[#0B1528] border-[#0B1528] text-white'
                                : 'bg-white/90 border-white text-[#0B1528] hover:bg-white'
                                }`}
                            >
                              <Bookmark
                                className="w-3.5 h-3.5"
                                fill={isSaved ? 'currentColor' : 'none'}
                              />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-[#1D4ED8] font-semibold">
                              {car.manufacturingYear} · {car.brand}
                            </p>
                            <h3
                              onClick={() => onSelectCar(car)}
                              className="font-serif text-2xl sm:text-3xl text-[#0B1528] mt-0.5 group-hover:text-[#1D4ED8] transition-colors cursor-pointer"
                            >
                              {car.model}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {car.variant}
                            </p>
                          </div>

                          <span className="font-mono text-[11px] text-slate-600">
                            {car.registrationCity.split('(')[0].trim()}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">
                              Driven
                            </span>
                            <p className="font-mono text-[#0B1528] mt-0.5 font-medium">
                              {car.kilometresDriven.toLocaleString('en-IN')} km
                            </p>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">
                              Fuel
                            </span>
                            <p className="text-[#0B1528] mt-0.5 font-medium">
                              {car.fuelType}
                            </p>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">
                              Owner
                            </span>
                            <p className="text-[#0B1528] mt-0.5 font-medium">
                              {car.ownership}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B1528]">
                          {formatINR(car.priceInr)}
                        </span>
                        <p className="text-[11px] font-mono text-slate-500">
                          EMI {formatRupeesCompact(monthlyEMI)}/mo
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="WhatsApp enquiry"
                          className="p-2.5 border border-slate-300 hover:border-emerald-600 text-emerald-600 transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onSelectCar(car)}
                          className="px-4 py-2.5 bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-[11px] font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          Details <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
});
