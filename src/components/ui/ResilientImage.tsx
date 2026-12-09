import { useState } from 'react';
import { Dumbbell } from 'lucide-react';

interface ResilientImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="w-full h-full bg-[#F5F5F5] flex flex-col items-center justify-center p-4 text-center text-[#666666]"
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="w-7 h-7 mb-2 text-[#111111]/40" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide uppercase text-[#111111]/60 line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
