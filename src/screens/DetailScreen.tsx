import { useState, type FormEvent } from 'react';
import type { Listing } from '../types';
import { formatRelativeTime, formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface DetailScreenProps {
  listing: Listing;
  isFavorite: boolean;
  onToggleFavorite: (listingId: string) => void;
  onBack: () => void;
  onStartChat: (listing: Listing) => void;
  onSubmitPurchaseOrder: (
    listing: Listing,
    meetupLocation: string,
    meetupTime: string,
    note: string
  ) => Promise<void>;
}

const COD_PRESET_LOCATIONS = [
  'Gedung Rektorat ITK',
  'Plaza ITK',
  'Perpustakaan ITK',
  'Selasar Gedung F ITK',
  'Kantin Kampus ITK',
];

export function DetailScreen({
  listing,
  isFavorite,
  onToggleFavorite,
  onBack,
  onStartChat,
  onSubmitPurchaseOrder,
}: DetailScreenProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [meetupLocation, setMeetupLocation] = useState('Selasar Gedung F ITK');
  const [meetupTime, setMeetupTime] = useState('Hari ini, 12:30 WITA');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const images = listing.images.length > 0 ? listing.images : [''];
  const currentImage = images[activeImageIdx] || images[0];

  const handleOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!meetupLocation.trim() || !meetupTime.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitPurchaseOrder(listing, meetupLocation.trim(), meetupTime.trim(), note.trim());
      setOrderSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto min-h-screen flex flex-col pb-28 md:pb-12">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 md:top-16 z-30 bg-surface/90 backdrop-blur-md border-b border-surface-variant/40">
        <div className="flex justify-between items-center w-full px-5 h-14">
          <button
            type="button"
            aria-label="Kembali"
            onClick={onBack}
            className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface hover:text-primary hover:bg-surface-container-low transition-colors duration-150 active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[24px]">arrow_back</span>
          </button>
          <h1 className="text-[17px] font-bold text-primary tracking-tight">Detail Barang</h1>
          <button
            type="button"
            aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            onClick={() => onToggleFavorite(listing.id)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-150 active:scale-95 cursor-pointer ${
              isFavorite ? 'text-error' : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                isFavorite ? 'fill-icon' : ''
              }`}
            >
              {isFavorite ? 'favorite' : 'favorite_border'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Layout: 1-col mobile, 2-col desktop */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 md:gap-8 md:px-6 md:pt-6">
        {/* Gallery Showcase */}
        <section className="relative w-full px-5 md:px-0 pt-2 pb-4 md:col-span-6">
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-surface-container-lowest border border-surface-variant/50 flex items-center justify-center shadow-[0_4px_16px_rgba(36,92,70,0.04)]">
            <SafeImage
              src={currentImage}
              alt={listing.title}
              fallbackLabel={listing.title}
              className="w-full h-full object-cover"
            />

            <div className="absolute top-3.5 left-3.5 bg-surface-container-lowest/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 border border-surface-variant/60">
              <span className="material-symbols-outlined text-[14px] text-primary fill-icon">
                verified
              </span>
              <span className="text-[11px] font-semibold text-primary">Inspeksi Kampus</span>
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Foto sebelumnya"
                  onClick={() =>
                    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center text-on-surface shadow-sm hover:bg-surface-container-lowest active:scale-95 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>
                <button
                  type="button"
                  aria-label="Foto berikutnya"
                  onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center text-on-surface shadow-sm hover:bg-surface-container-lowest active:scale-95 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
              </>
            )}

            <div className="absolute bottom-3.5 right-3.5 bg-inverse-surface/75 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
              <span className="text-[11px] font-semibold text-inverse-on-surface tracking-wider tabular-nums">
                {activeImageIdx + 1} / {images.length}
              </span>
            </div>

            <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center space-x-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Pilih foto ${idx + 1}`}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? 'w-5 bg-primary-container'
                      : 'w-1.5 bg-surface-variant'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Details Column */}
        <div className="md:col-span-6 flex flex-col">
          {/* Price & Identity */}
          <section className="px-5 md:px-0 pb-5">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-primary tabular-nums">
                {formatRupiah(listing.price)}
              </span>
              <div className="inline-flex items-center px-3 py-1 rounded-md bg-secondary-container text-primary text-[13px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5" />
                {listing.status === 'sold'
                  ? 'Terjual'
                  : listing.status === 'reserved'
                    ? 'Dipesan'
                    : listing.condition}
              </div>
            </div>

            <h2 className="text-[20px] leading-[28px] font-bold text-on-surface tracking-[-0.01em] mb-2">
              {listing.title}
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-[13px] text-on-surface-variant">
              <span className="flex items-center gap-1 bg-surface-container-low px-2.5 py-1 rounded-lg">
                <span className="material-symbols-outlined text-[15px] text-secondary">
                  schedule
                </span>
                {listing.uploadedLabel || `Diunggah ${formatRelativeTime(listing.createdAtMs)}`}
              </span>
              <span className="flex items-center gap-1 bg-surface-container-low px-2.5 py-1 rounded-lg tabular-nums">
                <span className="material-symbols-outlined text-[15px] text-secondary">
                  visibility
                </span>
                {listing.viewsCount} dilihat
              </span>
            </div>
          </section>

          <div className="h-px bg-surface-variant/70 mx-5 md:mx-0 my-1" />

          {/* Verified Student Seller Card */}
          <section className="px-5 md:px-0 py-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-secondary mb-3">
              Informasi Penjual
            </h3>
            <div className="p-3.5 rounded-2xl bg-surface-container-lowest border border-surface-variant/60 shadow-[0_4px_16px_rgba(36,92,70,0.03)] flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-surface-variant/80">
                    <SafeImage
                      src={listing.sellerAvatar}
                      alt={listing.sellerName}
                      fallbackIcon="person"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary-container text-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-[10px] fill-icon">check</span>
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[14px] font-bold text-on-surface truncate">
                    {listing.sellerName}
                  </span>
                  <div className="inline-flex items-center gap-1 text-[11px] text-primary font-semibold tracking-wide">
                    <span className="material-symbols-outlined text-[13px] fill-icon">
                      verified_user
                    </span>
                    Mahasiswa Terverifikasi
                  </div>
                  <span className="text-[13px] text-secondary truncate">
                    {listing.sellerDepartment}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end pl-2 shrink-0">
                <div className="flex items-center gap-0.5 text-primary text-[11px] font-semibold tabular-nums">
                  <span className="material-symbols-outlined text-[14px] fill-icon">star</span>
                  <span className="font-bold">{(listing.sellerRating ?? 4.9).toFixed(1)}</span>
                </div>
                <span className="text-[11px] text-outline tabular-nums">
                  {listing.sellerTransactions ?? 5} transaksi
                </span>
              </div>
            </div>
          </section>

          {/* Campus Location Info Card */}
          <section className="px-5 md:px-0 py-2">
            <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-variant/50 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[20px] fill-icon">
                  location_on
                </span>
              </div>
              <div className="flex flex-col flex-1">
                <span className="text-[13px] text-on-surface font-semibold">
                  Lokasi Transaksi / COD
                </span>
                <p className="text-[13px] text-on-surface-variant mt-0.5 leading-relaxed">
                  Area {listing.location} (Bisa COD di Gedung Rektorat atau Kantin)
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center text-[11px] text-primary font-medium bg-surface-container-lowest px-2 py-0.5 rounded-md border border-surface-variant/60">
                    Aman &amp; Tanpa Ongkir
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Description Section */}
          <section className="px-5 md:px-0 pt-4 pb-6">
            <h3 className="text-[17px] font-bold text-on-surface mb-2.5">Deskripsi Produk</h3>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              {listing.description}
            </p>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <div className="p-3 rounded-xl bg-surface-container-lowest border border-surface-variant/60 flex flex-col">
                <span className="text-[11px] font-semibold text-secondary">Kelengkapan</span>
                <span className="text-[13px] font-semibold text-on-surface mt-0.5">
                  {listing.completeness || 'Sesuai foto'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-lowest border border-surface-variant/60 flex flex-col">
                <span className="text-[11px] font-semibold text-secondary">Garansi Kampus</span>
                <span className="text-[13px] font-semibold text-primary mt-0.5">
                  {listing.warrantyNote || 'Cek Fisik saat COD'}
                </span>
              </div>
            </div>
          </section>

          {/* Desktop Action Bar */}
          <div className="hidden md:flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onStartChat(listing)}
              className="flex-1 h-12 px-4 rounded-xl border border-primary-container text-primary-container text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-secondary-container/40 active:scale-[0.98] transition-all duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
              <span>Chat Penjual</span>
            </button>
            <button
              type="button"
              disabled={listing.status === 'sold'}
              onClick={() => {
                setOrderSuccess(false);
                setShowBuyModal(true);
              }}
              className="flex-1 h-12 px-4 rounded-xl bg-primary-container text-on-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 disabled:opacity-50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px]">shopping_bag</span>
              <span>{listing.status === 'sold' ? 'Sudah Terjual' : 'Ajukan Pembelian'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sticky Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 w-full z-50 bg-surface/95 backdrop-blur-md px-5 py-3.5 border-t border-surface-variant/70 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onStartChat(listing)}
            className="flex-1 h-12 px-4 rounded-xl border border-primary-container text-primary-container text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-secondary-container/40 active:scale-[0.98] transition-all duration-150"
          >
            <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
            <span>Chat Penjual</span>
          </button>
          <button
            type="button"
            disabled={listing.status === 'sold'}
            onClick={() => {
              setOrderSuccess(false);
              setShowBuyModal(true);
            }}
            className="flex-1 h-12 px-4 rounded-xl bg-primary-container text-on-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[19px]">shopping_bag</span>
            <span>{listing.status === 'sold' ? 'Terjual' : 'Ajukan Pembelian'}</span>
          </button>
        </div>
      </div>

      {/* Purchase Proposal Modal / Bottom Sheet */}
      {showBuyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end md:items-center justify-center"
          onClick={() => setShowBuyModal(false)}
        >
          <div
            className="w-full max-w-md bg-surface rounded-t-3xl md:rounded-2xl p-5 space-y-4 border border-surface-variant shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:hidden w-10 h-1.5 bg-outline-variant rounded-full mx-auto" />
            {orderSuccess ? (
              <div className="py-4 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-secondary-container text-primary-container mx-auto flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px] fill-icon">
                    check_circle
                  </span>
                </div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Pengajuan COD Terkirim
                </h3>
                <p className="text-[13px] text-secondary leading-relaxed">
                  Penjual {listing.sellerName} telah menerima usulan temu COD di{' '}
                  <span className="font-semibold text-on-surface">{meetupLocation}</span> ({meetupTime}).
                </p>
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowBuyModal(false)}
                    className="flex-1 h-11 rounded-xl border border-outline-variant text-on-surface text-[13px] font-semibold cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBuyModal(false);
                      onStartChat(listing);
                    }}
                    className="flex-1 h-11 rounded-xl bg-primary-container text-on-primary text-[13px] font-semibold cursor-pointer"
                  >
                    Buka Chat
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[17px] font-bold text-on-surface">
                    Ajukan Pembelian (COD ITK)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowBuyModal(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-surface-container-low border border-surface-variant flex items-center justify-between gap-3">
                  <span className="text-[13px] font-semibold text-on-surface truncate">
                    {listing.title}
                  </span>
                  <span className="text-[15px] font-bold text-primary-container shrink-0 tabular-nums">
                    {formatRupiah(listing.price)}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-on-surface">
                    Titik Temu di Kampus ITK
                  </label>
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {COD_PRESET_LOCATIONS.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setMeetupLocation(loc)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                          meetupLocation === loc
                            ? 'bg-primary-container text-on-primary border-primary-container'
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={meetupLocation}
                    onChange={(e) => setMeetupLocation(e.target.value)}
                    placeholder="Contoh: Selasar Gedung F ITK"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-on-surface">
                    Usulan Waktu COD
                  </label>
                  <input
                    type="text"
                    required
                    value={meetupTime}
                    onChange={(e) => setMeetupTime(e.target.value)}
                    placeholder="Contoh: Hari ini, 12:30 WITA"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-on-surface">
                    Catatan untuk Penjual (Opsional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Bawa kabel atau kelengkapan aslinya ya"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface focus:outline-none focus:border-primary-container"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-primary-container text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[19px]">check_circle</span>
                  <span>{submitting ? 'Mengirim...' : 'Kirim Ajuan COD'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
