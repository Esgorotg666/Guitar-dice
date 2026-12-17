// Method course, chapters 1 to 4 (chapters 3 and 4 live in course3.js and course4.js). All wording, licks and diagrams are original.
// Strings use the app's index (0 = low E ... 5 = high e); prose uses player numbers (6 = low E, 1 = high e).
import * as T from './theory.js';
import { CH3_LESSONS } from './course3.js';
import { CH4_LESSONS } from './course4.js';

// ---------- chords (positions are low E -> high e, 'X' = not played) ----------
export const CHORDS = {
  E:    { name: 'E',    positions: [0, 2, 2, 1, 0, 0],       tones: ['E', 'G#', 'B'] },
  BonDs:{ name: 'B/D#', positions: ['X', 6, 4, 4, 4, 'X'],  tones: ['B', 'D#', 'F#'] },
  A:    { name: 'A',    positions: ['X', 0, 2, 2, 2, 0],     tones: ['A', 'C#', 'E'] },
  B:    { name: 'B',    positions: ['X', 2, 4, 4, 4, 2],     tones: ['B', 'D#', 'F#'] },
  Bb:   { name: 'B♭',  positions: ['X', 1, 3, 3, 3, 1],     tones: ['A#', 'D', 'F'], show: ['B♭', 'D', 'F'] },
  Eb:   { name: 'E♭',  positions: ['X', 'X', 1, 3, 4, 3],   tones: ['D#', 'G', 'A#'], show: ['E♭', 'G', 'B♭'] },
  F:    { name: 'F',    positions: [1, 3, 3, 2, 1, 1],       tones: ['F', 'A', 'C'] },
  Fsus4:{ name: 'Fsus4',positions: [1, 3, 3, 3, 1, 1],       tones: ['F', 'A#', 'C'], show: ['F', 'B♭', 'C'] },
  // Chapter 3: the minor and pentatonic progressions
  Am:   { name: 'Am',   positions: ['X', 0, 2, 2, 1, 0],     tones: ['A', 'C', 'E'] },
  Dm:   { name: 'Dm',   positions: ['X', 'X', 0, 2, 3, 1],   tones: ['D', 'F', 'A'] },
  Em:   { name: 'Em',   positions: [0, 2, 2, 0, 0, 0],       tones: ['E', 'G', 'B'] },
  C:    { name: 'C',    positions: ['X', 3, 2, 0, 1, 0],     tones: ['C', 'E', 'G'] },
  G:    { name: 'G',    positions: [3, 2, 0, 0, 0, 3],       tones: ['G', 'B', 'D'] },
  // Chapter 4: the dominant seventh chords of the 12-bar blues in A
  A7:   { name: 'A7',   positions: ['X', 0, 2, 0, 2, 0],     tones: ['A', 'C#', 'E', 'G'] },
  D7:   { name: 'D7',   positions: ['X', 'X', 0, 2, 1, 2],   tones: ['D', 'F#', 'A', 'C'] },
  E7:   { name: 'E7',   positions: [0, 2, 0, 1, 0, 0],       tones: ['E', 'G#', 'B', 'D'] }
};

// Display names per string (correctly spelled), for chord diagrams.
export function chordLabels(c) {
  const show = c.show || c.tones.map(function (t) { return t.replace('#', '♯'); });
  const map = {};
  c.tones.forEach(function (t, i) { map[t] = show[i]; });
  return c.positions.map(function (f, s) {
    if (f === 'X') return '';
    return map[T.sharpName(T.midiOf(s, f))] || '';
  });
}

// Chord events: bar (0-based), beat position inside the 4-beat bar (0-based, fractions allowed)
export const E_PROGRESSION = {
  key: 'E', bpb: 4, bars: 4, title: 'E major', show: ['E', 'BonDs', 'A', 'B'],
  chart: [['E'], ['B/D#'], ['A'], ['B']],
  events: [
    { chord: 'E', at: 0 }, { chord: 'BonDs', at: 4 }, { chord: 'A', at: 8 }, { chord: 'B', at: 12 }
  ]
};
// Pushed changes: each chord lands an eighth note early (on the "and" of beat 4 of the bar before).
export const BB_PROGRESSION = {
  key: 'Bb', bpb: 4, bars: 4, title: 'B♭ major', show: ['Bb', 'Eb', 'F', 'Fsus4'],
  chart: [['B♭'], ['E♭'], ['F'], ['F', 'Fsus4', 'F']],
  events: [
    { chord: 'Eb', at: 3.5 }, { chord: 'F', at: 7.5 },
    { chord: 'Fsus4', at: 14 }, { chord: 'F', at: 14.5 }, { chord: 'Bb', at: 15.5 }
  ],
  // Bb of bar 1 is the pushed chord from the end of the loop; first pass starts on it at beat 0.
  openingChord: 'Bb'
};

// Chapter 3 progressions: four bars of 4/4, one chord per bar.
function onePerBar(chords) {
  return chords.map(function (c, i) { return { chord: c, at: i * 4 }; });
}
export const AM_PROGRESSION = {
  key: 'Am', bpb: 4, bars: 4, title: 'A minor', show: ['Am', 'F', 'C', 'G'],
  chart: [['Am'], ['F'], ['C'], ['G']], events: onePerBar(['Am', 'F', 'C', 'G'])
};
export const AM2_PROGRESSION = {
  key: 'Am', bpb: 4, bars: 4, title: 'A minor', show: ['Am', 'Dm', 'Em'],
  chart: [['Am'], ['Dm'], ['Em'], ['Am']], events: onePerBar(['Am', 'Dm', 'Em', 'Am'])
};
export const C_PROGRESSION = {
  key: 'C', bpb: 4, bars: 4, title: 'C major', show: ['C', 'F', 'G'],
  chart: [['C'], ['F'], ['G'], ['C']], events: onePerBar(['C', 'F', 'G', 'C'])
};

// Chapter 4: the 12-bar blues in A. Each bar holds one chord; the shuffle plays it on the beat and on the
// last third of the beat (long-short), which is the swung eighth-note feel.
export const BLUES_FORM = ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'];
function shuffleEvents(chords) {
  const out = [];
  chords.forEach(function (c, bar) {
    for (let b = 0; b < 4; b++) {
      out.push({ chord: c, at: bar * 4 + b });
      out.push({ chord: c, at: bar * 4 + b + 2 / 3 });
    }
  });
  return out;
}
export const BLUES_PROGRESSION = {
  key: 'A', bpb: 4, bars: 12, title: '12-bar blues in A, shuffle', show: ['A7', 'D7', 'E7'], shuffle: true,
  chart: BLUES_FORM.map(function (c) { return [c]; }), events: shuffleEvents(BLUES_FORM)
};

// ---------- original licks, written as [index into the lower octave, beats] ----------
// Index 0..7 = degrees 1..7, then the octave. Bars add up to four beats.
export const E_LICK = {
  key: 'E', pattern: 2,
  bars: [
    [[0, .5], [2, .5], [4, .5], [2, .5], [1, .5], [2, .5], [0, 1]],
    [[6, .5], [4, .5], [6, .5], [7, .5], [6, 1], [4, 1]],
    [[7, .5], [5, .5], [3, .5], [5, .5], [3, 2]],
    [[4, .5], [6, .5], [5, .5], [4, .5], [6, 1], [7, 1]]
  ]
};
export const BB_LICK = {
  key: 'Bb', pattern: 4,
  bars: [
    [[0, .5], [1, .5], [2, .5], [4, .5], [2, .5], [1, .5], [0, 1]],
    [[3, .5], [5, .5], [7, .5], [5, .5], [3, 1], [4, 1]],
    [[4, .5], [6, .5], [4, .5], [1, .5], [4, 2]],
    [[4, 1], [6, 1], [7, 1], [6, 1]]
  ]
};
export function lickToTab(lick) {
  const oct = T.lowerOctave(lick.pattern, lick.key);
  const out = [];
  lick.bars.forEach(function (bar) {
    bar.forEach(function (p) { out.push({ string: oct[p[0]].string, fret: oct[p[0]].fret, beats: p[1], name: oct[p[0]].name }); });
  });
  return out;
}

// ---------- exercise builders ----------
export function chromaticTab() {
  const out = [];
  for (let s = 0; s < 6; s++) for (let f = 1; f <= 4; f++) out.push({ string: s, fret: f, beats: .5 });
  for (let s = 5; s >= 0; s--) [5, 4, 3, 2].forEach(function (f) { out.push({ string: s, fret: f, beats: .5 }); });
  return out;
}
// Finger-order variations. up/down are finger numbers 1-4 (finger n plays fret start+n-1).
export function orderTab(up, down) {
  const out = [];
  for (let s = 0; s < 6; s++) up.forEach(function (fg) { out.push({ string: s, fret: fg, beats: .5 }); });
  for (let s = 5; s >= 0; s--) down.forEach(function (fg) { out.push({ string: s, fret: fg + 1, beats: .5 }); });
  return out;
}
export function repeatedFrets(string, per, beats) {
  const out = [];
  for (let f = 1; f <= 4; f++) for (let i = 0; i < per; i++) out.push({ string: string, fret: f, beats: beats });
  return out;
}

export function runUpDown(id, key, topTwice) {
  const oct = T.lowerOctave(id, key);
  const notes = T.toTab(oct, .5);
  const back = T.toTab(oct.slice().reverse(), .5);
  return notes.concat(back);
}
export function fullTwoOctaveRoute(id, key) {
  return T.toTab(T.fullRoute(id, key), .5);
}
export function seqTab(id, key, kind) {
  const base = T.fromLowestTonic(id, key);
  const groups = kind === 'four' ? T.groupsOfFour(base) : T.diatonicThirds(base);
  return T.toTab(T.flatten(groups), .5);
}

// Rhythm cells: 8 slots per bar (eighth notes). x = attack, . = held, - = rest
export const RHYTHMS = [
  { name: 'Quarter, quarter, eighth, eighth, quarter', cells: 'x.x.xxx.' },
  { name: 'Eighth, eighth, quarter, quarter rest, eighth, eighth', cells: 'xxx.--xx' },
  { name: 'Half note, eighth, eighth, quarter', cells: 'x...xxx.' },
  { name: 'Eighth rest, three eighths, eighth rest, two eighths', cells: '-xxx-xx.' }
];

// =============================== COURSE CONTENT ===============================
const CH1 = 'Chapter 1 · Getting Started';
const CH2 = 'Chapter 2 · Major Scales and Sequencing';

const BASE_LESSONS = [
  {
    id: 'm1-1', chapter: CH1, num: '1.1', title: 'Warm Up and Hand Position',
    summary: 'A loose body, a relaxed pick hand and a fret hand that is set up to move.',
    minutes: 10,
    sections: [
      { t: 'p', text: 'Chapter 1 gets your hands set up, teaches you how to read the diagrams used in this course, and gives you your first scale shapes. By the end you will be able to play a one-octave major scale in any key, in two different shapes, and improvise over a simple chord progression.' },
      { t: 'ul', title: 'By the end of Chapter 1 you can', items: [
        'Set up both hands so they stay relaxed at speed.',
        'Practice with a metronome and alternate picking.',
        'Read tab and the fretboard diagrams used here.',
        'Name the five scale patterns and where they sit on the neck.',
        'Play a one-octave major scale in any key with patterns 4 and 2.',
        'Play notes of the scale over a major progression using quarter and eighth notes.'
      ] },
      { t: 'h', text: 'Exercise 1: Shake it out' },
      { t: 'ol', items: [
        'Lift both arms above your head and let your hands go loose.',
        'Shake your hands for 10 to 20 seconds.',
        'Let your arms drop to your sides.',
        'Repeat once or twice.'
      ] },
      { t: 'tip', text: 'Warm up before you play, every time. Cold, tight hands are the quickest route to strain.' },
      { t: 'h', text: 'Fret hand' },
      { t: 'ul', items: [
        'One finger per fret. The index finger takes the lowest fret of the group, then middle, ring and pinky take the next three frets.',
        'The position you are in is the fret under your index finger. Index on fret 1 is first position, index on fret 5 is fifth position, and so on.',
        'Start in first position on the low E string, frets 1 to 4.',
        'Put the pad of your thumb on the back of the neck, around behind your middle finger. Keep it relaxed. It is a rest, not a clamp.',
        'Let the wrist sit at a natural angle, neither bent hard forward nor collapsed.',
        'Arch your fingers so the tips come down on the string. Fingertips, not flat pads.',
        'Keep fingers that are not playing hovering close to the strings, roughly 1/8 to 1/2 inch above them, ready for their turn.'
      ] },
      { t: 'h', text: 'Pick hand' },
      { t: 'ul', items: [
        'Pinch the pick between the thumb and the side of the index finger.',
        'Let the other fingers and the palm curl loosely, like you are holding something light.',
        'Let your wrist float above the bridge. A light brush of the palm on the bridge is fine. Do not plant your arm there.',
        'If you feel tension in your forearm, shoulder or neck, stop and shake it out.'
      ] },
      { t: 'h', text: 'Pick angle and motion' },
      { t: 'ul', items: [
        'Tilt the pick slightly so its tip points a little downward.',
        'The movement comes from the wrist and hand, not from swinging the whole arm.',
        'Stay close to the strings. Short strokes with a firm tone beat big sweeping ones.',
        'Keep wasted motion away from the guitar to a minimum, since extra distance only costs speed.'
      ] },
      { t: 'check', id: 'c1-1', title: 'Hand position check', items: [
        'I did the shake-out warm-up.',
        'My thumb rests behind the neck and my wrist feels natural.',
        'My fingers are arched and my idle fingers hover close to the strings.',
        'My pick is held lightly and tilted slightly downward.',
        'My pick wrist floats and nothing is tense.'
      ] }
    ]
  },
  {
    id: 'm1-2', chapter: CH1, num: '1.2', title: 'Reading Tab, Fretboard Diagrams and the Metronome',
    summary: 'The three kinds of notation you will see, and why the metronome is part of every exercise.',
    minutes: 12,
    sections: [
      { t: 'h', text: 'Three ways to read a note' },
      { t: 'ul', items: [
        'Standard notation shows pitch and rhythm on a five-line staff.',
        'Tab shows where to put your fingers: six lines for six strings with the lowest line as the high e string, and a number on a line is the fret to play. Tab on its own does not show rhythm, so this course adds rhythm marks under the tab.',
        'Fretboard diagrams lay the neck on its side. Each string is a horizontal line, frets are vertical, dots are the notes of the pattern, and the tonic (the note the scale is named after) is drawn differently from the rest.'
      ] },
      { t: 'tip', text: 'Strings are numbered from the thin one: string 1 is the high e and string 6 is the low E. In tab, the top line is the high e. In the diagrams here the low E is at the bottom so the picture matches how the guitar looks when you look down at it.' },
      { t: 'h', text: 'Try the tab reader' },
      { t: 'p', text: 'This short example is only for practicing the reading: the notes of an open E minor chord played one string at a time, then a few notes on the high strings. Press play and follow the highlight.' },
      { t: 'tab', title: 'Reading example', bpm: 80, bpb: 4, barsPerRow: 2, beatPx: 46, notes: [
        { string: 0, fret: 0, beats: 1 }, { string: 1, fret: 2, beats: 1 }, { string: 2, fret: 2, beats: 1 }, { string: 3, fret: 0, beats: 1 },
        { string: 4, fret: 0, beats: .5 }, { string: 5, fret: 0, beats: .5 }, { string: 5, fret: 3, beats: .5 }, { string: 5, fret: 0, beats: .5 }, { string: 4, fret: 3, beats: 2 }
      ] },
      { t: 'h', text: 'Reading a fretboard diagram' },
      { t: 'p', text: 'Below is the first thing you will learn to play. Dots are the scale notes, the larger white dot marks the tonic, the small markers beneath the board show the usual inlay frets (3, 5, 7, 9 and the double dot at 12), and the numbers on the dots are the fingers to use. Tap any dot to hear it.' },
      { t: 'board', pattern: 4, keyName: 'G', view: 'octave', label: 'finger', keyPick: false, modePick: false, labelPick: true, caption: 'G major, pattern 4, lower octave. You will build this properly in lesson 1.4.' },
      { t: 'h', text: 'Practice everything with a metronome' },
      { t: 'ul', items: [
        'Start by playing one note per click (quarter notes).',
        'Then two notes per click (eighth notes).',
        'Then four per click (sixteenth notes) and three per click (triplets).',
        'Only raise the tempo when the current speed feels easy and clean.'
      ] },
      { t: 'metro', bpm: 70 },
      { t: 'check', id: 'c1-2', title: 'Notation check', items: [
        'I can find string 1 and string 6 on a tab staff.',
        'I know that a number in tab is a fret, not a finger.',
        'I can find the tonic on a fretboard diagram.',
        'I set the metronome to quarter notes, then eighths, and felt the difference.'
      ] }
    ]
  },
  {
    id: 'm1-3', chapter: CH1, num: '1.3', title: 'Alternate Picking and Chromatic Exercises',
    summary: 'Down-up picking, the 1-2-3-4 finger exercise, and picking variations.',
    minutes: 15,
    sections: [
      { t: 'h', text: 'Alternate picking' },
      { t: 'ul', items: [
        'Alternate picking means strict down, up, down, up.',
        'Make the upstroke as strong and clear as the downstroke.',
        'Unless a lesson says otherwise, alternate picking is the default for everything in this course.',
        'In the tab below the marks under each note show the stroke: ▼ is a downstroke and ▲ is an upstroke.'
      ] },
      { t: 'h', text: 'Exercise 2: The 1-2-3-4 chromatic exercise' },
      { t: 'ol', items: [
        'Start in first position. Play frets 1, 2, 3, 4 on the low E string with fingers 1, 2, 3, 4.',
        'Do the same on the A string, then D, G, B and high e.',
        'Come back down. Slide your hand up one fret so you are in second position, then play frets 5, 4, 3, 2 with fingers 4, 3, 2, 1 on each string from the high e back to the low E.',
        'Next round, move up one fret and do it again, working your way up the neck.'
      ] },
      { t: 'tab', title: 'Exercise 2 (first round)', bpm: 70, bpb: 4, barsPerRow: 2, beatPx: 46, notes: chromaticTab() },
      { t: 'tip', text: 'Eighth notes in 4/4, two notes for each click. Listen for buzz or a weak upstroke before you speed up. A click that you can hear separately from the notes is a sign that you are in time.' },
      { t: 'h', text: 'Exercise 3: Picking-hand variations' },
      { t: 'p', text: 'Same fret exercise, but now you pick each fret several times before moving to the next. This isolates the pick hand and makes your upstrokes work harder.' },
      { t: 'tab', title: 'Four picks per fret (sixteenth notes)', bpm: 60, bpb: 4, barsPerRow: 1, beatPx: 96, notes: repeatedFrets(1, 4, .25) },
      { t: 'tab', title: 'Three picks per fret (triplets)', bpm: 60, bpb: 4, barsPerRow: 1, beatPx: 96, notes: repeatedFrets(2, 3, 1 / 3) },
      { t: 'ul', items: [
        'After you can do it on one string, play the same thing on every string, then keep going up the fretboard.',
        'Keep the metronome on. Subdivisions like these are where timing falls apart without it.'
      ] },
      { t: 'check', id: 'c1-3', title: 'Technique check', items: [
        'My upstrokes sound as strong as my downstrokes.',
        'I played Exercise 2 at a tempo where every note rang cleanly.',
        'I tried at least two of the picking-hand variations.',
        'I am using the metronome for all of it.'
      ] }
    ]
  },
  {
    id: 'm1-4', chapter: CH1, num: '1.4', title: 'The Five Patterns and the Moveable Major Scale',
    summary: 'How five shapes tie to five open chords, and how to move a shape to change key.',
    minutes: 20,
    sections: [
      { t: 'h', text: 'One neck, five shapes' },
      { t: 'p', text: 'The fretboard looks like a maze until you see that a major scale repeats in five connected shapes. They are numbered 1 to 5 and each is related to an open chord: pattern 1 to C, pattern 2 to A, pattern 3 to G, pattern 4 to E and pattern 5 to D. Placed end to end in one key, they cover the neck from the nut upward and then start again an octave higher. Stacked in the same position, they give five different keys.' },
      { t: 'layout', keyName: 'C' },
      { t: 'p', text: 'Because every shape is moveable, moving one up or down the neck changes the key. All you need is to put its tonic (the circled or white dot) on the note you want.' },
      { t: 'stacked', position: 2 },
      { t: 'h', text: 'Pattern 4, lower octave' },
      { t: 'p', text: 'Pattern 4 has its tonic on string 6 (low E) and again on string 4. The lower octave runs from the string 6 tonic to the string 4 tonic: eight notes. In G major your first finger sits at fret 2 (second position), and the G is at fret 3 on string 6, played with finger 2.' },
      { t: 'board', pattern: 4, keyName: 'G', view: 'octave', label: 'finger', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'Pick a different key and the whole shape slides. The fingering stays the same.' },
      { t: 'h', text: 'Pattern 2, lower octave' },
      { t: 'p', text: 'Pattern 2 has the same shape and fingering as the lower octave of pattern 4, but one string set higher: tonics on strings 5 and 3. In G major it sits in ninth position, with G at fret 10 on string 5.' },
      { t: 'board', pattern: 2, keyName: 'G', view: 'octave', label: 'finger', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'Same fingers as pattern 4, one string set higher.' },
      { t: 'h', text: 'How to practice a pattern' },
      { t: 'ol', items: [
        'Pick a key and find the tonic on the lowest string of the pattern.',
        'Place your hand so one finger covers each fret of the pattern.',
        'Start on the lowest tonic and play up to the highest note.',
        'Play the top note twice, then come back down.',
        'Alternate pick throughout, with the metronome, eighth notes at a slow tempo.',
        'Move to a new key and repeat.'
      ] },
      { t: 'tab', title: 'G major, pattern 4, up and back', bpm: 70, bpb: 4, barsPerRow: 2, beatPx: 46, notes: runUpDown(4, 'G') },
      { t: 'tab', title: 'G major, pattern 2, up and back', bpm: 70, bpb: 4, barsPerRow: 2, beatPx: 46, notes: runUpDown(2, 'G') },
      { t: 'check', id: 'c1-4', title: 'Pattern check', items: [
        'I can say which open chord goes with each of the five patterns.',
        'I can find the tonic on string 6 for pattern 4 in any key.',
        'I can find the tonic on string 5 for pattern 2 in any key.',
        'I played the lower octave of pattern 4 and of pattern 2 in at least three keys.'
      ] },
      { t: 'qa', items: [
        { q: 'You move pattern 4 so its tonic lands on fret 5 of the low E string. What key are you in?', a: 'A major. Fret 5 on the low E string is A.' },
        { q: 'Pattern 2 has its tonic on fret 3 of the A string. What key?', a: 'C major. Fret 3 on the A string is C. (Index finger at fret 2, second position, for this shape.)' }
      ] }
    ]
  },
  {
    id: 'm1-5', chapter: CH1, num: '1.5', title: 'Using the Major Scale: Your First Progression',
    summary: 'Chords built from the major scale, and improvising with E major over I-V/3-IV-V.',
    minutes: 20,
    sections: [
      { t: 'h', text: 'Harmony from the scale' },
      { t: 'p', text: 'Every major scale gives you chords. For now you only need three, all major: the I chord (built on scale degree 1), the IV chord (degree 4) and the V chord (degree 5). In the key of E that is E (I), A (IV) and B (V).' },
      { t: 'h', text: 'The progression' },
      { t: 'p', text: 'Four bars of 4/4, one chord per bar, repeated. The second chord is B with D♯ in the bass (written B/D♯), a common way of making the bass line walk smoothly up from E.' },
      { t: 'prog', prog: 'E', bpm: 80, loops: 2 },
      { t: 'p', text: 'Chord tones are the notes that make up each chord. Land on them on the strong beats and the line will sound anchored.' },
      { t: 'table', head: ['Chord', 'Chord tones', 'Note in the E major scale?'], rows: [
        ['E', 'E  G♯  B', 'Yes, all three'],
        ['B/D♯', 'B  D♯  F♯ (D♯ in the bass)', 'Yes, all three'],
        ['A', 'A  C♯  E', 'Yes, all three'],
        ['B', 'B  D♯  F♯', 'Yes, all three']
      ] },
      { t: 'h', text: 'E major in the two patterns' },
      { t: 'p', text: 'Use patterns 4 and 2 to find E major. Pattern 4 puts the tonic on the open low E string, which is awkward, so use its higher position. Pattern 2 has the tonic on fret 7 of the A string.' },
      { t: 'board', pattern: 2, keyName: 'E', view: 'octave', label: 'name', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'Pattern 2 in E, lower octave.' },
      { t: 'board', pattern: 4, keyName: 'E', view: 'octave', label: 'name', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'Pattern 4 in E, lower octave (starts at the 12th fret of string 6, the E one octave up from open).' },
      { t: 'h', text: 'Improvise' },
      { t: 'ul', items: [
        'Play the progression with the chord player, or have a friend play the chords, or loop it on a recording.',
        'Use the notes of the E major scale with pattern 2 and pattern 4. You cannot hit a wrong note, since every note belongs to the key.',
        'Try different rhythms: eighths, sixteenths, triplets, rests and quarter notes. Rests are as useful as notes.',
        'Build short melodic ideas of one or two bars instead of running up and down.',
        'Go slowly. Fast is not the goal.'
      ] },
      { t: 'h', text: 'Long-note listening' },
      { t: 'p', text: 'Pick one scale note and hold it for a whole bar while the chords change underneath. Notice how its character shifts over each chord. A note that sounds stable over E may sound tense over B. Do this with each note of the scale.' },
      { t: 'h', text: 'An original example lick' },
      { t: 'p', text: 'One bar per chord, in pattern 2, using chord tones on the strong beats. Learn it, then write your own.' },
      { t: 'tab', title: 'Example lick in E (pattern 2)', bpm: 76, bpb: 4, barsPerRow: 2, beatPx: 46, notes: lickToTab(E_LICK) },
      { t: 'h', text: 'Ways to get more creative' },
      { t: 'ul', items: [
        'Sing a short melody or a nursery rhyme, then find it on the guitar.',
        'Start your exercises from the middle or the end, not always the beginning.',
        'Listen for major-scale melodies in the music around you.',
        'Visualize: play the exercises in your head, or tap the fingerings on a table.',
        'Picture a performance you would love to play, and replay your best musical moments before you sleep.'
      ] },
      { t: 'check', id: 'c1-5', title: 'Improvising check', items: [
        'I can name the I, IV and V chords in E.',
        'I improvised over the progression with at least three different rhythms.',
        'I held long notes over the changes and listened to how each one sounded.',
        'I wrote or played a short idea of my own.'
      ] }
    ]
  },
  {
    id: 'm1-6', chapter: CH1, num: '1.6', title: 'Chapter 1 Review',
    summary: 'A checklist of everything you should be able to do before Chapter 2.',
    minutes: 10,
    sections: [
      { t: 'check', id: 'c1-6a', title: 'Hand positions', items: [
        'Fret hand: one finger per fret, thumb behind the neck, arched fingers, idle fingers close to the strings.',
        'Pick hand: pick pinched between thumb and index side, loose fingers, floating wrist, tilted pick.',
        'Nothing is tense, and I warm up first.'
      ] },
      { t: 'check', id: 'c1-6b', title: 'Basic exercises', items: [
        'Exercise 2, the 1-2-3-4 chromatic exercise, with alternate picking and a metronome.',
        'Exercise 3, the picking variations, in sixteenths and triplets.'
      ] },
      { t: 'check', id: 'c1-6c', title: 'Scales', items: [
        'One-octave major scale, up and down, with the lower octave of pattern 4 in any key.',
        'One-octave major scale, up and down, with the lower octave of pattern 2 in any key.'
      ] },
      { t: 'check', id: 'c1-6d', title: 'Playing over a progression', items: [
        'Improvise over the E | B/D♯ | A | B progression using whole notes.',
        'Same progression with half notes.',
        'Same progression with quarter notes.'
      ] },
      { t: 'tip', text: 'When all of these feel comfortable, move on to Chapter 2. If one of them does not, spend more time on it first.' }
    ]
  },

  // ===================================== CHAPTER 2 =====================================
  {
    id: 'm2-1', chapter: CH2, num: '2.1', title: 'Finger Order Variations',
    summary: 'Scramble the 1-2-3-4 order to build independence.',
    minutes: 12,
    sections: [
      { t: 'p', text: 'Chapter 2 fills in the upper octave of patterns 4 and 2, introduces diatonic sequences, and combines them over a progression. Start with a technique warm-up.' },
      { t: 'p', text: 'These are variations on the 1-2-3-4 exercise from Chapter 1. You play the same frets, but in a different finger order, which makes your fingers work independently.' },
      { t: 'h', text: 'Variation a: 1-3-2-4 up, 4-2-3-1 down' },
      { t: 'tab', title: 'Variation a', bpm: 66, bpb: 4, barsPerRow: 2, beatPx: 46, notes: orderTab([1, 3, 2, 4], [4, 2, 3, 1]) },
      { t: 'h', text: 'Variation b: 2-1-3-4 up, 4-3-1-2 down' },
      { t: 'tab', title: 'Variation b', bpm: 66, bpb: 4, barsPerRow: 2, beatPx: 46, notes: orderTab([2, 1, 3, 4], [4, 3, 1, 2]) },
      { t: 'ul', items: [
        'The down half starts one fret higher (second position), the same as in Chapter 1, so finger 4 is on fret 5.',
        'Alternate pick every note, eighths, with the metronome.',
        'Work your way up the neck one fret at a time.',
        'If a finger goes missing, drop the tempo until it comes back.'
      ] },
      { t: 'check', id: 'c2-1', title: 'Technique check', items: [
        'I played variation a on all six strings.',
        'I played variation b on all six strings.',
        'I moved both up the neck.'
      ] }
    ]
  },
  {
    id: 'm2-2', chapter: CH2, num: '2.2', title: 'Full Patterns 4 and 2',
    summary: 'Extend both shapes to two octaves and play them in any key.',
    minutes: 20,
    sections: [
      { t: 'h', text: 'Pattern 4 in full' },
      { t: 'p', text: 'The full pattern 4 covers all six strings. It has one note below the lowest tonic and reaches one note past the top tonic, so the scale runs from the tonic on string 6 up through two octaves of G (in this key) and a little further.' },
      { t: 'board', pattern: 4, keyName: 'G', view: 'full', label: 'finger', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'Pattern 4, full. Try "From tonic" to see the route you will practice.' },
      { t: 'h', text: 'Pattern 2 in full' },
      { t: 'p', text: 'Pattern 2 also includes notes below the lowest tonic. At the top it does not quite reach two full octaves above the tonic: it stops short of the second tonic on string 1. On string 2 one note needs a one-fret reach, marked with an asterisk on the fingering.' },
      { t: 'board', pattern: 2, keyName: 'G', view: 'full', label: 'finger', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'Pattern 2, full. The starred note takes a small shift with your fourth finger.' },
      { t: 'h', text: 'Practice route' },
      { t: 'ol', items: [
        'Start on the lowest tonic.',
        'Go up to the highest note of the pattern.',
        'Come down to the lowest note.',
        'Go back up and stop on the tonic.',
        'Practice in every key, not just the one on the screen.'
      ] },
      { t: 'tab', title: 'Pattern 4, G major, full route (eighths)', bpm: 66, bpb: 4, barsPerRow: 2, beatPx: 46, repeatControl: true, notes: fullTwoOctaveRoute(4, 'G') },
      { t: 'tab', title: 'Pattern 2, G major, full route (eighths)', bpm: 66, bpb: 4, barsPerRow: 2, beatPx: 46, repeatControl: true, notes: fullTwoOctaveRoute(2, 'G') },
      { t: 'h', text: 'Exercise 2: Variations in attacks' },
      { t: 'ul', items: [
        'First play it as shown, one attack per scale step.',
        'Then two attacks per step: pick each note twice (sixteenths).',
        'Then three attacks per step (triplets).',
        'The "Attacks per note" switch above the tab does this automatically for you to listen to.'
      ] },
      { t: 'check', id: 'c2-2', title: 'Two-octave check', items: [
        'I can play pattern 4 from the lowest note to the highest in G.',
        'I can play pattern 2 from the lowest note to the highest in G.',
        'I did the full route in at least three more keys.',
        'I did the two-attack and three-attack variations.'
      ] }
    ]
  },
  {
    id: 'm2-3', chapter: CH2, num: '2.3', title: 'Diatonic Sequences: Groups of Four',
    summary: 'Run the scale in overlapping groups of four, up and down.',
    minutes: 18,
    sections: [
      { t: 'p', text: 'Diatonic means "using only the notes of the scale". A diatonic sequence repeats a fixed shape along the scale, so every note is a note of the key.' },
      { t: 'h', text: 'Groups of four' },
      { t: 'ol', items: [
        'Going up, number the scale steps and play 1-2-3-4, then 2-3-4-5, then 3-4-5-6, and so on to the top of the pattern.',
        'Going down, reverse it: 8-7-6-5, 7-6-5-4, 6-5-4-3, and so on.',
        'In the full pattern the numbering keeps counting past 8: step 9 is the second note of the next octave, and so on. The diagram below numbers every step from the lowest tonic.'
      ] },
      { t: 'p', text: 'Why bother? It teaches the pattern thoroughly, trains your fingers, gives you melodic material and sharpens your ear.' },
      { t: 'seqview', pattern: 4, keyName: 'C', kind: 'four', caption: 'Pattern 4, key of C, in groups of four. C is on fret 8 of string 6, so your index finger sits at fret 7.' },
      { t: 'tab', title: 'Pattern 4, C major, groups of four', bpm: 60, bpb: 4, barsPerRow: 2, beatPx: 46, repeatControl: true, notes: seqTab(4, 'C', 'four') },
      { t: 'tab', title: 'Pattern 2, G major, groups of four', bpm: 60, bpb: 4, barsPerRow: 2, beatPx: 46, repeatControl: true, notes: seqTab(2, 'G', 'four') },
      { t: 'tip', text: 'You will alternate pick even when you cross strings. Stay strict, and keep your picking hand relaxed while your fingers work.' },
      { t: 'check', id: 'c2-3', title: 'Sequence check', items: [
        'I can say the 1-2-3-4, 2-3-4-5 pattern from memory.',
        'I played groups of four up and down in pattern 4.',
        'I played groups of four up and down in pattern 2.',
        'I tried another key.'
      ] }
    ]
  },
  {
    id: 'm2-4', chapter: CH2, num: '2.4', title: 'Diatonic Thirds',
    summary: 'Skip a step each time: 1-3, 2-4, 3-5 and back.',
    minutes: 15,
    sections: [
      { t: 'p', text: 'In a major scale, a third is two scale steps apart: 1 to 3, 2 to 4, 3 to 5, and so on. Some are major thirds (four semitones) and some are minor thirds (three semitones), depending on where they fall in the scale.' },
      { t: 'ul', items: [
        'Going up, play 1-3, 2-4, 3-5, 4-6 and so on to the top.',
        'Going down, play 8-6, 7-5, 6-4 and so on.',
        'Apply this to patterns 4 and 2 in different keys.',
        'Alternate pick all the way, even when the next note is on a different string.',
        'Your fingerings may shift slightly from the plain pattern.'
      ] },
      { t: 'seqview', pattern: 4, keyName: 'G', kind: 'thirds', caption: 'Pattern 4 in G, thirds. Each pair shows its interval.' },
      { t: 'tab', title: 'Pattern 4, G major, thirds', bpm: 60, bpb: 4, barsPerRow: 2, beatPx: 46, repeatControl: true, notes: seqTab(4, 'G', 'thirds') },
      { t: 'tab', title: 'Pattern 2, G major, thirds', bpm: 60, bpb: 4, barsPerRow: 2, beatPx: 46, repeatControl: true, notes: seqTab(2, 'G', 'thirds') },
      { t: 'check', id: 'c2-4', title: 'Thirds check', items: [
        'I can say which thirds are major and which are minor in a major scale.',
        'I played thirds up and down in pattern 4.',
        'I played thirds up and down in pattern 2.'
      ] }
    ]
  },
  {
    id: 'm2-5', chapter: CH2, num: '2.5', title: 'Rhythm: Notes, Rests and Combining Sequences',
    summary: 'Turn running notes into phrases by mixing in space and longer notes.',
    minutes: 15,
    sections: [
      { t: 'h', text: 'Sound and silence' },
      { t: 'p', text: 'Steady eighth notes build your hands, but music is a mix of sound and silence. Clap each rhythm, say it out loud, then apply it to notes of the scale.' },
      { t: 'rhythm' },
      { t: 'h', text: 'Combining sequences' },
      { t: 'ul', items: [
        'Take a piece of one sequence (say, a few groups of four) and use it as a melody.',
        'To move into the next sequence, land on a half note or a quarter note first. That gives you a breath and a place to change direction.',
        'Then resume in eighth notes.',
        'Keep the tempo slow while you learn to shift between ideas.'
      ] },
      { t: 'check', id: 'c2-5', title: 'Rhythm check', items: [
        'I clapped and said all four rhythms.',
        'I played one scale note on each attack of at least two rhythms.',
        'I mixed a group-of-four fragment and a thirds fragment into one phrase.'
      ] }
    ]
  },
  {
    id: 'm2-6', chapter: CH2, num: '2.6', title: 'Progression in B♭ and Chapter 2 Review',
    summary: 'Play sequences and two-octave patterns over a progression with pushed chord changes.',
    minutes: 20,
    sections: [
      { t: 'h', text: 'I-IV-V in B♭' },
      { t: 'p', text: 'B♭ major is built from B♭ C D E♭ F G A. The I chord is B♭, IV is E♭ and V is F. Four bars of 4/4, repeating. The chord changes are pushed: each new chord lands an eighth note early, on the "and" of beat 4 of the bar before. Bar 4 is F, then Fsus4 on beat 3, back to F on the "and" of beat 3.' },
      { t: 'prog', prog: 'Bb', bpm: 84, loops: 2 },
      { t: 'table', head: ['Chord', 'Chord tones', 'In B♭ major?'], rows: [
        ['B♭', 'B♭  D  F', 'Yes'],
        ['E♭', 'E♭  G  B♭', 'Yes'],
        ['F', 'F  A  C', 'Yes'],
        ['Fsus4', 'F  B♭  C', 'Yes. B♭ replaces the third (A) for a moment']
      ] },
      { t: 'board', pattern: 4, keyName: 'Bb', view: 'full', label: 'name', keyPick: true, modePick: true, labelPick: true, play: true, caption: 'B♭ major, pattern 4. The tonic is at fret 6 of string 6.' },
      { t: 'p', text: 'Use patterns 4 and 2 to play both octaves. Try the following: quarter-note melodies first, then eighths, a sequence fragment, a held note on a change, and a rest.' },
      { t: 'h', text: 'An original example lick' },
      { t: 'tab', title: 'Example lick in B♭ (pattern 4)', bpm: 80, bpb: 4, barsPerRow: 2, beatPx: 46, notes: lickToTab(BB_LICK) },
      { t: 'p', text: 'This lick starts on the I chord and aims for the chord tones on the strong beats. In bar 4 the B♭ on beat 3 is the suspended note, and it falls to A on beat 4 as the chord settles back to F.' },
      { t: 'h', text: 'Chapter 2 review' },
      { t: 'check', id: 'c2-6a', title: 'Technique and patterns', items: [
        'Finger order variations a and b.',
        'Full pattern 4 and full pattern 2, in all keys.',
        'Two-octave scale in eighths with two and three attacks per note.'
      ] },
      { t: 'check', id: 'c2-6b', title: 'Sequences', items: [
        'Diatonic groups of four in patterns 4 and 2.',
        'Diatonic thirds in patterns 4 and 2.',
        'Mix sequence fragments into a melody over a progression.'
      ] },
      { t: 'check', id: 'c2-6c', title: 'Improvising', items: [
        'Improvise over the B♭ progression with quarter and eighth rhythms.',
        'Use rests and a held note to separate ideas.'
      ] }
    ]
  }
];

// Chapters 1 and 2 are above; chapter 3 is written in course3.js.
export const LESSONS = BASE_LESSONS.concat(CH3_LESSONS, CH4_LESSONS);

// ---------------------------- self-check used by scripts/test-method.mjs ----------------------------
export const COURSE = {
  check: function (TH, ok) {
    // chord tones really are the chord tones
    Object.keys(CHORDS).forEach(function (k) {
      const c = CHORDS[k];
      const got = {};
      c.positions.forEach(function (f, s) { if (f !== 'X') got[TH.sharpName(TH.midiOf(s, f))] = true; });
      const want = {};
      c.tones.forEach(function (t) { want[t] = true; });
      const gk = Object.keys(got).sort().join(','), wk = Object.keys(want).sort().join(',');
      ok(gk === wk, 'chord ' + k + ' sounds ' + gk + ' expected ' + wk);
      console.log('chord', c.name, c.positions.join(' '), '->', c.positions.map(function (f, s) { return f === 'X' ? 'x' : TH.sharpName(TH.midiOf(s, f)); }).join(' '));
    });
    // licks: 4 bars of 4 beats; every note in key; strong-beat chord tones
    [[E_LICK, 'E'], [BB_LICK, 'Bb']].forEach(function (pair) {
      const lick = pair[0];
      lick.bars.forEach(function (bar, i) {
        const sum = bar.reduce(function (a, p) { return a + p[1]; }, 0);
        ok(sum === 4, 'lick ' + pair[1] + ' bar ' + (i + 1) + ' sums to ' + sum);
      });
      const names = lickToTab(lick).map(function (n) { return n.name; });
      console.log('lick', pair[1], names.join(' '));
      const scale = TH.spellMajor(pair[1]);
      names.forEach(function (n) { ok(scale.indexOf(n) >= 0, 'lick note not in key ' + n); });
    });
    // finger-order variations: first string up = frets in finger order at position 1, down = frets at position 2
    const va = orderTab([1, 3, 2, 4], [4, 2, 3, 1]);
    const vb = orderTab([2, 1, 3, 4], [4, 3, 1, 2]);
    console.log('variation a low E up', va.slice(0, 4).map(function (n) { return n.fret; }).join('-'), '| high e down', va.slice(24, 28).map(function (n) { return n.fret; }).join('-'));
    console.log('variation b low E up', vb.slice(0, 4).map(function (n) { return n.fret; }).join('-'), '| high e down', vb.slice(24, 28).map(function (n) { return n.fret; }).join('-'));
    ok(va.slice(24, 28).map(function (n) { return n.fret; }).join('') === '5342', 'variation a down frets');
    ok(vb.slice(24, 28).map(function (n) { return n.fret; }).join('') === '5423', 'variation b down frets');
    const ch = chromaticTab();
    ok(ch.slice(24, 28).map(function (n) { return n.fret; }).join('') === '5432' && ch[24].string === 5, 'chromatic descent starts high e at 5-4-3-2');
    // tab sanity
    ok(chromaticTab().length === 48, 'chromatic length');
    LESSONS.forEach(function (l) {
      l.sections.forEach(function (s) {
        if (s.t === 'tab') {
          const sum = s.notes.reduce(function (a, n) { return a + n.beats; }, 0);
          ok(Math.abs(sum * 2 - Math.round(sum * 2)) < 1e-6 || /triplet|Three/.test(s.title), l.num + ' ' + s.title + ' beats ' + sum + ' not on an eighth grid');
          s.notes.forEach(function (n) { ok(n.string >= 0 && n.string <= 5 && n.fret >= 0 && n.fret <= 17, 'bad tab note in ' + s.title); });
        }
      });
    });
    console.log('lessons', LESSONS.length, 'sections', LESSONS.reduce(function (a, l) { return a + l.sections.length; }, 0));
  }
};
