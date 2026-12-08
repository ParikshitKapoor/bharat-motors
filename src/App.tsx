import { Suspense, lazy, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Scale, X } from 'lucide-react';
import { CertificationSection } from './components/CertificationSection';
import { CinematicIntro } from './components/CinematicIntro';
import { CustomCursor } from './components/CustomCursor';
import { EditorialManifesto } from './components/EditorialManifesto';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { HorizontalShowcase } from './components/HorizontalShowcase';
import { InventorySection, SortOption } from './components/InventorySection';
import { Navbar } from './components/Navbar';
import { PrivateViewingModal } from './components/PrivateViewingModal';
import { SavedGarageDrawer } from './components/SavedGarageDrawer';
import { SellYourCarSection } from './components/SellYourCarSection';
import { ShowroomSection } from './components/ShowroomSection';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { LUXURY_INVENTORY } from './data/inventory';
import { fetchPublicVehicles } from './services/dealershipService';
import { Vehicle, VehicleBodyType } from './types/dealership';

const VehicleDossierModal = lazy(() =>
  import('./components/VehicleDossierModal').then((m) => ({
    default: m.VehicleDossierModal,
  }))
);
const CompareModal = lazy(() =>
  import('./components/CompareModal').then((m) => ({
    default: m.CompareModal,
  }))
);
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const STORAGE_KEY = 'bharat_motors_saved_ids';
const INTRO_SEEN_KEY = 'bharat_motors_intro_seen';

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
      setPathname(to);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const isAdminRoute = pathname.startsWith('/admin');

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return false;
    }
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });

  // Live Inventory State (connected to Supabase when configured, fallback otherwise)
  const [vehicles, setVehicles] = useState<Vehicle[]>(LUXURY_INVENTORY);
  const [loadingVehicles, setLoadingVehicles] = useState<boolean>(true);

  const loadVehicles = useCallback(async () => {
    setLoadingVehicles(true);
    try {
      const res = await fetchPublicVehicles();
      setVehicles(res.vehicles);
    } finally {
      setLoadingVehicles(false);
      if (!window.location.pathname.startsWith('/admin')) {
        requestAnimationFrame(() => {
          import('gsap/ScrollTrigger').then(({ ScrollTrigger }) =>
            ScrollTrigger.refresh()
          );
        });
      }
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [selectedBody, setSelectedBody] = useState<VehicleBodyType | 'All'>('All');
  const [selectedBudget, setSelectedBudget] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [activeCar, setActiveCar] = useState<Vehicle | null>(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [viewingModalCity, setViewingModalCity] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  const handleIntroComplete = () => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setShowIntro(true);
  };

  const brands = useMemo(
    () => Array.from(new Set(vehicles.map((c) => c.brand))),
    [vehicles]
  );

  const filteredCars = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();

    const matches = vehicles.filter((car) => {
      if (selectedBrand !== 'All' && car.brand !== selectedBrand) return false;
      if (selectedBody !== 'All' && car.bodyType !== selectedBody) return false;

      const priceLakhs = car.priceInr / 1e5;
      if (selectedBudget === 'under-15l' && priceLakhs >= 15) return false;
      if (selectedBudget === '15l-to-40l' && (priceLakhs < 15 || priceLakhs > 40))
        return false;
      if (selectedBudget === '40l-to-1cr' && (priceLakhs <= 40 || priceLakhs > 100))
        return false;
      if (selectedBudget === 'above-1cr' && priceLakhs <= 100) return false;

      if (q) {
        const hay =
          `${car.brand} ${car.model} ${car.variant} ${car.colour} ${car.registrationCity} ${car.bodyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case 'price-desc':
          return b.priceInr - a.priceInr;
        case 'price-asc':
          return a.priceInr - b.priceInr;
        case 'mileage-asc':
          return a.kilometresDriven - b.kilometresDriven;
        case 'year-desc':
          return b.manufacturingYear - a.manufacturingYear;
        case 'featured':
        default:
          return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      }
    });
  }, [vehicles, deferredSearch, selectedBrand, selectedBody, selectedBudget, sortBy]);

  const savedCars = useMemo(
    () => vehicles.filter((c) => savedIds.includes(c.id)),
    [vehicles, savedIds]
  );

  const compareCars = useMemo(
    () => vehicles.filter((c) => compareIds.includes(c.id)),
    [vehicles, compareIds]
  );

  const toggleSave = useCallback((id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedBrand('All');
    setSelectedBody('All');
    setSelectedBudget('all');
    setSortBy('featured');
  }, []);

  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBrand !== 'All' ||
    selectedBody !== 'All' ||
    selectedBudget !== 'all';

  // Separate Protected Route: /admin
  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-slate-600">
            Loading Bharat Motors Admin...
          </div>
        }
      >
        <AdminDashboard
          onNavigateHome={() => navigate('/')}
          onInventoryMutated={loadVehicles}
        />
      </Suspense>
    );
  }

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-white text-slate-900">
        <CustomCursor />

        {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

        <Navbar
          savedCount={savedIds.length}
          onOpenSaved={() => setSavedDrawerOpen(true)}
          onBookViewing={() => setViewingModalCity('New Delhi')}
        />

        <main>
          <Hero
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedBody={selectedBody}
            onBodyChange={setSelectedBody}
            selectedBudget={selectedBudget}
            onBudgetChange={setSelectedBudget}
            onExploreClick={() => scrollToSection('collection')}
            onSellClick={() => scrollToSection('sell-your-car')}
            totalVehicles={vehicles.length}
            introFinished={!showIntro}
          />

          <EditorialManifesto />

          <HorizontalShowcase
            vehicles={vehicles}
            onSelectCar={setActiveCar}
          />

          <InventorySection
            cars={filteredCars}
            loading={loadingVehicles}
            brands={brands}
            selectedBrand={selectedBrand}
            onSelectBrand={setSelectedBrand}
            selectedBody={selectedBody}
            onSelectBody={setSelectedBody}
            selectedBudget={selectedBudget}
            onSelectBudget={setSelectedBudget}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            savedIds={savedIds}
            compareIds={compareIds}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onSelectCar={setActiveCar}
          />

          <CertificationSection />
          <SellYourCarSection />
          <ShowroomSection onBookViewing={(city) => setViewingModalCity(city)} />
        </main>

        <Footer
          onReplayIntro={handleReplayIntro}
          onNavigateAdmin={() => navigate('/admin')}
        />

        {/* Floating Compare Tray */}
        {compareCars.length > 0 && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl border border-slate-300 bg-[#0B1528]/95 text-white backdrop-blur-xl px-5 py-3 shadow-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 overflow-x-auto">
              <Scale className="w-4 h-4 text-blue-300 shrink-0" />
              <div className="flex items-center gap-2">
                {compareCars.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/15 text-xs text-white whitespace-nowrap"
                  >
                    {c.model}
                    <button
                      type="button"
                      onClick={() => toggleCompare(c.id)}
                      className="text-slate-300 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-4 py-2 bg-white hover:bg-blue-50 text-[#0B1528] text-xs font-semibold uppercase tracking-[0.14em] shrink-0 cursor-pointer"
            >
              Compare ({compareCars.length})
            </button>
          </div>
        )}

        {/* Lazy-loaded Modals */}
        <Suspense fallback={null}>
          {activeCar && (
            <VehicleDossierModal
              car={activeCar}
              isSaved={savedIds.includes(activeCar.id)}
              onToggleSave={toggleSave}
              onClose={() => setActiveCar(null)}
            />
          )}
          {compareOpen && (
            <CompareModal
              cars={compareCars}
              onClose={() => setCompareOpen(false)}
              onRemove={toggleCompare}
            />
          )}
        </Suspense>

        <SavedGarageDrawer
          open={savedDrawerOpen}
          cars={savedCars}
          onClose={() => setSavedDrawerOpen(false)}
          onRemove={toggleSave}
          onSelectCar={(car) => setActiveCar(car)}
        />

        <PrivateViewingModal
          open={viewingModalCity !== null}
          defaultCity={viewingModalCity ?? 'New Delhi'}
          onClose={() => setViewingModalCity(null)}
        />
      </div>
    </SmoothScrollProvider>
  );
}

export default App;
