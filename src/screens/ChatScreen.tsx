import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ChatThread } from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  currentUserId: string;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string) => Promise<void>;
  onOpenListingById: (listingId: string) => void;
}

const QUICK_REPLIES = [
  'Apakah barangnya masih tersedia?',
  'Bisa COD di Plaza ITK siang ini?',
  'Boleh nego tipis kak?',
  'Oke sepakat kak, sampai ketemu!',
];

export function ChatScreen({
  threads,
  activeThreadId,
  currentUserId,
  onSelectThread,
  onSendMessage,
  onOpenListingById,
}: ChatScreenProps) {
  const [draft, setDraft] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showThreadMenu, setShowThreadMenu] = useState(false);
  const [mobileShowList, setMobileShowList] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0] || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.id, activeThread?.messages.length]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    setShowQuickReplies(false);
    await onSendMessage(activeThread.id, text);
  };

  const handleQuickSend = async (text: string) => {
    if (!activeThread) return;
    setShowQuickReplies(false);
    await onSendMessage(activeThread.id, text);
  };

  return (
    <div className="w-full max-w-6xl mx-auto min-h-screen md:min-h-[calc(100vh-4rem)] flex flex-col md:grid md:grid-cols-12 md:gap-6 md:px-6 md:py-6">
      {/* Desktop / Mobile Thread List Pane */}
      <aside
        className={`${
          mobileShowList ? 'flex' : 'hidden'
        } md:flex md:col-span-4 flex-col bg-surface-container-lowest md:rounded-2xl border-b md:border border-surface-variant overflow-hidden pb-20 md:pb-0`}
      >
        <div className="px-5 py-4 border-b border-surface-variant/60 flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-primary">Percakapan</h2>
          <span className="text-[11px] font-semibold text-secondary tabular-nums">
            {threads.length} obrolan
          </span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-surface-container">
          {threads.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-secondary">
              Belum ada percakapan. Klik "Chat Penjual" pada barang untuk mulai negosiasi COD.
            </div>
          ) : (
            threads.map((thread) => {
              const isSelected = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    onSelectThread(thread.id);
                    setMobileShowList(false);
                  }}
                  className={`w-full p-4 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-secondary-container/45'
                      : 'hover:bg-surface-container-low'
                  }`}
                >
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-outline-variant shrink-0">
                    <SafeImage
                      src={thread.sellerAvatar}
                      alt={thread.sellerName}
                      fallbackIcon="person"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-semibold text-on-surface truncate">
                        {thread.sellerName}
                      </p>
                      <span className="text-[10px] font-medium text-outline shrink-0">
                        {thread.messages[thread.messages.length - 1]?.timestampLabel || ''}
                      </span>
                    </div>
                    <p className="text-[12px] font-medium text-primary-container truncate mt-0.5">
                      {thread.listingTitle}
                    </p>
                    <p className="text-[12px] text-secondary truncate mt-0.5">
                      {thread.lastMessage}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Active Conversation Workspace */}
      <section
        className={`${
          mobileShowList ? 'hidden' : 'flex'
        } md:flex md:col-span-8 flex-col bg-surface md:bg-surface-container-lowest md:rounded-2xl md:border md:border-surface-variant min-h-screen md:min-h-[640px] md:max-h-[calc(100vh-7rem)] relative pb-[140px] md:pb-0 overflow-hidden`}
      >
        {!activeThread ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <span className="material-symbols-outlined text-[40px] text-outline">
              chat_bubble_outline
            </span>
            <p className="text-[15px] font-semibold text-on-surface">
              Pilih percakapan untuk mulai chat
            </p>
          </div>
        ) : (
          <>
            {/* Pinned Header */}
            <header className="sticky top-0 z-30 bg-surface/95 md:bg-surface-container-lowest/95 backdrop-blur-md border-b border-surface-variant/50">
              <div className="flex items-center justify-between px-4 py-3 h-16 w-full">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    aria-label="Daftar percakapan"
                    onClick={() => setMobileShowList(true)}
                    className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-on-surface hover:text-primary active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                  </button>

                  <div className="relative flex items-center shrink-0">
                    <div className="w-11 h-11 rounded-full overflow-hidden ring-1 ring-outline-variant bg-surface-container-high">
                      <SafeImage
                        src={activeThread.sellerAvatar}
                        alt={activeThread.sellerName}
                        fallbackIcon="person"
                      />
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 bg-primary-container text-on-primary rounded-full p-0.5 ring-2 ring-surface flex items-center justify-center">
                      <span className="material-symbols-outlined text-[12px] fill-icon">
                        verified
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col min-w-0">
                    <h1 className="text-[17px] font-semibold text-on-surface leading-snug truncate">
                      {activeThread.sellerName}
                    </h1>
                    <p className="text-[11px] font-semibold text-on-surface-variant flex items-center gap-1 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container inline-block shrink-0" />
                      <span className="truncate">
                        {activeThread.sellerDepartment || 'Mahasiswa Terverifikasi • ITK'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Opsi percakapan"
                    onClick={() => setShowThreadMenu((prev) => !prev)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary active:scale-95 transition-transform cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[22px]">more_vert</span>
                  </button>

                  {showThreadMenu && (
                    <div className="absolute right-0 top-11 w-48 bg-surface-container-lowest border border-surface-variant rounded-xl shadow-lg py-1 z-40">
                      <button
                        type="button"
                        onClick={() => {
                          setShowThreadMenu(false);
                          onOpenListingById(activeThread.listingId);
                        }}
                        className="w-full px-4 py-2.5 text-left text-[13px] font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
                      >
                        Lihat Detail Barang
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowThreadMenu(false);
                          setMobileShowList(true);
                        }}
                        className="md:hidden w-full px-4 py-2.5 text-left text-[13px] font-medium text-on-surface hover:bg-surface-container-low"
                      >
                        Semua Percakapan
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Compact Product Summary Card */}
              <section className="px-4 pb-2.5 pt-1">
                <div className="bg-surface-container-lowest rounded-xl p-2.5 ring-1 ring-surface-variant/80 shadow-[0_2px_12px_rgba(36,92,70,0.03)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container-high ring-1 ring-surface-variant">
                      <SafeImage
                        src={activeThread.listingImage}
                        alt={activeThread.listingTitle}
                        fallbackIcon="calculate"
                      />
                    </div>
                    <div className="flex flex-col truncate">
                      <span className="text-[14px] font-semibold text-on-surface truncate">
                        {activeThread.listingTitle}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[18px] font-bold text-primary-container leading-none tabular-nums">
                          {formatRupiah(activeThread.listingPrice)}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary-fixed text-on-primary-fixed-variant tracking-wide">
                          {activeThread.listingStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenListingById(activeThread.listingId)}
                    className="inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg bg-surface-container-low text-primary-container hover:bg-secondary-container text-[13px] font-semibold whitespace-nowrap active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <span>Lihat Barang</span>
                    <span className="material-symbols-outlined text-[14px]">
                      arrow_forward_ios
                    </span>
                  </button>
                </div>
              </section>
            </header>

            {/* Chat Workspace Stream */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col space-y-4">
              {/* Safety Reminder Alert Box */}
              <aside className="w-full bg-[#f2f6f3] border border-primary-fixed-dim/60 rounded-xl p-3 flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-primary-container shrink-0 mt-0.5">
                  lock
                </span>
                <div className="text-on-surface text-[13px] leading-relaxed">
                  <span className="font-semibold text-primary">Keamanan:</span> Pastikan memeriksa kondisi fisik barang sebelum menyelesaikan transaksi atau pembayaran di area kampus.
                </div>
              </aside>

              {/* Timestamp Divider */}
              <div className="flex items-center justify-center my-1">
                <span className="px-3 py-1 bg-surface-container-high/60 rounded-full text-on-surface-variant text-[10px] tracking-wider uppercase font-medium">
                  {activeThread.dateLabel || 'Hari Ini'}
                </span>
              </div>

              {/* Messages */}
              <div className="space-y-3.5 flex flex-col">
                {activeThread.messages.map((msg) => {
                  const isMine =
                    msg.senderId === currentUserId ||
                    msg.senderId === 'guest-sesilia-itk' && activeThread.isSeed;
                  if (isMine) {
                    return (
                      <div
                        key={msg.id}
                        className="flex flex-col items-end max-w-[85%] self-end"
                      >
                        <div className="bg-primary-container text-surface-container-lowest rounded-2xl rounded-tr-xs px-4 py-2.5 shadow-sm text-left">
                          <p className="text-[14px] leading-relaxed">{msg.text}</p>
                        </div>
                        <div className="flex items-center gap-1 mt-1 pr-1 text-on-surface-variant/80 text-[10px] tabular-nums">
                          <span>{msg.timestampLabel}</span>
                          <span className="material-symbols-outlined text-[13px] text-primary fill-icon">
                            done_all
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={msg.id}
                      className="flex flex-col items-start max-w-[85%] self-start"
                    >
                      <div className="bg-surface-container-lowest text-on-surface ring-1 ring-surface-variant/70 rounded-2xl rounded-tl-xs px-4 py-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                        <p className="text-[14px] leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="mt-1 pl-1 text-on-surface-variant/80 text-[10px] tabular-nums">
                        {msg.timestampLabel}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Quick Reply Chips Popup */}
            {showQuickReplies && (
              <div className="px-4 py-2 bg-surface-container-low border-t border-surface-variant/60 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => handleQuickSend(qr)}
                    className="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-[12px] font-medium text-on-surface hover:border-primary-container cursor-pointer"
                  >
                    {qr}
                  </button>
                ))}
              </div>
            )}

            {/* Chat Input Bar */}
            <div className="fixed md:static bottom-[65px] left-0 right-0 z-40 px-3 py-2.5 bg-surface/95 md:bg-surface-container-lowest backdrop-blur-md border-t border-surface-variant/50">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Pesan cepat"
                  onClick={() => setShowQuickReplies((prev) => !prev)}
                  className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                    showQuickReplies
                      ? 'bg-secondary-container text-primary-container'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]">
                    {showQuickReplies ? 'close' : 'add'}
                  </span>
                </button>
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Ketik pesan..."
                    maxLength={1000}
                    className="w-full h-11 bg-surface-container-lowest border border-surface-variant rounded-xl px-4 text-on-surface placeholder:text-outline text-[14px] focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Kirim pesan"
                  disabled={!draft.trim()}
                  className="w-11 h-11 rounded-xl flex-shrink-0 bg-primary-container text-on-primary flex items-center justify-center shadow-sm hover:opacity-95 active:scale-95 transition-transform duration-150 disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px] fill-icon">send</span>
                </button>
              </form>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
