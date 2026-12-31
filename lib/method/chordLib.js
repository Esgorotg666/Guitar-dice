// Chord Library engine (pure functions, no React, no audio).
// Voicings are GENERATED from interval formulas plus a shape search, never typed by hand:
//   1. a chord type is a list of intervals (formula) with the tones it must contain;
//   2. every fretting inside a 4-fret window is searched on the six strings;
//   3. a fretting survives only if every sounded note is a chord tone, the root is the
//      lowest note, all required tones are present, and a real hand can play it
//      (<= 4 fingers, one index-finger barre allowed, no open string under a barre).
// String index convention (same as the rest of the app): 0 = low E ... 5 = high e.
// Fret value -1 means the string is muted.

import { OPEN_MIDI } from './theory.js';

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const STRING_NAMES = ['6th (low E)', '5th (A)', '4th (D)', '3rd (G)', '2nd (B)', '1st (high e)'];

export const NATURAL_ROOTS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export const ACCIDENTAL_ROOTS = [
  { pc: 10, flat: 'Bb', sharp: 'A#' },
  { pc: 1, flat: 'Db', sharp: 'C#' },
  { pc: 3, flat: 'Eb', sharp: 'D#' },
  { pc: 6, flat: 'Gb', sharp: 'F#' },
  { pc: 8, flat: 'Ab', sharp: 'G#' }
];
export const ALL_ROOT_NAMES = NATURAL_ROOTS.concat(
  ACCIDENTAL_ROOTS.map(function (r) { return r.flat; }),
  ACCIDENTAL_ROOTS.map(function (r) { return r.sharp; })
);

// Interval building blocks: n = label, semis = semitones above the root, deg = scale degree (for spelling).
const I = {
  R: { n: 'R', semis: 0, deg: 1 },
  M2: { n: '2', semis: 2, deg: 2 },
  m3: { n: 'b3', semis: 3, deg: 3 },
  M3: { n: '3', semis: 4, deg: 3 },
  P4: { n: '4', semis: 5, deg: 4 },
  d5: { n: 'b5', semis: 6, deg: 5 },
  P5: { n: '5', semis: 7, deg: 5 },
  A5: { n: '#5', semis: 8, deg: 5 },
  M6: { n: '6', semis: 9, deg: 6 },
  d7: { n: 'bb7', semis: 9, deg: 7 },
  m7: { n: 'b7', semis: 10, deg: 7 },
  M7: { n: '7', semis: 11, deg: 7 },
  M9: { n: '9', semis: 2, deg: 2 },
  m9: { n: 'b9', semis: 1, deg: 2 },
  A9: { n: '#9', semis: 3, deg: 2 },
  P11: { n: '11', semis: 5, deg: 4 },
  M13: { n: '13', semis: 9, deg: 6 }
};

// need = interval labels that every voicing must contain. The plain 5th ('5') is only
// optional on chords with four or more tones (the usual "dropped 5th").
// ext = true for the added types (11ths, 13ths, altered and minor-major 7ths): their shapes may
// use an index-finger barre that lies under higher notes on the higher strings, which the
// older types never use, so their diagrams stay exactly as they were.
function def(id, label, symbol, ivs, need, blurb, minStrings) {
  return {
    id: id, label: label, symbol: symbol, iv: ivs, need: need, blurb: blurb,
    minStrings: minStrings || 3, ext: false
  };
}
function extDef(id, label, symbol, ivs, need, blurb) {
  const d = def(id, label, symbol, ivs, need, blurb);
  d.ext = true;
  return d;
}
export const CHORD_TYPES = [
  def('maj', 'Major', '', [I.R, I.M3, I.P5], ['R', '3', '5'], 'Bright and stable. Root, major 3rd, 5th.'),
  def('min', 'Minor', 'm', [I.R, I.m3, I.P5], ['R', 'b3', '5'], 'Darker and softer. Root, minor 3rd, 5th.'),
  def('7', 'Dominant 7', '7', [I.R, I.M3, I.P5, I.m7], ['R', '3', 'b7'], 'Bluesy and restless. Major triad plus a flat 7th.'),
  def('maj7', 'Major 7', 'maj7', [I.R, I.M3, I.P5, I.M7], ['R', '3', '7'], 'Dreamy and smooth. Major triad plus a major 7th.'),
  def('m7', 'Minor 7', 'm7', [I.R, I.m3, I.P5, I.m7], ['R', 'b3', 'b7'], 'Mellow and warm. Minor triad plus a flat 7th.'),
  def('sus2', 'Suspended 2', 'sus2', [I.R, I.M2, I.P5], ['R', '2', '5'], 'Open and airy. The 3rd is replaced by the 2nd.'),
  def('sus4', 'Suspended 4', 'sus4', [I.R, I.P4, I.P5], ['R', '4', '5'], 'Leaning and unresolved. The 3rd is replaced by the 4th.'),
  def('add9', 'Add 9', 'add9', [I.R, I.M3, I.P5, I.M9], ['R', '3', '9'], 'A major chord with a sparkling 9th on top, no 7th.'),
  def('6', 'Major 6', '6', [I.R, I.M3, I.P5, I.M6], ['R', '3', '6'], 'Sweet and vintage. Major triad plus a 6th.'),
  def('m6', 'Minor 6', 'm6', [I.R, I.m3, I.P5, I.M6], ['R', 'b3', '6'], 'Moody with a lift. Minor triad plus a 6th.'),
  def('9', 'Dominant 9', '9', [I.R, I.M3, I.P5, I.m7, I.M9], ['R', '3', 'b7', '9'], 'Funky and full. A dominant 7th with the 9th added.'),
  def('dim', 'Diminished', 'dim', [I.R, I.m3, I.d5], ['R', 'b3', 'b5'], 'Tense. Two minor 3rds stacked.'),
  def('dim7', 'Diminished 7', 'dim7', [I.R, I.m3, I.d5, I.d7], ['R', 'b3', 'b5', 'bb7'], 'Very tense and symmetrical. Three minor 3rds stacked.'),
  def('m7b5', 'Half-diminished (m7\u266d5)', 'm7b5', [I.R, I.m3, I.d5, I.m7], ['R', 'b3', 'b5', 'b7'], 'Dark and jazzy. Diminished triad plus a flat 7th.'),
  def('aug', 'Augmented', 'aug', [I.R, I.M3, I.A5], ['R', '3', '#5'], 'Floating and strange. Two major 3rds stacked.'),
  def('5', 'Power chord (5)', '5', [I.R, I.P5], ['R', '5'], 'Just root and 5th. No 3rd, so it is neither major nor minor.'),
  def('7sus4', 'Dominant 7 sus4', '7sus4', [I.R, I.P4, I.P5, I.m7], ['R', '4', 'b7'], 'Suspended 4th with a flat 7th. Open but bluesy.'),
  def('madd9', 'Minor add 9', 'madd9', [I.R, I.m3, I.P5, I.M9], ['R', 'b3', '9'], 'A minor chord with a 9th on top, no 7th.'),
  def('m9', 'Minor 9', 'm9', [I.R, I.m3, I.P5, I.m7, I.M9], ['R', 'b3', 'b7', '9'], 'Smooth and rich. Minor 7th with the 9th added.'),
  def('maj9', 'Major 9', 'maj9', [I.R, I.M3, I.P5, I.M7, I.M9], ['R', '3', '7', '9'], 'Lush. Major 7th with the 9th added.'),
  // Added later: qualities that are in the chord data but were missing from the library.
  extDef('mmaj7', 'Minor major 7', 'mmaj7', [I.R, I.m3, I.P5, I.M7], ['R', 'b3', '7'], 'Mysterious and cinematic. Minor triad plus a major 7th.'),
  extDef('7b5', 'Dominant 7 flat 5', '7\u266d5', [I.R, I.M3, I.d5, I.m7], ['R', '3', 'b5', 'b7'], 'Tense dominant 7th with a flat 5th. Common in jazz.'),
  extDef('7#5', 'Dominant 7 sharp 5', '7\u266f5', [I.R, I.M3, I.A5, I.m7], ['R', '3', '#5', 'b7'], 'Augmented and restless. Dominant 7th with a sharp 5th.'),
  extDef('7b9', 'Dominant 7 flat 9', '7\u266d9', [I.R, I.M3, I.P5, I.m7, I.m9], ['R', '3', 'b7', 'b9'], 'Dark and dramatic. Dominant 7th with a flat 9th.'),
  extDef('7#9', 'Dominant 7 sharp 9', '7\u266f9', [I.R, I.M3, I.P5, I.m7, I.A9], ['R', '3', 'b7', '#9'], 'The "Hendrix chord". Dominant 7th with a sharp 9th that bites against the major 3rd.'),
  extDef('11', 'Dominant 11', '11', [I.R, I.P5, I.m7, I.M9, I.P11], ['R', 'b7', '9', '11'], 'Open and suspended. A dominant chord with the 9th and 11th; the 3rd is usually left out.'),
  extDef('m11', 'Minor 11', 'm11', [I.R, I.m3, I.P5, I.m7, I.M9, I.P11], ['R', 'b3', 'b7', '11'], 'Deep and soulful. Minor 7th with the 9th and 11th.'),
  extDef('13', 'Dominant 13', '13', [I.R, I.M3, I.P5, I.m7, I.M13], ['R', '3', 'b7', '13'], 'Rich and bluesy-jazzy. Dominant 7th with the 13th on top.'),
  extDef('m13', 'Minor 13', 'm13', [I.R, I.m3, I.P5, I.m7, I.M13], ['R', 'b3', 'b7', '13'], 'Warm and smoky. Minor 7th with the 13th on top.')
];
CHORD_TYPES.forEach(function (t) { if (t.id === '5') t.minStrings = 3; });

export function typeById(id) {
  return CHORD_TYPES.filter(function (t) { return t.id === id; })[0] || CHORD_TYPES[0];
}

export function parseRoot(name) {
  const li = LETTERS.indexOf(name[0]);
  if (li < 0) return null;
  const rest = name.slice(1);
  let acc = 0;
  for (let i = 0; i < rest.length; i++) acc += rest[i] === '#' ? 1 : rest[i] === 'b' ? -1 : 0;
  return { name: name, li: li, pc: (LETTER_PC[li] + acc + 120) % 12 };
}

// "Bb" -> "B\u266d" for display.
export function pretty(name) {
  if (!name) return name;
  return name[0] + name.slice(1).replace(/#/g, '\u266f').replace(/b/g, '\u266d');
}

// Plain-note equivalent of a double sharp or double flat spelling, e.g. "F##" -> "G",
// "Bbb" -> "A", "E##" -> "F#", "Fbb" -> "Eb". Returns null when the name has no double accidental.
// Double sharps resolve toward sharps, double flats toward flats.
const PLAIN_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const PLAIN_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export function plainEquivalent(name) {
  if (!name || name.length < 3) return null;
  const acc = name.slice(1);
  if (acc !== '##' && acc !== 'bb') return null;
  const r = parseRoot(name);
  if (!r) return null;
  return acc === '##' ? PLAIN_SHARP[r.pc] : PLAIN_FLAT[r.pc];
}

// Display label for a chord tone or string note: keeps the correct spelling and, for a double
// sharp or double flat, adds the plain-note equivalent, e.g. "F##" -> "F♯♯ (G)".
export function prettyNote(name) {
  const p = pretty(name);
  const eq = plainEquivalent(name);
  return eq ? p + ' (' + pretty(eq) + ')' : p;
}

// Spell one chord tone from the root name + interval (correct letters, e.g. Bb D F, F# A# C#).
export function spellTone(rootName, iv) {
  const r = parseRoot(rootName);
  const tl = (r.li + iv.deg - 1) % 7;
  const pc = (r.pc + iv.semis) % 12;
  let diff = (((pc - LETTER_PC[tl]) % 12) + 12) % 12;
  if (diff > 6) diff -= 12;
  let acc = '';
  if (diff > 0) acc = new Array(diff + 1).join('#');
  if (diff < 0) acc = new Array(-diff + 1).join('b');
  return LETTERS[tl] + acc;
}

export function chordInfo(rootName, typeId) {
  const type = typeById(typeId);
  const root = parseRoot(rootName);
  const tones = type.iv.map(function (iv) {
    return { n: iv.n, name: spellTone(rootName, iv), pc: (root.pc + iv.semis) % 12 };
  });
  return {
    rootName: rootName, root: root, type: type, tones: tones,
    symbol: pretty(rootName) + type.symbol,
    title: pretty(rootName) + ' ' + type.label.toLowerCase()
  };
}

// ---------- fingering ----------
// frets: array of 6 (-1 muted, 0 open, >0 fretted). Returns null when a hand cannot play it.
export function fingering(frets) {
  const fretted = [];
  frets.forEach(function (f, s) { if (f > 0) fretted.push({ s: s, f: f }); });
  const out = frets.map(function () { return 0; });
  if (!fretted.length) return { fingers: out, barre: null, used: 0 };
  const minF = Math.min.apply(null, fretted.map(function (x) { return x.f; }));
  const maxF = Math.max.apply(null, fretted.map(function (x) { return x.f; }));
  if (maxF - minF > 3) return null;
  const asc = function (a, b) { return a.f - b.f || a.s - b.s; };
  const S = fretted.filter(function (x) { return x.f === minF; }).map(function (x) { return x.s; });
  let barre = null;
  if (S.length >= 2) {
    const from = Math.min.apply(null, S), to = Math.max.apply(null, S);
    let ok = true;
    for (let s = from; s <= to; s++) if (frets[s] < minF) ok = false; // open or muted string under the barre
    for (let s = to + 1; s < 6; s++) if (frets[s] > 0) ok = false; // no reaching past the end of the barre
    if (ok) barre = { fret: minF, from: from, to: to };
  }
  if (fretted.length <= 4) {
    fretted.slice().sort(asc).forEach(function (x, i) { out[x.s] = i + 1; });
    return { fingers: out, barre: null, used: fretted.length };
  }
  if (!barre) return null;
  const others = fretted.filter(function (x) { return x.f > minF; }).sort(asc);
  if (others.length > 3) return null;
  for (let s = barre.from; s <= barre.to; s++) if (frets[s] === minF) out[s] = 1;
  let start = 2;
  if (others.length === 1 && others[0].f - minF >= 2) start = 3;
  others.forEach(function (x, i) { out[x.s] = Math.min(4, start + i); });
  return { fingers: out, barre: barre, used: 1 + others.length };
}

// Fingering for the added (ext) chord types. Same as fingering(), except that when a shape has
// more than four fretted strings and the usual rules find no barre, the index finger may barre
// the lowest fret and carry on under higher notes on the higher strings (for example
// x-3-5-3-4-5: index across fret 3, other fingers on frets 4 and 5). Strings under the barre
// that are fretted higher keep their own finger; only strings held at the barre fret get finger 1.
export function fingeringExt(frets) {
  const base = fingering(frets);
  const fretted = [];
  frets.forEach(function (f, s) { if (f > 0) fretted.push({ s: s, f: f }); });
  if (fretted.length <= 4) return base;
  if (base && base.barre) return base;
  const minF = Math.min.apply(null, fretted.map(function (x) { return x.f; }));
  const S = fretted.filter(function (x) { return x.f === minF; }).map(function (x) { return x.s; });
  if (S.length < 2) return base;
  const from = Math.min.apply(null, S), lastLow = Math.max.apply(null, S);
  for (let s = from; s <= lastLow; s++) if (frets[s] < minF) return base; // open or muted string under the barre
  const others = fretted.filter(function (x) { return x.f > minF; }).sort(function (a, b) { return a.f - b.f || a.s - b.s; });
  if (others.length > 3) return base;
  // the drawn barre runs from the first to the last string held at the barre fret, as for
  // every other diagram; higher notes on the higher strings are drawn as their own dots
  const to = lastLow;
  const out = frets.map(function () { return 0; });
  for (let s = from; s <= to; s++) if (frets[s] === minF) out[s] = 1;
  others.forEach(function (x, i) { out[x.s] = Math.min(4, 2 + i); });
  return { fingers: out, barre: { fret: minF, from: from, to: to }, used: 1 + others.length };
}

// ---------- search ----------
const cache = {};

function lowest(v) { for (let s = 0; s < 6; s++) if (v.frets[s] >= 0) return s; return 6; }

// a is a thinned-out copy of b: same bass string, same frets where a sounds, b sounds more.
// A grip that starts on a higher string (e.g. xx3210 next to 132210) is its own shape and is kept.
function isSubset(a, b) {
  if (lowest(a) !== lowest(b)) return false;
  let more = false;
  for (let s = 0; s < 6; s++) {
    if (a.frets[s] >= 0) { if (a.frets[s] !== b.frets[s]) return false; }
    else if (b.frets[s] >= 0) more = true;
  }
  return more;
}

function scoreOf(v, info) {
  const present = {};
  v.ints.forEach(function (n) { if (n) present[n] = true; });
  const tonesIn = Object.keys(present).length;
  const mutes = v.frets.filter(function (f) { return f < 0; }).length;
  return v.count * 10 + tonesIn * 4 - mutes * 0.5 - v.fingers.used * 0.6 - v.span * 0.8 - (v.barre ? 0.4 : 0);
}

function candidates(info, lo, allowOpen) {
  const out = [];
  const tonePc = {};
  info.tones.forEach(function (t) { tonePc[t.pc] = t; });
  const need = info.type.need;
  const frets = [-1, -1, -1, -1, -1, -1];
  const opts = [];
  for (let s = 0; s < 6; s++) {
    const o = [-1];
    if (allowOpen && tonePc[OPEN_MIDI[s] % 12]) o.push(0);
    for (let f = lo; f <= lo + 3; f++) if (tonePc[(OPEN_MIDI[s] + f) % 12]) o.push(f);
    opts.push(o);
  }
  (function walk(s) {
    if (s === 6) { out.push(frets.slice()); return; }
    for (let i = 0; i < opts[s].length; i++) { frets[s] = opts[s][i]; walk(s + 1); }
  })(0);
  return out.filter(function (fr) { return validShape(fr, info, need); });
}

function validShape(fr, info, need) {
  const idx = [];
  fr.forEach(function (f, s) { if (f >= 0) idx.push(s); });
  if (idx.length < info.type.minStrings) return false;
  for (let i = 1; i < idx.length; i++) if (idx[i] !== idx[i - 1] + 1) return false; // no gaps in the middle
  const rootPc = info.root.pc;
  const bass = idx[0];
  if ((OPEN_MIDI[bass] + fr[bass]) % 12 !== rootPc) return false;
  let lowest = 1e9;
  idx.forEach(function (s) { lowest = Math.min(lowest, OPEN_MIDI[s] + fr[s]); });
  if (lowest % 12 !== rootPc) return false;
  const have = {};
  idx.forEach(function (s) {
    const pc = (OPEN_MIDI[s] + fr[s]) % 12;
    info.tones.forEach(function (t) { if (t.pc === pc) have[t.n] = true; });
  });
  for (let i = 0; i < need.length; i++) if (!have[need[i]]) return false;
  return true;
}

function build(fr, info) {
  const fg = info.type.ext ? fingeringExt(fr) : fingering(fr);
  if (!fg) return null;
  const ints = [], notes = [];
  const fretted = fr.filter(function (f) { return f > 0; });
  fr.forEach(function (f, s) {
    if (f < 0) { ints.push(null); notes.push(null); return; }
    const pc = (OPEN_MIDI[s] + f) % 12;
    const t = info.tones.filter(function (x) { return x.pc === pc; })[0];
    ints.push(t.n); notes.push(t.name);
  });
  const idx = [];
  fr.forEach(function (f, s) { if (f >= 0) idx.push(s); });
  const bass = idx[0];
  const span = fretted.length ? Math.max.apply(null, fretted) - Math.min.apply(null, fretted) : 0;
  const maxF = fretted.length ? Math.max.apply(null, fretted) : 0;
  const minF = fretted.length ? Math.min.apply(null, fretted) : 0;
  const hasOpen = fr.some(function (f) { return f === 0; });
  const v = {
    frets: fr, fingers: fg, barre: fg.barre, ints: ints, notes: notes,
    count: idx.length, span: span, bassString: bass, rootFret: fr[bass],
    hasOpen: hasOpen,
    baseFret: maxF <= 5 ? 1 : minF
  };
  v.score = scoreOf(v, info);
  return v;
}

function pick(list, limit, margin) {
  const sorted = list.slice().sort(function (a, b) {
    return b.score - a.score || (a.frets.join(',') < b.frets.join(',') ? -1 : 1);
  });
  const kept = [];
  sorted.forEach(function (v) {
    if (kept.length >= limit) return;
    if (kept.length && v.score < kept[0].score - margin) return;
    for (let i = 0; i < sorted.length; i++) { // drop thinned-out copies
      if (sorted[i] !== v && isSubset(v, sorted[i])) return;
    }
    kept.push(v);
  });
  return kept;
}

const FAMILY_NAMES = { 0: 'E', 1: 'A', 2: 'D', 3: 'G' };

export function voicingsFor(rootName, typeId) {
  const key = rootName + '|' + typeId;
  if (cache[key]) return cache[key];
  const info = chordInfo(rootName, typeId);
  const seen = {};
  const open = [];
  const movable = { 0: [], 1: [], 2: [], 3: [] };
  const take = function (fr, isOpenWindow) {
    const k = fr.join(',');
    if (seen[k]) return;
    seen[k] = true;
    const v = build(fr, info);
    if (!v) return;
    if (v.hasOpen) { if (isOpenWindow && v.baseFret === 1 && Math.max.apply(null, v.frets) <= 4) open.push(v); return; }
    const r0 = ((info.root.pc - (OPEN_MIDI[v.bassString] % 12)) + 12) % 12;
    if (r0 === 0 || v.rootFret !== r0) return; // movable shapes show at the lowest position of the root
    if (v.bassString > 3) return;
    movable[v.bassString].push(v);
  };
  candidates(info, 1, true).forEach(function (fr) { take(fr, true); });
  for (let lo = 1; lo <= 12; lo++) candidates(info, lo, false).forEach(function (fr) { take(fr, false); });
  const pools = [0, 1, 2, 3].map(function (b) { return pick(movable[b], 2, 8); });
  const out = { info: info, open: pick(open, 5, 24), movable: [] };
  // Added (ext) chord types only: a few roots end up with just two voicings because the score
  // margin drops the rest (D7b9, for example). Give those chords one more valid shape per
  // family, the best one not already kept, so every chord lists at least three ways to play it.
  if (info.type.ext) {
    const total = function () { return out.open.length + pools.reduce(function (n, l) { return n + l.length; }, 0); };
    for (let b = 0; b < 4 && total() < 3; b++) {
      const extra = pick(movable[b], 3, 1e9).filter(function (v) { return pools[b].indexOf(v) < 0; })[0];
      if (extra) pools[b].push(extra);
    }
  }
  out.open.forEach(function (v) { v.family = 'open'; v.familyName = 'Open'; });
  [0, 1, 2, 3].forEach(function (b) {
    pools[b].forEach(function (v) {
      v.family = FAMILY_NAMES[b];
      v.familyName = FAMILY_NAMES[b] + '-shape';
      out.movable.push(v);
    });
  });
  out.all = out.open.concat(out.movable);
  out.all.forEach(function (v) { v.tab = tabString(v.frets); });
  cache[key] = out;
  return out;
}

export function tabString(frets) {
  const big = frets.some(function (f) { return f >= 10; });
  const parts = frets.map(function (f) { return f < 0 ? 'x' : String(f); });
  return parts.join(big ? '-' : '');
}

// Positions array in the shape the app's audio helper expects ('X' = muted).
export function positionsOf(v) {
  return v.frets.map(function (f) { return f < 0 ? 'X' : f; });
}

export function stringName(i) { return STRING_NAMES[i]; }

export const FAMILY_INFO = {
  open: { title: 'Open shapes', note: 'These use open strings, so they sit in the first few frets and ring freely.' },
  E: { title: 'Root on the 6th string', note: 'The E-shape family. Slide the whole grip up the neck: the fret under your lowest note names the chord.' },
  A: { title: 'Root on the 5th string', note: 'The A-shape family, with the 6th string muted. Slide it up the neck: the fret on the 5th string names the chord.' },
  D: { title: 'Root on the 4th string', note: 'The D-shape family, with the two lowest strings muted. Compact grips for the middle of the neck.' },
  G: { title: 'Root on the 3rd string', note: 'Small grips on the top strings. Handy for riffs and funky rhythm playing.' }
};
