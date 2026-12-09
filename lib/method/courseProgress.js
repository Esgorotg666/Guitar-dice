// Course checklist progress, shared by the Course lessons and the Course challenges.
// Stored on this device only, under the same key the Course has always used.
export const CHECK_STORE = 'gdMethodChecks.v1';

export function loadChecks() {
  try { return JSON.parse(window.localStorage.getItem(CHECK_STORE) || '{}') || {}; } catch (e) { return {}; }
}

export function saveChecks(v) {
  try { window.localStorage.setItem(CHECK_STORE, JSON.stringify(v)); } catch (e) {}
}

export function lessonChecks(lesson) {
  return (lesson.sections || []).filter(function (s) { return s.t === 'check'; });
}

export function lessonProgress(lesson, checks) {
  let total = 0, done = 0;
  lessonChecks(lesson).forEach(function (c) {
    c.items.forEach(function (_, i) { total++; if (checks && checks[c.id] && checks[c.id][i]) done++; });
  });
  return { total: total, done: done };
}

// A lesson counts as finished when every box on its checklist is ticked.
export function lessonDone(lesson, checks) {
  const p = lessonProgress(lesson, checks);
  return p.total > 0 && p.done === p.total;
}
