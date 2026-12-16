export type HomeSectionId = 'hero' | 'quote' | 'person' | 'work' | 'faqs' | 'hire';

export interface NavLinkItem {
  id: string;
  label: string;
  to: string;
  visible: boolean;
}

export interface SocialLinkItem {
  label: string;
  href: string;
}

export interface FooterLinkItem {
  label: string;
  index: string;
  to: string;
  external?: boolean;
}

export interface CmsWorkProject {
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
  imageUrl?: string;
}

export interface CmsFaqItem {
  index: string;
  question: string;
  answer: string;
}

export interface CmsTimelinePoint {
  id: string;
  index: string;
  x: number;
  y: number;
  color: string;
  year: string;
  title: string;
  story: string;
}

export interface CmsCorkboardItem {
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
  imageUrl?: string;
}

export interface CmsFilmItem {
  id: string;
  title: string;
  year: string;
  director: string;
  note: string;
  bg: string;
  accent: string;
  posterUrl?: string;
}

export interface CmsManifestoQuote {
  index: string;
  text: string;
}

export interface CmsPlaygroundScatterPhoto {
  id: string;
  label: string;
  imageUrl: string;
  x: number;
  y: number;
  r: number;
  col4Row?: number;
}

export interface CmsPlaygroundCard {
  id: string;
  title: string;
  sub: string;
  imageUrl: string;
}

export interface CmsPlaygroundDeck {
  id: string;
  title: string;
  caption: string;
  cards: CmsPlaygroundCard[];
}

export interface CmsBRollCustomItem {
  id: string;
  caption: string;
  imageUrl: string;
  w: number;
  h: number;
}

export interface SiteContent {
  seo: {
    siteTitle: string;
    metaDescription: string;
    ogImageUrl: string;
  };
  branding: {
    logoName: string;
    copyright: string;
    handmadeLabel: string;
    awwwardsUrl: string;
    showAwwwardsBadge: boolean;
  };
  navigation: {
    links: NavLinkItem[];
    socials: SocialLinkItem[];
  };
  footer: {
    tagline: string;
    conversationLead: string;
    contactEmail: string;
    backToTopLabel: string;
    links: FooterLinkItem[];
  };
  homeSectionOrder: HomeSectionId[];
  hiddenHomeSections: HomeSectionId[];
  hero: {
    helloWord: string;
    firstNamePrompt: string;
    meetWord: string;
    byline: string;
    nameWord: string;
    portraitUrl: string;
    showDoodles: boolean;
  };
  quote: {
    text: string;
    attribution: string;
  };
  services: {
    heading: string;
    bodyLine1: string;
    bodyLine2: string;
    ctaLabel: string;
    ctaHref: string;
    skills: string[];
  };
  projects: CmsWorkProject[];
  workPage: {
    headingLine1: string;
    headingLine2: string;
    wallWord: string;
    redLine1: string;
    redLine2: string;
  };
  faqs: {
    heading: string;
    items: CmsFaqItem[];
  };
  hire: {
    inkPhrase: string;
    overlayWords: [string, string, string, string];
    email: string;
  };
  about: {
    videoHeroLines: [string, string, string, string, string];
    videoQuote: string;
    videoPosterUrl: string;
    constellationText: string;
    mosaicText: string;
    timelineQuote: string;
    timelineAuthor: string;
    timelinePoints: CmsTimelinePoint[];
    corkboardHeading: string;
    corkboardItems: CmsCorkboardItem[];
    filmsHeading: string;
    films: CmsFilmItem[];
    manifestoHeading: string;
    manifestoQuotes: CmsManifestoQuote[];
  };
  playground: {
    shortFilmCaption: string;
    shortFilmYoutubeId: string;
    shortFilmThumbUrl: string;
    scatterShotLabel: string;
    scatterNote: string;
    scatterPhotos: CmsPlaygroundScatterPhoto[];
    canvaNote: string;
    canvaTag: string;
    canvaCoverUrl: string;
    canvaEmbedUrl: string;
    subtitlesHeading: string;
    amrakYoutubeId: string;
    amrakCreditsUrl: string;
    aegisubImageUrl: string;
    decks: CmsPlaygroundDeck[];
  };
  broll: {
    customItems: CmsBRollCustomItem[];
    removedDefaultIds: number[];
    overrides: Record<string, { caption?: string; imageUrl?: string }>;
  };
}

export interface MediaAsset {
  id: string;
  folder: string;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  width: number;
  height: number;
  storage_path?: string;
  url: string;
  created_at: string;
}

export interface RevisionItem {
  id: number;
  action: string;
  summary: string;
  created_at: string;
  has_snapshot: boolean | number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  is_read: boolean | number;
  created_at: string;
}
