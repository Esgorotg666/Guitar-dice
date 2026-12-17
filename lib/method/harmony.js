// Chapter 4 helpers: triads across string sets, arpeggios taken from the five patterns, double stops,
// and chord tones. Everything is generated from pitch arithmetic and the pattern windows of theory.js.
// String index convention: 0 = low E ... 5 = high e. Player string numbers are the reverse.
import * as T from './theory.js';
import * as S from './scales.js';

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];

// Chord qualities: semitones above the root, and how many letters above the root's letter each tone is.
export const QUALITY = {
  maj:  { label: 'major',      semis: [0, 4, 7],     letters: [0, 2, 4], suffix: '' },
  min:  { label: 'minor',      semis: [0, 3, 7],     letters: [0, 2, 4], suffix: 'm' },
  dim:  { label: 'diminished', semis: [0, 3, 6],     letters: [0, 2, 4], suffix: 'dim' },
  aug:  { label: 'augmented',  semis: [0, 4, 8],     letters: [0, 2, 4], suffix: 'aug' },
  dom7: { label: 'dominant 7', semis: [0, 4, 7, 10], letters: [0, 2, 4, 6], suffix: '7' },
  maj7: { label: 'major 7',    semis: [0, 4, 7, 11], letters: [0, 2, 4, 6], suffix: 'maj7' },
  min7: { label: 'minor 7',    semis: [0, 3, 7, 10], letters: [0, 2, 4, 6], suffix: 'm7' }
};

function spellTone(rootName, letterShift, pc) {
  const l = (LETTERS.indexOf(rootName[0]) + letterShift) % 7;
  const diff = ((pc - LETTER_PC[l] + 6) % 12 + 12) % 12 - 6;
  return LETTERS[l] + (diff === 0 ? '' : diff > 0 ? '#'.repeat(diff) : 'b'.repeat(-diff));
}

// The spelled tones of a chord, root first: chordTones('A', 'dom7') -> ['A', 'C#', 'E', 'G'].
export function chordTones(root, quality) {
  const q = QUALITY[quality];
  const rpc = T.keyPc(root);
  return q.semis.map(function (s, i) { return spellTone(root, q.letters[i], (rpc + s) % 12); });
}
export function chordName(root, quality) { return root + QUALITY[quality].suffix; }
// Pitch classes of a chord.
export function chordPcs(root, quality) {
  const rpc = T.keyPc(root);
  return QUALITY[quality].semis.map(function (s) { return (rpc + s) % 12; });
}
// Which tone of the chord a pitch is: 0 = root, 1 = third, 2 = fifth, 3 = seventh, -1 = not a chord tone.
export function toneIndex(root, quality, midi) {
  return chordPcs(root, quality).indexOf(((midi % 12) + 12) % 12);
}

// The four groups of three neighbouring strings, low to high. id is the player number of the lowest string of the group.
export const STRING_SETS = [
  { id: 6, strings: [0, 1, 2] },
  { id: 5, strings: [1, 2, 3] },
  { id: 4, strings: [2, 3, 4] },
  { id: 3, strings: [3, 4, 5] }
];
export function stringSet(id) { return STRING_SETS.filter(function (s) { return s.id === id; })[0]; }

// Close-position triads of one chord on one string set: every combination of frets (0..maxFret) that puts one
// chord tone on each of the three strings, uses all three tones, and fits inside a span of four frets.
// shape is the order of the tones from the lowest string up: 'root' (root position), '1st' or '2nd' inversion.
export function triadsOnSet(root, quality, setId, maxFret) {
  const set = stringSet(setId);
  const pcs = chordPcs(root, quality);
  const names = chordTones(root, quality);
  const top = maxFret === undefined ? 12 : maxFret;
  const cands = set.strings.map(function (s) {
    const out = [];
    for (let f = 0; f <= top; f++) {
      const k = pcs.indexOf(T.midiOf(s, f) % 12);
      if (k >= 0) out.push({ string: s, fret: f, midi: T.midiOf(s, f), tone: k, name: names[k] });
    }
    return out;
  });
  const found = [];
  cands[0].forEach(function (a) {
    cands[1].forEach(function (b) {
      cands[2].forEach(function (c) {
        const tones = [a.tone, b.tone, c.tone];
        if (new Set(tones).size !== 3) return;
        const fr = [a, b, c].filter(function (n) { return n.fret > 0; }).map(function (n) { return n.fret; });
        const lo = fr.length ? Math.min.apply(null, fr) : 0;
        const hi = Math.max(a.fret, b.fret, c.fret);
        if (hi - lo > 3) return;
        // an open string belongs to the open position: no fretted note above fret 4 beside it
        if ([a, b, c].some(function (n) { return n.fret === 0; }) && hi > 4) return;
        found.push({
          root: root, quality: quality, set: setId, strings: set.strings.slice(), notes: [a, b, c],
          lo: lo, hi: hi, shape: ['root', '1st', '2nd'][a.tone], bass: a.name
        });
      });
    });
  });
  found.sort(function (x, y) { return x.lo - y.lo || x.hi - y.hi; });
  return found;
}

// Fingering of a triad: one finger per fret, the lowest fretted note gets finger 1. Open strings get 0.
export function triadFingers(triad) {
  const fr = triad.notes.filter(function (n) { return n.fret > 0; }).map(function (n) { return n.fret; });
  const lo = fr.length ? Math.min.apply(null, fr) : 0;
  return triad.notes.map(function (n) { return n.fret === 0 ? 0 : Math.min(4, n.fret - lo + 1); });
}

// The diatonic triads of a major key: I ii iii IV V vi vii(dim).
export function diatonicTriads(key) {
  const sc = T.spellMajor(key);
  const kinds = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'];
  const romans = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  return sc.map(function (n, i) { return { degree: i + 1, roman: romans[i], root: n, quality: kinds[i], name: chordName(n, kinds[i]) }; });
}

// ---- arpeggios from the patterns -------------------------------------------------------------------
// The notes of one chord that lie inside one pattern of the parent scale, low pitch to high pitch.
// pattern is one of the five pattern ids; key is the major key the pattern belongs to.
export function arpNotes(pattern, key, root, quality) {
  const pcs = chordPcs(root, quality);
  const names = chordTones(root, quality);
  return T.patternNotes(pattern, key).filter(function (n) {
    return pcs.indexOf(n.midi % 12) >= 0;
  }).map(function (n) {
    const k = pcs.indexOf(n.midi % 12);
    return { string: n.string, fret: n.fret, midi: n.midi, name: names[k], tone: k, root: k === 0 };
  });
}

// ---- double stops ------------------------------------------------------------------------------------
// Pairs of scale notes a diatonic third or sixth apart, on neighbouring strings (or one string apart when skip is set).
// list = pitch-sorted scale notes of a pattern. Returns [{ lo, hi, semis }] ordered by the lower note.
export function doubleStops(list, kind) {
  const want = kind === 'sixth' ? [8, 9] : [3, 4];
  const gapStrings = kind === 'sixth' ? 2 : 1;
  const out = [];
  list.forEach(function (a) {
    list.forEach(function (b) {
      if (b.string - a.string !== gapStrings) return;
      const d = b.midi - a.midi;
      if (want.indexOf(d) < 0) return;
      out.push({ lo: a, hi: b, semis: d });
    });
  });
  out.sort(function (x, y) { return x.lo.midi - y.lo.midi || x.hi.midi - y.hi.midi; });
  return out;
}
