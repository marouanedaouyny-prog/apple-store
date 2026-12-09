import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { CATALOG_PRODUCTS, IMAGES, formatMad } from '../data/storeData';
import { TRANSLATIONS } from '../data/translations';
import {
  Lang,
  LightingPreset,
  ProductCatalogItem,
  ThemeMode,
  ViewerMode,
} from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { ProductViewer } from '../components/3d/ProductViewer';
import {
  InViewRevealSection,
  RevealSection,
  SpringButton,
} from '../components/ui/MotionWrapper';
import {
  AmbientLightBackdrop,
  MoroccanArchFrame,
  ZelligeStarGraphic,
} from '../components/ui/MoroccanMotifs';

interface HomeViewProps {
  lang: Lang;
  theme: ThemeMode;
  reducedMotion: boolean;
  viewerMode: ViewerMode;
  onChangeViewerMode: (mode: ViewerMode) => void;
  lightingPreset: LightingPreset;
  onChangeLightingPreset: (preset: LightingPreset) => void;
  onInspectProduct: (productId: ProductCatalogItem['id'], finishId?: string) => void;
}

export function HomeView({
  lang,
  theme,
  reducedMotion,
  viewerMode,
  onChangeViewerMode,
  lightingPreset,
  onChangeLightingPreset,
  onInspectProduct,
}: HomeViewProps) {
  const t = TRANSLATIONS[lang];
  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const catalogRef = useRef<HTMLElement>(null);

  const [heroScroll, setHeroScroll] = useState(0);
  const [storyScroll, setStoryScroll] = useState(0);
  const [manualChapter, setManualChapter] = useState<number | null>(null);
  const [cardFinishByProduct, setCardFinishByProduct] = useState<Record<string, string>>({});

  // Hero scroll choreography (drives 3D tilt, position glide, and light sweep)
  const { scrollYProgress: heroYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  useMotionValueEvent(heroYProgress, 'change', (latest) => {
    if (!reducedMotion) {
      setHeroScroll(latest);
    }
  });

  // Multi-chapter spatial storytelling scroll choreography
  const { scrollYProgress: storyYProgress } = useScroll({
    target: storyRef,
    offset: ['start center', 'end center'],
  });
  useMotionValueEvent(storyYProgress, 'change', (latest) => {
    if (!reducedMotion) {
      setStoryScroll(latest);
      setManualChapter(null);
    }
  });

  // Catalog subtle staggered position transforms while scrolling
  const { scrollYProgress: catalogYProgress } = useScroll({
    target: catalogRef,
    offset: ['start end', 'end start'],
  });

  // Floating motion graphics elements driven by story scroll
  const pillTopX = useTransform(storyYProgress, [0, 0.5, 1], [0, 18, -14]);
  const pillTopY = useTransform(storyYProgress, [0, 0.5, 1], [0, 26, 8]);
  const pillBottomX = useTransform(storyYProgress, [0, 0.5, 1], [0, -22, 16]);
  const pillBottomY = useTransform(storyYProgress, [0, 0.5, 1], [0, -24, 12]);
  const centerCardLift = useTransform(catalogYProgress, [0, 0.5, 1], [14, -10, 14]);
  const sideCardLift = useTransform(catalogYProgress, [0, 0.5, 1], [-8, 8, -8]);

  const effectiveStoryProgress =
    manualChapter !== null ? (manualChapter === 0 ? 0.14 : manualChapter === 1 ? 0.5 : 0.88) : storyScroll;

  const activeChapter =
    manualChapter !== null
      ? manualChapter
      : effectiveStoryProgress < 0.34
      ? 0
      : effectiveStoryProgress < 0.68
      ? 1
      : 2;

  // Compute dynamic 3D product position, rotation, zoom, explode & lighting per scroll chapter
  const chapterLighting: LightingPreset =
    activeChapter === 0 ? 'marrakech' : activeChapter === 1 ? 'majorelle' : 'atlas';
  const chapterAngle =
    activeChapter === 0 ? -24 : activeChapter === 1 ? 154 : -34;
  const chapterPosition: [number, number, number] =
    activeChapter === 0
      ? [-0.28, -0.04, 0]
      : activeChapter === 1
      ? [0.28, 0.08, 0.15]
      : [0, 0.02, 0.05];
  const chapterZoom = activeChapter === 1 ? 1.12 : activeChapter === 2 ? 0.96 : 1.02;
  const chapterExploded = activeChapter === 2;

  const heroPositionOffset: [number, number, number] = reducedMotion
    ? [0, 0, 0]
    : [heroScroll * 0.42, heroScroll * -0.14, 0];

  const storyChapters = [
    {
      idx: 0,
      num: t.story_c1_num,
      title: t.story_c1_title,
      desc: t.story_c1_desc,
      preset: 'marrakech' as LightingPreset,
      presetLabel: t.light_marrakech,
    },
    {
      idx: 1,
      num: t.story_c2_num,
      title: t.story_c2_title,
      desc: t.story_c2_desc,
      preset: 'majorelle' as LightingPreset,
      presetLabel: t.light_majorelle,
    },
    {
      idx: 2,
      num: t.story_c3_num,
      title: t.story_c3_title,
      desc: t.story_c3_desc,
      preset: 'atlas' as LightingPreset,
      presetLabel: t.light_atlas,
    },
  ];

  return (
    <main id="top" className="flex-1">
      {/* 1. Immersive Spatial Hero */}
      <section ref={heroRef} className="max-w-7xl mx-auto px-page-margin py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <RevealSection className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-2 text-light-tertiary dark:text-dark-primary font-label text-label-sm">
              <span>{t.hero_eyebrow}</span>
              <span aria-hidden="true">·</span>
              <span>iPhone 16 Pro</span>
            </div>

            <h1 className="font-headline text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {t.hero_title}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
              {t.hero_desc}
            </p>

            <div className="flex flex-wrap items-baseline gap-gutter-sm">
              <span className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {formatMad(15990, lang)}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t.hero_tax}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <SpringButton
                type="button"
                onClick={() => onInspectProduct('iphone-16-pro', 'desert')}
                className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  3d_rotation
                </span>
                <span className="font-label text-label-lg">{t.cta_3d}</span>
              </SpringButton>

              <SpringButton
                type="button"
                onClick={() => {
                  catalogRef.current?.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                  });
                }}
                className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container/85 text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2"
              >
                <span className="font-label text-label-lg">{t.cta_discover}</span>
              </SpringButton>
            </div>
          </RevealSection>

          <RevealSection delay={0.08} className="lg:col-span-7 perspective-stage">
            <div className="relative bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/80 rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant overflow-hidden p-gutter-lg shadow-sm">
              <AmbientLightBackdrop
                preset={lightingPreset}
                scrollProgress={heroScroll}
                reducedMotion={reducedMotion}
              />

              {/* Subtle Rotating Moroccan Star Graphic in Corner */}
              <div className="pointer-events-none absolute -bottom-12 -end-12 text-light-tertiary/15 dark:text-dark-primary/12">
                <ZelligeStarGraphic size={200} reducedMotion={reducedMotion} />
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-gutter-sm">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t.hdri_label}
                </span>

                <div className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/60 dark:border-dark-outline-variant">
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

              <div className="relative z-10">
                <ProductViewer
                  productId="iphone-16-pro"
                  finishId="desert"
                  finishHex="#D4AF37"
                  finishFilterCss="none"
                  fallbackImageUrl={IMAGES.heroIphone}
                  fallbackTitle="iPhone 16 Pro — Studio Noir & Or"
                  lang={lang}
                  theme={theme}
                  reducedMotion={reducedMotion}
                  viewerMode={viewerMode}
                  lightingPreset={lightingPreset}
                  angleDeg={-18}
                  positionOffset={heroPositionOffset}
                  scrollProgress={heroScroll}
                  lightSweep={heroScroll}
                  compactHero
                />
              </div>

              {/* Lighting Preset Selector */}
              <div className="relative z-10 mt-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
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
                      className={`min-h-[36px] px-3 rounded-full inline-flex items-center gap-1.5 font-label text-label-sm whitespace-nowrap transition-colors ${
                        lightingPreset === preset.id
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-primary dark:border-dark-primary shadow-xs'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: preset.dot }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 2. Scroll-Driven Spatial Choreography: Light, Rotation, Position & Exploded Motion */}
      <section
        ref={storyRef}
        className="bg-light-surface-container-low/75 dark:bg-dark-surface-container-low/72 py-section-lg border-y border-light-outline-variant/60 dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-page-margin">
          <InViewRevealSection className="max-w-2xl mb-gutter-xl flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-tertiary dark:text-dark-primary">
              {t.story_eyebrow}
            </span>
            <h2 className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
              {t.story_title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.story_sub}
            </p>
          </InViewRevealSection>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Sticky Spatial Viewport with Scroll-Driven Transforms */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">
              <div className="relative rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/85 border border-light-outline-variant/70 dark:border-dark-outline-variant p-gutter-lg overflow-hidden shadow-sm">
                <AmbientLightBackdrop
                  preset={chapterLighting}
                  scrollProgress={effectiveStoryProgress}
                  reducedMotion={reducedMotion}
                />

                {/* Rotating Moroccan Khatam Star Graphic behind Stage */}
                <div className="pointer-events-none absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 text-light-primary/10 dark:text-dark-primary/15">
                  <ZelligeStarGraphic size={340} reducedMotion={reducedMotion} />
                </div>

                {/* Repositioning Motion Graphics Callouts synced to Scroll */}
                <motion.div
                  style={reducedMotion ? undefined : { x: pillTopX, y: pillTopY }}
                  className="relative z-10 flex items-center justify-between gap-2 mb-2"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {storyChapters[activeChapter].num}
                  </span>
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    {storyChapters[activeChapter].presetLabel}
                  </span>
                </motion.div>

                <div className="relative z-10">
                  <ProductViewer
                    productId="iphone-16-pro"
                    finishId={activeChapter === 0 ? 'desert' : activeChapter === 1 ? 'natural' : 'black'}
                    finishHex="#C5A98E"
                    finishFilterCss="none"
                    fallbackImageUrl={IMAGES.iphoneDetail}
                    fallbackTitle={storyChapters[activeChapter].title}
                    lang={lang}
                    theme={theme}
                    reducedMotion={reducedMotion}
                    viewerMode={viewerMode}
                    lightingPreset={chapterLighting}
                    angleDeg={chapterAngle}
                    tiltXDeg={activeChapter === 1 ? -6 : 4}
                    zoomScale={chapterZoom}
                    positionOffset={reducedMotion ? [0, 0, 0] : chapterPosition}
                    exploded={chapterExploded}
                    lightSweep={effectiveStoryProgress}
                    compactHero
                  />
                </div>

                {/* Interactive Chapter Switcher & Bottom Shifting Bar */}
                <motion.div
                  style={reducedMotion ? undefined : { x: pillBottomX, y: pillBottomY }}
                  className="relative z-10 mt-gutter-sm pt-gutter-sm border-t border-light-outline-variant/50 dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {storyChapters.map((ch) => (
                      <button
                        key={ch.idx}
                        type="button"
                        onClick={() => setManualChapter(ch.idx)}
                        className={`min-h-[38px] px-3 rounded-full font-label text-label-sm whitespace-nowrap transition-colors ${
                          activeChapter === ch.idx
                            ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                        }`}
                      >
                        {ch.num}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {Math.round(effectiveStoryProgress * 100)}%
                  </span>
                </motion.div>
              </div>
            </div>

            {/* Right Column: Editorial Scroll Chapters */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              {storyChapters.map((chapter) => {
                const isActive = activeChapter === chapter.idx;
                return (
                  <button
                    key={chapter.idx}
                    type="button"
                    onClick={() => setManualChapter(chapter.idx)}
                    className={`w-full text-start p-gutter-xl rounded-xl border transition-all duration-300 flex flex-col gap-gutter-sm ${
                      isActive
                        ? 'bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 border-light-primary dark:border-dark-primary shadow-sm'
                        : 'bg-light-surface/65 dark:bg-dark-surface/65 border-light-outline-variant/60 dark:border-dark-outline-variant/70 hover:bg-light-surface-container-lowest dark:hover:bg-dark-surface-container/85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className="text-headline-md text-light-tertiary dark:text-dark-primary"
                        style={{ fontFamily: 'var(--font-editorial)' }}
                      >
                        {chapter.num}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {chapter.presetLabel}
                      </span>
                    </div>

                    <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {chapter.title}
                    </h3>

                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {chapter.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Flagship Product Mockups Trio with Interactive Finishes & Scroll Parallax */}
      <section ref={catalogRef} id="iphone" className="max-w-7xl mx-auto px-page-margin py-section-lg">
        <InViewRevealSection className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {t.catalog_title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.catalog_sub}
            </p>
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.catalog_meta}
          </span>
        </InViewRevealSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {CATALOG_PRODUCTS.map((product, index) => {
            const selectedFinishId =
              cardFinishByProduct[product.id] ?? product.finishes[0].id;
            const activeFinish =
              product.finishes.find((f) => f.id === selectedFinishId) ??
              product.finishes[0];
            const basePrice =
              product.storageOptions[product.id === 'macbook-pro-14' ? 1 : 0]
                .priceMad;

            return (
              <motion.article
                key={product.id}
                id={product.navAnchor !== 'iphone' ? product.navAnchor : undefined}
                style={
                  reducedMotion
                    ? undefined
                    : { y: index === 1 ? centerCardLift : sideCardLift }
                }
                whileHover={reducedMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/85 backdrop-blur-md rounded-xl p-gutter-lg border border-light-outline-variant/70 dark:border-dark-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md h-full"
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-2 text-label-sm font-label text-light-tertiary dark:text-dark-primary">
                    <span>{lang === 'fr' ? product.kickerFr : product.kickerAr}</span>
                  </div>

                  <header className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {product.name}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {lang === 'fr' ? product.shortSpecFr : product.shortSpecAr}
                    </p>
                  </header>

                  <div
                    onClick={() => onInspectProduct(product.id, activeFinish.id)}
                    className="relative rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high overflow-hidden cursor-pointer aspect-[4/3]"
                  >
                    <div
                      className="w-full h-full transition-all duration-300"
                      style={{ filter: activeFinish.filterCss }}
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.04]"
                        fallbackIcon={
                          product.id === 'macbook-pro-14'
                            ? 'laptop_mac'
                            : product.id === 'apple-watch-ultra-2'
                            ? 'watch'
                            : 'smartphone'
                        }
                        fallbackTitle={product.name}
                      />
                    </div>
                  </div>

                  {/* Interactive Moroccan/Titanium Finish Swatches */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {lang === 'fr' ? activeFinish.labelFr : activeFinish.labelAr}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {product.finishes.map((f) => {
                        const selected = f.id === activeFinish.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            aria-label={lang === 'fr' ? f.labelFr : f.labelAr}
                            onClick={() =>
                              setCardFinishByProduct((prev) => ({
                                ...prev,
                                [product.id]: f.id,
                              }))
                            }
                            className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                              selected
                                ? 'ring-2 ring-light-primary dark:ring-dark-primary ring-offset-2 ring-offset-light-surface-container-lowest dark:ring-offset-dark-surface-container scale-105'
                                : 'opacity-80 hover:opacity-100'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-black/20 dark:border-white/25"
                              style={{ backgroundColor: f.swatchHex }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <footer className="pt-gutter-sm flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant/50 dark:border-dark-outline-variant">
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                    {formatMad(basePrice, lang)}
                  </span>
                  <SpringButton
                    type="button"
                    onClick={() => onInspectProduct(product.id, activeFinish.id)}
                    className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container dark:bg-dark-primary dark:text-dark-on-primary dark:hover:bg-dark-primary-container whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                  >
                    <span className="font-label text-label-lg">{t.configure}</span>
                  </SpringButton>
                </footer>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 4. Moroccan Architectural Culture & Design Craftsmanship */}
      <section className="bg-light-surface-container-low/75 dark:bg-dark-surface-container-low/75 backdrop-blur-sm py-section-lg border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          <InViewRevealSection className="lg:col-span-6 relative rounded-xl overflow-hidden border border-light-outline-variant/70 dark:border-dark-outline-variant min-h-[320px]">
            <ResilientImage
              src={IMAGES.showroomArch}
              alt={t.culture_title}
              className="w-full h-full object-cover"
              fallbackIcon="account_balance"
              fallbackTitle={t.culture_title}
            />
            <div className="pointer-events-none absolute top-4 end-4 text-dark-primary/90">
              <MoroccanArchFrame className="w-12 h-14" />
            </div>
          </InViewRevealSection>

          <InViewRevealSection
            delay={0.1}
            className="lg:col-span-6 flex flex-col justify-between gap-gutter-lg py-gutter-sm"
          >
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-light-tertiary dark:text-dark-primary">
                {t.culture_eyebrow}
              </span>
              <h2 className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
                {t.culture_title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {t.culture_desc}
              </p>
            </div>

            <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant border-y border-light-outline-variant/60 dark:border-dark-outline-variant">
              <div className="py-gutter-md flex items-start gap-gutter-md">
                <span className="w-3 h-3 mt-1.5 rounded-full bg-saffron shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {t.craft_1_title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.craft_1_desc}
                  </p>
                </div>
              </div>

              <div className="py-gutter-md flex items-start gap-gutter-md">
                <span className="w-3 h-3 mt-1.5 rounded-full bg-majorelle shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {t.craft_2_title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.craft_2_desc}
                  </p>
                </div>
              </div>

              <div className="py-gutter-md flex items-start gap-gutter-md">
                <span className="w-3 h-3 mt-1.5 rounded-full bg-zellige shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {t.craft_3_title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.craft_3_desc}
                  </p>
                </div>
              </div>
            </div>
          </InViewRevealSection>
        </div>
      </section>
    </main>
  );
}
