// Method course, chapter 3. All wording, licks and diagrams are original; every note is generated
// from lib/method/theory.js and lib/method/scales.js. Strings use the app's index (0 = low E ... 5 = high e);
// prose uses player numbers (6 = low E, 1 = high e).
import * as T from './theory.js';
import * as S from './scales.js';

const CH3 = 'Chapter 3 · Minor, Pentatonic and Expression';

// ---------- chord tones for the minor and pentatonic progressions (sharp-free, so plain names) ----------
export const CHORD_TONES = {
  Am: ['A', 'C', 'E'], Dm: ['D', 'F', 'A'], Em: ['E', 'G', 'B'],
  F: ['F', 'A', 'C'], C: ['C', 'E', 'G'], G: ['G', 'B', 'D']
};

// ---------- builders ----------
function eighths(list) { return list.map(function (n) { return { string: n.string, fret: n.fret, beats: 0.5 }; }); }
function upAndBack(list) { return list.concat(list.slice().reverse()); }

// Full route of a pattern (lowest tonic, to the top, to the bottom, back to the tonic).
export function routeTab(id, tonic, mode) { return eighths(S.fullRoute(id, tonic, mode)); }
export function octaveTab(id, tonic, mode) { return eighths(upAndBack(S.lowerOctave(id, tonic, mode))); }
// A pentatonic run from the lowest tonic to the top of the pattern and back.
export function pentRunTab(id, tonic, mode) { return eighths(upAndBack(S.fromLowestTonic(id, tonic, mode))); }

// One link: climb pattern a, change to pattern b along one string, keep climbing, then come back.
export function linkTab(a, b, key) {
  const r = S.linkRoute(a, b, key);
  return eighths(upAndBack(r.route));
}

// The whole neck in one climb. The change from one pattern to the next happens on a higher string each time
// (strings[i] is the string for the change from ids[i] to ids[i + 1]), so every pattern gets a turn.
export function ladder(key, ids, strings) {
  let out = [];
  let floor = -1;
  for (let i = 0; i < ids.length; i++) {
    const notes = T.patternNotes(ids[i], key);
    let ceiling = 1e9;
    if (i + 1 < ids.length) ceiling = S.linkRoute(ids[i], ids[i + 1], key, strings[i]).from.midi;
    const start = i === 0 ? notes.find(function (n) { return n.root; }).midi : floor + 1;
    out = out.concat(notes.filter(function (n) { return n.midi >= start && n.midi <= ceiling; }));
    floor = ceiling;
  }
  return out;
}
export const LADDER_STRINGS = [2, 3, 4, 5];
export function ladderTab(key, ids) { return eighths(upAndBack(ladder(key, ids, LADDER_STRINGS))); }

// ---------- licks ----------
// Natural minor lick: [index into the lower octave of the pattern, beats], one array per bar.
export const A_MINOR_LICK = {
  tonic: 'A', mode: 'minor', pattern: 2, chords: ['Am', 'F', 'C', 'G'],
  bars: [
    [[2, .5], [4, .5], [7, 1], [6, .5], [4, .5], [2, 1]],
    [[5, .5], [7, .5], [5, .5], [2, .5], [4, 1], [3, 1]],
    [[2, 1], [4, .5], [2, .5], [0, .5], [1, .5], [2, 1]],
    [[6, .5], [4, .5], [3, .5], [1, .5], [3, 1], [4, 1]]
  ]
};
// Pentatonic licks: indexes into the whole pattern (all) or into the notes from the lowest tonic up (fromTonic), low to high.
export const A_PENT_LICK = {
  tonic: 'A', mode: 'minorPent', pattern: 3, chords: ['Am', 'Dm', 'Em', 'Am'], all: true,
  bars: [
    [[5, .5], [6, .5], [5, .5], [3, .5], [4, 1], [1, 1]],
    [[2, .5], [4, .5], [5, 1], [2, 1], [3, 1]],
    [[3, .5], [4, .5], [3, .5], [1, .5], [4, 1], [3, 1]],
    [[5, .5], [3, .5], [1, .5], [0, .5], [0, 2]]
  ]
};
export const C_PENT_LICK = {
  tonic: 'C', mode: 'majorPent', pattern: 3, chords: ['C', 'F', 'G', 'C'], fromTonic: true,
  bars: [
    [[5, 1], [7, .5], [8, .5], [7, 1], [5, 1]],
    [[4, .5], [5, .5], [7, 1], [5, .5], [4, .5], [2, 1]],
    [[3, .5], [4, .5], [6, 1], [4, .5], [3, .5], [1, 1]],
    [[5, 1], [4, .5], [3, .5], [0, 2]]
  ]
};
export function lickNotes(lick) {
  const list = lick.all ? S.scaleNotes(lick.pattern, lick.tonic, lick.mode)
    : lick.fromTonic ? S.fromLowestTonic(lick.pattern, lick.tonic, lick.mode)
    : S.lowerOctave(lick.pattern, lick.tonic, lick.mode);
  const out = [];
  lick.bars.forEach(function (bar, b) {
    bar.forEach(function (p) {
      const n = list[p[0]];
      out.push({ string: n.string, fret: n.fret, beats: p[1], name: n.name, bar: b });
    });
  });
  return out;
}
export function lickTab(lick) {
  return lickNotes(lick).map(function (n) { return { string: n.string, fret: n.fret, beats: n.beats, name: n.name }; });
}

// ---------- technique study: A minor pentatonic around the fifth fret (pattern 3) ----------
const TECH_PATTERN = 3, TECH_TONIC = 'A', TECH_MODE = 'minorPent';
function techList() { return S.scaleNotes(TECH_PATTERN, TECH_TONIC, TECH_MODE); }
// Neighbouring pairs on one string: [lower, higher] for every string, low E first.
export function stringPairs() {
  const list = techList();
  const out = [];
  for (let s = 0; s < 6; s++) {
    const on = list.filter(function (n) { return n.string === s; });
    out.push([on[0], on[1]]);
  }
  return out;
}
function note(n, beats, tech, extra) { return Object.assign({ string: n.string, fret: n.fret, beats: beats }, tech ? { tech: tech } : {}, extra || {}); }

export function hammerTab() {
  const out = [];
  stringPairs().forEach(function (p) { for (let k = 0; k < 2; k++) { out.push(note(p[0], .5)); out.push(note(p[1], .5, ['H'])); } });
  return out;
}
export function pullTab() {
  const out = [];
  stringPairs().slice().reverse().forEach(function (p) { for (let k = 0; k < 2; k++) { out.push(note(p[1], .5)); out.push(note(p[0], .5, ['P'])); } });
  return out;
}
export function trillTab() {
  const p = stringPairs()[3];
  const out = [note(p[0], .5)];
  for (let k = 0; k < 3; k++) { out.push(note(p[1], .5, ['H'])); out.push(note(p[0], .5, ['P'])); }
  out.push(note(p[1], .5, ['H']));
  return out;
}
export function slideTab() {
  const out = [];
  stringPairs().slice(2, 6).forEach(function (p) {
    out.push(note(p[0], 1));
    out.push(note(p[1], 1, ['S'], { slideFrom: p[0].fret }));
    out.push(note(p[0], 1, ['S'], { slideFrom: p[1].fret }));
    out.push(note(p[1], 1, ['S'], { slideFrom: p[0].fret }));
  });
  return out;
}

// Bends in the same position. semis: 1 = half step, 2 = whole step. The target is the pitch of the fret
// `semis` higher on the same string; the exercise plays the target first, then the bend, then the target.
export const BENDS = [
  { string: 3, fret: 5, semis: 2 },
  { string: 4, fret: 6, semis: 2 },
  { string: 5, fret: 5, semis: 2 },
  { string: 4, fret: 5, semis: 1 },
  { string: 5, fret: 7, semis: 1 }
];
export function bendInfo(b) {
  const w = T.patternWindow(TECH_PATTERN, S.relativeMajor(TECH_TONIC, 'minor'));
  const spell = function (fret) { return T.noteName(S.relativeMajor(TECH_TONIC, 'minor'), T.midiOf(b.string, fret)); };
  return {
    string: b.string, fret: b.fret, semis: b.semis, targetFret: b.fret + b.semis,
    from: spell(b.fret), to: spell(b.fret + b.semis),
    size: b.semis === 2 ? 'whole step' : 'half step', window: w
  };
}
export function bendTab() {
  const out = [];
  BENDS.forEach(function (b) {
    out.push(note({ string: b.string, fret: b.fret + b.semis }, 1));
    out.push(note({ string: b.string, fret: b.fret }, 2, ['B'], { bendSemis: b.semis }));
    out.push(note({ string: b.string, fret: b.fret + b.semis }, 1));
  });
  return out;
}
export function bendRows() {
  return BENDS.map(function (b) {
    const i = bendInfo(b);
    return [String(T.stringNumber(i.string)), i.from + ' (fret ' + i.fret + ')', i.size, i.to + ' (fret ' + i.targetFret + ')'];
  });
}
export function vibratoTab() {
  const list = techList();
  const at = function (s, f) { return list.filter(function (n) { return n.string === s && n.fret === f; })[0]; };
  return [
    note(at(5, 5), 2, ['~']), note(at(5, 8), 2, ['VF']),
    note(at(4, 8), 2, ['VW']), note(at(3, 7), 2, ['~'])
  ];
}

// Combined phrase, written as steps over the pentatonic list: n = pick, h = hammer-on, p = pull-off,
// s = slide from the previous note, b = bend (the last value is the size in semitones), v = add vibrato.
export const TECH_LICK = {
  chords: ['Am', 'Dm', 'Em', 'Am'],
  bars: [
    [['n', 11, .5], ['p', 10, .5], ['n', 8, .5], ['h', 9, .5], ['n', 7, 1], ['n', 6, 1]],
    [['n', 5, .5], ['n', 6, .5], ['s', 7, 1], ['n', 6, .5], ['n', 5, .5], ['n', 4, 1]],
    [['n', 8, .5], ['h', 9, .5], ['bv', 10, 2, 2], ['n', 9, 1]],
    [['n', 11, .5], ['p', 10, .5], ['n', 8, 1], ['v', 5, 2]]
  ]
};
export function techLickTab() {
  const list = techList();
  const out = [];
  TECH_LICK.bars.forEach(function (bar) {
    bar.forEach(function (st) {
      const n = list[st[1]];
      const prev = out[out.length - 1];
      if (st[0] === 'n') out.push(note(n, st[2]));
      else if (st[0] === 'h') out.push(note(n, st[2], ['H']));
      else if (st[0] === 'p') out.push(note(n, st[2], ['P']));
      else if (st[0] === 's') out.push(note(n, st[2], ['S'], { slideFrom: prev.fret }));
      else if (st[0] === 'v') out.push(note(n, st[2], ['~']));
      else if (st[0] === 'bv') out.push(note(n, st[2], ['B', '~'], { bendSemis: st[3] }));
    });
  });
  return out;
}

// Chord-tone table for a progression: each chord tone and its step above the tonic.
function toneRows(tonic, chords) {
  const tpc = T.keyPc(tonic);
  return chords.map(function (c, i) {
    const tones = CHORD_TONES[c];
    const steps = tones.map(function (t) { return S.STEP_NAME[(T.keyPc(t) - tpc + 12) % 12]; });
    return [String(i + 1), c, tones.join('  '), steps.join('  ')];
  });
}

// Relative key pairs, from KEYS.
function relativeRows() {
  return T.KEYS.map(function (k) {
    const sc = T.spellMajor(k);
    return [k + ' major', S.relativeMinor(k) + ' minor', sc.join(' ')];
  });
}

// Pentatonic fret table for the five patterns in A minor.
function pentTableRows() {
  return [1, 2, 3, 4, 5].map(function (id) {
    const list = S.scaleNotes(id, 'A', 'minorPent');
    const w = S.windowOf(id, 'A', 'minorPent');
    const on = function (s) { return list.filter(function (n) { return n.string === s; }).map(function (n) { return n.fret; }).join(' '); };
    return ['Pattern ' + id, (w.lo === 0 ? 'open' : w.lo) + '–' + w.hi, on(0), on(5), String(list.length)];
  });
}

const TAB = { bpb: 4, barsPerRow: 2, beatPx: 46 };

// =============================== COURSE CONTENT ===============================
export const CH3_LESSONS = [
  {
    id: 'm3-1', chapter: CH3, num: '3.1', title: 'Full Patterns 1, 3 and 5',
    summary: 'Finish the set: the three shapes you have not played yet, with their fingerings.',
    minutes: 25,
    sections: [
      { t: 'p', text: 'Chapter 3 completes the five patterns, joins them into one path up the neck, then uses them for a minor scale, the pentatonic scales, and the techniques that make single notes sound like singing. Take the chapter one lesson at a time. Each one leans on the one before it.' },
      { t: 'ul', title: 'By the end of Chapter 3 you can', items: [
        'Play patterns 1, 3 and 5 in full, in any key.',
        'Link two neighbouring patterns, and climb the whole neck in one scale.',
        'Play the natural minor scale from the same patterns, and name the relative minor of any major key.',
        'Play the minor and major pentatonic scales, and choose between them.',
        'Use hammer-ons, pull-offs, slides, bends to a target pitch, and vibrato.',
        'Improvise over a minor progression with scale notes, chord tones and technique.'
      ] },
      { t: 'h', text: 'Three more shapes' },
      { t: 'p', text: 'In Chapters 1 and 2 you worked with patterns 4 and 2. Patterns 1, 3 and 5 are made of exactly the same seven notes of the same major scale. Only the part of the neck and the fingering change. Pattern 1 sits around the open C chord shape, pattern 3 around the G shape and pattern 5 around the D shape.' },
      { t: 'p', text: 'Patterns 1, 2 and 4 fit a window of four frets, with pattern 2 asking for one extra stretch on a single string. Patterns 3 and 5 are five frets wide, so on a string or two your index finger steps back one fret to reach the lowest note. The finger numbers on the diagrams show exactly where. In the key of C, pattern 1 uses the open strings.' },
      { t: 'h', text: 'Pattern 1' },
      { t: 'p', text: 'In C major, pattern 1 is the open position: the finger number is the fret number, and 0 is an open string. In other keys the same shape is played further up the neck with the index finger as the anchor.' },
      { t: 'sboard', pattern: 1, tonic: 'C', mode: 'major', view: 'full', label: 'finger', keyPick: true, labelPick: true, modePick: false, play: true, caption: 'Pattern 1 in C. Pick another key to slide it up the neck.' },
      { t: 'h', text: 'Pattern 3' },
      { t: 'p', text: 'Pattern 3 has its tonic on strings 6, 3 and 1. In B♭ it sits around the second to sixth frets, with the tonic at fret 6 on the low E string.' },
      { t: 'sboard', pattern: 3, tonic: 'Bb', mode: 'major', view: 'full', label: 'finger', keyPick: true, labelPick: true, modePick: false, play: true, caption: 'Pattern 3 in B♭. Watch the fingers on string 3, where the index steps back a fret.' },
      { t: 'h', text: 'Pattern 5' },
      { t: 'p', text: 'Pattern 5 has its tonic on strings 4 and 2. In E it covers frets 1 to 5, so it is a low, first-position shape, even though the tonics are not on the open strings.' },
      { t: 'sboard', pattern: 5, tonic: 'E', mode: 'major', view: 'full', label: 'finger', keyPick: true, labelPick: true, modePick: false, play: true, caption: 'Pattern 5 in E.' },
      { t: 'h', text: 'Practice route' },
      { t: 'ol', items: [
        'Pick a key and find the tonics of the pattern on the diagram.',
        'Place the index finger on the lowest fret of the string you are on, and use one finger for each fret from there.',
        'Start on the lowest tonic, go up to the top note, come all the way down, then go back up to the tonic.',
        'Alternate pick every note, in eighths, with the metronome.',
        'Then play the route with two attacks per note, then three.'
      ] },
      { t: 'tab', title: 'Pattern 1, C major, full route (eighths)', bpm: 66, ...TAB, repeatControl: true, notes: routeTab(1, 'C', 'major'), check: { pattern: 1, tonic: 'C', mode: 'major' } },
      { t: 'tab', title: 'Pattern 3, B♭ major, full route (eighths)', bpm: 66, ...TAB, repeatControl: true, notes: routeTab(3, 'Bb', 'major'), check: { pattern: 3, tonic: 'Bb', mode: 'major' } },
      { t: 'tab', title: 'Pattern 5, E major, full route (eighths)', bpm: 66, ...TAB, repeatControl: true, notes: routeTab(5, 'E', 'major'), check: { pattern: 5, tonic: 'E', mode: 'major' } },
      { t: 'tip', text: 'The three patterns do not have to be learned in order. If one feels awkward, play the one you like for a few days, then come back to the awkward one with fresh hands.' },
      { t: 'check', id: 'c3-1', title: 'Full pattern check', items: [
        'I can play pattern 1 from the lowest note to the highest in C.',
        'I can play pattern 3 from the lowest note to the highest in B♭.',
        'I can play pattern 5 from the lowest note to the highest in E.',
        'I know where the index finger steps back in patterns 3 and 5.',
        'I played each of the three in at least two more keys.'
      ] }
    ]
  },
  {
    id: 'm3-2', chapter: CH3, num: '3.2', title: 'Linking the Patterns Up the Neck',
    summary: 'Change patterns in the middle of a scale, and climb from the nut to the high frets.',
    minutes: 25,
    sections: [
      { t: 'p', text: 'A pattern is a box, and music does not stay inside one box. When a line runs past the top of the box you are in, you move into the neighbouring pattern without a break in the scale. This lesson shows exactly where that handover happens.' },
      { t: 'h', text: 'The five patterns, in order' },
      { t: 'layout', keyName: 'C' },
      { t: 'ul', items: [
        'In C the patterns climb 1, 2, 3, 4, 5, from the open strings to about the 13th fret.',
        'The whole set repeats every 12 frets, so after pattern 5 comes pattern 1 again an octave higher.',
        'In any other key the order is the same loop, only the starting pattern changes. In G, for instance, it runs 4, 5, 1, 2, 3.'
      ] },
      { t: 'h', text: 'Neighbours overlap' },
      { t: 'p', text: 'Look at two neighbouring patterns together. Several notes belong to both: they are the notes where the two boxes touch. Those shared notes are your handover points. The board below draws the lower pattern in one colour, the upper pattern in another, and puts a double ring on every note they share.' },
      { t: 'link', keyName: 'C', pair: 0 },
      { t: 'h', text: 'Change along one string' },
      { t: 'p', text: 'The simplest handover uses one string. Climb the lower pattern, and on string 4 (the D string) carry on up the same string into the next pattern. In every key the hand moves up exactly two frets there: the last note of the lower pattern and the first new note of the upper pattern are neighbouring scale steps, two frets apart. The rest of the climb is the upper pattern.' },
      { t: 'ol', items: [
        'Start on the lowest tonic of the lower pattern.',
        'Climb until you reach the top note of that pattern on string 4.',
        'Slide the whole hand up two frets while you play the next note on the same string.',
        'Keep climbing in the upper pattern to its top note.',
        'Come back down the same way. The change happens on string 4 again, going the other direction.'
      ] },
      { t: 'tab', title: 'Link 1 to 2 in C (up and back)', bpm: 62, ...TAB, notes: linkTab(1, 2, 'C'), check: { link: [1, 2], key: 'C' } },
      { t: 'tab', title: 'Link 2 to 3 in C (up and back)', bpm: 62, ...TAB, notes: linkTab(2, 3, 'C'), check: { link: [2, 3], key: 'C' } },
      { t: 'tab', title: 'Link 3 to 4 in C (up and back)', bpm: 62, ...TAB, notes: linkTab(3, 4, 'C'), check: { link: [3, 4], key: 'C' } },
      { t: 'tab', title: 'Link 4 to 5 in C (up and back)', bpm: 62, ...TAB, notes: linkTab(4, 5, 'C'), check: { link: [4, 5], key: 'C' } },
      { t: 'h', text: 'Climbing the whole neck' },
      { t: 'p', text: 'Now chain all four handovers. This route starts on the lowest C in pattern 1 and finishes on the high F at the 13th fret in pattern 5, then comes back down. To give every pattern a turn, the change happens one string higher each time: on string 4, then 3, then 2, then 1. Whichever string you change on, the hand still moves exactly two frets.' },
      { t: 'tab', title: 'Climbing the neck in C, patterns 1 to 5', bpm: 60, ...TAB, notes: ladderTab('C', [1, 2, 3, 4, 5]), check: { ladder: [1, 2, 3, 4, 5], key: 'C' } },
      { t: 'h', text: 'Take it to another key' },
      { t: 'p', text: 'The links are the same in every key, only the starting fret moves. Choose a key on the board above and read off which two patterns are neighbours at the low end of the neck. Then practise the link in that key.' },
      { t: 'ul', items: [
        'Keep the beat steady through the handover. A pause at the shift is the most common slip.',
        'Let the fingers move first, then land on the new note, so the note on the downbeat is the one you meant.',
        'Practise the shift very slowly on its own: two notes on string 4, up and down.',
        'Try the other handover strings (3, 2 and 1) in the climb above once string 4 feels easy.'
      ] },
      { t: 'check', id: 'c3-2', title: 'Linking check', items: [
        'I can say the order of the five patterns in C.',
        'I can point to the shared notes of two neighbouring patterns.',
        'I played all four links in C, up and back.',
        'I played the whole climb in C without stopping at the shifts.',
        'I played at least one link in a second key.'
      ] },
      { t: 'qa', items: [
        { q: 'In the key of G, which pattern comes right after pattern 5?', a: 'Pattern 1. In G the patterns run 4, 5, 1, 2, 3.' },
        { q: 'How far does the hand move when you change patterns along string 4?', a: 'Two frets.' }
      ] }
    ]
  },
  {
    id: 'm3-3', chapter: CH3, num: '3.3', title: 'The Relative Natural Minor',
    summary: 'The same five patterns, with the home note moved to the sixth step: a minor key.',
    minutes: 25,
    sections: [
      { t: 'h', text: 'Same notes, new home' },
      { t: 'p', text: 'Every major key has a relative minor. It uses the very same seven notes, but starts on the sixth step. C major has the notes C D E F G A B. Start on A instead and you have A natural minor: A B C D E F G. Nothing moves on the neck. The patterns you know stay where they are, and only the tonic changes.' },
      { t: 'table', head: ['Major key', 'Its relative minor', 'The shared notes'], rows: relativeRows() },
      { t: 'ul', items: [
        'The relative minor is always the sixth step of the major scale, three semitones below the major tonic.',
        'Natural minor, step by step: whole, half, whole, whole, half, whole, whole.',
        'Compared with major, natural minor has a lowered 3rd, 6th and 7th: 1, 2, ♭3, 4, 5, ♭6, ♭7.'
      ] },
      { t: 'h', text: 'Pattern 2 in A minor' },
      { t: 'p', text: 'Pattern 2 in C major runs from fret 2 to fret 5. The same notes with the tonic on A: the low A is at fret 5 of the low E string, played with the pinky. Use the mode buttons to flip between C major and A minor and watch the white tonic dots jump while all the green notes stay.' },
      { t: 'sboard', pattern: 2, tonic: 'A', mode: 'minor', view: 'octave', label: 'finger', keyPick: true, labelPick: true, modePick: ['major', 'minor'], play: true, caption: 'A natural minor, pattern 2, lower octave. Switch to "Natural minor" or "Major" to compare.' },
      { t: 'h', text: 'Pattern 4 and the others' },
      { t: 'p', text: 'Every one of the five patterns has a minor version. Pick a pattern and a key to see where the minor tonics are. The pattern number stays the same as for the major key with the same notes.' },
      { t: 'sboard', pattern: 4, tonic: 'A', mode: 'minor', view: 'full', label: 'finger', keyPick: true, labelPick: true, modePick: ['major', 'minor'], patternPick: [1, 2, 3, 4, 5], play: true, caption: 'Any pattern, any minor key. Scale steps (♭3, ♭6, ♭7) show what is different from major.' },
      { t: 'h', text: 'Practice routes' },
      { t: 'tab', title: 'A natural minor, pattern 2, lower octave up and back', bpm: 70, ...TAB, notes: octaveTab(2, 'A', 'minor'), check: { pattern: 2, tonic: 'A', mode: 'minor' } },
      { t: 'tab', title: 'A natural minor, pattern 4, lower octave up and back', bpm: 70, ...TAB, notes: octaveTab(4, 'A', 'minor'), check: { pattern: 4, tonic: 'A', mode: 'minor' } },
      { t: 'tab', title: 'E natural minor, pattern 5, full route (eighths)', bpm: 66, ...TAB, repeatControl: true, notes: routeTab(5, 'E', 'minor'), check: { pattern: 5, tonic: 'E', mode: 'minor' } },
      { t: 'ul', items: [
        'Say the minor key in your head as you play: "A minor, pattern 2". It keeps the tonic in front of you.',
        'Play the scale up, and stop on each of the three notes that differ from the major: the ♭3, ♭6 and ♭7. Notice the darker colour.',
        'Take a minor key you know a song in, and find its relative major to see which pattern you are in.'
      ] },
      { t: 'h', text: 'A minor progression' },
      { t: 'p', text: 'Four chords from A natural minor, one per bar: Am, F, C and G. Each chord is built only from the notes of the scale, so the scale fits over all of them. Listen for the dark home sound of Am and how the other three chords pull away and come back.' },
      { t: 'prog', prog: 'Am', bpm: 76, loops: 2 },
      { t: 'table', head: ['Bar', 'Chord', 'Chord tones', 'Steps in A minor'], rows: toneRows('A', ['Am', 'F', 'C', 'G']) },
      { t: 'h', text: 'Improvise in A minor' },
      { t: 'ul', items: [
        'Use pattern 2 and pattern 4 in A natural minor. Every note belongs to the key, so none of them is wrong.',
        'Begin simply: one long note per bar, landing on a chord tone of each chord from the table.',
        'Then move to half notes, quarter notes and eighths. Keep resting between ideas.',
        'Come home to A at the end of the fourth bar. It will feel like an arrival.'
      ] },
      { t: 'h', text: 'An original example lick' },
      { t: 'p', text: 'One bar per chord, in pattern 2. Each bar starts on a chord tone of its chord. Learn it, then write your own.' },
      { t: 'tab', title: 'Example lick in A minor (pattern 2)', bpm: 72, ...TAB, notes: lickTab(A_MINOR_LICK), check: { lick: 'A_MINOR_LICK' } },
      { t: 'check', id: 'c3-3', title: 'Minor check', items: [
        'I can name the relative minor of any major key.',
        'I can play the lower octave of A minor in patterns 2 and 4.',
        'I played another minor key with a pattern of my choice.',
        'I improvised over Am, F, C, G with every note from the scale.',
        'I landed on chord tones on the first beat of the bars.'
      ] },
      { t: 'qa', items: [
        { q: 'What is the relative minor of D major?', a: 'B minor. B is the sixth step of the D major scale.' },
        { q: 'A tune is in E minor. Which major key shares its notes?', a: 'G major. E is the sixth step of G major.' }
      ] }
    ]
  },
  {
    id: 'm3-4', chapter: CH3, num: '3.4', title: 'The Minor and Major Pentatonic Scales',
    summary: 'Five notes from the patterns you already know, and how to pick the right one.',
    minutes: 25,
    sections: [
      { t: 'h', text: 'Five notes out of seven' },
      { t: 'p', text: 'Pentatonic means five notes. Each pentatonic scale is a natural scale with two notes left out: the two that most often clash with the chords. That leaves a scale that is very hard to play badly, and one of the most useful on the instrument.' },
      { t: 'ul', items: [
        'Minor pentatonic: the natural minor without the 2nd and the ♭6. Steps: 1, ♭3, 4, 5, ♭7. In A: A C D E G.',
        'Major pentatonic: the major scale without the 4th and the 7th. Steps: 1, 2, 3, 5, 6. In C: C D E G A.',
        'Both are made from the patterns you already know, so there is nothing new to memorize on the neck.'
      ] },
      { t: 'h', text: 'Minor pentatonic on the neck' },
      { t: 'p', text: 'The diagram shows the pentatonic notes in green and the two notes it leaves out as small hollow circles. Every string has exactly two notes in the scale, in every pattern, and the gaps are two or three frets. A gap of three frets needs the ring finger or pinky, so plan the fingering ahead of time.' },
      { t: 'sboard', pattern: 3, tonic: 'A', mode: 'minorPent', view: 'full', label: 'finger', keyPick: true, labelPick: true, modePick: ['minorPent', 'minor'], patternPick: [1, 2, 3, 4, 5], ghost: true, play: true, caption: 'A minor pentatonic in pattern 3. Switch to "Natural minor" to see the two extra notes fill the gaps.' },
      { t: 'table', head: ['Pattern', 'Frets', 'Low E string', 'High e string', 'Notes'], rows: pentTableRows() },
      { t: 'p', text: 'The table shows the five A minor pentatonic shapes. Each has the same shape of two notes per string, shifted along the neck, and each has ten to twelve notes.' },
      { t: 'tab', title: 'A minor pentatonic, pattern 3, up and back', bpm: 70, ...TAB, notes: pentRunTab(3, 'A', 'minorPent'), check: { pattern: 3, tonic: 'A', mode: 'minorPent' } },
      { t: 'tab', title: 'A minor pentatonic, pattern 4, up and back', bpm: 70, ...TAB, notes: pentRunTab(4, 'A', 'minorPent'), check: { pattern: 4, tonic: 'A', mode: 'minorPent' } },
      { t: 'h', text: 'Major pentatonic: the same five notes' },
      { t: 'p', text: 'C major pentatonic is C D E G A, and A minor pentatonic is A C D E G. They are the same five notes, which is the same relationship as C major and A minor. The fingerings are identical. Only the note you treat as home changes. Play the scale from A, and it sounds minor. Play it from C over a C chord, and it sounds major.' },
      { t: 'sboard', pattern: 3, tonic: 'C', mode: 'majorPent', view: 'full', label: 'finger', keyPick: true, labelPick: true, modePick: ['majorPent', 'major'], patternPick: [1, 2, 3, 4, 5], ghost: true, play: true, caption: 'C major pentatonic in pattern 3: the same dots as A minor pentatonic, with a different tonic.' },
      { t: 'tab', title: 'C major pentatonic, pattern 3, up and back', bpm: 70, ...TAB, notes: pentRunTab(3, 'C', 'majorPent'), check: { pattern: 3, tonic: 'C', mode: 'majorPent' } },
      { t: 'h', text: 'Choosing which one' },
      { t: 'ul', items: [
        'If the music sounds like it is at rest on a minor chord, start from that chord with the minor pentatonic.',
        'If it rests on a major chord, start from that chord with the major pentatonic.',
        'When unsure, play the long-note exercise: hold the root of the pentatonic over the chords and listen for rest.',
        'It is the same set of five notes either way. The tonic you play and finish on is what decides the mood.'
      ] },
      { t: 'h', text: 'Minor pentatonic over Am, Dm, Em, Am' },
      { t: 'p', text: 'A minor pentatonic works over all three chords, because every chord shares notes with the scale. The lick starts every bar on a chord tone.' },
      { t: 'prog', prog: 'Am2', bpm: 76, loops: 2 },
      { t: 'tab', title: 'Example lick in A minor pentatonic (pattern 3)', bpm: 72, ...TAB, notes: lickTab(A_PENT_LICK), check: { lick: 'A_PENT_LICK' } },
      { t: 'h', text: 'Major pentatonic over C, F, G, C' },
      { t: 'prog', prog: 'C', bpm: 80, loops: 2 },
      { t: 'tab', title: 'Example lick in C major pentatonic (pattern 3)', bpm: 76, ...TAB, notes: lickTab(C_PENT_LICK), check: { lick: 'C_PENT_LICK' } },
      { t: 'check', id: 'c3-4', title: 'Pentatonic check', items: [
        'I can name the notes of A minor pentatonic and C major pentatonic.',
        'I can say which two notes the minor pentatonic leaves out, and which two the major leaves out.',
        'I played the minor pentatonic in two different patterns.',
        'I played the major pentatonic in one pattern and in a second key.',
        'I improvised over Am, Dm, Em, Am with the minor pentatonic.',
        'I improvised over C, F, G, C with the major pentatonic.'
      ] },
      { t: 'qa', items: [
        { q: 'Which major pentatonic uses the same notes as E minor pentatonic?', a: 'G major pentatonic. E minor is the relative minor of G major.' },
        { q: 'What does the minor pentatonic leave out of the natural minor?', a: 'The 2nd and the ♭6.' }
      ] }
    ]
  },
  {
    id: 'm3-5', chapter: CH3, num: '3.5', title: 'Hammer-ons, Pull-offs, Slides, Bends and Vibrato',
    summary: 'Five techniques that turn separate notes into a phrase, practised in one A minor position.',
    minutes: 30,
    sections: [
      { t: 'p', text: 'Until now every note was picked. Players also join notes together with the fret hand, and bend and shake them to give them a voice. This lesson covers five techniques. Everything uses the A minor pentatonic around the fifth fret (pattern 3), so the only new thing at a time is the technique. Play slowly and keep your hands loose. If anything hurts, stop.' },
      { t: 'ul', title: 'How to read them in the tab', items: [
        'h and a curved line: hammer-on. p and a curved line: pull-off.',
        'A diagonal line between two numbers: slide.',
        'A curved arrow with full or ½: a bend of a whole step or half step.',
        'A wavy line after a number: vibrato.',
        'A note joined to the one before it by h, p or a slide is not picked again, so it has no pick mark.'
      ] },
      { t: 'h', text: 'Hammer-ons' },
      { t: 'ol', items: [
        'Fret the lower note and pick it.',
        'Bring a higher finger down onto the higher note hard and fast, from above, with the fingertip. Do not pick again.',
        'Fret just behind the fret so the note speaks cleanly.'
      ] },
      { t: 'tab', title: 'Hammer-on ladder, one string at a time', bpm: 60, ...TAB, notes: hammerTab(), check: { tech: 'hammer' } },
      { t: 'h', text: 'Pull-offs' },
      { t: 'ol', items: [
        'Fret both notes before you start, so the lower one is ready.',
        'Pick the higher note.',
        'Lift the higher finger away with a small downward flick, so it plucks the string. The lower note then sounds.'
      ] },
      { t: 'tab', title: 'Pull-off ladder, one string at a time', bpm: 60, ...TAB, notes: pullTab(), check: { tech: 'pull' } },
      { t: 'h', text: 'Hammer-on and pull-off together' },
      { t: 'p', text: 'A trill alternates two notes with one pick: pick once, then hammer, pull, hammer, pull. It is the best way to even out your volume. Keep the notes the same loudness.' },
      { t: 'tab', title: 'Trill on string 3', bpm: 70, ...TAB, notes: trillTab(), check: { tech: 'trill' } },
      { t: 'h', text: 'Slides' },
      { t: 'ul', items: [
        'Pick the first note, then slide the same finger along the string to the next one. Keep a steady pressure so the note keeps ringing.',
        'Slide up and slide down. The finger should land on the target fret exactly.',
        'Start slowly, with a whole beat for every note, and listen for the target in your head before you slide.'
      ] },
      { t: 'tab', title: 'Slides on strings 4 to 1', bpm: 60, ...TAB, notes: slideTab(), check: { tech: 'slide' } },
      { t: 'h', text: 'Bends to a target' },
      { t: 'p', text: 'A bend pushes the string sideways so that the pitch rises. A whole-step bend rises two frets, and a half-step bend rises one. The note you aim for is the target. Always check the target first: play the note at the target fret, then bend the lower note until it matches. If it sounds too low or too high, adjust.' },
      { t: 'table', head: ['String', 'Start', 'Size of the bend', 'Target'], rows: bendRows() },
      { t: 'ul', items: [
        'Use your ring finger for the bend, with the middle and index fingers behind it on the same string for extra strength.',
        'Push the string up toward the ceiling, with your wrist, not just your finger. Keep your thumb over or beside the neck.',
        'Bend slowly the first few times, then at the speed of the music.',
        'Bends on the thinnest strings are easiest. Take the string 3 bend slowly.'
      ] },
      { t: 'tab', title: 'Hear the target, then bend to it', bpm: 54, ...TAB, notes: bendTab(), check: { tech: 'bend' } },
      { t: 'h', text: 'Vibrato' },
      { t: 'p', text: 'Vibrato is a small, steady wobble of the pitch on a held note. Do it by rocking the fretting hand, or by moving the bending finger a tiny amount up and down. Try three kinds: a medium one, a fast and narrow one, and a wide and slow one. Listen to the difference.' },
      { t: 'tab', title: 'Vibrato on four held notes', bpm: 60, ...TAB, notes: vibratoTab(), check: { tech: 'vibrato' } },
      { t: 'h', text: 'Putting it together' },
      { t: 'p', text: 'A phrase over Am, Dm, Em and Am with every technique in it. Bar one has a pull-off and a hammer-on, bar two a slide, bar three a hammer-on and a bend with vibrato up to B, the chord tone of Em, and bar four a pull-off and a held note with vibrato.' },
      { t: 'tab', title: 'Phrase with all five techniques (A minor pentatonic)', bpm: 66, ...TAB, notes: techLickTab(), check: { tech: 'lick' } },
      { t: 'check', id: 'c3-5', title: 'Technique check', items: [
        'I played the hammer-on and pull-off ladders on all six strings.',
        'I played the trill with an even volume.',
        'I slid up and down and landed on the target fret.',
        'I checked each bend against its target note before bending.',
        'I played vibrato in three different widths.',
        'I played the full phrase at the slow tempo.'
      ] }
    ]
  },
  {
    id: 'm3-6', chapter: CH3, num: '3.6', title: 'Chapter 3 Review',
    summary: 'A checklist of everything you should be able to do before Chapter 4.',
    minutes: 15,
    sections: [
      { t: 'check', id: 'c3-6a', title: 'Patterns', items: [
        'Full patterns 1, 3 and 5 in a key of my choice, lowest tonic to the top and back.',
        'All four links between neighbouring patterns, and the climb up the neck.',
        'I can name the order of the five patterns in C and in one other key.'
      ] },
      { t: 'check', id: 'c3-6b', title: 'Minor', items: [
        'The relative minor of any major key, said out loud.',
        'The natural minor scale in at least three patterns.',
        'Improvise over Am, F, C, G using only A natural minor.'
      ] },
      { t: 'check', id: 'c3-6c', title: 'Pentatonic', items: [
        'Minor pentatonic in at least two patterns.',
        'Major pentatonic in at least one pattern.',
        'Improvise over Am, Dm, Em, Am with the minor pentatonic, and over C, F, G, C with the major pentatonic.'
      ] },
      { t: 'check', id: 'c3-6d', title: 'Technique', items: [
        'Hammer-ons, pull-offs and a trill with even volume.',
        'Slides that land on the target fret.',
        'A whole-step bend and a half-step bend, each matched to its target.',
        'Vibrato on a held note.'
      ] },
      { t: 'h', text: 'Put it all together' },
      { t: 'p', text: 'Loop the minor progression and improvise for a few minutes. Use one pattern at a time, then link into the next. Try a pentatonic phrase, then one that adds the 2nd or ♭6 from the full minor scale. Finish at least one phrase with a bend or a vibrato.' },
      { t: 'prog', prog: 'Am', bpm: 76, loops: 4 },
      { t: 'qa', items: [
        { q: 'You are in C major pattern 3 and want to play A minor in the same place. What changes?', a: 'Only the tonic. The notes are the same, so you start and finish on A.' },
        { q: 'Which two natural-minor notes does the minor pentatonic leave out?', a: 'The 2nd and the ♭6.' },
        { q: 'A half-step bend starts on fret 5 of string 2. Which fret has the target pitch?', a: 'Fret 6, one fret higher on the same string.' }
      ] },
      { t: 'tip', text: 'When all of these feel comfortable, you are ready for Chapter 4. If one of them does not, spend more time on it first. Going slowly now saves time later.' }
    ]
  }
];

// ---------------------------- self-check used by scripts/test-method.mjs ----------------------------
export const COURSE3 = {
  check: function (ok, log) {
    const MIDI = T.OPEN_MIDI;
    const midiAt = function (s, f) { return MIDI[s] + f; };
    const pcs = function (tonic, mode) {
      const t = T.keyPc(tonic);
      return S.MODES[mode].semis.map(function (x) { return (t + x) % 12; });
    };
    const inScale = function (n, tonic, mode) { return pcs(tonic, mode).indexOf(midiAt(n.string, n.fret) % 12) >= 0; };
    const sum = function (notes) { return notes.reduce(function (a, n) { return a + n.beats; }, 0); };
    let tabs = 0, notesChecked = 0, bends = 0, maxReach = 0;

    // 1. minor keys and relatives
    ok(S.MINOR_KEYS.length === 12, 'twelve minor keys');
    T.KEYS.forEach(function (k, i) {
      const m = S.MINOR_KEYS[i];
      ok(T.keyPc(m) === (T.keyPc(k) + 9) % 12, 'relative minor of ' + k + ' is ' + m);
      ok(S.relativeMajor(m, 'minor') === T.KEY_BY_PC[T.keyPc(k)], 'relative major of ' + m);
    });
    ok(S.relativeMinor('C') === 'A' && S.relativeMinor('D') === 'B' && S.relativeMinor('G') === 'E', 'C-A, D-B, G-E');
    ok(S.relativeMinor('B') === 'G#' && S.relativeMinor('F#') === 'D#' && S.relativeMinor('Bb') === 'G', 'B-G#, F#-D#, Bb-G');

    // 2. every pattern, every key, every mode: notes belong to the scale, frets are inside the window, fingers fit the hand
    ['major', 'minor', 'majorPent', 'minorPent'].forEach(function (mode) {
      S.tonicNames(mode).forEach(function (tonic) {
        [1, 2, 3, 4, 5].forEach(function (id) {
          const list = S.scaleNotes(id, tonic, mode);
          const w = S.windowOf(id, tonic, mode);
          const def = T.patternDef(id);
          const reach = def.reach ? def.reach.extra : 0;
          const tag = id + ' ' + tonic + ' ' + mode;
          ok(list.length >= 10, tag + ' has notes (' + list.length + ')');
          list.forEach(function (n) {
            ok(inScale(n, tonic, mode), tag + ' note not in scale s' + n.string + 'f' + n.fret);
            ok(n.fret >= w.lo && n.fret <= w.hi + reach, tag + ' fret ' + n.fret + ' outside window ' + w.lo + '-' + w.hi);
            ok(n.root === ((midiAt(n.string, n.fret) % 12) === T.keyPc(tonic)), tag + ' root flag');
            ok(n.finger >= 0 && n.finger <= 4, tag + ' finger ' + n.finger);
            ok(n.fret === 0 ? n.finger === 0 : n.finger >= 1, tag + ' finger for fret ' + n.fret);
          });
          ok(list.some(function (n) { return n.root; }), tag + ' has a tonic');
          // one hand position per string: no string spans more than four frets, the window no more than five
          for (let s = 0; s < 6; s++) {
            const fr = list.filter(function (n) { return n.string === s; }).map(function (n) { return n.fret; });
            if (fr.length) ok(Math.max.apply(null, fr) - Math.min.apply(null, fr) <= 3, tag + ' string ' + s + ' span');
          }
          ok(w.hi - w.lo <= 4, tag + ' window width');
          // pitch order is a gap-free run of scale steps: each note is the very next step of the scale
          const ring = S.MODES[mode].semis;
          for (let i = 1; i < list.length; i++) {
            const ia = ring.indexOf(list[i - 1].semi), ib = ring.indexOf(list[i].semi);
            ok(list[i].midi > list[i - 1].midi && (ib - ia + ring.length) % ring.length === 1, tag + ' scale step missing between ' + list[i - 1].name + ' and ' + list[i].name);
          }
          // octave: complete when it exists
          if (mode === 'minor' || mode === 'major') {
            const lo = S.lowerOctave(id, tonic, mode);
            if (lo.length === 8) ok(lo[0].root && lo[7].root, tag + ' octave runs tonic to tonic');
          }
        });
      });
    });
    // finger rule spot checks (the hand shapes taught in lesson 3.1)
    const p3 = S.scaleNotes(3, 'C', 'major');
    ok(p3.filter(function (n) { return n.string === 3; }).map(function (n) { return n.finger; }).join('') === '124', 'pattern 3 in C, string 3 fingers 1-2-4');
    const p1 = S.scaleNotes(1, 'C', 'major');
    ok(p1.filter(function (n) { return n.string === 1; }).map(function (n) { return n.finger; }).join('') === '023', 'pattern 1 in C open fingers on string 5');

    // 3. links: every adjacent pair in every key changes along string 4 with a two-fret shift
    let links = 0;
    T.KEYS.forEach(function (k) {
      const order = S.patternOrder(k);
      for (let i = 0; i < 4; i++) {
        const r = S.linkRoute(order[i], order[i + 1], k);
        ok(!!r, 'link ' + order[i] + '-' + order[i + 1] + ' in ' + k);
        if (!r) continue;
        links++;
        ok(r.string === 2 && r.shift === 2, 'link ' + order[i] + '-' + order[i + 1] + ' in ' + k + ' changes on string 4 by 2 frets (got string ' + r.string + ' shift ' + r.shift + ')');
        ok(T.isContiguous(r.route), 'link route contiguous ' + order[i] + '-' + order[i + 1] + ' ' + k);
        ok(S.sharedNotes(order[i], order[i + 1], k).length >= 3, 'neighbouring patterns share notes ' + k);
        const wa = T.patternWindow(order[i], k), wb = T.patternWindow(order[i + 1], k);
        r.route.forEach(function (n) {
          const inA = n.fret >= wa.lo && n.fret <= wa.hi + (T.patternDef(order[i]).reach ? 1 : 0);
          const inB = n.fret >= wb.lo && n.fret <= wb.hi + (T.patternDef(order[i + 1]).reach ? 1 : 0);
          ok(inA || inB, 'link note inside one of the windows ' + k);
        });
      }
    });
    // the ladder: contiguous scale run through all five patterns in C and a second key
    ['C', 'G'].forEach(function (k) {
      const order = S.patternOrder(k);
      const ids = k === 'C' ? [1, 2, 3, 4, 5] : order;
      const lad = ladder(k, ids, LADDER_STRINGS);
      ok(T.isContiguous(lad), 'ladder contiguous in ' + k);
      ok(lad.length >= 16, 'ladder long enough in ' + k);
      // every link of the climb works on its own string and each one moves the hand exactly two frets
      for (let i = 0; i < 4; i++) {
        const r = S.linkRoute(ids[i], ids[i + 1], k, LADDER_STRINGS[i]);
        ok(!!r && r.shift === 2 && r.string === LADDER_STRINGS[i], 'ladder link ' + ids[i] + '-' + ids[i + 1] + ' in ' + k + ' on string ' + (6 - LADDER_STRINGS[i]));
      }
      // each of the five patterns supplies at least one note
      ids.forEach(function (id) {
        const w = T.patternWindow(id, k), reach = T.patternDef(id).reach ? 1 : 0;
        ok(lad.some(function (n) { return n.fret >= w.lo && n.fret <= w.hi + reach; }), 'ladder uses pattern ' + id + ' in ' + k);
      });
      ok(lad[0].root, 'ladder starts on a tonic in ' + k);
      for (let i = 1; i < lad.length; i++) ok(lad[i].midi > lad[i - 1].midi, 'ladder rises in ' + k);
    });

    // 4. the lessons
    const LS = CH3_LESSONS;
    ok(LS.length === 6 && LS[5].title === 'Chapter 3 Review', 'six lessons, the last is the review');
    LS.forEach(function (l, li) {
      ok(l.id === 'm3-' + (li + 1) && l.num === '3.' + (li + 1), 'ids and numbers ' + l.id);
      ok(l.sections.some(function (s) { return s.t === 'check'; }), l.num + ' has a checklist');
      l.sections.forEach(function (s) {
        if (s.t === 'sboard') {
          ok(S.MODES[s.mode] && T.patternDef(s.pattern), l.num + ' sboard has a valid pattern and mode');
          ok(S.tonicNames(s.mode).indexOf(s.tonic) >= 0, l.num + ' sboard tonic ' + s.tonic + ' is a key name for ' + s.mode);
        }
        if (s.t === 'tab') {
          tabs++;
          const tag = l.num + ' ' + s.title;
          ok(Math.abs(sum(s.notes) * 2 - Math.round(sum(s.notes) * 2)) < 1e-6, tag + ' beats on an eighth grid');
          s.notes.forEach(function (n, i) {
            notesChecked++;
            ok(n.string >= 0 && n.string <= 5 && n.fret >= 0 && n.fret <= 17 && n.beats > 0, tag + ' tab note ' + i + ' valid');
            if (i > 0) {
              const p = s.notes[i - 1];
              const d = Math.abs(n.fret - p.fret);
              maxReach = Math.max(maxReach, d);
              ok(d <= 5, tag + ' jump of ' + d + ' frets at note ' + i);
            }
          });
          const c = s.check || {};
          if (c.pattern) {
            const w = S.windowOf(c.pattern, c.tonic, c.mode);
            const reach = T.patternDef(c.pattern).reach ? T.patternDef(c.pattern).reach.extra : 0;
            s.notes.forEach(function (n) {
              ok(inScale(n, c.tonic, c.mode), tag + ' s' + n.string + 'f' + n.fret + ' not in ' + c.tonic + ' ' + c.mode);
              ok(n.fret >= w.lo && n.fret <= w.hi + reach, tag + ' fret ' + n.fret + ' outside window ' + w.lo + '-' + w.hi);
            });
          }
          if (c.link) {
            const wa = T.patternWindow(c.link[0], c.key), wb = T.patternWindow(c.link[1], c.key);
            s.notes.forEach(function (n) {
              ok(inScale(n, c.key, 'major'), tag + ' note in key');
              ok(n.fret >= wa.lo && n.fret <= wb.hi + 1, tag + ' fret inside the two windows');
            });
          }
          if (c.ladder) {
            s.notes.forEach(function (n) { ok(inScale(n, c.key, 'major'), tag + ' note in key'); });
            const frets = s.notes.map(function (n) { return n.fret; });
            ok(Math.min.apply(null, frets) >= 0 && Math.max.apply(null, frets) <= 15, tag + ' fret range');
          }
          if (c.lick) {
            const lick = { A_MINOR_LICK: A_MINOR_LICK, A_PENT_LICK: A_PENT_LICK, C_PENT_LICK: C_PENT_LICK }[c.lick];
            lick.bars.forEach(function (bar, b) {
              const bsum = bar.reduce(function (a, p) { return a + p[1]; }, 0);
              ok(bsum === 4, tag + ' bar ' + (b + 1) + ' sums to ' + bsum);
            });
            const notes = lickNotes(lick);
            const w = S.windowOf(lick.pattern, lick.tonic, lick.mode);
            const reach = T.patternDef(lick.pattern).reach ? T.patternDef(lick.pattern).reach.extra : 0;
            notes.forEach(function (n) {
              ok(inScale(n, lick.tonic, lick.mode), tag + ' lick note ' + n.name + ' in the scale');
              ok(n.fret >= w.lo && n.fret <= w.hi + reach, tag + ' lick fret inside window');
            });
            // the first note of every bar is a tone of that bar's chord
            lick.bars.forEach(function (bar, b) {
              const first = notes.filter(function (n) { return n.bar === b; })[0];
              ok(CHORD_TONES[lick.chords[b]].indexOf(first.name) >= 0, tag + ' bar ' + (b + 1) + ' starts on ' + first.name + ', a tone of ' + lick.chords[b]);
            });
            log(tag + ': ' + notes.map(function (n) { return n.name; }).join(' '));
          }
          if (c.tech) {
            const base = S.relativeMajor(TECH_TONIC, 'minor');
            const w = T.patternWindow(TECH_PATTERN, base);
            s.notes.forEach(function (n, i) {
              ok(n.fret >= w.lo && n.fret <= w.hi, tag + ' fret ' + n.fret + ' inside the position ' + w.lo + '-' + w.hi);
              ok(inScale(n, TECH_TONIC, 'minor'), tag + ' note ' + i + ' in A natural minor');
              const t = n.tech || [];
              const prev = s.notes[i - 1];
              if (t.indexOf('H') >= 0 || t.indexOf('P') >= 0 || t.indexOf('S') >= 0) {
                ok(prev && prev.string === n.string, tag + ' note ' + i + ' joins a note on the same string');
                if (prev) {
                  ok(Math.abs(prev.fret - n.fret) <= 3, tag + ' note ' + i + ' reach of ' + Math.abs(prev.fret - n.fret) + ' frets');
                  if (t.indexOf('H') >= 0) ok(n.fret > prev.fret, tag + ' hammer-on goes up');
                  if (t.indexOf('P') >= 0) ok(n.fret < prev.fret, tag + ' pull-off goes down');
                  if (t.indexOf('S') >= 0) ok(n.slideFrom === prev.fret && n.fret !== prev.fret, tag + ' slide starts where the last note was');
                  ok(inScale(n, TECH_TONIC, TECH_MODE) && inScale(prev, TECH_TONIC, TECH_MODE), tag + ' legato notes are pentatonic');
                }
              }
              if (t.indexOf('B') >= 0) {
                bends++;
                ok(n.string >= 3, tag + ' bend on string ' + (6 - n.string) + ' is on the high strings');
                ok(n.bendSemis === 1 || n.bendSemis === 2, tag + ' bend size');
                const target = midiAt(n.string, n.fret) + n.bendSemis;
                ok(pcs(TECH_TONIC, 'minor').indexOf(target % 12) >= 0, tag + ' bend target pitch is in A natural minor');
                // the target is a fret on this string inside the position, and it is the note the lesson plays before the bend
                ok(n.fret + n.bendSemis <= w.hi, tag + ' bend target fret ' + (n.fret + n.bendSemis) + ' inside the position');
                if (c.tech === 'bend') {
                  const before = s.notes[i - 1], after = s.notes[i + 1];
                  ok(before.string === n.string && before.fret === n.fret + n.bendSemis, tag + ' target note played before the bend');
                  ok(after.string === n.string && after.fret === n.fret + n.bendSemis, tag + ' target note played after the bend');
                }
              }
            });
          }
        }
      });
    });
    // bend table agrees with the bends: independent arithmetic on MIDI
    const rows = bendRows();
    BENDS.forEach(function (b, i) {
      const from = midiAt(b.string, b.fret), to = midiAt(b.string, b.fret + b.semis);
      ok(to - from === b.semis, 'bend semitones');
      ok(rows[i][1].indexOf('fret ' + b.fret) >= 0 && rows[i][3].indexOf('fret ' + (b.fret + b.semis)) >= 0, 'bend table row ' + (i + 1));
      ok((b.semis === 2) === (rows[i][2] === 'whole step'), 'bend size label ' + (i + 1));
      ok(rows[i][0] === String(6 - b.string), 'bend string number ' + (i + 1));
      const info = bendInfo(b);
      ok(T.keyPc(info.from) === from % 12 && T.keyPc(info.to) === to % 12, 'bend note names ' + (i + 1));
    });
    log('bend table: ' + rows.map(function (r) { return 'string ' + r[0] + ' ' + r[1] + ' -> ' + r[3] + ' (' + r[2] + ')'; }).join('; '));
    // pedal and checklist coverage is checked by the caller; here: relative table
    relativeRows().forEach(function (r, i) {
      ok(r[0] === T.KEYS[i] + ' major' && r[1] === S.MINOR_KEYS[i] + ' minor', 'relative table row ' + i);
    });
    // chord tones in the progressions are notes of A natural minor / C major
    ['Am', 'F', 'C', 'G'].forEach(function (c) { CHORD_TONES[c].forEach(function (t) { ok(pcs('A', 'minor').indexOf(T.keyPc(t)) >= 0, 'chord tone ' + t + ' of ' + c + ' is in A minor'); }); });
    ['Am', 'Dm', 'Em'].forEach(function (c) { CHORD_TONES[c].forEach(function (t) { ok(pcs('A', 'minor').indexOf(T.keyPc(t)) >= 0, 'chord tone ' + t + ' of ' + c + ' is in A minor'); }); });
    ['C', 'F', 'G'].forEach(function (c) { CHORD_TONES[c].forEach(function (t) { ok(pcs('C', 'major').indexOf(T.keyPc(t)) >= 0, 'chord tone ' + t + ' of ' + c + ' is in C major'); }); });

    log('chapter 3: lessons ' + LS.length + ', sections ' + LS.reduce(function (a, l) { return a + l.sections.length; }, 0) + ', tabs ' + tabs + ', tab notes ' + notesChecked + ', bends ' + bends + ', links ' + links + ', widest jump ' + maxReach + ' frets');
  }
};
