export interface NeonLetter {
  id: string;
  char: string;
  d: string;
}

export interface ScatterPhoto {
  id: string;
  label: string;
  src: string;
  x: number;
  y: number;
  r: number;
  col4Row?: number;
}

export interface AlbumCard {
  id: string;
  title: string;
  sub: string;
  src: string;
}

export interface AlbumDeckConfig {
  id: 'plane-ads' | 'postcards' | 'posters' | 'things-i-make' | 'linkedin-banners';
  sectionId: string;
  aspect: number;
  widthDesktop: number;
  widthMobile: number;
  cards: AlbumCard[];
}

// Custom hand-bent scattered neon tube paths inside viewBox="0 0 377.2 304.2"
export const NEON_LETTERS: NeonLetter[] = [
  // Top row arching: P L A Y
  { id: 'P', char: 'P', d: 'M34 114 V38 C34 22 68 22 68 46 C68 70 34 72 34 72' },
  { id: 'L', char: 'L', d: 'M116 24 V92 H152' },
  { id: 'A', char: 'A', d: 'M188 102 L212 24 L236 102 M197 74 H227' },
  { id: 'Y', char: 'Y', d: 'M278 36 L304 82 L332 36 M304 82 V128' },
  // Middle left: G R
  { id: 'G', char: 'G', d: 'M98 148 C70 128 38 148 38 184 C38 220 72 232 98 212 V186 H74' },
  { id: 'R', char: 'R', d: 'M132 230 V150 C132 136 170 136 170 162 C170 184 134 188 134 188 L172 230' },
  // Bottom cluster: O U N D
  { id: 'O', char: 'O', d: 'M106 236 C82 236 74 278 102 284 C130 290 138 240 106 236 Z' },
  { id: 'U', char: 'U', d: 'M162 204 V258 C162 282 204 282 204 258 V204' },
  { id: 'N', char: 'N', d: 'M232 282 V204 L276 282 V204' },
  { id: 'D', char: 'D', d: 'M304 278 V198 C344 198 352 278 304 278 Z' },
];

const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const SCATTER_PHOTOS: ScatterPhoto[] = Array.from({ length: 12 }, (_, i) => {
  const palettes: [string, string, string][] = [
    ['#d9a834', '#2c4228', '#f3f3e9'],
    ['#c99626', '#425b32', '#e33529'],
    ['#e4b948', '#233322', '#f4ced3'],
    ['#b88824', '#1f2e1f', '#afd8fb'],
  ];
  const [sky, leaf, accent] = palettes[i % palettes.length];
  const seed = i + 1;
  const rx = ((Math.sin(seed * 9.7) * 100) % 10);
  const ry = ((Math.cos(seed * 6.3) * 100) % 10);
  const rr = ((Math.sin(seed * 3.9) * 10) % 1.5);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="550" viewBox="0 0 440 550">
    <defs>
      <linearGradient id="s${i}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8ecae6"/>
        <stop offset="55%" stop-color="${sky}"/>
        <stop offset="100%" stop-color="${leaf}"/>
      </linearGradient>
    </defs>
    <rect width="440" height="550" fill="url(#s${i})"/>
    <circle cx="${100 + ((i * 53) % 240)}" cy="${130 + ((i * 37) % 120)}" r="${38 + (i % 16)}" fill="#f2a900" opacity="0.9"/>
    <circle cx="${100 + ((i * 53) % 240)}" cy="${130 + ((i * 37) % 120)}" r="16" fill="#3a2618"/>
    <ellipse cx="220" cy="245" rx="44" ry="52" fill="#d99d74"/>
    <path d="M168 232 C164 176 276 176 272 232 C264 196 176 196 168 232 Z" fill="#1c1b1a"/>
    <path d="M138 550 C148 345 292 345 302 550 Z" fill="${accent}" opacity="0.92"/>
    <circle cx="340" cy="410" r="34" fill="#f2a900"/>
    <circle cx="340" cy="410" r="14" fill="#3a2618"/>
    <circle cx="96" cy="442" r="28" fill="#f2a900"/>
    <circle cx="96" cy="442" r="11" fill="#3a2618"/>
  </svg>`;

  return {
    id: `sg-${i + 1}`,
    label: `Portrait ${i + 1} in sunflower field, shot on iPhone 14`,
    src: svgUri(svg),
    x: Number(rx.toFixed(1)),
    y: Number(ry.toFixed(1)),
    r: Number(rr.toFixed(2)),
    col4Row: i >= 9 ? i - 8 : undefined,
  };
});

export const CANVA_COVER_URI = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#121110"/>
  <rect x="44" y="42" width="872" height="456" rx="14" fill="#1e1c1a" stroke="#444" stroke-width="2"/>
  <text x="86" y="130" fill="#a09c92" font-family="Geist Mono, monospace" font-size="18" letter-spacing="4">DIRECTOR &amp; WRITER PORTFOLIO</text>
  <text x="86" y="290" fill="#f3f3e9" font-family="Impact, Anton, sans-serif" font-size="112" letter-spacing="2">LET'S GET</text>
  <text x="86" y="405" fill="#e33529" font-family="Impact, Anton, sans-serif" font-size="112" letter-spacing="2">TO WORK.</text>
  <circle cx="760" cy="270" r="108" fill="#f2a900" opacity="0.9"/>
  <path d="M685 370 C705 270 815 270 835 370" fill="#1c1b1a"/>
</svg>`);

export const AMRAK_CREDITS_URI = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <radialGradient id="am" cx="50%" cy="45%" r="60%">
      <stop offset="0%" stop-color="#c97b2d" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#0b0908"/>
    </radialGradient>
  </defs>
  <rect width="800" height="450" fill="url(#am)"/>
  <text x="400" y="195" text-anchor="middle" fill="#d9c6a3" opacity="0.4" font-family="Geist Mono, monospace" font-size="18" letter-spacing="6">AMRAK · A SHORT FILM</text>
  <text x="400" y="250" text-anchor="middle" fill="#f3f3e9" font-family="Geist Mono, monospace" font-size="22" letter-spacing="3">SUBTITLES : PRINCE</text>
</svg>`);

export const AEGISUB_DESK_URI = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <rect width="800" height="450" fill="#211f1d"/>
  <rect x="65" y="55" width="670" height="340" rx="14" fill="#141312" stroke="#55524d" stroke-width="4"/>
  <!-- Left Window: Aegisub Audio Waveform & Subtitle Lines -->
  <rect x="85" y="75" width="380" height="300" rx="6" fill="#232933"/>
  <path d="M98 165 L128 125 L155 188 L185 110 L215 178 L245 130 L275 180 L310 120 L345 175 L385 140 L440 165" stroke="#afd8fb" stroke-width="3" fill="none"/>
  <rect x="98" y="210" width="354" height="24" rx="3" fill="#e33529" opacity="0.85"/>
  <rect x="98" y="244" width="354" height="22" rx="3" fill="#3a424e"/>
  <rect x="98" y="276" width="354" height="22" rx="3" fill="#3a424e"/>
  <rect x="98" y="308" width="354" height="22" rx="3" fill="#3a424e"/>
  <!-- Right Window: Google Docs Transcript -->
  <rect x="480" y="75" width="235" height="300" rx="6" fill="#f3f3e9"/>
  <rect x="502" y="102" width="160" height="14" rx="3" fill="#1c1b1a"/>
  <rect x="502" y="134" width="185" height="9" rx="2" fill="#6b6862" opacity="0.5"/>
  <rect x="502" y="156" width="170" height="9" rx="2" fill="#6b6862" opacity="0.5"/>
  <rect x="502" y="178" width="190" height="9" rx="2" fill="#6b6862" opacity="0.5"/>
  <rect x="502" y="210" width="145" height="9" rx="2" fill="#e33529" opacity="0.75"/>
</svg>`);

const escapeXml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

function makeDeckSvg(w: number, h: number, bg: string, fg: string, accent: string, title: string, sub: string, idx: number) {
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <circle cx="${Math.round(w * 0.82)}" cy="${Math.round(h * 0.22)}" r="${Math.round(Math.min(w, h) * 0.16)}" fill="${accent}" opacity="0.88"/>
    <text x="${Math.round(w * 0.08)}" y="${Math.round(h * 0.16)}" fill="${fg}" opacity="0.72" font-family="Geist Mono, monospace" font-size="${Math.max(13, Math.round(h * 0.045))}">0${idx + 1}</text>
    <text x="${Math.round(w * 0.08)}" y="${Math.round(h * 0.62)}" fill="${fg}" font-family="Impact, Anton, sans-serif" font-size="${Math.max(26, Math.round(h * 0.11))}">${escapeXml(title)}</text>
    <text x="${Math.round(w * 0.08)}" y="${Math.round(h * 0.78)}" fill="${fg}" opacity="0.86" font-family="Geist, sans-serif" font-size="${Math.max(13, Math.round(h * 0.048))}">${escapeXml(sub)}</text>
  </svg>`);
}

export const ALBUM_DECKS: AlbumDeckConfig[] = [
  {
    id: 'plane-ads',
    sectionId: 'pg-ads',
    aspect: 1,
    widthDesktop: 400,
    widthMobile: 250,
    cards: [
      { id: 'pa-1', title: 'AIR-GAPPED', sub: 'Zero external calls. Full velocity.', src: makeDeckSvg(400, 400, '#1c1b1a', '#f3f3e9', '#e33529', 'AIR-GAPPED', 'Full speed behind your firewall.', 0) },
      { id: 'pa-2', title: 'BEHIND THE WALL', sub: 'Your data never leaves your VPC.', src: makeDeckSvg(400, 400, '#e33529', '#f3f3e9', '#f2a900', 'ZERO LEAKS', 'Built for regulated teams.', 1) },
      { id: 'pa-3', title: 'SELF-HOSTED', sub: 'Deploy in 4 minutes offline.', src: makeDeckSvg(400, 400, '#2b52d9', '#f3f3e9', '#afd8fb', 'OWN YOUR STACK', 'Deploy anywhere you trust.', 2) },
      { id: 'pa-4', title: 'NO CLOUD TAX', sub: 'Compliance without bloat.', src: makeDeckSvg(400, 400, '#f2a900', '#1c1b1a', '#1c1b1a', 'NO BLOAT', 'Compliance minus chaos.', 3) },
      { id: 'pa-5', title: 'SOVEREIGN', sub: 'Built for high-security engineering.', src: makeDeckSvg(400, 400, '#f3f3e9', '#1c1b1a', '#e33529', 'SOVEREIGN', 'Keep every ticket local.', 4) },
      { id: 'pa-6', title: 'SHIP SECURE', sub: 'Plane Air-Gapped Edition.', src: makeDeckSvg(400, 400, '#264653', '#f3f3e9', '#e33529', 'SHIP SAFE', 'Plane Air-Gapped Edition.', 5) },
    ],
  },
  {
    id: 'posters',
    sectionId: 'pg-posters',
    aspect: 0.7725,
    widthDesktop: 309,
    widthMobile: 193,
    cards: [
      { id: 'po-1', title: 'GARAGE SALE', sub: 'Sunday 9am · Filter coffee free', src: makeDeckSvg(309, 400, '#e33529', '#f3f3e9', '#f2a900', 'GARAGE SALE', 'Sunday 9am · Free filter coffee', 0) },
      { id: 'po-2', title: 'LOST CAT', sub: 'Answers to Biscuit & tuna cans', src: makeDeckSvg(309, 400, '#f2a900', '#1c1b1a', '#e33529', 'LOST CAT', 'Answers to Biscuit & tuna', 1) },
      { id: 'po-3', title: 'FILM CLUB', sub: 'Rooftop screening at 8pm', src: makeDeckSvg(309, 400, '#1c1b1a', '#f4ced3', '#e33529', 'FILM CLUB', 'Bring a cushion & opinions', 2) },
      { id: 'po-4', title: 'POTLUCK', sub: 'Homemade dishes only', src: makeDeckSvg(309, 400, '#2b52d9', '#f3f3e9', '#f2a900', 'POTLUCK', 'No store-bought samosas', 3) },
    ],
  },
  {
    id: 'postcards',
    sectionId: 'pg-postcards',
    aspect: 0.6708,
    widthDesktop: 268.5,
    widthMobile: 167.6,
    cards: [
      { id: 'pc-1', title: 'STOP FORCE FITTING', sub: 'Switch to Plane', src: makeDeckSvg(269, 400, '#e33529', '#f3f3e9', '#1c1b1a', 'STOP FORCE', 'Switch to Plane.', 0) },
      { id: 'pc-2', title: 'EXIT THE MAZE', sub: '42 tabs -> 1 clean workspace', src: makeDeckSvg(269, 400, '#1c1b1a', '#f3f3e9', '#e33529', 'EXIT MAZE', '1 clean workspace.', 1) },
      { id: 'pc-3', title: 'LESS TICKET TAX', sub: 'More actual shipping', src: makeDeckSvg(269, 400, '#f2a900', '#1c1b1a', '#e33529', 'TICKET TAX', 'Fewer status meetings.', 2) },
      { id: 'pc-4', title: 'BYE BLOAT', sub: 'Velocity without hangover', src: makeDeckSvg(269, 400, '#2b52d9', '#f3f3e9', '#f2a900', 'BYE BLOAT', 'Fast keyboard flow.', 3) },
      { id: 'pc-5', title: 'OPEN SOURCE', sub: 'Built for builders', src: makeDeckSvg(269, 400, '#f4ced3', '#1c1b1a', '#e33529', 'OPEN SOUL', 'Built for builders.', 4) },
      { id: 'pc-6', title: 'SHIP FRIDAY', sub: 'Tools that stay out of the way', src: makeDeckSvg(269, 400, '#2e5945', '#f3f3e9', '#f2a900', 'FRIDAYS', 'Ship with confidence.', 5) },
      { id: 'pc-7', title: 'CMD + K', sub: 'Everything in 2 keystrokes', src: makeDeckSvg(269, 400, '#afd8fb', '#1c1b1a', '#2b52d9', 'CMD + K', '2 keystrokes away.', 6) },
      { id: 'pc-8', title: 'UNAPPROVED :P', sub: 'Favorite rejected pitch', src: makeDeckSvg(269, 400, '#1c1b1a', '#f4ced3', '#e33529', 'DIRECTOR CUT', 'Didn’t get approved :P', 7) },
    ],
  },
  {
    id: 'things-i-make',
    sectionId: 'pg-hobbies',
    aspect: 1,
    widthDesktop: 400,
    widthMobile: 250,
    cards: Array.from({ length: 11 }, (_, i) => {
      const titles = [
        'GOUACHE STUDY', 'LINOCUT PRINT', 'CLAY MUG', '8-PAGE ZINE', 'WAX STAMP',
        'INK SKETCH', 'POSTCARD COLLAGE', 'WATERCOLOR', 'BLOCK PRINT', 'ORIGAMI', 'DOODLE LOG',
      ];
      const bgs = ['#c65c42', '#1c1b1a', '#d6c7b2', '#f4ced3', '#3c7a79', '#2b52d9'];
      const fgs = ['#f3f3e9', '#e33529', '#1c1b1a', '#1c1b1a', '#f3f3e9', '#f3f3e9'];
      return {
        id: `hm-${i + 1}`,
        title: titles[i],
        sub: `Handmade analog experiment #${i + 1}`,
        src: makeDeckSvg(400, 400, bgs[i % bgs.length], fgs[i % fgs.length], '#f2a900', titles[i], `Analog studio #${i + 1}`, i),
      };
    }),
  },
  {
    id: 'linkedin-banners',
    sectionId: 'pg-banners',
    aspect: 5.906,
    widthDesktop: 960.6,
    widthMobile: 294.3,
    cards: [
      {
        id: 'lb-1',
        title: 'ANTI-BEIGE COPYWRITER',
        sub: '2256 × 382 typographic header',
        src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="162" viewBox="0 0 960 162">
          <rect width="960" height="162" fill="#e33529"/>
          <text x="40" y="112" fill="#f3f3e9" font-family="Impact, Anton, sans-serif" font-size="84">ANTI-BEIGE COPYWRITER</text>
          <circle cx="888" cy="81" r="42" fill="#1c1b1a"/>
        </svg>`),
      },
      {
        id: 'lb-2',
        title: 'BUILD IN PUBLIC',
        sub: 'Hand-annotated dark header',
        src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="162" viewBox="0 0 960 162">
          <rect width="960" height="162" fill="#1c1b1a"/>
          <text x="40" y="112" fill="#f2a900" font-family="Impact, Anton, sans-serif" font-size="84">BUILD IN PUBLIC · SHIP FAST</text>
        </svg>`),
      },
      {
        id: 'lb-3',
        title: 'STORYTELLER MODE',
        sub: 'Swiss grid + mono index',
        src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="162" viewBox="0 0 960 162">
          <rect width="960" height="162" fill="#afd8fb"/>
          <text x="40" y="112" fill="#1c1b1a" font-family="Impact, Anton, sans-serif" font-size="84">AGENCY + OBSESSION</text>
        </svg>`),
      },
    ],
  },
];

export const BASKETBALL_SECTIONS = [
  { id: 'pg-short-film', label: 'short film', thumb: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="42"><rect width="64" height="42" fill="#2d221c"/><circle cx="32" cy="21" r="10" fill="#e33529"/></svg>`) },
  { id: 'pg-photography', label: 'photography', thumb: SCATTER_PHOTOS[0].src },
  { id: 'pg-canva', label: 'portfolio design', thumb: CANVA_COVER_URI },
  { id: 'pg-ads', label: 'advertisements', thumb: ALBUM_DECKS[0].cards[0].src },
  { id: 'pg-posters', label: 'posters', thumb: ALBUM_DECKS[1].cards[0].src },
  { id: 'pg-hobbies', label: 'analog hobbies', thumb: ALBUM_DECKS[3].cards[0].src },
  { id: 'pg-banners', label: 'linkedin banners', thumb: ALBUM_DECKS[4].cards[0].src },
  { id: 'pg-subtitles', label: 'subtitles', thumb: AMRAK_CREDITS_URI },
];
