// Deep links: open the right tab or section of the app from the address bar.
//
//   /?tab=chords&key=G&mode=major     Chord Library, key of G major
//   /?tab=learn&lesson=day1           Day 1 beginner lesson (first one)
//   /?tab=course&lesson=1.3           Course lesson 1.3
//   /?tab=challenges&challenge=1.3    Course challenge for lesson 1.3
//   /?tab=song  /?tab=tuner  ...      See TAB_NAMES below.
//
// A hash works too: /#tab=chords&key=G, or just /#tuner.
// This file has no imports so it can be unit-tested in Node.

// name -> where it goes. tab is the top-level GuitarHome tab, shelf is the Learn section.
export const TAB_NAMES = {
  roll: { tab: 'roll' },
  dice: { tab: 'roll' },
  home: { tab: 'roll' },
  learn: { tab: 'classroom' },
  classroom: { tab: 'classroom' },
  lessons: { tab: 'classroom' },
  course: { tab: 'classroom', shelf: 'method' },
  chords: { tab: 'classroom', shelf: 'chords' },
  chord: { tab: 'classroom', shelf: 'chords' },
  keys: { tab: 'classroom', shelf: 'keys' },
  theory: { tab: 'classroom', shelf: 'theory' },
  tech: { tab: 'classroom', shelf: 'tech' },
  challenges: { tab: 'classroom', shelf: 'path', chalView: 'course' },
  challenge: { tab: 'classroom', shelf: 'path', chalView: 'course' },
  drills: { tab: 'classroom', shelf: 'path', chalView: 'drills' },
  tools: { tab: 'tools' },
  tuner: { tab: 'tools', focus: 'tuner' },
  metronome: { tab: 'tools', focus: 'metronome' },
  song: { tab: 'song' },
  songs: { tab: 'song' },
  saved: { tab: 'saved' },
  settings: { tab: 'settings' },
  account: { tab: 'account' },
  plans: { tab: 'plans' },
  upgrade: { tab: 'plans' },
  more: { tab: 'more' }
};

// Query keys this file owns. Anything else in the URL (utm_source and so on) is left alone.
export const MANAGED_KEYS = ['tab', 'section', 'key', 'root', 'mode', 'lesson', 'challenge'];

export const MODE_IDS = ['major', 'minor', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian'];

// Short names for the first lesson of a path. Any other lesson id also works, and an id
// without its style suffix ("day1-em") gets the player's own style added.
export const LESSON_ALIASES = {
  day1: 'day1-hold',
  'day-1': 'day1-hold',
  'day1-start': 'day1-hold',
  beginner: 'day1-hold',
  barre: 'barre-index',
  'barre-path': 'barre-index',
  'barre-chords': 'barre-index'
};

// "g", "G", "f#", "F♯", "bb", "B♭" -> "G", "F#", "Bb". Returns '' when it is not a note name.
export function normalizeKey(v) {
  // "F#" in an address has to be sent as F%23, so "Fsharp" and "Bflat" are accepted too.
  const s = String(v == null ? '' : v).trim().replace(/\u266f/g, '#').replace(/\u266d/g, 'b')
    .replace(/-?sharp$/i, '#').replace(/-?flat$/i, 'b');
  if (!/^[a-gA-G][#b]?$/.test(s)) return '';
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

export function normalizeMode(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  if (s === 'ionian') return 'major';
  if (s === 'aeolian' || s === 'min') return 'minor';
  if (s === 'maj') return 'major';
  return MODE_IDS.indexOf(s) > -1 ? s : '';
}

// Course lesson number -> id. Accepts 1.3, m1-3, 1-3, or a plain number for its place in the
// Course (3 = 1.3, 15 = 3.3). The Course has four chapters of six lessons each.
// Returns '' when it is not a Course lesson.
export function courseLessonId(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase().replace(/^cc-/, '');
  let m = /^m?([1-4])[.\-]([1-6])$/.exec(s);
  if (m) return 'm' + m[1] + '-' + m[2];
  m = /^(\d{1,2})$/.exec(s);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 6) return 'm1-' + n;
    if (n >= 7 && n <= 24) return 'm' + (Math.floor((n - 1) / 6) + 1) + '-' + ((n - 1) % 6 + 1);
  }
  return '';
}

export function courseLessonNum(id) {
  const m = /^m([1-4])-([1-6])$/.exec(id || '');
  return m ? m[1] + '.' + m[2] : '';
}

// Is the lesson value a Course number (1.3, m1-3) rather than a classroom lesson id?
function looksLikeCourseNumber(v) {
  return /^(cc-)?m?[1-4][.\-][1-6]$/i.test(String(v || '').trim());
}

function readParams(search, hash) {
  const out = {};
  function eat(str) {
    if (!str) return;
    let p;
    try { p = new URLSearchParams(str); } catch (e) { return; }
    p.forEach(function (val, k) { if (out[k.toLowerCase()] === undefined) out[k.toLowerCase()] = val; });
  }
  eat(String(search || '').replace(/^\?/, ''));
  const h = String(hash || '').replace(/^#\/?/, '');
  if (h) {
    if (h.indexOf('=') > -1) eat(h);
    else if (out.tab === undefined) out.tab = h;
  }
  return out;
}

// Parse the address bar. Returns null when it holds no deep link, else an intent:
// { tab, shelf, chalView, focus, root, mode, courseId, challengeId, lesson }
export function parseDeepLink(search, hash) {
  const q = readParams(search, hash);
  const name = String(q.tab || q.section || '').trim().toLowerCase();
  let dest = TAB_NAMES[name] ? Object.assign({}, TAB_NAMES[name]) : null;
  const root = normalizeKey(q.key || q.root);
  const mode = normalizeMode(q.mode);
  const lessonRaw = String(q.lesson || '').trim();
  const challengeRaw = String(q.challenge || '').trim();

  // Parameters can imply the destination when no tab is given.
  if (!dest) {
    if (challengeRaw) dest = Object.assign({}, TAB_NAMES.challenges);
    else if (lessonRaw && looksLikeCourseNumber(lessonRaw)) dest = Object.assign({}, TAB_NAMES.course);
    else if (lessonRaw) dest = Object.assign({}, TAB_NAMES.learn);
    else if (root || mode) dest = Object.assign({}, TAB_NAMES.chords);
  }
  if (!dest) return null;

  const intent = {
    tab: dest.tab,
    shelf: dest.shelf || null,
    chalView: dest.chalView || null,
    focus: dest.focus || null,
    root: '', mode: '', courseId: '', challengeId: '', lesson: ''
  };
  if (intent.shelf === 'chords') { intent.root = root; intent.mode = mode; }
  if (intent.shelf === 'method' || (intent.tab === 'classroom' && !intent.shelf)) {
    const cid = courseLessonId(lessonRaw);
    if (cid && (intent.shelf === 'method' || looksLikeCourseNumber(lessonRaw))) intent.courseId = cid;
  }
  if (intent.shelf === 'path') {
    const chid = courseLessonId(challengeRaw);
    if (chid) intent.challengeId = 'cc-' + chid;
  }
  // Learn tab with a classroom lesson (Day 1, barre chords, any lesson id).
  if (intent.tab === 'classroom' && !intent.shelf && lessonRaw && !intent.courseId) {
    intent.lesson = lessonRaw.toLowerCase();
  }
  // "learn" with a Course number goes to the Course shelf.
  if (intent.courseId && !intent.shelf) intent.shelf = 'method';
  if (intent.tab === 'classroom' && !intent.shelf && !intent.lesson) intent.shelf = 'method';
  return intent;
}

// Find a classroom lesson id. ids is the list of every lesson id. Returns '' when there is no match.
export function resolveLessonId(token, style, ids) {
  const t = String(token || '').trim().toLowerCase();
  if (!t) return '';
  const set = {};
  (ids || []).forEach(function (id) { set[id] = true; });
  const first = LESSON_ALIASES[t] || t;
  const tries = [first, first + '-' + (style || 'rhythm'), first + '-rhythm', first + '-acoustic', first + '-lead'];
  for (let i = 0; i < tries.length; i++) if (set[tries[i]]) return tries[i];
  return '';
}

// Query string for a set of managed params, e.g. { tab: 'chords', key: 'F#' } -> "tab=chords&key=F%23".
export function buildQuery(params) {
  const parts = [];
  MANAGED_KEYS.forEach(function (k) {
    const v = params && params[k];
    if (v !== undefined && v !== null && v !== '') parts.push(k + '=' + encodeURIComponent(String(v)).replace(/%2C/g, ','));
  });
  return parts.join('&');
}

// Rewrite the address bar without reloading or adding history. Unmanaged params (utm_*, ...) are kept.
export function replaceUrl(params) {
  if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
  try {
    const loc = window.location;
    const keep = [];
    new URLSearchParams(loc.search).forEach(function (val, k) {
      if (MANAGED_KEYS.indexOf(k.toLowerCase()) === -1) keep.push(encodeURIComponent(k) + '=' + encodeURIComponent(val));
    });
    const qs = buildQuery(params);
    const all = [qs].concat(keep).filter(Boolean).join('&');
    const next = loc.pathname + (all ? '?' + all : '');
    if (next === loc.pathname + loc.search && !loc.hash) return;
    window.history.replaceState(window.history.state, '', next);
  } catch (e) {}
}

// What the address bar should say for a top-level tab (the Learn tab reports its own).
export function paramsForTab(tab) {
  if (!tab || tab === 'roll') return {};
  return { tab: tab === 'classroom' ? 'learn' : tab };
}
