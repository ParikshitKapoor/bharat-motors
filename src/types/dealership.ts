export type VehicleBodyType =
  | 'Hatchback'
  | 'Sedan'
  | 'MPV'
  | 'SUV'
  | 'Sports Car'
  | 'Luxury';

export type VehicleStatus = 'Available' | 'Demo Miles' | 'Reserved' | 'Sold';

export type EnquiryStatus = 'New' | 'Contacted' | 'Scheduled' | 'Closed';

export type EnquiryType = 'viewing' | 'valuation' | 'reserve' | 'video' | 'general';

export interface InspectionBreakdown {
  category: string;
  score: string;
  notes: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  variant: string;
  manufacturingYear: number;
  registrationYear: number;
  priceInr: number; // Full INR (e.g. 45500000 = ₹4.55 Cr)
  originalExShowroomInr?: number;
  kilometresDriven: number;
  fuelType: string;
  transmission: string;
  bodyType: VehicleBodyType;
  ownership: string;
  colour: string;
  registrationCity: string;
  description: string;
  status: VehicleStatus;
  isFeatured: boolean;
  images: string[];
  primaryImage: string;
  imageMd?: string;
  // Extended showcase fields
  engine: string;
  horsepower: number;
  torqueNm: number;
  zeroToHundredSec: number;
  chassisTag: string;
  serviceHistory: string;
  insuranceValidTill: string;
  warranty: string;
  highlights: string[];
  inspection: InspectionBreakdown[];
  createdAt?: string;
}

export interface VehicleFormInput {
  brand: string;
  model: string;
  variant: string;
  manufacturingYear: number;
  registrationYear: number;
  priceInr: number;
  kilometresDriven: number;
  fuelType: string;
  transmission: string;
  bodyType: VehicleBodyType;
  ownership: string;
  colour: string;
  registrationCity: string;
  description: string;
  status: VehicleStatus;
  isFeatured: boolean;
  images: string[];
  primaryImage: string;
  engine?: string;
  horsepower?: number;
}

export interface CustomerEnquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  interestedVehicleId: string | null;
  interestedVehicleName: string;
  enquiryType: EnquiryType;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface CreateEnquiryInput {
  customerName: string;
  phone: string;
  email?: string;
  interestedVehicleId?: string | null;
  interestedVehicleName: string;
  enquiryType: EnquiryType;
  message: string;
}
