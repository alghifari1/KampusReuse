import type { Listing } from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  listing: Listing;
  isFavorite: boolean;
  onToggleFavorite: (listingId: string) => void;
  onSelect: (listing: Listing) => void;
  variant?: 'home' | 'explore';
}

function getCategoryFallbackIcon(category: Listing['category']): string {
  switch (category) {
    case 'Buku Kuliah':
      return 'menu_book';
    case 'Alat Akademik':
      return 'calculate';
    case 'Perlengkapan Kos':
      return 'bed';
    default:
      return 'inventory_2';
  }
}

export function ProductCard({
  listing,
  isFavorite,
  onToggleFavorite,
  onSelect,
  variant = 'home',
}: ProductCardProps) {
  const isSold = listing.status === 'sold';
  const isReserved = listing.status === 'reserved';

  return (
    <article
      onClick={() => onSelect(listing)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(listing);
        }
      }}
      role="button"
      tabIndex={0}
      className="group bg-surface-container-lowest border border-outline-variant/50 rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_4px_16px_rgba(36,92,70,0.03)] hover:border-primary-container/40 active:scale-[0.99] transition-all duration-150 cursor-pointer text-left"
    >
      <div className="relative w-full aspect-square bg-surface-container-low overflow-hidden">
        <SafeImage
          src={listing.images[0]}
          alt={listing.title}
          fallbackIcon={getCategoryFallbackIcon(listing.category)}
          fallbackLabel={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <button
          type="button"
          aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(listing.id);
          }}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center transition-colors shadow-sm active:scale-90 cursor-pointer ${
            isFavorite ? 'text-error' : 'text-outline hover:text-primary-container'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[18px] ${
              isFavorite ? 'fill-icon' : ''
            }`}
          >
            favorite
          </span>
        </button>

        {variant === 'explore' && (
          <div className="absolute bottom-2 left-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary-container/90 text-primary-container text-[11px] font-semibold backdrop-blur-xs">
              {isSold ? 'Terjual' : isReserved ? 'Dipesan' : listing.condition}
            </span>
          </div>
        )}
      </div>

      {variant === 'home' ? (
        <div className="p-3 flex flex-col gap-1.5 flex-1 justify-between">
          <div>
            <span className="inline-block bg-secondary-container text-primary-container text-[11px] font-semibold px-2 py-0.5 rounded-md mb-1">
              {isSold ? 'Terjual' : isReserved ? 'Dipesan' : listing.condition}
            </span>
            <h3 className="text-[14px] leading-[20px] font-semibold text-on-surface line-clamp-1 group-hover:text-primary-container transition-colors">
              {listing.title}
            </h3>
            <p className="text-[13px] leading-[18px] text-outline flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[13px] shrink-0">location_on</span>
              <span className="truncate">{listing.location}</span>
            </p>
          </div>
          <p className="text-[18px] leading-[24px] font-bold tracking-[-0.01em] text-primary-container pt-1 tabular-nums">
            {formatRupiah(listing.price)}
          </p>
        </div>
      ) : (
        <div className="p-3 flex flex-col flex-1 justify-between gap-2">
          <div>
            <h2 className="text-[14px] leading-[20px] font-semibold text-on-surface line-clamp-2 group-hover:text-primary-container transition-colors">
              {listing.title}
            </h2>
            <div className="flex items-center gap-1 mt-1 text-secondary">
              <span className="material-symbols-outlined text-[14px] text-outline shrink-0">
                location_on
              </span>
              <span className="text-[13px] leading-[18px] truncate text-secondary">
                {listing.location}
              </span>
            </div>
          </div>
          <div className="pt-1.5 flex items-baseline justify-between gap-2 border-t border-surface-variant/40">
            <p className="text-[18px] leading-[24px] font-bold tracking-[-0.01em] text-primary-container tabular-nums">
              {formatRupiah(listing.price)}
            </p>
            <span className="text-[11px] font-semibold text-outline truncate">
              {listing.priceNote || 'Nego'}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
