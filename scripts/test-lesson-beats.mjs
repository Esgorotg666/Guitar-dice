// Every beats:0 note (rings with its chord) must belong to a chord note that has a length.
// Run: node --no-warnings --import ./scripts/ext-register.mjs scripts/test-lesson-beats.mjs
import { readFileSync } from 'node:fs';
import { mergeLessonLists, enrichLesson } from '../lib/lessons.js';
import { NECK_SYSTEM_LESSONS } from '../lib/neckSystems.js';

const d = JSON.parse(readFileSync(new URL('../public/data/lessons-v2.json', import.meta.url), 'utf8'));
const all = mergeLessonLists(d.lessons, NECK_SYSTEM_LESSONS);
let zero = 0, bad = [];
all.forEach(function (raw) {
  [raw.notes || [], enrichLesson(raw).notes || []].forEach(function (notes) {
    notes.forEach(function (n, i) {
      if (n.beats !== 0) return;
      zero++;
      let j = i - 1;
      while (j >= 0 && notes[j].beats === 0) j--;
      if (!(j >= 0 && notes[j].group === n.group)) bad.push(raw.id);
    });
  });
});
console.log(all.length + ' lessons, ' + zero + ' beats:0 notes checked, ' + bad.length + ' without a lead note');
if (bad.length) console.log('FAIL: ' + Array.from(new Set(bad)).slice(0, 10).join(', '));
process.exit(bad.length ? 1 : 0);
