// Pure music-theory helpers for the Method course (no React, no audio).
// String index convention (same as the rest of the app): 0 = low E ... 5 = high e.
// Book/player string numbers are the reverse: string 6 = low E, string 1 = high e.

export const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
export const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];
export const KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
export const KEY_BY_PC = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];

export function stringNumber(idx) { return 6 - idx; }

export function keyPc(key) {
  const li = LETTERS.indexOf(key[0]);
  const acc = key.slice(1);
  const adj = acc === '#' ? 1 : acc === 'b' ? -1 : 0;
  return (LETTER_PC[li] + adj + 12) % 12;
}

// Correctly spelled major scale, e.g. spellMajor('Bb') -> Bb C D Eb F G A
export function spellMajor(key) {
  const li = LETTERS.indexOf(key[0]);
  const root = keyPc(key);
  return MAJOR.map(function (step, d) {
    const l = (li + d) % 7;
    const target = (root + step) % 12;
    const diff = ((target - LETTER_PC[l] + 6) % 12 + 12) % 12 - 6;
    const acc = diff === 0 ? '' : diff > 0 ? '#'.repeat(diff) : 'b'.repeat(-diff);
    return LETTERS[l] + acc;
  });
}

export function noteName(key, midiOrPc) {
  const sc = spellMajor(key);
  const root = keyPc(key);
  const d = MAJOR.indexOf(((midiOrPc % 12) - root + 12) % 12);
  return d >= 0 ? sc[d] : '?';
}

export function midiOf(stringIdx, fret) { return OPEN_MIDI[stringIdx] + fret; }

// Chromatic (sharp) name, used for tab-only displays and the chord tones check.
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function sharpName(midi) { return SHARP[((midi % 12) + 12) % 12]; }

// The five one-position patterns, written for the key of C and shifted for other keys.
// lo/hi are the fret window for C; shape is the open chord each pattern is tied to.
// Pattern 2 also needs one extra fret on the B string (see reach) so that it has
// no gap between its 2nd-string notes and 1st-string notes.
export const PATTERNS = [
  { id: 1, shape: 'C', lo: 0, hi: 3, rootStrings: [1, 4], reach: null },
  { id: 2, shape: 'A', lo: 2, hi: 5, rootStrings: [1, 3], reach: { string: 4, extra: 1 } },
  { id: 3, shape: 'G', lo: 4, hi: 8, rootStrings: [0, 3, 5], reach: null },
  { id: 4, shape: 'E', lo: 7, hi: 10, rootStrings: [0, 2, 5], reach: null },
  { id: 5, shape: 'D', lo: 9, hi: 13, rootStrings: [2, 4], reach: null }
];

export function patternDef(id) {
  return PATTERNS.filter(function (p) { return p.id === id; })[0];
}

// Fret window for a pattern in a key. Windows are kept between frets 1 and 12 for the
// low edge (except the C-shape pattern in the key of C, which uses the open strings).
export function patternWindow(id, key) {
  const p = patternDef(id);
  const raw = p.lo + keyPc(key);
  const lo = raw === 0 ? 0 : ((raw - 1) % 12) + 1;
  return { lo: lo, hi: lo + (p.hi - p.lo) };
}

// All scale notes of the pattern, sorted from low pitch to high pitch.
export function patternNotes(id, key) {
  const p = patternDef(id);
  const w = patternWindow(id, key);
  const scale = spellMajor(key);
  const root = keyPc(key);
  const out = [];
  for (let s = 0; s < 6; s++) {
    let hi = w.hi;
    let reach = false;
    for (let f = w.lo; f <= w.hi + (p.reach && p.reach.string === s ? p.reach.extra : 0); f++) {
      const midi = midiOf(s, f);
      const step = ((midi % 12) - root + 12) % 12;
      const d = MAJOR.indexOf(step);
      if (d < 0) continue;
      reach = f > hi;
      out.push({
        string: s, fret: f, midi: midi, degree: d + 1, name: scale[d],
        root: d === 0, reach: reach,
        finger: (id === 2 || id === 4) ? (reach ? 4 : f - w.lo + 1) : null
      });
    }
  }
  out.sort(function (a, b) { return a.midi - b.midi || a.string - b.string; });
  return out;
}

// Lowest tonic up to the next tonic (8 notes). Used for the "lower octave" of patterns 2 and 4.
export function lowerOctave(id, key) {
  const all = patternNotes(id, key);
  const first = all.findIndex(function (n) { return n.root; });
  const start = all[first];
  return all.filter(function (n) { return n.midi >= start.midi && n.midi <= start.midi + 12; });
}

// Everything from the lowest tonic upward (the two-octave pattern, from tonic to the top).
export function fromLowestTonic(id, key) {
  const all = patternNotes(id, key);
  const first = all.findIndex(function (n) { return n.root; });
  return all.slice(first);
}

// Is the pitch-sorted note list a gap-free run of scale steps? (sanity check)
export function isContiguous(list) {
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], b = list[i];
    const stepUp = (b.degree - a.degree + 7) % 7;
    if (stepUp !== 1) return false;
  }
  return true;
}

// Keys where each pattern sits when they all start at the same fret.
export function stackedAt(position) {
  return PATTERNS.map(function (p) {
    const s = (((position - p.lo) % 12) + 12) % 12;
    const key = KEY_BY_PC[s];
    const w = patternWindow(p.id, key);
    return { id: p.id, shape: p.shape, key: key, lo: w.lo, hi: w.hi };
  });
}

// ---- sequences over a pitch-sorted list of notes -------------------------------------
export function groupsOfFour(list) {
  const out = [];
  const n = list.length;
  for (let i = 0; i + 3 < n; i++) out.push([list[i], list[i + 1], list[i + 2], list[i + 3]]);
  for (let i = n - 1; i - 3 >= 0; i--) out.push([list[i], list[i - 1], list[i - 2], list[i - 3]]);
  return out;
}

export function diatonicThirds(list) {
  const out = [];
  const n = list.length;
  for (let i = 0; i + 2 < n; i++) out.push([list[i], list[i + 2]]);
  for (let i = n - 1; i - 2 >= 0; i--) out.push([list[i], list[i - 2]]);
  return out;
}

export function flatten(groups) {
  return groups.reduce(function (a, g) { return a.concat(g); }, []);
}

// "Up to the top, play it twice, come back down."
export function upAndBack(list) {
  return list.concat(list.slice().reverse());
}

// Lowest tonic -> top, top -> bottom, bottom -> tonic (full two-octave practice route).
export function fullRoute(id, key) {
  const all = patternNotes(id, key);
  const t = all.findIndex(function (n) { return n.root; });
  const route = [];
  for (let i = t; i < all.length; i++) route.push(all[i]);
  for (let i = all.length - 2; i >= 0; i--) route.push(all[i]);
  for (let i = 1; i <= t; i++) route.push(all[i]);
  return route;
}

// ---- tab helpers ----------------------------------------------------------------------
export function toTab(list, beats) {
  return list.map(function (n) { return { string: n.string, fret: n.fret, beats: beats }; });
}
