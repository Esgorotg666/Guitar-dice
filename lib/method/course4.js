// Method course, chapter 4. All wording, licks and diagrams are original; every note is generated
// from lib/method/theory.js, lib/method/scales.js and lib/method/harmony.js.
// Strings use the app's index (0 = low E ... 5 = high e); prose uses player numbers (6 = low E, 1 = high e).
import * as T from './theory.js';
import * as S from './scales.js';
import * as H from './harmony.js';

const CH4 = 'Chapter 4 · Blues, Triads and Chord Tones';
const TAB = { bpb: 4, barsPerRow: 2, beatPx: 46 };

// The 12-bar blues in A, one chord per bar (same form as the chord chart).
export const BLUES_FORM = ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'];
export const BLUES_CHORDS = { A7: { root: 'A', quality: 'dom7' }, D7: { root: 'D', quality: 'dom7' }, E7: { root: 'E', quality: 'dom7' } };

// ---------- small builders ----------
function note(n, beats, extra) { return Object.assign({ string: n.string, fret: n.fret, beats: beats }, extra || {}); }
function upAndBack(list) { return list.concat(list.slice().reverse()); }
function upAndBackLen(list) { return list.length * 2; }
function eighths(list) { return list.map(function (n) { return note(n, 0.5); }); }

// A list played as swung eighths: long-short, long-short (two thirds of a beat, then one third).
export function shuffleEighths(list) {
  return list.map(function (n, i) { return note(n, i % 2 === 0 ? 2 / 3 : 1 / 3); });
}

// ---------- 4.1 blues scale ----------
export const BLUES_PATTERN = 3, BLUES_TONIC = 'A';
export function bluesList(id, tonic) { return S.scaleNotes(id || BLUES_PATTERN, tonic || BLUES_TONIC, 'blues'); }
export function bluesRunTab(id, tonic) { return eighths(upAndBack(S.fromLowestTonic(id, tonic, 'blues'))); }
export function bluesShuffleTab(id, tonic) { return shuffleEighths(upAndBack(S.fromLowestTonic(id, tonic, 'blues'))); }

// Blues lick in pattern 3: [index into the blues scale of the pattern, low to high, beats]. Bars of shuffle eighths.
export const BLUES_LICK = {
  tonic: 'A', pattern: 3, shuffle: true,
  bars: [
    [[0, 2 / 3], [1, 1 / 3], [3, 2 / 3], [4, 1 / 3], [5, 2 / 3], [4, 1 / 3], [3, 2 / 3], [1, 1 / 3]],
    [[2, 2 / 3], [3, 1 / 3], [4, 2 / 3], [6, 1 / 3], [5, 2 / 3], [4, 1 / 3], [2, 2 / 3], [0, 1 / 3]],
    [[7, 2 / 3], [9, 1 / 3], [8, 2 / 3], [7, 1 / 3], [6, 2 / 3], [5, 1 / 3], [4, 2 / 3], [3, 1 / 3]],
    [[4, 2 / 3], [3, 1 / 3], [2, 2 / 3], [1, 1 / 3], [0, 2]]
  ]
};
export function lickNotes(lick, list) {
  const out = [];
  lick.bars.forEach(function (bar, b) {
    bar.forEach(function (p) {
      const n = list[p[0]];
      out.push({ string: n.string, fret: n.fret, beats: p[1], name: n.name, bar: b });
    });
  });
  return out;
}
export function bluesLickTab() {
  return lickNotes(BLUES_LICK, bluesList()).map(function (n) { return { string: n.string, fret: n.fret, beats: n.beats }; });
}

// ---------- 4.3 triads ----------
// One triad as a single tab event: the lowest string carries the note, the other two are stacked with it.
export function triadEvent(triad, beats, label) {
  const ns = triad.notes;
  return { string: ns[0].string, fret: ns[0].fret, beats: beats, with: ns.slice(1).map(function (n) { return { string: n.string, fret: n.fret }; }), chord: label };
}
// The triads of one chord on one string set, in neck order, each held for `beats`.
export function triadShapes(root, quality, setId) { return H.triadsOnSet(root, quality, setId); }
export function triadSetTab(root, quality, setId, beats) {
  return triadShapes(root, quality, setId).map(function (t) { return triadEvent(t, beats || 2, H.chordName(root, quality)); });
}
// The three shapes of one chord, one on each of three string sets, in the order given.
export function triadTourTab(root, quality, sets, beats) {
  const out = [];
  sets.forEach(function (s) {
    triadShapes(root, quality, s).forEach(function (t) { out.push(triadEvent(t, beats || 2, H.chordName(root, quality))); });
  });
  return out;
}
// Choose the triad on a string set whose lowest fret is nearest to `near`.
export function nearestTriad(root, quality, setId, near) {
  const all = triadShapes(root, quality, setId);
  let best = all[0];
  all.forEach(function (t) { if (Math.abs(t.lo - near) < Math.abs(best.lo - near)) best = t; });
  return best;
}
// A progression played as triads on one string set: one triad per chord, each chosen near the previous one.
export function triadProgressionTab(chords, setId, beats) {
  const out = [];
  let near = 3;
  chords.forEach(function (c) {
    const t = nearestTriad(c.root, c.quality, setId, near);
    near = t.lo;
    out.push(triadEvent(t, beats || 4, H.chordName(c.root, c.quality)));
  });
  return out;
}
export const TRIAD_PROG_A = [
  { root: 'A', quality: 'min' }, { root: 'F', quality: 'maj' }, { root: 'C', quality: 'maj' }, { root: 'G', quality: 'maj' }
];
export const TRIAD_PROG_C = [
  { root: 'C', quality: 'maj' }, { root: 'A', quality: 'min' }, { root: 'F', quality: 'maj' }, { root: 'G', quality: 'maj' }
];

// Diatonic triads table for a key.
export function diatonicRows(key) {
  return H.diatonicTriads(key).map(function (d) { return [d.roman, d.name, H.chordTones(d.root, d.quality).join('  ')]; });
}

// ---------- 4.4 arpeggios ----------
export function arpList(pattern, key, root, quality) { return H.arpNotes(pattern, key, root, quality); }
export function arpTab(pattern, key, root, quality) { return eighths(upAndBack(arpList(pattern, key, root, quality))); }
// Arpeggios of several chords, one after another, each up and back.
export function arpChainTab(pattern, key, chords) {
  let out = [];
  chords.forEach(function (c) { out = out.concat(upAndBack(arpList(pattern, key, c.root, c.quality))); });
  return eighths(out);
}
export const ARP_CHAIN_A = [
  { root: 'A', quality: 'min' }, { root: 'D', quality: 'min' }, { root: 'E', quality: 'min' }, { root: 'A', quality: 'min' }
];

// ---------- 4.5 chord tones and double stops ----------
// Target practice: for each bar of a progression, the chord tones of that bar's chord found inside the pattern,
// played as quarter notes, low to high (at most four).
export function targetTab(pattern, key, chords) {
  const out = [];
  chords.forEach(function (c) {
    const tones = arpList(pattern, key, c.root, c.quality).slice(0, 4);
    tones.forEach(function (n) { out.push(note(n, 1, { chord: out.length % 4 === 0 ? H.chordName(c.root, c.quality) : undefined })); });
    if (!tones.length) return;
  });
  return out;
}
export const TARGET_CHORDS_A = [
  { root: 'A', quality: 'min' }, { root: 'D', quality: 'min' }, { root: 'E', quality: 'min' }, { root: 'A', quality: 'min' }
];

// Double stops: two notes at once. kind 'third' = neighbouring strings, 'sixth' = one string skipped.
export const DS_PATTERN = 3, DS_TONIC = 'A';
export function dsPairs(kind) {
  return H.doubleStops(S.scaleNotes(DS_PATTERN, DS_TONIC, 'minorPent'), kind);
}
export function dsTab(kind) {
  const pairs = dsPairs(kind);
  const seq = pairs.concat(pairs.slice(0, -1).reverse());
  return seq.map(function (d) {
    return { string: d.lo.string, fret: d.lo.fret, beats: 1, with: [{ string: d.hi.string, fret: d.hi.fret }] };
  });
}
// Sixths alternate with single notes: a small phrase.
export function dsPhraseTab() {
  const six = dsPairs('sixth');
  const out = [];
  six.forEach(function (d, i) {
    out.push({ string: d.lo.string, fret: d.lo.fret, beats: 1, with: [{ string: d.hi.string, fret: d.hi.fret }] });
    out.push({ string: d.hi.string, fret: d.hi.fret, beats: 1 });
  });
  return out;
}

// ---------- 4.6 solo over the 12-bar blues ----------
// Each bar is written as steps over the blues scale of pattern 3 (index, beats). Shuffle eighths where marked.
export const BLUES_SOLO = {
  bars: [
    [[0, 2 / 3], [1, 1 / 3], [3, 2 / 3], [4, 1 / 3], [6, 2]],
    [[5, 2 / 3], [4, 1 / 3], [3, 2 / 3], [1, 1 / 3], [0, 2]],
    [[6, 2 / 3], [7, 1 / 3], [9, 2 / 3], [11, 1 / 3], [12, 1], [13, 1]],
    [[4, 2 / 3], [3, 1 / 3], [1, 2 / 3], [0, 1 / 3], [0, 2]],
    [[2, 2 / 3], [3, 1 / 3], [4, 2 / 3], [5, 1 / 3], [6, 2]],
    [[8, 2 / 3], [7, 1 / 3], [5, 2 / 3], [4, 1 / 3], [2, 2]],
    [[6, 2 / 3], [5, 1 / 3], [4, 2 / 3], [3, 1 / 3], [1, 1], [0, 1]],
    [[6, 2 / 3], [3, 1 / 3], [4, 2 / 3], [5, 1 / 3], [6, 2]],
    [[4, 2 / 3], [3, 1 / 3], [2, 2 / 3], [1, 1 / 3], [4, 2]],
    [[2, 2 / 3], [3, 1 / 3], [4, 2 / 3], [2, 1 / 3], [2, 2]],
    [[0, 2 / 3], [1, 1 / 3], [3, 2 / 3], [4, 1 / 3], [6, 2]],
    [[4, 2 / 3], [3, 1 / 3], [2, 2 / 3], [4, 1 / 3], [4, 2]]
  ]
};
export function soloNotes() { return lickNotes(BLUES_SOLO, bluesList()); }
export function soloTab() { return soloNotes().map(function (n) { return { string: n.string, fret: n.fret, beats: n.beats }; }); }

// =============================== COURSE CONTENT ===============================
export const CH4_LESSONS = [
  {
    id: 'm4-1', chapter: CH4, num: '4.1', title: 'The Blues Scale',
    summary: 'Add one note, the flat 5th, to the minor pentatonic, and hear why it is called the blue note.',
    minutes: 25,
    sections: [
      { t: 'p', text: 'Chapter 4 takes the scales you already know and puts them to work with chords. It starts with the blues, the style that grew out of the pentatonic sound, then looks at chords in small three-note shapes, at the notes that belong to each chord, and at playing two notes at once. It ends with a solo over a twelve-bar blues.' },
      { t: 'ul', title: 'By the end of Chapter 4 you can', items: [
        'Play the blues scale in the pentatonic positions you know.',
        'Play the twelve-bar blues form and feel a shuffle.',
        'Find major and minor triads on four groups of three strings.',
        'Play major and minor arpeggios from the five patterns.',
        'Aim for chord tones when the chords change, and play double stops in thirds and sixths.',
        'Play a solo over a twelve-bar blues.'
      ] },
      { t: 'h', text: 'One note more' },
      { t: 'p', text: 'The blues scale is the minor pentatonic with one note added: the flat 5th, often called the blue note. In A the minor pentatonic is A C D E G. Add E♭, the flat 5th, and you have the A blues scale: A C D E♭ E G. The new note sits one fret below the 5th and one fret above the 4th, squeezed between them.' },
      { t: 'table', head: ['Scale', 'Notes in A', 'Steps'], rows: [
        ['A minor pentatonic', 'A  C  D  E  G', '1  ♭3  4  5  ♭7'],
        ['A blues scale', 'A  C  D  E♭  E  G', '1  ♭3  4  ♭5  5  ♭7']
      ] },
      { t: 'h', text: 'Where the blue note sits' },
      { t: 'p', text: 'Because you already know the pentatonic shapes, the blues scale is easy to find: play the pentatonic, and add the orange dots. In pattern 3 the blue note appears on strings 5, 3 and 2. On strings 5 and 3 it is one fret above the 4th. On string 2 it is one fret below the 5th, just under the edge of the box, so the index finger reaches back one fret for it.' },
      { t: 'sboard', pattern: 3, tonic: 'A', mode: 'blues', view: 'full', label: 'name', keyPick: true, labelPick: true, modePick: ['minorPent', 'blues'], play: true, caption: 'A blues scale, pattern 3. Switch to Minor pentatonic to see which dots disappear.' },
      { t: 'h', text: 'Play it' },
      { t: 'ol', items: [
        'Play the A minor pentatonic in pattern 3 once, up and back, so the shape is fresh.',
        'Play the blues scale the same way. When you reach a blue note, notice that it pulls toward the note next to it.',
        'Slide or bend into the 5th from the blue note below it, and listen to the tension release.',
        'Do not sit on the blue note for long. It works best as a passing note or as a note you bend away from.'
      ] },
      { t: 'tab', title: 'A blues scale, pattern 3, up and back (eighths)', bpm: 66, ...TAB, repeatControl: true, notes: bluesRunTab(3, 'A'), check: { scale: 'blues', pattern: 3, tonic: 'A' } },
      { t: 'h', text: 'A blues lick' },
      { t: 'p', text: 'This lick uses the blue note as a step between the 4th and the 5th. Play it slowly at first and let the E♭ lean into the E.' },
      { t: 'tab', title: 'Blues lick in A, pattern 3 (shuffle eighths)', bpm: 76, ...TAB, notes: bluesLickTab(), check: { lick: 'BLUES_LICK' } },
      { t: 'tip', text: 'The blue note is a colour, not a destination. If a phrase sounds wrong, check whether you stopped on the E♭ instead of moving through it.' },
      { t: 'check', id: 'c4-1', title: 'Blues scale check', items: [
        'I can name the six notes of the A blues scale.',
        'I can point to the blue notes in pattern 3.',
        'I played the blues scale up and back in pattern 3.',
        'I played the blues lick and heard the E♭ lean into the E.',
        'I found the blues scale in one other pattern or key.'
      ] },
      { t: 'qa', items: [
        { q: 'Which note does the blues scale add to the minor pentatonic?', a: 'The flat 5th, the blue note.' },
        { q: 'What is the flat 5th of A?', a: 'E♭.' }
      ] }
    ]
  },
  {
    id: 'm4-2', chapter: CH4, num: '4.2', title: 'The 12-Bar Blues and the Shuffle',
    summary: 'The most common blues form, its three chords, and the long-short swing of a shuffle.',
    minutes: 25,
    sections: [
      { t: 'p', text: 'A blues scale needs somewhere to live. The usual home is the twelve-bar blues: twelve bars that repeat, built from three chords. This lesson shows the form, then the shuffle feel that gives it its bounce.' },
      { t: 'h', text: 'Three chords' },
      { t: 'p', text: 'In the key of A the three chords are A7, D7 and E7. Each is a dominant seventh chord: a major chord with a flat 7th added. A7 is A C♯ E G, D7 is D F♯ A C, and E7 is E G♯ B D. They are the I, IV and V chords of the key, each with that extra note.' },
      { t: 'h', text: 'Twelve bars' },
      { t: 'p', text: 'The form has three lines of four bars. The first line stays on A7. The second line goes to D7 and back to A7. The third line starts on E7, moves to D7, returns to A7 and ends on E7, which leads back to the start.' },
      { t: 'table', head: ['Bars', 'Chords'], rows: [
        ['1–4', 'A7   A7   A7   A7'],
        ['5–8', 'D7   D7   A7   A7'],
        ['9–12', 'E7   D7   A7   E7']
      ] },
      { t: 'prog', prog: 'Blues', bpm: 84, loops: 2 },
      { t: 'h', text: 'The shuffle' },
      { t: 'p', text: 'Blues is usually played with a shuffle. Instead of two equal eighth notes in a beat, the first is long and the second is short: think of each beat as three equal parts, with the first note taking two parts and the second taking one. Count it as "long-short, long-short". In tab the long note lasts two thirds of a beat and the short one lasts one third.' },
      { t: 'tab', title: 'Shuffle feel on one note: long-short eighths', bpm: 76, ...TAB, notes: shuffleOneNote(), check: { shuffle: true } },
      { t: 'p', text: 'Now play the blues scale itself with that feel. The notes are the same as in lesson 4.1; only the timing changes.' },
      { t: 'tab', title: 'A blues scale, pattern 3, in shuffle eighths', bpm: 72, ...TAB, notes: bluesShuffleTab(3, 'A'), check: { scale: 'blues', pattern: 3, tonic: 'A', shuffle: true } },
      { t: 'h', text: 'Why the blues scale fits' },
      { t: 'p', text: 'The chords are major, yet the scale has a minor 3rd. A7 contains C♯, but the scale has C. That clash is part of the blues sound: the melody leans on notes that rub against the chord, and the ear enjoys the rub. The root, the 5th and the flat 7th of each chord are shared with the scale, so there is always somewhere solid to land.' },
      { t: 'ol', items: [
        'Start the chord chart and count the bars out loud, 1 to 12.',
        'Say the chord name at the start of each bar.',
        'Play the shuffle scale along with the chart, keeping the long-short feel.',
        'Then play the blues lick from lesson 4.1 over the chart.'
      ] },
      { t: 'check', id: 'c4-2', title: 'Blues form check', items: [
        'I can write out the twelve bars and name the chord in each.',
        'I can play or strum A7, D7 and E7.',
        'I can clap or play a shuffle: long-short, long-short.',
        'I played the blues scale in shuffle eighths.',
        'I played along with the twelve-bar chart without losing count.'
      ] },
      { t: 'qa', items: [
        { q: 'In a twelve-bar blues in A, which chord is played in bars 5 and 6?', a: 'D7.' },
        { q: 'In a shuffle, how is one beat split between two eighth notes?', a: 'Two thirds for the first, one third for the second: long-short.' }
      ] }
    ]
  },
  {
    id: 'm4-3', chapter: CH4, num: '4.3', title: 'Triads Across String Sets',
    summary: 'Three-note chords on groups of three strings, in three positions each, all over the neck.',
    minutes: 25,
    sections: [
      { t: 'p', text: 'A triad is a chord of three notes: the root, the 3rd and the 5th. Full chords use five or six strings, but a triad can be played on just three neighbouring strings. Small shapes like these are easy to move, and they show you where the chord tones are.' },
      { t: 'h', text: 'Four groups of strings' },
      { t: 'p', text: 'There are four groups of three neighbouring strings: strings 6-5-4, 5-4-3, 4-3-2 and 3-2-1. On each group a triad can be played in three ways, depending on which chord tone is the lowest note. If the root is lowest, it is root position. If the 3rd is lowest, it is the 1st inversion. If the 5th is lowest, it is the 2nd inversion. So one chord gives three shapes on each group, spread along the neck.' },
      { t: 'table', head: ['Inversion', 'Lowest note', 'Example in C'], rows: [
        ['Root position', 'Root', 'C  E  G'],
        ['1st inversion', '3rd', 'E  G  C'],
        ['2nd inversion', '5th', 'G  C  E']
      ] },
      { t: 'shape', view: 'triads', root: 'C', quality: 'maj', set: 3, rootPick: true, qualityPick: true, fingers: false, caption: 'Step through the shapes with the arrows. Choose a string group and a chord.' },
      { t: 'h', text: 'C major on the top three strings' },
      { t: 'p', text: 'On strings 3-2-1 the three shapes of C major are easy to see: the open shape with G in the bass, then the shape at the 3rd fret with C in the bass, then the shape around the 8th fret with E in the bass. Play each one by strumming only those three strings, and mute the others with the fretting hand.' },
      { t: 'tab', title: 'C major triads on strings 3-2-1', bpm: 60, ...TAB, notes: triadSetTab('C', 'maj', 3, 2), check: { triads: { root: 'C', quality: 'maj', set: 3 } } },
      { t: 'h', text: 'The same chord on the other groups' },
      { t: 'tab', title: 'C major triads on strings 4-3-2', bpm: 60, ...TAB, notes: triadSetTab('C', 'maj', 4, 2), check: { triads: { root: 'C', quality: 'maj', set: 4 } } },
      { t: 'tab', title: 'C major triads on strings 5-4-3', bpm: 60, ...TAB, notes: triadSetTab('C', 'maj', 5, 2), check: { triads: { root: 'C', quality: 'maj', set: 5 } } },
      { t: 'h', text: 'Minor triads' },
      { t: 'p', text: 'A minor triad has a flat 3rd. Everything else is the same: three notes, three inversions, four string groups. Compare A minor with C major. They share two notes, C and E, and differ in the third.' },
      { t: 'tab', title: 'A minor triads on strings 4-3-2', bpm: 60, ...TAB, notes: triadSetTab('A', 'min', 4, 2), check: { triads: { root: 'A', quality: 'min', set: 4 } } },
      { t: 'shape', view: 'triads', root: 'A', quality: 'min', set: 4, rootPick: true, qualityPick: true, caption: 'A minor triads. Switch between major and minor to see the 3rd move by one fret.' },
      { t: 'h', text: 'Triads in a progression' },
      { t: 'p', text: 'Because the shapes are small, you can follow a chord progression with them and move only a little between chords. Here is the progression Am, F, C, G played as triads on strings 4-3-2, each shape chosen close to the one before.' },
      { t: 'tab', title: 'Am, F, C, G as triads on strings 4-3-2', bpm: 66, ...TAB, notes: triadProgressionTab(TRIAD_PROG_A, 4, 4), check: { triadProg: 'A', set: 4 } },
      { t: 'h', text: 'The chords of a key' },
      { t: 'p', text: 'Every note of a major scale can be the root of a triad built only from notes of that scale. In C major the seven triads are:' },
      { t: 'table', head: ['Step', 'Chord', 'Notes'], rows: diatonicRows('C') },
      { t: 'tip', text: 'Learn one string group well before adding the next. Once you know the shapes on strings 3-2-1, the same idea carries over to the others.' },
      { t: 'check', id: 'c4-3', title: 'Triad check', items: [
        'I can name the three inversions of a triad.',
        'I played the C major triads on strings 3-2-1.',
        'I played C major triads on at least one other string group.',
        'I played the A minor triads and heard the flat 3rd.',
        'I played the Am, F, C, G progression as triads.'
      ] },
      { t: 'qa', items: [
        { q: 'In the 1st inversion of a triad, which note is lowest?', a: 'The 3rd.' },
        { q: 'How many groups of three neighbouring strings are there?', a: 'Four: 6-5-4, 5-4-3, 4-3-2 and 3-2-1.' }
      ] }
    ]
  },
  {
    id: 'm4-4', chapter: CH4, num: '4.4', title: 'Arpeggios from the Patterns',
    summary: 'Pick out only the chord tones inside a pattern, and play the chord as a melody.',
    minutes: 25,
    sections: [
      { t: 'p', text: 'An arpeggio is a chord played one note at a time. You already know where the notes of each pattern are. An arpeggio simply keeps the notes of the pattern that belong to one chord and leaves out the rest.' },
      { t: 'h', text: 'Chord tones inside a pattern' },
      { t: 'p', text: 'Take pattern 3 in C major. Its notes are C D E F G A B, spread over the six strings. Keep only C, E and G, the notes of the C major chord, and you have the C major arpeggio in that position. The hollow dots on the board are the pattern notes that are left out.' },
      { t: 'shape', view: 'arp', pattern: 3, keyName: 'C', root: 'C', quality: 'maj', rootPick: true, qualityPick: true, caption: 'Pick a chord and a pattern. The coloured dots are the chord tones; white with a blue ring is the root.' },
      { t: 'tab', title: 'C major arpeggio in pattern 3, up and back', bpm: 66, ...TAB, repeatControl: true, notes: arpTab(3, 'C', 'C', 'maj'), check: { arp: { pattern: 3, key: 'C', root: 'C', quality: 'maj' } } },
      { t: 'h', text: 'Minor arpeggios' },
      { t: 'p', text: 'A minor arpeggio keeps the root, the flat 3rd and the 5th. In the same pattern, A minor is A C E. Play it and notice how the flat 3rd gives it the darker sound.' },
      { t: 'tab', title: 'A minor arpeggio in pattern 3, up and back', bpm: 66, ...TAB, repeatControl: true, notes: arpTab(3, 'C', 'A', 'min'), check: { arp: { pattern: 3, key: 'C', root: 'A', quality: 'min' } } },
      { t: 'h', text: 'Following the chords' },
      { t: 'p', text: 'When the chords change, the arpeggio changes with them. This exercise plays the arpeggio of each chord of the progression Am, Dm, Em, Am, one chord per phrase, all inside pattern 3.' },
      { t: 'tab', title: 'Arpeggios for Am, Dm, Em, Am in pattern 3', bpm: 66, ...TAB, notes: arpChainTab(3, 'C', ARP_CHAIN_A), check: { arpChain: true } },
      { t: 'prog', prog: 'Am2', bpm: 72, loops: 2 },
      { t: 'ol', items: [
        'Play the full pattern once, then play only its chord tones.',
        'Say the chord tone names as you play: root, 3rd, 5th.',
        'Play each arpeggio up and back, in eighth notes, with the metronome.',
        'Then play the arpeggios of a progression, changing on the first beat of each chord.',
        'Move the same chord to another pattern and find its arpeggio there.'
      ] },
      { t: 'tip', text: 'Arpeggios sound most like music when you let the notes ring into each other. Keep the fretting fingers down a little longer than you think you need.' },
      { t: 'check', id: 'c4-4', title: 'Arpeggio check', items: [
        'I can say which notes of pattern 3 belong to C major.',
        'I played the C major arpeggio up and back.',
        'I played the A minor arpeggio up and back.',
        'I played the arpeggios of Am, Dm, Em, Am in order.',
        'I found an arpeggio in a second pattern.'
      ] },
      { t: 'qa', items: [
        { q: 'Which three notes make the A minor arpeggio?', a: 'A, C and E.' },
        { q: 'What is an arpeggio?', a: 'A chord played one note at a time.' }
      ] }
    ]
  },
  {
    id: 'm4-5', chapter: CH4, num: '4.5', title: 'Targeting Chord Tones and Double Stops',
    summary: 'Land on a chord tone when the chord changes, and play two notes at once in thirds and sixths.',
    minutes: 30,
    sections: [
      { t: 'p', text: 'A solo sounds connected to the chords when its strong notes agree with the chord underneath. The notes that agree are the chord tones. This lesson practises landing on them, then adds double stops: two notes played together.' },
      { t: 'h', text: 'Chord tones on the strong beats' },
      { t: 'p', text: 'Over Am, Dm, Em, Am, the chord tones change with every bar. In the Am bar they are A, C and E. In the Dm bar they are D, F and A. In the Em bar they are E, G and B. The exercise plays the chord tones of each bar as quarter notes, so each bar starts on a note of its own chord.' },
      { t: 'tab', title: 'Chord tones for Am, Dm, Em, Am in pattern 3', bpm: 66, ...TAB, notes: targetTab(3, 'C', TARGET_CHORDS_A), check: { targets: true } },
      { t: 'prog', prog: 'Am2', bpm: 72, loops: 2 },
      { t: 'ol', items: [
        'Start the progression and count the bars.',
        'On beat 1 of each bar, play a chord tone of the chord in that bar.',
        'Fill the rest of the bar with notes of the A minor pentatonic, and aim for the next chord tone on the next beat 1.',
        'If you land on a note that clashes, move one scale step up or down to the nearest chord tone.'
      ] },
      { t: 'h', text: 'Double stops in thirds' },
      { t: 'p', text: 'A double stop is two notes played at the same time. The most common kind in the pentatonic is the third: two notes on neighbouring strings, three or four frets apart in pitch. In tab the two fret numbers are stacked in one column, and both are picked together.' },
      { t: 'tab', title: 'Double stops in thirds, A minor pentatonic, pattern 3', bpm: 66, ...TAB, notes: dsTab('third'), check: { ds: 'third' } },
      { t: 'h', text: 'Double stops in sixths' },
      { t: 'p', text: 'A sixth skips one string: the two notes are on strings 6 and 4, 5 and 3, 4 and 2, or 3 and 1. Sixths sound wider and brighter than thirds. Mute the string in between with a fretting finger so it does not ring.' },
      { t: 'tab', title: 'Double stops in sixths, A minor pentatonic, pattern 3', bpm: 66, ...TAB, notes: dsTab('sixth'), check: { ds: 'sixth' } },
      { t: 'tab', title: 'Sixths with single notes in between', bpm: 66, ...TAB, notes: dsPhraseTab(), check: { ds: 'phrase' } },
      { t: 'tip', text: 'Use one pick stroke across both strings, or pick and fingers together. Listen for both notes to start at the same moment and to be equally loud.' },
      { t: 'check', id: 'c4-5', title: 'Chord tone and double stop check', items: [
        'I can name the chord tones of Am, Dm and Em.',
        'I landed on a chord tone on beat 1 of each bar of the progression.',
        'I played the thirds double stops with both notes together.',
        'I played the sixths double stops and muted the string in between.',
        'I played the phrase that mixes sixths and single notes.'
      ] },
      { t: 'qa', items: [
        { q: 'Which notes are the chord tones of Dm?', a: 'D, F and A.' },
        { q: 'In a sixth double stop, how many strings are skipped between the two notes?', a: 'One.' }
      ] }
    ]
  },
  {
    id: 'm4-6', chapter: CH4, num: '4.6', title: 'Chapter 4 Review',
    summary: 'A checklist of Chapter 4, and a twelve-bar solo over the blues in A.',
    minutes: 20,
    sections: [
      { t: 'p', text: 'This lesson gathers Chapter 4 into one place and finishes with a solo over the twelve-bar blues in A. Use the checklists to find what still needs work, then play the solo along with the chord chart.' },
      { t: 'h', text: 'What you have learned' },
      { t: 'ul', items: [
        'The blues scale: the minor pentatonic plus the flat 5th.',
        'The twelve-bar blues form and the shuffle feel.',
        'Triads on four groups of three strings, in three inversions.',
        'Major and minor arpeggios taken from the patterns.',
        'Targeting chord tones, and double stops in thirds and sixths.'
      ] },
      { t: 'h', text: 'The solo' },
      { t: 'p', text: 'The solo is twelve bars long, one for each bar of the form, in A blues scale pattern 3 and in shuffle eighths. Each bar begins on a chord tone of its chord: A over A7, D over D7, E over E7. The blue note, E♭, appears as a passing note between D and E, and the phrases leave space at the end of most bars.' },
      { t: 'prog', prog: 'Blues', bpm: 80, loops: 2 },
      { t: 'tab', title: 'Twelve-bar blues solo in A, pattern 3', bpm: 76, ...TAB, notes: soloTab(), check: { solo: true } },
      { t: 'h', text: 'Make it your own' },
      { t: 'ol', items: [
        'Play the written solo with the chart until you can follow the changes without looking.',
        'Change one bar at a time: keep the first note, and make up the rest from the blues scale.',
        'Use a bend, a slide or vibrato from Chapter 3 on the long notes.',
        'Leave more space. Two good notes beat eight rushed ones.',
        'Record yourself and listen for the chord changes.'
      ] },
      { t: 'check', id: 'c4-6', title: 'Chapter 4 review', items: [
        'I can play the A blues scale in pattern 3.',
        'I can play the twelve-bar blues form and keep a shuffle feel.',
        'I can find major and minor triads on at least two string groups.',
        'I can play a major and a minor arpeggio from a pattern.',
        'I can land on chord tones and play double stops in thirds and sixths.',
        'I played the twelve-bar solo along with the chart.'
      ] },
      { t: 'qa', items: [
        { q: 'Which chord is played in bar 9 of a twelve-bar blues in A?', a: 'E7.' },
        { q: 'Which note does the blues scale add to the minor pentatonic?', a: 'The flat 5th.' },
        { q: 'What are the three notes of a C major triad?', a: 'C, E and G.' }
      ] },
      { t: 'tip', text: 'When all of these feel comfortable, you are ready for the next chapter. If one of them does not, spend more time on it first.' }
    ]
  }
];

// One note repeated in shuffle eighths, on the low A (pattern 3, string 6, fret 5).
export function shuffleOneNote() {
  const n = { string: 0, fret: 5 };
  const out = [];
  for (let b = 0; b < 4; b++) { out.push(note(n, 2 / 3)); out.push(note(n, 1 / 3)); }
  return out;
}

// ---------------------------- self-check used by scripts/test-method.mjs ----------------------------
export const COURSE4 = {
  check: function (ok, log) {
    const midiAt = function (s, f) { return T.OPEN_MIDI[s] + f; };
    const pcOf = function (n) { return midiAt(n.string, n.fret) % 12; };
    const sum = function (notes) { return notes.reduce(function (a, n) { return a + n.beats; }, 0); };
    const pcsOfScale = function (tonic, semis) { const t = T.keyPc(tonic); return semis.map(function (x) { return (t + x) % 12; }); };
    const BLUES = [0, 3, 5, 6, 7, 10], PENT = [0, 3, 5, 7, 10];
    let tabs = 0, notesChecked = 0, triadsChecked = 0, arps = 0, progs = 0;

    // 1. blues scale = minor pentatonic + flat 5th, in every key and pattern
    S.MINOR_KEYS.forEach(function (tonic) {
      [1, 2, 3, 4, 5].forEach(function (id) {
        const tag = 'blues ' + tonic + ' P' + id;
        const list = S.scaleNotes(id, tonic, 'blues');
        const pent = S.scaleNotes(id, tonic, 'minorPent');
        const w = S.windowOf(id, tonic, 'minorPent');
        const reach = T.patternDef(id).reach ? 1 : 0;
        list.forEach(function (n) {
          ok(pcsOfScale(tonic, BLUES).indexOf(pcOf(n)) >= 0, tag + ' note not in the blues scale');
          ok(n.fret >= Math.max(0, w.lo - 1) && n.fret <= w.hi + reach + 1, tag + ' fret ' + n.fret + ' too far from the window ' + w.lo + '-' + w.hi);
          ok(n.finger >= 0 && n.finger <= 4, tag + ' finger');
          ok(!!n.blue === (pcOf(n) === (T.keyPc(tonic) + 6) % 12), tag + ' blue flag');
          if (n.blue) ok(n.step === 'b5' && n.name.length >= 1, tag + ' blue note label');
        });
        // every pentatonic note is kept
        pent.forEach(function (p) { ok(list.some(function (n) { return n.string === p.string && n.fret === p.fret; }), tag + ' keeps pentatonic note'); });
        ok(list.length > pent.length, tag + ' adds at least one blue note');
        // all six steps appear
        BLUES.forEach(function (semi) { ok(list.some(function (n) { return n.semi === semi; }), tag + ' has step ' + semi); });
        // sorted by pitch, no duplicates
        for (let i = 1; i < list.length; i++) ok(list[i].midi > list[i - 1].midi || (list[i].midi === list[i - 1].midi && list[i].string > list[i - 1].string), tag + ' sorted');
        // one hand position per string: no string spans more than four frets
        for (let s = 0; s < 6; s++) {
          const fr = list.filter(function (n) { return n.string === s; }).map(function (n) { return n.fret; });
          if (fr.length > 1) ok(Math.max.apply(null, fr) - Math.min.apply(null, fr) <= 4, tag + ' string ' + s + ' spans too far');
        }
      });
    });
    const a3 = S.scaleNotes(3, 'A', 'blues');
    ok(a3.filter(function (n) { return n.blue; }).map(function (n) { return n.name; }).every(function (x) { return x === 'Eb'; }), 'blue note of A is Eb');
    ok(S.scaleNotes(3, 'A', 'blues').filter(function (n, i, arr) { return arr.findIndex(function (m) { return m.name === n.name; }) === i; }).map(function (n) { return n.name; }).sort().join(' ') === 'A C D E Eb G'.split(' ').sort().join(' '), 'A blues scale names');
    // the blue note spelling in a flat key and a sharp key
    ok(S.scaleNotes(3, 'E', 'blues').filter(function (n) { return n.blue; }).every(function (n) { return n.name === 'Bb'; }), 'blue note of E is Bb');
    ok(S.scaleNotes(3, 'C', 'blues').filter(function (n) { return n.blue; }).every(function (n) { return n.name === 'Gb'; }), 'blue note of C is Gb');

    // 2. chord spelling and tones
    ok(H.chordTones('A', 'dom7').join(' ') === 'A C# E G', 'A7 tones');
    ok(H.chordTones('D', 'dom7').join(' ') === 'D F# A C', 'D7 tones');
    ok(H.chordTones('E', 'dom7').join(' ') === 'E G# B D', 'E7 tones');
    ok(H.chordTones('Bb', 'maj').join(' ') === 'Bb D F' && H.chordTones('F#', 'min').join(' ') === 'F# A C#', 'Bb and F#m tones');
    ok(H.diatonicTriads('C').map(function (d) { return d.name; }).join(' ') === 'C Dm Em F G Am Bdim', 'diatonic triads in C');
    ok(H.diatonicTriads('A').map(function (d) { return d.name; }).join(' ') === 'A Bm C#m D E F#m G#dim', 'diatonic triads in A');

    // 3. triads: every shape on every string set, all roots, major and minor
    const ROOTS = ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'Bb', 'Eb'];
    ROOTS.forEach(function (root) {
      ['maj', 'min'].forEach(function (q) {
        [6, 5, 4, 3].forEach(function (setId) {
          const tag = root + q + ' set ' + setId;
          const shapes = H.triadsOnSet(root, q, setId);
          const pcs = H.chordPcs(root, q);
          ok(shapes.length >= 1, tag + ' has shapes');
          const inversions = {};
          shapes.forEach(function (t) {
            triadsChecked++;
            inversions[t.shape] = true;
            ok(t.notes.length === 3, tag + ' three notes');
            const seen = {};
            t.notes.forEach(function (n, i) {
              ok(n.string === t.strings[i], tag + ' one note per string of the set');
              const k = pcs.indexOf(n.midi % 12);
              ok(k >= 0, tag + ' note is a chord tone');
              ok(k === n.tone && H.chordTones(root, q)[k] === n.name, tag + ' tone index and name');
              seen[k] = true;
              ok(n.fret >= 0 && n.fret <= 12, tag + ' fret range');
            });
            ok(Object.keys(seen).length === 3, tag + ' uses all three chord tones');
            const fretted = t.notes.filter(function (n) { return n.fret > 0; }).map(function (n) { return n.fret; });
            if (fretted.length > 1) ok(Math.max.apply(null, fretted) - Math.min.apply(null, fretted) <= 3, tag + ' fits in four frets');
            if (t.notes.some(function (n) { return n.fret === 0; })) ok(t.hi <= 4, tag + ' open shape stays in the open position');
            ok(t.shape === ['root', '1st', '2nd'][t.notes[0].tone], tag + ' inversion named from the bass');
            const fg = H.triadFingers(t);
            fg.forEach(function (f, i) { ok(f >= 0 && f <= 4 && (t.notes[i].fret === 0 ? f === 0 : f >= 1), tag + ' finger'); });
          });
        });
      });
    });
    // known shapes: C major on strings 3-2-1 has three shapes, one in each inversion
    const cTop = H.triadsOnSet('C', 'maj', 3);
    ok(cTop.length === 3 && cTop.map(function (t) { return t.shape; }).sort().join(',') === '1st,2nd,root', 'C on strings 3-2-1: three shapes, three inversions');

    // 4. arpeggios: only chord tones, inside the pattern window, all three tones present
    [1, 2, 3, 4, 5].forEach(function (id) {
      [['C', 'C', 'maj'], ['C', 'A', 'min'], ['C', 'D', 'min'], ['C', 'E', 'min'], ['C', 'F', 'maj'], ['C', 'G', 'maj'], ['G', 'G', 'maj'], ['G', 'E', 'min']].forEach(function (c) {
        const list = H.arpNotes(id, c[0], c[1], c[2]);
        const pcs = H.chordPcs(c[1], c[2]);
        const w = T.patternWindow(id, c[0]);
        const reach = T.patternDef(id).reach ? 1 : 0;
        const tag = 'arp P' + id + ' ' + c[1] + c[2] + ' in ' + c[0];
        arps++;
        ok(list.length >= 3, tag + ' has notes');
        const seen = {};
        list.forEach(function (n) {
          ok(pcs.indexOf(n.midi % 12) >= 0, tag + ' note is a chord tone');
          ok(n.fret >= w.lo && n.fret <= w.hi + reach, tag + ' fret inside the window');
          seen[pcs.indexOf(n.midi % 12)] = true;
        });
        ok(Object.keys(seen).length === 3, tag + ' has root, 3rd and 5th');
        for (let i = 1; i < list.length; i++) ok(list[i].midi > list[i - 1].midi, tag + ' ascending');
      });
    });

    // 5. double stops
    ['third', 'sixth'].forEach(function (kind) {
      const pairs = dsPairs(kind);
      ok(pairs.length >= 3, kind + ' double stops found');
      pairs.forEach(function (d) {
        ok(d.hi.string - d.lo.string === (kind === 'sixth' ? 2 : 1), kind + ' string spacing');
        ok((kind === 'sixth' ? [8, 9] : [3, 4]).indexOf(d.semis) >= 0 && d.hi.midi - d.lo.midi === d.semis, kind + ' interval size ' + d.semis);
        [d.lo, d.hi].forEach(function (n) { ok(pcsOfScale('A', PENT).indexOf(pcOf(n)) >= 0, kind + ' notes are A minor pentatonic'); });
        ok(Math.abs(d.hi.fret - d.lo.fret) <= 4, kind + ' playable reach');
      });
    });

    // 6. twelve-bar form
    ok(BLUES_FORM.length === 12 && BLUES_FORM.join(' ') === 'A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7', 'twelve-bar blues form in A');

    // 7. the lessons
    const LS = CH4_LESSONS;
    ok(LS.length === 6 && LS[5].title === 'Chapter 4 Review', 'six lessons, the last is the review');
    const events = function (n) { return [{ string: n.string, fret: n.fret }].concat(n.with || []); };
    LS.forEach(function (l, li) {
      ok(l.id === 'm4-' + (li + 1) && l.num === '4.' + (li + 1), 'ids and numbers ' + l.id);
      ok(l.sections.some(function (s) { return s.t === 'check'; }), l.num + ' has a checklist');
      l.sections.forEach(function (s) {
        if (s.t === 'sboard') {
          ok(S.MODES[s.mode] && T.patternDef(s.pattern), l.num + ' sboard valid');
          ok(S.tonicNames(s.mode).indexOf(s.tonic) >= 0, l.num + ' sboard tonic');
        }
        if (s.t === 'shape') ok(['triads', 'arp'].indexOf(s.view) >= 0 && H.QUALITY[s.quality], l.num + ' shape board valid');
        if (s.t === 'prog') { progs++; ok(s.prog === 'Blues' || s.prog === 'Am2', l.num + ' progression is known'); }
        if (s.t !== 'tab') return;
        tabs++;
        const tag = l.num + ' ' + s.title;
        const c = s.check || {};
        ok(!!s.check, tag + ' has a check rule');
        // beats: eighth grid, or thirds when the tab is a shuffle
        const grid = c.shuffle || c.lick || c.solo ? 3 : 2;
        ok(Math.abs(sum(s.notes) * grid - Math.round(sum(s.notes) * grid)) < 1e-6, tag + ' beats on the grid');
        s.notes.forEach(function (n, i) {
          notesChecked++;
          events(n).forEach(function (e) { ok(e.string >= 0 && e.string <= 5 && e.fret >= 0 && e.fret <= 17, tag + ' tab note ' + i + ' valid'); });
          ok(n.beats > 0, tag + ' beats positive');
          if (n.with) {
            const ss = events(n).map(function (e) { return e.string; });
            ok(new Set(ss).size === ss.length, tag + ' stacked notes are on different strings');
          }
        });
        // bars add up: total is a whole number of bars

        if (c.scale) {
          const w = S.windowOf(c.pattern, c.tonic, 'blues');
          s.notes.forEach(function (n) {
            ok(pcsOfScale(c.tonic, BLUES).indexOf(pcOf(n)) >= 0, tag + ' note in the blues scale');
            ok(n.fret >= Math.max(0, w.lo - 1) && n.fret <= w.hi + 2, tag + ' fret near the window');
          });
          ok(s.notes.some(function (n) { return pcOf(n) === (T.keyPc(c.tonic) + 6) % 12; }), tag + ' uses the blue note');
        }
        if (c.shuffle) {
          // long-short pairs: every even note is 2/3, every odd note 1/3
          s.notes.forEach(function (n, i) { ok(Math.abs(n.beats - (i % 2 === 0 ? 2 / 3 : 1 / 3)) < 1e-9, tag + ' shuffle long-short at note ' + i); });
        }
        if (c.lick) {
          const lick = BLUES_LICK;
          lick.bars.forEach(function (bar, b) { ok(Math.abs(bar.reduce(function (a, p) { return a + p[1]; }, 0) - 4) < 1e-9, tag + ' bar ' + (b + 1) + ' sums to 4'); });
          const ns = lickNotes(lick, bluesList());
          ns.forEach(function (n) { ok(pcsOfScale('A', BLUES).indexOf(pcOf(n)) >= 0, tag + ' lick note in the blues scale'); });
          ok(ns.some(function (n) { return pcOf(n) === (T.keyPc('A') + 6) % 12; }), tag + ' lick uses the blue note');
          // shuffle: inside each bar the notes come in long-short pairs, or hold
          log(tag + ': ' + ns.map(function (n) { return n.name; }).join(' '));
        }
        if (c.triads || c.triadProg) {
          s.notes.forEach(function (n, i) {
            const all = events(n);
            ok(all.length === 3, tag + ' event ' + i + ' has three notes');
            const label = n.chord;
            const root = label.replace('m', '');
            const q = /m$/.test(label) ? 'min' : 'maj';
            const pcs = H.chordPcs(root, q);
            const seen = {};
            all.forEach(function (e) { const k = pcs.indexOf(midiAt(e.string, e.fret) % 12); ok(k >= 0, tag + ' event ' + i + ' note is a tone of ' + label); seen[k] = true; });
            ok(Object.keys(seen).length === 3, tag + ' event ' + i + ' sounds all three tones of ' + label);
            for (let k = 1; k < all.length; k++) ok(all[k].string === all[k - 1].string + 1, tag + ' event ' + i + ' uses neighbouring strings');
          });
          if (c.triadProg) {
            const want = (c.triadProg === 'A' ? TRIAD_PROG_A : TRIAD_PROG_C).map(function (x) { return H.chordName(x.root, x.quality); });
            ok(s.notes.map(function (n) { return n.chord; }).join(' ') === want.join(' '), tag + ' chords in order');
          }
        }
        if (c.arp) {
          const pcs = H.chordPcs(c.arp.root, c.arp.quality);
          const w = T.patternWindow(c.arp.pattern, c.arp.key);
          s.notes.forEach(function (n) {
            ok(pcs.indexOf(pcOf(n)) >= 0, tag + ' note is a chord tone');
            ok(n.fret >= w.lo && n.fret <= w.hi + 1, tag + ' fret inside the pattern');
          });
          ok(s.notes[0].fret === s.notes[s.notes.length - 1].fret && s.notes[0].string === s.notes[s.notes.length - 1].string, tag + ' ends where it started');
        }
        if (c.arpChain) {
          // one phrase per chord, each note a tone of that chord; phrases are told apart by where each chord's arpeggio starts
          let k = 0, t0 = 0;
          const starts = [];
          ARP_CHAIN_A.forEach(function (ch) { starts.push(t0); t0 += 0.5 * upAndBackLen(arpList(3, 'C', ch.root, ch.quality)); });
          let at = 0;
          s.notes.forEach(function (n) {
            while (k + 1 < starts.length && at >= starts[k + 1] - 1e-9) k++;
            const ch = ARP_CHAIN_A[k];
            ok(H.chordPcs(ch.root, ch.quality).indexOf(pcOf(n)) >= 0, tag + ' phrase ' + (k + 1) + ' note is a tone of ' + H.chordName(ch.root, ch.quality));
            at += n.beats;
          });
          ok(Math.abs(at - t0) < 1e-9, tag + ' length matches the four arpeggios');
        }
        if (c.targets) {
          TARGET_CHORDS_A.forEach(function (ch, b) {
            const bar = s.notes.slice(b * 4, b * 4 + 4);
            const pcs = H.chordPcs(ch.root, ch.quality);
            ok(pcs.indexOf(pcOf(bar[0])) >= 0, tag + ' bar ' + (b + 1) + ' starts on a chord tone of ' + H.chordName(ch.root, ch.quality));
            bar.forEach(function (n) { ok(pcs.indexOf(pcOf(n)) >= 0, tag + ' bar ' + (b + 1) + ' note is a chord tone'); });
            ok(bar[0].chord === H.chordName(ch.root, ch.quality), tag + ' bar ' + (b + 1) + ' is labelled');
          });
        }
        if (c.ds) {
          s.notes.forEach(function (n, i) {
            const all = events(n);
            all.forEach(function (e) { ok(pcsOfScale('A', PENT).indexOf(midiAt(e.string, e.fret) % 12) >= 0, tag + ' note ' + i + ' in A minor pentatonic'); });
            if (all.length === 2) {
              const d = Math.abs(all[1].string - all[0].string);
              const iv = Math.abs(midiAt(all[1].string, all[1].fret) - midiAt(all[0].string, all[0].fret));
              if (c.ds === 'third') ok(d === 1 && (iv === 3 || iv === 4), tag + ' third');
              else ok(d === 2 && (iv === 8 || iv === 9), tag + ' sixth');
            } else ok(c.ds === 'phrase', tag + ' single notes only in the phrase');
          });
        }
        if (c.solo) {
          const ns = soloNotes();
          ok(BLUES_SOLO.bars.length === 12, tag + ' twelve bars');
          BLUES_SOLO.bars.forEach(function (bar, b) {
            ok(Math.abs(bar.reduce(function (a, p) { return a + p[1]; }, 0) - 4) < 1e-9, tag + ' bar ' + (b + 1) + ' sums to 4');
            const first = ns.filter(function (n) { return n.bar === b; })[0];
            const ch = BLUES_CHORDS[BLUES_FORM[b]];
            ok(H.toneIndex(ch.root, ch.quality, midiAt(first.string, first.fret)) >= 0, tag + ' bar ' + (b + 1) + ' starts on ' + first.name + ', a tone of ' + BLUES_FORM[b]);
          });
          s.notes.forEach(function (n) { ok(pcsOfScale('A', BLUES).indexOf(pcOf(n)) >= 0, tag + ' note in the A blues scale'); });
          const w = S.windowOf(3, 'A', 'blues');
          s.notes.forEach(function (n) { ok(n.fret >= w.lo - 1 && n.fret <= w.hi + 1, tag + ' fret near pattern 3'); });
          ok(s.notes.some(function (n) { return pcOf(n) === (T.keyPc('A') + 6) % 12; }), tag + ' uses the blue note');
          log(tag + ': ' + ns.map(function (n) { return n.name; }).join(' '));
        }
      });
    });
    log('chapter 4: lessons ' + LS.length + ', sections ' + LS.reduce(function (a, l) { return a + l.sections.length; }, 0) + ', tabs ' + tabs + ', tab notes ' + notesChecked + ', triad shapes checked ' + triadsChecked + ', arpeggios ' + arps + ', progressions ' + progs);
  }
};
