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
   1. HAND-SCRIBBLED VIDEO HERO WORDS ("I WANT A BIG LIFE.")
   ========================================================= */
export const HERO_SCRIBBLE_LETTERS = [
  // "I"
  { wordIdx: 0, w: 368, d: 'M184 85 C176 320, 192 670, 182 925 M105 95 C155 82, 235 88, 265 92 M95 920 C145 912, 240 924, 275 916' },
];

/* =========================================================
   2. CORKBOARD TEXTURES (WOOD FRAME, CORK GRAIN, COTTON PAPER)
   ========================================================= */
export const CORK_TEXTURE_URI = toSvgUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
  <defs>
    <filter id="ck" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="4" seed="11" result="n"/>
      <feColorMatrix type="matrix" values="0.22 0 0 0 0.56  0.14 0 0 0 0.36  0.07 0 0 0 0.19  0 0 0 1 0" in="n"/>
    </filter>
  </defs>
  <rect width="320" height="320" fill="#ab743d"/>
  <rect width="320" height="320" filter="url(#ck)" opacity="0.72"/>
  <g fill="#7c4e24" opacity="0.24">
    <circle cx="24" cy="40" r="2.2"/><circle cx="88" cy="19" r="1.8"/><circle cx="144" cy="72" r="2.6"/>
    <circle cx="212" cy="34" r="1.6"/><circle cx="284" cy="68" r="2.1"/><circle cx="52" cy="134" r="2.5"/>
    <circle cx="122" cy="168" r="1.9"/><circle cx="188" cy="140" r="2.4"/><circle cx="268" cy="186" r="1.7"/>
    <circle cx="42" cy="244" r="2.1"/><circle cx="154" cy="272" r="2.8"/><circle cx="242" cy="252" r="2"/>
  </g>
</svg>`);

export const COTTON_PAPER_URI = toSvgUri(`
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <filter id="cp">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.92  0 0 0 0 0.9  0 0 0 0 0.84  0 0 0 0.26 0"/>
    </filter>
  </defs>
  <rect width="240" height="240" fill="#f5f1e7"/>
  <rect width="240" height="240" filter="url(#cp)"/>
</svg>`);

/* =========================================================
   3. POLAROID SCENE ILLUSTRATIONS + STICKER / NOTE ARTWORK
   ========================================================= */
export function getCorkPhotoSvgUri(id: string, _title: string): string {
  switch (id) {
    case 'cb-1': // Manali-Sarchu Activa scooter ride in Himalayas
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5d94c4"/><stop offset="100%" stop-color="#c9dfee"/></linearGradient></defs>
        <rect width="320" height="260" fill="url(#sky)"/>
        <path d="M0 155 L75 72 L145 128 L225 56 L320 148 L320 260 L0 260 Z" fill="#7c6d5c"/>
        <path d="M58 92 L75 72 L95 90 L82 96 Z M206 75 L225 56 L248 78 L230 82 Z" fill="#f5f4ef"/>
        <path d="M0 190 Q150 152 320 198 L320 260 L0 260 Z" fill="#46433e"/>
        <path d="M12 224 Q158 190 310 228" stroke="#f2a900" stroke-width="3" stroke-dasharray="14 10" fill="none"/>
        <g transform="translate(132 142)">
          <circle cx="28" cy="12" r="14" fill="#f3f3e9" stroke="#1c1b1a" stroke-width="2"/>
          <path d="M10 26 C10 14, 46 14, 46 26 L50 64 L6 64 Z" fill="#232930"/>
          <circle cx="14" cy="74" r="12" fill="#181818"/>
          <circle cx="50" cy="74" r="12" fill="#181818"/>
          <path d="M14 58 L52 54 L58 68 L14 68 Z" fill="#e33529"/>
        </g>
      </svg>`);

    case 'cb-2': // TEDx BITS Hyderabad stage
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#141112"/>
        <radialGradient id="spot" cx="50%" cy="30%" r="60%"><stop offset="0%" stop-color="#e33529" stop-opacity="0.58"/><stop offset="100%" stop-color="#141112" stop-opacity="0"/></radialGradient>
        <rect width="320" height="260" fill="url(#spot)"/>
        <circle cx="160" cy="236" r="120" fill="#241515"/>
        <text x="26" y="48" fill="#e33529" font-family="Anton, sans-serif" font-size="30" letter-spacing="2">TEDx</text>
        <circle cx="160" cy="96" r="24" fill="#d9a17a"/>
        <path d="M134 90 C134 68, 186 68, 186 90" fill="#1c1b1a"/>
        <path d="M122 220 C126 144, 194 144, 198 220 Z" fill="#f3f3e9"/>
        <path d="M168 122 L176 112" stroke="#1c1b1a" stroke-width="4" stroke-linecap="round"/>
      </svg>`);

    case 'cb-3': // First solo beach trip 2019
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

    case 'cb-4': // Bir Billing BnB white house with blue windows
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

    case 'cb-5': // Upper-arm tattoo in warm amber light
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

    case 'cb-6': // Vietnam art class table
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

    case 'cb-7': // Jaisalmer desert dunes & shooting stars
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <defs><linearGradient id="ds" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#28588f"/><stop offset="68%" stop-color="#7eb3dc"/><stop offset="100%" stop-color="#f2d59c"/></linearGradient></defs>
        <rect width="320" height="260" fill="url(#ds)"/>
        <circle cx="62" cy="44" r="2" fill="#fff"/><circle cx="244" cy="36" r="2" fill="#fff"/>
        <path d="M180 34 L245 70" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
        <path d="M0 165 Q95 128 195 170 T320 158 L320 260 L0 260 Z" fill="#dfae63"/>
        <path d="M0 202 Q130 168 320 212 L320 260 L0 260 Z" fill="#c79144"/>
        <circle cx="176" cy="158" r="7" fill="#1c1b1a"/><path d="M170 185 L176 165 L182 185" stroke="#1c1b1a" stroke-width="5" stroke-linecap="round"/>
      </svg>`);

    case 'cb-8': // Prashar snow trek purple jacket
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#a8c9e8"/>
        <polygon points="0,260 0,130 160,72 320,164 320,260" fill="#f7f9fb"/>
        <path d="M160 72 L195 140 L125 140 Z" fill="#d7e6f4"/>
        <circle cx="160" cy="116" r="18" fill="#1c1b1a"/>
        <path d="M126 210 C126 136, 194 136, 194 210 Z" fill="#6d3b91"/>
        <rect x="120" y="142" width="18" height="44" rx="5" fill="#323036"/>
      </svg>`);

    case 'cb-9': // Lakshadweep palm tree & calm turquoise lagoon
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#9bd4ed"/>
        <rect y="128" width="320" height="84" fill="#169fb8"/>
        <path d="M0 204 Q160 188 320 210 L320 260 L0 260 Z" fill="#efe4cc"/>
        <path d="M44 226 Q62 128 84 62" stroke="#6b4b2d" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M84 62 Q40 42 18 76 M84 62 Q68 22 98 20 M84 62 Q132 34 152 68 M84 62 Q128 82 142 114" stroke="#2d7a46" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M210 156 L262 156 L252 170 L218 170 Z" fill="#f3f3e9"/>
      </svg>`);

    case 'cb-10': // Himachal clouds & rooftops
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#6f90b0"/>
        <path d="M0 132 L78 52 L162 118 L244 44 L320 112 L320 260 L0 260 Z" fill="#374b5f"/>
        <ellipse cx="100" cy="146" rx="115" ry="26" fill="#f4f6f8" opacity="0.88"/>
        <ellipse cx="235" cy="158" rx="120" ry="24" fill="#f4f6f8" opacity="0.82"/>
        <polygon points="40,210 92,182 144,210" fill="#a84332"/>
        <rect x="52" y="210" width="80" height="44" fill="#e6dec8"/>
      </svg>`);

    case 'cb-11': // Kodak film camera lakeside sunset
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f28c38"/><stop offset="100%" stop-color="#f7d08a"/></linearGradient></defs>
        <rect width="320" height="260" fill="url(#sun)"/>
        <rect y="142" width="320" height="118" fill="#465f7a"/>
        <circle cx="160" cy="96" r="24" fill="#d9a17a"/>
        <path d="M118 260 C122 146, 198 146, 202 260 Z" fill="#c9362d"/>
        <rect x="134" y="136" width="52" height="32" rx="4" fill="#f2a900" stroke="#1c1b1a" stroke-width="3"/>
        <circle cx="160" cy="152" r="10" fill="#1c1b1a"/>
      </svg>`);

    case 'cb-12': // Scuba tank on beach
    default:
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
        <rect width="320" height="260" fill="#85c4e6"/>
        <rect y="118" width="320" height="84" fill="#17789e"/>
        <rect y="198" width="320" height="62" fill="#e8d8b7"/>
        <circle cx="168" cy="108" r="22" fill="#cda07a"/>
        <path d="M126 244 C132 142, 204 142, 210 244 Z" fill="#1e2229"/>
        <rect x="194" y="138" width="24" height="68" rx="10" fill="#f2a900" stroke="#1c1b1a" stroke-width="2.5"/>
      </svg>`);
  }
}

export function getCorkStickerSvg(id: string): string {
  switch (id) {
    case 'cb-s1': // Green hiking backpack sticker
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 210">
        <path d="M46 46 C46 18, 134 18, 134 46 L146 168 C146 188, 34 188, 34 168 Z" fill="#3f6a45" stroke="#f7f5ee" stroke-width="10"/>
        <rect x="44" y="54" width="92" height="114" rx="22" fill="#46734d"/>
        <rect x="56" y="102" width="68" height="46" rx="10" fill="#345839"/>
        <rect x="64" y="64" width="12" height="106" rx="4" fill="#8b5a2b"/>
        <rect x="104" y="64" width="12" height="106" rx="4" fill="#8b5a2b"/>
        <rect x="128" y="96" width="18" height="44" rx="6" fill="#afd8fb"/>
      </svg>`);

    case 'cb-s-moka': // La Moka coffee stamp
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="52" fill="#e33529" stroke="#f3f3e9" stroke-width="4" stroke-dasharray="6 4"/>
        <circle cx="60" cy="60" r="42" fill="none" stroke="#f3f3e9" stroke-width="1.5"/>
        <text x="60" y="54" text-anchor="middle" fill="#f3f3e9" font-family="Anton, sans-serif" font-size="16" letter-spacing="1">LA MOKA</text>
        <text x="60" y="74" text-anchor="middle" fill="#f2a900" font-family="Geist Mono, monospace" font-size="9">ESPRESSO CLUB</text>
      </svg>`);

    case 'cb-s2': // Do it for the plot red felt star patch
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <polygon points="90,10 112,62 168,66 124,104 138,160 90,128 42,160 56,104 12,66 68,62" fill="#d93228" stroke="#f3f3e9" stroke-width="5" stroke-linejoin="round"/>
        <text x="90" y="88" text-anchor="middle" fill="#f3f3e9" font-family="Caveat, cursive" font-size="20" font-weight="700">do it for</text>
        <text x="90" y="109" text-anchor="middle" fill="#f3f3e9" font-family="Caveat, cursive" font-size="22" font-weight="700">the plot</text>
      </svg>`);

    case 'cb-s3': // Brave enough sticker
      return toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 110">
        <rect x="6" y="6" width="208" height="98" rx="18" fill="#f6f4eb" stroke="#2b52d9" stroke-width="6"/>
        <text x="110" y="45" text-anchor="middle" fill="#1c1b1a" font-family="Anton, sans-serif" font-size="22">BRAVE ENOUGH</text>
        <text x="110" y="74" text-anchor="middle" fill="#e33529" font-family="Caveat, cursive" font-size="21" font-weight="700">to be bad at something new</text>
      </svg>`);

    case 'cb-s4': // Woven pot pothos plant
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

/* =========================================================
   4. 7 CINEMA MUSEUM POSTERS (Matching --ar ratios & titles)
   ========================================================= */
export function getFilmPosterSvgUri(id: string, title: string, _accent: string, _bg: string): string {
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

/* =========================================================
   5. REFERENCE-ACCURATE WORLD ATLAS COORDINATES (1200 x 620)
   ========================================================= */
export const ATLAS_CONTINENTS = [
  // North America + Central America
  'M88 122 L138 82 L226 68 L302 88 L334 134 L318 176 L342 192 L292 224 L268 242 L252 276 L278 294 L256 312 L226 290 L198 258 L164 226 L132 184 L96 156 Z',
  // Greenland
  'M346 46 L422 34 L452 74 L410 108 L362 96 Z',
  // South America
  'M264 316 L326 314 L374 348 L404 398 L368 468 L322 544 L298 564 L282 518 L274 440 L254 378 Z',
  // UK & Ireland
  'M488 134 L506 122 L512 152 L492 156 Z M474 142 L484 138 L484 152 L474 152 Z',
  // Scandinavia + Mainland Europe
  'M516 116 L544 74 L602 62 L624 88 L596 118 L636 122 L646 164 L608 188 L580 184 L558 198 L514 196 L504 166 Z',
  // Africa
  'M504 216 L584 210 L628 226 L658 264 L682 294 L662 344 L644 416 L602 478 L566 492 L542 442 L532 368 L490 318 L482 264 Z',
  // Madagascar
  'M672 414 L686 396 L688 446 L670 450 Z',
  // Eurasia + Arabian Peninsula + India + SE Asia
  'M632 82 L756 62 L922 68 L1068 98 L1088 134 L1032 158 L1004 188 L964 198 L938 242 L918 292 L884 294 L872 262 L852 268 L832 288 L802 332 L784 344 L768 302 L742 264 L696 270 L666 238 L644 214 L636 142 Z',
  // Japan
  'M1006 176 L1032 156 L1042 186 L1018 206 Z',
  // Sri Lanka
  'M794 344 L802 340 L804 358 L794 358 Z',
  // Sumatra / Java / Borneo / Philippines
  'M874 334 L904 358 L898 372 L866 346 Z M922 332 L958 326 L962 360 L926 358 Z M976 286 L992 282 L994 316 L978 314 Z',
  // Australia + New Zealand
  'M906 398 L998 386 L1052 430 L1042 498 L978 514 L924 484 L896 442 Z M1076 488 L1098 474 L1088 518 L1068 512 Z',
];

export const VISITED_COUNTRIES = [
  // India highlight polygon
  'M748 258 L774 234 L806 250 L822 278 L792 338 L774 338 L762 294 Z',
  // Vietnam / SE Asia coastline strip
  'M892 264 L916 268 L924 302 L904 318 L890 296 Z',
];

export const ATLAS_PINS = [
  { id: 'pin-manali', x: 774, y: 244, label: 'MANALI / SARCHU' },
  { id: 'pin-bir', x: 766, y: 256, label: 'BIR BILLING / PRASHAR' },
  { id: 'pin-jaisalmer', x: 752, y: 274, label: 'JAISALMER' },
  { id: 'pin-hyd', x: 786, y: 312, label: 'HYDERABAD / BLR' },
  { id: 'pin-laksha', x: 758, y: 344, label: 'LAKSHADWEEP' },
  { id: 'pin-vietnam', x: 912, y: 294, label: 'DA NANG / HOI AN' },
];

/* =========================================================
   6. REFERENCE COORDINATES FOR TIMELINE, CONSTELLATION, CORKBOARD & FILMS
   ========================================================= */
export const CONSTELLATION_DOTS = [
  { x: 34, y: 20, color: '#ca500a', size: 13 },
  { x: 46, y: 27, color: '#16879a', size: 11 },
  { x: 56, y: 15, color: '#bc8f08', size: 12 },
  { x: 66, y: 24, color: '#7d3cb5', size: 10 },
  { x: 37, y: 47, color: '#2f5dad', size: 12 },
  { x: 64, y: 46, color: '#3b8a3e', size: 11 },
  { x: 45, y: 45, color: '#7b8a22', size: 10 },
  { x: 51, y: 22, color: '#8a5a2b', size: 9 },
  { x: 54, y: 47, color: '#8a8a8a', size: 10 },
];

export const TIMELINE_REF_COORDS = [
  { x: 86, y: 16, mx: 18, mrow: 1, moff: 4, color: '#7b8a22' },   // 01
  { x: 76, y: 44, mx: 15, mrow: 2, moff: 0, color: '#2f5dad' },   // 02
  { x: 62, y: 64, mx: 67, mrow: 2.5, moff: 0, color: '#0f7f78' }, // 03
  { x: 47, y: 88, mx: 49, mrow: 4, moff: 12, color: '#2f5dad' },  // 04
  { x: 66, y: 23, mx: 84, mrow: 0, moff: -7, color: '#ca2a52' },  // 05
  { x: 10, y: 64, mx: 84, mrow: 2, moff: 13, color: '#ca500a' },  // 06
  { x: 62, y: 77, mx: 51, mrow: 3, moff: 4, color: '#7b8a22' },   // 07
  { x: 12, y: 17, mx: 15, mrow: 0, moff: 0, color: '#d71737' },   // 08
  { x: 88, y: 64, mx: 84, mrow: 3, moff: 13, color: '#e33529' },  // 09
  { x: 16, y: 40, mx: 50, mrow: 1, moff: 0, color: '#e33529' },   // 10
  { x: 16, y: 83, mx: 15, mrow: 4, moff: 0, color: '#bc8f08' },   // 11
  { x: 40, y: 32, mx: 83, mrow: 1, moff: 14, color: '#bc8f08' },  // 12
  { x: 86, y: 85, mx: 83, mrow: 4, moff: 5, color: '#d71737' },   // 13
  { x: 39, y: 12, mx: 50, mrow: 0, moff: 18, color: '#ca500a' },  // 14
  { x: 36, y: 70, mx: 18, mrow: 3, moff: 7, color: '#ca2a52' },   // 15
  { x: 88, y: 33, mx: 49, mrow: 2, moff: 5, color: '#d71737' },   // 16
];

export const CORK_REF_SLOTS: Record<
  string,
  { x: number; y: number; w: string; rotate: number; z: number; tape: string; mx: number; my: number; notePos?: string }
> = {
  'cb-1': { x: 8.3, y: 34.5, w: '16.8%', rotate: 6, z: 2, tape: '#568e87', mx: 3, my: 30.9, notePos: 'bottom-left' },
  'cb-2': { x: 45.1, y: 17.4, w: '16.3%', rotate: -6, z: 8, tape: '#c8a374', mx: 50, my: 0.8, notePos: 'bottom-right' },
  'cb-3': { x: 32.0, y: 4.0, w: '15.1%', rotate: 7, z: 14, tape: '#e7c7b9', mx: 3, my: 53.5, notePos: 'top-left' },
  'cb-4': { x: 11.15, y: 6.7, w: '17.2%', rotate: -9, z: 4, tape: '#e6e0d2', mx: 50, my: 31.6, notePos: 'top-right' },
  'cb-5': { x: 61.3, y: 7.5, w: '14.5%', rotate: -8, z: 9, tape: '#e7c7b9', mx: 50, my: 79.5, notePos: 'bottom-right' },
  'cb-6': { x: 50.1, y: 44.3, w: '15.8%', rotate: -5, z: 7, tape: '#568e87', mx: 3, my: 10.8, notePos: 'top-right' },
  'cb-7': { x: 76.3, y: 8.6, w: '15.0%', rotate: 8, z: 10, tape: '#b97865', mx: 50, my: 11.4, notePos: 'split' },
  'cb-8': { x: 13.0, y: 54.2, w: '9.6%', rotate: -7, z: 1, tape: '#c8a374', mx: 59, my: 57.6, notePos: 'bottom-left' },
  'cb-9': { x: 30.7, y: 66.4, w: '16.7%', rotate: 7, z: 5, tape: '#e7c7b9', mx: 3, my: 41.1, notePos: 'top-right' },
  'cb-10': { x: 31.9, y: 39.1, w: '16.4%', rotate: -8, z: 6, tape: '#e6e0d2', mx: 3, my: 1.0, notePos: 'top-right' },
  'cb-11': { x: 68.5, y: 48.0, w: '12.3%', rotate: 6, z: 3, tape: '#b97865', mx: 3, my: 62.0, notePos: 'bottom-right' },
  'cb-12': { x: 76.6, y: 64.0, w: '15.0%', rotate: -7, z: 12, tape: '#568e87', mx: 50, my: 46.2, notePos: 'top-right' },
  'cb-13': { x: 51.0, y: 69.5, w: '14.2%', rotate: 4, z: 11, tape: '#c8a374', mx: 50, my: 64.0, notePos: 'bottom-right' },
  'cb-s1': { x: 24.0, y: 46.5, w: '6.3%', rotate: 11, z: 11, tape: '', mx: 31, my: 26.5 },
  'cb-s-moka': { x: 47.8, y: 86.0, w: '4.5%', rotate: -12, z: 13, tape: '', mx: 40, my: 9.0 },
  'cb-s2': { x: 48.0, y: 1.5, w: '6.5%', rotate: 14, z: 15, tape: '', mx: 77, my: 21.5 },
  'cb-s3': { x: 26.0, y: 85.0, w: '9.5%', rotate: -4, z: 16, tape: '', mx: 3, my: 90.0 },
  'cb-s4': { x: 4.0, y: 52.0, w: '6.5%', rotate: -4, z: 17, tape: '', mx: 44, my: 47.0 },
};

export const FILM_ASPECT_RATIOS: Record<string, number> = {
  truman: 0.5627,
  eeaao: 0.7142,
  gangubai: 0.6667,
  khaleja: 0.5628,
  bear: 0.6667,
  fleabag: 0.6497,
  'past-lives': 0.6753,
};
