// Deep link parsing checks.
// Run: node --no-warnings scripts/test-deeplinks.mjs
import { parseDeepLink, resolveLessonId, buildQuery, courseLessonId, normalizeKey, paramsForTab } from '../lib/deepLink.js';
import { LESSONS } from '../lib/method/course.js';
import { COURSE_CHALLENGES } from '../lib/method/challenges.js';

let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log('FAIL: ' + msg); } }
function is(got, want, msg) { ok(JSON.stringify(got) === JSON.stringify(want), msg + ' got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want)); }

ok(parseDeepLink('', '') === null, 'no params -> null');
ok(parseDeepLink('?utm_source=reddit', '') === null, 'utm only -> null');
ok(parseDeepLink('?tab=nonsense', '') === null, 'unknown tab -> null');

let d = parseDeepLink('?tab=chords&key=G&mode=major', '');
is([d.tab, d.shelf, d.root, d.mode], ['classroom', 'chords', 'G', 'major'], 'chords key G major');
d = parseDeepLink('?tab=chords&key=F%23&mode=Minor', '');
is([d.root, d.mode], ['F#', 'minor'], 'F# minor, encoded and mixed case');
d = parseDeepLink('?tab=chords&key=bflat', '');
is(d.root, 'Bb', 'bflat -> Bb');
d = parseDeepLink('?tab=chords&key=H', '');
is(d.root, '', 'invalid key ignored');
d = parseDeepLink('?key=D', '');
is([d.shelf, d.root], ['chords', 'D'], 'key alone opens chords');
d = parseDeepLink('', '#chords');
is([d.tab, d.shelf], ['classroom', 'chords'], 'bare hash');
d = parseDeepLink('', '#tab=chords&key=A&mode=dorian');
is([d.shelf, d.root, d.mode], ['chords', 'A', 'dorian'], 'hash params');
d = parseDeepLink('?tab=learn&lesson=day1', '');
is([d.tab, d.shelf, d.lesson], ['classroom', null, 'day1'], 'day1 lesson');
d = parseDeepLink('?tab=learn&lesson=barre', '');
is(d.lesson, 'barre', 'barre lesson');
d = parseDeepLink('?tab=course&lesson=1.3', '');
is([d.shelf, d.courseId], ['method', 'm1-3'], 'course 1.3');
d = parseDeepLink('?tab=course&lesson=m2-6', '');
is(d.courseId, 'm2-6', 'course m2-6');
d = parseDeepLink('?tab=course&lesson=7', '');
is(d.courseId, 'm2-1', 'course lesson 7 of 12');
d = parseDeepLink('?lesson=2.4', '');
is([d.shelf, d.courseId], ['method', 'm2-4'], 'lesson 2.4 alone');
d = parseDeepLink('?tab=challenges&challenge=1.3', '');
is([d.shelf, d.chalView, d.challengeId], ['path', 'course', 'cc-m1-3'], 'challenge 1.3');
d = parseDeepLink('?challenge=cc-m2-6', '');
is(d.challengeId, 'cc-m2-6', 'challenge by id alone');
d = parseDeepLink('?tab=challenges&challenge=25', '');
is(d.challengeId, '', 'out of range challenge ignored');
d = parseDeepLink('?tab=drills', '');
is([d.shelf, d.chalView], ['path', 'drills'], 'drills');
d = parseDeepLink('?tab=song', '');
is(d.tab, 'song', 'song');
d = parseDeepLink('?tab=tuner', '');
is([d.tab, d.focus], ['tools', 'tuner'], 'tuner');
d = parseDeepLink('?tab=metronome', '');
is([d.tab, d.focus], ['tools', 'metronome'], 'metronome');
d = parseDeepLink('?tab=learn', '');
is([d.tab, d.shelf], ['classroom', 'method'], 'learn defaults to the Course shelf');

// Every Course lesson and challenge number resolves, and nothing else slips through.
LESSONS.forEach(function (l) {
  is(courseLessonId(l.num), l.id, 'course number ' + l.num);
  d = parseDeepLink('?tab=challenges&challenge=' + l.num, '');
  ok(COURSE_CHALLENGES.some(function (c) { return c.id === d.challengeId; }), 'challenge exists for ' + l.num);
});
is(normalizeKey('f#'), 'F#', 'normalizeKey f#');
is(normalizeKey('B\u266d'), 'Bb', 'normalizeKey flat sign');

// Lesson ids: aliases and the style suffix.
const ids = ['day1-hold-rhythm', 'day1-hold-lead', 'day1-em-rhythm', 'barre-index-rhythm', 'barre-index-acoustic', 'path-x-lead'];
is(resolveLessonId('day1', 'rhythm', ids), 'day1-hold-rhythm', 'day1 alias, rhythm');
is(resolveLessonId('day1', 'lead', ids), 'day1-hold-lead', 'day1 alias, lead');
is(resolveLessonId('day1-em', 'rhythm', ids), 'day1-em-rhythm', 'day1-em adds style');
is(resolveLessonId('barre', 'acoustic', ids), 'barre-index-acoustic', 'barre alias, acoustic');
is(resolveLessonId('barre', 'lead', ids), 'barre-index-rhythm', 'barre falls back to another style');
is(resolveLessonId('path-x-lead', 'rhythm', ids), 'path-x-lead', 'exact id');
is(resolveLessonId('nope', 'rhythm', ids), '', 'unknown lesson');

is(buildQuery({ tab: 'chords', key: 'F#', mode: 'minor' }), 'tab=chords&key=F%23&mode=minor', 'buildQuery encodes #');
is(buildQuery({}), '', 'buildQuery empty');
is(paramsForTab('classroom'), { tab: 'learn' }, 'classroom -> learn');
is(paramsForTab('roll'), {}, 'roll -> clean URL');

console.log(checks + ' checks, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
