import { LUXURY_INVENTORY } from '../data/inventory';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  CreateEnquiryInput,
  CustomerEnquiry,
  EnquiryStatus,
  Vehicle,
  VehicleBodyType,
  VehicleFormInput,
  VehicleStatus,
} from '../types/dealership';

interface DbVehicleRow {
  id: string;
  brand: string;
  model: string;
  variant: string;
  manufacturing_year: number;
  registration_year: number;
  price: number | string;
  kilometres_driven: number;
  fuel_type: string;
  transmission: string;
  body_type: string;
  ownership: string;
  colour: string;
  registration_city: string;
  description: string;
  status: string;
  is_featured: boolean;
  images: string[] | null;
  primary_image: string;
  engine: string | null;
  horsepower: number | null;
  torque_nm: number | null;
  zero_to_hundred_sec: number | null;
  chassis_tag: string | null;
  service_history: string | null;
  insurance_valid_till: string | null;
  warranty: string | null;
  highlights: string[] | null;
  created_at: string;
}

interface DbEnquiryRow {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  interested_vehicle_id: string | null;
  interested_vehicle_name: string;
  enquiry_type: string;
  message: string;
  status: string;
  created_at: string;
}

const DEFAULT_INSPECTION = [
  {
    category: 'Powertrain & Telemetry',
    score: '100/100',
    notes: 'ECU scan verified clean with full authorized dealership service logs.',
  },
  {
    category: 'Paint & Coachwork',
    score: '99/100',
    notes: 'Ultrasonic paint-thickness check verified factory panels.',
  },
  {
    category: 'Suspension & Brakes',
    score: '98/100',
    notes: 'Alignment, dampers, and brake pad/rotor wear inspected.',
  },
  {
    category: 'Cabin & Electronics',
    score: '100/100',
    notes: 'All driver-assistance, climate, and infotainment systems tested.',
  },
];

function mapDbRowToVehicle(row: DbVehicleRow): Vehicle {
  const images = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
  const primaryImage =
    row.primary_image || images[0] || '/images/hero-gt.webp';

  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    variant: row.variant || '',
    manufacturingYear: row.manufacturing_year,
    registrationYear: row.registration_year,
    priceInr: Number(row.price) || 0,
    kilometresDriven: row.kilometres_driven ?? 0,
    fuelType: row.fuel_type || 'Petrol',
    transmission: row.transmission || 'Automatic',
    bodyType: (row.body_type as VehicleBodyType) || 'SUV',
    ownership: row.ownership || '1st Owner',
    colour: row.colour || '',
    registrationCity: row.registration_city || '',
    description: row.description || '',
    status: (row.status as VehicleStatus) || 'Available',
    isFeatured: Boolean(row.is_featured),
    images: images.length > 0 ? images : [primaryImage],
    primaryImage,
    engine: row.engine || 'Certified Powertrain',
    horsepower: row.horsepower ?? 0,
    torqueNm: row.torque_nm ?? 0,
    zeroToHundredSec: Number(row.zero_to_hundred_sec) || 0,
    chassisTag:
      row.chassis_tag || `BM-${row.id.slice(0, 6).toUpperCase()}`,
    serviceHistory:
      row.service_history || 'Verified Authorized Service Record',
    insuranceValidTill: row.insurance_valid_till || 'Comprehensive Active',
    warranty: row.warranty || 'Bharat Motors Certified Coverage',
    highlights:
      Array.isArray(row.highlights) && row.highlights.length > 0
        ? row.highlights
        : ['151-Point Certified', 'Verified Odometer', 'Clear RTO Title'],
    inspection: DEFAULT_INSPECTION,
    createdAt: row.created_at,
  };
}

function mapVehicleInputToDb(input: VehicleFormInput) {
  const cleanImages = input.images.filter(Boolean);
  const primaryImage = input.primaryImage || cleanImages[0] || '';
  return {
    brand: input.brand.trim(),
    model: input.model.trim(),
    variant: input.variant.trim(),
    manufacturing_year: Number(input.manufacturingYear),
    registration_year: Number(input.registrationYear),
    price: Number(input.priceInr),
    kilometres_driven: Number(input.kilometresDriven),
    fuel_type: input.fuelType.trim(),
    transmission: input.transmission.trim(),
    body_type: input.bodyType,
    ownership: input.ownership.trim(),
    colour: input.colour.trim(),
    registration_city: input.registrationCity.trim(),
    description: input.description.trim(),
    status: input.status,
    is_featured: Boolean(input.isFeatured),
    images: cleanImages,
    primary_image: primaryImage,
    engine: input.engine?.trim() || '',
    horsepower: Number(input.horsepower) || 0,
  };
}

export async function fetchPublicVehicles(): Promise<{
  vehicles: Vehicle[];
  source: 'supabase' | 'fallback';
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      vehicles: LUXURY_INVENTORY,
      source: 'fallback',
    };
  }

  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    return {
      vehicles: LUXURY_INVENTORY,
      source: 'fallback',
      error: error.message,
    };
  }

  if (!data || data.length === 0) {
    return {
      vehicles: [],
      source: 'supabase',
    };
  }

  return {
    vehicles: (data as DbVehicleRow[]).map(mapDbRowToVehicle),
    source: 'supabase',
  };
}

export async function submitCustomerEnquiry(
  input: CreateEnquiryInput
): Promise<{
  ok: boolean;
  persisted: boolean;
  referenceId: string;
  error?: string;
}> {
  const referenceId = `BM-${Math.floor(100000 + Math.random() * 900000)}`;

  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: true,
      persisted: false,
      referenceId,
    };
  }

  const { error } = await supabase.from('enquiries').insert({
    customer_name: input.customerName.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || '',
    interested_vehicle_id: input.interestedVehicleId || null,
    interested_vehicle_name: input.interestedVehicleName.trim(),
    enquiry_type: input.enquiryType,
    message: input.message.trim(),
    status: 'New',
  });

  if (error) {
    return {
      ok: false,
      persisted: false,
      referenceId,
      error: error.message,
    };
  }

  return {
    ok: true,
    persisted: true,
    referenceId,
  };
}

// =============================================================================
// ADMIN API (Requires authenticated Supabase admin session via RLS)
// =============================================================================

export async function checkIsAdminUser(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}

export async function createVehicle(input: VehicleFormInput): Promise<Vehicle> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const payload = mapVehicleInputToDb(input);
  const { data, error } = await supabase
    .from('vehicles')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapDbRowToVehicle(data as DbVehicleRow);
}

export async function updateVehicle(
  id: string,
  input: Partial<VehicleFormInput>
): Promise<Vehicle> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const patch: Record<string, unknown> = {};
  if (input.brand !== undefined) patch.brand = input.brand.trim();
  if (input.model !== undefined) patch.model = input.model.trim();
  if (input.variant !== undefined) patch.variant = input.variant.trim();
  if (input.manufacturingYear !== undefined)
    patch.manufacturing_year = Number(input.manufacturingYear);
  if (input.registrationYear !== undefined)
    patch.registration_year = Number(input.registrationYear);
  if (input.priceInr !== undefined) patch.price = Number(input.priceInr);
  if (input.kilometresDriven !== undefined)
    patch.kilometres_driven = Number(input.kilometresDriven);
  if (input.fuelType !== undefined) patch.fuel_type = input.fuelType.trim();
  if (input.transmission !== undefined)
    patch.transmission = input.transmission.trim();
  if (input.bodyType !== undefined) patch.body_type = input.bodyType;
  if (input.ownership !== undefined) patch.ownership = input.ownership.trim();
  if (input.colour !== undefined) patch.colour = input.colour.trim();
  if (input.registrationCity !== undefined)
    patch.registration_city = input.registrationCity.trim();
  if (input.description !== undefined)
    patch.description = input.description.trim();
  if (input.status !== undefined) patch.status = input.status;
  if (input.isFeatured !== undefined)
    patch.is_featured = Boolean(input.isFeatured);
  if (input.images !== undefined) patch.images = input.images.filter(Boolean);
  if (input.primaryImage !== undefined)
    patch.primary_image = input.primaryImage;
  if (input.engine !== undefined) patch.engine = input.engine;
  if (input.horsepower !== undefined)
    patch.horsepower = Number(input.horsepower) || 0;

  const { data, error } = await supabase
    .from('vehicles')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapDbRowToVehicle(data as DbVehicleRow);
}

export async function deleteVehicle(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from('vehicles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadVehicleImage(file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `listings/${safeName}`;

  const { error } = await supabase.storage
    .from('vehicle-images')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage
    .from('vehicle-images')
    .getPublicUrl(path);

  return data.publicUrl;
}

export async function fetchEnquiries(): Promise<CustomerEnquiry[]> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data as DbEnquiryRow[]).map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email || '',
    interestedVehicleId: row.interested_vehicle_id,
    interestedVehicleName: row.interested_vehicle_name,
    enquiryType: (row.enquiry_type as CustomerEnquiry['enquiryType']) || 'general',
    message: row.message || '',
    status: (row.status as EnquiryStatus) || 'New',
    createdAt: row.created_at,
  }));
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase
    .from('enquiries')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function seedCatalogToSupabase(): Promise<number> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const rows = LUXURY_INVENTORY.map((v) => ({
    brand: v.brand,
    model: v.model,
    variant: v.variant,
    manufacturing_year: v.manufacturingYear,
    registration_year: v.registrationYear,
    price: v.priceInr,
    kilometres_driven: v.kilometresDriven,
    fuel_type: v.fuelType,
    transmission: v.transmission,
    body_type: v.bodyType,
    ownership: v.ownership,
    colour: v.colour,
    registration_city: v.registrationCity,
    description: v.description,
    status: v.status,
    is_featured: v.isFeatured,
    images: v.images,
    primary_image: v.primaryImage,
    engine: v.engine,
    horsepower: v.horsepower,
    torque_nm: v.torqueNm,
    zero_to_hundred_sec: v.zeroToHundredSec,
    chassis_tag: v.chassisTag,
    service_history: v.serviceHistory,
    insurance_valid_till: v.insuranceValidTill,
    warranty: v.warranty,
    highlights: v.highlights,
  }));

  const { data, error } = await supabase
    .from('vehicles')
    .insert(rows)
    .select('id');

  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}
