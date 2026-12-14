import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { ListingCategory, ListingCondition } from '../types';
import { SAMPLE_UPLOAD_PRESETS } from '../data/seedCatalog';
import { compressImageFileToDataUrl } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

export interface NewListingPayload {
  title: string;
  category: ListingCategory;
  price: number;
  condition: ListingCondition;
  location: string;
  description: string;
  images: string[];
}

interface SellScreenProps {
  onCancel: () => void;
  onPublish: (payload: NewListingPayload) => Promise<void>;
}

const CONDITIONS: ListingCondition[] = [
  'Seperti Baru',
  'Sangat Baik',
  'Baik',
  'Ada Kekurangan',
];

const CATEGORIES: { value: ListingCategory; label: string }[] = [
  { value: 'Buku Kuliah', label: 'Buku & Diktat Kuliah ITK' },
  { value: 'Alat Akademik', label: 'Alat Akademik & Laboratorium' },
  { value: 'Elektronik', label: 'Kalkulator & Elektronik Belajar' },
  { value: 'Mobilitas', label: 'Helm & Mobilitas Kampus' },
  { value: 'Perlengkapan Kos', label: 'Perlengkapan Kost Mandiri' },
  { value: 'Lainnya', label: 'Lainnya' },
];

export function SellScreen({ onCancel, onPublish }: SellScreenProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ListingCategory | ''>('');
  const [priceText, setPriceText] = useState('');
  const [location, setLocation] = useState('Plaza ITK');
  const [condition, setCondition] = useState<ListingCondition>('Baik');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setErrorMsg(null);
    const remaining = Math.max(0, 5 - images.length);
    const selected = files.slice(0, remaining);

    try {
      const compressed = await Promise.all(
        selected.map((file) => compressImageFileToDataUrl(file))
      );
      setImages((prev) => [...prev, ...compressed].slice(0, 5));
    } catch {
      setErrorMsg('Gagal memproses foto. Pastikan format JPG atau PNG.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddPreset = (url: string) => {
    setErrorMsg(null);
    setImages((prev) => {
      if (prev.includes(url) || prev.length >= 5) return prev;
      return [...prev, url];
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePriceInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 9);
    if (!digits) {
      setPriceText('');
      return;
    }
    const formatted = Number(digits).toLocaleString('id-ID');
    setPriceText(formatted);
  };

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const numericPrice = Number(priceText.replace(/\D/g, ''));
    if (title.trim().length < 3) {
      setErrorMsg('Nama barang minimal 3 karakter.');
      return;
    }
    if (!category) {
      setErrorMsg('Pilih kategori barang terlebih dahulu.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Masukkan harga barang yang valid.');
      return;
    }
    if (location.trim().length < 2) {
      setErrorMsg('Masukkan lokasi COD di area ITK.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Deskripsi barang minimal 10 karakter agar calon pembeli paham.');
      return;
    }

    const finalImages =
      images.length > 0 ? images : [SAMPLE_UPLOAD_PRESETS[0].url];

    setSubmitting(true);
    try {
      await onPublish({
        title: title.trim().slice(0, 120),
        category,
        price: numericPrice,
        condition,
        location: location.trim().slice(0, 80),
        description: description.trim().slice(0, 1500),
        images: finalImages,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mempublikasikan barang.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto min-h-screen flex flex-col bg-background relative">
      {/* Top App Bar */}
      <header className="sticky top-0 md:top-16 z-30 bg-surface/90 backdrop-blur-md transition-colors duration-150 border-b border-surface-variant/40">
        <div className="flex justify-between items-center w-full px-5 h-14">
          <button
            type="button"
            aria-label="Batal"
            onClick={onCancel}
            className="text-on-surface-variant hover:text-primary transition-colors duration-150 active:scale-95 text-[14px] font-medium cursor-pointer"
          >
            Batal
          </button>
          <h1 className="text-[17px] font-bold text-on-surface tracking-tight">Jual Barang</h1>
          <div className="w-10 flex justify-end">
            <button
              type="button"
              aria-label="Bantuan Informasi"
              onClick={() => setShowHelpModal(true)}
              className="text-on-surface-variant hover:text-primary transition-colors duration-150 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">help_outline</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Form Area */}
      <main className="flex-1 px-5 pt-4 pb-40 md:pb-16 space-y-6">
        {/* Photo Upload Bento Card */}
        <section className="space-y-2.5">
          <div className="flex justify-between items-baseline">
            <label className="text-[13px] text-on-surface font-semibold">Foto Barang</label>
            <span className="text-[11px] font-semibold text-outline tabular-nums">
              {images.length}/5 Terunggah
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="col-span-2 aspect-[4/3] bg-surface-container-lowest border-2 border-dashed border-outline-variant hover:border-primary-container rounded-2xl flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all duration-200 group active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-primary-container mb-2 group-hover:bg-primary-container group-hover:text-surface-container-lowest transition-colors duration-150">
                <span className="material-symbols-outlined text-[26px]">photo_camera</span>
              </div>
              <p className="text-[14px] font-semibold text-on-surface leading-snug">
                Tambah Foto Barang
              </p>
              <p className="text-[11px] font-semibold text-outline mt-0.5">
                Maksimal 5 foto, format JPG/PNG
              </p>
            </button>

            {images[0] ? (
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-surface-variant bg-surface-container-low">
                <SafeImage src={images[0]} alt="Preview foto utama" />
                <button
                  type="button"
                  aria-label="Hapus foto"
                  onClick={() => handleRemoveImage(0)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-inverse-surface/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[4/3] bg-surface-container-lowest border border-dashed border-surface-variant rounded-2xl flex flex-col items-center justify-center p-3 text-center opacity-70 hover:opacity-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-outline text-[24px]">add</span>
                <span className="text-[11px] font-semibold text-outline mt-1">Slot Foto</span>
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
              {images.slice(1).map((img, idx) => (
                <div
                  key={idx}
                  className="relative w-20 h-20 rounded-xl overflow-hidden border border-surface-variant shrink-0"
                >
                  <SafeImage src={img} alt={`Foto tambahan ${idx + 2}`} />
                  <button
                    type="button"
                    aria-label="Hapus foto"
                    onClick={() => handleRemoveImage(idx + 1)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-inverse-surface/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[12px]">close</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Quick Campus Sample Photos */}
          <div className="pt-1">
            <p className="text-[11px] font-medium text-secondary mb-1.5">
              Atau gunakan contoh foto barang kampus:
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {SAMPLE_UPLOAD_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleAddPreset(preset.url)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-surface-variant text-[11px] font-semibold text-on-surface-variant hover:border-primary-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px] text-primary-container">
                    add_photo_alternate
                  </span>
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[13px] font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Nama Barang */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-on-surface" htmlFor="item-name">
              Nama Barang <span className="text-error">*</span>
            </label>
            <input
              id="item-name"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="e.g. Buku Kalkulus Purcell Edisi 9"
              className="w-full h-[46px] px-4 rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-all shadow-[0_4px_16px_rgba(36,92,70,0.03)]"
            />
          </div>

          {/* 2. Kategori */}
          <div className="space-y-1.5">
            <label
              className="block text-[13px] font-semibold text-on-surface"
              htmlFor="item-category"
            >
              Kategori <span className="text-error">*</span>
            </label>
            <div className="relative">
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ListingCategory)}
                className="w-full h-[46px] pl-4 pr-10 appearance-none rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-all shadow-[0_4px_16px_rgba(36,92,70,0.03)]"
              >
                <option disabled value="">
                  Pilih Kategori (Buku Kuliah, Alat Akademik...)
                </option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </div>
            </div>
          </div>

          {/* 3. Harga (Rp) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                className="block text-[13px] font-semibold text-on-surface"
                htmlFor="item-price"
              >
                Harga <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-[17px] text-primary-container font-bold pointer-events-none">
                  Rp
                </span>
                <input
                  id="item-price"
                  type="text"
                  inputMode="numeric"
                  value={priceText}
                  onChange={(e) => handlePriceInput(e.target.value)}
                  placeholder="0"
                  className="w-full h-[46px] pl-12 pr-4 rounded-xl bg-surface-container-lowest border border-surface-variant text-[18px] font-bold text-primary-container placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-all shadow-[0_4px_16px_rgba(36,92,70,0.03)] tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                className="block text-[13px] font-semibold text-on-surface"
                htmlFor="item-location"
              >
                Lokasi COD Kampus <span className="text-error">*</span>
              </label>
              <input
                id="item-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={80}
                placeholder="Contoh: Gedung A ITK / Asrama"
                className="w-full h-[46px] px-4 rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-all shadow-[0_4px_16px_rgba(36,92,70,0.03)]"
              />
            </div>
          </div>

          {/* 4. Kondisi Barang (Pill Selector) */}
          <div className="space-y-2">
            <label className="block text-[13px] font-semibold text-on-surface">
              Kondisi Barang <span className="text-error">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CONDITIONS.map((cond) => {
                const isSelected = condition === cond;
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setCondition(cond)}
                    className={`h-10 px-3.5 rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-2 border-primary-container bg-secondary-container/30 text-primary-container shadow-sm'
                        : 'border border-surface-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary-container hover:text-primary-container'
                    }`}
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-[16px] fill-icon">
                        check_circle
                      </span>
                    )}
                    <span>{cond}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Deskripsi */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-on-surface" htmlFor="item-desc">
              Deskripsi <span className="text-error">*</span>
            </label>
            <textarea
              id="item-desc"
              rows={4}
              maxLength={1500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi fisik, fungsi, kelengkapan, dan alasan jual..."
              className="w-full p-3.5 rounded-xl bg-surface-container-lowest border border-surface-variant text-[14px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-all resize-none shadow-[0_4px_16px_rgba(36,92,70,0.03)]"
            />
          </div>

          {/* Soft Sage Informational Callout */}
          <div className="rounded-xl bg-secondary-container/70 p-3.5 border border-surface-variant/40 flex items-start gap-3 text-tertiary">
            <span className="material-symbols-outlined text-primary-container text-[20px] shrink-0 mt-0.5 fill-icon">
              lightbulb
            </span>
            <p className="text-[13px] leading-relaxed text-on-surface-variant">
              <span className="font-semibold text-primary">Tips:</span> Unggah foto asli barang dan jelaskan kekurangan secara jujur untuk transaksi yang aman dan cepat.
            </p>
          </div>

          {/* Desktop Submit Button */}
          <div className="hidden md:block pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-primary-container text-on-primary rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(36,92,70,0.2)] hover:opacity-95 active:scale-[0.98] transition-all duration-150 disabled:opacity-60 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">publish</span>
              <span>{submitting ? 'Mempublikasikan...' : 'Publikasikan Barang'}</span>
            </button>
          </div>
        </form>
      </main>

      {/* Mobile Sticky Action Button above BottomNavBar */}
      <div className="md:hidden fixed bottom-[68px] left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-surface-variant/40 px-5 pt-2.5 pb-2.5">
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleSubmit()}
          className="w-full h-12 bg-primary-container text-on-primary rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(36,92,70,0.2)] active:scale-[0.98] active:opacity-90 transition-all duration-150 disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[20px]">publish</span>
          <span>{submitting ? 'Mempublikasikan...' : 'Publikasikan Barang'}</span>
        </button>
      </div>

      {/* Help Modal */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-5"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full max-w-md bg-surface rounded-2xl p-5 border border-surface-variant space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-on-surface">Panduan Jual Barang di ITK</h3>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <ul className="text-[13px] text-on-surface-variant space-y-2 leading-relaxed">
              <li>1. Gunakan foto jelas dengan pencahayaan terang tanpa filter berlebihan.</li>
              <li>2. Tentukan harga wajar sesuai kondisi barang bekas mahasiswa.</li>
              <li>3. Pilih titik COD aman di sekitar kampus ITK seperti Plaza ITK atau Perpustakaan.</li>
            </ul>
            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full h-10 rounded-xl bg-primary-container text-on-primary text-[13px] font-semibold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
