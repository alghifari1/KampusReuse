import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackIcon = 'inventory_2',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-secondary-container/70 via-surface-container-low to-surface-container flex flex-col items-center justify-center p-3 text-center gap-1.5"
      >
        <span className="material-symbols-outlined text-primary-container text-[28px]">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-on-surface-variant line-clamp-2 max-w-[140px]">
            {fallbackLabel}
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
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
