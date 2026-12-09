import { motion } from 'motion/react';
import { LightingPreset } from '../../types';

interface ZelligeStarGraphicProps {
  className?: string;
  reducedMotion?: boolean;
  size?: number;
}

export function ZelligeStarGraphic({
  className = '',
  reducedMotion = false,
  size = 180,
}: ZelligeStarGraphicProps) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={reducedMotion ? undefined : { rotate: 360 }}
      transition={
        reducedMotion
          ? undefined
          : { duration: 108, repeat: Infinity, ease: 'linear' }
      }
    >
      <motion.rect
        x="42"
        y="42"
        width="116"
        height="116"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.rect
        x="42"
        y="42"
        width="116"
        height="116"
        rx="2"
        transform="rotate(45 100 100)"
        stroke="currentColor"
        strokeWidth="1.2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      />
      <circle cx="100" cy="100" r="34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="100" cy="100" r="8" stroke="currentColor" strokeWidth="1.2" />
    </motion.svg>
  );
}

export function MoroccanArchFrame({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" fill="none" aria-hidden="true" className={className}>
      <path
        d="M22 136V76C22 44 38 18 60 12C82 18 98 44 98 76V136"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M32 136V78C32 52 44 32 60 26C76 32 88 52 88 78V136"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface AmbientLightBackdropProps {
  preset: LightingPreset;
  scrollProgress?: number;
  reducedMotion?: boolean;
}

/**
 * Luxury Black & Gold ambient lighting aura reacting smoothly to preset & scroll.
 */
export function AmbientLightBackdrop({
  preset,
  scrollProgress = 0,
  reducedMotion = false,
}: AmbientLightBackdropProps) {
  const palette =
    preset === 'majorelle'
      ? {
          primary: 'rgba(212, 175, 55, 0.16)',
          secondary: 'rgba(148, 163, 184, 0.16)',
        }
      : preset === 'atlas'
      ? {
          primary: 'rgba(217, 119, 6, 0.24)',
          secondary: 'rgba(212, 175, 55, 0.18)',
        }
      : {
          primary: 'rgba(212, 175, 55, 0.26)',
          secondary: 'rgba(252, 231, 156, 0.14)',
        };

  const shiftX = reducedMotion ? 0 : (scrollProgress - 0.5) * 48;
  const shiftY = reducedMotion ? 0 : Math.sin(scrollProgress * Math.PI) * -20;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -top-16 -end-10 w-[340px] h-[340px] rounded-full blur-3xl transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${palette.primary} 0%, transparent 72%)`,
          transform: `translate3d(${shiftX}px, ${shiftY}px, 0)`,
        }}
      />
      <div
        className="absolute -bottom-20 -start-10 w-[320px] h-[320px] rounded-full blur-3xl transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${palette.secondary} 0%, transparent 72%)`,
          transform: `translate3d(${-shiftX * 0.7}px, ${-shiftY * 0.7}px, 0)`,
        }}
      />
    </div>
  );
}
