import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { CollectionEntry } from 'astro:content';

type Project = CollectionEntry<'projects'>;

interface ProjectIconProps {
  project: Project;
  size?: number;
}

const TILE_SHADOW = 'inset 0 1px 0 rgba(255,255,255,0.18), 0 8px 18px rgba(0,0,0,0.28)';
const NEUTRAL_BACKGROUND = 'var(--os-surface-2)';

function rgbToHsl(r: number, g: number, b: number) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  if (max === min) return { h: 0, s: 0 };
  const delta = max - min;
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let hue: number;
  if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  return { h: Math.round(hue * 60), s: Math.round(saturation * 100) };
}

/**
 * Reads the icon and returns a background that keeps it readable:
 * icons that cover the tile need nothing, transparent ones get a tint of
 * their own hue, flipped light or dark depending on how bright they are.
 */
function tintFromImage(image: HTMLImageElement): string | null {
  if (!image.naturalWidth) return null;

  const side = 48;
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  context.drawImage(image, 0, 0, side, side);
  const { data } = context.getImageData(0, 0, side, side);

  let r = 0;
  let g = 0;
  let b = 0;
  let visible = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 160) continue;
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    visible += 1;
  }

  const coverage = visible / (side * side);
  if (!visible || coverage > 0.88) return null;

  r /= visible;
  g /= visible;
  b /= visible;

  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const { h, s } = rgbToHsl(r, g, b);
  const saturation = Math.round(Math.max(30, Math.min(46, s)));

  return luminance > 132 ? `hsl(${h} ${saturation}% 16%)` : `hsl(${h} ${saturation}% 90%)`;
}

/**
 * Per-project icon. Resolution order:
 *   1. `icon` from the MDX frontmatter (drop a file in public/projects/{id}/).
 *   2. The hand-drawn artwork below, keyed by project id.
 *   3. The folder bitmap the desktop used before, so unknown ids never break.
 */
export default function ProjectIcon({ project, size = 56 }: ProjectIconProps) {
  const { id, icon, iconBg, title } = project.data;
  const radius = Math.round(size * 0.22);
  const [tint, setTint] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!icon || iconBg) return;
    const image = imageRef.current;
    if (!image) return;
    if (image.complete && image.naturalWidth > 0) setTint(tintFromImage(image));
  }, [icon, iconBg]);

  if (icon) {
    const background = iconBg ?? tint ?? NEUTRAL_BACKGROUND;

    return (
      <div
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          flexShrink: 0,
          overflow: 'hidden',
          borderRadius: radius,
          background,
          border: '1px solid var(--os-border-light)',
          boxShadow: TILE_SHADOW,
          transition: 'background 0.2s var(--ease-out)',
        }}
      >
        <img
          ref={imageRef}
          src={icon}
          alt=""
          loading="lazy"
          width={size}
          height={size}
          onLoad={(event) => {
            if (!iconBg) setTint(tintFromImage(event.currentTarget));
          }}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      </div>
    );
  }

  const artwork = ARTWORK[id];

  if (!artwork) {
    return (
      <img
        src="/icons/folder.webp"
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0 }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      title={title}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        borderRadius: radius,
        background: artwork.background,
        border: '1px solid rgba(255,255,255,0.16)',
        boxShadow: TILE_SHADOW,
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 48 48" fill="none">
        {artwork.glyph}
      </svg>
    </div>
  );
}

interface Artwork {
  background: string;
  glyph: ReactNode;
}

const ARTWORK: Record<string, Artwork> = {
  komea: {
    background: 'linear-gradient(145deg, #ff9a4d 0%, #e25512 100%)',
    glyph: (
      <>
        <path
          d="M15.5 30.5a6.5 6.5 0 1 1 1.8-12.7A7.4 7.4 0 0 1 31.4 16a6.5 6.5 0 0 1 1.1 14.5v3.5h-17v-3.5z"
          fill="#fff8ef"
        />
        <rect x="16" y="35" width="16" height="4" rx="1.5" fill="#fff8ef" opacity=".9" />
        <path d="M36 10.5l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2 1.2-3.3z" fill="#fff8ef" opacity=".85" />
      </>
    ),
  },
  kerf: {
    background: 'linear-gradient(145deg, #111827 0%, #05080e 100%)',
    glyph: (
      <>
        <rect x="9" y="9" width="6" height="30" rx="1.5" fill="#f2f5fa" />
        <path d="M17 9h7l9 12-5.2 4L18 14.5V9z" fill="#4c9aff" />
        <path d="M28 24.5l5.2 4L24 40h-7l11-15.5z" fill="#35d39a" />
        <rect x="17" y="22" width="7" height="4" fill="#f5c451" />
      </>
    ),
  },
  'android-skill-pkg': {
    background: 'linear-gradient(145deg, #12261a 0%, #06110a 100%)',
    glyph: (
      <>
        <path d="M14 23a10 10 0 0 1 20 0v8.5a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V23z" fill="#3ddc84" />
        <path d="M17.5 15l-3-4M30.5 15l3-4" stroke="#3ddc84" strokeWidth="2" strokeLinecap="round" />
        <circle cx="20" cy="23.5" r="1.7" fill="#0b1a10" />
        <circle cx="28" cy="23.5" r="1.7" fill="#0b1a10" />
        <path d="M19 31.5h10" stroke="#0b1a10" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  androbox: {
    background: 'linear-gradient(145deg, #1d4ed8 0%, #0b1f5c 100%)',
    glyph: (
      <>
        <path d="M24 8l13 7.5v16L24 39 11 31.5v-16L24 8z" fill="#dbeafe" opacity=".92" />
        <path d="M11 16l13 7.5L37 16M24 23.5V39" stroke="#0b1f5c" strokeWidth="2" />
        <circle cx="24" cy="18.5" r="2.1" fill="#3ddc84" />
      </>
    ),
  },
  keyout: {
    background: 'linear-gradient(145deg, #7c3aed 0%, #3b1d8a 100%)',
    glyph: (
      <>
        <circle cx="18" cy="18" r="6" stroke="#f5ecff" strokeWidth="3" />
        <path d="M22 22l12.5 12.5M30 30l4-4M34 34l4-4" stroke="#f5ecff" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  betterprompt: {
    background: 'linear-gradient(145deg, #8b5cf6 0%, #4c1d95 100%)',
    glyph: (
      <>
        <path d="M18 13L9 24l9 11M30 13l9 11-9 11" stroke="#f5ecff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 17l1.6 4.8 4.9 1.6-4.9 1.6L24 30l-1.6-5-4.9-1.6 4.9-1.6L24 17z" fill="#f5c451" />
      </>
    ),
  },
  petconnect: {
    background: 'linear-gradient(145deg, #10b981 0%, #064e3b 100%)',
    glyph: (
      <>
        <ellipse cx="24" cy="31" rx="9" ry="6.5" fill="#eafff7" />
        <circle cx="13" cy="22" r="4" fill="#eafff7" />
        <circle cx="21" cy="15.5" r="4" fill="#eafff7" />
        <circle cx="31" cy="16.5" r="4" fill="#eafff7" />
        <circle cx="38" cy="24" r="4" fill="#eafff7" />
      </>
    ),
  },
  lovepage: {
    background: 'linear-gradient(145deg, #fb7185 0%, #9f1239 100%)',
    glyph: (
      <path
        d="M24 38s-13-8.2-13-17a7 7 0 0 1 13-3.4A7 7 0 0 1 37 21c0 8.8-13 17-13 17z"
        fill="#fff1f2"
      />
    ),
  },
  vantagesystems: {
    background: 'linear-gradient(145deg, #2563eb 0%, #0c1e4a 100%)',
    glyph: (
      <path
        d="M10 15l14 9 14-9M10 23l14 9 14-9M10 31l14 9 14-9"
        stroke="#eaf1ff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  'smart-lead-qualification': {
    background: 'linear-gradient(145deg, #a78bfa 0%, #4c1d95 100%)',
    glyph: (
      <>
        <path d="M10 11h28L28 24v10l-8 4V24L10 11z" fill="#f5ecff" opacity=".94" />
        <circle cx="24" cy="16" r="2" fill="#4c1d95" />
      </>
    ),
  },
  'webagent-cli': {
    background: 'linear-gradient(145deg, #052e1c 0%, #02120b 100%)',
    glyph: (
      <>
        <rect x="7" y="9" width="34" height="30" rx="4" fill="#0b2417" stroke="#35d39a" strokeWidth="1.6" />
        <path d="M15 18l5.5 5.5L15 29M24 29h10" stroke="#35d39a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
};
