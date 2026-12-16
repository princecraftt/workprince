import { SiteContent } from '../types/cms';
import {
  CORKBOARD_ITEMS,
  FAQS,
  FILMS,
  FOOTER_INDEXED_LINKS,
  MANIFESTO_QUOTES,
  NAV_LINKS,
  SKILLS,
  SOCIAL_LINKS,
  TIMELINE_POINTS,
  WORK_PROJECTS,
} from './portfolioData';
import {
  AEGISUB_DESK_URI,
  ALBUM_DECKS,
  AMRAK_CREDITS_URI,
  CANVA_COVER_URI,
  SCATTER_PHOTOS,
} from './playgroundMedia';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  seo: {
    siteTitle: 'workprince — copywriter / marketer / artist',
    metaDescription: 'Portfolio of a copywriter, marketer, and artist with chutzpah.',
    ogImageUrl: '/hero-prince.png',
  },
  branding: {
    logoName: 'Prince',
    copyright: '© 2026 PRINCE, ALL RIGHTS RESERVED.',
    handmadeLabel: 'HANDMADE WITH 🫀 AND 🧠 AND',
    awwwardsUrl: 'https://www.awwwards.com/',
    showAwwwardsBadge: true,
  },
  navigation: {
    links: NAV_LINKS.map((l) => ({ id: l.label.toLowerCase(), label: l.label, to: l.to, visible: true })),
    socials: SOCIAL_LINKS,
  },
  footer: {
    tagline: 'a copywriter/marketer/artist with chutzpah.',
    conversationLead: 'i’m even better in conversation.\nsay hi at',
    contactEmail: 'prince@workprince.com',
    backToTopLabel: '[ BACK TO TOP ]',
    links: FOOTER_INDEXED_LINKS,
  },
  homeSectionOrder: ['hero', 'quote', 'person', 'work', 'faqs', 'hire'],
  hiddenHomeSections: [],
  hero: {
    helloWord: 'HELLO',
    firstNamePrompt: '{{ first name }}',
    meetWord: 'MEET',
    byline: 'A COPYWRITER/MARKETER/ARTIST WITH CHUTZPAH.',
    nameWord: 'PRINCE',
    portraitUrl: '/hero-prince.png',
    showDoodles: true,
  },
  quote: {
    text: '“and, what you’ll be is a gamechanger, troublemaker, disruptor and envelope pusher… thats your role. thats your destiny.”',
    attribution: '— my ex-boss',
  },
  services: {
    heading: 'I’M YOUR PERSON TO GET SH*T DONE',
    bodyLine1:
      'i’ve torn websites down and rebuilt in dayss. i’ve rescued campaigns from being just beige B2B crap. i’ve written copy that my customers rave about and buy from. name it, i’ve done it. if not, eh, i’ll just figure it out.',
    bodyLine2: 'whenever, wherever, i don’t do mediocre.',
    ctaLabel: '[ PUT ME TO WORK ]',
    ctaHref: '/work',
    skills: SKILLS,
  },
  projects: WORK_PROJECTS,
  workPage: {
    headingLine1: "WORK I'M SUPER",
    headingLine2: 'PROUD OF',
    wallWord: 'LOVE',
    redLine1: 'SOLVING PROBLEMS',
    redLine2: "DIDN'T CREATE",
  },
  faqs: {
    heading: 'BEFORE\nYOU\nASK...',
    items: FAQS,
  },
  hire: {
    inkPhrase: 'hire your unfair advantage.',
    overlayWords: ['HIRE', 'ADVANTAGE', 'UNFAIR', 'YOUR'],
    email: 'prince@workprince.com',
  },
  about: {
    videoHeroLines: ['I', 'WANT', 'A', 'BIG', 'LIFE.'],
    videoQuote: 'BEING A COWARD IS CUTE ONLY IN THE WIZARD OF OZ.',
    videoPosterUrl: '',
    constellationText: 'i’m a constellation of everything that’s happened to me...',
    mosaicText: '...and a mosaic of every place i’ve been to...',
    timelineQuote:
      'You can’t connect the dots looking forward; you can only connect them looking backwards',
    timelineAuthor: '- Steve Jobs',
    timelinePoints: TIMELINE_POINTS,
    corkboardHeading: '... and a scrapbook of every adventure ive lived through...',
    corkboardItems: CORKBOARD_ITEMS,
    filmsHeading: '...AND A MUSEUM OF CINEMA THAT DENTED ME...',
    films: FILMS,
    manifestoHeading: '... AND A SUM OF EVERYTHING I’VE LEARNED ON THE WAY.',
    manifestoQuotes: MANIFESTO_QUOTES,
  },
  playground: {
    shortFilmCaption:
      'a small video i shot with my actor friend about the joy of living alone...',
    shortFilmYoutubeId: '3VtMVO22pgc',
    shortFilmThumbUrl: 'https://img.youtube.com/vi/3VtMVO22pgc/maxresdefault.jpg',
    scatterShotLabel: 'SHOT ON IPHONE 14',
    scatterNote: 'some pictures i’ve clicked of my actor friend ♥',
    scatterPhotos: SCATTER_PHOTOS.map((p) => ({
      id: p.id,
      label: p.label,
      imageUrl: p.src,
      x: p.x,
      y: p.y,
      r: p.r,
      col4Row: p.col4Row,
    })),
    canvaNote: 'a portfolio i built for my filmmaker friend under three hours',
    canvaTag: 'MADE IN CANVA',
    canvaCoverUrl: CANVA_COVER_URI,
    canvaEmbedUrl:
      'https://www.canva.com/design/DAHCfxggmOY/DkSaQ6CRsdrUgWJDBFVkQw/view?embed',
    subtitlesHeading: 'i’ve written subtitles for few documentaries and short films...',
    amrakYoutubeId: 'bDLbjgsioH0',
    amrakCreditsUrl: AMRAK_CREDITS_URI,
    aegisubImageUrl: AEGISUB_DESK_URI,
    decks: [
      {
        id: ALBUM_DECKS[0].id,
        title: 'Plane ads',
        caption: 'these are some ads that i worked on for the “air-gapped” plan of Plane.',
        cards: ALBUM_DECKS[0].cards.map((c) => ({
          id: c.id,
          title: c.title,
          sub: c.sub,
          imageUrl: c.src,
        })),
      },
      {
        id: ALBUM_DECKS[1].id,
        title: 'posters',
        caption: "some posters i’ve made for my neighborhood aunties and friends",
        cards: ALBUM_DECKS[1].cards.map((c) => ({
          id: c.id,
          title: c.title,
          sub: c.sub,
          imageUrl: c.src,
        })),
      },
      {
        id: ALBUM_DECKS[2].id,
        title: 'postcards',
        caption:
          'a “switch to Plane” campaign that i directed. sketches and posters made by my designer. didn’t get approved btw :p',
        cards: ALBUM_DECKS[2].cards.map((c) => ({
          id: c.id,
          title: c.title,
          sub: c.sub,
          imageUrl: c.src,
        })),
      },
      {
        id: ALBUM_DECKS[3].id,
        title: 'things i make',
        caption: 'i love getting my hands dirty.',
        cards: ALBUM_DECKS[3].cards.map((c) => ({
          id: c.id,
          title: c.title,
          sub: c.sub,
          imageUrl: c.src,
        })),
      },
      {
        id: ALBUM_DECKS[4].id,
        title: 'linkedin banners',
        caption: 'some linkedin banners i made',
        cards: ALBUM_DECKS[4].cards.map((c) => ({
          id: c.id,
          title: c.title,
          sub: c.sub,
          imageUrl: c.src,
        })),
      },
    ],
  },
  broll: {
    customItems: [],
    removedDefaultIds: [],
    overrides: {},
  },
};
