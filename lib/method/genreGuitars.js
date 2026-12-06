import { GENRES } from '../style';

export const COURSE_GENRE_STORE = 'gdCourseGenre.v1';

export const COURSE_GENRES = GENRES;

export const GUITAR_ART = {
  rock: {
    slug: 'rock',
    alt: 'A cherry-red pointed offset electric guitar with chrome hardware and a plain unbranded headstock'
  },
  metal: {
    slug: 'metal',
    alt: 'A gloss-black pointed-horn electric guitar with blood-red beveled edges, black hardware, and a plain unbranded headstock'
  },
  blues: {
    slug: 'blues',
    alt: 'A tobacco-sunburst semi-hollow electric guitar with cream binding, f-holes, and a plain unbranded headstock'
  },
  jazz: {
    slug: 'jazz',
    alt: 'A natural blonde jazz archtop guitar with gold hardware, f-holes, and a plain unbranded headstock'
  },
  country: {
    slug: 'country',
    alt: 'A butterscotch single-cut electric guitar with a maple neck, black pickguard, and a plain unbranded headstock'
  },
  funk: {
    slug: 'funk',
    alt: 'A seafoam-green double-cut electric guitar with a white pickguard, maple neck, and a plain unbranded headstock'
  },
  folk: {
    slug: 'folk',
    alt: 'A natural spruce folk acoustic guitar with a rosewood fretboard and a plain unbranded headstock'
  },
  'neo-classical': {
    slug: 'neo-classical',
    alt: 'A purple-burst pointed electric guitar with gold hardware, a dark fretboard, and a plain unbranded headstock'
  }
};

// Accents for pick tabs and the hero glow. Chosen to match each guitar
// while keeping dark ink readable on the pick face. Tab diagrams are not tinted.
export const COURSE_LOOK = {
  rock: {
    accent: '#e4453a', accentHi: '#ffb0a4', accentLo: '#9a1c16', ink: '#1a0604',
    glow: 'rgba(228, 69, 58, .45)', glow2: 'rgba(255, 176, 164, .2)'
  },
  metal: {
    accent: '#e24a4a', accentHi: '#ffb4b4', accentLo: '#8a1212', ink: '#1a0404',
    glow: 'rgba(198, 40, 40, .5)', glow2: 'rgba(0, 0, 0, .35)'
  },
  blues: {
    accent: '#d4923a', accentHi: '#f6d48a', accentLo: '#8a5a18', ink: '#1a1206',
    glow: 'rgba(212, 146, 58, .45)', glow2: 'rgba(201, 164, 106, .2)'
  },
  jazz: {
    accent: '#e0b15a', accentHi: '#ffe6a8', accentLo: '#9a7430', ink: '#1a1206',
    glow: 'rgba(224, 177, 90, .42)', glow2: 'rgba(181, 124, 255, .2)'
  },
  country: {
    accent: '#e39a3a', accentHi: '#f6d48a', accentLo: '#9a5c14', ink: '#1a1206',
    glow: 'rgba(227, 154, 58, .45)', glow2: 'rgba(124, 176, 122, .2)'
  },
  funk: {
    accent: '#3ec8b0', accentHi: '#c8fff2', accentLo: '#1a7a6c', ink: '#041814',
    glow: 'rgba(62, 200, 176, .42)', glow2: 'rgba(255, 122, 192, .22)'
  },
  folk: {
    accent: '#6faf6a', accentHi: '#d7e8a8', accentLo: '#3d6e38', ink: '#10180e',
    glow: 'rgba(111, 175, 106, .42)', glow2: 'rgba(196, 163, 106, .22)'
  },
  'neo-classical': {
    accent: '#a78bfa', accentHi: '#e6dcff', accentLo: '#5b3dd6', ink: '#12081c',
    glow: 'rgba(139, 107, 255, .42)', glow2: 'rgba(212, 181, 106, .22)'
  }
};

export function courseLookVars(id) {
  const L = COURSE_LOOK[id] || COURSE_LOOK.rock;
  return {
    '--course-accent': L.accent,
    '--course-accent-hi': L.accentHi,
    '--course-accent-lo': L.accentLo,
    '--course-ink': L.ink,
    '--course-glow': L.glow,
    '--course-glow-2': L.glow2
  };
}

export function loadCourseGenre(fallback) {
  try {
    const v = window.localStorage.getItem(COURSE_GENRE_STORE);
    if (v && GUITAR_ART[v]) return v;
  } catch (e) {}
  if (fallback && GUITAR_ART[fallback]) return fallback;
  return 'rock';
}

export function saveCourseGenre(v) {
  try { window.localStorage.setItem(COURSE_GENRE_STORE, v); } catch (e) {}
}
