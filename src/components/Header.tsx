import { useEffect, useRef, useState } from 'react';
import { Lang, PageRoute, ThemeMode } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  currentPage: PageRoute;
  activeAnchor?: 'iphone' | 'mac' | 'watch';
  cartCount: number;
  onNavigate: (
    page: PageRoute,
    opts?: {
      anchor?: 'iphone' | 'mac' | 'watch';
      productId?: 'iphone-16-pro' | 'macbook-pro-14' | 'apple-watch-ultra-2';
    }
  ) => void;
}

export function Header({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  reducedMotion,
  onToggleMotion,
  currentPage,
  activeAnchor = 'iphone',
  cartCount,
  onNavigate,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];
  const [settingsOpen, setSettingsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [settingsOpen]);

  return (
    <header className="sticky top-0 z-40 liquid-glass border-b border-light-outline-variant/60 dark:border-dark-outline-variant/70">
      <div className="max-w-7xl mx-auto px-page-margin h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 min-h-[44px] text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm px-1 whitespace-nowrap shrink-0"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-light-primary dark:text-dark-primary shrink-0"
          >
            <rect
              x="5"
              y="5"
              width="14"
              height="14"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <rect
              x="5"
              y="5"
              width="14"
              height="14"
              rx="1.5"
              transform="rotate(45 12 12)"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
            {t.brand}
          </span>
        </button>

        {/* Zone 2: Clean Typography Navigation Links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8"
        >
          <button
            type="button"
            onClick={() => onNavigate('home', { anchor: 'iphone' })}
            className={`min-h-[44px] inline-flex items-center px-1 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentPage === 'home' && activeAnchor === 'iphone'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {t.nav_iphone}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', { anchor: 'mac' })}
            className={`min-h-[44px] inline-flex items-center px-1 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentPage === 'home' && activeAnchor === 'mac'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {t.nav_mac}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', { anchor: 'watch' })}
            className={`min-h-[44px] inline-flex items-center px-1 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentPage === 'home' && activeAnchor === 'watch'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {t.nav_watch}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('product', { productId: 'iphone-16-pro' })}
            className={`min-h-[44px] inline-flex items-center px-1 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentPage === 'product'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {t.nav_atelier}
          </button>
        </nav>

        {/* Zone 3: Language, Display Settings & Primary Bag Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            id="lang-toggle"
            type="button"
            onClick={onToggleLang}
            className="min-h-[44px] px-3.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            aria-label="Basculer entre Français et Arabe"
          >
            {lang === 'fr' ? 'FR / العربية' : 'العربية / FR'}
          </button>

          <div ref={popoverRef} className="relative">
            <button
              id="motion-toggle"
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-expanded={settingsOpen}
              aria-haspopup="dialog"
              aria-label={t.settings_title}
              className={`inline-flex items-center justify-center w-[44px] h-[44px] rounded-full transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary shrink-0 ${
                reducedMotion || theme === 'dark'
                  ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                tune
              </span>
            </button>

            {settingsOpen && (
              <div
                role="dialog"
                aria-label={t.settings_title}
                className="absolute end-0 mt-2 w-72 rounded-lg bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 backdrop-blur-xl border border-light-outline-variant/80 dark:border-dark-outline-variant shadow-lg p-gutter-md flex flex-col gap-gutter-sm z-50"
              >
                <p className="font-title text-label-lg text-light-on-surface dark:text-dark-on-surface pb-1 border-b border-light-outline-variant/50 dark:border-dark-outline-variant">
                  {t.settings_title}
                </p>

                <button
                  type="button"
                  role="switch"
                  aria-checked={theme === 'dark'}
                  onClick={onToggleTheme}
                  className="min-h-[44px] w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-DEFAULT hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-start"
                >
                  <span className="flex items-center gap-2 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {theme === 'dark' ? 'dark_mode' : 'light_mode'}
                    </span>
                    <span>{t.dark_mode_label}</span>
                  </span>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                      theme === 'dark'
                        ? 'bg-dark-primary justify-end'
                        : 'bg-light-outline-variant justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reducedMotion}
                  onClick={onToggleMotion}
                  className="min-h-[44px] w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-DEFAULT hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-start"
                >
                  <span className="flex items-center gap-2 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      motion_photos_off
                    </span>
                    <span>{t.reduce_motion_label}</span>
                  </span>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                      reducedMotion
                        ? 'bg-light-primary dark:bg-dark-primary justify-end'
                        : 'bg-light-outline-variant dark:bg-dark-surface-container-high justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('bag')}
            aria-label={`Panier (${cartCount})`}
            className={`relative inline-flex items-center justify-center w-[44px] h-[44px] rounded-full transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary shrink-0 ${
              currentPage === 'bag'
                ? 'bg-light-primary-container text-light-on-primary dark:bg-dark-primary-container dark:text-dark-on-primary ring-2 ring-dark-primary/40'
                : 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container'
            }`}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              shopping_bag
            </span>
            {cartCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -end-1 inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-light-tertiary text-light-on-tertiary dark:bg-white dark:text-dark-on-primary tabular-nums"
              >
                <span className="font-label text-label-sm">{cartCount}</span>
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row keeping < 15% viewport height */}
      <div className="md:hidden border-t border-light-outline-variant/50 dark:border-dark-outline-variant px-page-margin py-1 flex items-center justify-between gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => onNavigate('home', { anchor: 'iphone' })}
          className="px-3 min-h-[40px] text-label-sm font-label whitespace-nowrap shrink-0 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {t.nav_iphone}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('home', { anchor: 'mac' })}
          className="px-3 min-h-[40px] text-label-sm font-label whitespace-nowrap shrink-0 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {t.nav_mac}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('home', { anchor: 'watch' })}
          className="px-3 min-h-[40px] text-label-sm font-label whitespace-nowrap shrink-0 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {t.nav_watch}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('product', { productId: 'iphone-16-pro' })}
          className={`px-3 min-h-[40px] text-label-sm font-label whitespace-nowrap shrink-0 rounded-sm ${
            currentPage === 'product'
              ? 'text-light-primary dark:text-dark-primary font-semibold'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {t.nav_atelier}
        </button>
      </div>
    </header>
  );
}
