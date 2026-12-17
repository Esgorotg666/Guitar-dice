// Course challenges: one per Course lesson, in Course order.
// Every challenge replays notes that the lesson itself teaches (its own tab data, or a
// short slice or join of it). Nothing new is composed. The only changes are the target
// tempo and, for lessons 1.1, 1.6, 2.1 and 2.5, which part of the lesson's material is used.
import * as T from './theory.js';
import { LESSONS, chromaticTab, orderTab, runUpDown } from './course.js';
import { lessonDone } from './courseProgress.js';

function lessonById(id) {
  return LESSONS.filter(function (l) { return l.id === id; })[0];
}

// The notes of one of a lesson's own tab sections, found by the start of its title.
function tabOf(lessonId, titleStart) {
  const l = lessonById(lessonId);
  const s = l && l.sections.filter(function (x) { return x.t === 'tab' && String(x.title).indexOf(titleStart) === 0; })[0];
  if (!s) throw new Error('Course tab not found: ' + lessonId + ' / ' + titleStart);
  return s.notes.map(function (n) { return { string: n.string, fret: n.fret, beats: n.beats }; });
}

// The notes of one of a lesson's tabs, with stacked notes (triads, double stops) played one after another
// inside the same time slot, low string first. The challenge listens for one pitch at a time.
function splitOf(lessonId, titleStart) {
  const l = lessonById(lessonId);
  const s = l && l.sections.filter(function (x) { return x.t === 'tab' && String(x.title).indexOf(titleStart) === 0; })[0];
  if (!s) throw new Error('Course tab not found: ' + lessonId + ' / ' + titleStart);
  const out = [];
  s.notes.forEach(function (n) {
    const all = [{ string: n.string, fret: n.fret }].concat(n.with || []);
    all.forEach(function (e) { out.push({ string: e.string, fret: e.fret, beats: n.beats / all.length }); });
  });
  return out;
}

function join() {
  let out = [];
  for (let i = 0; i < arguments.length; i++) out = out.concat(arguments[i]);
  return out;
}

// 1.1: the lesson's own starting position (low E, frets 1 to 4, one finger per fret), then the A string.
function handPositionNotes() {
  const out = [];
  [0, 1].forEach(function (s) {
    [1, 2, 3, 4, 3, 2, 1].forEach(function (f) { out.push({ string: s, fret: f, beats: 1 }); });
  });
  return out;
}

// 2.1: both variations, strings 6-5 going up and strings 1-2 coming back (a short slice of each).
function orderVariationNotes() {
  const a = orderTab([1, 3, 2, 4], [4, 2, 3, 1]);
  const b = orderTab([2, 1, 3, 4], [4, 3, 1, 2]);
  return join(a.slice(0, 8), a.slice(24, 32), b.slice(0, 8), b.slice(24, 32));
}

// 2.5: the four rhythms from the lesson, one bar each, with a scale note on every attack
// (climbing the G major lower octave of pattern 4 and back). A rest or held note lengthens
// the note before it, because rests are not scored.
function rhythmNotes() {
  const oct = T.toTab(T.lowerOctave(4, 'G'), 0.5);
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 3, 4];
  const cells = T_RHYTHMS();
  const out = [];
  let k = 0;
  cells.forEach(function (row) {
    row.split('').forEach(function (c) {
      if (c === 'x') {
        const o = oct[order[k % order.length]];
        out.push({ string: o.string, fret: o.fret, beats: 0.5 });
        k++;
      } else if (out.length) {
        out[out.length - 1].beats += 0.5;
      }
    });
  });
  return out;
}
function T_RHYTHMS() {
  return [
    'x.x.xxx.',
    'xxx.--xx',
    'x...xxx.',
    '-xxx-xx.'
  ];
}

function sumBeats(notes) {
  return notes.reduce(function (a, n) { return a + n.beats; }, 0);
}

const DEFS = [
  {
    lessonId: 'm1-1', title: 'Hand position check', key: 'E', bpm: 50,
    tests: 'One finger per fret in first position, with a loose hand.',
    notes: handPositionNotes,
    summary: 'Frets 1 to 4 on the low E string, then the A string, one finger per fret, slow and even.',
    focus: ['Index finger on fret 1, middle on 2, ring on 3, pinky on 4', 'Arched fingertips, thumb relaxed behind the neck', 'Even notes with no buzz'],
    steps: [
      'Warm up first: shake out both hands (Exercise 1 in the lesson).',
      'Low E string: fingers 1-2-3-4 on frets 1-2-3-4, then back down 3-2-1. One note per click.',
      'Do the same on the A string.',
      'Keep your thumb behind the neck and the idle fingers close to the strings.'
    ],
    watchFor: 'The test hears pitch only. A buzzing or muted note will not match, so press just behind the fret with the fingertip.'
  },
  {
    lessonId: 'm1-2', title: 'Read the tab', key: 'E', bpm: 80,
    tests: 'Reading tab: finding the right string and fret from the numbers.',
    notes: function () { return tabOf('m1-2', 'Reading example'); },
    summary: 'The reading example from the lesson, played from the tab without looking at the diagram.',
    focus: ['Top line is the thin high e, bottom line is the low E', 'A number is the fret, 0 is an open string', 'Rhythm: one click per note, then two per click'],
    steps: [
      'Read the tab left to right. Each number is a fret on the line it sits on.',
      'First four notes: open low E, then A string fret 2, D string fret 2, open G. One per click.',
      'Next come the high strings in eighth notes, then a held note.',
      'Play it once slowly with the guide, then take the test.'
    ],
    watchFor: 'The number is the fret, not a finger.'
  },
  {
    lessonId: 'm1-3', title: 'Chromatic 1-2-3-4, first round', key: 'E', bpm: 70,
    tests: 'Alternate picking and even fingers on the 1-2-3-4 exercise.',
    notes: function () { return chromaticTab(); },
    summary: 'The lesson\'s Exercise 2: frets 1-2-3-4 on every string, then back down, in eighth notes.',
    focus: ['Strict down-up picking', 'Every note rings cleanly', 'Stay with the click'],
    steps: [
      'First position: fingers 1-2-3-4 on frets 1-2-3-4, low E string up to the high e.',
      'Come back down in second position: frets 5-4-3-2 with fingers 4-3-2-1.',
      'Alternate pick every note: down, up, down, up.',
      'Eighth notes: two notes for each click.'
    ],
    watchFor: 'A weak upstroke. Make it as strong as the downstroke.'
  },
  {
    lessonId: 'm1-4', title: 'Patterns 4 and 2 in G, up and back', key: 'G', bpm: 70,
    tests: 'Playing the lower octave of pattern 4 and pattern 2 in G major.',
    notes: function () { return join(runUpDown(4, 'G'), runUpDown(2, 'G')); },
    summary: 'The two scale shapes from the lesson, up to the top note and back, in G major.',
    focus: ['Pattern 4 first (second position), then pattern 2 (ninth position)', 'Top note twice, then back down', 'Same fingering in both shapes'],
    steps: [
      'Pattern 4: start on the G at fret 3 of the low E string and go up the eight notes.',
      'Come back down to the tonic.',
      'Move up to pattern 2: the G at fret 10 of the A string, same fingers.',
      'Alternate pick throughout, eighth notes.'
    ],
    watchFor: 'Moving to pattern 2 is a big shift. Take the beat to find fret 10 before you play.'
  },
  {
    lessonId: 'm1-5', title: 'The E lick over I-V/3-IV-V', key: 'E', bpm: 76,
    tests: 'Playing a short melody in the E major scale with chord tones on the strong beats.',
    notes: function () { return tabOf('m1-5', 'Example lick in E'); },
    summary: 'The example lick from the lesson, pattern 2 in E major, one bar per chord.',
    focus: ['Pattern 2 in E', 'Chord tones on the strong beats', 'Four bars, one chord per bar'],
    steps: [
      'Listen to the guide once and watch the highlight move.',
      'Pattern 2 in E starts on fret 7 of the A string.',
      'Play bar by bar. The chords change every four beats: E, B/D#, A, B.',
      'Then play all four bars without stopping.'
    ],
    watchFor: 'Hold the longer notes. Rests and held notes are part of the lick.'
  },
  {
    lessonId: 'm1-6', title: 'Chapter 1 checkpoint', key: 'E', bpm: 70,
    tests: 'Chapter 1 together: 1-2-3-4 exercise, pattern 4 in G, then the E lick.',
    notes: function () { return join(chromaticTab().slice(0, 16), runUpDown(4, 'G'), tabOf('m1-5', 'Example lick in E')); },
    summary: 'Three pieces you already know, one after the other: the 1-2-3-4 exercise on the two low strings, G pattern 4, and the E lick.',
    focus: ['Warm-up exercise (low E and A strings)', 'Pattern 4 in G, up and back', 'The E lick from lesson 1.5'],
    steps: [
      'Part 1: the 1-2-3-4 exercise, frets 1-2-3-4 on the low E string, then the A string.',
      'Part 2: pattern 4 in G, from the low G up and back.',
      'Part 3: the E lick, pattern 2.',
      'Do not stop between parts. The test counts every note.'
    ],
    watchFor: 'Slow down rather than skip a part. Each part has its own hand position.'
  },
  {
    lessonId: 'm2-1', title: 'Finger order variations a and b', key: 'E', bpm: 66,
    tests: 'Independent fingers: the 1-3-2-4 and 2-1-3-4 orders.',
    notes: orderVariationNotes,
    summary: 'A short slice of lesson 2.1: both finger orders on the two low strings going up, then the two high strings coming down.',
    focus: ['Variation a: 1-3-2-4 up, 4-2-3-1 down', 'Variation b: 2-1-3-4 up, 4-3-1-2 down', 'Down half starts one fret higher'],
    steps: [
      'Variation a, up: low E string then A string, frets 1-3-2-4 with fingers 1-3-2-4.',
      'Variation a, down: high e string then B string, second position, fingers 4-2-3-1 (frets 5-3-4-2).',
      'Variation b: up 2-1-3-4 on the low strings, down 4-3-1-2 on the high strings.',
      'Alternate pick every note, eighth notes.'
    ],
    watchFor: 'If a finger goes missing, drop the tempo until it comes back.'
  },
  {
    lessonId: 'm2-2', title: 'Full patterns 4 and 2 in G', key: 'G', bpm: 66,
    tests: 'The full route of patterns 4 and 2 in G major.',
    notes: function () { return join(tabOf('m2-2', 'Pattern 4, G major, full route'), tabOf('m2-2', 'Pattern 2, G major, full route')); },
    summary: 'The two full practice routes from the lesson, in eighth notes.',
    focus: ['Lowest tonic up to the highest note and back', 'Pattern 4 then pattern 2', 'Mind the one-fret reach in pattern 2'],
    steps: [
      'Start on the lowest tonic of pattern 4.',
      'Go up to the highest note, come down to the lowest, then back up to the tonic.',
      'Then do the same route in pattern 2.',
      'Eighth notes, alternate picking.'
    ],
    watchFor: 'Pattern 2 has a starred note that needs a small shift.'
  },
  {
    lessonId: 'm2-3', title: 'Groups of four in pattern 2', key: 'G', bpm: 60,
    tests: 'The diatonic sequence in groups of four.',
    notes: function () { return tabOf('m2-3', 'Pattern 2, G major, groups of four'); },
    summary: 'Lesson 2.3\'s groups-of-four sequence, pattern 2 in G major. It is a long one, so pace yourself.',
    focus: ['Each group steps up one scale degree', 'Even eighth notes', 'Clean string crossings'],
    steps: [
      'Each group is four scale notes: 1-2-3-4, then 2-3-4-5, then 3-4-5-6 and so on up the pattern. At the top the groups turn around and walk back down.',
      'Play the first few groups slowly with the guide.',
      'Keep your eyes on the next group while the current one plays.',
      'Alternate pick, one note per half click.'
    ],
    watchFor: 'Losing your place at the string changes. Say the scale degree to yourself.'
  },
  {
    lessonId: 'm2-4', title: 'Diatonic thirds in pattern 4', key: 'G', bpm: 60,
    tests: 'The diatonic thirds sequence.',
    notes: function () { return tabOf('m2-4', 'Pattern 4, G major, thirds'); },
    summary: 'Lesson 2.4\'s thirds sequence, pattern 4 in G major.',
    focus: ['Each pair is a third apart', 'Major and minor thirds both come from the scale', 'Even eighth notes'],
    steps: [
      'Play a note, then the note two scale steps above it: 1-3, 2-4, 3-5 and so on.',
      'Go up the pattern, then come back down.',
      'Alternate pick every note.',
      'Slow it down if the larger jumps cause timing slips.'
    ],
    watchFor: 'Some thirds are major and some are minor. Both are right, because every note is in the key.'
  },
  {
    lessonId: 'm2-5', title: 'Rhythm and scale notes', key: 'G', bpm: 70,
    tests: 'Playing the four rhythms from the lesson with a scale note on each attack.',
    notes: rhythmNotes,
    summary: 'The four rhythms from lesson 2.5, one bar each, with a G major scale note on every attack.',
    focus: ['Quarter and eighth notes mixed', 'Held notes and rests keep their space', 'One scale note per attack, climbing then coming back'],
    steps: [
      'Clap the four rhythms first: they are in the lesson. One bar each.',
      'In the test each attack gets the next note of the G major scale, pattern 4, going up and back.',
      'A held note rings through its dashes. A rest is silence: keep counting.',
      'The tab shows each note\'s length, so a long note simply runs longer in the highlight.'
    ],
    watchFor: 'Rests are not scored, so count them out loud and let the previous note die away.'
  },
  {
    lessonId: 'm2-6', title: 'The B\u266D lick over pushed changes', key: 'Bb', bpm: 80,
    tests: 'A phrase in B\u266D major that lands on chord tones, with a suspended note in bar 4.',
    notes: function () { return tabOf('m2-6', 'Example lick in B'); },
    summary: 'The example lick from lesson 2.6, pattern 4 in B\u266D major over the pushed I-IV-V.',
    focus: ['Pattern 4 in B\u266D (tonic at fret 6 of the low E string)', 'Chord tones on strong beats', 'The B\u266D on beat 3 of bar 4 falls to A'],
    steps: [
      'B\u266D major pattern 4 puts the tonic at fret 6 on the low E string.',
      'Play it one bar at a time: B\u266D, E\u266D, F, then F with the suspended note.',
      'In bar 4, the B\u266D on beat 3 falls to A on beat 4.',
      'Then play all four bars as one phrase.'
    ],
    watchFor: 'In the lesson\'s progression each chord lands an eighth note early. If you also practice with the chord player, listen for that push.'
  },
  {
    lessonId: 'm3-1', title: 'Full patterns 1 and 5', key: 'C', bpm: 64,
    tests: 'The full routes of pattern 1 in C and pattern 5 in E.',
    notes: function () { return join(tabOf('m3-1', 'Pattern 1, C major, full route'), tabOf('m3-1', 'Pattern 5, E major, full route')); },
    summary: 'Two of the three new routes from lesson 3.1, in eighth notes: pattern 1 in C, then pattern 5 in E.',
    focus: ['Pattern 1 uses the open strings in C', 'Pattern 5 in E sits at frets 1 to 5', 'Index finger steps back a fret on one or two strings'],
    steps: [
      'Pattern 1 in C: start on the lowest C (fret 3 of the A string) and go up to the top note.',
      'Come down to the lowest note, then back up to the tonic.',
      'Pattern 5 in E: the same route in the first five frets.',
      'Alternate pick every note, in eighths.'
    ],
    watchFor: 'Open strings ring on in pattern 1. Let them, but stop each one cleanly when the next note starts.'
  },
  {
    lessonId: 'm3-2', title: 'Climbing the neck in C', key: 'C', bpm: 60,
    tests: 'Linking the five patterns, patterns 1 to 5 in C, up and back.',
    notes: function () { return tabOf('m3-2', 'Climbing the neck in C'); },
    summary: 'The whole climb from lesson 3.2: one scale from the open strings to the 13th fret and back.',
    focus: ['Change patterns on string 4 every time', 'No pause at the shifts', 'Land the new note on the beat'],
    steps: [
      'Start on the lowest C in pattern 1.',
      'At the top of each pattern on string 4, move up two frets into the next pattern and keep going.',
      'At the top, turn around and come back down the same way.',
      'Take the climb slowly. A steady pulse beats a fast, stumbling one.'
    ],
    watchFor: 'The shift is two frets on string 4 every time. If you land a fret off, the next note will be wrong.'
  },
  {
    lessonId: 'm3-3', title: 'The A minor lick', key: 'A', bpm: 72,
    tests: 'The A natural minor lick in pattern 2 over Am, F, C, G.',
    notes: function () { return tabOf('m3-3', 'Example lick in A minor'); },
    summary: 'The example lick from lesson 3.3: four bars, one per chord, in A natural minor.',
    focus: ['Pattern 2, lower octave of A minor', 'Each bar starts on a chord tone', 'The tonic is at fret 5 of the low E string'],
    steps: [
      'Pattern 2 puts the low A at fret 5 of the low E string.',
      'Play one bar at a time: Am, F, C, G.',
      'Each bar starts on a chord tone of its chord.',
      'Then play all four bars as one phrase.'
    ],
    watchFor: 'The pinky plays the low A at fret 5. If the note is weak, check that the finger is arched and just behind the fret.'
  },
  {
    lessonId: 'm3-4', title: 'The two pentatonic licks', key: 'A', bpm: 72,
    tests: 'The A minor pentatonic lick and the C major pentatonic lick, both in pattern 3.',
    notes: function () { return join(tabOf('m3-4', 'Example lick in A minor pentatonic'), tabOf('m3-4', 'Example lick in C major pentatonic')); },
    summary: 'The two example licks from lesson 3.4, one after the other: A minor over Am, Dm, Em, Am, then C major over C, F, G, C.',
    focus: ['The same five notes, two different homes', 'Each bar starts on a chord tone', 'Pattern 3 around the 5th fret'],
    steps: [
      'Pattern 3 puts the low A at fret 5 of the low E string.',
      'Play the minor lick, one bar at a time.',
      'Then the major lick. The notes are the same five, but now the music rests on C.',
      'Play both without stopping between them.'
    ],
    watchFor: 'Where a gap is three frets, use the ring finger or pinky rather than stretching the middle finger.'
  },
  {
    lessonId: 'm3-5', title: 'Hammer-ons and pull-offs', key: 'A', bpm: 60,
    tests: 'The hammer-on and pull-off ladders on all six strings.',
    notes: function () { return join(tabOf('m3-5', 'Hammer-on ladder'), tabOf('m3-5', 'Pull-off ladder')); },
    summary: 'Both ladders from lesson 3.5. The test hears pitch, so every joined note must ring at the right fret. Bends are left out because the test cannot judge a bend.',
    focus: ['Hammer from above with the fingertip', 'Fret both notes before a pull-off', 'Even volume between picked and joined notes'],
    steps: [
      'Hammer-ons: pick the lower note, then bring the higher finger down hard.',
      'Pull-offs: fret both notes, pick the higher one, flick the finger down and away.',
      'Work from the low E string up, then back down.',
      'Keep the joined note as loud as the picked one.'
    ],
    watchFor: 'A weak joined note. Hammer harder, and pull with a small downward flick.'
  },
  {
    lessonId: 'm3-6', title: 'Chapter 3 checkpoint', key: 'A', bpm: 70,
    tests: 'The minor lick, the minor pentatonic lick and a pattern 3 run.',
    notes: function () { return join(tabOf('m3-3', 'Example lick in A minor'), tabOf('m3-4', 'Example lick in A minor pentatonic'), tabOf('m3-4', 'A minor pentatonic, pattern 3')); },
    summary: 'Three pieces of Chapter 3 in a row: the A minor lick, the A minor pentatonic lick, and the pattern 3 run up and back.',
    focus: ['Natural minor and pentatonic in one phrase', 'Chord tones at the start of each bar', 'A steady pulse across the join'],
    steps: [
      'Play the A minor lick (pattern 2) first.',
      'Without stopping, go into the pentatonic lick in pattern 3.',
      'Finish with the pentatonic run, up and back.',
      'Keep the pulse across the changes between pieces.'
    ],
    watchFor: 'Moving from pattern 2 to pattern 3 changes where your hand sits. Look ahead to the first note of the next piece.'
  },
  {
    lessonId: 'm4-1', title: 'The blues lick in A', key: 'A', bpm: 72,
    tests: 'The blues lick from lesson 4.1, A blues scale pattern 3.',
    notes: function () { return tabOf('m4-1', 'Blues lick in A'); },
    summary: 'The blues lick from lesson 4.1: A blues scale in pattern 3, with the flat 5th E\u266D as a passing note.',
    focus: ['Pattern 3 around the 5th fret', 'The flat 5th E\u266D between D and E', 'Do not stop on the blue note'],
    steps: [
      'Pattern 3 puts the low A at fret 5 of the low E string.',
      'Play the lick slowly and listen for the E\u266D leaning into the E.',
      'Keep the long-short feel of the shuffle.',
      'Then play the whole lick without stopping.'
    ],
    watchFor: 'The E\u266D on string 2 is at fret 4, one fret below the edge of the box. Reach back with the index finger.'
  },
  {
    lessonId: 'm4-2', title: 'Blues scale in shuffle eighths', key: 'A', bpm: 70,
    tests: 'The A blues scale in pattern 3, played as long-short shuffle eighths.',
    notes: function () { return tabOf('m4-2', 'A blues scale, pattern 3, in shuffle eighths'); },
    summary: 'The blues scale run from lesson 4.2 with the shuffle feel: long-short, long-short.',
    focus: ['Long-short pairs', 'Blue notes in the run', 'Steady pulse'],
    steps: [
      'Count each beat in three parts.',
      'Play the first note of each pair for two parts, the second for one.',
      'Go up to the top of the pattern and come back down.',
      'Keep the swing even from start to finish.'
    ],
    watchFor: 'Rushing the short note. It should feel lazy, not hurried.'
  },
  {
    lessonId: 'm4-3', title: 'C major triads, one note at a time', key: 'C', bpm: 66,
    tests: 'The C major triads on strings 3-2-1 and 4-3-2 from lesson 4.3.',
    notes: function () { return join(splitOf('m4-3', 'C major triads on strings 3-2-1'), splitOf('m4-3', 'C major triads on strings 4-3-2')); },
    summary: 'The triad shapes from lesson 4.3, played one note at a time from the lowest string up, because the test listens for one pitch at a time.',
    focus: ['Three shapes on each string group', 'Root position and both inversions', 'Clean notes, no buzzing'],
    steps: [
      'Play each shape from its lowest string to its highest.',
      'Finish the three shapes on strings 3-2-1.',
      'Then do the same on strings 4-3-2.',
      'Say which inversion each shape is as you play it.'
    ],
    watchFor: 'In the lesson the three notes of a shape are strummed together. Here they are played one after another.'
  },
  {
    lessonId: 'm4-4', title: 'The two arpeggios', key: 'C', bpm: 66,
    tests: 'The C major arpeggio and the A minor arpeggio in pattern 3.',
    notes: function () { return join(tabOf('m4-4', 'C major arpeggio'), tabOf('m4-4', 'A minor arpeggio')); },
    summary: 'Both arpeggios from lesson 4.4, up and back: C major, then A minor, inside pattern 3.',
    focus: ['Only chord tones', 'Root, 3rd, 5th', 'Let the notes ring into each other'],
    steps: [
      'Play the C major arpeggio: C, E and G only.',
      'Go up and come back down.',
      'Then the A minor arpeggio: A, C and E.',
      'Keep the eighth notes even.'
    ],
    watchFor: 'Skipping from one chord tone to the next can mean a jump across a string. Look ahead to the next note.'
  },
  {
    lessonId: 'm4-5', title: 'Chord tones and thirds', key: 'A', bpm: 66,
    tests: 'The chord-tone exercise for Am, Dm, Em, Am and the thirds double stops.',
    notes: function () { return join(tabOf('m4-5', 'Chord tones for Am'), splitOf('m4-5', 'Double stops in thirds')); },
    summary: 'The chord tones of Am, Dm, Em, Am from lesson 4.5, then the thirds double stops with the two notes played one after the other.',
    focus: ['A chord tone at the start of each bar', 'Thirds on neighbouring strings', 'Both notes of a double stop clean'],
    steps: [
      'Play the chord tones, one bar per chord.',
      'Then play the thirds: lower note, then upper note, for each pair.',
      'Go up through the pairs and back down.',
      'Keep the quarter-note pulse.'
    ],
    watchFor: 'In the lesson the two notes of a double stop are played together. Here they follow each other.'
  },
  {
    lessonId: 'm4-6', title: 'Chapter 4 checkpoint', key: 'A', bpm: 76,
    tests: 'The twelve-bar blues solo from lesson 4.6.',
    notes: function () { return tabOf('m4-6', 'Twelve-bar blues solo in A'); },
    summary: 'The twelve-bar solo from lesson 4.6, in A blues scale pattern 3.',
    focus: ['One bar per chord of the form', 'Each bar starts on a chord tone', 'Shuffle feel'],
    steps: [
      'Count the twelve bars.',
      'Start each bar on its first note: A over A7, D over D7, E over E7.',
      'Keep the long-short shuffle.',
      'Play all twelve bars as one solo.'
    ],
    watchFor: 'Losing the count of the bars. Say the bar number at each chord change.'
  }
];

export const COURSE_CHALLENGES = DEFS.map(function (d, i) {
  const lesson = lessonById(d.lessonId);
  const notes = d.notes();
  return {
    id: 'cc-' + d.lessonId,
    courseChallenge: true,
    order: i + 1,
    lessonId: d.lessonId,
    lessonNum: lesson.num,
    lessonTitle: lesson.title,
    chapter: lesson.chapter,
    title: d.title,
    level: 'entry',
    gate: null,
    tier: 'free',
    key: d.key,
    bpm: d.bpm,
    tests: d.tests,
    summary: d.summary,
    steps: d.steps,
    watchFor: d.watchFor,
    sheet: { focus: d.focus },
    notes: notes,
    seconds: Math.round(sumBeats(notes) * 60 / d.bpm)
  };
});

export function challengeForLesson(lessonId) {
  return COURSE_CHALLENGES.filter(function (c) { return c.lessonId === lessonId; })[0] || null;
}

export function challengeById(id) {
  return COURSE_CHALLENGES.filter(function (c) { return c.id === id; })[0] || null;
}

function cleared(progress, id) {
  return !!(progress && progress.clears && progress.clears[id]);
}

// The state of each challenge, given saved challenge progress and the Course checklists.
// cleared: passed. ready: its lesson is finished. open: the previous challenge is cleared.
// locked: finish the lesson first.
export function courseChallengeStates(progress, checks) {
  return COURSE_CHALLENGES.map(function (c, i) {
    const lesson = lessonById(c.lessonId);
    const done = lessonDone(lesson, checks);
    const prevCleared = i === 0 || cleared(progress, COURSE_CHALLENGES[i - 1].id);
    const isCleared = cleared(progress, c.id);
    const unlocked = isCleared || done || prevCleared;
    const status = isCleared ? 'cleared' : (!unlocked ? 'locked' : (done ? 'ready' : 'open'));
    return {
      challenge: c,
      lesson: lesson,
      lessonDone: done,
      unlocked: unlocked,
      status: status,
      best: (progress && progress.best && progress.best[c.id]) || 0
    };
  });
}

// What to do next: the first challenge not cleared yet. If its lesson is not finished,
// the recommendation is the lesson, then the challenge.
export function courseNextStep(states) {
  for (let i = 0; i < states.length; i++) {
    const s = states[i];
    if (s.status === 'cleared') continue;
    return { index: i, state: s, action: s.lessonDone ? 'challenge' : 'lesson' };
  }
  return null;
}
