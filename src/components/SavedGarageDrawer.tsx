import React from 'react';
import { ArrowUpRight, Bookmark, Trash2, X } from 'lucide-react';
import { Vehicle } from '../types/dealership';
import { formatINR } from '../utils/format';

interface SavedGarageDrawerProps {
  open: boolean;
  cars: Vehicle[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelectCar: (car: Vehicle) => void;
}

export const SavedGarageDrawer: React.FC<SavedGarageDrawerProps> = ({
  open,
  cars,
  onClose,
  onRemove,
  onSelectCar,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#070E1C]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white text-slate-900 border-l border-slate-200 h-full flex flex-col justify-between p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="font-serif text-2xl text-[#0B1528]">Saved Vehicles</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved vehicles"
            className="w-8 h-8 border border-slate-300 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-5 space-y-4">
          {cars.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="font-serif text-2xl text-[#0B1528]">
                No Vehicles Saved
              </p>
              <p className="text-xs text-slate-500">
                Bookmark any car in our inventory to compare and review later.
              </p>
            </div>
          ) : (
            cars.map((car) => (
              <div
                key={car.id}
                className="border border-slate-200 bg-[#F8FAFC] p-3.5 flex gap-3.5 items-center"
              >
                <img
                  src={car.primaryImage}
                  alt={car.model}
                  className="w-24 h-16 object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#1D4ED8] font-semibold">
                    {car.manufacturingYear} {car.brand}
                  </p>
                  <p className="font-serif text-lg text-[#0B1528] truncate">
                    {car.model}
                  </p>
                  <p className="font-mono text-xs text-slate-600">
                    {formatINR(car.priceInr)}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectCar(car);
                    }}
                    className="p-2 bg-[#0B1528] text-white hover:bg-[#1D4ED8] cursor-pointer transition-colors"
                    title="View Details"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(car.id)}
                    className="p-2 border border-slate-300 text-slate-500 hover:text-rose-600 cursor-pointer transition-colors"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500">
          Your shortlist is saved locally in your browser.
        </div>
      </aside>
    </div>
  );
};
