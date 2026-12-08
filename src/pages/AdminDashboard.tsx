import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Car,
  Check,
  Database,
  Edit3,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  checkIsAdminUser,
  createVehicle,
  deleteVehicle,
  fetchEnquiries,
  fetchPublicVehicles,
  seedCatalogToSupabase,
  updateEnquiryStatus,
  updateVehicle,
  uploadVehicleImage,
} from '../services/dealershipService';
import {
  CustomerEnquiry,
  EnquiryStatus,
  Vehicle,
  VehicleBodyType,
  VehicleFormInput,
  VehicleStatus,
} from '../types/dealership';
import { formatINR } from '../utils/format';

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onInventoryMutated: () => void;
}

const EMPTY_FORM: VehicleFormInput = {
  brand: '',
  model: '',
  variant: '',
  manufacturingYear: 2023,
  registrationYear: 2023,
  priceInr: 4500000,
  kilometresDriven: 12000,
  fuelType: 'Petrol',
  transmission: 'Automatic',
  bodyType: 'SUV',
  ownership: '1st Owner',
  colour: '',
  registrationCity: '',
  description: '',
  status: 'Available',
  isFeatured: false,
  images: [],
  primaryImage: '',
  engine: '',
  horsepower: 0,
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateHome,
  onInventoryMutated,
}) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard tabs & data
  const [activeTab, setActiveTab] = useState<'vehicles' | 'add' | 'enquiries'>(
    'vehicles'
  );
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Vehicle filter & inline price edit
  const [adminSearch, setAdminSearch] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceVal, setEditingPriceVal] = useState<string>('');

  // Form state (used for both Add & Edit)
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [form, setForm] = useState<VehicleFormInput>(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setDataLoading(true);
    try {
      const [vehRes, enqList] = await Promise.all([
        fetchPublicVehicles(),
        fetchEnquiries(),
      ]);
      setVehicles(vehRes.vehicles);
      setEnquiries(enqList);
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load admin data.',
      });
    } finally {
      setDataLoading(false);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    const evaluateSession = async (userId: string | null, email: string | null) => {
      if (!active) return;
      if (!userId) {
        setUserEmail(null);
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      const allowed = await checkIsAdminUser(userId);
      if (!active) return;
      setUserEmail(email);
      setIsAdmin(allowed);
      setAuthLoading(false);
      if (allowed) {
        loadAdminData();
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      evaluateSession(user?.id ?? null, user?.email ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      evaluateSession(user?.id ?? null, user?.email ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginBusy(true);
    setLoginError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });

    if (error) {
      setLoginError(error.message);
      setLoginBusy(false);
      return;
    }

    const user = data.user;
    if (!user) {
      setLoginError('Authentication failed.');
      setLoginBusy(false);
      return;
    }

    const allowed = await checkIsAdminUser(user.id);
    if (!allowed) {
      await supabase.auth.signOut();
      setLoginError(
        'This account is not listed in public.admin_users. Contact your database administrator.'
      );
      setLoginBusy(false);
      return;
    }

    setLoginBusy(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
  };

  const stats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter(
      (v) => v.status === 'Available' || v.status === 'Demo Miles'
    ).length;
    const sold = vehicles.filter((v) => v.status === 'Sold').length;
    return {
      total,
      available,
      sold,
      enquiries: enquiries.length,
    };
  }, [vehicles, enquiries]);

  const filteredVehicles = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter((v) =>
      `${v.brand} ${v.model} ${v.variant} ${v.registrationCity} ${v.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [vehicles, adminSearch]);

  // Image management handlers
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);
    setBannerMsg(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadVehicleImage(file);
        uploadedUrls.push(url);
      }
      setForm((prev) => {
        const nextImages = [...prev.images, ...uploadedUrls];
        return {
          ...prev,
          images: nextImages,
          primaryImage: prev.primaryImage || nextImages[0] || '',
        };
      });
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    setForm((prev) => {
      const nextImages = [...prev.images, url];
      return {
        ...prev,
        images: nextImages,
        primaryImage: prev.primaryImage || url,
      };
    });
    setImageUrlInput('');
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.images.length) return prev;
      const copy = [...prev.images];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return { ...prev, images: copy };
    });
  };

  const removeImage = (url: string) => {
    setForm((prev) => {
      const nextImages = prev.images.filter((img) => img !== url);
      const nextPrimary =
        prev.primaryImage === url ? nextImages[0] || '' : prev.primaryImage;
      return { ...prev, images: nextImages, primaryImage: nextPrimary };
    });
  };

  const startEditVehicle = (v: Vehicle) => {
    setEditingVehicleId(v.id);
    setForm({
      brand: v.brand,
      model: v.model,
      variant: v.variant,
      manufacturingYear: v.manufacturingYear,
      registrationYear: v.registrationYear,
      priceInr: v.priceInr,
      kilometresDriven: v.kilometresDriven,
      fuelType: v.fuelType,
      transmission: v.transmission,
      bodyType: v.bodyType,
      ownership: v.ownership,
      colour: v.colour,
      registrationCity: v.registrationCity,
      description: v.description,
      status: v.status,
      isFeatured: v.isFeatured,
      images: v.images,
      primaryImage: v.primaryImage,
      engine: v.engine,
      horsepower: v.horsepower,
    });
    setActiveTab('add');
  };

  const resetForm = () => {
    setEditingVehicleId(null);
    setForm(EMPTY_FORM);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVehicle(true);
    setBannerMsg(null);
    try {
      if (editingVehicleId) {
        await updateVehicle(editingVehicleId, form);
        setBannerMsg({
          type: 'success',
          text: `Updated ${form.brand} ${form.model}. Public inventory synced.`,
        });
      } else {
        await createVehicle(form);
        setBannerMsg({
          type: 'success',
          text: `Added ${form.brand} ${form.model} to live inventory.`,
        });
      }
      resetForm();
      await loadAdminData();
      onInventoryMutated();
      setActiveTab('vehicles');
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save vehicle.',
      });
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleToggleStatus = async (v: Vehicle, nextStatus: VehicleStatus) => {
    try {
      await updateVehicle(v.id, { status: nextStatus });
      setVehicles((prev) =>
        prev.map((item) =>
          item.id === v.id ? { ...item, status: nextStatus } : item
        )
      );
      onInventoryMutated();
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Status update failed.',
      });
    }
  };

  const handleToggleFeatured = async (v: Vehicle) => {
    try {
      const nextFeatured = !v.isFeatured;
      await updateVehicle(v.id, { isFeatured: nextFeatured });
      setVehicles((prev) =>
        prev.map((item) =>
          item.id === v.id ? { ...item, isFeatured: nextFeatured } : item
        )
      );
      onInventoryMutated();
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Featured update failed.',
      });
    }
  };

  const handleSaveInlinePrice = async (v: Vehicle) => {
    const num = Number(editingPriceVal);
    if (!Number.isFinite(num) || num < 0) return;
    try {
      await updateVehicle(v.id, { priceInr: num });
      setVehicles((prev) =>
        prev.map((item) => (item.id === v.id ? { ...item, priceInr: num } : item))
      );
      setEditingPriceId(null);
      onInventoryMutated();
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Price update failed.',
      });
    }
  };

  const handleDeleteVehicle = async (v: Vehicle) => {
    if (!window.confirm(`Delete ${v.brand} ${v.model} permanently?`)) return;
    try {
      await deleteVehicle(v.id);
      setVehicles((prev) => prev.filter((item) => item.id !== v.id));
      onInventoryMutated();
      setBannerMsg({
        type: 'success',
        text: `Removed ${v.brand} ${v.model} from inventory.`,
      });
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const handleEnquiryStatusChange = async (
    id: string,
    status: EnquiryStatus
  ) => {
    try {
      await updateEnquiryStatus(id, status);
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status } : e))
      );
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Enquiry update failed.',
      });
    }
  };

  const handleSeedInitialInventory = async () => {
    setSeeding(true);
    setBannerMsg(null);
    try {
      const inserted = await seedCatalogToSupabase();
      await loadAdminData();
      onInventoryMutated();
      setBannerMsg({
        type: 'success',
        text: `Imported ${inserted} showroom vehicles into Supabase.`,
      });
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Seed failed.',
      });
    } finally {
      setSeeding(false);
    }
  };

  // =========================================================================
  // RENDER: NOT CONFIGURED STATE (Honest Backend Guard)
  // =========================================================================
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-center items-center p-6">
        <div className="w-full max-w-xl bg-white border border-slate-200 p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#0B1528] text-white flex items-center justify-center font-serif font-semibold">
                BM
              </div>
              <div>
                <h1 className="font-serif text-2xl text-[#0B1528]">
                  Bharat Motors Admin
                </h1>
                <p className="text-xs text-slate-500">
                  Backend Connection Required
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-xs uppercase tracking-wider text-[#1D4ED8] hover:underline cursor-pointer"
            >
              ← Public Site
            </button>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-200 flex gap-3 text-xs text-amber-900 leading-relaxed">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold mb-1">
                Supabase Credentials Not Configured
              </strong>
              To activate secure authentication, live vehicle CRUD, Storage
              image uploads, and customer enquiries, configure your Supabase
              project environment variables.
            </div>
          </div>

          <ol className="space-y-3 text-xs text-slate-700 list-decimal pl-5">
            <li>
              Copy <code className="bg-slate-100 px-1.5 py-0.5">.env.example</code>{' '}
              to <code className="bg-slate-100 px-1.5 py-0.5">.env</code> and set{' '}
              <code className="bg-slate-100 px-1.5 py-0.5">VITE_SUPABASE_URL</code>{' '}
              and{' '}
              <code className="bg-slate-100 px-1.5 py-0.5">
                VITE_SUPABASE_ANON_KEY
              </code>
              .
            </li>
            <li>
              Run <code className="bg-slate-100 px-1.5 py-0.5">supabase/schema.sql</code>{' '}
              in your Supabase SQL Editor to create tables, Storage bucket, and
              Row Level Security policies.
            </li>
            <li>
              Create an admin user in Supabase Authentication and insert their
              UUID into <code className="bg-slate-100 px-1.5 py-0.5">public.admin_users</code>.
            </li>
          </ol>

          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full py-3 bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
          >
            Return to Public Dealership
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: LOADING AUTH
  // =========================================================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-slate-600 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        Verifying session...
      </div>
    );
  }

  // =========================================================================
  // RENDER: LOGIN GATE
  // =========================================================================
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-center items-center p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#0B1528] text-white flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-serif text-2xl text-[#0B1528]">
                  Admin Sign In
                </h1>
                <p className="text-xs text-slate-500">
                  Bharat Motors Inventory Portal
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-xs text-[#1D4ED8] hover:underline cursor-pointer"
            >
              ← Storefront
            </button>
          </div>

          {loginError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@bharatmotors.in"
                className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3 bg-[#0B1528] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer transition-colors"
            >
              {loginBusy ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: PROTECTED ADMIN DASHBOARD
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Top Bar */}
      <header className="bg-[#0B1528] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 border border-white/25 flex items-center justify-center font-serif font-semibold">
              BM
            </div>
            <div>
              <h1 className="font-serif text-xl tracking-[0.12em]">
                BHARAT MOTORS · ADMIN
              </h1>
              <p className="text-[11px] text-slate-300 font-mono">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-4 py-2 border border-white/20 hover:border-white text-xs uppercase tracking-wider cursor-pointer"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 bg-white text-[#0B1528] hover:bg-blue-50 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        {/* Dashboard Overview KPIs */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Vehicles', value: stats.total, accent: 'text-[#0B1528]' },
            { label: 'Available Vehicles', value: stats.available, accent: 'text-[#1D4ED8]' },
            { label: 'Sold Vehicles', value: stats.sold, accent: 'text-rose-600' },
            { label: 'Total Enquiries', value: stats.enquiries, accent: 'text-emerald-700' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 p-5 space-y-1 shadow-xs"
            >
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
                {kpi.label}
              </p>
              <p className={`font-serif text-3xl sm:text-4xl font-semibold ${kpi.accent}`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </section>

        {bannerMsg && (
          <div
            className={`p-4 border text-xs flex items-center justify-between ${
              bannerMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              className="underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setActiveTab('vehicles');
              }}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 border cursor-pointer ${
                activeTab === 'vehicles'
                  ? 'bg-[#0B1528] border-[#0B1528] text-white font-semibold'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B1528]'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              Inventory ({vehicles.length})
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'add') resetForm();
                setActiveTab('add');
              }}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 border cursor-pointer ${
                activeTab === 'add'
                  ? 'bg-[#0B1528] border-[#0B1528] text-white font-semibold'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B1528]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              {editingVehicleId ? 'Edit Vehicle' : 'Add Vehicle'}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('enquiries')}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 border cursor-pointer ${
                activeTab === 'enquiries'
                  ? 'bg-[#0B1528] border-[#0B1528] text-white font-semibold'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B1528]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Enquiries ({enquiries.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {vehicles.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedInitialInventory}
                className="px-4 py-2 bg-[#1D4ED8] text-white text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                {seeding ? 'Importing...' : 'Import Starter Catalog'}
              </button>
            )}
            <button
              type="button"
              onClick={loadAdminData}
              disabled={dataLoading}
              className="px-3 py-2 border border-slate-300 bg-white text-slate-700 hover:border-[#0B1528] text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* TAB 1: VEHICLE MANAGEMENT */}
        {activeTab === 'vehicles' && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Filter by brand, model, city, status..."
                className="w-full bg-white border border-slate-300 focus:border-[#1D4ED8] pl-10 pr-4 py-2.5 text-sm outline-none"
              />
            </div>

            {filteredVehicles.length === 0 ? (
              <div className="bg-white border border-slate-200 p-12 text-center space-y-3">
                <p className="font-serif text-2xl text-[#0B1528]">
                  No Vehicles in Database
                </p>
                <p className="text-xs text-slate-500">
                  Add your first vehicle or click &ldquo;Import Starter Catalog&rdquo; above.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full min-w-[920px] text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-[0.16em] text-slate-500">
                      <th className="p-4">Vehicle</th>
                      <th className="p-4">Specs</th>
                      <th className="p-4">Price (INR)</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Featured</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVehicles.map((v) => (
                      <tr
                        key={v.id}
                        className="border-b border-slate-100 hover:bg-slate-50/60"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={v.primaryImage}
                              alt={v.model}
                              className="w-16 h-11 object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-[#0B1528]">
                                {v.manufacturingYear} {v.brand} {v.model}
                              </p>
                              <p className="text-xs text-slate-500">{v.variant}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-xs text-slate-600">
                          <p className="font-mono">
                            {v.kilometresDriven.toLocaleString('en-IN')} km · {v.fuelType}
                          </p>
                          <p className="text-slate-500">
                            {v.bodyType} · {v.registrationCity}
                          </p>
                        </td>

                        <td className="p-4">
                          {editingPriceId === v.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={editingPriceVal}
                                onChange={(e) => setEditingPriceVal(e.target.value)}
                                className="w-32 border border-[#1D4ED8] px-2 py-1 text-xs font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveInlinePrice(v)}
                                className="p-1 bg-[#0B1528] text-white cursor-pointer"
                                title="Save price"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(v.id);
                                setEditingPriceVal(String(v.priceInr));
                              }}
                              className="font-mono text-xs font-semibold text-[#0B1528] hover:text-[#1D4ED8] underline decoration-dotted cursor-pointer"
                              title="Click to update price"
                            >
                              {formatINR(v.priceInr)}
                            </button>
                          )}
                        </td>

                        <td className="p-4">
                          <select
                            value={v.status}
                            onChange={(e) =>
                              handleToggleStatus(v, e.target.value as VehicleStatus)
                            }
                            aria-label={`Status for ${v.model}`}
                            className={`text-xs font-semibold px-2.5 py-1.5 border cursor-pointer outline-none ${
                              v.status === 'Sold'
                                ? 'bg-rose-50 border-rose-200 text-rose-700'
                                : v.status === 'Reserved'
                                ? 'bg-amber-50 border-amber-200 text-amber-800'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            }`}
                          >
                            <option value="Available">Available</option>
                            <option value="Demo Miles">Demo Miles</option>
                            <option value="Reserved">Reserved</option>
                            <option value="Sold">Sold</option>
                          </select>
                        </td>

                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(v)}
                            className={`p-2 border cursor-pointer transition-colors ${
                              v.isFeatured
                                ? 'bg-[#0B1528] border-[#0B1528] text-amber-300'
                                : 'border-slate-300 text-slate-400 hover:text-slate-700'
                            }`}
                            title={v.isFeatured ? 'Featured' : 'Feature vehicle'}
                          >
                            <Star
                              className="w-4 h-4"
                              fill={v.isFeatured ? 'currentColor' : 'none'}
                            />
                          </button>
                        </td>

                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditVehicle(v)}
                              className="p-2 border border-slate-300 hover:border-[#0B1528] text-slate-700 cursor-pointer"
                              title="Edit vehicle"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVehicle(v)}
                              className="p-2 border border-slate-300 hover:border-rose-600 text-rose-600 cursor-pointer"
                              title="Delete vehicle"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ADD / EDIT VEHICLE + IMAGE MANAGEMENT */}
        {activeTab === 'add' && (
          <form
            onSubmit={handleSaveVehicle}
            className="bg-white border border-slate-200 p-6 sm:p-8 space-y-8"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-serif text-3xl text-[#0B1528]">
                  {editingVehicleId ? 'Edit Vehicle Listing' : 'Add New Vehicle'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  All changes sync directly with the public Bharat Motors
                  inventory.
                </p>
              </div>
              {editingVehicleId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { label: 'Brand', key: 'brand', placeholder: 'e.g. Porsche' },
                { label: 'Model', key: 'model', placeholder: 'e.g. 911 Turbo S' },
                { label: 'Variant', key: 'variant', placeholder: 'e.g. 992 Coupe' },
                { label: 'Colour', key: 'colour', placeholder: 'e.g. Chalk Grey' },
                {
                  label: 'Registration City',
                  key: 'registrationCity',
                  placeholder: 'e.g. New Delhi (DL 1C)',
                },
                {
                  label: 'Transmission',
                  key: 'transmission',
                  placeholder: 'e.g. 8-Speed PDK',
                },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    required={field.key === 'brand' || field.key === 'model'}
                    value={String(form[field.key as keyof VehicleFormInput] ?? '')}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
              ))}

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Manufacturing Year
                </label>
                <input
                  type="number"
                  required
                  min={1990}
                  max={2030}
                  value={form.manufacturingYear}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      manufacturingYear: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Registration Year
                </label>
                <input
                  type="number"
                  required
                  min={1990}
                  max={2030}
                  value={form.registrationYear}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      registrationYear: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Price in Full INR (e.g. 8800000 = ₹88L)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.priceInr}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, priceInr: Number(e.target.value) }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm font-mono outline-none"
                />
                <p className="text-[11px] text-[#1D4ED8] font-mono mt-1">
                  Display: {formatINR(form.priceInr)}
                </p>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Kilometres Driven
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.kilometresDriven}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      kilometresDriven: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Fuel Type
                </label>
                <select
                  value={form.fuelType}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fuelType: e.target.value }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option>Petrol</option>
                  <option>Diesel</option>
                  <option>Hybrid</option>
                  <option>Electric</option>
                  <option>V12 Petrol</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Body Type
                </label>
                <select
                  value={form.bodyType}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      bodyType: e.target.value as VehicleBodyType,
                    }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="Hatchback">Hatchback</option>
                  <option value="Sedan">Sedan</option>
                  <option value="MPV">MPV</option>
                  <option value="SUV">SUV</option>
                  <option value="Sports Car">Sports Car</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Ownership
                </label>
                <select
                  value={form.ownership}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ownership: e.target.value }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option>1st Owner</option>
                  <option>2nd Owner</option>
                  <option>3rd Owner</option>
                  <option>Unregistered / Demo</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Vehicle Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      status: e.target.value as VehicleStatus,
                    }))
                  }
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Demo Miles">Demo Miles</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>

              <div className="flex items-center pt-5">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#0B1528] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0B1528]"
                  />
                  <span>Feature on Homepage Showcase</span>
                </label>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-1.5">
                  Vehicle Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Service history, factory options, paint protection, condition highlights..."
                  className="w-full bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            {/* IMAGE MANAGEMENT */}
            <div className="border-t border-slate-200 pt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl text-[#0B1528]">
                    Image Management
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload multiple photos to Supabase Storage, select the
                    primary image, remove, or reorder.
                  </p>
                </div>

                <label className="px-4 py-2.5 bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors">
                  {uploadingImages ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {uploadingImages ? 'Uploading...' : 'Upload Images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex gap-2 max-w-xl">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste an image URL (e.g. /images/car-m5.webp)"
                  className="flex-1 bg-[#F8FAFC] border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-4 py-2 border border-slate-300 hover:border-[#0B1528] text-xs uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" /> Add URL
                </button>
              </div>

              {form.images.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {form.images.map((url, idx) => {
                    const isPrimary = form.primaryImage === url;
                    return (
                      <div
                        key={url + idx}
                        className={`border p-2.5 bg-[#F8FAFC] space-y-2 ${
                          isPrimary ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/25' : 'border-slate-200'
                        }`}
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                          <img
                            src={url}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {isPrimary && (
                            <span className="absolute top-2 left-2 bg-[#1D4ED8] text-white text-[10px] font-semibold uppercase px-2 py-0.5">
                              Primary
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setForm((p) => ({ ...p, primaryImage: url }))
                            }
                            className={`px-2 py-1 text-[10px] uppercase tracking-wider border cursor-pointer ${
                              isPrimary
                                ? 'bg-[#0B1528] text-white border-[#0B1528]'
                                : 'bg-white border-slate-300 text-slate-700'
                            }`}
                          >
                            {isPrimary ? 'Primary' : 'Set Primary'}
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveImage(idx, -1)}
                              className="p-1 border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
                              title="Move Left"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === form.images.length - 1}
                              onClick={() => moveImage(idx, 1)}
                              className="p-1 border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
                              title="Move Right"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(url)}
                              className="p-1 border border-rose-200 bg-rose-50 text-rose-600 cursor-pointer"
                              title="Remove"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab('vehicles');
                }}
                className="px-6 py-3 border border-slate-300 text-xs uppercase tracking-wider text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingVehicle}
                className="px-8 py-3 bg-[#0B1528] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer transition-colors"
              >
                {savingVehicle
                  ? 'Saving...'
                  : editingVehicleId
                  ? 'Update Vehicle'
                  : 'Publish Vehicle'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="bg-white border border-slate-200 overflow-x-auto">
            {enquiries.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="font-serif text-2xl text-[#0B1528]">
                  No Customer Enquiries Yet
                </p>
                <p className="text-xs text-slate-500">
                  Enquiries submitted from the public showroom, sell form, and
                  viewing modals will appear here.
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[840px] text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    <th className="p-4">Customer</th>
                    <th className="p-4">Interested Vehicle</th>
                    <th className="p-4">Message</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((enq) => (
                    <tr
                      key={enq.id}
                      className="border-b border-slate-100 hover:bg-slate-50/60"
                    >
                      <td className="p-4">
                        <p className="font-semibold text-[#0B1528]">
                          {enq.customerName}
                        </p>
                        <a
                          href={`tel:${enq.phone}`}
                          className="font-mono text-xs text-[#1D4ED8] hover:underline"
                        >
                          {enq.phone}
                        </a>
                      </td>
                      <td className="p-4">
                        <p className="font-medium text-[#0B1528]">
                          {enq.interestedVehicleName}
                        </p>
                        <span className="text-[10px] uppercase tracking-wider text-slate-500">
                          {enq.enquiryType}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-slate-600 max-w-xs">
                        {enq.message}
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-500">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="p-4">
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            handleEnquiryStatusChange(
                              enq.id,
                              e.target.value as EnquiryStatus
                            )
                          }
                          aria-label={`Enquiry status for ${enq.customerName}`}
                          className="text-xs font-semibold px-2.5 py-1.5 border border-slate-300 bg-[#F8FAFC] outline-none cursor-pointer"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Scheduled">Scheduled</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
