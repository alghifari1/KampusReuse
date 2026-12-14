import type { AppScreen } from '../types';

interface BottomNavBarProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  unreadChatCount?: number;
}

const NAV_ITEMS: { id: AppScreen; label: string; icon: string }[] = [
  { id: 'beranda', label: 'Beranda', icon: 'home' },
  { id: 'jelajahi', label: 'Jelajahi', icon: 'search' },
  { id: 'jual', label: 'Jual', icon: 'add_circle' },
  { id: 'chat', label: 'Chat', icon: 'chat_bubble' },
  { id: 'profil', label: 'Profil', icon: 'person' },
];

export function BottomNavBar({
  activeScreen,
  onNavigate,
  unreadChatCount = 0,
}: BottomNavBarProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="md:hidden fixed bottom-0 left-0 right-0 w-full z-50 bg-surface/95 backdrop-blur-md border-t border-surface-variant/60 flex justify-around items-center px-2 py-2"
    >
      {NAV_ITEMS.map((item) => {
        const isActive =
          activeScreen === item.id ||
          (activeScreen === 'detail' && item.id === 'jelajahi');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 px-2 transition-colors duration-150 active:scale-95 ${
              isActive
                ? 'text-primary-container font-semibold'
                : 'text-on-surface-variant font-medium hover:text-primary'
            }`}
          >
            <span
              className={`material-symbols-outlined ${
                item.id === 'jual' ? 'text-[24px]' : 'text-[22px]'
              } ${isActive ? 'fill-icon' : ''}`}
            >
              {item.icon}
            </span>
            {item.id === 'chat' && unreadChatCount > 0 && !isActive && (
              <span className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-primary-container ring-2 ring-surface" />
            )}
            <span className="text-[11px] leading-[14px] tracking-[0.02em] mt-0.5 whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

interface DesktopTopBarProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  unreadNotifCount: number;
  onOpenNotifications: () => void;
}

export function DesktopTopBar({
  activeScreen,
  onNavigate,
  unreadNotifCount,
  onOpenNotifications,
}: DesktopTopBarProps) {
  const navLinks: { id: AppScreen; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'jelajahi', label: 'Jelajahi' },
    { id: 'chat', label: 'Chat' },
    { id: 'profil', label: 'Profil' },
  ];

  return (
    <header className="hidden md:block sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-surface-variant/60">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="text-[20px] font-bold tracking-tight text-primary whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
        >
          KampusReuse
        </button>

        <nav className="flex items-center gap-6" aria-label="Navigasi desktop">
          {navLinks.map((link) => {
            const isActive =
              activeScreen === link.id ||
              (activeScreen === 'detail' && link.id === 'jelajahi');
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`text-[14px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-primary-container border-primary-container font-semibold'
                    : 'text-on-surface-variant border-transparent hover:text-primary'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifikasi"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            {unreadNotifCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error ring-2 ring-surface" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('jual')}
            className="h-10 px-4 rounded-xl bg-primary-container text-on-primary text-[13px] font-semibold flex items-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>Jual Barang</span>
          </button>
        </div>
      </div>
    </header>
  );
}
