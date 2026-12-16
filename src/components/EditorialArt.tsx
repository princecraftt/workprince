import React from 'react';
import { useCms } from '../context/CmsContext';
import { resolveAssetUrl } from '../lib/assetUrl';

export const PrinceLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 180 78"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Capital P */}
    <path
      d="M16 62L20 14C45 11 53 38 20 39"
      stroke="currentColor"
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* r, i stem, n, c, e */}
    <path
      d="M46 56C48 43 52 33 57 32C61 31 64 36 67 34M76 34C75 45 76 56 82 56C86 56 89 44 92 33C93 43 94 56 96 56C99 42 104 31 109 32C113 33 112 48 115 56C118 57 121 51 123 47M140 37C132 29 120 35 120 46C120 56 132 59 140 51M145 45C156 45 166 40 163 34C160 28 147 32 146 45C145 56 158 59 169 51"
      stroke="currentColor"
      strokeWidth="4.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Heart dot over the i */}
    <path
      d="M82 18C82 14 77 13 76 17C75 13 70 14 70 18C70 23 76 27 76 27C76 27 82 23 82 18Z"
      fill="currentColor"
    />
  </svg>
);

export const ClaudePixelIcon: React.FC = () => (
  <svg viewBox="0 0 16 10" width="18" height="11" fill="#D97757" aria-hidden="true">
    <rect x="2" y="1" width="12" height="6" />
    <rect x="0" y="3" width="2" height="3" />
    <rect x="14" y="3" width="2" height="3" />
    <rect x="3" y="7" width="2" height="3" />
    <rect x="6" y="7" width="2" height="3" />
    <rect x="9" y="7" width="2" height="3" />
    <rect x="12" y="7" width="2" height="3" />
    <rect x="4" y="3" width="2" height="2" fill="#1c1b1a" />
    <rect x="10" y="3" width="2" height="2" fill="#1c1b1a" />
  </svg>
);

export const HeroSelfieArtwork: React.FC<{
  portraitUrl?: string;
  showDoodles?: boolean;
}> = ({ portraitUrl, showDoodles }) => {
  const { content } = useCms();
  const src = resolveAssetUrl(portraitUrl || content.hero.portraitUrl, 'hero-prince.png');
  const doodles = showDoodles ?? content.hero.showDoodles;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'end center',
      }}
    >
      {/* Hand-drawn cinnabar doodles matching the hero framing */}
      {doodles && (
        <svg
          viewBox="0 0 460 590"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <path d="M68 128C86 104 112 118 100 144C88 166 62 150 74 126" stroke="#e33529" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M368 88L386 68M386 88L368 68M377 60V96M358 78H396" stroke="#e33529" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M366 288C392 272 412 298 386 322C364 340 398 368 410 344" stroke="#e33529" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M72 308C90 286 118 300 104 326C92 348 66 332 78 308" stroke="#e33529" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(362 174)" stroke="#e33529" strokeWidth="3.2">
            <circle cx="0" cy="0" r="8" fill="#f2a900" />
            <circle cx="0" cy="-16" r="7.5" fill="#f3f3e9" />
            <circle cx="15" cy="-5" r="7.5" fill="#f3f3e9" />
            <circle cx="9" cy="13" r="7.5" fill="#f3f3e9" />
            <circle cx="-9" cy="13" r="7.5" fill="#f3f3e9" />
            <circle cx="-15" cy="-5" r="7.5" fill="#f3f3e9" />
          </g>
          <path d="M56 244C86 228 118 242 146 226" stroke="#e33529" strokeWidth="3.8" strokeLinecap="round" strokeDasharray="7 7" />
        </svg>
      )}

      <img
        src={src}
        alt={`${content.branding.logoName || 'Prince'} portrait`}
        data-cms-path="hero.portraitUrl"
        width={365}
        height={1024}
        loading="eager"
        decoding="async"
        draggable={false}
        style={{
          position: 'relative',
          zIndex: 1,
          height: '96%',
          width: 'auto',
          maxWidth: '82%',
          objectFit: 'contain',
          objectPosition: 'bottom center',
          filter: 'drop-shadow(0 24px 40px rgba(28, 27, 26, 0.18))',
        }}
      />
    </div>
  );
};

export const ProjectArtThumb: React.FC<{
  id: string;
  palette: [string, string, string];
  badge: string;
  imageUrl?: string;
}> = ({ id, palette, badge, imageUrl }) => {
  const [c1, c2, c3] = palette;
  if (imageUrl) {
    return (
      <img
        src={resolveAssetUrl(imageUrl)}
        alt={badge || id}
        loading="lazy"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    );
  }
  const hasBuiltInArtwork =
    id === 'homepage-revamp' ||
    id === 'foss-booth' ||
    id === 'product-hunt' ||
    id === 'email-drip';
  return (
    <svg viewBox="0 0 480 480" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <rect width="480" height="480" fill={c1} />
      {!hasBuiltInArtwork && (
        <>
          <rect x="34" y="34" width="412" height="412" rx="18" fill={c2} opacity="0.92" />
          <circle cx="240" cy="210" r="96" fill={c3} opacity="0.22" />
          <rect x="48" y="376" width="240" height="44" rx="22" fill={c1} />
          <text x="68" y="404" fill={c3} fontFamily="Geist Mono, monospace" fontSize="14" fontWeight="700">
            {badge || 'CASE STUDY'}
          </text>
        </>
      )}
      {id === 'homepage-revamp' && (
        <>
          <rect x="30" y="34" width="420" height="412" rx="14" fill="#f3f3e9" />
          <rect x="52" y="58" width="376" height="44" rx="8" fill="#1c1b1a" />
          <circle cx="76" cy="80" r="7" fill="#e33529" />
          <circle cx="98" cy="80" r="7" fill="#f2a900" />
          <circle cx="120" cy="80" r="7" fill="#afd8fb" />
          <text x="54" y="180" fill="#1c1b1a" fontFamily="Impact, Anton, sans-serif" fontSize="68">
            ANATOMY OF
          </text>
          <text x="54" y="252" fill="#e33529" fontFamily="Impact, Anton, sans-serif" fontSize="68">
            A MURDER?
          </text>
          <path d="M52 282H420" stroke="#e33529" strokeWidth="7" strokeDasharray="16 10" />
          <rect x="54" y="312" width="280" height="16" rx="4" fill="#1c1b1a" opacity="0.22" />
          <rect x="54" y="342" width="200" height="16" rx="4" fill="#1c1b1a" opacity="0.16" />
          <rect x="54" y="384" width="184" height="36" rx="18" fill="#e33529" />
          <text x="72" y="407" fill="#f3f3e9" fontFamily="Geist Mono, monospace" fontSize="13" fontWeight="700">
            READ ON SUBSTACK ↗
          </text>
        </>
      )}
      {id === 'foss-booth' && (
        <>
          <rect width="480" height="480" fill="#232120" />
          {/* Vintage B&W crowd wearing red 3D glasses */}
          {Array.from({ length: 12 }).map((_, i) => {
            const x = (i % 4) * 112 + 34;
            const y = Math.floor(i / 4) * 130 + 52;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle cx="34" cy="24" r="21" fill="#d9d6cc" />
                <path d="M6 76C6 52 62 52 62 76" fill="#9a968e" />
                <rect x="13" y="17" width="18" height="12" fill="#e33529" stroke="#f3f3e9" strokeWidth="2.5" />
                <rect x="37" y="17" width="18" height="12" fill="#e33529" stroke="#f3f3e9" strokeWidth="2.5" />
              </g>
            );
          })}
          <rect x="28" y="400" width="248" height="48" rx="8" fill="#e33529" />
          <text x="46" y="430" fill="#f3f3e9" fontFamily="Geist Mono, monospace" fontSize="16" fontWeight="700">
            {badge}
          </text>
        </>
      )}
      {id === 'product-hunt' && (
        <>
          <rect width="480" height="480" fill="#e33529" />
          <circle cx="240" cy="222" r="142" fill="#1c1b1a" />
          <text x="240" y="262" textAnchor="middle" fill="#f3f3e9" fontFamily="Impact, Anton, sans-serif" fontSize="126">
            PH
          </text>
          <path d="M60 390C160 340 310 432 420 368" stroke="#f2a900" strokeWidth="10" strokeLinecap="round" fill="none" />
          <rect x="30" y="30" width="236" height="40" rx="20" fill="#f3f3e9" />
          <text x="48" y="55" fill="#1c1b1a" fontFamily="Geist Mono, monospace" fontSize="14" fontWeight="700">
            {badge}
          </text>
        </>
      )}
      {id === 'email-drip' && (
        <>
          <rect width="480" height="480" fill="#afd8fb" />
          <rect x="36" y="46" width="408" height="388" rx="12" fill="#fff" stroke="#1c1b1a" strokeWidth="5" />
          <rect x="60" y="72" width="170" height="154" fill="#f4ced3" stroke="#1c1b1a" strokeWidth="3.5" />
          <circle cx="145" cy="148" r="36" fill="#e33529" />
          <rect x="250" y="72" width="170" height="154" fill="#f2a900" stroke="#1c1b1a" strokeWidth="3.5" />
          <path d="M275 180 L335 110 L395 180 Z" fill="#1c1b1a" />
          <rect x="60" y="246" width="360" height="162" fill="#f3f3e9" stroke="#1c1b1a" strokeWidth="3.5" />
          <text x="240" y="324" textAnchor="middle" fill="#e33529" fontFamily="Impact, Anton, sans-serif" fontSize="42">
            COMIC STRIP DRIP
          </text>
          <text x="240" y="364" textAnchor="middle" fill="#1c1b1a" fontFamily="Geist Mono, monospace" fontSize="15">
            {badge}
          </text>
        </>
      )}
    </svg>
  );
};

export const ScenicPhotoCard: React.FC<{
  palette: [string, string, string];
  label?: string;
  seed: number;
  showLabel?: boolean;
}> = ({ palette, label, seed, showLabel = true }) => {
  const [c1, c2, c3] = palette;
  const sunX = 70 + ((seed * 47) % 160);
  const sunY = 60 + ((seed * 31) % 70);
  return (
    <svg viewBox="0 0 300 375" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <defs>
        <linearGradient id={`grad-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c2} />
          <stop offset="55%" stopColor={c1} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
      </defs>
      <rect width="300" height="375" fill={`url(#grad-${seed})`} />
      <circle cx={sunX} cy={sunY} r={24 + (seed % 18)} fill={c3} opacity="0.88" />
      <path
        d={`M0 245 Q ${70 + (seed % 40)} ${190 + (seed % 30)}, 155 240 T 300 225 L 300 375 L 0 375 Z`}
        fill={c1}
        opacity="0.9"
      />
      <path
        d={`M0 290 Q 110 ${250 + (seed % 25)}, 210 295 T 300 280 L 300 375 L 0 375 Z`}
        fill="#1c1b1a"
        opacity="0.48"
      />
      {showLabel && label && (
        <>
          <rect x="14" y="330" width="160" height="28" rx="4" fill="rgba(28,27,26,0.72)" />
          <text x="24" y="349" fill="#f3f3e9" fontFamily="Geist Mono, monospace" fontSize="11">
            {label}
          </text>
        </>
      )}
    </svg>
  );
};
