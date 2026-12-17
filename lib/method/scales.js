// Chapter 3 helpers: the five patterns for the relative natural minor and the two pentatonic scales,
// finger numbers for every pattern, and routes that link one pattern to the next.
// Everything is generated from lib/method/theory.js; nothing here is typed in by hand.
import * as T from './theory.js';

// Scale modes, as semitones above the tonic.
export const MODES = {
  major:      { label: 'major',            semis: [0, 2, 4, 5, 7, 9, 11], minor: false },
  minor:      { label: 'natural minor',    semis: [0, 2, 3, 5, 7, 8, 10], minor: true },
  majorPent:  { label: 'major pentatonic', semis: [0, 2, 4, 7, 9],        minor: false },
  minorPent:  { label: 'minor pentatonic', semis: [0, 3, 5, 7, 10],       minor: true },
  blues:      { label: 'blues',            semis: [0, 3, 5, 6, 7, 10],    minor: true }
};
export const STEP_NAME = { 0: '1', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7' };

// Minor keys that sit on the same twelve key signatures as KEYS. A minor <-> C major, and so on.
export const MINOR_KEYS = T.KEYS.map(function (k) { return T.spellMajor(k)[5]; });

// The major key that shares its notes with this tonic in this mode.
export function relativeMajor(tonic, mode) {
  const pc = T.keyPc(tonic);
  return MODES[mode].minor ? T.KEY_BY_PC[(pc + 3) % 12] : T.KEY_BY_PC[pc];
}
export function relativeMinor(major) { return T.spellMajor(major)[5]; }
export function tonicNames(mode) { return MODES[mode].minor ? MINOR_KEYS : T.KEYS; }
// Same notes, other mode: C major <-> A minor, and C major pentatonic <-> A minor pentatonic.
export function partnerTonic(tonic, mode) {
  const rel = relativeMajor(tonic, mode);
  return MODES[mode].minor ? rel : relativeMinor(rel);
}
export function modeTitle(tonic, mode) { return tonic + ' ' + MODES[mode].label; }

// Finger numbers for all five patterns. Patterns 2 and 4 keep the fingering of Chapter 1 and 2.
// For the others: in the open position a finger number is the fret number; higher up, the index finger goes
// on the lowest note of each string and there is one finger per fret.
function fingerMap(id, rel) {
  const all = T.patternNotes(id, rel);
  const w = T.patternWindow(id, rel);
  const map = {};
  if (id === 2 || id === 4) {
    all.forEach(function (n) { map[n.string + '-' + n.fret] = { finger: n.finger, reach: n.reach }; });
    return map;
  }
  const minOn = {};
  all.forEach(function (n) { if (minOn[n.string] === undefined || n.fret < minOn[n.string]) minOn[n.string] = n.fret; });
  all.forEach(function (n) {
    const f = w.lo === 0 ? n.fret : n.fret - minOn[n.string] + 1;
    map[n.string + '-' + n.fret] = { finger: f, reach: false };
  });
  return map;
}

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
// Spell a pitch by the letter it must have: `letterShift` letters above the letter of `refName`.
function spellByLetter(refName, letterShift, pc) {
  const l = (LETTERS.indexOf(refName[0]) + letterShift) % 7;
  const diff = ((pc - LETTER_PC[l] + 6) % 12 + 12) % 12 - 6;
  return LETTERS[l] + (diff === 0 ? '' : diff > 0 ? '#'.repeat(diff) : 'b'.repeat(-diff));
}
// How many scale letters above the tonic each step of a blues scale is: 1 b3 4 b5 5 b7.
const BLUES_LETTER = { 0: 0, 3: 2, 5: 3, 6: 4, 7: 4, 10: 6 };

// The flat 5ths that belong to the pentatonic shape of this pattern: a flat 5th is kept when it lies
// inside the pattern window (widened by one fret) and is at most one fret from the pentatonic notes on its string.
function blueNotes(id, tonic) {
  const rel = relativeMajor(tonic, 'minorPent');
  const pent = scaleNotes(id, tonic, 'minorPent');
  const w = windowOf(id, tonic, 'minorPent');
  const def = T.patternDef(id);
  const hi = w.hi + (def.reach ? def.reach.extra : 0);
  const tonicPc = T.keyPc(tonic);
  const out = [];
  for (let s = 0; s < 6; s++) {
    const on = pent.filter(function (n) { return n.string === s; }).map(function (n) { return n.fret; });
    if (!on.length) continue;
    const lo = Math.min.apply(null, on), top = Math.max.apply(null, on);
    for (let f = Math.max(0, w.lo - 1); f <= hi + 1; f++) {
      const midi = T.midiOf(s, f);
      if ((((midi % 12) - tonicPc) + 12) % 12 !== 6) continue;
      if (f < lo - 1 || f > top + 1) continue;
      out.push({ string: s, fret: f, midi: midi });
    }
  }
  return out;
}

// Notes of one pattern for a tonic and mode, low pitch to high pitch.
// degree = step from the tonic (1-7), step = '1', 'b3', ..., root = the tonic.
export function scaleNotes(id, tonic, mode) {
  if (mode === 'blues') return bluesNotes(id, tonic);
  const m = MODES[mode];
  const rel = relativeMajor(tonic, mode);
  const tonicPc = T.keyPc(tonic);
  const fm = fingerMap(id, rel);
  const tonicDeg = m.minor ? 6 : 1;
  const out = [];
  T.patternNotes(id, rel).forEach(function (n) {
    const semi = (((n.midi % 12) - tonicPc) + 12) % 12;
    if (m.semis.indexOf(semi) < 0) return;
    const f = fm[n.string + '-' + n.fret];
    out.push({
      string: n.string, fret: n.fret, midi: n.midi, name: n.name, semi: semi,
      degree: ((n.degree - tonicDeg + 7) % 7) + 1, step: STEP_NAME[semi],
      root: semi === 0, finger: f.finger, reach: f.reach
    });
  });
  return out;
}

function bluesNotes(id, tonic) {
  const base = scaleNotes(id, tonic, 'minorPent').map(function (n) { return Object.assign({}, n); });
  const tonicPc = T.keyPc(tonic);
  blueNotes(id, tonic).forEach(function (b) {
    base.push({
      string: b.string, fret: b.fret, midi: b.midi, name: spellByLetter(tonic, BLUES_LETTER[6], (b.midi % 12)),
      semi: 6, degree: 4, step: 'b5', root: false, finger: null, reach: false, blue: true
    });
  });
  base.sort(function (a, b) { return a.midi - b.midi || a.string - b.string; });
  // fingers: one finger per fret, index on the lowest fret of each string (open position: finger = fret)
  const w = windowOf(id, tonic, 'minorPent');
  const minOn = {};
  base.forEach(function (n) { if (minOn[n.string] === undefined || n.fret < minOn[n.string]) minOn[n.string] = n.fret; });
  base.forEach(function (n) {
    n.finger = n.fret === 0 ? 0 : Math.max(1, w.lo === 0 ? n.fret : n.fret - minOn[n.string] + 1);
    n.finger = Math.min(4, n.finger);
  });
  return base;
}

// The notes the pentatonic leaves out of its parent scale, for the "ghost" dots on the board.
export function leftOut(id, tonic, mode) {
  const parent = MODES[mode].minor ? 'minor' : 'major';
  const kept = {};
  scaleNotes(id, tonic, mode).forEach(function (n) { kept[n.string + '-' + n.fret] = true; });
  return scaleNotes(id, tonic, parent).filter(function (n) { return !kept[n.string + '-' + n.fret]; });
}

export function windowOf(id, tonic, mode) {
  return T.patternWindow(id, relativeMajor(tonic, mode));
}

// Lowest tonic up to the next tonic, and everything from the lowest tonic upward.
export function fromLowestTonic(id, tonic, mode) {
  const all = scaleNotes(id, tonic, mode);
  const first = all.findIndex(function (n) { return n.root; });
  return first < 0 ? [] : all.slice(first);
}
export function lowerOctave(id, tonic, mode) {
  const list = fromLowestTonic(id, tonic, mode);
  if (!list.length) return [];
  return list.filter(function (n) { return n.midi <= list[0].midi + 12; });
}
// Lowest tonic -> top, top -> bottom, bottom -> tonic (same route as the Chapter 2 full patterns).
export function fullRoute(id, tonic, mode) {
  const all = scaleNotes(id, tonic, mode);
  const t = all.findIndex(function (n) { return n.root; });
  const route = [];
  for (let i = t; i < all.length; i++) route.push(all[i]);
  for (let i = all.length - 2; i >= 0; i--) route.push(all[i]);
  for (let i = 1; i <= t; i++) route.push(all[i]);
  return route;
}

// ---- linking two neighbouring patterns --------------------------------------------------------
// Patterns of a major key in the order they climb the neck.
export function patternOrder(key) {
  return T.PATTERNS.map(function (p) { return { id: p.id, lo: T.patternWindow(p.id, key).lo }; })
    .sort(function (a, b) { return a.lo - b.lo; })
    .map(function (x) { return x.id; });
}

// Climb the scale in pattern `a`, then change to pattern `b` by moving along one string.
// The string is the first one (middle strings first) where the next scale step above the top of `a`
// is a note of `b` (or the string you name). Returns { route, string, from, to, shift } or null.
export function linkRoute(a, b, key, onlyString) {
  const A = T.patternNotes(a, key), B = T.patternNotes(b, key);
  const tonic = A.findIndex(function (n) { return n.root; });
  const startMidi = A[tonic].midi;
  const prefs = onlyString === undefined ? [2, 3, 1, 4, 0, 5] : [onlyString];
  for (let k = 0; k < prefs.length; k++) {
    const s = prefs[k];
    const aOn = A.filter(function (n) { return n.string === s; });
    const bOn = B.filter(function (n) { return n.string === s; });
    if (!aOn.length || !bOn.length) continue;
    const topA = aOn[aOn.length - 1];
    const above = bOn.filter(function (n) { return n.midi > topA.midi; });
    if (!above.length) continue;
    const next = above[0];
    if ((next.degree - topA.degree + 7) % 7 !== 1) continue; // must be the very next scale step
    const part1 = A.filter(function (n) { return n.midi >= startMidi && n.midi <= topA.midi; });
    const part2 = B.filter(function (n) { return n.midi > topA.midi; });
    return { route: part1.concat(part2), string: s, from: topA, to: next, shift: next.fret - topA.fret, split: part1.length };
  }
  return null;
}

// Notes both patterns share (same string and fret).
export function sharedNotes(a, b, key) {
  const bs = {};
  T.patternNotes(b, key).forEach(function (n) { bs[n.string + '-' + n.fret] = true; });
  return T.patternNotes(a, key).filter(function (n) { return bs[n.string + '-' + n.fret]; });
}
