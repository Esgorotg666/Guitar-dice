import * as T from '../lib/method/theory.js';
import { COURSE } from '../lib/method/course.js';
let fails = 0;
function ok(c, m) { if (!c) { fails++; console.log('FAIL', m); } }
const fmt = (n) => 's' + T.stringNumber(n.string) + 'f' + n.fret + ':' + n.name;

// 1) every key spells with 7 distinct letters
T.KEYS.forEach(k => { const s = T.spellMajor(k); ok(new Set(s.map(x => x[0])).size === 7, 'spell ' + k + ' ' + s); });
console.log('Bb', T.spellMajor('Bb').join(' '), '| E', T.spellMajor('E').join(' '), '| F#', T.spellMajor('F#').join(' '));

// 2) G major pattern 4 lower octave
const g4 = T.lowerOctave(4, 'G');
console.log('P4 G lower octave @', JSON.stringify(T.patternWindow(4, 'G')), g4.map(n => fmt(n) + '(f' + n.finger + ')').join(' '));
ok(g4.length === 8 && g4[0].string === 0 && g4[0].fret === 3 && g4[0].finger === 2, 'G P4 starts 6th str fret 3 finger 2');
// 3) pattern 2 G
const g2 = T.lowerOctave(2, 'G');
console.log('P2 G lower octave @', JSON.stringify(T.patternWindow(2, 'G')), g2.map(n => fmt(n) + '(f' + n.finger + ')').join(' '));
ok(g2[0].string === 1 && g2[0].fret === 10 && T.patternWindow(2, 'G').lo === 9, 'G P2 at 9th position');

// 4) all keys: patterns 2/4 contiguity, 8-note octaves, tonic markers
T.KEYS.forEach(k => [2, 4].forEach(id => {
  const all = T.patternNotes(id, k);
  ok(T.isContiguous(all), 'contiguous P' + id + ' ' + k);
  const lo = T.lowerOctave(id, k);
  ok(lo.length === 8 && lo[0].root && lo[7].root && lo[0].degree === 1 && lo[7].degree === 1, 'octave P' + id + ' ' + k);
  const w = T.patternWindow(id, k);
  ok(w.lo >= 1 && w.lo <= 12, 'window ' + id + k);
  all.forEach(n => { ok(T.noteName(k, n.midi) === n.name, 'name'); });
}));
[1, 3, 5].forEach(id => T.KEYS.forEach(k => ok(T.isContiguous(T.patternNotes(id, k)), 'contig P' + id + k)));
// 5) full pattern counts
console.log('P4 G full count', T.patternNotes(4, 'G').length, 'from tonic', T.fromLowestTonic(4, 'G').map(fmt).join(' '));
console.log('P2 G full count', T.patternNotes(2, 'G').length, 'from tonic', T.fromLowestTonic(2, 'G').map(fmt).join(' '));
// 6) five patterns cover frets 0..13 in key C without gaps, and stacked keys
console.log('stacked@2', JSON.stringify(T.stackedAt(2)));
console.log('C windows', [1,2,3,4,5].map(i => i + ':' + JSON.stringify(T.patternWindow(i, 'C'))).join(' '));
// 7) sequences
const sq = T.fromLowestTonic(4, 'C');
const g = T.groupsOfFour(sq);
console.log('P4 C 4s first3', g.slice(0, 3).map(x => x.map(n => n.degree).join('')).join(' '), 'count', g.length, 'last', g[g.length - 1].map(n => n.name).join(''));
const th = T.diatonicThirds(T.fromLowestTonic(4, 'G'));
const q = th.map(p => Math.abs(p[1].midi - p[0].midi));
console.log('thirds semitone sets', [...new Set(q)].join(','), 'count', th.length);
ok([...new Set(q)].every(x => x === 3 || x === 4), 'thirds are major or minor');
// 8) course data
COURSE.check(T, ok);
console.log(fails ? 'FAILURES: ' + fails : 'ALL CHECKS PASSED');
process.exit(fails ? 1 : 0);
