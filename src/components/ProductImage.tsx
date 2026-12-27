import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-secondary-container/50 text-light-primary p-2 text-center"
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-7 h-7 opacity-75" strokeWidth={1.75} aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-light-on-surface-variant line-clamp-2 leading-tight">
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
      loading="lazy"
    />
  );
};
