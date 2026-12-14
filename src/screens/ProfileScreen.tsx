import { useEffect, useState, type FormEvent } from 'react';
import type {
  Listing,
  ProfileSubView,
  PurchaseOrder,
  UserProfile,
} from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

interface ProfileScreenProps {
  profile: UserProfile;
  isSignedIn: boolean;
  myListings: Listing[];
  favoriteListings: Listing[];
  orders: PurchaseOrder[];
  favorites: Set<string>;
  subView: ProfileSubView;
  onSubViewChange: (view: ProfileSubView) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  onToggleFavorite: (listingId: string) => void;
  onSelectListing: (listing: Listing) => void;
  onMarkListingSold: (listingId: string) => Promise<void>;
  onDeleteListing: (listingId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: PurchaseOrder['status']) => Promise<void>;
  onGoToSell: () => void;
}

export function ProfileScreen({
  profile,
  isSignedIn,
  myListings,
  favoriteListings,
  orders,
  favorites,
  subView,
  onSubViewChange,
  onSignIn,
  onSignOut,
  onUpdateProfile,
  onToggleFavorite,
  onSelectListing,
  onMarkListingSold,
  onDeleteListing,
  onUpdateOrderStatus,
  onGoToSell,
}: ProfileScreenProps) {
  const [editName, setEditName] = useState(profile.name);
  const [editDept, setEditDept] = useState(profile.department);
  const [editBatch, setEditBatch] = useState(profile.batch || '2024');
  const [editWa, setEditWa] = useState(profile.whatsapp || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setEditName(profile.name);
    setEditDept(profile.department);
    setEditBatch(profile.batch || '2024');
    setEditWa(profile.whatsapp || '');
  }, [profile.uid, profile.name, profile.department, profile.batch, profile.whatsapp]);

  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;
  const displaySellingCount = myListings.length > 0 ? myListings.length : 3;
  const displaySuccessCount = completedOrdersCount > 0 ? completedOrdersCount + 12 : 12;
  const displaySavedCount = favoriteListings.length;

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        name: editName.trim() || profile.name,
        department: editDept.trim() || profile.department,
        batch: editBatch.trim(),
        whatsapp: editWa.trim(),
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSavingProfile(false);
    }
  };

  if (subView !== 'main') {
    const titles: Record<Exclude<ProfileSubView, 'main'>, string> = {
      'barang-saya': 'Barang Saya',
      riwayat: 'Riwayat Transaksi',
      favorit: 'Favorit & Wishlist',
      keamanan: 'Bantuan & Keamanan Kampus',
      pengaturan: 'Pengaturan Akun',
    };

    return (
      <div className="w-full max-w-4xl mx-auto min-h-screen flex flex-col bg-background pb-24 md:pb-12">
        <header className="sticky top-0 md:top-16 z-30 bg-surface/90 backdrop-blur-md border-b border-surface-variant/40">
          <div className="flex items-center gap-3 px-5 h-14">
            <button
              type="button"
              aria-label="Kembali ke profil"
              onClick={() => onSubViewChange('main')}
              className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>
            <h1 className="text-[17px] font-bold text-primary tracking-tight">
              {titles[subView]}
            </h1>
          </div>
        </header>

        <main className="flex-1 px-5 pt-4 space-y-4">
          {subView === 'barang-saya' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[13px] text-secondary">
                  Kelola barang yang kamu tawarkan di KampusReuse.
                </p>
                <button
                  type="button"
                  onClick={onGoToSell}
                  className="h-9 px-3.5 rounded-xl bg-primary-container text-on-primary text-[12px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  <span>Tambah</span>
                </button>
              </div>
              {myListings.length === 0 ? (
                <div className="p-8 rounded-2xl bg-surface-container-lowest border border-surface-variant text-center space-y-3">
                  <span className="material-symbols-outlined text-[36px] text-outline">
                    inventory_2
                  </span>
                  <p className="text-[14px] font-semibold text-on-surface">
                    Belum ada barang yang kamu iklankan
                  </p>
                  <button
                    type="button"
                    onClick={onGoToSell}
                    className="h-10 px-5 rounded-xl bg-primary-container text-on-primary text-[13px] font-semibold cursor-pointer"
                  >
                    Jual Barang Sekarang
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myListings.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-surface-container-lowest border border-surface-variant flex items-center gap-3.5"
                    >
                      <div
                        onClick={() => onSelectListing(item)}
                        className="w-16 h-16 rounded-xl overflow-hidden bg-surface-container-low shrink-0 cursor-pointer"
                      >
                        <SafeImage src={item.images[0]} alt={item.title} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-on-surface truncate">
                          {item.title}
                        </p>
                        <p className="text-[15px] font-bold text-primary-container tabular-nums">
                          {formatRupiah(item.price)}
                        </p>
                        <span className="inline-block mt-1 text-[11px] font-semibold text-secondary">
                          Status:{' '}
                          {item.status === 'sold'
                            ? 'Terjual'
                            : item.status === 'reserved'
                              ? 'Dipesan'
                              : 'Tersedia'}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        {item.status !== 'sold' && (
                          <button
                            type="button"
                            onClick={() => onMarkListingSold(item.id)}
                            className="px-3 py-1.5 rounded-lg bg-secondary-container text-primary text-[11px] font-semibold cursor-pointer"
                          >
                            Tandai Terjual
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteListing(item.id)}
                          className="px-3 py-1.5 rounded-lg border border-surface-variant text-error text-[11px] font-semibold cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {subView === 'riwayat' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="p-8 rounded-2xl bg-surface-container-lowest border border-surface-variant text-center space-y-2">
                  <span className="material-symbols-outlined text-[36px] text-outline">
                    receipt_long
                  </span>
                  <p className="text-[14px] font-semibold text-on-surface">
                    Belum ada riwayat pengajuan pembelian
                  </p>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-variant space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-container-low shrink-0">
                          <SafeImage src={order.listingImage} alt={order.listingTitle} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-on-surface truncate">
                            {order.listingTitle}
                          </p>
                          <p className="text-[14px] font-bold text-primary-container tabular-nums">
                            {formatRupiah(order.listingPrice)}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-secondary-container text-primary text-[11px] font-semibold shrink-0">
                        {order.status === 'completed'
                          ? 'Selesai'
                          : order.status === 'accepted'
                            ? 'COD Dijadwalkan'
                            : order.status === 'cancelled'
                              ? 'Dibatalkan'
                              : 'Menunggu'}
                      </span>
                    </div>
                    <div className="text-[12px] text-secondary space-y-0.5">
                      <p>Penjual: {order.sellerName}</p>
                      <p>
                        COD: {order.meetupLocation} • {order.meetupTime}
                      </p>
                    </div>
                    {(order.status === 'pending' || order.status === 'accepted') && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                          className="flex-1 h-9 rounded-xl bg-primary-container text-on-primary text-[12px] font-semibold cursor-pointer"
                        >
                          Selesaikan Transaksi
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                          className="h-9 px-3.5 rounded-xl border border-surface-variant text-error text-[12px] font-semibold cursor-pointer"
                        >
                          Batalkan
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {subView === 'favorit' && (
            <div>
              {favoriteListings.length === 0 ? (
                <div className="p-8 rounded-2xl bg-surface-container-lowest border border-surface-variant text-center space-y-2">
                  <span className="material-symbols-outlined text-[36px] text-outline">
                    bookmark_border
                  </span>
                  <p className="text-[14px] font-semibold text-on-surface">
                    Belum ada barang disimpan
                  </p>
                  <p className="text-[13px] text-secondary">
                    Ketuk ikon hati pada barang untuk menyimpannya di sini.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                  {favoriteListings.map((listing) => (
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
              )}
            </div>
          )}

          {subView === 'keamanan' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-variant space-y-3">
                <div className="flex items-center gap-2.5 text-primary">
                  <span className="material-symbols-outlined text-[24px] fill-icon">
                    verified_user
                  </span>
                  <h2 className="text-[16px] font-bold">Panduan COD Aman di ITK Balikpapan</h2>
                </div>
                <ul className="text-[13px] text-on-surface-variant space-y-2.5 leading-relaxed">
                  <li>
                    <strong className="text-on-surface">1. Pilih Titik Temu Ramai:</strong> Selalu lakukan COD di Plaza ITK, Perpustakaan, Gedung Rektorat, atau Kantin kampus pada jam operasional.
                  </li>
                  <li>
                    <strong className="text-on-surface">2. Cek Fisik Sebelum Bayar:</strong> Pastikan tombol kalkulator, halaman buku, atau fungsi lampu meja diperiksa langsung di tempat.
                  </li>
                  <li>
                    <strong className="text-on-surface">3. Hindari Transfer Sebelum Bertemu:</strong> Karena sesama mahasiswa ITK, transaksi tunai/QRIS di tempat jauh lebih aman.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {subView === 'pengaturan' && (
            <form
              onSubmit={handleSaveSettings}
              className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-variant space-y-4"
            >
              {savedToast && (
                <div className="p-3 rounded-xl bg-secondary-container text-primary text-[13px] font-semibold">
                  Profil berhasil diperbarui.
                </div>
              )}
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-on-surface">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-variant text-[14px]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-on-surface">
                  Program Studi &amp; Kampus
                </label>
                <input
                  type="text"
                  required
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-variant text-[14px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-on-surface">
                    Angkatan
                  </label>
                  <input
                    type="text"
                    value={editBatch}
                    onChange={(e) => setEditBatch(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-variant text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-on-surface">
                    No. WhatsApp
                  </label>
                  <input
                    type="text"
                    value={editWa}
                    onChange={(e) => setEditWa(e.target.value)}
                    placeholder="0812..."
                    className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-variant text-[14px]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full h-11 rounded-xl bg-primary-container text-on-primary text-[14px] font-semibold cursor-pointer"
              >
                {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </form>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto min-h-screen flex flex-col bg-background pb-24 md:pb-12">
      {/* Mobile TopAppBar */}
      <header className="md:hidden bg-surface/90 backdrop-blur-md text-primary top-0 sticky z-30">
        <div className="flex justify-between items-center w-full px-5 h-14">
          <h1 className="text-[17px] font-bold text-primary tracking-tight">Profil Saya</h1>
          <button
            type="button"
            aria-label="Pengaturan"
            onClick={() => onSubViewChange('pengaturan')}
            className="w-9 h-9 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors duration-150 active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]">settings</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 px-5 md:px-6 pt-3 md:pt-8 space-y-5">
        {/* User Header Card */}
        <section className="bg-surface-container-lowest rounded-2xl p-4 md:p-5 border border-surface-variant shadow-[0_4px_16px_rgba(36,92,70,0.04)] relative overflow-hidden">
          <div className="flex items-start justify-between gap-3.5 flex-wrap">
            <div className="flex items-start gap-3.5 min-w-0 flex-1">
              <div className="relative flex-shrink-0">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-surface-container">
                  <SafeImage
                    src={profile.photoUrl}
                    alt={`Foto Profil ${profile.name}`}
                    fallbackIcon="person"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-primary-container text-white rounded-full p-1 border-2 border-surface-container-lowest flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-[12px] fill-icon">
                    verified
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <h2 className="text-[17px] font-semibold text-on-surface truncate">
                  {profile.name}
                </h2>
                <div className="mt-1 inline-flex items-center gap-1 bg-secondary-container px-2 py-0.5 rounded-md text-primary">
                  <span className="material-symbols-outlined text-[13px] fill-icon">
                    check_circle
                  </span>
                  <span className="text-[11px] font-semibold">Mahasiswa Terverifikasi</span>
                </div>
                <p className="text-[13px] text-on-surface-variant mt-1.5 truncate">
                  {profile.department}
                </p>
                <div className="flex items-center gap-1.5 mt-1 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[15px] text-outline">
                    mail
                  </span>
                  <span className="text-[13px] text-secondary truncate">{profile.email}</span>
                </div>
              </div>
            </div>

            {!isSignedIn && (
              <button
                type="button"
                onClick={onSignIn}
                className="h-9 px-3.5 rounded-xl bg-primary-container text-on-primary text-[12px] font-semibold flex items-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">login</span>
                <span>Masuk Google</span>
              </button>
            )}
          </div>
        </section>

        {/* Compact Activity Summary (3 Stats Grid) */}
        <section className="grid grid-cols-3 gap-2.5 md:gap-4">
          <button
            type="button"
            onClick={() => onSubViewChange('barang-saya')}
            className="bg-surface-container-lowest border border-surface-variant rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-[0_4px_16px_rgba(36,92,70,0.02)] transition-transform active:scale-[0.98] hover:border-primary-container/50 cursor-pointer"
          >
            <span className="text-[32px] font-bold text-primary leading-none tabular-nums">
              {displaySellingCount}
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant mt-1.5">
              Barang Dijual
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSubViewChange('riwayat')}
            className="bg-surface-container-lowest border border-surface-variant rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-[0_4px_16px_rgba(36,92,70,0.02)] transition-transform active:scale-[0.98] hover:border-primary-container/50 cursor-pointer"
          >
            <span className="text-[32px] font-bold text-primary leading-none tabular-nums">
              {displaySuccessCount}
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant mt-1.5">
              Transaksi Sukses
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSubViewChange('favorit')}
            className="bg-surface-container-lowest border border-surface-variant rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-[0_4px_16px_rgba(36,92,70,0.02)] transition-transform active:scale-[0.98] hover:border-primary-container/50 cursor-pointer"
          >
            <span className="text-[32px] font-bold text-primary leading-none tabular-nums">
              {displaySavedCount}
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant mt-1.5">
              Barang Disimpan
            </span>
          </button>
        </section>

        {/* Menu Navigation Bento Card */}
        <section className="bg-surface-container-lowest border border-surface-variant rounded-2xl shadow-[0_4px_16px_rgba(36,92,70,0.04)] overflow-hidden divide-y divide-surface-container">
          {[
            {
              view: 'barang-saya' as const,
              icon: 'inventory_2',
              title: 'Barang Saya',
              subtitle: 'Kelola barang yang sedang kamu iklankan',
            },
            {
              view: 'riwayat' as const,
              icon: 'receipt_long',
              title: 'Riwayat Transaksi',
              subtitle: 'Daftar pembelian & penjualan selesai',
            },
            {
              view: 'favorit' as const,
              icon: 'bookmark',
              title: 'Favorit & Wishlist',
              subtitle: 'Barang yang kamu simpan',
            },
            {
              view: 'keamanan' as const,
              icon: 'shield',
              title: 'Bantuan & Keamanan Kampus',
              subtitle: 'Panduan COD aman di ITK',
            },
            {
              view: 'pengaturan' as const,
              icon: 'manage_accounts',
              title: 'Pengaturan Akun',
              subtitle: 'Keamanan, nomor WhatsApp & notifikasi',
            },
          ].map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => onSubViewChange(item.view)}
              className="w-full flex items-center justify-between p-3.5 hover:bg-surface-container-low transition-colors duration-150 group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-secondary-container text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </div>
                <div className="truncate">
                  <p className="text-[14px] font-semibold text-on-surface truncate">
                    {item.title}
                  </p>
                  <p className="text-[13px] text-secondary truncate">{item.subtitle}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px] text-outline group-hover:translate-x-0.5 transition-transform flex-shrink-0 ml-2">
                chevron_right
              </span>
            </button>
          ))}
        </section>

        {/* Sustainability Impact Card */}
        <section className="bg-secondary-container/70 border border-outline-variant/40 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
            <span className="material-symbols-outlined text-[18px] fill-icon">eco</span>
          </div>
          <div className="space-y-1">
            <span className="text-[11px] text-primary uppercase font-bold tracking-wider">
              Dampak Keberlanjutan ITK
            </span>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Terima kasih telah membantu memperpanjang masa pakai barang dan mengurangi limbah di kampus ITK.
            </p>
          </div>
        </section>

        {/* Sign Out / Footer */}
        <div className="pt-2 text-center">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="text-[13px] text-secondary hover:text-error transition-colors duration-150 inline-flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Keluar Akun</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="text-[13px] text-primary-container hover:underline transition-colors duration-150 inline-flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">login</span>
              <span>Masuk dengan Akun Google ITK</span>
            </button>
          )}
          <p className="text-[11px] font-semibold text-outline mt-2">
            KampusReuse ITK • Balikpapan
          </p>
        </div>
      </main>
    </div>
  );
}
