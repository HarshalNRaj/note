import { useEffect, useState } from 'react';

interface PolaroidCardProps {
  name: string;
  caption?: string;
  photoUrl?: string;
  starColor?: string;
  tiltDeg?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

function toDisplayPhotoUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    trimmed.startsWith('./')
  ) {
    if (trimmed.includes('..') || trimmed.includes('\\')) return '';
    return trimmed;
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    if (/(^|\.)drive\.google\.com$/i.test(u.hostname)) {
      const m = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
      const id = m?.[1] || u.searchParams.get('id');
      if (id && /^[a-zA-Z0-9_-]{10,}$/.test(id)) {
        return `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;
      }
    }
    return trimmed;
  } catch {
    return '';
  }
}

export function PolaroidCard({
  name,
  caption = 'A special person in my 2026.',
  photoUrl,
  starColor = '#E8C98A',
  tiltDeg = 0,
  size = 'md',
  className = '',
  onClick,
}: PolaroidCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedUrl = toDisplayPhotoUrl(photoUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  const showImage = Boolean(resolvedUrl) && !imgFailed;

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const padClass =
    size === 'sm'
      ? 'p-2.5 pb-6'
      : size === 'lg'
        ? 'p-3.5 pb-8 sm:p-4 sm:pb-9'
        : 'p-3 pb-7';

  const frame = (
    <div
      className={`polaroid-frame relative rounded-[4px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${padClass} ${className}`}
      style={{ transform: `rotate(${tiltDeg}deg)` }}
    >
      {/* Subtle golden corner ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 h-3 w-3 border-t border-l border-[#b8924d]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 h-3 w-3 border-t border-r border-[#b8924d]/45"
      />

      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#14112c]">
        {showImage ? (
          <img
            src={resolvedUrl}
            alt={`Photograph of ${name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
            style={{
              background: `radial-gradient(circle at 30% 25%, ${starColor}38 0%, #0d2438 48%, #040b14 100%)`,
            }}
          >
            <div
              className="flex h-20 w-20 items-center justify-center rounded-full border border-[#E8C98A]/35 font-display text-3xl text-[#F6E2B3]"
              style={{
                boxShadow: `0 0 36px ${starColor}44`,
              }}
            >
              {initials || '★'}
            </div>
            <p className="font-display italic mt-4 text-sm text-[#D6CFDF]">
              {name}’s star
            </p>
            <p className="mt-1 text-[11px] text-[#9BB4C5]">
              A special memory awaits
            </p>
          </div>
        )}

        {/* Delicate warm film vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 38px rgba(8,11,26,0.22)',
          }}
        />
      </div>

      <div className="mt-3.5 text-center">
        <p className="font-hand text-2xl leading-none font-semibold text-[#231e1a]">
          {name}
        </p>
        {caption && (
          <p className="font-hand mt-1 text-base leading-snug text-[#6e6152]">
            {caption}
          </p>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="group block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C98A] rounded-md"
      >
        {frame}
      </button>
    );
  }

  return <div className="group">{frame}</div>;
}
