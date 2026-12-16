export interface WorkProject {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  href: string;
  external?: boolean;
  tilt: number;
  drop: number;
  palette: [string, string, string];
  badge: string;
}

export interface FaqItem {
  index: string;
  question: string;
  answer: string;
}

export interface TimelinePoint {
  id: string;
  index: string;
  x: number;
  y: number;
  color: string;
  year: string;
  title: string;
  story: string;
}

export interface CorkboardItem {
  id: string;
  kind: 'polaroid' | 'sticker';
  title: string;
  note: string;
  x: number;
  y: number;
  rotate: number;
  tapeColor?: string;
  accent: string;
  bg: string;
}

export interface FilmItem {
  id: string;
  title: string;
  year: string;
  director: string;
  note: string;
  bg: string;
  accent: string;
}

export interface ManifestoQuote {
  index: string;
  text: string;
}

export interface BRollPhoto {
  id: string;
  location: string;
  caption: string;
  camera: string;
  palette: [string, string, string];
}

export const NAV_LINKS = [
  { label: 'HOME', to: '/' },
  { label: 'WORK', to: '/work' },
  { label: 'ABOUT', to: '/about' },
  { label: 'B-ROLL', to: '/b-roll' },
  { label: 'PLAYGROUND', to: '/playground' },
];

export const FOOTER_INDEXED_LINKS = [
  { label: 'WORK', index: '01', to: '/work' },
  { label: 'ABOUT', index: '02', to: '/about' },
  { label: 'B-ROLL', index: '03', to: '/b-roll' },
  { label: 'PLAYGROUND', index: '04', to: '/playground' },
  { label: 'HOMEPAGE REVAMP', index: '05', to: 'https://substack.com/@awaaari/p-189107442', external: true },
  { label: 'PRODUCT HUNT', index: '06', to: '/creative-direction/product-hunt' },
  { label: 'CREATIVE DIRECTION', index: '07', to: '/creative-direction/bring-whimsy-and-visitors-to-a-very-B2B-booth' },
  { label: 'E-MAIL MARKETING', index: '08', to: '/email-marketing/comic-strip-in-a-drip' },
];

export const SOCIAL_LINKS = [
  { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/prince/' },
  { label: 'INSTAGRAM', href: 'https://www.instagram.com/awaaari/' },
  { label: 'TWITTER', href: 'https://x.com/awaaari' },
  { label: 'MAIL', href: 'mailto:prince@workprince.com' },
  { label: 'SUBSTACK', href: 'https://substack.com/@awaaari' },
  { label: 'LETTERBOXD', href: 'https://letterboxd.com/' },
];

export const SKILLS = [
  'COPYWRITING',
  'CREATIVE DIRECTION',
  'E-MAIL MARKETING',
  'PMM',
  'BRANDING',
  'ADVERTISING',
  'CAMPAIGNS',
];

export const WORK_PROJECTS: WorkProject[] = [
  {
    id: 'homepage-revamp',
    title: 'anatomy of a murder?',
    subtitle: 'Tearing down a sterile B2B SaaS homepage and rewriting it from scratch in days.',
    tag: 'COPYWRITING / PMM',
    href: 'https://substack.com/@awaaari/p-189107442',
    external: true,
    tilt: -3,
    drop: 0,
    palette: ['#1c1b1a', '#e33529', '#f3f3e9'],
    badge: 'SUBSTACK ESSAY',
  },
  {
    id: 'foss-booth',
    title: 'bringing whimsy and visitors to a very B2B booth',
    subtitle: 'Turning a 6ft×4ft kanban canvas and 13 custom stickers into the loudest booth at IndiaFOSS ’25.',
    tag: 'CREATIVE DIRECTION / DESIGN',
    href: '/creative-direction/bring-whimsy-and-visitors-to-a-very-B2B-booth',
    tilt: 1,
    drop: 14,
    palette: ['#262321', '#f3f3e9', '#e33529'],
    badge: 'PLANE × INDIAFOSS',
  },
  {
    id: 'product-hunt',
    title: 'my first full-blown, last-minute tornado campaign: Product Hunt.',
    subtitle: 'Launch film, 11-frame storyboard, teaser modal, competitor ads, and social storm in under a week.',
    tag: 'CREATIVE DIRECTION / CAMPAIGNS',
    href: '/creative-direction/product-hunt',
    tilt: -2,
    drop: 6,
    palette: ['#e33529', '#1c1b1a', '#f2a900'],
    badge: 'PRODUCT HUNT LAUNCH',
  },
  {
    id: 'email-drip',
    title: 'i snuck a comic strip into an e-mail drip',
    subtitle: '60+ onboarding emails across 7 Plane lifecycle drips that users actually replied to.',
    tag: 'E-MAIL MARKETING / COPYWRITING',
    href: '/email-marketing/comic-strip-in-a-drip',
    tilt: 4,
    drop: 9,
    palette: ['#afd8fb', '#1c1b1a', '#e33529'],
    badge: '60+ LIFECYCLE EMAILS',
  },
];

export const FAQS: FaqItem[] = [
  {
    index: '01',
    question: 'HOW SOON ARE YOU READY TO START?',
    answer: 'yesterday.',
  },
  {
    index: '02',
    question: 'HOW LONG HAVE YOU BEEN IN THE SHOW BIZ?',
    answer: 'long enough to empathize “business decisions” but short enough to take no shit.',
  },
  {
    index: '03',
    question: 'WHO SHOULD NOT HIRE YOU?',
    answer: 'if you want a yes-person or someone who “just” follows orders, i’m not your person. i also can’t work with folks without a backbone.',
  },
  {
    index: '04',
    question: 'WHAT’S THE FASTEST WAY TO GET YOUR BEST WORK?',
    answer: 'i work best with a coach and very specific feedback. i have this innate urge to learn that one can exploit. teach me and let me run.',
  },
  {
    index: '05',
    question: 'WHAT MAKES YOU DANGEROUS?',
    answer: 'agency + obsession.',
  },
  {
    index: '06',
    question: 'WHAT DO YOU STILL SUCK AT?',
    answer: 'i’m easily excited and easily bored. as dangerous as gasoline parked next to scented candles.',
  },
];

export const TIMELINE_POINTS: TimelinePoint[] = [
  { id: 'tl-1', index: '01', x: 10, y: 20, color: '#d71737', year: '2016', title: 'First Zine & Margin Notes', story: 'Filled school notebooks with crooked comics, headlines, and fake ads instead of physics formulas.' },
  { id: 'tl-2', index: '02', x: 18, y: 70, color: '#bc8f08', year: '2018', title: 'BITS Hyderabad + TEDx', story: 'Directed storytelling, speaker prep, and campus stage graphics at TEDxBITS Hyderabad.' },
  { id: 'tl-3', index: '03', x: 24, y: 34, color: '#7b8a22', year: '2019', title: 'First Solo Beach Trip', story: 'Packed a film camera and a notebook; learned how quiet mornings sharpen a voice.' },
  { id: 'tl-4', index: '04', x: 31, y: 78, color: '#ca500a', year: '2020', title: 'Late-Night Spec Ads', story: 'Started rewriting boring software homepages for fun until founders actually read them.' },
  { id: 'tl-5', index: '05', x: 37, y: 24, color: '#2f5dad', year: '2021', title: 'Bir Billing & Slow Mornings', story: 'Volunteered in a BnB for a month in Himachal, journaling at dawn and writing brand manifestos by noon.' },
  { id: 'tl-6', index: '06', x: 43, y: 58, color: '#e33529', year: '2021', title: 'Prashar Snow Trek', story: 'Got caught in knee-deep snow and realized discomfort makes the best stories.' },
  { id: 'tl-7', index: '07', x: 50, y: 18, color: '#ca2a52', year: '2022', title: '3 Months in Manali', story: 'Rode from Manali to Sarchu and back—equal parts altitude sickness and pure adrenaline.' },
  { id: 'tl-8', index: '08', x: 56, y: 72, color: '#0f7f78', year: '2022', title: 'Kodak Film Obsession', story: 'Obsessed with film photography recently; shot 35mm rolls across ghats, tea stalls, and ferries.' },
  { id: 'tl-9', index: '09', x: 62, y: 36, color: '#d71737', year: '2023', title: 'Vietnam Painting Classes', story: 'Picked up art classes in a quaint village in Vietnam and learned to be gloriously bad at something new.' },
  { id: 'tl-10', index: '10', x: 68, y: 80, color: '#2f5dad', year: '2023', title: 'Certified Open Water Diver', story: 'Went 18 meters under in Lakshadweep where nobody can Slack you. Best creative reset ever.' },
  { id: 'tl-11', index: '11', x: 74, y: 24, color: '#ca500a', year: '2024', title: 'Joined Plane', story: 'Entered B2B dev-tools marketing and immediately refused to write beige enterprise copy.' },
  { id: 'tl-12', index: '12', x: 79, y: 60, color: '#bc8f08', year: '2024', title: '7 Drips & 60+ Emails', story: 'Turned lifecycle onboarding into a recurring comic strip that paying customers wrote fan mail about.' },
  { id: 'tl-13', index: '13', x: 84, y: 20, color: '#7b8a22', year: '2025', title: 'Product Hunt Tornado', story: 'Pulled off a full launch film, 11-frame storyboard, ad blitz, and social war-room in under 7 days.' },
  { id: 'tl-14', index: '14', x: 88, y: 74, color: '#e33529', year: '2025', title: 'IndiaFOSS ’25 Booth', story: 'Built a 6ft×4ft live kanban wall and 13 peelable developer stickers that stole the conference.' },
  { id: 'tl-15', index: '15', x: 92, y: 40, color: '#0f7f78', year: '2025', title: 'Short Film & Analog Lab', story: 'Shot "the joy of living alone", designed posters for neighbors, and kept getting hands dirty.' },
  { id: 'tl-16', index: '16', x: 95, y: 66, color: '#ca2a52', year: '2026', title: 'workprince.com', story: 'Shipped an interactive portfolio built with obsession, red ink, and zero interest in normal.' },
];

export const CORKBOARD_ITEMS: CorkboardItem[] = [
  { id: 'cb-1', kind: 'polaroid', title: 'Manali–Sarchu', note: 'rode from Manali to Sarchu and back.', x: 4, y: 7, rotate: -6, tapeColor: 'var(--tape-teal)', accent: '#3d7a80', bg: '#cfe3ea' },
  { id: 'cb-2', kind: 'polaroid', title: 'TEDx BITS Hyd', note: 'backstage chaos & cue cards', x: 20, y: 5, rotate: 4, tapeColor: 'var(--tape-ochre)', accent: '#e33529', bg: '#f4e8d8' },
  { id: 'cb-3', kind: 'polaroid', title: '2019 Solo Beach', note: 'first solo trip. [2019]', x: 37, y: 9, rotate: -3, tapeColor: 'var(--tape-blush)', accent: '#2b52d9', bg: '#dce9f7' },
  { id: 'cb-4', kind: 'polaroid', title: 'Bir Billing BnB', note: 'volunteered in a BnB for a month in Himachal.', x: 54, y: 5, rotate: 5, tapeColor: 'var(--tape-cream)', accent: '#486b42', bg: '#dfecd8' },
  { id: 'cb-5', kind: 'polaroid', title: 'Fresh Ink', note: 'impulsive tattoos & stories', x: 71, y: 8, rotate: -5, tapeColor: 'var(--tape-rust)', accent: '#1c1b1a', bg: '#eee8de' },
  { id: 'cb-6', kind: 'polaroid', title: 'Vietnam Painting', note: 'i picked up art classes in a quaint village in Vietnam.', x: 83, y: 11, rotate: 6, tapeColor: 'var(--tape-teal)', accent: '#d96b27', bg: '#fae5d2' },
  { id: 'cb-7', kind: 'polaroid', title: 'Jaisalmer Dunes', note: 'slept in a desert and saw shooting *s', x: 7, y: 45, rotate: 3, tapeColor: 'var(--tape-ochre)', accent: '#b87624', bg: '#f7ead2' },
  { id: 'cb-8', kind: 'polaroid', title: 'Prashar Snow', note: 'frozen toes, full heart', x: 24, y: 47, rotate: -4, tapeColor: 'var(--tape-cream)', accent: '#4c6d8c', bg: '#e6eff6' },
  { id: 'cb-9', kind: 'polaroid', title: 'Lakshadweep', note: "i'm a CERTIFIED OPEN WATER SCUBA DIVER!", x: 42, y: 44, rotate: 2, tapeColor: 'var(--tape-teal)', accent: '#14788c', bg: '#d4f0f4' },
  { id: 'cb-10', kind: 'polaroid', title: 'Manali 3 Months', note: 'woodstove & mountain mornings', x: 60, y: 48, rotate: -6, tapeColor: 'var(--tape-rust)', accent: '#5e4b3c', bg: '#ede4da' },
  { id: 'cb-11', kind: 'polaroid', title: 'Kodak Film Cam', note: 'OBSESSED with film photography recently.', x: 77, y: 43, rotate: 4, tapeColor: 'var(--tape-blush)', accent: '#f2a900', bg: '#faf1d6' },
  { id: 'cb-12', kind: 'polaroid', title: 'Scuba Log #4', note: 'parrotfish & reef silence', x: 16, y: 71, rotate: -2, tapeColor: 'var(--tape-teal)', accent: '#1d5e8a', bg: '#d6eaf8' },
  { id: 'cb-13', kind: 'polaroid', title: 'Me Clicking You', note: 'chasing golden hour everywhere', x: 52, y: 70, rotate: 3, tapeColor: 'var(--tape-ochre)', accent: '#e33529', bg: '#f6e1df' },
  { id: 'cb-s1', kind: 'sticker', title: 'BACKPACK', note: 'carry-on only', x: 34, y: 33, rotate: -10, accent: '#e33529', bg: '#fff' },
  { id: 'cb-s2', kind: 'sticker', title: 'DO IT FOR THE PLOT', note: 'house rule', x: 38, y: 74, rotate: -4, accent: '#e33529', bg: '#f4ced3' },
  { id: 'cb-s3', kind: 'sticker', title: 'BRAVE ENOUGH TO BE BAD', note: 'at something new', x: 69, y: 72, rotate: 6, accent: '#2b52d9', bg: '#afd8fb' },
  { id: 'cb-s4', kind: 'sticker', title: 'HANGING PLANT', note: 'water me pls', x: 84, y: 66, rotate: -8, accent: '#367546', bg: '#e3f2e6' },
];

export const FILMS: FilmItem[] = [
  { id: 'truman', title: 'THE TRUMAN SHOW', year: '1998', director: 'Peter Weir', note: 'Made me obsessed with walking straight through painted sky walls.', bg: '#203a56', accent: '#afd8fb' },
  { id: 'eeaao', title: 'EVERYTHING EVERYWHERE ALL AT ONCE', year: '2022', director: 'Daniels', note: 'Proof that maximalist chaos and deep sincerity can hold hands.', bg: '#311a26', accent: '#f2a900' },
  { id: 'gangubai', title: 'GANGUBAI KATHIAWADI', year: '2022', director: 'Sanjay Leela Bhansali', note: 'Unapologetic presence in white, red bindi, and razor-sharp wit.', bg: '#471514', accent: '#e33529' },
  { id: 'khaleja', title: 'KHALEJA', year: '2010', director: 'Trivikram Srinivas', note: 'Sharpest dialogue timing, effortless irreverence, peak comfort watch.', bg: '#3e2d18', accent: '#f2a900' },
  { id: 'bear', title: 'THE BEAR', year: '2022–', director: 'Christopher Storer', note: 'Every second counts. Chaos turned into craft under fluorescent lights.', bg: '#18242c', accent: '#f3f3e9' },
  { id: 'fleabag', title: 'FLEABAG', year: '2016', director: 'Phoebe Waller-Bridge', note: 'Taught me how breaking the fourth wall cuts straight to truth.', bg: '#361922', accent: '#f4ced3' },
  { id: 'past-lives', title: 'PAST LIVES', year: '2023', director: 'Celine Song', note: 'Every unspoken line carries just as much weight as the spoken ones.', bg: '#202636', accent: '#afd8fb' },
];

export const MANIFESTO_QUOTES: ManifestoQuote[] = [
  { index: '001', text: "DON'T TAKE NO SHIT" },
  { index: '002', text: 'PATHS ARE MADE BY WALKING' },
  { index: '003', text: 'BETTER PROLIFIC THAN PERFECT' },
  { index: '004', text: 'WHATEVER YOU DO, BE OUTRAGEOUS' },
  { index: '005', text: "THERE'S POETRY IN EVERYTHING. FIND IT" },
  { index: '006', text: 'FEAR IS A MILE WIDE BUT ONLY AN INCH DEEP' },
  { index: '007', text: 'IF YOU AIM AT NOTHING, YOU WILL HIT IT EVERY TIME' },
  { index: '008', text: 'IT IS NEVER TOO LATE TO BE WHAT YOU MIGHT HAVE BEEN' },
  { index: '009', text: 'NO MATTER HOW YOU FEEL, GET UP, DRESS UP, AND SHOW UP' },
  { index: '010', text: 'TO LIVE IS THE RAREST THING IN THE WORLD. MOST PEOPLE EXIST, THAT IS ALL' },
  { index: '011', text: "NO COMPLAINING ABOUT A SITUATION UNLESS YOU'RE PREPARED TO DO SOMETHING TO MAKE IT BETTER" },
  { index: '012', text: "THE ENTIRE POINT OF LIFE IS TO BE SO WILDLY PASSIONATE THAT PEOPLE CAN'T DECIDE IF YOU'RE CRAZY OR A GENIUS" },
];

export const BROLL_PHOTOS: BRollPhoto[] = [
  { id: 'br-1', location: '/allepey boats', caption: 'Dawn houseboats drifting past coconut palms in Alleppey.', camera: 'Kodak Gold 200', palette: ['#2f5d62', '#dfeeea', '#e33529'] },
  { id: 'br-2', location: '/udaipur', caption: 'Afternoon light hitting limestone arches over Lake Pichola.', camera: 'Portra 400', palette: ['#d89c60', '#f6ecd9', '#3a4f66'] },
  { id: 'br-3', location: '/varkala', caption: 'Red laterite cliffs and salt spray before sunset.', camera: 'ColorPlus 200', palette: ['#b8432e', '#afd8fb', '#1c1b1a'] },
  { id: 'br-4', location: '/munnar', caption: 'Mist swallowing endless emerald tea ridges at 6am.', camera: 'Fuji Superia', palette: ['#355e3b', '#dfe8dc', '#f2a900'] },
  { id: 'br-5', location: '/pushkar', caption: 'Brass bells, marigold garlands, and dusty bazaar shadows.', camera: 'Kodak Gold 200', palette: ['#e37b29', '#f4e3c1', '#26211e'] },
  { id: 'br-6', location: '/danang', caption: 'Plastic stools, iced Vietnamese coffee, and monsoon skies.', camera: 'CineStill 800T', palette: ['#1d3557', '#e63946', '#f1faee'] },
  { id: 'br-7', location: '/manali', caption: 'Pine smoke and frost on a wooden cabin balcony.', camera: 'Portra 400', palette: ['#415a77', '#e0e1dd', '#c65c42'] },
  { id: 'br-8', location: '/sarchu', caption: 'Prayer flags snapping in 14,000ft mountain wind.', camera: 'Kodak Ultramax', palette: ['#2b52d9', '#e33529', '#f2a900'] },
  { id: 'br-9', location: '/jaisalmer', caption: 'Golden sandstone battlements glowing at blue hour.', camera: 'ColorPlus 200', palette: ['#c98a3c', '#2b2d42', '#f3f3e9'] },
  { id: 'br-10', location: '/lakshadweep', caption: 'Turquoise shallows clear down to the coral floor.', camera: 'Kodak Ektar', palette: ['#1b9aaa', '#d8f3dc', '#f2a900'] },
  { id: 'br-11', location: '/bir-billing', caption: 'Paragliders speckling an apricot Himalayan twilight.', camera: 'Portra 400', palette: ['#e76f51', '#264653', '#f4a261'] },
  { id: 'br-12', location: '/hyderabad', caption: 'Midnight Irani chai and red tail-lights after rain.', camera: 'CineStill 800T', palette: ['#1c1b1a', '#e33529', '#f2a900'] },
  { id: 'br-13', location: '/prashar-lake', caption: 'Floating island surrounded by freshly fallen January snow.', camera: 'Ilford HP5', palette: ['#2b2d42', '#edf2f4', '#8d99ae'] },
  { id: 'br-14', location: '/hoi-an', caption: 'Yellow plaster walls and paper lanterns swinging in rhythm.', camera: 'Kodak Gold 200', palette: ['#e9c46a', '#e76f51', '#264653'] },
  { id: 'br-15', location: '/bengaluru', caption: 'Pink tabebuia blossoms scattered across Indiranagar pavement.', camera: 'Portra 160', palette: ['#f4ced3', '#354f52', '#f3f3e9'] },
  { id: 'br-16', location: '/gokarna', caption: 'Empty footpath between Kudle cliff and Om beach.', camera: 'ColorPlus 200', palette: ['#457b9d', '#e9c46a', '#1d3557'] },
  { id: 'br-17', location: '/kasol', caption: 'Roaring Parvati river stones and wool socks drying.', camera: 'Fuji C200', palette: ['#3a5a40', '#dad7cd', '#a3b18a'] },
  { id: 'br-18', location: '/jaipur', caption: 'Terracotta courtyards and geometric sunlight.', camera: 'Kodak Ektar', palette: ['#d4745e', '#f3f3e9', '#1c1b1a'] },
];

export const PLAYGROUND_SECTIONS = [
  { id: 'pg-short-film', label: 'SHORT FILM', thumbBg: '#231f20' },
  { id: 'pg-photography', label: 'PHOTOGRAPHY', thumbBg: '#d8b44c' },
  { id: 'pg-canva', label: 'PORTFOLIO DESIGN', thumbBg: '#f4ced3' },
  { id: 'pg-ads', label: 'ADVERTISEMENTS', thumbBg: '#e33529' },
  { id: 'pg-posters', label: 'POSTERS', thumbBg: '#2b52d9' },
  { id: 'pg-hobbies', label: 'ANALOG HOBBIES', thumbBg: '#5e8c61' },
  { id: 'pg-banners', label: 'LINKEDIN BANNERS', thumbBg: '#1c1b1a' },
  { id: 'pg-subtitles', label: 'SUBTITLES', thumbBg: '#3a342e' },
];

export const PLAYGROUND_DECKS = [
  {
    id: 'plane-ads',
    title: 'Plane ads',
    caption: "a 'switch to Plane' campaign that i directed... didn't get approved btw :P",
    cards: [
      { headline: 'STOP FORCE FITTING', sub: 'Your product team is not a spreadsheet.', bg: '#e33529', fg: '#f3f3e9' },
      { headline: 'EXIT THE MAZE', sub: 'Switch to Plane in 4 minutes flat.', bg: '#1c1b1a', fg: '#f3f3e9' },
      { headline: 'LESS TICKET TAX', sub: 'More actual shipping, fewer status meetings.', bg: '#f2a900', fg: '#1c1b1a' },
      { headline: 'BYE, BLOAT', sub: 'Keep velocity without the 42-tab hangover.', bg: '#2b52d9', fg: '#f3f3e9' },
      { headline: 'OPEN SOURCE SOUL', sub: 'Built for builders who hate sluggish UI.', bg: '#f4ced3', fg: '#1c1b1a' },
      { headline: 'SHIP ON FRIDAY', sub: 'Because your tools didn’t slow you down.', bg: '#2e5945', fg: '#f3f3e9' },
    ],
  },
  {
    id: 'postcards',
    title: 'postcards',
    caption: 'hand-lettered & film-backed snail mail i send to people i adore',
    cards: [
      { headline: 'WISH YOU WERE HERE', sub: 'Postmark: Bir Billing, HP', bg: '#f4ced3', fg: '#1c1b1a' },
      { headline: 'SEND MORE FILM', sub: '36 exposures of morning light', bg: '#afd8fb', fg: '#1c1b1a' },
      { headline: 'STAY WEIRD', sub: 'Note from a rainy Bangalore cafe', bg: '#f3f3e9', fg: '#e33529' },
      { headline: 'CHAI AT DAWN', sub: 'Sarchu pass checkpoint', bg: '#f2a900', fg: '#1c1b1a' },
      { headline: 'NO WI-FI ZONE', sub: 'Somewhere near Varkala cliff', bg: '#1c1b1a', fg: '#f3f3e9' },
    ],
  },
  {
    id: 'posters',
    title: 'posters',
    caption: "some posters i've made for my neighbourhood aunties and friends",
    cards: [
      { headline: 'SUNDAY GARAGE SALE', sub: 'Filter coffee free for early birds', bg: '#e33529', fg: '#f3f3e9' },
      { headline: 'LOST ORANGE CAT', sub: 'Answers to "Biscuit" & tuna cans', bg: '#f2a900', fg: '#1c1b1a' },
      { headline: 'ROOFTOP FILM CLUB', sub: 'Bring a cushion & strong opinions', bg: '#1c1b1a', fg: '#f4ced3' },
      { headline: 'COMMUNITY POTLUCK', sub: 'No store-bought samosas allowed', bg: '#2b52d9', fg: '#f3f3e9' },
    ],
  },
  {
    id: 'things-i-make',
    title: 'things i make',
    caption: 'i love getting my hands dirty — gouache, clay, linocut & zines',
    cards: [
      { headline: 'RED GOUACHE STUDY', sub: 'Da Nang studio afternoon #02', bg: '#c65c42', fg: '#f3f3e9' },
      { headline: 'LINOCUT STAMP', sub: 'Carved rubber block print #07', bg: '#1c1b1a', fg: '#e33529' },
      { headline: 'CLAY ESPRESSO CUP', sub: 'Wonky wheel-thrown stoneware', bg: '#d6c7b2', fg: '#1c1b1a' },
      { headline: 'FOLDED 8-PAGE ZINE', sub: 'Stapled manifesto on creative bravery', bg: '#f4ced3', fg: '#1c1b1a' },
      { headline: 'WATERCOLOR POSTER', sub: 'Saturated botanical chaos', bg: '#3c7a79', fg: '#f3f3e9' },
    ],
  },
  {
    id: 'linkedin-banners',
    title: 'linkedin banners',
    caption: 'custom editorial headers that refuse corporate stock gradients',
    cards: [
      { headline: 'ANTI-BEIGE COPY', sub: '1584 × 396 typographic punch', bg: '#e33529', fg: '#f3f3e9' },
      { headline: 'BUILD IN PUBLIC', sub: 'Hand-drawn annotations banner', bg: '#1c1b1a', fg: '#f2a900' },
      { headline: 'STORYTELLER MODE', sub: 'Bold Swiss grid + mono index', bg: '#afd8fb', fg: '#1c1b1a' },
    ],
  },
];

export const FOSS_STICKERS = [
  { id: 'plane-mark', label: 'PLANE MARK', bg: '#1c1b1a', fg: '#f3f3e9', accent: '#3f76ff' },
  { id: 'coffee-needed', label: 'COFFEE NEEDED', bg: '#f2a900', fg: '#1c1b1a', accent: '#1c1b1a' },
  { id: 'gantt-stop', label: 'GANTT STOP', bg: '#e33529', fg: '#f3f3e9', accent: '#f3f3e9' },
  { id: 'async', label: 'ASYNC > SYNC', bg: '#afd8fb', fg: '#1c1b1a', accent: '#2b52d9' },
  { id: 'fragile', label: 'FRAGILE: PROD', bg: '#f3f3e9', fg: '#e33529', accent: '#e33529' },
  { id: 'projects-wiki-ai', label: 'PROJECTS + WIKI + AI', bg: '#2b52d9', fg: '#f3f3e9', accent: '#f2a900' },
  { id: 'may-the-source', label: 'MAY THE SOURCE BE WITH YOU', bg: '#1c1b1a', fg: '#f2a900', accent: '#f2a900' },
  { id: 'status-blocked', label: 'STATUS: BLOCKED', bg: '#f4ced3', fg: '#1c1b1a', accent: '#e33529' },
  { id: 'fork-yeah', label: 'FORK YEAH', bg: '#e33529', fg: '#f3f3e9', accent: '#1c1b1a' },
  { id: 'plane-ai', label: 'PLANE AI', bg: '#3f76ff', fg: '#fff', accent: '#fff' },
  { id: 'commitment-issues', label: 'COMMITMENT ISSUES', bg: '#1c1b1a', fg: '#f4ced3', accent: '#e33529' },
  { id: 'cmd-k', label: '⌘K EVERYTHING', bg: '#f3f3e9', fg: '#1c1b1a', accent: '#2b52d9' },
  { id: 'plane-wordmark', label: 'PLANE.SO', bg: '#265c42', fg: '#f3f3e9', accent: '#f2a900' },
];

export const EMAIL_DRIP_STRIPS = [
  {
    id: 'trial',
    heading: 'E-MAILS TO TRIAL USERS',
    summary: 'Instead of dry "Day 3: Create a project" nudges, each email opened with a 3-panel character comic poking fun at sprint chaos, then handed over one crystal-clear workflow win.',
    emails: Array.from({ length: 9 }, (_, i) => ({
      id: `trial-${i + 1}`,
      day: `DAY 0${i + 1}`,
      subject: [
        'Your tabs called. They want a break.',
        'The ghost of standups past',
        'Why your roadmap looks like spaghetti',
        'Meet Intake: your new bouncer',
        '3 clicks to zero lost bug reports',
        'Cycles without the existential dread',
        'Pages that live next to your issues',
        'Still wrestling that legacy tracker?',
        'One last comic before trial ends',
      ][i],
      hook: [
        'Panel 1: 47 open Jira tabs. Panel 2: Developer crying in binary.',
        'Panel 1: "Quick 5-min sync" hits minute 58.',
        'Panel 1: PM drawing arrows across three whiteboards.',
        'Panel 1: Slack thread buried under 94 memes.',
        'Panel 1: QA waving red flags from the ceiling.',
        'Panel 1: Sprint scope doubles overnight.',
        'Panel 1: Docs lost in folder-inside-folder.',
        'Panel 1: Loading spinner old enough to vote.',
        'Panel 1: Hero ships on Friday at 4:59 PM.',
      ][i],
    })),
  },
  {
    id: 'free',
    heading: 'E-MAILS TO FREE USERS',
    summary: 'Built for small teams discovering Plane organically—pairing playful visual storytelling with sharp "aha" moments around Views, Modules, and keyboard speed.',
    emails: Array.from({ length: 8 }, (_, i) => ({
      id: `free-${i + 1}`,
      day: `STEP 0${i + 1}`,
      subject: [
        '⌘K is your new superpower',
        'Views: slice work without breaking it',
        'Stop losing specs in Google Docs',
        'Modules for big messy bets',
        'Custom states that fit your brain',
        'Invite the designer without fear',
        'GitHub sync that actually behaves',
        'Ready when your team outgrows chaos',
      ][i],
      hook: [
        'Comic: Mouse breaks; keyboard hero takes the wheel.',
        'Comic: Same mountain, four completely different maps.',
        'Comic: Specs and tasks finally move in together.',
        'Comic: Breaking a monolith into bite-sized wins.',
        'Comic: "In Review (For Real This Time)" column.',
        'Comic: Clean UI saves a designer from grey-box grief.',
        'Comic: PR merged = issue closed automatically.',
        'Comic: Team levels up without a consultant.',
      ][i],
    })),
  },
  {
    id: 'paid',
    heading: 'E-MAILS SENT TO PAID CUSTOMERS',
    summary: 'Retention & expansion shouldn’t read like a billing receipt. We turned feature launches and enterprise tips into collectible comic dispatches.',
    emails: Array.from({ length: 8 }, (_, i) => ({
      id: `paid-${i + 1}`,
      day: `ISSUE 0${i + 1}`,
      subject: [
        'Welcome to the fast lane',
        'Plane AI just read the whole thread',
        'Time tracking without micromanagement',
        'Cross-project roadmaps in 60 seconds',
        'Automations that work the night shift',
        'Executive views without status-doc pain',
        'What shipped this month (zero fluff)',
        'A love letter to fast teams',
      ][i],
      hook: [
        'Comic: Rolling out the red carpet (minus the cheese).',
        'Comic: AI summarizes 82 comments in one breath.',
        'Comic: Zero timesheet guilt, clean velocity.',
        'Comic: Three teams walking in step.',
        'Comic: Robots filing repetitive chores away.',
        'Comic: Leadership gets clarity without pinging devs.',
        'Comic: Changelog illustrated like a Sunday strip.',
        'Comic: Thank-you card from the Plane crew.',
      ][i],
    })),
  },
];

export const FAN_MAIL_NOTES = [
  { author: 'Engineering Lead @ Series B SaaS', text: '“I literally never read SaaS onboarding emails. I forwarded your comic drip to our whole #random Slack channel.”', side: 'left' as const },
  { author: 'Founder, DevTools Startup', text: '“Wait—who writes your lifecycle emails?? That Day 3 comic about eternal standups sold half our team on switching.”', side: 'right' as const },
  { author: 'Product Designer', text: '“B2B software usually sounds like a refrigerator manual. This felt like getting a zine from a friend.”', side: 'left' as const },
  { author: 'VP of Product', text: '“Our team replied just to see if a real human wrote it. Best onboarding sequence we’ve seen all year.”', side: 'right' as const },
];
