import { Lang } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface FooterProps {
  lang: Lang;
}

export function Footer({ lang }: FooterProps) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="bg-light-surface-container-low/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant py-gutter-xl mt-auto">
      <div className="max-w-7xl mx-auto px-page-margin flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-dark-surface-container-high border border-gold/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-gold" />
          </span>
          <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.footer_stores}
          </p>
        </div>
        <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {t.footer_currency}
        </p>
      </div>
    </footer>
  );
}
