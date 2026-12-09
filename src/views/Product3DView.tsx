import { Suspense, useEffect, useState } from 'react';
import { CATALOG_PRODUCTS, formatMad } from '../data/storeData';
import { TRANSLATIONS } from '../data/translations';
import {
  CartItem,
  Lang,
  LightingPreset,
  ProductCatalogItem,
  ThemeMode,
  ViewerMode,
} from '../types';
import { ProductViewer } from '../components/3d/ProductViewer';
import {
  RevealSection,
  SkeletonShimmerBox,
  SpringButton,
} from '../components/ui/MotionWrapper';
import {
  AmbientLightBackdrop,
  ZelligeStarGraphic,
} from '../components/ui/MoroccanMotifs';

interface Product3DViewProps {
  lang: Lang;
  theme: ThemeMode;
  reducedMotion: boolean;
  viewerMode: ViewerMode;
  onChangeViewerMode: (mode: ViewerMode) => void;
  lightingPreset: LightingPreset;
  onChangeLightingPreset: (preset: LightingPreset) => void;
  productId: ProductCatalogItem['id'];
  initialFinishId?: string;
  onSelectProduct: (productId: ProductCatalogItem['id']) => void;
  onBack: () => void;
  onAddToBag: (item: Omit<CartItem, 'id' | 'quantity'>) => void;
  onOpenBag: () => void;
}

export function Product3DView({
  lang,
  theme,
  reducedMotion,
  viewerMode,
  onChangeViewerMode,
  lightingPreset,
  onChangeLightingPreset,
  productId,
  initialFinishId,
  onSelectProduct,
  onBack,
  onAddToBag,
  onOpenBag,
}: Product3DViewProps) {
  const t = TRANSLATIONS[lang];
  const product =
    CATALOG_PRODUCTS.find((p) => p.id === productId) ?? CATALOG_PRODUCTS[0];

  const [selectedFinishId, setSelectedFinishId] = useState(
    initialFinishId && product.finishes.some((f) => f.id === initialFinishId)
      ? initialFinishId
      : product.finishes[0].id
  );
  const [selectedStorageId, setSelectedStorageId] = useState(
    product.id === 'macbook-pro-14'
      ? product.storageOptions[1].id
      : product.storageOptions[0].id
  );
  const [angleY, setAngleY] = useState(-18);
  const [scale, setScale] = useState(1);
  const [exploded, setExploded] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedFinishId(
      initialFinishId && product.finishes.some((f) => f.id === initialFinishId)
        ? initialFinishId
        : product.finishes[0].id
    );
    setSelectedStorageId(
      product.id === 'macbook-pro-14'
        ? product.storageOptions[1].id
        : product.storageOptions[0].id
    );
    setAngleY(-18);
    setScale(1);
    setExploded(false);
    setAddedFeedback(false);
  }, [product, initialFinishId]);

  const activeFinish =
    product.finishes.find((f) => f.id === selectedFinishId) ?? product.finishes[0];
  const activeStorage =
    product.storageOptions.find((s) => s.id === selectedStorageId) ??
    product.storageOptions[0];

  const handleAdd = () => {
    onAddToBag({
      productId: product.id,
      name: product.name,
      variantLabelFr: `${activeStorage.label} · ${activeFinish.labelFr}`,
      variantLabelAr: `${activeStorage.label} · ${activeFinish.labelAr}`,
      unitPriceMad: activeStorage.priceMad,
      imageUrl: product.imageUrl,
    });
    setAddedFeedback(true);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl">
      <div className="mb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-gutter-xs min-h-[44px] font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm px-1"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          <span>{t.back_showroom}</span>
        </button>

        {/* Quick Model Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container/85 border border-light-outline-variant/60 dark:border-dark-outline-variant">
          {CATALOG_PRODUCTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item.id)}
              className={`min-h-[36px] px-3 rounded-full font-label text-label-sm whitespace-nowrap transition-colors ${
                item.id === product.id
                  ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container/85 border border-light-outline-variant/60 dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => onChangeViewerMode('3d')}
            className={`min-h-[36px] px-3 rounded-full font-label text-label-sm whitespace-nowrap transition-colors ${
              viewerMode === '3d' && !reducedMotion
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {t.mode_3d}
          </button>
          <button
            type="button"
            onClick={() => onChangeViewerMode('photo')}
            className={`min-h-[36px] px-3 rounded-full font-label text-label-sm whitespace-nowrap transition-colors ${
              viewerMode === 'photo' || reducedMotion
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {t.mode_photo}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Interactive 3D Product Viewer */}
        <RevealSection className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div
            className="relative viewer-stage bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/80 rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md overflow-hidden"
            aria-label={t.viewer_title}
          >
            <AmbientLightBackdrop
              preset={lightingPreset}
              scrollProgress={(angleY + 90) / 180}
              reducedMotion={reducedMotion}
            />

            <div className="pointer-events-none absolute -top-12 -end-12 text-light-tertiary/12 dark:text-dark-primary/12">
              <ZelligeStarGraphic size={220} reducedMotion={reducedMotion} />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  3d_rotation
                </span>
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  {t.viewer_title}
                </span>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {angleY}° · {Math.round(scale * 100)}%
              </span>
            </div>

            <div className="relative z-10">
              <Suspense fallback={<SkeletonShimmerBox className="w-full h-[400px]" />}>
                <ProductViewer
                  productId={product.id}
                  finishId={activeFinish.id}
                  finishHex={activeFinish.swatchHex}
                  finishFilterCss={activeFinish.filterCss}
                  fallbackImageUrl={product.imageUrl}
                  fallbackTitle={`${product.name} — ${activeFinish.labelFr}`}
                  lang={lang}
                  theme={theme}
                  reducedMotion={reducedMotion}
                  viewerMode={viewerMode}
                  lightingPreset={lightingPreset}
                  angleDeg={angleY}
                  zoomScale={scale}
                  exploded={exploded}
                  lightSweep={(angleY + 90) / 180}
                />
              </Suspense>
            </div>

            {/* Unified Controls & Moroccan Lighting Dock */}
            <div className="relative z-10 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 rounded-lg p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm flex-1 min-w-[180px]">
                  <span
                    className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    aria-hidden="true"
                  >
                    rotate_right
                  </span>
                  <label htmlFor="rotate-slider" className="sr-only">
                    Rotation 3D
                  </label>
                  <input
                    id="rotate-slider"
                    type="range"
                    min={-180}
                    max={180}
                    value={angleY}
                    onChange={(e) => setAngleY(Number(e.target.value))}
                    className="w-full accent-light-primary dark:accent-dark-primary cursor-pointer"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setExploded((ex) => !ex)}
                    aria-pressed={exploded}
                    className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                      exploded
                        ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {exploded ? t.assemble_view : t.explode_view}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScale((s) => Math.max(0.75, +(s - 0.1).toFixed(2)))}
                    aria-label="Dézoomer"
                    className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      zoom_out
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScale((s) => Math.min(1.35, +(s + 0.1).toFixed(2)))}
                    aria-label="Zoomer"
                    className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      zoom_in
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAngleY(-18);
                      setScale(1);
                      setExploded(false);
                    }}
                    className="min-h-[44px] px-gutter-md rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container active:scale-95 transition-transform duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    {t.reset}
                  </button>
                </div>
              </div>

              <div className="pt-gutter-sm border-t border-light-outline-variant/50 dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.lighting_label}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'marrakech', label: t.light_marrakech, dot: '#D4AF37' },
                      { id: 'majorelle', label: t.light_majorelle, dot: '#475569' },
                      { id: 'atlas', label: t.light_atlas, dot: '#D97706' },
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeLightingPreset(preset.id)}
                      className={`min-h-[38px] px-3 rounded-full inline-flex items-center gap-1.5 font-label text-label-sm whitespace-nowrap transition-colors ${
                        lightingPreset === preset.id
                          ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                        style={{ backgroundColor: preset.dot }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Right: Configuration & Pure Apple HIG Purchase Module */}
        <RevealSection
          delay={0.08}
          className="lg:col-span-5 flex flex-col gap-gutter-lg lg:sticky lg:top-24"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-tertiary dark:text-dark-primary">
              {lang === 'fr' ? product.kickerFr : product.kickerAr}
            </span>
            <h1 className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
              {product.name}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'fr' ? product.taglineFr : product.taglineAr}
            </p>
            <p className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums pt-1">
              {formatMad(activeStorage.priceMad, lang)}
            </p>
          </div>

          {/* Finish Selector */}
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {t.finish} :{' '}
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant font-body">
                {lang === 'fr' ? activeFinish.labelFr : activeFinish.labelAr}
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              {product.finishes.map((finish) => {
                const isSelected = finish.id === activeFinish.id;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    onClick={() => {
                      setSelectedFinishId(finish.id);
                      setAddedFeedback(false);
                    }}
                    className={`min-h-[44px] px-gutter-md rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container text-start font-label text-label-lg text-light-on-surface dark:text-dark-on-surface flex items-center gap-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isSelected
                        ? 'border-2 border-light-primary dark:border-dark-primary'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-4 h-4 rounded-full border border-black/20 dark:border-white/25 shrink-0"
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                    <span className="truncate">
                      {lang === 'fr' ? finish.labelFr : finish.labelAr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capacity Selector */}
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {t.capacity}
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              {product.storageOptions.map((option) => {
                const isSelected = option.id === activeStorage.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSelectedStorageId(option.id);
                      setAddedFeedback(false);
                    }}
                    className={`min-h-[44px] px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container flex items-center justify-between gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isSelected
                        ? 'border-2 border-light-primary dark:border-dark-primary'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                      {option.label}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                      {formatMad(option.priceMad, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-t border-light-outline-variant/60 dark:border-dark-outline-variant pt-gutter-sm">
            {t.spec_line}
          </p>

          {/* Add to Bag with Spring Physics */}
          <div className="flex flex-col gap-gutter-sm">
            <SpringButton
              type="button"
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span className="font-label text-label-lg">{t.add_to_bag}</span>
            </SpringButton>

            {addedFeedback && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-center gap-2 font-label text-label-sm text-center text-success dark:text-emerald-400"
              >
                <span>{t.bag_validated}</span>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="underline font-semibold text-light-primary dark:text-dark-primary hover:text-light-primary-container"
                >
                  {t.view_bag}
                </button>
              </div>
            )}
          </div>
        </RevealSection>
      </div>
    </main>
  );
}
