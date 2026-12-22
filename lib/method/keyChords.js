// Key explorer engine for the Chord Library (pure functions, no React, no audio).
//  - GROUPS: every chord quality, sorted into named sections;
//  - keySpelling(): pick sharps or flats so a key never needs double accidentals;
//  - diatonic(): the seven chords of a key (triads and 7ths), built by stacking thirds
//    on a correctly spelled scale, so names like "Bb  Cm  Dm  Eb  F  Gm  Adim" come out right.

import { parseRoot, pretty } from './chordLib.js';

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];

// Sections shown under a selected key. ids refer to CHORD_TYPES in chordLib.js.
export const GROUPS = [
  { id: 'triads', title: 'Triads', note: 'Three-note chords. The foundation of every song.', types: ['maj', 'min', 'dim', 'aug', '5'] },
  { id: 'sevenths', title: 'Seventh chords', note: 'A triad plus a 7th. Richer and more colourful.', types: ['7', 'maj7', 'm7', 'm7b5', 'dim7', 'mmaj7'] },
  { id: 'altered', title: 'Altered dominant chords', note: 'Dominant 7ths with a changed 5th or 9th. Tense chords that pull hard to the next chord.', types: ['7b5', '7#5', '7b9', '7#9'] },
  { id: 'sus', title: 'Suspended chords', note: 'The 3rd is swapped out, so the chord feels open and unresolved.', types: ['sus2', 'sus4', '7sus4'] },
  { id: 'ext', title: 'Added and extended chords', note: '6ths, added 9ths, and 9th, 11th and 13th chords for lush and jazzy sounds.', types: ['6', 'm6', 'add9', 'madd9', '9', 'm9', 'maj9', '11', 'm11', '13', 'm13'] }
];

export const MODES = [
  { id: 'major', label: 'Major', semis: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'minor', label: 'Minor', semis: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'dorian', label: 'Dorian', semis: [0, 2, 3, 5, 7, 9, 10] },
  { id: 'phrygian', label: 'Phrygian', semis: [0, 1, 3, 5, 7, 8, 10] },
  { id: 'lydian', label: 'Lydian', semis: [0, 2, 4, 6, 7, 9, 11] },
  { id: 'mixolydian', label: 'Mixolydian', semis: [0, 2, 4, 5, 7, 9, 10] },
  { id: 'locrian', label: 'Locrian', semis: [0, 1, 3, 5, 6, 8, 10] }
];
const MAJOR_SEMIS = MODES[0].semis;

export function modeById(id) {
  return MODES.filter(function (m) { return m.id === id; })[0] || MODES[0];
}

function accidentalOf(letterIdx, pc) {
  let diff = (((pc - LETTER_PC[letterIdx]) % 12) + 12) % 12;
  if (diff > 6) diff -= 12;
  return diff;
}
function accString(diff) {
  if (diff > 0) return new Array(diff + 1).join('#');
  if (diff < 0) return new Array(-diff + 1).join('b');
  return '';
}

// The seven scale notes of a key, spelled with one letter per degree (C D E F G A B pattern).
export function spellScale(rootName, modeId) {
  const r = parseRoot(rootName);
  const mode = modeById(modeId);
  return mode.semis.map(function (s, i) {
    const li = (r.li + i) % 7;
    const pc = (r.pc + s) % 12;
    const diff = accidentalOf(li, pc);
    return { name: LETTERS[li] + accString(diff), pc: pc, diff: diff };
  });
}

function hasDouble(scale) {
  return scale.some(function (n) { return Math.abs(n.diff) > 1; });
}

// Sharps or flats? Use what the player asked for unless that key would need double
// sharps or flats (D# major, Db minor...), in which case use the other name.
// rootKey is the stored name (flat form for accidentals), e.g. 'Bb'.
const ENHARMONIC = { Bb: 'A#', 'A#': 'Bb', Db: 'C#', 'C#': 'Db', Eb: 'D#', 'D#': 'Eb', Gb: 'F#', 'F#': 'Gb', Ab: 'G#', 'G#': 'Ab' };
export function keySpelling(rootKey, spell, modeId) {
  const alt = ENHARMONIC[rootKey];
  const pref = alt ? (spell === 'sharp' ? (rootKey.indexOf('#') > -1 ? rootKey : alt) : (rootKey.indexOf('b') > -1 ? rootKey : alt)) : rootKey;
  const other = alt ? (pref === rootKey ? alt : rootKey) : null;
  if (!hasDouble(spellScale(pref, modeId))) return { rootName: pref, swapped: false };
  if (other && !hasDouble(spellScale(other, modeId))) return { rootName: other, swapped: true };
  return { rootName: pref, swapped: false };
}

const TRIAD_BY_STACK = { '4,7': 'maj', '3,7': 'min', '3,6': 'dim', '4,8': 'aug' };
const SEVENTH_BY_STACK = { '4,7,11': 'maj7', '4,7,10': '7', '3,7,10': 'm7', '3,6,10': 'm7b5', '3,6,9': 'dim7' };
const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

function stackOf(scale, i, count) {
  const out = [];
  for (let k = 1; k <= count; k++) {
    out.push(((scale[(i + 2 * k) % 7].pc - scale[i].pc) + 12) % 12);
  }
  return out;
}

// Returns seven entries: { degree, rootName, triad, seventh, romanTriad, romanSeventh }.
export function diatonic(rootName, modeId) {
  const scale = spellScale(rootName, modeId);
  const mode = modeById(modeId);
  return scale.map(function (n, i) {
    const triad = TRIAD_BY_STACK[stackOf(scale, i, 2).join(',')];
    const seventh = SEVENTH_BY_STACK[stackOf(scale, i, 3).join(',')];
    const majDiff = mode.semis[i] - MAJOR_SEMIS[i];
    const prefix = majDiff < 0 ? '\u266d' : majDiff > 0 ? '\u266f' : '';
    const upper = triad === 'maj' || triad === 'aug';
    const base = upper ? ROMANS[i] : ROMANS[i].toLowerCase();
    let romanTriad = prefix + base;
    if (triad === 'dim') romanTriad += '\u00b0';
    if (triad === 'aug') romanTriad += '+';
    let romanSeventh = prefix + (seventh === 'maj7' || seventh === '7' ? ROMANS[i] : ROMANS[i].toLowerCase());
    if (seventh === 'maj7') romanSeventh += 'maj7';
    else if (seventh === '7' || seventh === 'm7') romanSeventh += '7';
    else if (seventh === 'm7b5') romanSeventh += '\u00f87';
    else if (seventh === 'dim7') romanSeventh += '\u00b07';
    return {
      degree: i + 1, rootName: n.name, triad: triad, seventh: seventh,
      romanTriad: romanTriad, romanSeventh: romanSeventh
    };
  });
}

export function scaleText(rootName, modeId) {
  return spellScale(rootName, modeId).map(function (n) { return pretty(n.name); }).join('  ');
}
