import React from 'react';
import { Scale, X } from 'lucide-react';
import { Vehicle } from '../types/dealership';
import { formatINR } from '../utils/format';

interface CompareModalProps {
  cars: Vehicle[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  cars,
  onClose,
  onRemove,
}) => {
  if (cars.length === 0) return null;

  const rows: { label: string; getValue: (c: Vehicle) => string }[] = [
    { label: 'Dealership Price', getValue: (c) => formatINR(c.priceInr) },
    { label: 'Manufacturing Year', getValue: (c) => String(c.manufacturingYear) },
    { label: 'Kilometres Driven', getValue: (c) => `${c.kilometresDriven.toLocaleString('en-IN')} km` },
    { label: 'Fuel Type', getValue: (c) => c.fuelType },
    { label: 'Transmission', getValue: (c) => c.transmission },
    { label: 'Body Type', getValue: (c) => c.bodyType },
    { label: 'Ownership', getValue: (c) => c.ownership },
    { label: 'Registration City', getValue: (c) => c.registrationCity },
    { label: 'Colour', getValue: (c) => c.colour || 'Standard' },
    { label: 'Status', getValue: (c) => c.status },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070E1C]/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl border border-slate-200 bg-white text-slate-900 overflow-hidden shadow-2xl my-auto"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <Scale className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="font-serif text-2xl text-[#0B1528]">
              Side-by-Side Comparison
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-9 h-9 border border-slate-300 flex items-center justify-center text-slate-800 hover:border-[#0B1528] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className="text-left p-3 text-[11px] uppercase tracking-[0.18em] text-slate-500 w-44">
                  Specification
                </th>
                {cars.map((car) => (
                  <th key={car.id} className="p-3 text-left align-top">
                    <div className="relative overflow-hidden aspect-[16/10] mb-3 border border-slate-200">
                      <img
                        src={car.primaryImage}
                        alt={car.model}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onRemove(car.id)}
                        className="absolute top-2 right-2 w-6 h-6 bg-[#0B1528]/80 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                        title="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#1D4ED8] font-semibold">
                      {car.brand}
                    </p>
                    <p className="font-serif text-xl text-[#0B1528]">{car.model}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-slate-200">
                  <td className="p-3 text-xs uppercase tracking-wider text-slate-500">
                    {row.label}
                  </td>
                  {cars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-sm text-[#0B1528] font-medium"
                    >
                      {row.getValue(car)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
