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
  { id: 'P', char: 'P', d: 'M70.65 113.55L77.15 127.27A5.35 5.35 0 0 1 73.41 134.81A7.59 7.59 0 0 1 65.08 130.79L35.61 72.23A7.92 7.92 0 0 1 39.12 61.6L59.04 51.57A18.95 18.95 0 0 1 70.11 49.72L76.71 50.62A25.69 25.69 0 0 1 98.87 74.01L99.37 80.24A21.56 21.56 0 0 1 90.74 99.28L79.17 107.88 M75.2 95.78L83.91 88.13A7.79 7.79 0 0 0 86.55 82.53L86.7 77.93A14.83 14.83 0 0 0 72.05 62.63L67.7 62.58A14.64 14.64 0 0 0 52.9 76.63A7.18 7.18 0 0 0 53.82 80.45L62.6 96.01' },
  { id: 'L', char: 'L', d: 'M121.18 98.13L156.19 106.03A5.89 5.89 0 0 0 163.12 98.61A7.12 7.12 0 0 0 157.92 93.7L139.45 89.38A12.36 12.36 0 0 1 130.26 74.42L142 26.19A6.11 6.11 0 0 0 136.36 18.64A7.02 7.02 0 0 0 129.18 24.08L115.13 85.15' },
  { id: 'A', char: 'A', d: 'M196.2 120.4L195.29 120.08A6.57 6.57 0 0 1 191.36 111.34L196.8 98.25A5.11 5.11 0 0 1 206.24 98.26L211.63 111.28A6.72 6.72 0 0 1 207.22 120.32L207.12 120.35 M196 132.53L188.5 132.6A5.78 5.78 0 0 0 184.3 134.46L176.78 142.63A3.41 3.41 0 0 1 172.36 143.14A8.8 8.8 0 0 1 169.13 132.6L194.8 68.09A7.21 7.21 0 0 1 208.19 68.09L233.93 132.9A8.16 8.16 0 0 1 229.81 143.3A3.6 3.6 0 0 1 225.49 142.31L219.81 135.34A7.74 7.74 0 0 0 213.76 132.49L207 132.54' },
  { id: 'Y', char: 'Y', d: 'M280.03 103.97L308.62 86.16A5.82 5.82 0 0 1 316.02 87.2A6.75 6.75 0 0 1 314.49 97.5L282.36 116.86A38.83 38.83 0 0 0 269.56 129.4L260.74 143.38A4.62 4.62 0 0 1 257.48 145.49L256.93 145.56A5.8 5.8 0 0 1 250.81 137.47L257.48 122.49A28.84 28.84 0 0 0 259.92 108.99L257.36 67.63A6.56 6.56 0 0 1 263.45 60.68A6.06 6.06 0 0 1 269.93 66.33L272.22 100.79' },
  { id: 'G', char: 'G', d: 'M58.62 211.48L48.68 206.98A5.13 5.13 0 0 1 45.87 200.87L46.02 200.36A6.17 6.17 0 0 1 54.14 196.33L72.95 203.51A8.22 8.22 0 0 1 77.41 214.78L70.23 229.6A22.53 22.53 0 0 1 50.3 242.31L45.95 242.37A27.55 27.55 0 0 1 18.1 217.45A32.82 32.82 0 0 1 20.3 202.12L30.3 177.16A24.96 24.96 0 0 1 52.06 161.51L57.71 161.19A22.68 22.68 0 0 1 78.36 172.03L82.93 179.52A8.1 8.1 0 0 1 84.1 183.29L84.26 186.21A6.38 6.38 0 0 1 77.74 192.94A3.88 3.88 0 0 1 74.44 190.95L68.01 179.39A11.22 11.22 0 0 0 56.81 173.72L52.47 174.26A13.63 13.63 0 0 0 41.48 182.78L31.42 208.26A13.89 13.89 0 0 0 31.93 219.6L33.78 223.28A11.99 11.99 0 0 0 45.19 229.86L48.44 229.67A14.88 14.88 0 0 0 61.51 220.01' },
  { id: 'R', char: 'R', d: 'M108.6 173.22L109.93 188.39A5.37 5.37 0 0 1 105.73 194.1A6.71 6.71 0 0 1 97.64 188.37L89.72 124.72A10.59 10.59 0 0 1 99.53 112.85L121.83 111.36A20.63 20.63 0 0 1 137.21 116.8L142.26 121.47A20.39 20.39 0 0 1 148.76 134.98L149.33 142.99A13.84 13.84 0 0 1 147.19 151.44L138.63 164.82A4.51 4.51 0 0 0 138.9 170.07L147.17 180.48A5.59 5.59 0 0 1 144.14 189.39L143.73 189.49A6.08 6.08 0 0 1 137.98 187.9L122.24 172.25A6.59 6.59 0 0 0 117.13 170.35L115.97 170.43 M106.68 153.07L104.3 136.75A11.15 11.15 0 0 1 115.49 123.98L121.91 124.08A14.44 14.44 0 0 1 136.09 137.36L136.41 141.33A13.24 13.24 0 0 1 127.36 154.97L117.92 158.08' },
  { id: 'O', char: 'O', d: 'M153.7 209.88L144.17 205.55A25.79 25.79 0 0 0 118.62 207.97L95.08 224.6A27.11 27.11 0 0 0 88.07 261.63L89.37 263.61A27.41 27.41 0 0 0 127.97 271.02L152.39 253.95A22.99 22.99 0 0 0 162.21 234.91L162.1 222.16 M142.79 217.64L135.85 216.32A14.03 14.03 0 0 0 125.18 218.63L103.38 233.93A15.96 15.96 0 0 0 97.07 250.86L97.22 251.47A15.45 15.45 0 0 0 120.76 260.59L141.42 246.85A19.04 19.04 0 0 0 149.87 232.37L150.24 227.23' },
  { id: 'U', char: 'U', d: 'M195.32 220.15L202.63 219.48A14.53 14.53 0 0 0 213.9 212.29L237.3 171.84A6.67 6.67 0 0 1 247.33 170.04A5.52 5.52 0 0 1 248.62 176.99L226.33 216.65A30.32 30.32 0 0 1 200.97 232.1L191.24 232.44 M179.53 225.38L174.27 215.7A25.39 25.39 0 0 1 174.53 191L198.07 149.76A6.87 6.87 0 0 1 208.27 147.76A5.85 5.85 0 0 1 209.71 155.33L186.67 194.57A17.6 17.6 0 0 0 184.77 207.76L186.2 213.48' },
  { id: 'N', char: 'N', d: 'M291.01 234.95L249.11 216.95A5.83 5.83 0 0 0 241.3 220.4A8.72 8.72 0 0 0 242.3 228.1L278.6 282.33A6.97 6.97 0 0 0 287.22 284.82A5.84 5.84 0 0 0 289.72 276.26L270.6 247.46A3.88 3.88 0 0 1 275.38 241.77L319.37 260.91A5.76 5.76 0 0 0 327.23 257.12A9.82 9.82 0 0 0 325.89 249.09L289.79 195.42A6.78 6.78 0 0 0 279.57 194.22A5.67 5.67 0 0 0 278.7 201.53L297.16 229.17' },
  { id: 'D', char: 'D', d: 'M280.39 145.16L298.37 131.81A25.56 25.56 0 0 1 332.45 135.07L352.19 156.61A23.11 23.11 0 0 1 357.98 168.65L358.88 174.45A22.35 22.35 0 0 1 352.12 194.18L335.76 209.57A10.28 10.28 0 0 1 320.93 208.8L280.12 161.51 M295.77 148.9L304.74 142.49A14.9 14.9 0 0 1 324.51 144.7L342.49 164.84A15 15 0 0 1 346.22 176.33L346.09 177.59A17.92 17.92 0 0 1 335.6 192.14L333.9 192.9A10.56 10.56 0 0 1 321.54 190.13L296.76 161.12' },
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
          <text x="36" y="108" fill="#f3f3e9" font-family="Impact, Anton, sans-serif" font-size="68" letter-spacing="1">ANTI-BEIGE COPYWRITER</text>
          <circle cx="904" cy="81" r="34" fill="#1c1b1a"/>
        </svg>`),
      },
      {
        id: 'lb-2',
        title: 'BUILD IN PUBLIC',
        sub: 'Hand-annotated dark header',
        src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="162" viewBox="0 0 960 162">
          <rect width="960" height="162" fill="#1c1b1a"/>
          <text x="36" y="108" fill="#f2a900" font-family="Impact, Anton, sans-serif" font-size="68" letter-spacing="1">BUILD IN PUBLIC · SHIP FAST</text>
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
