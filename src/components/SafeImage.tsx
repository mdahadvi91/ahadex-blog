import { useState } from 'react';
import { Smartphone } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
  caption?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
  caption,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="w-full">
      <div
        className={`relative w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-[#0E1729] ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ease-out ${className}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-[#0C1528] dark:to-[#13203A] p-6 text-center">
            <Smartphone className="h-8 w-8 text-slate-500 dark:text-slate-400" strokeWidth={1.5} />
            <p className="max-w-xs text-xs text-slate-600 dark:text-slate-400">{alt}</p>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
