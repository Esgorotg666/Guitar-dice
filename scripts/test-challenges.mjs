// Course challenge checks.
// Run: node --no-warnings scripts/test-challenges.mjs
import { LESSONS } from '../lib/method/course.js';
import { COURSE_CHALLENGES, courseChallengeStates, courseNextStep, challengeForLesson } from '../lib/method/challenges.js';
import { lessonDone } from '../lib/method/courseProgress.js';
import { lessonLockedReason } from '../lib/entitlements.js';
import { readFileSync } from 'node:fs';

// Some app libs use extensionless imports that plain Node cannot load, so read those sources as text.
const read = function (f) { return readFileSync(new URL('../lib/' + f, import.meta.url), 'utf8'); };
// The text of the lesson object that starts at "id: '<id>'", up to its level line.
function levelOf(src, id) {
  const i = src.indexOf("id: '" + id + "'");
  if (i < 0) return null;
  const m = /level:\s*'([a-z]+)'/.exec(src.slice(i, i + 400));
  return m ? m[1] : null;
}

let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log('FAIL: ' + msg); } }

// 1. One challenge per Course lesson, same order.
ok(COURSE_CHALLENGES.length === LESSONS.length, 'challenge count equals lesson count');
LESSONS.forEach(function (l, i) {
  const c = COURSE_CHALLENGES[i];
  ok(c && c.lessonId === l.id, 'order: challenge ' + (i + 1) + ' follows lesson ' + l.num);
  ok(c && challengeForLesson(l.id) === c, 'lookup by lesson ' + l.num);
  ok(c && c.lessonNum === l.num && c.lessonTitle === l.title, 'lesson label ' + l.num);
});

// 2. Ids are unique and cannot collide with the skill-path lessons.
const ids = COURSE_CHALLENGES.map(function (c) { return c.id; });
ok(new Set(ids).size === ids.length, 'unique ids');
const pathIds = new Set((read('path.js').match(/id: '[^']+'/g) || []).map(function (m) { return m.slice(5, -1); }));
ok(pathIds.size > 20, 'read the skill-path ids');
ids.forEach(function (id) { ok(!pathIds.has(id), 'no clash with path id ' + id); });

// 3. Playable data: real strings and frets, positive lengths, sane length and tempo.
COURSE_CHALLENGES.forEach(function (c) {
  ok(c.notes.length >= 8, c.id + ' has notes');
  c.notes.forEach(function (n) {
    ok(Number.isInteger(n.string) && n.string >= 0 && n.string <= 5, c.id + ' string');
    ok(Number.isInteger(n.fret) && n.fret >= 0 && n.fret <= 17, c.id + ' fret');
    ok(n.beats > 0, c.id + ' beats');
  });
  ok(c.bpm >= 40 && c.bpm <= 100, c.id + ' bpm');
  ok(c.seconds >= 5 && c.seconds <= 60, c.id + ' length ' + c.seconds + 's');
  ok(c.steps.length >= 3 && c.watchFor && c.sheet.focus.length >= 2 && c.tests && c.summary, c.id + ' has steps, focus, summary');
  ok(c.level === 'entry' && c.gate === null && c.tier === 'free', c.id + ' mirrors the Course, which has no tier gate');
});

// 4. Unlock rules.
const none = { clears: {}, best: {}, badges: {} };
const noChecks = {};
let st = courseChallengeStates(none, noChecks);
ok(st[0].status === 'open' && st[0].unlocked, 'first challenge is open at the start');
ok(st.slice(1).every(function (s) { return s.status === 'locked'; }), 'the rest are locked at the start');
let nx = courseNextStep(st);
ok(nx && nx.index === 0 && nx.action === 'lesson', 'start: recommend lesson 1.1');
// tick every box of lesson 1.2 -> challenge 1.2 opens even though 1.1 is not cleared
const checks12 = {};
LESSONS[1].sections.filter(function (s) { return s.t === 'check'; }).forEach(function (s) { checks12[s.id] = s.items.map(function () { return true; }); });
ok(lessonDone(LESSONS[1], checks12) && !lessonDone(LESSONS[0], checks12), 'lessonDone follows the checklist');
st = courseChallengeStates(none, checks12);
ok(st[1].status === 'ready', 'finished lesson 1.2 -> challenge 1.2 is ready');
ok(st[2].status === 'locked', 'challenge 1.3 stays locked');
// clearing a challenge opens the next one
const cleared1 = { clears: { 'cc-m1-1': true }, best: { 'cc-m1-1': 88 }, badges: {} };
st = courseChallengeStates(cleared1, noChecks);
ok(st[0].status === 'cleared' && st[0].best === 88, 'cleared state keeps the best score');
ok(st[1].status === 'open', 'clearing 1.1 opens challenge 1.2');
ok(st[2].status === 'locked', 'but not 1.3');
nx = courseNextStep(st);
ok(nx.index === 1 && nx.action === 'lesson', 'after 1.1: recommend lesson 1.2');
const all = { clears: {}, best: {}, badges: {} };
ids.forEach(function (id) { all.clears[id] = true; });
ok(courseNextStep(courseChallengeStates(all, noChecks)) === null, 'all cleared -> nothing next');

// 5. Tier gating of the skill drills is untouched: Illegal Spider is a master lesson on Extreme,
//    Spider 1-2-3-4 is a separate entry lesson.
const illegalLevel = levelOf(read('handDrills.js'), 'lead-illegal-spider');
ok(illegalLevel === 'master', 'Illegal Spider is a master lesson (found: ' + illegalLevel + ')');
const illegal = { id: 'lead-illegal-spider', level: illegalLevel };
ok(lessonLockedReason(illegal, 'free'), 'Illegal Spider locked on Free');
ok(lessonLockedReason(illegal, 'premium'), 'Illegal Spider locked on Premium');
ok(!lessonLockedReason(illegal, 'extreme'), 'Illegal Spider open on Extreme');
const spiderLevel = levelOf(read('pathCurriculum.js'), 'path-spider-1234');
ok(spiderLevel === 'entry', 'Spider 1-2-3-4 is an entry lesson (found: ' + spiderLevel + ')');
ok(!lessonLockedReason({ id: 'path-spider-1234', level: spiderLevel }, 'free'), 'Spider 1-2-3-4 open on Free');
ok(read('handDrills.js').indexOf("id: 'cc-") < 0, 'no Course challenge ids inside the drill lessons');

console.log('course challenges: ' + COURSE_CHALLENGES.length + ', checks: ' + checks);
COURSE_CHALLENGES.forEach(function (c) { console.log('  ' + c.lessonNum + ' -> ' + c.title + ' (' + c.notes.length + ' notes, ' + c.seconds + 's @ ' + c.bpm + ')'); });
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('ALL CHALLENGE CHECKS PASSED');
