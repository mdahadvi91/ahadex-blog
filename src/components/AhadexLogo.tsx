import { useEffect, useRef, useState } from 'react';

interface AhadexLogoProps {
  theme: 'dark' | 'light';
  size?: number;
  className?: string;
}

const LOGO_SRC = '/assets/aistudio/hridoyvi_695400c0.png';

/**
 * Renders the user-provided AHADEX circular logo emblem directly from the
 * original attachment without altering the source asset or logo geometry.
 * Removes the baked dark checkerboard squares cleanly using luminance alpha
 * matting measured from the original PNG (checker <= 85, white logo >= 220),
 * coloring the emblem white in dark mode and deep navy in light mode.
 */
export function AhadexLogo({ theme, size = 32, className = '' }: AhadexLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.src = LOGO_SRC;

    img.onload = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const renderSize = 128;
      canvas.width = renderSize;
      canvas.height = renderSize;
      ctx.clearRect(0, 0, renderSize, renderSize);
      ctx.drawImage(img, 0, 0, renderSize, renderSize);

      const imageData = ctx.getImageData(0, 0, renderSize, renderSize);
      const data = imageData.data;

      // Dark mode: crisp pure white (255,255,255)
      // Light mode: crisp deep slate-navy (15,23,42)
      const targetR = theme === 'dark' ? 255 : 15;
      const targetG = theme === 'dark' ? 255 : 23;
      const targetB = theme === 'dark' ? 255 : 42;

      const low = 92;
      const high = 215;

      for (let i = 0; i < data.length; i += 4) {
        const origA = data[i + 3];
        if (origA === 0) continue;

        const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        if (lum <= low) {
          data[i + 3] = 0;
        } else {
          const factor = Math.min(1, (lum - low) / (high - low));
          // Smoothstep for crisp anti-aliased edges matching original logo shape
          const smooth = factor * factor * (3 - 2 * factor);
          data[i] = targetR;
          data[i + 1] = targetG;
          data[i + 2] = targetB;
          data[i + 3] = Math.round(origA * smooth);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setReady(true);
    };

    return () => {
      active = false;
    };
  }, [theme]);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="AHADEX logo"
        className={`h-full w-full transition-opacity duration-150 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      {!ready ? (
        <img
          src={LOGO_SRC}
          alt="AHADEX logo"
          width={size}
          height={size}
          className="absolute inset-0 h-full w-full rounded-full object-cover"
        />
      ) : null}
    </span>
  );
}
