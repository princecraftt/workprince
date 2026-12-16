export interface BRollItem {
  id: number;
  slug: string;
  caption: string;
  w: number;
  h: number;
  palette: [string, string, string, string];
  scene: number;
  bw?: boolean;
}

const LOCATIONS = [
  'allepey boats',
  'udaipur arches',
  'varkala cliff',
  'munnar tea mist',
  'pushkar bazar',
  'danang rain',
  'manali cabin',
  'sarchu pass',
  'jaisalmer dusk',
  'lakshadweep reef',
  'bir billing sky',
  'hyderabad midnight',
  'prashar snow',
  'hoi an lanterns',
  'bengaluru blooms',
  'gokarna trail',
  'kasol river',
  'jaipur courtyard',
  'kochi ferry',
];

const PALETTES: [string, string, string, string][] = [
  ['#2f5d62', '#8db596', '#dfeeea', '#e33529'],
  ['#d89c60', '#f6ecd9', '#3a4f66', '#b8432e'],
  ['#b8432e', '#afd8fb', '#1c1b1a', '#f2a900'],
  ['#355e3b', '#a3b18a', '#dfe8dc', '#f2a900'],
  ['#e37b29', '#f4e3c1', '#26211e', '#e33529'],
  ['#1d3557', '#457b9d', '#f1faee', '#e63946'],
  ['#415a77', '#778da9', '#e0e1dd', '#c65c42'],
  ['#2b52d9', '#afd8fb', '#f3f3e9', '#e33529'],
  ['#c98a3c', '#f3d5a5', '#2b2d42', '#e33529'],
  ['#1b9aaa', '#98d8d6', '#d8f3dc', '#f2a900'],
  ['#e76f51', '#f4a261', '#264653', '#f3f3e9'],
  ['#2b2d42', '#8d99ae', '#edf2f4', '#e33529'],
  ['#d4745e', '#f4ced3', '#f3f3e9', '#1c1b1a'],
  ['#3a5a40', '#588157', '#dad7cd', '#f2a900'],
];

const LANDSCAPE_INDEX = 42;

export const BROLL_ITEMS: BRollItem[] = Array.from({ length: 114 }, (_, idx) => {
  const isLandscape = idx === LANDSCAPE_INDEX;
  const loc = isLandscape ? 'rajasthan horizon' : LOCATIONS[idx % LOCATIONS.length];
  const pal = PALETTES[idx % PALETTES.length];
  return {
    id: idx,
    slug: `${loc.replace(/\s+/g, '-')}-${idx + 1}`,
    caption: `${loc} — roll ${Math.floor(idx / 6) + 1}, frame ${(idx % 36) + 1}`,
    w: isLandscape ? 540 : 440,
    h: isLandscape ? 440 : 540,
    palette: pal,
    scene: idx % 8,
    bw: idx % 13 === 0,
  };
});

export function wobble(k: number): { r: number; x: number; y: number } {
  const hash = (salt: number) => {
    const n = Math.sin((k + 1) * 12.9898 + salt * 78.233) * 43758.5453;
    return (n - Math.floor(n)) * 2 - 1;
  };
  return {
    r: hash(1),
    x: hash(2),
    y: hash(3),
  };
}

export function getBrollSvgUri(item: BRollItem): string {
  const { w, h, palette, scene, id, bw } = item;
  const [c1, c2, c3, c4] = bw
    ? ['#1d1c1b', '#6b6862', '#d9d6ce', '#f3f3e9']
    : palette;

  const sunX = Math.round(w * (0.24 + ((id * 19) % 52) / 100));
  const sunY = Math.round(h * (0.18 + ((id * 13) % 24) / 100));
  const sunR = 26 + ((id * 7) % 26);

  let foreground = '';
  switch (scene) {
    case 0: // Coastal ridges + sun reflection
      foreground = `
        <path d="M0 ${h * 0.56} Q ${w * 0.28} ${h * 0.44}, ${w * 0.56} ${h * 0.55} T ${w} ${h * 0.52} L ${w} ${h} L 0 ${h} Z" fill="${c1}" />
        <path d="M0 ${h * 0.72} Q ${w * 0.35} ${h * 0.65}, ${w * 0.72} ${h * 0.74} T ${w} ${h * 0.7} L ${w} ${h} L 0 ${h} Z" fill="#1c1b1a" opacity="0.45" />
      `;
      break;
    case 1: // Heritage archways
      foreground = `
        <rect x="${w * 0.1}" y="${h * 0.22}" width="${w * 0.8}" height="${h * 0.78}" fill="${c1}" />
        <path d="M${w * 0.22} ${h} V ${h * 0.48} A ${w * 0.28} ${w * 0.28} 0 0 1 ${w * 0.78} ${h * 0.48} V ${h} Z" fill="${c3}" opacity="0.92" />
        <circle cx="${w * 0.5}" cy="${h * 0.58}" r="${w * 0.08}" fill="${c4}" opacity="0.85" />
      `;
      break;
    case 2: // Boat & water ripples
      foreground = `
        <rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="${c1}" opacity="0.9" />
        <path d="M${w * 0.18} ${h * 0.68} L${w * 0.82} ${h * 0.68} L${w * 0.7} ${h * 0.77} L${w * 0.28} ${h * 0.77} Z" fill="#1c1b1a" />
        <line x1="${w * 0.48}" y1="${h * 0.34}" x2="${w * 0.48}" y2="${h * 0.68}" stroke="#1c1b1a" strokeWidth="4" />
        <polygon points="${w * 0.49},${h * 0.36} ${w * 0.74},${h * 0.63} ${w * 0.49},${h * 0.63}" fill="${c4}" opacity="0.88" />
      `;
      break;
    case 3: // Hanging lanterns
      foreground = `
        <path d="M0 ${h * 0.14} Q ${w * 0.5} ${h * 0.28}, ${w} ${h * 0.12}" stroke="#1c1b1a" strokeWidth="3" fill="none" />
        <ellipse cx="${w * 0.3}" cy="${h * 0.32}" rx="22" ry="30" fill="${c4}" />
        <ellipse cx="${w * 0.54}" cy="${h * 0.38}" rx="26" ry="34" fill="${c3}" />
        <ellipse cx="${w * 0.76}" cy="${h * 0.29}" rx="20" ry="26" fill="${c4}" opacity="0.9" />
        <rect x="0" y="${h * 0.74}" width="${w}" height="${h * 0.26}" fill="${c1}" opacity="0.85" />
      `;
      break;
    case 4: // Window shadow geometry
      foreground = `
        <rect x="${w * 0.16}" y="${h * 0.16}" width="${w * 0.68}" height="${h * 0.68}" fill="${c3}" opacity="0.85" />
        <polygon points="${w * 0.16},${h * 0.16} ${w * 0.84},${h * 0.16} ${w * 0.52},${h * 0.84} ${w * 0.16},${h * 0.84}" fill="${c1}" opacity="0.72" />
        <line x1="${w * 0.5}" y1="${h * 0.16}" x2="${w * 0.5}" y2="${h * 0.84}" stroke="${c2}" strokeWidth="6" />
        <line x1="${w * 0.16}" y1="${h * 0.5}" x2="${w * 0.84}" y2="${h * 0.5}" stroke="${c2}" strokeWidth="6" />
      `;
      break;
    case 5: // Palms / botanical silhouette
      foreground = `
        <path d="M${w * 0.18} ${h} Q ${w * 0.34} ${h * 0.62}, ${w * 0.42} ${h * 0.32}" stroke="#1c1b1a" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M${w * 0.42} ${h * 0.32} Q ${w * 0.15} ${h * 0.26}, ${w * 0.08} ${h * 0.42}" stroke="#1c1b1a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M${w * 0.42} ${h * 0.32} Q ${w * 0.68} ${h * 0.2}, ${w * 0.86} ${h * 0.38}" stroke="#1c1b1a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M${w * 0.42} ${h * 0.32} Q ${w * 0.64} ${h * 0.38}, ${w * 0.78} ${h * 0.56}" stroke="#1c1b1a" strokeWidth="6" fill="none" strokeLinecap="round" />
      `;
      break;
    case 6: // Mountain switchbacks
      foreground = `
        <polygon points="0,${h * 0.78} ${w * 0.34},${h * 0.42} ${w * 0.76},${h * 0.78}" fill="${c1}" />
        <polygon points="${w * 0.28},${h * 0.84} ${w * 0.68},${h * 0.36} ${w},${h * 0.84}" fill="#1c1b1a" opacity="0.6" />
        <rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="${c1}" />
      `;
      break;
    default: // Streetlamp night cafe
      foreground = `
        <rect x="0" y="${h * 0.66}" width="${w}" height="${h * 0.34}" fill="#1c1b1a" opacity="0.72" />
        <rect x="${w * 0.24}" y="${h * 0.38}" width="${w * 0.52}" height="${h * 0.34}" rx="8" fill="${c4}" opacity="0.88" />
        <circle cx="${w * 0.5}" cy="${h * 0.22}" r="18" fill="${c3}" />
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c2}"/>
        <stop offset="58%" stop-color="${c3}"/>
        <stop offset="100%" stop-color="${c1}"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${c4}" opacity="0.82"/>
    ${foreground}
    <rect width="${w}" height="${h}" fill="#1c1b1a" opacity="0.04"/>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
