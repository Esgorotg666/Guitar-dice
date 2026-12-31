function n(string, fret, beats, pick, tech, group, role, label) {
  var o = { string: string, fret: fret, beats: beats == null ? 1 : beats, pick: pick || 'D', group: group, role: role || 'line' };
  if (tech && tech.length) o.tech = tech;
  if (label) o.groupLabel = label;
  return o;
}
function chord(group, label, frets, beats) {
  var b = beats || 2;
  // The lowest string actually played carries the chord's length and label. Shapes that mute the
  // low E string (C, D, Am, ...) would otherwise leave every note at beats:0, so the chord would
  // sound with the previous note instead of on its own beat.
  var lead = -1;
  frets.forEach(function (fret, string) {
    if (lead < 0 && !(fret === 'x' || fret === 'X' || fret == null)) lead = string;
  });
  return frets.map(function (fret, string) {
    if (fret === 'x' || fret === 'X' || fret == null) return null;
    return n(string, fret, string === lead ? b : 0, 'D', ['L'], group, 'chord', string === lead ? label : null);
  }).filter(Boolean);
}
function L(o) {
  o.track = 'learn';
  o.genre = o.genre || 'any';
  o.sheet = o.sheet || {
    focus: (o.goals || []).slice(0, 3).join(' · '),
    advice: o.steps ? o.steps.slice(0, 4) : []
  };
  return o;
}

// Helper to build longer scale runs by repeating patterns
function scaleRun(stringsFrets, beats, group, label) {
  return stringsFrets.map(function (sf, i) {
    return n(sf[0], sf[1], beats || 0.5, i % 2 === 0 ? 'D' : 'U', null, group, 'line', i === 0 ? label : null);
  });
}

export const LEARN_PACK = [
  // ===== BEGINNER (entry) — Hal Leonard Book 1 style =====
  L({
    id: 'learn-open-strings',
    title: '1. Open strings — hear the guitar (Hal Leonard Book 1 start)',
    level: 'entry', style: 'acoustic', key: 'E', bpm: 50,
    summary: 'Pluck one string at a time and name it. This is how every method book begins. You cannot learn the neck until the open strings are clear.',
    goals: ['Name low E, A, D, G, B, high E out loud.', 'One string only — mute the others.', 'Hear thick vs thin.'],
    steps: ['Pluck low E and say “low E”.', 'A, D, G, B, high E the same way.', 'Go back down.', 'If two strings ring, rest a finger on the extra one.'],
    notes: [n(0,0,2,'D',null,0,'line','Low E'), n(1,0,2,'D',null,1,'line','A'), n(2,0,2,'D',null,2,'line','D'), n(3,0,2,'D',null,3,'line','G'), n(4,0,2,'D',null,4,'line','B'), n(5,0,2,'D',null,5,'line','High E')]
  }),
  L({
    id: 'learn-twinkle',
    title: '2. Twinkle Twinkle — first real melody (beginner song)',
    level: 'entry', style: 'acoustic', key: 'C', bpm: 60,
    summary: 'Classic beginner melody. Play it slowly on the high E and B strings. This is the kind of song every method book uses first.',
    goals: ['Play the whole melody without stopping.', 'Count the beats.', 'Hear the shape of the song.'],
    steps: ['High E: 0-0-7-7-9-9-7.', 'B: 5-5-4-4-2-2-0.', 'Repeat the first phrase.', 'End clean on the open high E.'],
    notes: [
      n(5,0,1,'D',null,0,'line','Twinkle'), n(5,0,1,'D',null,0,'line'), n(5,7,1,'D',null,0,'line'), n(5,7,1,'D',null,0,'line'),
      n(5,9,1,'D',null,0,'line'), n(5,9,1,'D',null,0,'line'), n(5,7,2,'D',null,0,'line'),
      n(4,5,1,'D',null,1,'line'), n(4,5,1,'D',null,1,'line'), n(4,4,1,'D',null,1,'line'), n(4,4,1,'D',null,1,'line'),
      n(4,2,1,'D',null,1,'line'), n(4,2,1,'D',null,1,'line'), n(5,0,2,'D',null,1,'line')
    ]
  }),
  L({
    id: 'learn-em-g-c',
    title: '3. Em G C — the first three chords that start songs',
    level: 'entry', style: 'acoustic', key: 'G', bpm: 60, chords: ['Em','G','C'],
    summary: 'Em is two fingers. G is three. C is three in a different place. Hold each for four beats. This is the open-chord foundation from Hal Leonard Book 1.',
    goals: ['Plant Em 022000 clean.', 'Plant G 320003 without muting B.', 'Plant C x32010 and move between all three.'],
    steps: ['Em: middle A2, ring D2. Strum six.', 'G: ring low E3, middle A2, pinky high E3.', 'C: ring A3, middle D2, index B1.', 'Em-G-C, four beats each, slow.'],
    notes: []
      .concat(chord(0, 'Em', [0,2,2,0,0,0], 4))
      .concat(chord(1, 'G', [3,2,0,0,0,3], 4))
      .concat(chord(2, 'C', [null,3,2,0,1,0], 4))
  }),
  L({
    id: 'learn-first-strum',
    title: '4. Downstrum on the beat — first real groove',
    level: 'entry', style: 'rhythm', key: 'G', bpm: 72, chords: ['G','Em'],
    summary: 'Right hand down only, once per click. Left hand changes on beat 1. This is how method books introduce rhythm.',
    goals: ['One downstrum per beat.', 'Change on the 1, not after it.', 'Keep the right hand moving even if the left is late.'],
    steps: ['Metronome 72. G for four downs.', 'Em for four downs.', 'Back to G.', 'Count 1 2 3 4 out loud.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 1))
      .concat([n(0,3,1,'D',null,0,'line'), n(0,3,1,'D',null,0,'line'), n(0,3,1,'D',null,0,'line')])
      .concat(chord(1, 'Em', [0,2,2,0,0,0], 1))
      .concat([n(0,0,1,'D',null,1,'line'), n(0,0,1,'D',null,1,'line'), n(0,0,1,'D',null,1,'line')])
  }),
  L({
    id: 'learn-tetris',
    title: '5. Tetris theme — simple beginner melody across strings',
    level: 'entry', style: 'lead', key: 'C', bpm: 80,
    summary: 'The Korobeiniki theme simplified. Beginner-level song that moves across a few frets. Play it clean before you speed it up.',
    goals: ['Hit every note in time.', 'Alternate pick.', 'Finish the phrase cleanly.'],
    steps: ['Start on high E fret 7.', 'Move down the B and G strings.', 'Repeat the main motif.', 'End on the root.'],
    notes: [
      n(5,7,0.5,'D',null,0,'line','Tetris'), n(5,5,0.5,'U',null,0,'line'), n(5,7,0.5,'D',null,0,'line'), n(5,5,0.5,'U',null,0,'line'),
      n(4,5,0.5,'D',null,0,'line'), n(4,7,0.5,'U',null,0,'line'), n(4,5,0.5,'D',null,0,'line'), n(4,3,0.5,'U',null,0,'line'),
      n(3,5,0.5,'D',null,1,'line'), n(3,7,0.5,'U',null,1,'line'), n(3,5,0.5,'D',null,1,'line'), n(3,4,0.5,'U',null,1,'line'),
      n(4,3,1,'D',null,1,'line'), n(5,5,1,'D',null,1,'line')
    ]
  }),

  // ===== INTERMEDIATE — Hal Leonard Book 2/3 + Guitar Aerobics style =====
  L({
    id: 'learn-power-shape',
    title: '6. Power chords — one shape, three places (rock foundation)',
    level: 'entry', style: 'rhythm', key: 'E', bpm: 80,
    summary: 'Index and ring, two frets apart. Open E + A2 is E5. Same grip on the A string is A5. Same grip on D is D5. This is the core of rock rhythm.',
    goals: ['E5, A5, D5 from one grip.', 'Mute unused strings.', 'Move the shape without rebuilding it.'],
    steps: ['Low E open + A string fret 2.', 'Slide the same fingers to A string + D fret 2.', 'Slide to D string + G fret 2.', 'Play them in order, two beats each.'],
    notes: [
      n(0,0,1,'D',null,0,'line','E5'), n(1,2,1,'D',null,0,'line'),
      n(1,0,1,'D',null,1,'line','A5'), n(2,2,1,'D',null,1,'line'),
      n(2,0,1,'D',null,2,'line','D5'), n(3,2,1,'D',null,2,'line')
    ]
  }),
  L({
    id: 'learn-seven-nation',
    title: '7. Seven Nation Army style riff (intermediate rock)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 100,
    summary: 'Simple but driving riff in the style of Seven Nation Army. Power-chord based, strong rhythm, intermediate level.',
    goals: ['Lock the rhythm.', 'Keep the palm mute tight.', 'Feel the groove.'],
    steps: ['Low E open, then fret 7, 5, 3, 2, 0.', 'Palm mute the whole riff.', 'Repeat four times.', 'Add a slight accent on the first note.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','7NA'), n(0,7,0.5,'U',['PM'],0,'line'),
      n(0,5,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'U',['PM'],0,'line'),
      n(0,2,0.5,'D',['PM'],0,'line'), n(0,0,1,'U',['PM'],0,'line')
    ]
  }),
  L({
    id: 'learn-pent-box',
    title: '8. A minor pentatonic — full box up and down (first solo shape)',
    level: 'entry', style: 'lead', key: 'Am', bpm: 70,
    summary: 'Five notes, one position. Climb and descend the full box multiple times. This is the shape behind almost every rock solo.',
    goals: ['Two notes on every string.', 'Alternate pick down-up.', 'End on the A root so it feels finished.'],
    steps: ['Low E: 5 then 8.', 'A: 5 then 7. D: 5 then 7. G: 5 then 7.', 'B: 5 then 8. High E: 5 then 8.', 'Come back down the same frets. Repeat.'],
    notes: scaleRun([
      [0,5],[0,8],[1,5],[1,7],[2,5],[2,7],[3,5],[3,7],[4,5],[4,8],[5,5],[5,8],
      [5,8],[5,5],[4,8],[4,5],[3,7],[3,5],[2,7],[2,5],[1,7],[1,5],[0,8],[0,5]
    ], 0.5, 0, 'Am pent up-down')
  }),
  L({
    id: 'learn-strum-16',
    title: '9. Continuous 8th-note strum over G-C-D (real song feel)',
    level: 'entry', style: 'rhythm', key: 'G', bpm: 88, chords: ['G','C','D'],
    summary: 'Down-up-down-up continuous. Change chords on beat 1 without stopping the right hand. This is how songs actually feel.',
    goals: ['Right hand never stops.', 'Chord change lands on the 1.', 'Muted chucks stay short.'],
    steps: ['Count 1 & 2 & 3 & 4 &.', 'Down on the numbers, up on the &.', 'G for one bar, C for one, D for one.', 'Keep the wrist loose. Loop it.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 0.5))
      .concat([n(0,3,0.5,'U',null,0,'line'), n(0,3,0.5,'D',null,0,'line'), n(0,3,0.5,'U',null,0,'line')])
      .concat(chord(1, 'C', [null,3,2,0,1,0], 0.5))
      .concat([n(1,3,0.5,'U',null,1,'line'), n(1,3,0.5,'D',null,1,'line'), n(1,3,0.5,'U',null,1,'line')])
      .concat(chord(2, 'D', [null,null,0,2,3,2], 0.5))
      .concat([n(2,0,0.5,'U',null,2,'line'), n(2,0,0.5,'D',null,2,'line'), n(2,0,1,'U',null,2,'line')])
  }),
  L({
    id: 'learn-hammer-pull',
    title: '10. Hammer-ons and pull-offs — legato technique',
    level: 'intermediate', style: 'lead', key: 'Am', bpm: 76,
    summary: 'Pick only the first note on each string. Hammer the next, pull back. If the hammer is quieter than the pick, slow down and hit the board harder.',
    goals: ['One pick per string.', 'Hammer as loud as the pick.', 'Pull-off sideways, not straight up.'],
    steps: ['Low E: pick 5, hammer 8, pull to 5.', 'Same idea on A, D, and G.', 'Record it. If the hammer is ghostly, do not speed up.', 'Extend into a short phrase.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line'), n(0,8,0.5,'D',['H'],0,'line'), n(0,5,0.5,'D',['P'],0,'line'),
      n(1,5,0.5,'D',null,1,'line'), n(1,7,0.5,'D',['H'],1,'line'), n(1,5,0.5,'D',['P'],1,'line'),
      n(2,5,0.5,'D',null,2,'line'), n(2,7,0.5,'D',['H'],2,'line'), n(2,5,0.5,'D',['P'],2,'line'),
      n(3,5,0.5,'D',null,3,'line'), n(3,7,0.5,'D',['H'],3,'line'), n(3,5,1,'D',['P'],3,'line')
    ]
  }),
  L({
    id: 'learn-slide',
    title: '11. Slides — connecting notes cleanly',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 72,
    summary: 'Slide from one fret to another on the same string. Keep pressure. This is how you connect ideas across the neck.',
    goals: ['Slide in time.', 'No extra noise.', 'Land on the target note.'],
    steps: ['Pick G string 5, slide to 7.', 'Slide back to 5.', 'Try it on other strings.', 'Combine with a short pentatonic phrase.'],
    notes: [
      n(3,5,0.5,'D',null,0,'line','Slide'), n(3,7,1,'D',['S'],0,'line'),
      n(3,7,0.5,'D',null,1,'line'), n(3,5,1,'D',['S'],1,'line'),
      n(2,5,0.5,'D',null,2,'line'), n(2,7,1,'D',['S'],2,'line')
    ]
  }),
  L({
    id: 'learn-key-walk',
    title: '12. Walk the chords of G major (key awareness)',
    level: 'intermediate', style: 'rhythm', key: 'G', bpm: 80, chords: ['G','Am','Bm','C','D','Em'],
    summary: 'Play the diatonic chords of G major in order. Hear how they fit together. This is the foundation of understanding keys.',
    goals: ['Know the chords of G.', 'Change cleanly.', 'Hear the resolution back to G.'],
    steps: ['G major: G-Am-Bm-C-D-Em-G.', 'Strum each for two beats.', 'Say the chord name out loud.', 'Loop it slowly.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 2))
      .concat(chord(1, 'Am', [null,0,2,2,1,0], 2))
      .concat(chord(2, 'Bm', [null,2,4,4,3,2], 2))
      .concat(chord(3, 'C', [null,3,2,0,1,0], 2))
      .concat(chord(4, 'D', [null,null,0,2,3,2], 2))
      .concat(chord(5, 'Em', [0,2,2,0,0,0], 2))
  }),
  L({
    id: 'learn-palm-mute',
    title: '13. Palm muting and triplets (rock rhythm)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 90,
    summary: 'Rest the side of your palm on the strings near the bridge for a tight, chunky sound. Add triplets for drive.',
    goals: ['Mute stays consistent.', 'Triplets are even.', 'Groove does not rush.'],
    steps: ['E5 power chord, palm muted.', 'Play eighth-note triplets.', 'Keep the mute tight.', 'Change to A5 and back.'],
    notes: [
      n(0,0,0.33,'D',['PM'],0,'line','PM triplets'), n(1,2,0.33,'U',['PM'],0,'line'), n(0,0,0.33,'D',['PM'],0,'line'),
      n(0,0,0.33,'U',['PM'],0,'line'), n(1,2,0.33,'D',['PM'],0,'line'), n(0,0,0.33,'U',['PM'],0,'line')
    ]
  }),

  // ===== ADVANCED / EXPERT =====
  L({
    id: 'learn-g-major-full',
    title: '14. Full G major scale across the neck (position shifts)',
    level: 'advanced', style: 'lead', key: 'G', bpm: 76,
    summary: 'Play the full G major scale ascending and descending through multiple positions. This is what intermediate-to-advanced books teach for fretboard knowledge.',
    goals: ['Name the notes.', 'Shift positions smoothly.', 'Alternate pick evenly.'],
    steps: ['Start at low E fret 3 (G).', 'Climb through the scale.', 'Shift up the neck.', 'Descend back down.'],
    notes: scaleRun([
      [0,3],[0,5],[1,2],[1,3],[1,5],[2,2],[2,4],[2,5],[3,2],[3,4],[3,5],
      [4,3],[4,5],[5,3],[5,5],[5,7],
      [5,7],[5,5],[5,3],[4,5],[4,3],[3,5],[3,4],[3,2],[2,5],[2,4],[2,2],[1,5],[1,3],[1,2],[0,5],[0,3]
    ], 0.5, 0, 'G major full')
  }),
  L({
    id: 'learn-modes',
    title: '15. Modes — Dorian and Mixolydian over a static chord',
    level: 'advanced', style: 'lead', key: 'A', bpm: 80,
    summary: 'Play A Dorian and A Mixolydian. Hear the difference. Advanced books introduce modes after major and minor scales are solid.',
    goals: ['Hear the color of each mode.', 'Stay in position.', 'Land on chord tones.'],
    steps: ['A Dorian: 5-7-5-7-5-7-5-7-5-8-5-8.', 'A Mixolydian: 5-7-5-7-5-7-5-7-5-7-5-7.', 'Compare the sound.', 'Improvise a short phrase in each.'],
    notes: scaleRun([
      [0,5],[0,7],[1,5],[1,7],[2,5],[2,7],[3,5],[3,7],[4,5],[4,8],[5,5],[5,8]
    ], 0.5, 0, 'A Dorian')
  }),
  L({
    id: 'learn-sweep-yngwie',
    title: '16. 3-string sweep arpeggios (Yngwie style — expert)',
    level: 'advanced', style: 'lead', key: 'E', bpm: 90,
    summary: 'Sweep picking through minor triad inversions the way Yngwie does. Expert-level technique. Start very slow.',
    goals: ['Sweep motion is smooth.', 'Muting is clean.', 'Notes are even.'],
    steps: ['E minor triad on high three strings.', 'Sweep down, pull-off, sweep up.', 'Move the shape.', 'Connect two inversions.'],
    notes: [
      n(3,12,0.25,'D',null,0,'line','Sweep Em'), n(4,12,0.25,'D',null,0,'line'), n(5,12,0.25,'D',null,0,'line'),
      n(5,15,0.25,'U',['P'],0,'line'), n(4,15,0.25,'U',null,0,'line'), n(3,14,0.5,'U',null,0,'line')
    ]
  }),
  L({
    id: 'learn-nothing-else',
    title: '17. Nothing Else Matters style arpeggio pattern (advanced)',
    level: 'advanced', style: 'acoustic', key: 'Em', bpm: 70,
    summary: 'Fingerstyle arpeggio pattern in the spirit of Nothing Else Matters. Advanced acoustic technique.',
    goals: ['Thumb and fingers stay independent.', 'Pattern is steady.', 'Dynamics are controlled.'],
    steps: ['Thumb on bass, fingers on higher strings.', 'Em arpeggio.', 'Move to C and G.', 'Keep the pattern continuous.'],
    notes: [
      n(0,0,0.5,'D',null,0,'line','NEM style'), n(3,0,0.5,'U',null,0,'line'),
      n(4,0,0.5,'D',null,0,'line'), n(5,0,0.5,'U',null,0,'line'),
      n(4,0,0.5,'D',null,0,'line'), n(3,0,0.5,'U',null,0,'line')
    ]
  }),
  L({
    id: 'learn-tapping',
    title: '18. Single-hand and two-hand tapping (expert technique)',
    level: 'advanced', style: 'lead', key: 'A', bpm: 80,
    summary: 'Tap with the pick hand, pull off to the fretting hand. Expert-level. Yngwie and many shredders use this.',
    goals: ['Tap is clean.', 'Pull-off has volume.', 'Timing is even.'],
    steps: ['Tap high E fret 12, pull to 5.', 'Same on B string.', 'Try two-hand: fretting hand hammers while tapping.', 'Keep it slow.'],
    notes: [
      n(5,12,0.5,'D',['TAP'],0,'line','Tap'), n(5,5,0.5,'D',['P'],0,'line'),
      n(4,12,0.5,'D',['TAP'],1,'line'), n(4,5,0.5,'D',['P'],1,'line')
    ]
  }),
  L({
    id: 'learn-tremolo',
    title: '19. Tremolo picking (fast alternate picking)',
    level: 'advanced', style: 'lead', key: 'E', bpm: 100,
    summary: 'Rapid alternate picking on one note. This is the foundation for fast runs and is used in metal and classical guitar.',
    goals: ['Picking is even.', 'Wrist stays loose.', 'Note stays clean.'],
    steps: ['One note, 16th notes.', 'Start slow.', 'Increase speed only when even.', 'Move the note up the string.'],
    notes: [
      n(0,0,0.25,'D',null,0,'line','Tremolo'), n(0,0,0.25,'U',null,0,'line'),
      n(0,0,0.25,'D',null,0,'line'), n(0,0,0.25,'U',null,0,'line'),
      n(0,0,0.25,'D',null,0,'line'), n(0,0,0.25,'U',null,0,'line'),
      n(0,0,0.25,'D',null,0,'line'), n(0,0,0.25,'U',null,0,'line')
    ]
  }),
  L({
    id: 'learn-key-bridge',
    title: '20. Bridge from one key to another (modulation practice)',
    level: 'advanced', style: 'lead', key: 'G', bpm: 76,
    summary: 'Play a phrase in G major, then transition into D major. Advanced books teach how to connect keys smoothly.',
    goals: ['Hear the key change.', 'Use a common tone or pivot.', 'Land cleanly in the new key.'],
    steps: ['Phrase in G major.', 'Use the D note as a bridge.', 'Continue in D major.', 'Resolve.'],
    notes: scaleRun([
      [0,3],[0,5],[1,2],[1,3],[2,2],[2,4],
      [2,5],[3,2],[3,4],[4,3],[4,5]
    ], 0.5, 0, 'G to D')
  }),
  // ===== ADDITIONAL SCALE + PICKING LESSONS =====
  L({
    id: 'learn-c-major-scale',
    title: '21. C major scale — open position (beginner scale)',
    level: 'entry', style: 'lead', key: 'C', bpm: 60,
    summary: 'Classic open-position C major scale. Every method book teaches this early. Play it ascending and descending.',
    goals: ['Name every note.', 'Alternate pick.', 'End on C.'],
    steps: ['A string 3 (C), 5, D 2, 4, 5, G 2, 4, 5, B 3, 5.', 'Come back down.', 'Say the note names.', 'Loop it slowly.'],
    notes: scaleRun([
      [1,3],[1,5],[2,2],[2,4],[2,5],[3,2],[3,4],[3,5],[4,3],[4,5],
      [4,5],[4,3],[3,5],[3,4],[3,2],[2,5],[2,4],[2,2],[1,5],[1,3]
    ], 0.5, 0, 'C major open')
  }),
  L({
    id: 'learn-e-minor-pent',
    title: '22. E minor pentatonic — full box (classic rock solo shape)',
    level: 'intermediate', style: 'lead', key: 'Em', bpm: 72,
    summary: 'The most common rock solo shape. Climb and descend multiple times. Intermediate players live in this box.',
    goals: ['Two notes per string.', 'Even alternate picking.', 'Feel the root.'],
    steps: ['Low E 0-3, A 0-2, D 0-2, G 0-2, B 0-3, high E 0-3.', 'Descend.', 'Repeat four times.', 'End on low E.'],
    notes: scaleRun([
      [0,0],[0,3],[1,0],[1,2],[2,0],[2,2],[3,0],[3,2],[4,0],[4,3],[5,0],[5,3],
      [5,3],[5,0],[4,3],[4,0],[3,2],[3,0],[2,2],[2,0],[1,2],[1,0],[0,3],[0,0]
    ], 0.5, 0, 'Em pent')
  }),
  L({
    id: 'learn-alternate-pick',
    title: '23. Alternate picking drill — down-up consistency',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 80,
    summary: 'Strict alternate picking on a single string and across strings. This is the foundation of clean lead playing.',
    goals: ['Down on the beat, up on the off-beat.', 'No extra noise.', 'Stay relaxed.'],
    steps: ['One string: 5-7-5-7 repeated.', 'Cross to next string without pausing.', 'Metronome at 80.', 'Increase only when perfect.'],
    notes: scaleRun([
      [0,5],[0,7],[0,5],[0,7],[1,5],[1,7],[1,5],[1,7],
      [2,5],[2,7],[2,5],[2,7],[3,5],[3,7],[3,5],[3,7]
    ], 0.25, 0, 'Alt pick drill')
  }),
  L({
    id: 'learn-string-skip',
    title: '24. String skipping — picking accuracy',
    level: 'intermediate', style: 'lead', key: 'Am', bpm: 70,
    summary: 'Skip strings cleanly. Intermediate technique that builds picking control.',
    goals: ['Mute the skipped string.', 'Even timing.', 'No extra noise.'],
    steps: ['Low E 5, skip A, D 5.', 'Repeat the pattern.', 'Move up the box.', 'Keep the pick path tight.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line','Skip'), n(2,5,0.5,'U',null,0,'line'),
      n(0,8,0.5,'D',null,0,'line'), n(2,7,0.5,'U',null,0,'line'),
      n(1,5,0.5,'D',null,1,'line'), n(3,5,0.5,'U',null,1,'line'),
      n(1,7,0.5,'D',null,1,'line'), n(3,7,0.5,'U',null,1,'line')
    ]
  }),
  L({
    id: 'learn-economy-pick',
    title: '25. Economy picking — efficient motion',
    level: 'advanced', style: 'lead', key: 'G', bpm: 84,
    summary: 'Sweep through a string change when the direction continues. Advanced picking technique used by many shredders.',
    goals: ['Minimize pick motion.', 'Stay even.', 'Feel the economy.'],
    steps: ['Three notes on one string, then continue the direction to the next.', 'Practice the motion slowly.', 'Apply to a short scale fragment.'],
    notes: scaleRun([
      [0,3],[0,5],[1,2],[1,3],[1,5],[2,2],[2,4]
    ], 0.5, 0, 'Economy')
  }),
  L({
    id: 'learn-chromatic-drill',
    title: '26. Chromatic finger independence (technique builder)',
    level: 'intermediate', style: 'lead', key: 'any', bpm: 60,
    summary: '1-2-3-4 on each string. Classic exercise from every method book for finger strength and independence.',
    goals: ['Even volume.', 'No extra movement.', 'All four fingers work.'],
    steps: ['Low E: frets 1-2-3-4.', 'Same on every string.', 'Descend 4-3-2-1.', 'Loop slowly.'],
    notes: scaleRun([
      [0,1],[0,2],[0,3],[0,4],[1,1],[1,2],[1,3],[1,4],
      [2,1],[2,2],[2,3],[2,4],[3,1],[3,2],[3,3],[3,4],
      [4,1],[4,2],[4,3],[4,4],[5,1],[5,2],[5,3],[5,4]
    ], 0.5, 0, 'Chromatic')
  }),
  L({
    id: 'learn-a-major-scale',
    title: '27. A major scale — movable position',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 72,
    summary: 'Movable A major scale shape. Once you own this, you can move it to any key.',
    goals: ['Memorize the shape.', 'Name the intervals.', 'Play it in another key.'],
    steps: ['Start on low E fret 5.', 'Climb the shape.', 'Descend.', 'Slide the whole shape up two frets for B major.'],
    notes: scaleRun([
      [0,5],[0,7],[1,4],[1,5],[1,7],[2,4],[2,6],[2,7],[3,4],[3,6],[3,7],[4,5],[4,7],[5,5],[5,7]
    ], 0.5, 0, 'A major')
  }),
  L({
    id: 'learn-double-stop',
    title: '28. Double stops — two notes at once',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 70,
    summary: 'Play two notes together. Used in blues, country, and rock. Intermediate technique.',
    goals: ['Both notes ring.', 'Timing is together.', 'Mute the rest.'],
    steps: ['G and B strings, frets 5 and 5.', 'Move the pair.', 'Add a short phrase.', 'Hear the harmony.'],
    notes: [
      n(3,5,1,'D',null,0,'line','Double'), n(4,5,1,'D',null,0,'line'),
      n(3,7,1,'D',null,1,'line'), n(4,7,1,'D',null,1,'line'),
      n(2,5,1,'D',null,2,'line'), n(3,5,1,'D',null,2,'line')
    ]
  }),
  // ===== LONGER ETUDES =====
  L({
    id: 'learn-em-ballad',
    title: '29. Em ballad etude — Nothing Else Matters style (longer)',
    level: 'intermediate', style: 'acoustic', key: 'Em', bpm: 64,
    summary: 'Fingerstyle arpeggio pattern in Em that lasts long enough to feel like a real piece.',
    goals: ['Thumb stays steady on the bass.', 'Fingers stay even.', 'Pattern can loop.'],
    steps: ['Thumb on low E, fingers on G-B-high E.', 'Repeat four times.', 'Move to C and back.'],
    notes: [
      n(0,0,0.5,'D',null,0,'line','Em'), n(3,0,0.5,'U',null,0,'line'), n(4,0,0.5,'D',null,0,'line'), n(5,0,0.5,'U',null,0,'line'),
      n(4,0,0.5,'D',null,0,'line'), n(3,0,0.5,'U',null,0,'line'),
      n(0,0,0.5,'D',null,1,'line'), n(3,0,0.5,'U',null,1,'line'), n(4,0,0.5,'D',null,1,'line'), n(5,0,0.5,'U',null,1,'line'),
      n(1,3,0.5,'D',null,2,'line','C'), n(3,0,0.5,'U',null,2,'line'), n(4,1,0.5,'D',null,2,'line'), n(5,0,0.5,'U',null,2,'line'),
      n(0,0,0.5,'D',null,3,'line','Em'), n(3,0,0.5,'U',null,3,'line'), n(4,0,0.5,'D',null,3,'line'), n(5,0,0.5,'U',null,3,'line')
    ]
  }),
  L({
    id: 'learn-pent-phrase',
    title: '30. Am pentatonic phrase with hammer and pull (longer solo idea)',
    level: 'intermediate', style: 'lead', key: 'Am', bpm: 72,
    summary: 'A solo phrase in the Am pentatonic box using hammers and pulls. Longer than a scale run.',
    goals: ['One pick per string where marked.', 'Hammer volume matches pick.', 'Resolves to the root.'],
    steps: ['Ascend with hammers.', 'Descend with pulls.', 'Land on the A.', 'Slow down if hammers are quiet.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line'), n(0,8,0.5,'D',['H'],0,'line'),
      n(1,5,0.5,'D',null,0,'line'), n(1,7,0.5,'D',['H'],0,'line'),
      n(2,5,0.5,'D',null,1,'line'), n(2,7,0.5,'D',['H'],1,'line'),
      n(3,5,0.5,'D',null,1,'line'), n(3,7,0.5,'D',['H'],1,'line'),
      n(4,5,0.5,'D',null,2,'line'), n(4,8,0.5,'D',['H'],2,'line'),
      n(5,5,1,'D',null,2,'line'),
      n(5,8,0.5,'U',['P'],3,'line'), n(5,5,0.5,'D',null,3,'line'),
      n(4,8,0.5,'U',['P'],3,'line'), n(4,5,0.5,'D',null,3,'line'),
      n(3,7,0.5,'U',['P'],4,'line'), n(3,5,0.5,'D',null,4,'line'),
      n(2,7,0.5,'U',['P'],4,'line'), n(2,5,1,'D',null,4,'line'),
      n(1,5,0.5,'D',null,5,'line'), n(0,5,1,'D',null,5,'line')
    ]
  }),
  // ===== LONGER SONG-STYLE ETUDES =====
  L({
    id: 'learn-g-strum-song',
    title: '32. G-C-D full verse strum (song length)',
    level: 'entry', style: 'rhythm', key: 'G', bpm: 78, chords: ['G','C','D'],
    summary: 'A full verse-length strumming pattern over G-C-D. Right hand stays continuous for the whole section.',
    goals: ['Right hand never stops.', 'Chord changes land on beat 1.', 'Muted strums stay short and even.'],
    steps: ['Down on the numbers, up on the &.', 'G for two bars, C for two, D for two, back to G.', 'Count out loud the first time.', 'Loop it and keep the groove.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 0.5))
      .concat([n(0,3,0.5,'U',null,0,'line'), n(0,3,0.5,'D',null,0,'line'), n(0,3,0.5,'U',null,0,'line')])
      .concat(chord(1, 'G', [3,2,0,0,0,3], 0.5))
      .concat([n(0,3,0.5,'U',null,1,'line'), n(0,3,0.5,'D',null,1,'line'), n(0,3,0.5,'U',null,1,'line')])
      .concat(chord(2, 'C', [null,3,2,0,1,0], 0.5))
      .concat([n(1,3,0.5,'U',null,2,'line'), n(1,3,0.5,'D',null,2,'line'), n(1,3,0.5,'U',null,2,'line')])
      .concat(chord(3, 'C', [null,3,2,0,1,0], 0.5))
      .concat([n(1,3,0.5,'U',null,3,'line'), n(1,3,0.5,'D',null,3,'line'), n(1,3,0.5,'U',null,3,'line')])
      .concat(chord(4, 'D', [null,null,0,2,3,2], 0.5))
      .concat([n(2,0,0.5,'U',null,4,'line'), n(2,0,0.5,'D',null,4,'line'), n(2,0,0.5,'U',null,4,'line')])
      .concat(chord(5, 'D', [null,null,0,2,3,2], 0.5))
      .concat([n(2,0,0.5,'U',null,5,'line'), n(2,0,0.5,'D',null,5,'line'), n(2,0,1,'U',null,5,'line')])
      .concat(chord(6, 'G', [3,2,0,0,0,3], 0.5))
      .concat([n(0,3,0.5,'U',null,6,'line'), n(0,3,0.5,'D',null,6,'line'), n(0,3,1,'U',null,6,'line')])
  }),
  L({
    id: 'learn-em-finger-song',
    title: '33. Em fingerstyle verse — with phrasing (Nothing Else Matters style)',
    level: 'intermediate', style: 'acoustic', key: 'Em', bpm: 62,
    summary: 'A fingerstyle verse with longer held notes and a slight pause so it breathes like a real song instead of a straight run.',
    goals: ['Thumb stays steady.', 'Longer notes are held.', 'The pause before the return is felt.', 'Phrase can loop.'],
    steps: ['Play the Em arpeggio and hold the last high note.', 'Move to C and hold.', 'Short rest.', 'Return to Em and hold the final note.'],
    notes: [
      n(0,0,0.5,'D',null,0,'line','Em'), n(3,0,0.5,'U',null,0,'line'), n(4,0,0.5,'D',null,0,'line'), n(5,0,1,'U',null,0,'line'),
      n(4,0,0.5,'D',null,0,'line'), n(3,0,0.5,'U',null,0,'line'), n(0,0,0.5,'D',null,0,'line'), n(5,0,1.5,'U',null,0,'line'),
      n(1,3,0.5,'D',null,1,'line','C'), n(3,0,0.5,'U',null,1,'line'), n(4,1,0.5,'D',null,1,'line'), n(5,0,1,'U',null,1,'line'),
      n(4,1,0.5,'D',null,1,'line'), n(3,0,0.5,'U',null,1,'line'), n(1,3,0.5,'D',null,1,'line'), n(5,0,2,'U',null,1,'line'),
      n(0,0,0.5,'D',null,2,'line','Em'), n(3,0,0.5,'U',null,2,'line'), n(4,0,0.5,'D',null,2,'line'), n(5,0,0.5,'U',null,2,'line'),
      n(4,0,0.5,'D',null,2,'line'), n(3,0,0.5,'U',null,2,'line'), n(0,0,0.5,'D',null,2,'line'), n(5,0,2,'U',['~'],2,'line')
    ]
  }),
  L({
    id: 'learn-am-lead-phrase',
    title: '34. Am lead phrase with bends and vibrato (solo length)',
    level: 'intermediate', style: 'lead', key: 'Am', bpm: 70,
    summary: 'A longer solo phrase in Am that uses bends, vibrato, and slides. Feels like a short solo section.',
    goals: ['Bend reaches the target pitch.', 'Vibrato is even.', 'Phrase resolves cleanly.'],
    steps: ['Play the ascending line with a bend at the top.', 'Add vibrato on the long note.', 'Slide down and resolve to the root.', 'Repeat and keep the phrasing musical.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line'), n(0,7,0.5,'D',null,0,'line'), n(0,8,0.5,'D',['B'],0,'line'),
      n(1,5,0.5,'D',null,1,'line'), n(1,7,0.5,'D',null,1,'line'), n(1,8,0.5,'D',['B'],1,'line'),
      n(2,5,0.5,'D',null,2,'line'), n(2,7,0.5,'D',null,2,'line'), n(2,9,1,'D',['~'],2,'line'),
      n(3,5,0.5,'D',null,3,'line'), n(3,7,0.5,'D',['S'],3,'line'), n(3,5,0.5,'D',null,3,'line'),
      n(4,5,0.5,'D',null,4,'line'), n(4,7,0.5,'D',null,4,'line'), n(4,8,0.5,'D',['~'],4,'line'),
      n(5,5,1,'D',null,5,'line'), n(5,8,0.5,'U',['P'],5,'line'), n(5,5,0.5,'D',null,5,'line'),
      n(4,5,0.5,'D',null,6,'line'), n(3,5,0.5,'D',null,6,'line'), n(2,5,1,'D',null,6,'line'),
      n(1,5,0.5,'D',null,7,'line'), n(0,5,1.5,'D',['~'],7,'line')
    ]
  }),
  L({
    id: 'learn-power-groove',
    title: '35. Power chord groove (rock verse length)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 88,
    summary: 'A longer power-chord groove in E that can serve as a verse. Palm muting keeps it tight.',
    goals: ['Palm mute stays consistent.', 'Power chords are clean.', 'Groove can loop.'],
    steps: ['E5 for two bars, A5 for one, back to E5.', 'Keep the right hand tight.', 'Accent the downbeats.', 'Loop it and stay in the pocket.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','E5'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'U',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(1,2,0.5,'D',['PM'],1,'line'), n(0,0,0.5,'U',['PM'],1,'line'), n(1,2,0.5,'D',['PM'],1,'line'),
      n(0,5,0.5,'D',['PM'],2,'line','A5'), n(1,7,0.5,'D',['PM'],2,'line'), n(0,5,0.5,'U',['PM'],2,'line'), n(1,7,0.5,'D',['PM'],2,'line'),
      n(0,0,0.5,'D',['PM'],3,'line','E5'), n(1,2,0.5,'D',['PM'],3,'line'), n(0,0,0.5,'U',['PM'],3,'line'), n(1,2,1,'D',['PM'],3,'line')
    ]
  }),
  // ===== SONG-STYLE RIFFS =====
  L({
    id: 'learn-smoke-on-the-water',
    title: '36. Smoke on the Water — full verse riff + variation (Deep Purple)',
    level: 'entry', style: 'rhythm', key: 'G', bpm: 88,
    summary: 'The classic riff played twice, then a higher variation, then back. Long enough to feel like a real section of the song.',
    goals: ['Play the main riff clean twice.', 'Hit the higher variation without rushing.', 'Return to the main riff in time.', 'Palm mute lightly if the open strings ring too much.'],
    steps: ['Main riff on G string: 0-3-5-0-3-6-5, rest, 0-3-5-3-0.', 'Repeat the main riff.', 'Higher variation on D string.', 'Back to the main riff and hold the last note.', 'Loop the whole section.'],
    notes: [
      n(2,0,0.5,'D',null,0,'line','Main'), n(2,3,0.5,'D',null,0,'line'), n(2,5,0.5,'D',null,0,'line'),
      n(2,0,0.5,'D',null,0,'line'), n(2,3,0.5,'D',null,0,'line'), n(2,6,0.5,'D',null,0,'line'), n(2,5,1,'D',null,0,'line'),
      n(2,0,0.5,'D',null,1,'line'), n(2,3,0.5,'D',null,1,'line'), n(2,5,0.5,'D',null,1,'line'),
      n(2,3,0.5,'D',null,1,'line'), n(2,0,1.5,'D',null,1,'line'),
      n(2,0,0.5,'D',null,2,'line','Repeat'), n(2,3,0.5,'D',null,2,'line'), n(2,5,0.5,'D',null,2,'line'),
      n(2,0,0.5,'D',null,2,'line'), n(2,3,0.5,'D',null,2,'line'), n(2,6,0.5,'D',null,2,'line'), n(2,5,1,'D',null,2,'line'),
      n(3,0,0.5,'D',null,3,'line','Higher'), n(3,2,0.5,'D',null,3,'line'), n(3,4,0.5,'D',null,3,'line'),
      n(3,0,0.5,'D',null,3,'line'), n(3,2,0.5,'D',null,3,'line'), n(3,5,0.5,'D',null,3,'line'), n(3,4,1,'D',null,3,'line'),
      n(2,0,0.5,'D',null,4,'line','Back'), n(2,3,0.5,'D',null,4,'line'), n(2,5,0.5,'D',null,4,'line'),
      n(2,3,0.5,'D',null,4,'line'), n(2,0,2,'D',null,4,'line')
    ]
  }),
  L({
    id: 'learn-crazy-train',
    title: '37. Crazy Train — full riff section (Ozzy / Randy Rhoads)',
    level: 'intermediate', style: 'lead', key: 'F#m', bpm: 96,
    summary: 'The bouncing riff played twice, then the higher answer, then a short turnaround. Long enough to practice as a real section.',
    goals: ['Play the low riff clean twice.', 'Hit the A-string answer in time.', 'Turnaround resolves to the open low E.', 'Palm mute stays light and even.'],
    steps: ['Low E: 0-2-3-2 four times.', 'A string answer: 0-2-3-2.', 'Turnaround back to open E.', 'Loop the whole section.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','Low'), n(0,2,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'), n(0,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,2,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'), n(0,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(0,2,0.5,'D',['PM'],1,'line'), n(0,3,0.5,'D',['PM'],1,'line'), n(0,2,0.5,'D',['PM'],1,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(0,2,0.5,'D',['PM'],1,'line'), n(0,3,0.5,'D',['PM'],1,'line'), n(0,2,0.5,'D',['PM'],1,'line'),
      n(1,0,0.5,'D',null,2,'line','Answer'), n(1,2,0.5,'D',null,2,'line'), n(1,3,0.5,'D',null,2,'line'), n(1,2,0.5,'D',null,2,'line'),
      n(1,0,0.5,'D',null,2,'line'), n(1,2,0.5,'D',null,2,'line'), n(1,3,0.5,'D',null,2,'line'), n(1,5,0.5,'D',null,2,'line'),
      n(0,0,0.5,'D',['PM'],3,'line','Turn'), n(0,2,0.5,'D',['PM'],3,'line'), n(0,0,1,'D',['PM'],3,'line')
    ]
  }),
  L({
    id: 'learn-paranoid',
    title: '38. Paranoid riff (Black Sabbath)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 100,
    summary: 'The driving single-note riff. Play it with a slight palm mute and a steady downstroke.',
    goals: ['Clean single notes on the low E.', 'Even rhythm.', 'Palm mute stays consistent.'],
    steps: ['Low E: 0-0-3-5-3-0-3-5.', 'Repeat.', 'Add a little palm mute.', 'Keep the right hand moving.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'), n(0,5,0.5,'D',['PM'],0,'line'),
      n(0,3,0.5,'D',['PM'],1,'line'), n(0,0,0.5,'D',['PM'],1,'line'), n(0,3,0.5,'D',['PM'],1,'line'), n(0,5,0.5,'D',['PM'],1,'line'),
      n(0,0,0.5,'D',['PM'],2,'line'), n(0,3,0.5,'D',['PM'],2,'line'), n(0,5,0.5,'D',['PM'],2,'line'), n(0,3,1,'D',['PM'],2,'line')
    ]
  }),
  L({
    id: 'learn-jump',
    title: '39. Jump synth riff on guitar (Van Halen)',
    level: 'intermediate', style: 'lead', key: 'C', bpm: 92,
    summary: 'The famous keyboard riff played on the high strings. Use a clean tone and even eighth notes.',
    goals: ['High E and B string jumps.', 'Even rhythm.', 'Light touch.'],
    steps: ['High E: 8-10-8-7-5.', 'B string answer.', 'Repeat the phrase.', 'Keep it bouncy.'],
    notes: [
      n(5,8,0.5,'D',null,0,'line'), n(5,10,0.5,'D',null,0,'line'), n(5,8,0.5,'D',null,0,'line'), n(5,7,0.5,'D',null,0,'line'),
      n(5,5,0.5,'D',null,1,'line'), n(4,5,0.5,'D',null,1,'line'), n(4,7,0.5,'D',null,1,'line'), n(5,8,1,'D',null,1,'line'),
      n(5,8,0.5,'D',null,2,'line'), n(5,10,0.5,'D',null,2,'line'), n(5,8,0.5,'D',null,2,'line'), n(5,5,1,'D',null,2,'line')
    ]
  }),
  L({
    id: 'learn-rock-you',
    title: '40. Rock You Like a Hurricane riff (Scorpions)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 94,
    summary: 'The power-chord and single-note riff. Mix palm-muted chugs with open notes.',
    goals: ['E5 power chord stays tight.', 'Single notes cut through.', 'Groove stays even.'],
    steps: ['E5 chug, then the single-note answer.', 'Repeat.', 'Accent the first beat.', 'Palm mute the power chords.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','E5'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'U',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',null,1,'line'), n(0,2,0.5,'D',null,1,'line'), n(0,3,0.5,'D',null,1,'line'), n(0,2,0.5,'D',null,1,'line'),
      n(0,0,0.5,'D',['PM'],2,'line'), n(1,2,0.5,'D',['PM'],2,'line'), n(0,0,1,'D',['PM'],2,'line')
    ]
  }),
  L({
    id: 'learn-ace-of-spades',
    title: '41. Ace of Spades main riff (Motörhead)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 110,
    summary: 'Fast power-chord riff. Keep the right hand tight and the palm mute consistent.',
    goals: ['E5 and A5 power chords.', 'Even sixteenth feel.', 'Palm mute stays tight.'],
    steps: ['E5 chug for a bar.', 'Move to A5.', 'Back to E5.', 'Keep the speed even.'],
    notes: [
      n(0,0,0.25,'D',['PM'],0,'line'), n(1,2,0.25,'D',['PM'],0,'line'), n(0,0,0.25,'D',['PM'],0,'line'), n(1,2,0.25,'D',['PM'],0,'line'),
      n(0,0,0.25,'D',['PM'],1,'line'), n(1,2,0.25,'D',['PM'],1,'line'), n(0,0,0.25,'D',['PM'],1,'line'), n(1,2,0.25,'D',['PM'],1,'line'),
      n(0,5,0.25,'D',['PM'],2,'line'), n(1,7,0.25,'D',['PM'],2,'line'), n(0,5,0.25,'D',['PM'],2,'line'), n(1,7,0.5,'D',['PM'],2,'line')
    ]
  }),
  L({
    id: 'learn-message-bottle',
    title: '42. Message in a Bottle riff (The Police)',
    level: 'intermediate', style: 'lead', key: 'C#m', bpm: 84,
    summary: 'The suspended chord arpeggio. Play it clean with a light touch and even eighth notes.',
    goals: ['Clean arpeggio.', 'Even rhythm.', 'Chord shapes stay clear.'],
    steps: ['Play the C#m7sus2 shape as an arpeggio.', 'Move to the next chord.', 'Keep the right hand soft.', 'Loop the phrase.'],
    notes: [
      n(0,9,0.5,'D',null,0,'line'), n(1,11,0.5,'U',null,0,'line'), n(2,9,0.5,'D',null,0,'line'), n(3,11,0.5,'U',null,0,'line'),
      n(4,9,0.5,'D',null,1,'line'), n(5,9,0.5,'U',null,1,'line'), n(4,11,0.5,'D',null,1,'line'), n(5,9,1,'U',null,1,'line'),
      n(0,7,0.5,'D',null,2,'line'), n(1,9,0.5,'U',null,2,'line'), n(2,7,0.5,'D',null,2,'line'), n(3,9,1,'U',null,2,'line')
    ]
  }),
  L({
    id: 'learn-losing-religion',
    title: '43. Losing My Religion mandolin riff on guitar (R.E.M.)',
    level: 'intermediate', style: 'acoustic', key: 'Em', bpm: 78,
    summary: 'The repeating mandolin-style figure. Play it with a light fingerstyle or soft pick.',
    goals: ['Even eighth notes.', 'Clean open strings.', 'Phrase can loop.'],
    steps: ['High E and B string pattern.', 'Repeat the figure.', 'Keep the volume soft.', 'Accent the first note lightly.'],
    notes: [
      n(5,0,0.5,'D',null,0,'line'), n(4,0,0.5,'U',null,0,'line'), n(5,2,0.5,'D',null,0,'line'), n(4,0,0.5,'U',null,0,'line'),
      n(5,0,0.5,'D',null,1,'line'), n(4,2,0.5,'U',null,1,'line'), n(5,0,0.5,'D',null,1,'line'), n(4,0,0.5,'U',null,1,'line'),
      n(5,0,0.5,'D',null,2,'line'), n(4,0,0.5,'U',null,2,'line'), n(5,3,0.5,'D',null,2,'line'), n(4,0,1,'U',null,2,'line')
    ]
  }),
  L({
    id: 'learn-money-floyd',
    title: '44. Money bass riff on guitar (Pink Floyd)',
    level: 'intermediate', style: 'rhythm', key: 'Bm', bpm: 76,
    summary: 'The 7/4 bass line played on the low strings. Count the odd meter carefully.',
    goals: ['7/4 feel.', 'Even notes.', 'Palm mute lightly.'],
    steps: ['Low E: 0-0-0-2-0-2-0.', 'Count 1 2 3 4 5 6 7.', 'Repeat.', 'Keep the groove steady.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'),
      n(0,2,0.5,'D',['PM'],1,'line'), n(0,0,0.5,'D',['PM'],1,'line'), n(0,2,0.5,'D',['PM'],1,'line'), n(0,0,1,'D',['PM'],1,'line')
    ]
  }),
  L({
    id: 'learn-ring-of-fire',
    title: '45. Ring of Fire style (Johnny Cash)',
    level: 'entry', style: 'acoustic', key: 'G', bpm: 80,
    summary: 'Simple open-chord strum with a walking bass feel. Classic country rhythm.',
    goals: ['G-C-D changes are clean.', 'Steady down-up strum.', 'Bass notes land on the beat.'],
    steps: ['G for a bar, C for a bar, D for a bar.', 'Down-up on every beat.', 'Keep the right hand continuous.', 'Sing the melody if you know it.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 1))
      .concat([n(0,3,1,'U',null,0,'line'), n(0,3,1,'D',null,0,'line'), n(0,3,1,'U',null,0,'line')])
      .concat(chord(1, 'C', [null,3,2,0,1,0], 1))
      .concat([n(1,3,1,'U',null,1,'line'), n(1,3,1,'D',null,1,'line'), n(1,3,1,'U',null,1,'line')])
      .concat(chord(2, 'D', [null,null,0,2,3,2], 1))
      .concat([n(2,0,1,'U',null,2,'line'), n(2,0,1,'D',null,2,'line'), n(2,0,1,'U',null,2,'line')])
  }),
  // ===== MORE SONG RIFFS BY GENRE =====
  // --- Classic / Hard Rock ---
  L({
    id: 'learn-doctor-feelgood',
    title: '46. Doctor Feelgood riff (Mötley Crüe)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 98,
    summary: 'Driving power-chord riff. Palm mute the chugs and let the open notes ring.',
    goals: ['E5 stays tight.', 'Even eighth notes.', 'Palm mute consistent.'],
    steps: ['E5 chug pattern.', 'Move to the higher answer.', 'Keep the right hand moving.', 'Accent the downbeats.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'U',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',null,1,'line'), n(0,3,0.5,'D',null,1,'line'), n(0,5,0.5,'D',null,1,'line'), n(0,3,1,'D',null,1,'line')
    ]
  }),
  L({
    id: 'learn-mr-crowley',
    title: '47. Mr. Crowley intro style (Ozzy / Randy Rhoads)',
    level: 'advanced', style: 'lead', key: 'Dm', bpm: 72,
    summary: 'Classical-style arpeggio with a dark feel. Play it clean and evenly.',
    goals: ['Even arpeggio.', 'Clean fretting.', 'Phrase resolves.'],
    steps: ['Play the Dm arpeggio shape.', 'Add the higher notes.', 'Keep the volume even.', 'Slow it down if the fingers bunch.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line'), n(1,7,0.5,'U',null,0,'line'), n(2,7,0.5,'D',null,0,'line'), n(3,5,0.5,'U',null,0,'line'),
      n(4,5,0.5,'D',null,1,'line'), n(5,5,0.5,'U',null,1,'line'), n(4,8,0.5,'D',null,1,'line'), n(5,7,1,'U',null,1,'line'),
      n(0,5,0.5,'D',null,2,'line'), n(1,7,0.5,'U',null,2,'line'), n(2,7,1,'D',null,2,'line')
    ]
  }),
  L({
    id: 'learn-sabbath-bloody',
    title: '48. Sabbath Bloody Sabbath riff (Black Sabbath)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 90,
    summary: 'Heavy single-note and power-chord riff. Palm mute the low notes.',
    goals: ['Low E riff stays tight.', 'Power chords are clean.', 'Groove is heavy.'],
    steps: ['Low E: 0-3-5-3-0.', 'Add the E5.', 'Repeat.', 'Keep the palm mute consistent.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'), n(0,5,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(1,2,0.5,'D',['PM'],1,'line'), n(0,0,1,'D',['PM'],1,'line')
    ]
  }),
  L({
    id: 'learn-white-wedding',
    title: '49. White Wedding riff (Billy Idol)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 96,
    summary: 'Punchy power-chord riff with a stop. Keep the right hand tight.',
    goals: ['E5 is clean.', 'Stops are precise.', 'Groove stays even.'],
    steps: ['E5 chug, then a rest.', 'Repeat the pattern.', 'Accent the first hit.', 'Palm mute lightly.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,1,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(1,2,0.5,'D',['PM'],1,'line'), n(0,0,1,'D',['PM'],1,'line')
    ]
  }),
  L({
    id: 'learn-still-loving-you',
    title: '50. Still Loving You ballad riff (Scorpions)',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 64,
    summary: 'Slow, melodic phrase with bends and vibrato. Play it with feeling.',
    goals: ['Bend reaches pitch.', 'Vibrato is even.', 'Phrase is musical.'],
    steps: ['Play the ascending line.', 'Bend on the high note.', 'Add vibrato.', 'Resolve down.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line'), n(0,5,0.5,'D',null,0,'line'), n(0,7,0.5,'D',['B'],0,'line'),
      n(1,5,0.5,'D',null,1,'line'), n(1,7,0.5,'D',null,1,'line'), n(1,8,1,'D',['~'],1,'line'),
      n(2,5,0.5,'D',null,2,'line'), n(2,7,0.5,'D',['S'],2,'line'), n(2,5,1,'D',null,2,'line')
    ]
  }),
  // --- Metal / Thrash ---
  L({
    id: 'learn-number-beast',
    title: '51. Number of the Beast riff (Iron Maiden)',
    level: 'advanced', style: 'lead', key: 'E', bpm: 108,
    summary: 'Galloping riff. The triplet feel is the key. Palm mute the low notes.',
    goals: ['Gallop rhythm is even.', 'Palm mute stays tight.', 'Higher notes cut through.'],
    steps: ['Low E gallop: 0-0-3.', 'Repeat.', 'Add the higher answer.', 'Keep the speed steady.'],
    notes: [
      n(0,0,0.25,'D',['PM'],0,'line'), n(0,0,0.25,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'),
      n(0,0,0.25,'D',['PM'],1,'line'), n(0,0,0.25,'D',['PM'],1,'line'), n(0,3,0.5,'D',['PM'],1,'line'),
      n(0,5,0.5,'D',null,2,'line'), n(0,3,0.5,'D',null,2,'line'), n(0,0,1,'D',['PM'],2,'line')
    ]
  }),
  L({
    id: 'learn-raining-blood',
    title: '52. Raining Blood style tremolo (Slayer)',
    level: 'advanced', style: 'lead', key: 'E', bpm: 120,
    summary: 'Fast single-note tremolo. Keep the right hand relaxed and the notes even.',
    goals: ['Even sixteenth notes.', 'Palm mute light.', 'No tension in the right hand.'],
    steps: ['Low E: 0-0-0-0-3-3-3-3.', 'Repeat.', 'Keep the pick angle consistent.', 'Slow it down if it gets sloppy.'],
    notes: [
      n(0,0,0.25,'D',['PM'],0,'line'), n(0,0,0.25,'D',['PM'],0,'line'), n(0,0,0.25,'D',['PM'],0,'line'), n(0,0,0.25,'D',['PM'],0,'line'),
      n(0,3,0.25,'D',['PM'],1,'line'), n(0,3,0.25,'D',['PM'],1,'line'), n(0,3,0.25,'D',['PM'],1,'line'), n(0,3,0.25,'D',['PM'],1,'line'),
      n(0,5,0.25,'D',['PM'],2,'line'), n(0,5,0.25,'D',['PM'],2,'line'), n(0,0,0.5,'D',['PM'],2,'line')
    ]
  }),
  L({
    id: 'learn-psycho-circus',
    title: '53. Psycho Circus style riff (KISS)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 100,
    summary: 'Heavy power-chord groove with a stop. Keep it tight.',
    goals: ['E5 is clean.', 'Stops are sharp.', 'Groove stays heavy.'],
    steps: ['E5 chug.', 'Rest.', 'Repeat.', 'Accent the first hit.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,1,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(1,2,0.5,'D',['PM'],1,'line'), n(0,5,0.5,'D',['PM'],1,'line'), n(1,7,1,'D',['PM'],1,'line')
    ]
  }),
  // --- Country ---
  L({
    id: 'learn-walk-the-line',
    title: '54. Walk the Line style (Johnny Cash)',
    level: 'entry', style: 'acoustic', key: 'E', bpm: 84,
    summary: 'Boom-chick rhythm with a simple bass walk. Classic country.',
    goals: ['Bass note on the beat.', 'Chord on the off-beat.', 'Steady rhythm.'],
    steps: ['Low E open, then E chord.', 'A open, then A chord.', 'Repeat.', 'Keep the boom-chick even.'],
    notes: [
      n(0,0,1,'D',null,0,'line','E'), n(0,0,0.5,'D',null,0,'line'), n(1,2,0.5,'D',null,0,'line'),
      n(1,0,1,'D',null,1,'line','A'), n(1,0,0.5,'D',null,1,'line'), n(2,2,0.5,'D',null,1,'line'),
      n(0,0,1,'D',null,2,'line'), n(0,0,0.5,'D',null,2,'line'), n(1,2,1,'D',null,2,'line')
    ]
  }),
  L({
    id: 'learn-boy-named-sue',
    title: '55. A Boy Named Sue style (Johnny Cash)',
    level: 'entry', style: 'acoustic', key: 'G', bpm: 80,
    summary: 'Talking-blues strum. Simple G-C-D with a steady rhythm.',
    goals: ['Chord changes are clean.', 'Steady down-up.', 'Rhythm stays even.'],
    steps: ['G for a bar.', 'C for a bar.', 'D for a bar.', 'Keep the right hand continuous.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 1))
      .concat([n(0,3,1,'U',null,0,'line'), n(0,3,1,'D',null,0,'line')])
      .concat(chord(1, 'C', [null,3,2,0,1,0], 1))
      .concat([n(1,3,1,'U',null,1,'line'), n(1,3,1,'D',null,1,'line')])
      .concat(chord(2, 'D', [null,null,0,2,3,2], 1))
      .concat([n(2,0,1,'U',null,2,'line'), n(2,0,1,'D',null,2,'line')])
  }),
  L({
    id: 'learn-stand-by-me',
    title: '56. Stand By Me style (Ben E. King)',
    level: 'entry', style: 'acoustic', key: 'A', bpm: 76,
    summary: 'Simple I-vi-IV-V progression. Soft strum and clean changes.',
    goals: ['A-F#m-D-E changes are smooth.', 'Soft right hand.', 'Even rhythm.'],
    steps: ['A for a bar.', 'F#m for a bar.', 'D for a bar.', 'E for a bar.'],
    notes: []
      .concat(chord(0, 'A', [null,0,2,2,2,0], 1))
      .concat([n(1,0,1,'U',null,0,'line')])
      .concat(chord(1, 'F#m', [2,4,4,2,2,2], 1))
      .concat([n(0,2,1,'U',null,1,'line')])
      .concat(chord(2, 'D', [null,null,0,2,3,2], 1))
      .concat([n(2,0,1,'U',null,2,'line')])
      .concat(chord(3, 'E', [0,2,2,1,0,0], 1))
  }),
  // --- Pop / Alternative ---
  L({
    id: 'learn-when-children-cry',
    title: '57. When the Children Cry style (White Lion)',
    level: 'intermediate', style: 'acoustic', key: 'Em', bpm: 68,
    summary: 'Soft fingerstyle ballad figure. Thumb on the bass, fingers on the higher strings.',
    goals: ['Thumb stays steady.', 'Fingers are even.', 'Phrase can loop.'],
    steps: ['Em arpeggio.', 'Move to C.', 'Back to Em.', 'Keep the volume soft.'],
    notes: [
      n(0,0,0.5,'D',null,0,'line'), n(3,0,0.5,'U',null,0,'line'), n(4,0,0.5,'D',null,0,'line'), n(5,0,0.5,'U',null,0,'line'),
      n(1,3,0.5,'D',null,1,'line'), n(3,0,0.5,'U',null,1,'line'), n(4,1,0.5,'D',null,1,'line'), n(5,0,0.5,'U',null,1,'line'),
      n(0,0,0.5,'D',null,2,'line'), n(3,0,0.5,'U',null,2,'line'), n(4,0,0.5,'D',null,2,'line'), n(5,0,1,'U',null,2,'line')
    ]
  }),
  L({
    id: 'learn-light-my-fire',
    title: '58. Light My Fire organ riff on guitar (The Doors)',
    level: 'intermediate', style: 'lead', key: 'Am', bpm: 82,
    summary: 'The repeating organ figure played on the higher strings. Keep it even and slightly staccato.',
    goals: ['Even eighth notes.', 'Clean fretting.', 'Phrase loops cleanly.'],
    steps: ['High E and B string pattern.', 'Repeat.', 'Keep the touch light.', 'Accent the first note lightly.'],
    notes: [
      n(5,5,0.5,'D',null,0,'line'), n(4,5,0.5,'U',null,0,'line'), n(5,7,0.5,'D',null,0,'line'), n(4,5,0.5,'U',null,0,'line'),
      n(5,5,0.5,'D',null,1,'line'), n(4,7,0.5,'U',null,1,'line'), n(5,5,0.5,'D',null,1,'line'), n(4,5,1,'U',null,1,'line')
    ]
  }),
  L({
    id: 'learn-roadhouse-blues',
    title: '59. Roadhouse Blues riff (The Doors)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 90,
    summary: 'Bluesy single-note riff with a shuffle feel. Palm mute lightly.',
    goals: ['Shuffle feel.', 'Clean single notes.', 'Groove stays loose.'],
    steps: ['Low E: 0-0-3-0-5-3-0.', 'Repeat.', 'Add a little palm mute.', 'Keep the shuffle even.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(0,3,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],1,'line'), n(0,5,0.5,'D',['PM'],1,'line'), n(0,3,0.5,'D',['PM'],1,'line'), n(0,0,1,'D',['PM'],1,'line')
    ]
  }),
  // --- Extra hits ---
  L({
    id: 'learn-sweet-child',
    title: '60. Sweet Child O’ Mine intro style (Guns N’ Roses)',
    level: 'intermediate', style: 'lead', key: 'D', bpm: 86,
    summary: 'The repeating single-note intro. Play it clean and evenly on the higher strings.',
    goals: ['Even eighth notes.', 'Clean fretting.', 'Phrase loops.'],
    steps: ['High E: 12-15-14-12.', 'B string answer.', 'Repeat.', 'Keep the touch light.'],
    notes: [
      n(5,12,0.5,'D',null,0,'line'), n(5,15,0.5,'D',null,0,'line'), n(5,14,0.5,'D',null,0,'line'), n(5,12,0.5,'D',null,0,'line'),
      n(4,12,0.5,'D',null,1,'line'), n(4,15,0.5,'D',null,1,'line'), n(4,14,0.5,'D',null,1,'line'), n(5,12,1,'D',null,1,'line')
    ]
  }),
  L({
    id: 'learn-enter-sandman',
    title: '61. Enter Sandman main riff (Metallica)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 92,
    summary: 'The heavy single-note riff. Palm mute the low notes and let the higher ones ring.',
    goals: ['Low E riff is tight.', 'Palm mute consistent.', 'Groove is heavy.'],
    steps: ['Low E: 0-0-7-5-3-0.', 'Repeat.', 'Add palm mute.', 'Accent the open notes.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(0,7,0.5,'D',['PM'],0,'line'),
      n(0,5,0.5,'D',['PM'],1,'line'), n(0,3,0.5,'D',['PM'],1,'line'), n(0,0,1,'D',['PM'],1,'line')
    ]
  }),
  L({
    id: 'learn-back-in-black',
    title: '62. Back in Black riff (AC/DC)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 94,
    summary: 'The classic power-chord and single-note riff. Keep it tight and punchy.',
    goals: ['E5 is clean.', 'Single notes cut.', 'Groove stays even.'],
    steps: ['E5 chug.', 'Single-note answer.', 'Repeat.', 'Palm mute the power chords.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'U',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',null,1,'line'), n(0,3,0.5,'D',null,1,'line'), n(0,5,0.5,'D',null,1,'line'), n(0,3,1,'D',null,1,'line')
    ]
  }),
  L({
    id: 'learn-sweet-home',
    title: '63. Sweet Home Alabama style (Lynyrd Skynyrd)',
    level: 'intermediate', style: 'rhythm', key: 'D', bpm: 82,
    summary: 'The classic D-C-G progression with a country-rock feel. Steady down-up strum.',
    goals: ['D-C-G changes are clean.', 'Steady rhythm.', 'Right hand continuous.'],
    steps: ['D for a bar.', 'C for a bar.', 'G for a bar.', 'Keep the strum even.'],
    notes: []
      .concat(chord(0, 'D', [null,null,0,2,3,2], 1))
      .concat([n(2,0,1,'U',null,0,'line'), n(2,0,1,'D',null,0,'line')])
      .concat(chord(1, 'C', [null,3,2,0,1,0], 1))
      .concat([n(1,3,1,'U',null,1,'line'), n(1,3,1,'D',null,1,'line')])
      .concat(chord(2, 'G', [3,2,0,0,0,3], 1))
      .concat([n(0,3,1,'U',null,2,'line'), n(0,3,1,'D',null,2,'line')])
  }),
  L({
    id: 'learn-hotel-california',
    title: '64. Hotel California progression style (Eagles)',
    level: 'intermediate', style: 'acoustic', key: 'Bm', bpm: 74,
    summary: 'The famous minor progression. Soft strum and clean chord changes.',
    goals: ['Bm-F#-A-E changes are smooth.', 'Soft right hand.', 'Even rhythm.'],
    steps: ['Bm for a bar.', 'F# for a bar.', 'A for a bar.', 'E for a bar.'],
    notes: []
      .concat(chord(0, 'Bm', [null,2,4,4,3,2], 1))
      .concat([n(1,2,1,'U',null,0,'line')])
      .concat(chord(1, 'F#', [2,4,4,3,2,2], 1))
      .concat([n(0,2,1,'U',null,1,'line')])
      .concat(chord(2, 'A', [null,0,2,2,2,0], 1))
      .concat([n(1,0,1,'U',null,2,'line')])
      .concat(chord(3, 'E', [0,2,2,1,0,0], 1))
  }),
  L({
    id: 'learn-rock-etude-1',
    title: '65. Rock etude — verse + chorus (E-A-D power chords + single notes)',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 90,
    summary: 'A full verse of palm-muted power chords followed by a single-note chorus figure. Long enough to practice as a real song section.',
    goals: ['Verse power chords stay tight.', 'Chorus single notes are clean.', 'Transition between sections is in time.', 'Palm mute only on the verse.'],
    steps: ['Verse: E5-A5-E5-D5, two bars each.', 'Chorus: single-note figure on low E.', 'Back to the verse.', 'Loop the whole thing.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','E5'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'U',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],0,'line'), n(1,2,0.5,'D',['PM'],0,'line'), n(0,0,0.5,'U',['PM'],0,'line'), n(1,2,1,'D',['PM'],0,'line'),
      n(0,5,0.5,'D',['PM'],1,'line','A5'), n(1,7,0.5,'D',['PM'],1,'line'), n(0,5,0.5,'U',['PM'],1,'line'), n(1,7,0.5,'D',['PM'],1,'line'),
      n(0,5,0.5,'D',['PM'],1,'line'), n(1,7,0.5,'D',['PM'],1,'line'), n(0,5,0.5,'U',['PM'],1,'line'), n(1,7,1,'D',['PM'],1,'line'),
      n(0,0,0.5,'D',['PM'],2,'line','E5'), n(1,2,0.5,'D',['PM'],2,'line'), n(0,0,0.5,'U',['PM'],2,'line'), n(1,2,0.5,'D',['PM'],2,'line'),
      n(0,10,0.5,'D',['PM'],3,'line','D5'), n(1,12,0.5,'D',['PM'],3,'line'), n(0,10,0.5,'U',['PM'],3,'line'), n(1,12,1,'D',['PM'],3,'line'),
      n(0,0,0.5,'D',null,4,'line','Chorus'), n(0,2,0.5,'D',null,4,'line'), n(0,3,0.5,'D',null,4,'line'), n(0,5,0.5,'D',null,4,'line'),
      n(0,3,0.5,'D',null,4,'line'), n(0,2,0.5,'D',null,4,'line'), n(0,0,1,'D',null,4,'line'),
      n(0,0,0.5,'D',null,5,'line'), n(0,3,0.5,'D',null,5,'line'), n(0,5,0.5,'D',null,5,'line'), n(0,3,0.5,'D',null,5,'line'),
      n(0,2,0.5,'D',null,5,'line'), n(0,0,1.5,'D',null,5,'line')
    ]
  }),
  L({
    id: 'learn-fingerstyle-etude',
    title: '66. Fingerstyle etude — Em-C-G-D verse (Nothing Else Matters style, longer)',
    level: 'intermediate', style: 'acoustic', key: 'Em', bpm: 64,
    summary: 'A full verse of fingerstyle arpeggios. Thumb stays on the bass while the fingers play the higher strings. Long enough to practice independence.',
    goals: ['Thumb stays steady on every bass note.', 'Fingers stay even.', 'Chord changes land on time.', 'Volume stays consistent across the verse.'],
    steps: ['Em arpeggio for two bars.', 'C for two bars.', 'G for two bars.', 'D for two bars.', 'Back to Em.'],
    notes: [
      n(0,0,0.5,'D',null,0,'line','Em'), n(3,0,0.5,'U',null,0,'line'), n(4,0,0.5,'D',null,0,'line'), n(5,0,0.5,'U',null,0,'line'),
      n(4,0,0.5,'D',null,0,'line'), n(3,0,0.5,'U',null,0,'line'), n(0,0,0.5,'D',null,0,'line'), n(3,0,0.5,'U',null,0,'line'),
      n(0,0,0.5,'D',null,1,'line'), n(3,0,0.5,'U',null,1,'line'), n(4,0,0.5,'D',null,1,'line'), n(5,0,0.5,'U',null,1,'line'),
      n(4,0,0.5,'D',null,1,'line'), n(3,0,0.5,'U',null,1,'line'), n(0,0,0.5,'D',null,1,'line'), n(5,0,1,'U',null,1,'line'),
      n(1,3,0.5,'D',null,2,'line','C'), n(3,0,0.5,'U',null,2,'line'), n(4,1,0.5,'D',null,2,'line'), n(5,0,0.5,'U',null,2,'line'),
      n(4,1,0.5,'D',null,2,'line'), n(3,0,0.5,'U',null,2,'line'), n(1,3,0.5,'D',null,2,'line'), n(3,0,0.5,'U',null,2,'line'),
      n(0,3,0.5,'D',null,3,'line','G'), n(3,0,0.5,'U',null,3,'line'), n(4,0,0.5,'D',null,3,'line'), n(5,3,0.5,'U',null,3,'line'),
      n(4,0,0.5,'D',null,3,'line'), n(3,0,0.5,'U',null,3,'line'), n(0,3,0.5,'D',null,3,'line'), n(5,3,1,'U',null,3,'line'),
      n(2,0,0.5,'D',null,4,'line','D'), n(3,2,0.5,'U',null,4,'line'), n(4,3,0.5,'D',null,4,'line'), n(5,2,0.5,'U',null,4,'line'),
      n(4,3,0.5,'D',null,4,'line'), n(3,2,0.5,'U',null,4,'line'), n(2,0,0.5,'D',null,4,'line'), n(5,2,1,'U',null,4,'line'),
      n(0,0,0.5,'D',null,5,'line','Em'), n(3,0,0.5,'U',null,5,'line'), n(4,0,0.5,'D',null,5,'line'), n(5,0,1.5,'U',null,5,'line')
    ]
  }),
  // ===== DISTINCT FEEL LESSONS =====
  L({
    id: 'learn-blues-shuffle',
    title: '67. 12-bar blues shuffle (E) — real groove',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 84,
    summary: 'A proper 12-bar blues with a shuffle feel. The swing slider makes it groove. Not a straight riff.',
    goals: ['Shuffle feel on the low strings.', 'Chord changes land on time.', 'Turnaround resolves.', 'Use the swing slider.'],
    steps: ['E7 for 4 bars (shuffle).', 'A7 for 2 bars.', 'E7 for 2 bars.', 'B7-A7-E7 turnaround.', 'Turn the swing slider up.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','E7'), n(0,2,0.5,'U',['PM'],0,'line'), n(0,0,0.5,'D',['PM'],0,'line'), n(0,2,0.5,'U',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,2,0.5,'U',['PM'],0,'line'), n(0,0,1,'D',['PM'],0,'line'),
      n(1,0,0.5,'D',['PM'],1,'line','A7'), n(1,2,0.5,'U',['PM'],1,'line'), n(1,0,0.5,'D',['PM'],1,'line'), n(1,2,1,'U',['PM'],1,'line'),
      n(0,0,0.5,'D',['PM'],2,'line','E7'), n(0,2,0.5,'U',['PM'],2,'line'), n(0,0,1,'D',['PM'],2,'line'),
      n(2,0,0.5,'D',['PM'],3,'line','B7'), n(2,2,0.5,'U',['PM'],3,'line'), n(1,0,0.5,'D',['PM'],3,'line'), n(0,0,1,'D',['PM'],3,'line')
    ]
  }),
  L({
    id: 'learn-funk-scratch',
    title: '68. Funk scratch groove (E9) — rhythmic mutes',
    level: 'intermediate', style: 'rhythm', key: 'E', bpm: 96,
    summary: 'Muted scratches and open chords. The feel comes from the silence between hits, not from playing more notes.',
    goals: ['Mutes are short and percussive.', 'Open chords ring.', 'Space is part of the groove.', 'Right hand stays loose.'],
    steps: ['Muted scratch on the beat.', 'Open E9 on the &.', 'Repeat.', 'Leave the rests empty.'],
    notes: [
      n(0,0,0.25,'D',['PM'],0,'line','scratch'), n(1,2,0.25,'D',['PM'],0,'line'), n(0,0,0.5,'D',null,0,'line','E9'),
      n(0,0,0.25,'D',['PM'],1,'line'), n(1,2,0.25,'D',['PM'],1,'line'), n(0,0,0.5,'D',null,1,'line'),
      n(0,0,0.25,'D',['PM'],2,'line'), n(1,2,0.25,'D',['PM'],2,'line'), n(0,0,0.25,'D',['PM'],2,'line'), n(0,0,0.75,'D',null,2,'line')
    ]
  }),
  L({
    id: 'learn-country-boom',
    title: '69. Country boom-chick (G) — bass then chord',
    level: 'entry', style: 'acoustic', key: 'G', bpm: 80,
    summary: 'Classic country rhythm: bass note on the beat, chord on the off-beat. Completely different from rock strumming.',
    goals: ['Bass note is clear.', 'Chord is light.', 'Alternation stays even.', 'Can switch chords without breaking the boom-chick.'],
    steps: ['Low G bass, then G chord.', 'Low C bass, then C chord.', 'Repeat.', 'Keep the bass louder than the chord.'],
    notes: [
      n(0,3,1,'D',null,0,'line','G bass'), n(0,3,0.5,'D',null,0,'line'), n(1,2,0.5,'D',null,0,'line'), n(2,0,0.5,'D',null,0,'line'),
      n(1,3,1,'D',null,1,'line','C bass'), n(1,3,0.5,'D',null,1,'line'), n(2,2,0.5,'D',null,1,'line'), n(3,0,0.5,'D',null,1,'line'),
      n(0,3,1,'D',null,2,'line'), n(0,3,0.5,'D',null,2,'line'), n(1,2,0.5,'D',null,2,'line'), n(5,3,1,'D',null,2,'line')
    ]
  }),
  L({
    id: 'learn-metal-gallop',
    title: '70. Metal gallop (E) — triplet chug',
    level: 'advanced', style: 'rhythm', key: 'E', bpm: 110,
    summary: 'The classic gallop rhythm. Completely different timing from straight eighths. Palm mute is essential.',
    goals: ['Gallop is even (long-short-short).', 'Palm mute stays tight.', 'Can switch to A5 without losing the gallop.', 'Right hand stays relaxed at speed.'],
    steps: ['E gallop: 0-0-3.', 'Repeat.', 'Move to A5 gallop.', 'Back to E.'],
    notes: [
      n(0,0,0.5,'D',['PM'],0,'line','E'), n(0,0,0.25,'D',['PM'],0,'line'), n(0,3,0.25,'D',['PM'],0,'line'),
      n(0,0,0.5,'D',['PM'],0,'line'), n(0,0,0.25,'D',['PM'],0,'line'), n(0,3,0.25,'D',['PM'],0,'line'),
      n(0,5,0.5,'D',['PM'],1,'line','A'), n(0,5,0.25,'D',['PM'],1,'line'), n(1,7,0.25,'D',['PM'],1,'line'),
      n(0,0,0.5,'D',['PM'],2,'line'), n(0,0,0.25,'D',['PM'],2,'line'), n(0,3,0.5,'D',['PM'],2,'line')
    ]
  }),
  L({
    id: 'learn-open-finale-walks',
    title: '71. Open-chord finale: G C D with bass walks',
    level: 'intermediate', style: 'acoustic', key: 'G', bpm: 76,
    summary: 'Play the open G, C, and D chords, then walk the bass between them so the changes feel connected instead of jumping. This is the classic open-chord capstone.',
    goals: ['G, C, and D are clean.', 'Bass walk from G to C is smooth.', 'Bass walk from C to D is smooth.', 'The whole progression can loop without stopping.'],
    steps: ['Strum G for a bar.', 'Walk G-A-B into C.', 'Strum C.', 'Walk C-D into D.', 'Strum D and resolve back to G.', 'Loop it.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 1))
      .concat([n(0,3,0.5,'D',null,0,'line'), n(0,3,0.5,'U',null,0,'line'), n(0,3,0.5,'D',null,0,'line')])
      .concat([n(0,3,0.5,'D',null,1,'line','walk'), n(0,5,0.5,'D',null,1,'line'), n(1,0,0.5,'D',null,1,'line'), n(1,2,0.5,'D',null,1,'line')])
      .concat(chord(2, 'C', [null,3,2,0,1,0], 1))
      .concat([n(1,3,0.5,'D',null,2,'line'), n(1,3,0.5,'U',null,2,'line'), n(1,3,0.5,'D',null,2,'line')])
      .concat([n(1,3,0.5,'D',null,3,'line','walk'), n(2,0,0.5,'D',null,3,'line'), n(2,2,0.5,'D',null,3,'line'), n(2,0,0.5,'D',null,3,'line')])
      .concat(chord(4, 'D', [null,null,0,2,3,2], 1))
      .concat([n(2,0,0.5,'D',null,4,'line'), n(2,0,0.5,'U',null,4,'line'), n(0,3,1,'D',null,4,'line','G')])
  }),

  L({
    id: 'learn-melodic-minor',
    title: 'Melodic minor scale — two octaves',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 70,
    summary: 'Full two-octave melodic minor scale. Major scale with a lowered third. Practice the raised 6th and 7th so they feel natural on the way up.',
    goals: ['Play both octaves cleanly.', 'Hear the major 6th and 7th.', 'Keep shifts smooth.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the 6th and 7th.', 'Repeat slowly.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line','Am mel low'), n(0,7,0.5,'U'), n(1,5,0.5,'D'), n(1,7,0.5,'U'), n(2,4,0.5,'D'), n(2,5,0.5,'U'), n(2,7,0.5,'D'),
      n(3,5,0.5,'U'), n(3,7,0.5,'D'), n(4,5,0.5,'U'), n(4,7,0.5,'D'), n(5,5,0.5,'U'), n(5,7,0.5,'D'),
      n(5,9,0.5,'U'), n(4,8,0.5,'D'), n(4,10,0.5,'U'), n(3,7,0.5,'D'), n(3,9,0.5,'U'), n(2,8,0.5,'D'), n(2,10,0.5,'U'),
      n(2,10,0.5,'D'), n(2,8,0.5,'U'), n(3,9,0.5,'D'), n(3,7,0.5,'U'), n(4,10,0.5,'D'), n(4,8,0.5,'U'), n(5,9,0.5,'D'),
      n(5,7,0.5,'U'), n(4,7,0.5,'D'), n(4,5,0.5,'U'), n(3,7,0.5,'D'), n(3,5,0.5,'U'), n(2,7,0.5,'D'), n(2,5,0.5,'U'), n(2,4,0.5,'D'), n(1,7,0.5,'U'), n(1,5,0.5,'D'), n(0,7,0.5,'U'), n(0,5,1,'D')
    ]
  }),
  L({
    id: 'learn-lydian-dom',
    title: 'Lydian dominant scale — two octaves',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 75,
    summary: 'Full two-octave Lydian dominant scale. Major scale with a raised 4th and lowered 7th. The classic sound over dominant 7#11 chords.',
    goals: ['Hear the #4 clearly.', 'Hear the b7.', 'Play both octaves evenly.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the F# and F natural.', 'Try it over G7#11.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line','G Lyd dom'), n(0,5,0.5,'U'), n(1,2,0.5,'D'), n(1,4,0.5,'U'), n(2,0,0.5,'D'), n(2,2,0.5,'U'), n(2,4,0.5,'D'),
      n(3,1,0.5,'U'), n(3,3,0.5,'D'), n(4,1,0.5,'U'), n(4,3,0.5,'D'), n(5,1,0.5,'U'), n(5,3,0.5,'D'),
      n(5,6,0.5,'U'), n(4,5,0.5,'D'), n(4,7,0.5,'U'), n(3,5,0.5,'D'), n(3,7,0.5,'U'), n(2,5,0.5,'D'), n(2,7,0.5,'U'),
      n(2,7,0.5,'D'), n(2,5,0.5,'U'), n(3,7,0.5,'D'), n(3,5,0.5,'U'), n(4,7,0.5,'D'), n(4,5,0.5,'U'), n(5,6,0.5,'D'),
      n(5,3,0.5,'U'), n(4,3,0.5,'D'), n(4,1,0.5,'U'), n(3,3,0.5,'D'), n(3,1,0.5,'U'), n(2,4,0.5,'D'), n(2,2,0.5,'U'), n(2,0,0.5,'D'), n(1,4,0.5,'U'), n(1,2,0.5,'D'), n(0,5,0.5,'U'), n(0,3,1,'D')
    ]
  }),
  L({
    id: 'learn-altered',
    title: 'Altered scale — two octaves',
    level: 'advanced', style: 'lead', key: 'G', bpm: 70,
    summary: 'Full two-octave altered scale (7th mode of melodic minor). Contains b9, #9, #11, and b13. The classic outside sound over altered dominant chords.',
    goals: ['Hear the altered tensions.', 'Play both octaves cleanly.', 'Feel the resolution potential.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the altered notes.', 'Try it over G7alt.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line','G alt'), n(0,4,0.5,'U'), n(1,1,0.5,'D'), n(1,3,0.5,'U'), n(2,0,0.5,'D'), n(2,2,0.5,'U'), n(2,3,0.5,'D'),
      n(3,1,0.5,'U'), n(3,2,0.5,'D'), n(4,1,0.5,'U'), n(4,2,0.5,'D'), n(5,1,0.5,'U'), n(5,3,0.5,'D'),
      n(5,4,0.5,'U'), n(4,3,0.5,'D'), n(4,5,0.5,'U'), n(3,3,0.5,'D'), n(3,4,0.5,'U'), n(2,4,0.5,'D'), n(2,6,0.5,'U'),
      n(2,6,0.5,'D'), n(2,4,0.5,'U'), n(3,4,0.5,'D'), n(3,3,0.5,'U'), n(4,5,0.5,'D'), n(4,3,0.5,'U'), n(5,4,0.5,'D'),
      n(5,3,0.5,'U'), n(4,2,0.5,'D'), n(4,1,0.5,'U'), n(3,2,0.5,'D'), n(3,1,0.5,'U'), n(2,3,0.5,'D'), n(2,2,0.5,'U'), n(2,0,0.5,'D'), n(1,3,0.5,'U'), n(1,1,0.5,'D'), n(0,4,0.5,'U'), n(0,3,1,'D')
    ]
  }),
  L({
    id: 'learn-locrian-nat2',
    title: 'Locrian natural 2 — two octaves',
    level: 'advanced', style: 'lead', key: 'B', bpm: 65,
    summary: 'Full two-octave Locrian natural 2 scale (6th mode of melodic minor). Better than regular Locrian for half-diminished chords because of the natural 2nd.',
    goals: ['Hear the b5 and natural 2.', 'Play both octaves cleanly.', 'Feel the half-diminished color.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the natural 2 and b5.', 'Try it over Bm7b5.'],
    notes: [
      n(0,7,0.5,'D',null,0,'line','Bm7b5'), n(0,9,0.5,'U'), n(1,5,0.5,'D'), n(1,7,0.5,'U'), n(2,4,0.5,'D'), n(2,5,0.5,'U'), n(2,7,0.5,'D'),
      n(3,5,0.5,'U'), n(3,6,0.5,'D'), n(4,5,0.5,'U'), n(4,7,0.5,'D'), n(5,5,0.5,'U'), n(5,7,0.5,'D'),
      n(5,9,0.5,'U'), n(4,8,0.5,'D'), n(4,10,0.5,'U'), n(3,7,0.5,'D'), n(3,9,0.5,'U'), n(2,8,0.5,'D'), n(2,10,0.5,'U'),
      n(2,10,0.5,'D'), n(2,8,0.5,'U'), n(3,9,0.5,'D'), n(3,7,0.5,'U'), n(4,10,0.5,'D'), n(4,8,0.5,'U'), n(5,9,0.5,'D'),
      n(5,7,0.5,'U'), n(4,7,0.5,'D'), n(4,5,0.5,'U'), n(3,6,0.5,'D'), n(3,5,0.5,'U'), n(2,7,0.5,'D'), n(2,5,0.5,'U'), n(2,4,0.5,'D'), n(1,7,0.5,'U'), n(1,5,0.5,'D'), n(0,9,0.5,'U'), n(0,7,1,'D')
    ]
  }),
  L({
    id: 'learn-lyd-dom-phrase',
    title: 'Lydian dominant phrase over G7#11',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 90,
    summary: 'A longer Lydian dominant phrase that emphasizes the #4 and b7 over a dominant chord. Ends on the root.',
    goals: ['Hear the #4 clearly in the phrase.', 'Keep the rhythm even.', 'Land cleanly on the root.'],
    steps: ['Play the first half.', 'Continue through the second half.', 'Repeat the whole phrase.', 'Try it over G7#11.'],
    notes: [
      n(2,2,0.5,'D',null,0,'line','G Lyd dom phrase'), n(2,4,0.5,'U'), n(3,1,0.5,'D'), n(3,3,0.5,'U'), n(3,1,0.5,'D'), n(2,4,0.5,'U'), n(2,2,0.5,'D'), n(1,4,0.5,'U'),
      n(1,2,0.5,'D'), n(2,2,0.5,'U'), n(2,4,0.5,'D'), n(3,1,0.5,'U'), n(3,3,0.5,'D'), n(4,1,0.5,'U'), n(4,3,0.5,'D'), n(3,3,0.5,'U'),
      n(3,1,0.5,'D'), n(2,4,0.5,'U'), n(2,2,0.5,'D'), n(1,4,0.5,'U'), n(1,2,0.5,'D'), n(0,3,0.5,'U'), n(0,5,0.5,'D'), n(1,2,1,'U')
    ]
  }),

  L({
    id: 'learn-lydian-aug',
    title: 'Lydian augmented scale — two octaves',
    level: 'advanced', style: 'lead', key: 'C', bpm: 70,
    summary: 'Full two-octave Lydian augmented scale. Major scale with raised 4th and raised 5th. Bright, floating sound over major 7#5 chords.',
    goals: ['Hear the #4 and #5 clearly.', 'Play both octaves evenly.', 'Feel the augmented quality.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the F# and G#.', 'Try it over Cmaj7#5.'],
    notes: [
      n(0,8,0.5,'D',null,0,'line','C Lyd aug'), n(0,10,0.5,'U'), n(1,7,0.5,'D'), n(1,9,0.5,'U'), n(2,6,0.5,'D'), n(2,8,0.5,'U'), n(2,9,0.5,'D'),
      n(3,7,0.5,'U'), n(3,9,0.5,'D'), n(4,8,0.5,'U'), n(4,10,0.5,'D'), n(5,7,0.5,'U'), n(5,10,0.5,'D'),
      n(5,12,0.5,'U'), n(4,11,0.5,'D'), n(4,13,0.5,'U'), n(3,10,0.5,'D'), n(3,12,0.5,'U'), n(2,10,0.5,'D'), n(2,12,0.5,'U'),
      n(2,12,0.5,'D'), n(2,10,0.5,'U'), n(3,12,0.5,'D'), n(3,10,0.5,'U'), n(4,13,0.5,'D'), n(4,11,0.5,'U'), n(5,12,0.5,'D'),
      n(5,10,0.5,'U'), n(4,10,0.5,'D'), n(4,8,0.5,'U'), n(3,9,0.5,'D'), n(3,7,0.5,'U'), n(2,9,0.5,'D'), n(2,8,0.5,'U'), n(2,6,0.5,'D'), n(1,9,0.5,'U'), n(1,7,0.5,'D'), n(0,10,0.5,'U'), n(0,8,1,'D')
    ]
  }),
  L({
    id: 'learn-mixo-b6',
    title: 'Mixolydian flat-6 scale — two octaves',
    level: 'intermediate', style: 'lead', key: 'E', bpm: 75,
    summary: 'Full two-octave Mixolydian ♭6 scale. Mixolydian with a lowered 6th. Darker dominant sound, also called Aeolian dominant.',
    goals: ['Hear the b6 and b7.', 'Play both octaves cleanly.', 'Feel the darker dominant color.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the C natural.', 'Try it over E7♭13.'],
    notes: [
      n(0,0,0.5,'D',null,0,'line','E Mixo b6'), n(0,2,0.5,'U'), n(1,0,0.5,'D'), n(1,2,0.5,'U'), n(2,0,0.5,'D'), n(2,1,0.5,'U'), n(2,2,0.5,'D'),
      n(3,0,0.5,'U'), n(3,2,0.5,'D'), n(4,0,0.5,'U'), n(4,2,0.5,'D'), n(5,0,0.5,'U'), n(5,2,0.5,'D'),
      n(5,4,0.5,'U'), n(4,3,0.5,'D'), n(4,5,0.5,'U'), n(3,2,0.5,'D'), n(3,4,0.5,'U'), n(2,3,0.5,'D'), n(2,5,0.5,'U'),
      n(2,5,0.5,'D'), n(2,3,0.5,'U'), n(3,4,0.5,'D'), n(3,2,0.5,'U'), n(4,5,0.5,'D'), n(4,3,0.5,'U'), n(5,4,0.5,'D'),
      n(5,2,0.5,'U'), n(4,2,0.5,'D'), n(4,0,0.5,'U'), n(3,2,0.5,'D'), n(3,0,0.5,'U'), n(2,2,0.5,'D'), n(2,1,0.5,'U'), n(2,0,0.5,'D'), n(1,2,0.5,'U'), n(1,0,0.5,'D'), n(0,2,0.5,'U'), n(0,0,1,'D')
    ]
  }),
  L({
    id: 'learn-dorian-b2',
    title: 'Dorian flat-2 scale — two octaves',
    level: 'advanced', style: 'lead', key: 'B', bpm: 70,
    summary: 'Full two-octave Dorian ♭2 scale. Dorian with a lowered 2nd. Phrygian-like color with a natural 6th. Exotic minor sound.',
    goals: ['Hear the b2 and natural 6.', 'Play both octaves cleanly.', 'Feel the exotic minor color.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Emphasize the C natural and G#.', 'Try it over Bm6 or Bm7.'],
    notes: [
      n(0,7,0.5,'D',null,0,'line','B Dor b2'), n(0,8,0.5,'U'), n(1,5,0.5,'D'), n(1,7,0.5,'U'), n(2,4,0.5,'D'), n(2,5,0.5,'U'), n(2,7,0.5,'D'),
      n(3,5,0.5,'U'), n(3,7,0.5,'D'), n(4,5,0.5,'U'), n(4,7,0.5,'D'), n(5,5,0.5,'U'), n(5,7,0.5,'D'),
      n(5,8,0.5,'U'), n(4,7,0.5,'D'), n(4,9,0.5,'U'), n(3,7,0.5,'D'), n(3,9,0.5,'U'), n(2,7,0.5,'D'), n(2,9,0.5,'U'),
      n(2,9,0.5,'D'), n(2,7,0.5,'U'), n(3,9,0.5,'D'), n(3,7,0.5,'U'), n(4,9,0.5,'D'), n(4,7,0.5,'U'), n(5,8,0.5,'D'),
      n(5,7,0.5,'U'), n(4,7,0.5,'D'), n(4,5,0.5,'U'), n(3,7,0.5,'D'), n(3,5,0.5,'U'), n(2,7,0.5,'D'), n(2,5,0.5,'U'), n(2,4,0.5,'D'), n(1,7,0.5,'U'), n(1,5,0.5,'D'), n(0,8,0.5,'U'), n(0,7,1,'D')
    ]
  })

];

var STYLES = ['lead', 'rhythm', 'acoustic'];
export const LEARN_LESSONS = [
  L({
    id: 'learn-g-walk-finale',
    title: '72. G-C-D open chord finale with bass walks (full section)',
    level: 'intermediate', style: 'acoustic', key: 'G', bpm: 74,
    summary: 'A complete open-chord section: strum G, walk the bass into C, strum C, walk into D, strum D, resolve to G.',
    goals: ['G, C, D shapes are clean.', 'Bass walks connect the chords.', 'The whole section can loop.'],
    steps: ['Strum G.', 'Walk into C.', 'Strum C.', 'Walk into D.', 'Resolve to G.'],
    notes: []
      .concat(chord(0, 'G', [3,2,0,0,0,3], 1))
      .concat([n(0,3,0.5,'D',null,0,'line'), n(0,3,0.5,'U',null,0,'line')])
      .concat([n(0,3,0.5,'D',null,1,'line'), n(0,5,0.5,'D',null,1,'line'), n(1,0,0.5,'D',null,1,'line'), n(1,2,0.5,'D',null,1,'line')])
      .concat(chord(2, 'C', [null,3,2,0,1,0], 1))
      .concat([n(1,3,0.5,'D',null,2,'line'), n(1,3,0.5,'U',null,2,'line')])
      .concat([n(1,3,0.5,'D',null,3,'line'), n(2,0,0.5,'D',null,3,'line'), n(2,2,0.5,'D',null,3,'line')])
      .concat(chord(4, 'D', [null,null,0,2,3,2], 1))
      .concat([n(2,0,0.5,'D',null,4,'line'), n(0,3,1.5,'D',null,4,'line')])
  }),

  // ===== INTERMEDIATE/ADVANCED — Arpeggios, sequences, position connecting =====
  L({
    id: 'learn-maj-arp-pattern1',
    title: 'Major arpeggio pattern 1 — root on low E',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 70,
    summary: 'One of five common major arpeggio shapes. This one starts with the root on the low E string. Play it ascending and descending with alternate picking.',
    goals: ['Play the full pattern cleanly ascending.', 'Descend without rushing.', 'Keep alternate picking even on string skips.'],
    steps: ['Start on low E fret 3 (G).', 'Move across the strings following the shape.', 'Descend the same way.', 'Repeat slowly until the skips feel natural.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line','G maj arp'), n(1,2,0.5,'U'), n(2,0,0.5,'D'), n(3,0,0.5,'U'), n(4,0,0.5,'D'), n(5,3,0.5,'U'),
      n(5,0,0.5,'D'), n(4,0,0.5,'U'), n(3,0,0.5,'D'), n(2,0,0.5,'U'), n(1,2,0.5,'D'), n(0,3,1,'U')
    ]
  }),
  L({
    id: 'learn-min-arp-pattern1',
    title: 'Minor arpeggio pattern 1 — root on low E',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 70,
    summary: 'Minor arpeggio shape with the root on the low E string. Focus on clean fretting and even alternate picking.',
    goals: ['Play the pattern ascending and descending.', 'Keep the tone consistent.', 'Avoid fretting noise on string changes.'],
    steps: ['Start on low E fret 5 (A).', 'Follow the minor shape across.', 'Descend.', 'Repeat at a comfortable tempo.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line','A min arp'), n(1,3,0.5,'U'), n(2,2,0.5,'D'), n(3,2,0.5,'U'), n(4,2,0.5,'D'), n(5,5,0.5,'U'),
      n(5,2,0.5,'D'), n(4,2,0.5,'U'), n(3,2,0.5,'D'), n(2,2,0.5,'U'), n(1,3,0.5,'D'), n(0,5,1,'U')
    ]
  }),
  L({
    id: 'learn-basic-sweep',
    title: 'Basic three-string sweep',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 60,
    summary: 'A simple three-string arpeggio sweep. Use a continuous picking motion across the strings instead of alternate picking.',
    goals: ['Feel the continuous sweep motion.', 'Mute unused strings cleanly.', 'Keep the notes even.'],
    steps: ['Play the three-note shape slowly.', 'Use one continuous down-up or up-down motion.', 'Repeat.', 'Increase speed only after it is clean.'],
    notes: [
      n(2,0,0.5,'D',null,0,'line','Sweep'), n(3,0,0.5,'D'), n(4,0,0.5,'D'),
      n(4,0,0.5,'U'), n(3,0,0.5,'U'), n(2,0,1,'U')
    ]
  }),
  L({
    id: 'learn-position-slide',
    title: 'Connecting positions with a slide',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 80,
    summary: 'Move from one scale position to the next using a slide. This keeps the line connected instead of jumping.',
    goals: ['Slide cleanly into the new position.', 'Continue the line without a break.', 'Land on the target note.'],
    steps: ['Play a short phrase in the lower position.', 'Slide the last note up two frets.', 'Continue the phrase in the new position.', 'Repeat.'],
    notes: [
      n(2,0,0.5,'D',null,0,'line','Slide'), n(2,2,0.5,'U'), n(2,4,0.5,'D'), n(2,6,0.5,'S'),
      n(2,7,0.5,'D'), n(2,9,0.5,'U'), n(2,7,1,'D')
    ]
  }),
  L({
    id: 'learn-three-octave',
    title: 'Three-octave major scale',
    level: 'advanced', style: 'lead', key: 'G', bpm: 70,
    summary: 'A full three-octave major scale that requires shifting position. Practice the shifts so the scale stays even.',
    goals: ['Play all three octaves ascending.', 'Descend cleanly.', 'Keep the shifts smooth.'],
    steps: ['Start in the lower position.', 'Shift when you run out of frets.', 'Complete the three octaves.', 'Descend the same way.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line','3-oct'), n(0,5,0.5,'U'), n(1,2,0.5,'D'), n(1,5,0.5,'U'), n(2,2,0.5,'D'), n(2,4,0.5,'U'),
      n(2,5,0.5,'D'), n(3,2,0.5,'U'), n(3,4,0.5,'D'), n(3,5,0.5,'U'), n(4,3,0.5,'D'), n(4,5,0.5,'U'),
      n(4,7,0.5,'D'), n(5,5,0.5,'U'), n(5,7,1,'D')
    ]
  }),
  L({
    id: 'learn-chromatic-pass',
    title: 'Chromatic passing tones in a major scale',
    level: 'advanced', style: 'lead', key: 'C', bpm: 80,
    summary: 'Add chromatic notes between scale degrees. The extra notes create tension that resolves to the next scale tone.',
    goals: ['Hear the tension of the chromatic note.', 'Resolve it cleanly.', 'Keep the rhythm even.'],
    steps: ['Play the scale slowly.', 'Insert a chromatic note before a target scale degree.', 'Resolve immediately.', 'Repeat in different places.'],
    notes: [
      n(2,1,0.5,'D',null,0,'line','Chromatic'), n(2,2,0.5,'U'), n(2,3,0.5,'D'), n(2,4,0.5,'U'),
      n(3,1,0.5,'D'), n(3,2,0.5,'U'), n(3,3,0.5,'D'), n(3,4,1,'U')
    ]
  }),
  L({
    id: 'learn-key-center',
    title: 'Key center thinking over a ii-V-I',
    level: 'advanced', style: 'lead', key: 'G', bpm: 90,
    summary: 'Group adjacent chords into one key center and improvise with that scale. Over Em7-Am7-D7 the common key is G major.',
    goals: ['Hear the progression as one key.', 'Stay in the G major scale.', 'Land on chord tones when the chords change.'],
    steps: ['Play Em7-Am7-D7 slowly.', 'Improvise only with G major notes.', 'Emphasize the 3rd or 7th of each chord.', 'Repeat.'],
    notes: [
      n(2,5,1,'D',null,0,'line','Key center G'), n(3,4,1,'U'), n(3,5,1,'D'), n(4,3,1,'U'),
      n(4,5,1,'D'), n(5,3,1,'U'), n(5,5,1,'D'), n(4,3,1,'U')
    ]
  }),
  L({
    id: 'learn-modulation-basic',
    title: 'Simple modulation — whole step down',
    level: 'advanced', style: 'lead', key: 'D', bpm: 80,
    summary: 'Move the same progression down a whole step and switch scale patterns in the same position. This is a basic modulation.',
    goals: ['Play the idea in the first key.', 'Shift the pattern down two frets.', 'Keep the shape the same.'],
    steps: ['Play a short phrase in D.', 'Move every note down two frets.', 'Play it again.', 'Hear the key change.'],
    notes: [
      n(2,7,0.5,'D',null,0,'line','Modulate'), n(2,9,0.5,'U'), n(3,7,0.5,'D'), n(3,9,0.5,'U'),
      n(2,5,0.5,'D'), n(2,7,0.5,'U'), n(3,5,0.5,'D'), n(3,7,1,'U')
    ]
  }),
  L({
    id: 'learn-blues-scale-basic',
    title: 'Blues scale — C minor pentatonic plus b5',
    level: 'intermediate', style: 'lead', key: 'C', bpm: 80,
    summary: 'The blues scale is the minor pentatonic with an added lowered fifth. This is the core sound for blues improvisation.',
    goals: ['Play the scale ascending and descending.', 'Hear the b5 clearly.', 'Start and end on the root.'],
    steps: ['Start on C (A string 3rd fret or 8th fret).', 'Add the b5 between the 4th and 5th.', 'Descend.', 'Repeat slowly.'],
    notes: [
      n(1,3,0.5,'D',null,0,'line','C blues'), n(2,0,0.5,'U'), n(2,1,0.5,'D'), n(2,2,0.5,'U'), n(2,3,0.5,'D'),
      n(3,1,0.5,'U'), n(3,3,0.5,'D'), n(4,1,0.5,'U'), n(4,3,0.5,'D'), n(5,1,1,'U')
    ]
  }),
  L({
    id: 'learn-blues-call-response',
    title: 'Blues call and response',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 90,
    summary: 'Play a short phrase that ends away from the tonic, then answer it with a phrase that resolves to the tonic. This is call and response.',
    goals: ['Make the first phrase sound like a question.', 'Resolve the second phrase.', 'Keep both phrases short.'],
    steps: ['Play two measures that end on a non-tonic note.', 'Play two measures that end on the root.', 'Repeat the pair.', 'Try different starting notes.'],
    notes: [
      n(3,5,0.5,'D',null,0,'line','Call'), n(3,7,0.5,'U'), n(4,5,0.5,'D'), n(4,7,1,'U'),
      n(4,5,0.5,'D',null,1,'line','Response'), n(3,5,0.5,'U'), n(3,4,0.5,'D'), n(2,5,1,'U')
    ]
  }),
  L({
    id: 'learn-minor-blues',
    title: 'Minor blues progression and scale',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 80,
    summary: 'A minor blues uses minor i and iv chords. Improvise with the minor pentatonic or blues scale from the tonic.',
    goals: ['Hear the minor quality of the progression.', 'Stay in the minor pentatonic.', 'Resolve to the root.'],
    steps: ['Play Am-Dm-Am.', 'Improvise with A minor pentatonic.', 'Emphasize the root and b3.', 'Repeat.'],
    notes: [
      n(1,0,1,'D',null,0,'line','Minor blues'), n(2,2,1,'U'), n(3,0,1,'D'), n(3,2,1,'U'),
      n(4,0,1,'D'), n(3,2,1,'U'), n(2,2,1,'D'), n(1,0,1,'U')
    ]
  }),
  L({
    id: 'learn-dorian-basic',
    title: 'Dorian scale — minor with raised 6th',
    level: 'advanced', style: 'lead', key: 'D', bpm: 80,
    summary: 'The Dorian scale is a natural minor with a raised sixth. It works well over minor chords when the iv is major or dominant.',
    goals: ['Hear the raised 6th.', 'Play the scale ascending and descending.', 'Use it over a minor i with a major IV.'],
    steps: ['Play D Dorian: D E F G A B C D.', 'Notice the B natural instead of Bb.', 'Improvise over Dm-G.', 'Repeat.'],
    notes: [
      n(2,0,0.5,'D',null,0,'line','D Dorian'), n(2,2,0.5,'U'), n(2,3,0.5,'D'), n(2,5,0.5,'U'),
      n(3,2,0.5,'D'), n(3,4,0.5,'U'), n(3,5,0.5,'D'), n(4,3,0.5,'U'), n(4,5,1,'D')
    ]
  }),
  L({
    id: 'learn-modal-iv-borrow',
    title: 'Modal interchange: major key with borrowed iv',
    level: 'advanced', style: 'rhythm', key: 'C', bpm: 80,
    summary: 'In C major, replace the normal IV (F) with the borrowed iv (Fm) from the parallel minor. This is a classic modal interchange color.',
    goals: ['Hear the difference between F and Fm.', 'Play the progression cleanly.', 'Feel the darker color of the minor iv.'],
    steps: ['Play C–F–C.', 'Switch to C–Fm–C.', 'Strum each chord for two beats.', 'Repeat and listen for the color change.'],
    notes: [
      ...chord(0, 'C', [0,3,2,0,1,0], 2),
      ...chord(1, 'Fm', [1,3,3,1,1,1], 2),
      ...chord(2, 'C', [0,3,2,0,1,0], 2)
    ]
  }),
  L({
    id: 'learn-modal-bVII',
    title: 'Modal interchange: major key with bVII',
    level: 'advanced', style: 'rhythm', key: 'G', bpm: 90,
    summary: 'In G major, add the bVII (F) borrowed from the parallel minor. Common in rock and pop for a strong, anthemic sound.',
    goals: ['Play G–F–C–G.', 'Hear the bVII pull.', 'Keep the rhythm steady.'],
    steps: ['Strum G for two beats.', 'F for two beats.', 'C for two beats.', 'Back to G.'],
    notes: [
      ...chord(0, 'G', [3,2,0,0,0,3], 2),
      ...chord(1, 'F', [1,3,3,2,1,1], 2),
      ...chord(2, 'C', [0,3,2,0,1,0], 2),
      ...chord(3, 'G', [3,2,0,0,0,3], 2)
    ]
  }),
  L({
    id: 'learn-modal-dorian-iv',
    title: 'Dorian color: minor i with major IV',
    level: 'advanced', style: 'lead', key: 'A', bpm: 85,
    summary: 'In A minor, use a major IV (D) instead of the usual minor iv. This creates the brighter Dorian sound.',
    goals: ['Play Am–D–Am.', 'Hear the major IV lift.', 'Improvise with A Dorian notes over it.'],
    steps: ['Strum Am for two bars.', 'D for two bars.', 'Back to Am.', 'Try a short solo using the raised 6th.'],
    notes: [
      ...chord(0, 'Am', [0,0,2,2,1,0], 2),
      ...chord(1, 'D', [0,0,0,2,3,2], 2),
      ...chord(2, 'Am', [0,0,2,2,1,0], 2)
    ]
  }),

  // ===== Seventh arpeggios and Mixolydian =====
  L({
    id: 'learn-maj7-arp',
    title: 'Major seventh arpeggio — full two-octave',
    level: 'intermediate', style: 'lead', key: 'C', bpm: 65,
    summary: 'Full two-octave major seventh arpeggio. Ascend through two octaves, descend, and add a short sequence. Focus on clean fretting and even alternate picking across string skips.',
    goals: ['Play both octaves cleanly.', 'Keep alternate picking even.', 'Hear the major seventh clearly in both ranges.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Add a short sequence on the top.', 'Repeat at a slow tempo.'],
    notes: [
      n(0,8,0.5,'D',null,0,'line','Cmaj7 low'), n(1,7,0.5,'U'), n(2,5,0.5,'D'), n(3,5,0.5,'U'), n(4,5,0.5,'D'), n(5,8,0.5,'U'),
      n(5,12,0.5,'D'), n(4,10,0.5,'U'), n(3,9,0.5,'D'), n(2,8,0.5,'U'), n(1,10,0.5,'D'), n(0,12,0.5,'U'),
      n(0,12,0.5,'D'), n(1,10,0.5,'U'), n(2,8,0.5,'D'), n(3,9,0.5,'U'), n(4,10,0.5,'D'), n(5,12,0.5,'U'),
      n(5,8,0.5,'D'), n(4,5,0.5,'U'), n(3,5,0.5,'D'), n(2,5,0.5,'U'), n(1,7,0.5,'D'), n(0,8,1,'U'),
      n(3,5,0.5,'D',null,1,'line','seq'), n(4,5,0.5,'U'), n(5,8,0.5,'D'), n(4,5,0.5,'U'), n(3,5,0.5,'D'), n(2,5,1,'U')
    ]
  }),
  L({
    id: 'learn-min7-arp',
    title: 'Minor seventh arpeggio — full two-octave',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 65,
    summary: 'Full two-octave minor seventh arpeggio. Ascend, descend, and add a short sequence. Useful for ii and vi chords.',
    goals: ['Cover both octaves.', 'Keep string skips clean.', 'Hear the minor seventh.'],
    steps: ['Ascend the lower octave.', 'Move into the upper octave.', 'Descend both.', 'Play a short sequence.', 'Repeat slowly.'],
    notes: [
      n(0,5,0.5,'D',null,0,'line','Am7 low'), n(1,3,0.5,'U'), n(2,2,0.5,'D'), n(3,2,0.5,'U'), n(4,3,0.5,'D'), n(5,5,0.5,'U'),
      n(5,8,0.5,'D'), n(4,7,0.5,'U'), n(3,5,0.5,'D'), n(2,5,0.5,'U'), n(1,7,0.5,'D'), n(0,8,0.5,'U'),
      n(0,8,0.5,'D'), n(1,7,0.5,'U'), n(2,5,0.5,'D'), n(3,5,0.5,'U'), n(4,7,0.5,'D'), n(5,8,0.5,'U'),
      n(5,5,0.5,'D'), n(4,3,0.5,'U'), n(3,2,0.5,'D'), n(2,2,0.5,'U'), n(1,3,0.5,'D'), n(0,5,1,'U'),
      n(3,2,0.5,'D',null,1,'line','seq'), n(4,3,0.5,'U'), n(5,5,0.5,'D'), n(4,3,0.5,'U'), n(3,2,0.5,'D'), n(2,2,1,'U')
    ]
  }),
  L({
    id: 'learn-dom7-arp',
    title: 'Dominant seventh arpeggio — full two-octave',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 70,
    summary: 'Full two-octave dominant seventh arpeggio. Emphasize the tritone and the b7. Ascend, descend, and add a resolving sequence.',
    goals: ['Hear the b7 and tritone.', 'Play both octaves evenly.', 'Feel the tension and resolution.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Add a short resolving sequence.', 'Repeat.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line','G7 low'), n(1,2,0.5,'U'), n(2,0,0.5,'D'), n(3,0,0.5,'U'), n(4,1,0.5,'D'), n(5,3,0.5,'U'),
      n(5,6,0.5,'D'), n(4,5,0.5,'U'), n(3,3,0.5,'D'), n(2,3,0.5,'U'), n(1,5,0.5,'D'), n(0,7,0.5,'U'),
      n(0,7,0.5,'D'), n(1,5,0.5,'U'), n(2,3,0.5,'D'), n(3,3,0.5,'U'), n(4,5,0.5,'D'), n(5,6,0.5,'U'),
      n(5,3,0.5,'D'), n(4,1,0.5,'U'), n(3,0,0.5,'D'), n(2,0,0.5,'U'), n(1,2,0.5,'D'), n(0,3,1,'U'),
      n(3,0,0.5,'D',null,1,'line','resolve'), n(4,1,0.5,'U'), n(5,3,0.5,'D'), n(4,1,0.5,'U'), n(3,0,0.5,'D'), n(2,0,1,'U')
    ]
  }),
  L({
    id: 'learn-m7b5-arp',
    title: 'Minor seven flat-five arpeggio — full two-octave',
    level: 'advanced', style: 'lead', key: 'B', bpm: 65,
    summary: 'Full two-octave minor seven flat-five (half-diminished) arpeggio. The diminished fifth creates strong tension. Useful as the ii in minor or vii in major.',
    goals: ['Hear the b5 clearly.', 'Play both octaves cleanly.', 'Control the tension.'],
    steps: ['Ascend the lower octave.', 'Move into the upper octave.', 'Descend both.', 'Add a short sequence.', 'Repeat slowly.'],
    notes: [
      n(0,7,0.5,'D',null,0,'line','Bm7b5 low'), n(1,5,0.5,'U'), n(2,3,0.5,'D'), n(3,3,0.5,'U'), n(4,3,0.5,'D'), n(5,7,0.5,'U'),
      n(5,10,0.5,'D'), n(4,8,0.5,'U'), n(3,7,0.5,'D'), n(2,6,0.5,'U'), n(1,8,0.5,'D'), n(0,10,0.5,'U'),
      n(0,10,0.5,'D'), n(1,8,0.5,'U'), n(2,6,0.5,'D'), n(3,7,0.5,'U'), n(4,8,0.5,'D'), n(5,10,0.5,'U'),
      n(5,7,0.5,'D'), n(4,3,0.5,'U'), n(3,3,0.5,'D'), n(2,3,0.5,'U'), n(1,5,0.5,'D'), n(0,7,1,'U'),
      n(3,3,0.5,'D',null,1,'line','seq'), n(4,3,0.5,'U'), n(5,7,0.5,'D'), n(4,3,0.5,'U'), n(3,3,0.5,'D'), n(2,3,1,'U')
    ]
  }),
  L({
    id: 'learn-mixolydian-basic',
    title: 'Mixolydian scale — two octaves with b7 emphasis',
    level: 'intermediate', style: 'lead', key: 'G', bpm: 75,
    summary: 'Full two-octave Mixolydian scale. Major scale with a lowered seventh. Practice the b7 so it becomes automatic over dominant chords.',
    goals: ['Play both octaves.', 'Hear the b7 clearly.', 'Keep the shifts smooth.'],
    steps: ['Ascend the lower octave.', 'Continue into the upper octave.', 'Descend both.', 'Repeat and emphasize the F natural.', 'Try it over G7.'],
    notes: [
      n(0,3,0.5,'D',null,0,'line','G Mix low'), n(0,5,0.5,'U'), n(1,2,0.5,'D'), n(1,3,0.5,'U'), n(2,0,0.5,'D'), n(2,2,0.5,'U'), n(2,3,0.5,'D'),
      n(3,1,0.5,'U'), n(3,3,0.5,'D'), n(4,1,0.5,'U'), n(4,3,0.5,'D'), n(5,1,0.5,'U'), n(5,3,0.5,'D'),
      n(5,6,0.5,'U'), n(4,5,0.5,'D'), n(4,7,0.5,'U'), n(3,5,0.5,'D'), n(3,7,0.5,'U'), n(2,5,0.5,'D'), n(2,7,0.5,'U'),
      n(2,7,0.5,'D'), n(2,5,0.5,'U'), n(3,7,0.5,'D'), n(3,5,0.5,'U'), n(4,7,0.5,'D'), n(4,5,0.5,'U'), n(5,6,0.5,'D'),
      n(5,3,0.5,'U'), n(4,3,0.5,'D'), n(4,1,0.5,'U'), n(3,3,0.5,'D'), n(3,1,0.5,'U'), n(2,3,0.5,'D'), n(2,2,0.5,'U'), n(2,0,0.5,'D'), n(1,3,0.5,'U'), n(1,2,0.5,'D'), n(0,5,0.5,'U'), n(0,3,1,'D')
    ]
  }),
  L({
    id: 'learn-mixo-phrase',
    title: 'Longer Mixolydian phrase over a dominant',
    level: 'intermediate', style: 'lead', key: 'A', bpm: 85,
    summary: 'A longer four-measure Mixolydian idea over a dominant chord. Uses the b7 and ends on the root. Good for building longer lines.',
    goals: ['Play the full phrase without rushing.', 'Hear the Mixolydian color throughout.', 'Land cleanly on the root.'],
    steps: ['Play the first two measures.', 'Continue through the second half.', 'Repeat the whole phrase.', 'Try it over A7.', 'Add dynamics if you want.'],
    notes: [
      n(2,2,0.5,'D',null,0,'line','Mixo long'), n(2,4,0.5,'U'), n(3,2,0.5,'D'), n(3,4,0.5,'U'), n(3,2,0.5,'D'), n(2,4,0.5,'U'), n(2,2,0.5,'D'), n(1,2,0.5,'U'),
      n(1,4,0.5,'D'), n(2,2,0.5,'U'), n(2,4,0.5,'D'), n(3,2,0.5,'U'), n(3,4,0.5,'D'), n(4,2,0.5,'U'), n(4,4,0.5,'D'), n(3,4,0.5,'U'),
      n(3,2,0.5,'D'), n(2,4,0.5,'U'), n(2,2,0.5,'D'), n(1,4,0.5,'U'), n(1,2,0.5,'D'), n(0,2,0.5,'U'), n(0,4,0.5,'D'), n(1,2,1,'U')
    ]
  })
];
LEARN_PACK.forEach(function (base) {
  STYLES.forEach(function (style) {
    LEARN_LESSONS.push(Object.assign({}, base, {
      id: base.id + '-' + style,
      style: style,
      track: 'learn'
    }));
  });
});
