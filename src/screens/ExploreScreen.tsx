import { useMemo, useState } from 'react';
import type { Listing, ListingCategory } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ExploreScreenProps {
  listings: Listing[];
  favorites: Set<string>;
  searchQuery: string;
  selectedCategory: ListingCategory | 'Semua';
  unreadNotifCount: number;
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: ListingCategory | 'Semua') => void;
  onToggleFavorite: (listingId: string) => void;
  onSelectListing: (listing: Listing) => void;
  onBack: () => void;
  onOpenNotifications: () => void;
}

type SortOption = 'terbaru' | 'termurah' | 'termahal';
type PriceFilter = 'semua' | 'lt50' | 'lt200';
type ConditionFilter = 'semua' | 'baik';
type LocationFilter = 'semua' | 'kampus';

const CATEGORIES: (ListingCategory | 'Semua')[] = [
  'Semua',
  'Alat Akademik',
  'Buku Kuliah',
  'Perlengkapan Kos',
  'Elektronik',
  'Mobilitas',
  'Lainnya',
];

export function ExploreScreen({
  listings,
  favorites,
  searchQuery,
  selectedCategory,
  unreadNotifCount,
  onSearchChange,
  onCategoryChange,
  onToggleFavorite,
  onSelectListing,
  onBack,
  onOpenNotifications,
}: ExploreScreenProps) {
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('semua');
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>('semua');
  const [locationFilter, setLocationFilter] = useState<LocationFilter>('semua');
  const [showAdvancedSheet, setShowAdvancedSheet] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(4);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (q) {
        const hay = `${item.title} ${item.category} ${item.location} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) {
        return false;
      }
      if (priceFilter === 'lt50' && item.price >= 50000) return false;
      if (priceFilter === 'lt200' && item.price >= 200000) return false;
      if (conditionFilter === 'baik' && item.condition === 'Ada Kekurangan') return false;
      if (
        locationFilter === 'kampus' &&
        !item.location.toLowerCase().includes('itk') &&
        !item.location.toLowerCase().includes('gedung') &&
        !item.location.toLowerCase().includes('perpustakaan') &&
        !item.location.toLowerCase().includes('jurusan') &&
        !item.location.toLowerCase().includes('asrama')
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'termurah') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'termahal') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [listings, searchQuery, selectedCategory, priceFilter, conditionFilter, locationFilter, sortBy]);

  const visibleItems = filtered.slice(0, visibleLimit);
  const hasMore = filtered.length > visibleItems.length;

  const resetAllFilters = () => {
    onSearchChange('');
    onCategoryChange('Semua');
    setSortBy('terbaru');
    setPriceFilter('semua');
    setConditionFilter('semua');
    setLocationFilter('semua');
    setVisibleLimit(4);
  };

  const cycleSort = () => {
    setSortBy((prev) =>
      prev === 'terbaru' ? 'termurah' : prev === 'termurah' ? 'termahal' : 'terbaru'
    );
  };

  const sortLabel =
    sortBy === 'terbaru' ? 'Terbaru' : sortBy === 'termurah' ? 'Termurah' : 'Termahal';

  return (
    <div className="w-full max-w-6xl mx-auto min-h-screen flex flex-col justify-between pb-24 md:pb-12">
      {/* Top Sticky Shell Container */}
      <header className="sticky top-0 md:top-16 z-30 bg-surface/95 backdrop-blur-md border-b border-surface-variant/40">
        {/* Mobile TopAppBar */}
        <div className="md:hidden flex justify-between items-center w-full px-5 h-14">
          <button
            type="button"
            aria-label="Kembali"
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-primary hover:bg-surface-container-low transition-colors duration-150 active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </button>
          <span className="text-[20px] font-bold text-primary tracking-tight">KampusReuse</span>
          <button
            type="button"
            aria-label="Notifikasi"
            onClick={onOpenNotifications}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-primary hover:bg-surface-container-low transition-colors duration-150 active:scale-95 relative"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            {unreadNotifCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary-container ring-2 ring-surface" />
            )}
          </button>
        </div>

        {/* Search & Filter Input Bar */}
        <div className="px-5 md:px-6 pb-3 pt-1 md:pt-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 flex items-center bg-surface-container-lowest rounded-xl border border-outline-variant/60 shadow-[0_2px_8px_rgba(36,92,70,0.03)] focus-within:border-primary-container focus-within:ring-1 focus-within:ring-primary-container transition-all">
              <span className="material-symbols-outlined text-outline ml-3.5 text-[20px] select-none">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari buku teknik, helm, kalkulator..."
                className="w-full bg-transparent border-0 py-2.5 pl-2.5 pr-9 text-[14px] text-on-surface placeholder:text-outline focus:ring-0 focus:outline-none"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 text-outline hover:text-on-surface transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
            <button
              type="button"
              aria-label="Filter lanjutan"
              onClick={() => setShowAdvancedSheet(true)}
              className="h-11 w-11 flex items-center justify-center rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-primary-container active:scale-95 transition-transform shadow-[0_2px_8px_rgba(36,92,70,0.03)] cursor-pointer hover:border-primary-container"
            >
              <span className="material-symbols-outlined text-[20px]">tune</span>
            </button>
          </div>
        </div>

        {/* Scrollable Filter & Sort Controls Row */}
        <div className="w-full overflow-x-auto no-scrollbar px-5 md:px-6 pb-3 flex items-center gap-2">
          <button
            type="button"
            onClick={cycleSort}
            className="flex-shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-surface-container-lowest border border-outline-variant/80 text-on-surface text-[13px] font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.02)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px] text-primary-container">
              swap_vert
            </span>
            <span>{sortLabel}</span>
            <span className="material-symbols-outlined text-[16px] text-outline">
              arrow_drop_down
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowAdvancedSheet(true)}
            className="flex-shrink-0 inline-flex items-center gap-1 h-8 px-3 rounded-full bg-primary-container text-white text-[13px] font-semibold shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Kategori: {selectedCategory}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setPriceFilter((prev) =>
                prev === 'semua' ? 'lt200' : prev === 'lt200' ? 'lt50' : 'semua'
              )
            }
            className={`flex-shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[13px] font-semibold active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
              priceFilter !== 'semua'
                ? 'bg-secondary-container border-primary-container/50 text-primary'
                : 'bg-surface-container-lowest border-outline-variant/80 text-on-surface hover:border-primary-container'
            }`}
          >
            <span>
              Harga:{' '}
              {priceFilter === 'lt200'
                ? '< Rp200rb'
                : priceFilter === 'lt50'
                  ? '< Rp50rb'
                  : 'Semua'}
            </span>
            {priceFilter !== 'semua' && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setPriceFilter('semua');
                }}
                className="material-symbols-outlined text-[14px] text-outline"
              >
                close
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setConditionFilter((prev) => (prev === 'semua' ? 'baik' : 'semua'))
            }
            className={`flex-shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[13px] font-semibold active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
              conditionFilter === 'baik'
                ? 'bg-secondary-container border-primary-container/50 text-primary'
                : 'bg-surface-container-lowest border-outline-variant/80 text-on-surface hover:border-primary-container'
            }`}
          >
            <span>Kondisi: {conditionFilter === 'baik' ? 'Baik' : 'Semua'}</span>
            {conditionFilter === 'baik' && (
              <span className="material-symbols-outlined text-[14px] text-outline">close</span>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setLocationFilter((prev) => (prev === 'semua' ? 'kampus' : 'semua'))
            }
            className={`flex-shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[13px] font-semibold active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
              locationFilter === 'kampus'
                ? 'bg-secondary-container border-primary-container/50 text-primary'
                : 'bg-surface-container-lowest border-outline-variant/80 text-on-surface hover:border-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-[15px] text-primary-container">
              pin_drop
            </span>
            <span>Lokasi: {locationFilter === 'kampus' ? 'Kampus ITK' : 'Semua Area'}</span>
            {locationFilter === 'kampus' && (
              <span className="material-symbols-outlined text-[14px] text-outline">close</span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 px-5 md:px-6 pt-3">
        {/* Result Count Bar */}
        <div className="flex items-center justify-between pb-3 gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[13px] text-secondary font-medium tabular-nums">
              Menampilkan <span className="font-bold text-on-surface">{filtered.length} barang</span>
            </p>
            <span className="inline-block w-1 h-1 rounded-full bg-outline-variant" />
            <span className="text-[11px] font-semibold text-primary-container">
              Institut Teknologi Kalimantan
            </span>
          </div>
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-[11px] font-semibold text-secondary hover:text-primary-container underline decoration-outline-variant underline-offset-2 cursor-pointer shrink-0"
          >
            Reset Filter
          </button>
        </div>

        {/* Product Grid */}
        {visibleItems.length === 0 ? (
          <div className="my-10 p-8 rounded-2xl bg-surface-container-lowest border border-surface-variant text-center space-y-3">
            <span className="material-symbols-outlined text-[36px] text-outline">
              search_off
            </span>
            <h3 className="text-[16px] font-semibold text-on-surface">
              Tidak ada barang yang cocok
            </h3>
            <p className="text-[13px] text-secondary max-w-sm mx-auto">
              Coba ubah kata kunci pencarian atau reset filter kategori dan harga.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="h-10 px-5 rounded-xl bg-primary-container text-on-primary text-[13px] font-semibold hover:opacity-95 active:scale-95 transition-all cursor-pointer"
            >
              Tampilkan Semua Barang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-4">
            {visibleItems.map((listing) => (
              <ProductCard
                key={listing.id}
                listing={listing}
                isFavorite={favorites.has(listing.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectListing}
                variant="explore"
              />
            ))}
          </div>
        )}

        {/* Campus Peer Suggestion & Safety Banner */}
        <section className="mt-6 p-4 rounded-2xl bg-surface-container-low border border-surface-variant/70 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-secondary-container flex items-center justify-center flex-shrink-0 text-primary-container">
            <span className="material-symbols-outlined text-[20px]">verified_user</span>
          </div>
          <div className="flex-1">
            <h3 className="text-[15px] font-semibold text-on-surface leading-tight">
              Transaksi Aman di Lingkungan ITK
            </h3>
            <p className="text-[13px] text-secondary mt-1 leading-relaxed">
              Gunakan titik temu resmi seperti Plaza ITK atau Perpustakaan untuk cek kondisi fisik barang sebelum membayar.
            </p>
          </div>
        </section>

        {/* Clean Pagination State */}
        <div className="mt-6 flex flex-col items-center justify-center gap-2">
          <p className="text-[13px] text-secondary tabular-nums">
            Menampilkan {visibleItems.length} dari {filtered.length} hasil
          </p>
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + 4)}
              className="h-10 px-5 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface text-[13px] font-semibold hover:border-primary-container active:scale-[0.98] transition-all flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <span>Muat Lebih Banyak</span>
              <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>
          )}
        </div>
      </main>

      {/* Filter Sheet Modal */}
      {showAdvancedSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end md:items-center justify-center"
          onClick={() => setShowAdvancedSheet(false)}
        >
          <div
            className="w-full max-w-md bg-surface rounded-t-3xl md:rounded-2xl p-5 space-y-5 border border-surface-variant shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:hidden w-10 h-1.5 bg-outline-variant rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-on-surface">Filter Pencarian</h3>
              <button
                type="button"
                onClick={() => setShowAdvancedSheet(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[13px] font-semibold text-on-surface">Kategori</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onCategoryChange(cat)}
                    className={`px-3.5 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:border-primary-container'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[13px] font-semibold text-on-surface">Batas Harga</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'semua' as const, label: 'Semua' },
                  { id: 'lt200' as const, label: '< Rp200rb' },
                  { id: 'lt50' as const, label: '< Rp50rb' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPriceFilter(opt.id)}
                    className={`h-10 rounded-xl text-[13px] font-semibold border transition-all cursor-pointer ${
                      priceFilter === opt.id
                        ? 'border-2 border-primary-container bg-secondary-container/40 text-primary-container'
                        : 'border-surface-variant bg-surface-container-lowest text-on-surface-variant'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={resetAllFilters}
                className="flex-1 h-11 rounded-xl border border-outline-variant text-on-surface text-[13px] font-semibold cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowAdvancedSheet(false)}
                className="flex-1 h-11 rounded-xl bg-primary-container text-on-primary text-[13px] font-semibold cursor-pointer"
              >
                Terapkan ({filtered.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
