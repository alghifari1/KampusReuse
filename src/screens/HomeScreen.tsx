import { useState, type FormEvent } from 'react';
import type { Listing, ListingCategory } from '../types';
import { ProductCard } from '../components/ProductCard';

interface HomeScreenProps {
  listings: Listing[];
  favorites: Set<string>;
  unreadNotifCount: number;
  onToggleFavorite: (listingId: string) => void;
  onSelectListing: (listing: Listing) => void;
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (category: ListingCategory | 'Semua') => void;
  onSeeAll: () => void;
  onOpenNotifications: () => void;
}

const CATEGORY_SHORTCUTS: {
  label: string;
  category: ListingCategory | 'Semua';
  icon: string;
}[] = [
  { label: 'Buku Kuliah', category: 'Buku Kuliah', icon: 'menu_book' },
  { label: 'Alat Akademik', category: 'Alat Akademik', icon: 'calculate' },
  { label: 'Perlengkapan Kos', category: 'Perlengkapan Kos', icon: 'bed' },
  { label: 'Lainnya', category: 'Semua', icon: 'grid_view' },
];

export function HomeScreen({
  listings,
  favorites,
  unreadNotifCount,
  onToggleFavorite,
  onSelectListing,
  onSearchSubmit,
  onSelectCategory,
  onSeeAll,
  onOpenNotifications,
}: HomeScreenProps) {
  const [searchInput, setSearchInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchInput.trim());
  };

  const featuredListings = listings.slice(0, 4);

  return (
    <div className="w-full max-w-6xl mx-auto pb-24 md:pb-12">
      {/* Mobile Sticky Top App Bar */}
      <header className="md:hidden bg-surface/90 backdrop-blur-md top-0 sticky z-40">
        <div className="flex justify-between items-center w-full px-5 h-14">
          <span className="text-[20px] font-bold text-primary tracking-tight">
            KampusReuse
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Notifikasi"
              onClick={onOpenNotifications}
              className="relative p-2 rounded-full hover:text-primary transition-colors duration-150 active:scale-95 text-on-surface-variant flex items-center justify-center min-w-[44px] min-h-[44px]"
            >
              <span className="material-symbols-outlined text-[24px]">notifications</span>
              {unreadNotifCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="px-5 md:px-6 pt-3 md:pt-8 flex flex-col gap-6 md:gap-8">
        {/* Hero Headline & Search */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <section className="flex flex-col gap-1 max-w-xl">
            <h1 className="text-[26px] md:text-[32px] leading-[34px] md:leading-[40px] font-semibold md:font-bold tracking-[-0.015em] text-on-surface [text-wrap:balance]">
              Temukan barang yang kamu butuhkan.
            </h1>
            <p className="text-[13px] md:text-[14px] leading-[18px] text-secondary">
              Platform jual beli sirkular mahasiswa ITK Balikpapan
            </p>
          </section>

          <form onSubmit={handleSubmit} className="relative flex items-center w-full md:max-w-md">
            <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari buku, kalkulator, perlengkapan kos…"
              className="w-full h-[46px] pl-10 pr-20 bg-surface-container-lowest border border-outline-variant rounded-xl text-[14px] text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
            />
            {searchInput.trim().length > 0 && (
              <button
                type="submit"
                className="absolute right-2 h-8 px-3 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold hover:opacity-95 active:scale-95 transition-all cursor-pointer"
              >
                Cari
              </button>
            )}
          </form>
        </div>

        {/* Category Shortcuts + Promo Banner */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:items-center">
          <section className="md:col-span-6">
            <div className="grid grid-cols-4 gap-2 md:gap-3">
              {CATEGORY_SHORTCUTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSelectCategory(item.category)}
                  className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
                >
                  <div className="w-14 h-14 rounded-2xl bg-secondary-container/60 flex items-center justify-center group-hover:bg-secondary-container group-active:scale-95 transition-all duration-150 border border-outline-variant/30">
                    <span className="material-symbols-outlined text-primary-container text-[26px]">
                      {item.icon}
                    </span>
                  </div>
                  <span className="text-[11px] leading-[14px] font-semibold text-on-surface text-center">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="md:col-span-6 bg-secondary-container/50 rounded-2xl p-4 md:p-5 flex flex-col gap-1 border border-outline-variant/40">
            <div className="flex items-center gap-1.5 text-primary-container">
              <span className="material-symbols-outlined text-[18px]">eco</span>
              <span className="text-[13px] font-semibold text-primary-container tracking-tight">
                Barang lama, kesempatan baru.
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Belanja hemat &amp; ramah lingkungan sesama mahasiswa ITK
            </p>
          </section>
        </div>

        {/* Section: Pilihan untukmu */}
        <section className="flex flex-col gap-3.5">
          <div className="flex justify-between items-baseline">
            <h2 className="text-[17px] md:text-[20px] leading-[24px] font-semibold text-on-surface">
              Pilihan untukmu
            </h2>
            <button
              type="button"
              onClick={onSeeAll}
              className="text-[13px] font-semibold text-primary-container hover:underline cursor-pointer"
            >
              Lihat semua
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-4">
            {featuredListings.map((listing) => (
              <ProductCard
                key={listing.id}
                listing={listing}
                isFavorite={favorites.has(listing.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectListing}
                variant="home"
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
