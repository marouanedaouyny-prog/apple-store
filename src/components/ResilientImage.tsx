import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackIcon?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  fallbackIcon = 'smartphone',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-container-high text-light-on-surface-variant p-6 ${className}`}
      >
        <span className="material-symbols-outlined text-4xl text-light-primary" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackTitle && (
          <span className="font-title text-label-lg text-light-on-surface text-center">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      style={style}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
