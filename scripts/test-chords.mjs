// Chord Library checks. Independent of lib/method/chordLib.js: it keeps its own interval
// table and its own MIDI maths, then audits every generated voicing.
// Run: node --no-warnings scripts/test-chords.mjs
import { voicingsFor, CHORD_TYPES, ALL_ROOT_NAMES, positionsOf } from '../lib/method/chordLib.js';
import { GROUPS, MODES, keySpelling, diatonic, spellScale } from '../lib/method/keyChords.js';
import { noteFreq } from '../lib/audio.js';

let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; if (fails <= 40) console.log('FAIL: ' + msg); } }

const OPEN = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const rootPc = (n) => { let p = LET[n[0]]; for (const c of n.slice(1)) p += c === '#' ? 1 : -1; return (p + 120) % 12; };

// id -> { semis in chord, required semis, spelled interval degrees }
const TABLE = {
  maj:   { s: [0, 4, 7], req: [0, 4, 7] },
  min:   { s: [0, 3, 7], req: [0, 3, 7] },
  '7':   { s: [0, 4, 7, 10], req: [0, 4, 10] },
  maj7:  { s: [0, 4, 7, 11], req: [0, 4, 11] },
  m7:    { s: [0, 3, 7, 10], req: [0, 3, 10] },
  sus2:  { s: [0, 2, 7], req: [0, 2, 7] },
  sus4:  { s: [0, 5, 7], req: [0, 5, 7] },
  add9:  { s: [0, 4, 7, 2], req: [0, 4, 2] },
  '6':   { s: [0, 4, 7, 9], req: [0, 4, 9] },
  m6:    { s: [0, 3, 7, 9], req: [0, 3, 9] },
  '9':   { s: [0, 4, 7, 10, 2], req: [0, 4, 10, 2] },
  dim:   { s: [0, 3, 6], req: [0, 3, 6] },
  dim7:  { s: [0, 3, 6, 9], req: [0, 3, 6, 9] },
  m7b5:  { s: [0, 3, 6, 10], req: [0, 3, 6, 10] },
  aug:   { s: [0, 4, 8], req: [0, 4, 8] },
  '5':   { s: [0, 7], req: [0, 7] },
  '7sus4': { s: [0, 5, 7, 10], req: [0, 5, 10] },
  madd9: { s: [0, 3, 7, 2], req: [0, 3, 2] },
  m9:    { s: [0, 3, 7, 10, 2], req: [0, 3, 10, 2] },
  maj9:  { s: [0, 4, 7, 11, 2], req: [0, 4, 11, 2] },
  // added types (independent formulas)
  mmaj7: { s: [0, 3, 7, 11], req: [0, 3, 11] },
  '7b5': { s: [0, 4, 6, 10], req: [0, 4, 6, 10] },
  '7#5': { s: [0, 4, 8, 10], req: [0, 4, 8, 10] },
  '7b9': { s: [0, 4, 7, 10, 1], req: [0, 4, 10, 1] },
  '7#9': { s: [0, 4, 7, 10, 3], req: [0, 4, 10, 3] },
  // dominant 11: the 3rd is left out on purpose (it clashes with the 11th)
  '11':  { s: [0, 7, 10, 2, 5], req: [0, 10, 2, 5] },
  m11:   { s: [0, 3, 7, 10, 2, 5], req: [0, 3, 10, 5] },
  '13':  { s: [0, 4, 7, 10, 9], req: [0, 4, 10, 9] },
  m13:   { s: [0, 3, 7, 10, 9], req: [0, 3, 10, 9] }
};

const EXT = new Set(['mmaj7', '7b5', '7#5', '7b9', '7#9', '11', 'm11', '13', 'm13']);
for (const id of EXT) ok(CHORD_TYPES.some((t) => t.id === id), 'added chord type present: ' + id);
ok(CHORD_TYPES.length === 29, 'library has 29 chord types (got ' + CHORD_TYPES.length + ')');

// Required types from the brief.
const WANTED = ['maj', 'min', '7', 'maj7', 'm7', 'sus2', 'sus4', 'add9', '6', 'm6', '9', 'dim', 'dim7', 'm7b5', 'aug', '5'];
WANTED.forEach((id) => ok(CHORD_TYPES.some((t) => t.id === id), 'chord type present: ' + id));
CHORD_TYPES.forEach((t) => ok(!!TABLE[t.id], 'test table covers type ' + t.id));
ok(['A', 'B', 'C', 'D', 'E', 'F', 'G'].every((n) => ALL_ROOT_NAMES.includes(n)), 'roots A-G present');
['Bb', 'A#', 'Db', 'C#', 'Eb', 'D#', 'Gb', 'F#', 'Ab', 'G#'].forEach((n) => ok(ALL_ROOT_NAMES.includes(n), 'root present: ' + n));

// Chord roots that only appear inside keys (E#, B#, Cb, Fb ...) get the same audit as the 17 menu roots.
const KEY_ROOTS = new Set();
for (const mode of MODES) for (const rk of ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Db', 'Eb', 'Gb', 'Ab']) for (const sp of ['flat', 'sharp']) {
  for (const c of diatonic(keySpelling(rk, sp, mode.id).rootName, mode.id)) KEY_ROOTS.add(c.rootName);
}
const AUDIT_ROOTS = [...new Set([...ALL_ROOT_NAMES, ...KEY_ROOTS])];
console.log('roots audited: ' + AUDIT_ROOTS.length + ' (menu roots + ' + (AUDIT_ROOTS.length - ALL_ROOT_NAMES.length) + ' key-only spellings: ' + AUDIT_ROOTS.filter((r) => !ALL_ROOT_NAMES.includes(r)).join(' ') + ')');

let total = 0, combos = 0, minPer = 99, maxPer = 0;
const pcsSeen = new Set();
for (const root of AUDIT_ROOTS) {
  const rpc = rootPc(root); pcsSeen.add(rpc);
  for (const t of CHORD_TYPES) {
    const tab = TABLE[t.id];
    const set = new Set(tab.s.map((s) => (rpc + s) % 12));
    const req = new Set(tab.req.map((s) => (rpc + s) % 12));
    const res = voicingsFor(root, t.id);
    const name = root + ' ' + t.id;
    combos++;
    ok(res.all.length >= 3, name + ': at least 3 voicings (got ' + res.all.length + ')');
    minPer = Math.min(minPer, res.all.length); maxPer = Math.max(maxPer, res.all.length);
    const seen = new Set();
    for (const v of res.all) {
      total++;
      const id = name + ' ' + v.tab;
      ok(!seen.has(v.tab), id + ': duplicate voicing'); seen.add(v.tab);
      ok(v.frets.length === 6 && v.frets.every((f) => Number.isInteger(f) && f >= -1 && f <= 15), id + ': 6 integer frets in range');
      const sounded = [];
      v.frets.forEach((f, i) => { if (f >= 0) sounded.push({ i, midi: OPEN[i] + f, f }); });
      ok(sounded.length >= 2, id + ': at least 2 sounded strings');
      // sounded strings are one contiguous run (no mute in the middle)
      const idx = sounded.map((s) => s.i);
      ok(idx.every((x, k) => k === 0 || x === idx[k - 1] + 1), id + ': no muted string between played strings');
      // every note belongs to the chord
      ok(sounded.every((s) => set.has(s.midi % 12)), id + ': a note is not in the chord');
      // root present and in the bass
      const lowest = sounded.reduce((a, b) => (b.midi < a.midi ? b : a));
      ok(lowest.midi % 12 === rpc, id + ': lowest note is not the root');
      // required tones present (the 5th is optional only where the table leaves it out)
      const have = new Set(sounded.map((s) => s.midi % 12));
      ok([...req].every((p) => have.has(p)), id + ': missing a required tone');
      // playability
      const fretted = sounded.filter((s) => s.f > 0);
      if (fretted.length) {
        const span = Math.max(...fretted.map((s) => s.f)) - Math.min(...fretted.map((s) => s.f));
        ok(span <= 3, id + ': span ' + span + ' frets is too wide');
        // finger audit
        const fg = v.fingers.fingers;
        ok(fg.length === 6, id + ': finger array length');
        v.frets.forEach((f, i) => { if (f > 0) ok(fg[i] >= 1 && fg[i] <= 4, id + ': fretted string ' + i + ' has no finger'); else ok(!fg[i], id + ': open/muted string has a finger'); });
        const used = new Set(fretted.map((s) => fg[s.i]));
        ok(used.size <= 4, id + ': more than four fingers');
        // same finger on more than one string only as a barre at one fret, spanning with no open string inside
        for (const f of used) {
          const strs = fretted.filter((s) => fg[s.i] === f);
          if (strs.length > 1) {
            const fr = strs[0].f;
            ok(strs.every((s) => s.f === fr), id + ': finger ' + f + ' on different frets');
            const lo = Math.min(...strs.map((s) => s.i)), hi = Math.max(...strs.map((s) => s.i));
            ok(v.barre && v.barre.fret === fr && v.barre.from === lo && v.barre.to === hi, id + ': barre info mismatch');
            for (let s = lo; s <= hi; s++) ok(v.frets[s] >= fr, id + ': barre covers a string played lower');
            // added (ext) types may lay the index barre under higher notes on the higher strings
            if (!EXT.has(t.id)) for (let s = hi + 1; s < 6; s++) ok(!(v.frets[s] > 0), id + ': fretted note beyond the barre end');
            else for (let s = hi + 1; s < 6; s++) ok(!(v.frets[s] > 0) || v.frets[s] > fr, id + ': note beyond the barre end is not above the barre');
          }
        }
        // higher frets use higher or equal fingers (no crossed fingers)
        for (const a of fretted) for (const b of fretted) if (a.f < b.f) ok(fg[a.i] <= fg[b.i], id + ': crossed fingers');
      }
      ok(!v.barre || v.barre.from < v.barre.to, id + ': barre needs 2+ strings');
      // open flag matches the shape
      ok((v.family === 'open') === v.frets.some((f) => f === 0) || v.family === 'open' && v.frets.some((f) => f === 0), id + ': family/open mismatch');
      // labels agree with the real pitch classes
      v.frets.forEach((f, i) => {
        if (f < 0) return;
        const pc = (OPEN[i] + f) % 12;
        const semi = (pc - rpc + 12) % 12;
        ok(v.ints[i] != null && tab.s.includes(semi), id + ': interval label missing on string ' + i);
        ok(rootPc(v.notes[i]) === pc, id + ': note name ' + v.notes[i] + ' does not match its pitch');
      });
      // audio positions
      const pos = positionsOf(v);
      ok(pos.length === 6 && pos.every((p, i) => (v.frets[i] < 0 ? p === 'X' : p === v.frets[i])), id + ': audio positions');
      // what the speaker actually plays (frequencies from the app's own noteFreq): same notes, root lowest
      const heard = pos.map((p, i) => (p === 'X' ? null : Math.round(69 + 12 * Math.log2(noteFreq(i, p) / 440)))).filter((m) => m !== null);
      ok(heard.length === sounded.length && heard.every((m, k) => m === sounded[k].midi), id + ': audio pitch differs from the diagram');
      ok(heard.every((m) => set.has(m % 12)), id + ': audio plays a foreign note');
      ok(Math.min(...heard) % 12 === rpc && heard[0] === Math.min(...heard), id + ': audio bass is not the root');
      const frettedAll = v.frets.filter((f) => f > 0);
      ok(!frettedAll.length || Math.max(...frettedAll) - Math.min(...frettedAll) + 1 <= 4, id + ': stretch wider than 4 frets');
    }
  }
}
ok(pcsSeen.size === 12, 'all 12 pitch classes covered');

// Sharp and flat spellings give the same shapes.
[['Bb', 'A#'], ['Db', 'C#'], ['Eb', 'D#'], ['Gb', 'F#'], ['Ab', 'G#']].forEach(([f, s]) => {
  for (const t of CHORD_TYPES) {
    const a = voicingsFor(f, t.id).all.map((v) => v.tab).join('|');
    const b = voicingsFor(s, t.id).all.map((v) => v.tab).join('|');
    ok(a === b, f + '/' + s + ' ' + t.id + ': same shapes');
  }
});

// Spelling of chord tones.
function spelled(root, type) { return voicingsFor(root, type).info.tones.map((x) => x.name).join(' '); }
const SPELL = [
  ['C', 'maj', 'C E G'], ['Bb', 'maj', 'Bb D F'], ['F#', 'maj', 'F# A# C#'], ['Db', '7', 'Db F Ab Cb'],
  ['Eb', 'min', 'Eb Gb Bb'], ['C#', 'dim7', 'C# E G Bb'], ['C', 'dim7', 'C Eb Gb Bbb'], ['G', 'aug', 'G B D#'],
  ['Ab', 'maj7', 'Ab C Eb G'], ['A', 'sus4', 'A D E'], ['D', 'add9', 'D F# A E'], ['F', 'm7b5', 'F Ab Cb Eb'],
  ['E', '9', 'E G# B D F#'], ['B', 'm6', 'B D F# G#'], ['G#', 'min', 'G# B D#'],
  ['C#', '11', 'C# G# B D# F#'], ['C#', 'm11', 'C# E G# B D# F#'], ['C#', '13', 'C# E# G# B A#'],
  ['C#', 'm13', 'C# E G# B A#'], ['C#', 'mmaj7', 'C# E G# B#'], ['C#', '7#9', 'C# E# G# B D##'],
  ['C#', '7b9', 'C# E# G# B D'], ['C#', '7#5', 'C# E# G## B'], ['C#', '7b5', 'C# E# G B'],
  ['Db', '13', 'Db F Ab Cb Bb'], ['Eb', '7b9', 'Eb G Bb Db Fb'], ['F#', 'mmaj7', 'F# A C# E#'], ['Bb', 'm11', 'Bb Db F Ab C Eb']
];
SPELL.forEach(([r, t, want]) => ok(spelled(r, t) === want, 'spelling ' + r + ' ' + t + ': got "' + spelled(r, t) + '" want "' + want + '"'));

// Well-known shapes must be among the voicings.
const SPOT = [
  ['C', 'maj', 'x32010'], ['A', 'maj', 'x02220'], ['A', 'min', 'x02210'], ['E', '7', '020100'],
  ['F', 'maj', '133211'], ['B', 'min', 'x24432'], ['D', 'sus4', 'xx0233'], ['G', 'maj', ['320003', '320033']],
  ['E', 'maj', '022100'], ['E', 'min', '022000'], ['D', 'maj', 'xx0232'], ['D', 'min', 'xx0231'],
  ['G', '7', '320001'], ['C', '7', 'x32310'], ['A', '7', 'x02020'], ['B', '7', 'x21202'],
  ['C', 'maj7', 'x32000'], ['A', 'm7', 'x02010'], ['E', 'm7', '020000'], ['D', 'maj7', 'xx0222'],
  ['A', 'sus2', 'x02200'], ['A', 'sus4', 'x02230'], ['F', 'maj7', 'xx3210'], ['D', '7', 'xx0212'],
  ['F', 'min', '133111'], ['Bb', 'maj', 'x13331'], ['A', 'dim', 'x0121x']
];
const SPOT_SOFT = new Set(); // none; all must be present
SPOT.forEach(([r, t, want]) => {
  const tabs = voicingsFor(r, t).all.map((v) => v.tab);
  const wants = Array.isArray(want) ? want : [want];
  const hit = wants.some((w) => tabs.includes(w));
  ok(hit, 'spot check ' + r + ' ' + t + ' ' + wants.join(' or ') + ' (have: ' + tabs.join(', ') + ')');
  if (hit) console.log('  spot ok: ' + (r + (t === 'maj' ? '' : t)).padEnd(8) + wants.filter((w) => tabs.includes(w))[0]);
});

// ---- key view: sections and diatonic chords ----
const grouped = GROUPS.flatMap((g) => g.types);
ok(new Set(grouped).size === grouped.length, 'no chord type listed in two sections');
CHORD_TYPES.forEach((t) => ok(grouped.includes(t.id), 'chord type ' + t.id + ' appears in a key section'));
grouped.forEach((id) => ok(CHORD_TYPES.some((t) => t.id === id), 'section lists a real type: ' + id));
['maj', 'min', '7', 'maj7', 'm7', 'm7b5', 'dim', 'dim7', 'aug', 'sus2', 'sus4', '7sus4', 'add9', '6', 'm6', '9', 'm9', 'maj9'].forEach((id) => ok(grouped.includes(id), 'required quality shown: ' + id));

const SYM = { maj: '', min: 'm', dim: 'dim', aug: 'aug', maj7: 'maj7', '7': '7', m7: 'm7', m7b5: 'm7b5', dim7: 'dim7' };
const name = (c, k) => c.rootName + SYM[k];
const tri = (r, m) => diatonic(r, m).map((c) => name(c, c.triad)).join(' ');
const sev = (r, m) => diatonic(r, m).map((c) => name(c, c.seventh)).join(' ');
const KEYS = [
  ['C', 'major', 'C Dm Em F G Am Bdim', 'Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7b5'],
  ['G', 'major', 'G Am Bm C D Em F#dim', 'Gmaj7 Am7 Bm7 Cmaj7 D7 Em7 F#m7b5'],
  ['Bb', 'major', 'Bb Cm Dm Eb F Gm Adim', 'Bbmaj7 Cm7 Dm7 Ebmaj7 F7 Gm7 Am7b5'],
  ['F#', 'major', 'F# G#m A#m B C# D#m E#dim', 'F#maj7 G#m7 A#m7 Bmaj7 C#7 D#m7 E#m7b5'],
  ['Db', 'major', 'Db Ebm Fm Gb Ab Bbm Cdim', 'Dbmaj7 Ebm7 Fm7 Gbmaj7 Ab7 Bbm7 Cm7b5'],
  ['A', 'minor', 'Am Bdim C Dm Em F G', 'Am7 Bm7b5 Cmaj7 Dm7 Em7 Fmaj7 G7'],
  ['E', 'minor', 'Em F#dim G Am Bm C D', 'Em7 F#m7b5 Gmaj7 Am7 Bm7 Cmaj7 D7'],
  ['C#', 'minor', 'C#m D#dim E F#m G#m A B', 'C#m7 D#m7b5 Emaj7 F#m7 G#m7 Amaj7 B7'],
  ['D', 'dorian', 'Dm Em F G Am Bdim C', 'Dm7 Em7 Fmaj7 G7 Am7 Bm7b5 Cmaj7'],
  ['G', 'mixolydian', 'G Am Bdim C Dm Em F', 'G7 Am7 Bm7b5 Cmaj7 Dm7 Em7 Fmaj7'],
  ['F', 'lydian', 'F G Am Bdim C Dm Em', 'Fmaj7 G7 Am7 Bm7b5 Cmaj7 Dm7 Em7'],
  ['E', 'phrygian', 'Em F G Am Bdim C Dm', 'Em7 Fmaj7 G7 Am7 Bm7b5 Cmaj7 Dm7'],
  ['B', 'locrian', 'Bdim C Dm Em F G Am', 'Bm7b5 Cmaj7 Dm7 Em7 Fmaj7 G7 Am7']
];
KEYS.forEach(([r, m, t, sv]) => {
  ok(tri(r, m) === t, 'diatonic triads ' + r + ' ' + m + ': got "' + tri(r, m) + '" want "' + t + '"');
  ok(sev(r, m) === sv, 'diatonic 7ths ' + r + ' ' + m + ': got "' + sev(r, m) + '" want "' + sv + '"');
});
ok(diatonic('C', 'major').map((c) => c.romanTriad).join(' ') === 'I ii iii IV V vi vii\u00b0', 'roman numerals, C major triads');
ok(diatonic('C', 'major').map((c) => c.romanSeventh).join(' ') === 'Imaj7 ii7 iii7 IVmaj7 V7 vi7 vii\u00f87', 'roman numerals, C major sevenths');
// Every key, every mode, both spellings: seven different letters, no double accidentals, every chord has voicings.
let keyCount = 0;
for (const m of MODES) for (const rk of ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Db', 'Eb', 'Gb', 'Ab']) for (const sp of ['flat', 'sharp']) {
  keyCount++;
  const ks = keySpelling(rk, sp, m.id);
  const sc = spellScale(ks.rootName, m.id);
  ok(new Set(sc.map((n) => n.name[0])).size === 7, ks.rootName + ' ' + m.id + ': one letter per degree');
  ok(sc.every((n) => Math.abs(n.diff) <= 1), ks.rootName + ' ' + m.id + ': no double accidentals');
  for (const c of diatonic(ks.rootName, m.id)) {
    ok(!!c.triad && !!c.seventh, ks.rootName + ' ' + m.id + ' degree ' + c.degree + ': chord quality found');
    for (const k of [c.triad, c.seventh]) {
      const r = voicingsFor(c.rootName, k);
      ok(r.all.length >= 3, ks.rootName + ' ' + m.id + ' ' + c.rootName + k + ': voicings');
      // every chord tone is a note of the key
      ok(r.info.tones.every((t) => sc.some((n) => n.pc === t.pc)), ks.rootName + ' ' + m.id + ' ' + c.rootName + k + ': tone outside the key');
    }
  }
}

console.log('');
console.log('key views checked: ' + keyCount + ' (7 modes x 12 keys x 2 spellings)');
console.log('roots: 12 pitch classes (' + ALL_ROOT_NAMES.length + ' spellings incl. sharps and flats), types: ' + CHORD_TYPES.length + ', chord combos: ' + combos);
console.log('voicings audited: ' + total + ' (per chord: min ' + minPer + ', max ' + maxPer + '), checks run: ' + checks);
if (fails) { console.log('\n' + fails + ' CHECK(S) FAILED'); process.exit(1); }
console.log('\nALL CHECKS PASSED');
