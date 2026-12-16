const toSvgUri = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

const escapeXml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/* =========================================================
   1. TEXTURES (WOOD FRAME, CORKBOARD GRAIN, COTTON PAPER)
   ========================================================= */
export const WOOD_FRAME_URI = toSvgUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="wd" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#c69c6d"/>
      <stop offset="50%" stop-color="#9b6e3f"/>
      <stop offset="100%" stop-color="#764e27"/>
    </linearGradient>
    <filter id="wg">
      <feTurbulence type="fractalNoise" baseFrequency="0.08 0.48" numOctaves="3" seed="5"/>
      <feColorMatrix type="matrix" values="0.16 0 0 0 0  0.1 0 0 0 0  0.04 0 0 0 0  0 0 0 0.45 0"/>
    </filter>
  </defs>
  <rect width="96" height="96" fill="url(#wd)"/>
  <rect width="96" height="96" filter="url(#wg)"/>
  <path d="M0 0 L22 22 M96 0 L74 22 M0 96 L22 74 M96 96 L74 74" stroke="#533217" stroke-width="1.4" opacity="0.65"/>
</svg>`);

export const CORK_TEXTURE_URI = toSvgUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
  <defs>
    <filter id="ck" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" seed="11" result="n"/>
      <feColorMatrix type="matrix" values="0.24 0 0 0 0.56  0.15 0 0 0 0.36  0.07 0 0 0 0.19  0 0 0 1 0" in="n"/>
    </filter>
  </defs>
  <rect width="420" height="420" fill="#ac773f"/>
  <rect width="420" height="420" filter="url(#ck)" opacity="0.78"/>
  <g fill="#7c4e24" opacity="0.22">
    <circle cx="24" cy="40" r="2.2"/><circle cx="88" cy="19" r="1.8"/><circle cx="144" cy="72" r="2.6"/>
    <circle cx="212" cy="34" r="1.6"/><circle cx="284" cy="68" r="2.1"/><circle cx="52" cy="134" r="2.5"/>
    <circle cx="122" cy="168" r="1.9"/><circle cx="188" cy="140" r="2.4"/><circle cx="268" cy="186" r="1.7"/>
    <circle cx="42" cy="244" r="2.1"/><circle cx="154" cy="272" r="2.8"/><circle cx="242" cy="252" r="2"/>
    <circle cx="348" cy="122" r="2.3"/><circle cx="380" cy="304" r="2.5"/><circle cx="310" cy="382" r="1.9"/>
  </g>
</svg>`);

export const COTTON_PAPER_URI = toSvgUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <filter id="cp">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.96  0 0 0 0 0.94  0 0 0 0 0.89  0 0 0 0.35 0"/>
    </filter>
  </defs>
  <rect width="240" height="240" fill="#f4f0e5"/>
  <rect width="240" height="240" filter="url(#cp)"/>
</svg>`);

/* =========================================================
   2. CORKBOARD POLAROIDS, STICKERS & CUSTOM HANDWRITTEN NOTES
   ========================================================= */
export function getCorkPhotoSvgUri(slotKey: string, title: string): string {
  switch (slotKey) {
    case 'bike-ride':
    case 'cb-1':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a8cde0"/><stop offset="100%" stop-color="#e9dfd0"/></linearGradient></defs>
        <rect width="320" height="260" fill="url(#g1)"/>
        <path d="M0 165 L75 96 L155 142 L238 82 L320 138 L320 260 L0 260 Z" fill="#6b5d4f"/>
        <path d="M0 198 L95 148 L190 184 L285 136 L320 160 L320 260 L0 260 Z" fill="#8b7965"/>
        <path d="M128 260 L158 175 L176 175 L218 260 Z" fill="#2d2b2a"/>
        <circle cx="164" cy="146" r="14" fill="#1c1b1a"/>
        <rect x="148" y="160" width="32" height="36" rx="8" fill="#e33529"/>
        <circle cx="164" cy="216" r="16" fill="#111" stroke="#c8c2b4" stroke-width="4"/>
      </svg>`);

    case 'ted-x':
    case 'cb-2':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#141112"/>
        <radialGradient id="spot" cx="50%" cy="30%" r="60%"><stop offset="0%" stop-color="#e33529" stop-opacity="0.62"/><stop offset="100%" stop-color="#141112" stop-opacity="0"/></radialGradient>
        <rect width="320" height="260" fill="url(#spot)"/>
        <circle cx="160" cy="236" r="120" fill="#241515"/>
        <text x="26" y="48" fill="#e33529" font-family="Anton, sans-serif" font-size="30" letter-spacing="2">TEDx</text>
        <circle cx="160" cy="96" r="24" fill="#d9a17a"/>
        <path d="M134 90 C134 68, 186 68, 186 90" fill="#1c1b1a"/>
        <path d="M122 220 C126 144, 194 144, 198 220 Z" fill="#f3f3e9"/>
        <path d="M168 122 L176 112" stroke="#1c1b1a" stroke-width="4" stroke-linecap="round"/>
      </svg>`);

    case 'first-solo-trip':
    case 'cb-3':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#89bce0"/>
        <ellipse cx="75" cy="52" rx="48" ry="18" fill="#ffffff" opacity="0.72"/>
        <ellipse cx="235" cy="66" rx="54" ry="20" fill="#ffffff" opacity="0.65"/>
        <rect y="128" width="320" height="58" fill="#236b8e"/>
        <path d="M0 176 Q80 164 160 176 T320 174 L320 260 L0 260 Z" fill="#e6cfa8"/>
        <path d="M0 178 Q80 168 160 179 T320 177" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.85"/>
        <circle cx="176" cy="134" r="20" fill="#cfa07a"/>
        <path d="M150 232 C154 164, 198 164, 202 232 Z" fill="#e33529"/>
      </svg>`);

    case 'bir-billing':
    case 'cb-4':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#86b7d4"/>
        <path d="M0 170 L90 95 L180 148 L275 84 L320 120 L320 260 L0 260 Z" fill="#3b5e3c"/>
        <rect x="64" y="106" width="184" height="114" fill="#f6f4ed" stroke="#d9d5ca" stroke-width="2"/>
        <polygon points="52,110 156,56 260,110" fill="#2b52d9"/>
        <rect x="92" y="132" width="34" height="40" fill="#3a6bc9" stroke="#f6f4ed" stroke-width="3"/>
        <rect x="184" y="132" width="34" height="40" fill="#3a6bc9" stroke="#f6f4ed" stroke-width="3"/>
        <rect x="138" y="156" width="34" height="64" fill="#6b4423"/>
        <rect y="220" width="320" height="40" fill="#516c44"/>
      </svg>`);

    case 'tattoo':
    case 'cb-5':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#3d2415"/>
        <radialGradient id="amb" cx="55%" cy="45%" r="55%"><stop offset="0%" stop-color="#f2a900" stop-opacity="0.65"/><stop offset="100%" stop-color="#2b170c" stop-opacity="0"/></radialGradient>
        <rect width="320" height="260" fill="url(#amb)"/>
        <path d="M98 260 C96 150, 128 60, 186 58 C236 56, 250 148, 242 260 Z" fill="#d39b74"/>
        <g transform="translate(172 138)" stroke="#1c1b1a" stroke-width="2.2" fill="none">
          <circle cx="0" cy="0" r="14"/>
          <path d="M-22 22 L22 -22 M-18 -14 Q0 -30 18 -14"/>
          <circle cx="-16" cy="-16" r="2.5" fill="#1c1b1a"/>
        </g>
      </svg>`);

    case 'painting':
    case 'cb-6':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#efe2cc"/>
        <rect y="148" width="320" height="112" fill="#8b5a2b"/>
        <rect x="52" y="72" width="128" height="148" rx="3" fill="#ffffff" stroke="#d5cfc2" stroke-width="3" transform="rotate(-6 116 146)"/>
        <circle cx="104" cy="128" r="26" fill="#e33529" opacity="0.82"/>
        <circle cx="132" cy="156" r="18" fill="#f2a900" opacity="0.86"/>
        <circle cx="244" cy="186" r="34" fill="#d9d5cc"/>
        <circle cx="232" cy="176" r="7" fill="#e33529"/><circle cx="256" cy="182" r="7" fill="#2b52d9"/><circle cx="242" cy="198" r="7" fill="#f2a900"/>
        <path d="M270 30 Q220 55 245 105 Q290 78 270 30 Z" fill="#3a7d44"/>
      </svg>`);

    case 'jaisalmer':
    case 'cb-7':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <defs><linearGradient id="ds" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#28588f"/><stop offset="68%" stop-color="#7eb3dc"/><stop offset="100%" stop-color="#f2d59c"/></linearGradient></defs>
        <rect width="320" height="260" fill="url(#ds)"/>
        <circle cx="62" cy="44" r="2" fill="#fff"/><circle cx="244" cy="36" r="2" fill="#fff"/>
        <path d="M180 34 L245 70" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
        <path d="M0 165 Q95 128 195 170 T320 158 L320 260 L0 260 Z" fill="#dfae63"/>
        <path d="M0 202 Q130 168 320 212 L320 260 L0 260 Z" fill="#c79144"/>
        <circle cx="176" cy="158" r="7" fill="#1c1b1a"/><path d="M170 185 L176 165 L182 185" stroke="#1c1b1a" stroke-width="5" stroke-linecap="round"/>
      </svg>`);

    case 'prashar-trek':
    case 'cb-8':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#a8c9e8"/>
        <polygon points="0,260 0,130 160,72 320,164 320,260" fill="#f7f9fb"/>
        <path d="M160 72 L195 140 L125 140 Z" fill="#d7e6f4"/>
        <circle cx="160" cy="116" r="18" fill="#1c1b1a"/>
        <path d="M126 210 C126 136, 194 136, 194 210 Z" fill="#6d3b91"/>
        <rect x="120" y="142" width="18" height="44" rx="5" fill="#323036"/>
      </svg>`);

    case 'lakshadweep':
    case 'cb-9':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#9bd4ed"/>
        <rect y="128" width="320" height="84" fill="#169fb8"/>
        <path d="M0 204 Q160 188 320 210 L320 260 L0 260 Z" fill="#efe4cc"/>
        <path d="M44 226 Q62 128 84 62" stroke="#6b4b2d" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M84 62 Q40 42 18 76 M84 62 Q68 22 98 20 M84 62 Q132 34 152 68 M84 62 Q128 82 142 114" stroke="#2d7a46" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M210 156 L262 156 L252 170 L218 170 Z" fill="#f3f3e9"/>
      </svg>`);

    case 'himachal':
    case 'cb-10':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#6f90b0"/>
        <path d="M0 132 L78 52 L162 118 L244 44 L320 112 L320 260 L0 260 Z" fill="#374b5f"/>
        <ellipse cx="100" cy="146" rx="115" ry="26" fill="#f4f6f8" opacity="0.88"/>
        <ellipse cx="235" cy="158" rx="120" ry="24" fill="#f4f6f8" opacity="0.82"/>
        <polygon points="40,210 92,182 144,210" fill="#a84332"/>
        <rect x="52" y="210" width="80" height="44" fill="#e6dec8"/>
      </svg>`);

    case 'me-clicking-you':
    case 'cb-11':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f28c38"/><stop offset="100%" stop-color="#f7d08a"/></linearGradient></defs>
        <rect width="320" height="260" fill="url(#sun)"/>
        <rect y="142" width="320" height="118" fill="#465f7a"/>
        <circle cx="160" cy="96" r="24" fill="#d9a17a"/>
        <path d="M118 260 C122 146, 198 146, 202 260 Z" fill="#c9362d"/>
        <rect x="134" y="136" width="52" height="32" rx="4" fill="#f2a900" stroke="#1c1b1a" stroke-width="3"/>
        <circle cx="160" cy="152" r="10" fill="#1c1b1a"/>
      </svg>`);

    case 'scuba':
    case 'cb-12':
    case 'cb-13':
    default:
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#85c4e6"/>
        <rect y="118" width="320" height="84" fill="#17789e"/>
        <rect y="198" width="320" height="62" fill="#e8d8b7"/>
        <circle cx="168" cy="108" r="22" fill="#cda07a"/>
        <rect x="130" y="128" width="24" height="68" rx="10" fill="#f2a900" stroke="#1c1b1a" stroke-width="3"/>
        <path d="M150 250 C152 150, 204 150, 206 250 Z" fill="#1b3a4b"/>
        <text x="160" y="42" text-anchor="middle" fill="#1c1b1a" font-family="Geist Mono, monospace" font-size="13">${escapeXml(title)}</text>
      </svg>`);
  }
}

export function getCorkStickerSvgUri(slotKey: string): string {
  switch (slotKey) {
    case 'backpack':
    case 'cb-s1':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 200">
        <rect x="28" y="34" width="124" height="144" rx="28" fill="#f7f5ee" stroke="#d8d4ca" stroke-width="5"/>
        <rect x="44" y="48" width="92" height="114" rx="22" fill="#3a6b43"/>
        <rect x="56" y="102" width="68" height="44" rx="10" fill="#294e30"/>
        <path d="M64 48 C64 26, 116 26, 116 48" stroke="#1c1b1a" stroke-width="6" fill="none"/>
        <rect x="128" y="88" width="16" height="42" rx="6" fill="#2b52d9"/>
      </svg>`);

    case 'la-moka':
    case 'cb-s-moka':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="68" fill="#f5efe2" stroke="#e33529" stroke-width="4" stroke-dasharray="10 4"/>
        <circle cx="75" cy="75" r="56" fill="none" stroke="#1c1b1a" stroke-width="1.5"/>
        <text x="75" y="66" text-anchor="middle" fill="#e33529" font-family="Pirata One, Georgia, serif" font-size="25">La Moka</text>
        <text x="75" y="92" text-anchor="middle" fill="#1c1b1a" font-family="Geist Mono, monospace" font-size="9.5" letter-spacing="2">ROASTERS</text>
        <path d="M44 108 H106" stroke="#1c1b1a" stroke-width="1.5"/>
      </svg>`);

    case 'plot-star':
    case 'cb-s2':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <polygon points="100,12 126,70 188,74 140,116 156,178 100,144 44,178 60,116 12,74 74,70" fill="#e33529" stroke="#f7f5ee" stroke-width="10" stroke-linejoin="round"/>
        <text x="100" y="96" text-anchor="middle" fill="#f3f3e9" font-family="Anton, sans-serif" font-size="16" letter-spacing="1">DO IT FOR</text>
        <text x="100" y="118" text-anchor="middle" fill="#f3f3e9" font-family="Anton, sans-serif" font-size="16" letter-spacing="1">THE PLOT</text>
      </svg>`);

    case 'brave-enough':
    case 'cb-s3':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120">
        <rect x="8" y="12" width="244" height="96" rx="48" fill="#afd8fb" stroke="#f7f5ee" stroke-width="8" transform="rotate(-3 130 60)"/>
        <text x="130" y="54" text-anchor="middle" fill="#1c1b1a" font-family="Anton, sans-serif" font-size="21" letter-spacing="0.5" transform="rotate(-3 130 60)">BRAVE ENOUGH</text>
        <text x="130" y="80" text-anchor="middle" fill="#e33529" font-family="Anton, sans-serif" font-size="18" letter-spacing="0.5" transform="rotate(-3 130 60)">TO BE BAD AT NEW THINGS</text>
      </svg>`);

    case 'plant':
    case 'cb-s4':
    default:
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 190">
        <path d="M52 120 L108 120 L98 176 L62 176 Z" fill="#c98e54" stroke="#f7f5ee" stroke-width="8"/>
        <path d="M80 120 C68 85, 36 88, 28 118 M80 120 C94 82, 126 88, 134 124 M80 118 C75 68, 86 42, 80 24" stroke="#2f6e3e" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="28" cy="122" rx="16" ry="11" fill="#439655" transform="rotate(-24 28 122)"/>
        <ellipse cx="134" cy="126" rx="16" ry="11" fill="#3a854b" transform="rotate(24 134 126)"/>
        <ellipse cx="58" cy="76" rx="18" ry="12" fill="#4fa862" transform="rotate(-32 58 76)"/>
        <ellipse cx="102" cy="74" rx="18" ry="12" fill="#3d8a4f" transform="rotate(28 102 74)"/>
        <ellipse cx="80" cy="30" rx="15" ry="11" fill="#57b56b"/>
      </svg>`);
  }
}

export interface CorkNoteSpec {
  id: string;
  className: string;
  lines: string[];
  accent?: string;
  bg?: string;
}

export const CORK_NOTE_SPECS: Record<string, CorkNoteSpec[]> = {
  'bike-ride': [
    { id: 'cork-bike-note', className: 'cork-bike-note', lines: ['rode an Activa', 'from Manali to', 'Sarchu & back.'] },
  ],
  'ted-x': [
    { id: 'cork-tedx-note', className: 'cork-tedx-note', lines: ['my BIGGEST win in UNI.', 'realised my POTENTIAL.'] },
  ],
  'first-solo-trip': [
    { id: 'cork-trip-label', className: 'cork-trip-label', lines: ['my first solo trip.', '[2019]'], accent: '#e33529' },
  ],
  'bir-billing': [
    { id: 'cork-bnb-note', className: 'cork-bnb-note', lines: ['Volunteered in a BnB', 'for a month in Himachal.'] },
  ],
  tattoo: [
    { id: 'cork-tattoo-note', className: 'cork-tattoo-note', lines: ['tattoos that', 'mean something!!', 'ask me :)'] },
  ],
  painting: [
    { id: 'cork-painting-note', className: 'cork-painting-note', lines: ['picked up art classes in', 'a quaint village in Vietnam.'] },
  ],
  jaisalmer: [
    { id: 'cork-desert-top', className: 'cork-desert-label cork-desert-label--top', lines: ['slept in a desert'] },
    { id: 'cork-desert-bottom', className: 'cork-desert-label cork-desert-label--bottom', lines: ['and saw shooting stars'] },
  ],
  'prashar-trek': [
    { id: 'cork-snow-note', className: 'cork-snow-note', lines: ['my first SNOW TREK!', 'circa 2018'] },
  ],
  lakshadweep: [
    { id: 'cork-island-note', className: 'cork-island-note', lines: ['lived on an island', 'for 10 days with', 'zero phone signal!'] },
  ],
  himachal: [
    { id: 'cork-manali-note', className: 'cork-manali-note', lines: ['lived in MANALI', 'for 3 months. 2021.'] },
  ],
  'me-clicking-you': [
    { id: 'cork-film-note', className: 'cork-film-note', lines: ['OBSESSEDD with film', 'photography recently.'] },
  ],
  scuba: [
    { id: 'cork-scuba-note', className: 'cork-scuba-note', lines: ['CERTIFIED OPEN', 'WATER DIVER!'], bg: '#afd8fb', accent: '#1c1b1a' },
  ],
};

export function getCorkNotePaperSvgUri(lines: string[], accent = '#2e2925', bg = '#f5f0e2'): string {
  const h = Math.max(66, 26 + lines.length * 26);
  const w = 260;
  const textEls = lines
    .map(
      (line, idx) =>
        `<text x="14" y="${30 + idx * 25}" fill="${escapeXml(accent)}" font-family="Caveat, Patrick Hand, cursive" font-size="22" font-weight="700">${escapeXml(line)}</text>`
    )
    .join('');

  return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
    <polygon points="3,4 ${w - 4},2 ${w - 2},${h - 3} 4,${h - 1}" fill="${escapeXml(bg)}" stroke="#ddd6c5" stroke-width="2"/>
    ${textEls}
  </svg>`);
}

/* =========================================================
   3. 7 CINEMA MUSEUM POSTERS (Matching --ar ratios & titles)
   ========================================================= */
export function getFilmPosterSvgUri(id: string, title: string): string {
  switch (id) {
    case 'truman':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
        <defs><linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8ec0e4"/><stop offset="65%" stop-color="#dceefa"/><stop offset="100%" stop-color="#193b5a"/></linearGradient></defs>
        <rect width="360" height="640" fill="url(#tr)"/>
        <rect x="195" y="135" width="76" height="145" fill="#0d0e11"/>
        <polygon points="105,360 195,280 271,280 271,360" fill="#a8d3ec" opacity="0.9"/>
        <line x1="120" y1="340" x2="195" y2="340" stroke="#4277a3" stroke-width="4"/>
        <line x1="138" y1="322" x2="195" y2="322" stroke="#4277a3" stroke-width="4"/>
        <line x1="156" y1="304" x2="195" y2="304" stroke="#4277a3" stroke-width="4"/>
        <circle cx="176" cy="236" r="14" fill="#1c1b1a"/><path d="M164 282 L176 250 L188 282 Z" fill="#1c1b1a"/>
        <text x="180" y="548" text-anchor="middle" fill="#f3f3e9" font-family="Anton, sans-serif" font-size="42">THE TRUMAN SHOW</text>
      </svg>`);

    case 'eeaao':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">
        <rect width="400" height="560" fill="#23121c"/>
        <circle cx="200" cy="230" r="150" fill="none" stroke="#f2a900" stroke-width="26" stroke-dasharray="18 8"/>
        <circle cx="200" cy="230" r="105" fill="#e33529" opacity="0.88"/>
        <circle cx="200" cy="230" r="68" fill="#120b10"/>
        <circle cx="200" cy="230" r="36" fill="#f3f3e9"/>
        <circle cx="208" cy="226" r="18" fill="#120b10"/>
        <text x="200" y="458" text-anchor="middle" fill="#f2a900" font-family="Anton, sans-serif" font-size="34">EVERYTHING</text>
        <text x="200" y="496" text-anchor="middle" fill="#f3f3e9" font-family="Anton, sans-serif" font-size="30">EVERYWHERE</text>
      </svg>`);

    case 'gangubai':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 570">
        <rect width="380" height="570" fill="#3a0f10"/>
        <circle cx="190" cy="185" r="126" fill="#f3f3e9" opacity="0.92"/>
        <path d="M98 570 C108 320, 272 320, 282 570 Z" fill="#f6f4ee"/>
        <circle cx="190" cy="235" r="52" fill="#cfa07a"/>
        <path d="M138 228 C134 176, 246 176, 242 228" fill="#141112"/>
        <circle cx="190" cy="224" r="9" fill="#e33529"/>
        <text x="190" y="510" text-anchor="middle" fill="#e33529" font-family="Anton, sans-serif" font-size="40">GANGUBAI</text>
      </svg>`);

    case 'khaleja':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
        <defs><linearGradient id="kh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7c3e18"/><stop offset="55%" stop-color="#d6953a"/><stop offset="100%" stop-color="#1e150e"/></linearGradient></defs>
        <rect width="360" height="640" fill="url(#kh)"/>
        <circle cx="180" cy="195" r="88" fill="#f2a900" opacity="0.72"/>
        <circle cx="180" cy="236" r="38" fill="#1c1b1a"/>
        <path d="M110 470 L180 280 L250 470 Z" fill="#1c1b1a"/>
        <text x="180" y="555" text-anchor="middle" fill="#f2a900" font-family="Anton, sans-serif" font-size="52" letter-spacing="4">KHALEJA</text>
      </svg>`);

    case 'bear':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 570">
        <rect width="380" height="570" fill="#15222c"/>
        <rect x="34" y="42" width="312" height="486" fill="none" stroke="#afd8fb" stroke-width="3" opacity="0.45"/>
        <rect x="86" y="135" width="208" height="44" rx="4" fill="#2b52d9"/>
        <text x="190" y="166" text-anchor="middle" fill="#f3f3e9" font-family="Geist Mono, monospace" font-size="22" font-weight="700">YES CHEF</text>
        <text x="190" y="340" text-anchor="middle" fill="#f3f3e9" font-family="Anton, sans-serif" font-size="76">THE BEAR</text>
        <path d="M110 420 L270 420" stroke="#e33529" stroke-width="6"/>
      </svg>`);

    case 'fleabag':
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 570">
        <rect width="370" height="570" fill="#2d131b"/>
        <circle cx="185" cy="210" r="95" fill="#d9a17a" opacity="0.22"/>
        <rect x="115" y="128" width="140" height="230" rx="70" fill="#191617"/>
        <circle cx="185" cy="184" r="36" fill="#d9a17a"/>
        <path d="M168 198 Q185 208 202 198" stroke="#e33529" stroke-width="5" stroke-linecap="round" fill="none"/>
        <text x="185" y="485" text-anchor="middle" fill="#f4ced3" font-family="Anton, sans-serif" font-size="60">FLEABAG</text>
      </svg>`);

    case 'past-lives':
    default:
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 562">
        <defs><linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#192138"/><stop offset="65%" stop-color="#475985"/><stop offset="100%" stop-color="#282b3b"/></linearGradient></defs>
        <rect width="380" height="562" fill="url(#pl)"/>
        <circle cx="132" cy="245" r="24" fill="#141724"/><rect x="108" y="274" width="48" height="142" fill="#141724"/>
        <circle cx="242" cy="240" r="24" fill="#141724"/><rect x="218" y="269" width="48" height="147" fill="#141724"/>
        <text x="190" y="102" text-anchor="middle" fill="#f3f3e9" font-family="Geist Mono, monospace" font-size="14" letter-spacing="4">IN-YUN</text>
        <text x="190" y="492" text-anchor="middle" fill="#afd8fb" font-family="Anton, sans-serif" font-size="52">${escapeXml(title)}</text>
      </svg>`);
  }
}

export const FILM_ASPECT_RATIOS: Record<string, number> = {
  truman: 0.5627,
  eeaao: 0.7142,
  gangubai: 0.6667,
  khaleja: 0.5628,
  bear: 0.6667,
  fleabag: 0.6497,
  'past-lives': 0.6753,
};

/* =========================================================
   4. WORLD ATLAS VISITED PINS & CONTINENT LABELS ([1440 x 720] Equirectangular)
   ========================================================= */
export interface AtlasPlace {
  name: string;
  point: [number, number];
  region: string;
}

const p = (lon: number, lat: number): [number, number] => [
  Number(((lon + 180) * 4).toFixed(4)),
  Number(((90 - lat) * 4).toFixed(4)),
];

export const CONTINENT_LABELS: Array<[string, number, number]> = [
  ['NORTH', -107, 35],
  ['AMERICA', -103, 28],
  ['SOUTH', -54, -22],
  ['AMERICA', -53, -29],
  ['EUROPE', 19, 52],
  ['AFRICA', 20, 9],
  ['ASIA', 88, 44],
  ['AUSTRALIA', 134, -35],
  ['ANTARCTICA', 12, -78],
];

export const ATLAS_PLACES: AtlasPlace[] = [
  { name: 'hyderabad', point: p(78.4867, 17.385), region: 'telangana & andhra pradesh' },
  { name: 'secunderabad', point: p(78.4983, 17.4399), region: 'telangana & andhra pradesh' },
  { name: 'aziznagar', point: p(78.3285, 17.3362), region: 'telangana & andhra pradesh' },
  { name: 'moinabad', point: p(78.274, 17.282), region: 'telangana & andhra pradesh' },
  { name: 'theegapur', point: p(78.269, 17.1621), region: 'telangana & andhra pradesh' },
  { name: 'naganpally', point: p(78.6895, 17.2177), region: 'telangana & andhra pradesh' },
  { name: 'gudupally', point: p(77.9067, 17.2796), region: 'telangana & andhra pradesh' },
  { name: 'rangapur', point: p(77.9319, 17.1992), region: 'telangana & andhra pradesh' },
  { name: 'kondapur kalan', point: p(77.8333, 17.3014), region: 'telangana & andhra pradesh' },
  { name: 'chandapur', point: p(77.9126, 17.6593), region: 'telangana & andhra pradesh' },
  { name: 'ankilla', point: p(77.7589, 16.7408), region: 'telangana & andhra pradesh' },
  { name: 'nandapuram', point: p(79.43, 17.05), region: 'telangana & andhra pradesh' },
  { name: 'khammam', point: p(80.1514, 17.2473), region: 'telangana & andhra pradesh' },
  { name: 'konijerla', point: p(80.05, 17.1), region: 'telangana & andhra pradesh' },
  { name: 'vijayawada', point: p(80.648, 16.5062), region: 'telangana & andhra pradesh' },
  { name: 'amaravati', point: p(80.5165, 16.5131), region: 'telangana & andhra pradesh' },
  { name: 'nandigama', point: p(80.286, 16.772), region: 'telangana & andhra pradesh' },
  { name: 'kotha peta', point: p(81.8967, 16.7162), region: 'telangana & andhra pradesh' },
  { name: 'govindaraopet', point: p(80.1, 18.23), region: 'telangana & andhra pradesh' },
  { name: 'chirala', point: p(80.3521, 15.8246), region: 'telangana & andhra pradesh' },
  { name: 'bapatla', point: p(80.467, 15.904), region: 'telangana & andhra pradesh' },
  { name: 'ongole', point: p(80.0499, 15.5057), region: 'telangana & andhra pradesh' },
  { name: 'nellore', point: p(79.9865, 14.4426), region: 'telangana & andhra pradesh' },
  { name: 'mypadu', point: p(80.113, 14.416), region: 'telangana & andhra pradesh' },
  { name: 'paturu', point: p(79.98, 14.3), region: 'telangana & andhra pradesh' },
  { name: 'tirupati', point: p(79.4192, 13.6288), region: 'telangana & andhra pradesh' },
  { name: 'tirupati urban', point: p(79.42, 13.65), region: 'telangana & andhra pradesh' },
  { name: 'pakala', point: p(79.115, 13.449), region: 'telangana & andhra pradesh' },
  { name: 'bengaluru', point: p(77.5946, 12.9716), region: 'karnataka' },
  { name: 'gangamuthanahalli', point: p(77.7122, 13.197), region: 'karnataka' },
  { name: 'bannerughatta kaval', point: p(77.5744, 12.8117), region: 'karnataka' },
  { name: 'byrappanahalli', point: p(77.5696, 12.7901), region: 'karnataka' },
  { name: 'mysuru', point: p(76.6394, 12.2958), region: 'karnataka' },
  { name: 'yedathittu', point: p(76.6063, 12.4145), region: 'karnataka' },
  { name: 'madikeri', point: p(75.7382, 12.4244), region: 'karnataka' },
  { name: 'hebbettageri', point: p(75.7362, 12.4591), region: 'karnataka' },
  { name: 'hammiyala', point: p(75.66, 12.48), region: 'karnataka' },
  { name: 'hodavada', point: p(75.7025, 12.317), region: 'karnataka' },
  { name: 'baichanahalli', point: p(75.9538, 12.4541), region: 'karnataka' },
  { name: 'herur', point: p(75.8307, 12.7235), region: 'karnataka' },
  { name: 'gangasagara', point: p(77.2563, 14.1764), region: 'karnataka' },
  { name: 'guttal', point: p(75.633, 14.833), region: 'karnataka' },
  { name: 'hampi', point: p(76.46, 15.335), region: 'karnataka' },
  { name: 'kamalapura', point: p(76.477, 15.306), region: 'karnataka' },
  { name: 'udupi', point: p(74.7421, 13.3409), region: 'karnataka' },
  { name: 'malpe', point: p(74.7047, 13.3496), region: 'karnataka' },
  { name: 'thenkanidiyoor', point: p(74.73, 13.348), region: 'karnataka' },
  { name: 'tonse west', point: p(74.72, 13.4), region: 'karnataka' },
  { name: 'brahmavar', point: p(74.743, 13.426), region: 'karnataka' },
  { name: 'hejamadi', point: p(74.777, 13.117), region: 'karnataka' },
  { name: 'maravanthe', point: p(74.632, 13.706), region: 'karnataka' },
  { name: 'kodi kanyana', point: p(74.618, 13.639), region: 'karnataka' },
  { name: 'chennai', point: p(80.2707, 13.0827), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'vada nemmeli', point: p(80.24, 12.758), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kanchipuram', point: p(79.7036, 12.8342), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'thiruvalam', point: p(79.194, 12.974), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'puducherry', point: p(79.8083, 11.9416), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'pudukuppam', point: p(79.78, 11.79), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kunnam', point: p(79.05, 11.23), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'attur forest', point: p(78.601, 11.594), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'keeripatti', point: p(78.4933, 11.5208), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'ramanaickenpalayam', point: p(78.5597, 11.6289), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kanniyakumari', point: p(77.5385, 8.0883), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kenichira', point: p(76.2, 11.74), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kochi', point: p(76.2673, 9.9312), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'nedumbassery', point: p(76.393, 10.17), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'alappuzha', point: p(76.3388, 9.4981), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kainakary', point: p(76.396, 9.453), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kodamthuruth', point: p(76.307, 9.766), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'pala', point: p(76.685, 9.708), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'monippally', point: p(76.606, 9.755), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'piravom', point: p(76.493, 9.868), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'elappally', point: p(76.85, 9.7833), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'munipara', point: p(76.94, 10.11), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'vagamon', point: p(76.9025, 9.6861), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'chelakkara', point: p(76.339, 10.696), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'varkala', point: p(76.7163, 8.7379), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'thiruvananthapuram', point: p(76.9366, 8.5241), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'agatti', point: p(72.193, 10.857), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'kavaratti', point: p(72.6358, 10.5593), region: 'tamil nadu, kerala & lakshadweep' },
  { name: 'panaji', point: p(73.8278, 15.4909), region: 'goa' },
  { name: 'mapusa', point: p(73.8142, 15.5937), region: 'goa' },
  { name: 'bardez', point: p(73.808, 15.591), region: 'goa' },
  { name: 'anjuna', point: p(73.7407, 15.5736), region: 'goa' },
  { name: 'assagao', point: p(73.759, 15.593), region: 'goa' },
  { name: 'arambol', point: p(73.704, 15.687), region: 'goa' },
  { name: 'mandrem', point: p(73.712, 15.66), region: 'goa' },
  { name: 'morjim', point: p(73.732, 15.631), region: 'goa' },
  { name: 'siolim', point: p(73.768, 15.625), region: 'goa' },
  { name: 'candolim', point: p(73.7626, 15.5186), region: 'goa' },
  { name: 'margao', point: p(73.9862, 15.2832), region: 'goa' },
  { name: 'mumbai', point: p(72.8777, 19.076), region: 'maharashtra, gujarat & mp' },
  { name: 'navi mumbai', point: p(73.0297, 19.033), region: 'maharashtra, gujarat & mp' },
  { name: 'pune', point: p(73.8567, 18.5204), region: 'maharashtra, gujarat & mp' },
  { name: 'nashik', point: p(73.7898, 19.9975), region: 'maharashtra, gujarat & mp' },
  { name: 'panchgani', point: p(73.8, 17.924), region: 'maharashtra, gujarat & mp' },
  { name: 'ahmedabad', point: p(72.5714, 23.0225), region: 'maharashtra, gujarat & mp' },
  { name: 'udaipur', point: p(73.7125, 24.5854), region: 'rajasthan & north' },
  { name: 'chittorgarh', point: p(74.6269, 24.8887), region: 'rajasthan & north' },
  { name: 'jodhpur', point: p(73.0243, 26.2389), region: 'rajasthan & north' },
  { name: 'jaisalmer', point: p(70.9083, 26.9157), region: 'rajasthan & north' },
  { name: 'jaipur', point: p(75.7873, 26.9124), region: 'rajasthan & north' },
  { name: 'pushkar', point: p(74.5511, 26.4897), region: 'rajasthan & north' },
  { name: 'ranthambhore fort', point: p(76.458, 26.021), region: 'rajasthan & north' },
  { name: 'agra', point: p(78.0081, 27.1767), region: 'rajasthan & north' },
  { name: 'new delhi', point: p(77.209, 28.6139), region: 'rajasthan & north' },
  { name: 'manali', point: p(77.1892, 32.2432), region: 'himachal pradesh' },
  { name: 'naggar', point: p(77.166, 32.112), region: 'himachal pradesh' },
  { name: 'kullu', point: p(77.1095, 31.9576), region: 'himachal pradesh' },
  { name: 'jibhi', point: p(77.3452, 31.5926), region: 'himachal pradesh' },
  { name: 'sissu', point: p(77.124, 32.477), region: 'himachal pradesh' },
  { name: 'keylong', point: p(77.0282, 32.5718), region: 'himachal pradesh' },
  { name: 'bir', point: p(76.717, 32.033), region: 'himachal pradesh' },
  { name: 'kolkata', point: p(88.3639, 22.5726), region: 'east & northeast' },
  { name: 'guwahati', point: p(91.7362, 26.1445), region: 'east & northeast' },
  { name: 'shillong', point: p(91.8933, 25.5788), region: 'east & northeast' },
  { name: 'dawki', point: p(92.0169, 25.1856), region: 'east & northeast' },
  { name: 'mawlynnong', point: p(91.9182, 25.2031), region: 'east & northeast' },
  { name: 'bangkok', point: p(100.5018, 13.7563), region: 'southeast asia' },
  { name: 'ko tao', point: p(99.8404, 10.0956), region: 'southeast asia' },
  { name: 'ko pha-ngan', point: p(100.014, 9.75), region: 'southeast asia' },
  { name: 'koh samui', point: p(100.0136, 9.512), region: 'southeast asia' },
  { name: 'rawai', point: p(98.3255, 7.7796), region: 'southeast asia' },
  { name: 'hanoi', point: p(105.8542, 21.0285), region: 'southeast asia' },
  { name: 'sapa', point: p(103.8427, 22.3334), region: 'southeast asia' },
  { name: 'da nang', point: p(108.2022, 16.0544), region: 'southeast asia' },
  { name: 'hoi an old town', point: p(108.3287, 15.8771), region: 'southeast asia' },
  { name: 'dalat & surroundings', point: p(108.4376, 11.9402), region: 'southeast asia' },
  { name: 'ho chi minh city', point: p(106.6297, 10.8231), region: 'southeast asia' },
  { name: 'singapore', point: p(103.8198, 1.3521), region: 'southeast asia' },
  { name: 'kuala lumpur', point: p(101.6869, 3.139), region: 'southeast asia' },
  { name: 'malacca & surroundings', point: p(102.2501, 2.1896), region: 'southeast asia' },
  { name: 'kuta', point: p(115.1686, -8.7185), region: 'southeast asia' },
  { name: 'denpasar', point: p(115.2126, -8.6705), region: 'southeast asia' },
];

/* =========================================================
   5. EXACT REFERENCE CONSTELLATION & TIMELINE COORDINATES
   ========================================================= */
export const CONSTELLATION_ORBIT_PARAMS: Array<[number, number, number, number, number, number]> = [
  [1310, 285, -0.045, 34, 3.24, 1],
  [1160, 230, 0.055, 49, 4.61, -1],
  [1270, 325, -0.06, 57, 5.38, 1],
  [1320, 255, 0.04, 41, 6.12, -1],
  [1210, 275, 0.025, 53, 2.67, 1],
  [1290, 305, -0.035, 37, 0.36, 1],
  [1120, 250, 0.06, 46, 1.53, -1],
  [1240, 295, -0.05, 44, 4.02, -1],
  [1180, 265, 0.035, 51, 5.87, 1],
];

export const CONSTELLATION_DOT_ANCHORS = [
  { k: 0, x: 9, y: -249 },
  { k: 1, x: 959, y: -87 },
  { k: 2, x: 1939, y: -367 },
  { k: 3, x: 2760, y: -161 },
  { k: 4, x: 250, y: 443 },
  { k: 5, x: 2545, y: 428 },
  { k: 6, x: 824, y: 420 },
  { k: 7, x: 1450, y: -210 },
  { k: 8, x: 1700, y: 440 },
];

// Which timeline indices receive flying constellation particles (exact reference array T)
export const TIMELINE_BRIDGED_TARGETS = [1, 6, 5, 3, 10, 13, 12, 8, 9];

// Desktop [x cqw, y cqh] scatter coordinates F
export const TIMELINE_DESKTOP_POS: Array<[number, number]> = [
  [12, 17],
  [39, 12],
  [66, 23],
  [86, 16],
  [16, 40],
  [40, 32],
  [76, 44],
  [88, 33],
  [10, 64],
  [36, 70],
  [62, 77],
  [88, 64],
  [16, 83],
  [47, 88],
  [86, 85],
  [62, 64],
];

// Chronological index W mapped onto each spatial scatter position
export const TIMELINE_CHRONO_MAP = [7, 13, 4, 0, 9, 11, 1, 15, 5, 14, 6, 8, 10, 3, 12, 2];

// Mobile [x cqw, offset px, optional row] scatter coordinates O
export const TIMELINE_MOBILE_POS: Array<[number, number, number?]> = [
  [15, 0],
  [50, 18],
  [84, -7],
  [18, 4],
  [50, 0],
  [83, 14],
  [15, 0],
  [49, 5],
  [84, 13],
  [18, 7],
  [51, 4],
  [84, 13],
  [15, 0],
  [49, 12],
  [83, 5],
  [67, 0, 2.5],
];

/* =========================================================
   6. EXACT REFERENCE CORKBOARD RESPONSIVE SLOTS
   ========================================================= */
export interface CorkRefLayout {
  slotId: string;
  x: number;
  y: number;
  width: number;
  rotate: number;
  mobileX: number;
  mobileY: number;
  pin?: 'tape-teal' | 'tape-ochre' | 'tape-blush' | 'tape-cream' | 'tape-rust';
  monitorX: number;
  monitorY: number;
  monitorWidth: number;
  monitorLayer: number;
}

export const CORK_LAYOUT_BY_ID: Record<string, CorkRefLayout> = {
  'cb-1': { slotId: 'bike-ride', x: 3, y: 29, width: 24, rotate: 6, mobileX: 3, mobileY: 30.9, pin: 'tape-teal', monitorX: 8.3, monitorY: 34.5, monitorWidth: 16.8, monitorLayer: 2 },
  'cb-2': { slotId: 'ted-x', x: 54, y: 5, width: 24, rotate: -6, mobileX: 50, mobileY: 0.8, pin: 'tape-ochre', monitorX: 45.1, monitorY: 17.4, monitorWidth: 16.3, monitorLayer: 8 },
  'cb-3': { slotId: 'first-solo-trip', x: 32, y: 4, width: 22, rotate: 7, mobileX: 3, mobileY: 53.5, pin: 'tape-blush', monitorX: 32, monitorY: 4, monitorWidth: 15.1, monitorLayer: 14 },
  'cb-4': { slotId: 'bir-billing', x: 4, y: 5, width: 25, rotate: -9, mobileX: 50, mobileY: 31.6, pin: 'tape-cream', monitorX: 11.15, monitorY: 6.7, monitorWidth: 17.2, monitorLayer: 4 },
  'cb-5': { slotId: 'tattoo', x: 56, y: 39, width: 21, rotate: -8, mobileX: 50, mobileY: 79.5, pin: 'tape-blush', monitorX: 61.3, monitorY: 7.5, monitorWidth: 14.5, monitorLayer: 9 },
  'cb-6': { slotId: 'painting', x: 29, y: 24, width: 23, rotate: -5, mobileX: 3, mobileY: 10.8, pin: 'tape-teal', monitorX: 50.1, monitorY: 44.3, monitorWidth: 15.8, monitorLayer: 7 },
  'cb-7': { slotId: 'jaisalmer', x: 72, y: 8, width: 22, rotate: 8, mobileX: 50, mobileY: 11.4, pin: 'tape-rust', monitorX: 76.3, monitorY: 8.6, monitorWidth: 15, monitorLayer: 10 },
  'cb-8': { slotId: 'prashar-trek', x: 2, y: 49, width: 14, rotate: -7, mobileX: 59, mobileY: 57.6, pin: 'tape-ochre', monitorX: 13, monitorY: 54.2, monitorWidth: 9.6, monitorLayer: 1 },
  'cb-9': { slotId: 'lakshadweep', x: 8, y: 69, width: 24, rotate: 7, mobileX: 3, mobileY: 41.1, pin: 'tape-blush', monitorX: 30.7, monitorY: 66.4, monitorWidth: 16.7, monitorLayer: 5 },
  'cb-10': { slotId: 'himachal', x: 29, y: 73, width: 24, rotate: -8, mobileX: 3, mobileY: 1, pin: 'tape-cream', monitorX: 31.9, monitorY: 39.1, monitorWidth: 16.4, monitorLayer: 6 },
  'cb-11': { slotId: 'me-clicking-you', x: 55, y: 61, width: 18, rotate: 6, mobileX: 3, mobileY: 62, pin: 'tape-rust', monitorX: 68.5, monitorY: 48, monitorWidth: 12.3, monitorLayer: 3 },
  'cb-12': { slotId: 'scuba', x: 73, y: 66, width: 22, rotate: -7, mobileX: 50, mobileY: 46.2, pin: 'tape-teal', monitorX: 76.6, monitorY: 64, monitorWidth: 15, monitorLayer: 12 },
  'cb-13': { slotId: 'me-clicking-you', x: 51, y: 72, width: 17, rotate: 5, mobileX: 3, mobileY: 74, pin: 'tape-ochre', monitorX: 50, monitorY: 71, monitorWidth: 13.5, monitorLayer: 11 },
  'cb-s1': { slotId: 'backpack', x: 23, y: 59, width: 13, rotate: 11, mobileX: 31, mobileY: 26.5, monitorX: 24, monitorY: 46.5, monitorWidth: 6.3, monitorLayer: 11 },
  'cb-s-moka': { slotId: 'la-moka', x: 33, y: 18, width: 7, rotate: -12, mobileX: 40, mobileY: 9, monitorX: 47.8, monitorY: 86, monitorWidth: 3.5, monitorLayer: 13 },
  'cb-s2': { slotId: 'plot-star', x: 92.3, y: 2.8, width: 8.5, rotate: 14, mobileX: 77, mobileY: 21.5, monitorX: 48, monitorY: 1.5, monitorWidth: 6, monitorLayer: 15 },
  'cb-s3': { slotId: 'brave-enough', x: 20.8, y: 53.4, width: 14, rotate: -4, mobileX: 3, mobileY: 90, monitorX: 26, monitorY: 85, monitorWidth: 8.5, monitorLayer: 16 },
  'cb-s4': { slotId: 'plant', x: 0.4, y: 0.8, width: 9, rotate: -4, mobileX: 44, mobileY: 47, monitorX: 4, monitorY: 52, monitorWidth: 6.5, monitorLayer: 17 },
};
