export default function LessonSheet(props) {
  const lesson = props.lesson;
  if (!lesson) return null;
  const sheet = lesson.sheet || {};
  // sheet.focus is a list of items. Older saved or hand-written data may still be one joined string, so split that as a fallback.
  const focusList = (sheet.focus
    ? (Array.isArray(sheet.focus) ? sheet.focus : String(sheet.focus).split(/\.,\s+|\s·\s|,\s+/))
    : (lesson.goals || []).slice(0, 3)
  ).map(function (f) { return String(f).trim(); }).filter(Boolean);
  const advice = sheet.advice || lesson.practicePlan || [];
  const groups = [];
  const seen = {};
  (lesson.notes || []).forEach(function (n) {
    if (n.group == null) return;
    if (seen[n.group] != null) return;
    seen[n.group] = true;
    groups.push({ id: n.group, label: n.groupLabel || (n.role === 'chord' ? 'Chord' : 'Line'), role: n.role || 'line' });
  });
  return (
    <div className="sheetHead">
      <p className="sheetKicker">{lesson.courseChallenge ? 'Course challenge · lesson ' + lesson.lessonNum : 'Guitar lesson · ' + lesson.level}</p>
      <h2>{lesson.title}</h2>
      <div className="sheetMeta">
        {lesson.courseChallenge ? <span>About {lesson.seconds} seconds</span> : <span>Level: {lesson.level}</span>}
        <span>Key {lesson.key} · {lesson.bpm} BPM</span>
      </div>
      <p className="lessonSummary">{lesson.summary}</p>
      {focusList.length ? (
        <div className="sheetFocus">
          <strong>Focus</strong>
          <ul>{focusList.map(function (f, i) { return <li key={i}>{String(f).replace(/\.+$/, '')}</li>; })}</ul>
        </div>
      ) : null}
      {groups.length ? (
        <ol className="sheetIndex">
          {groups.map(function (g, i) {
            return <li key={g.id}><b>{i + 1}</b><span>{g.label}{g.role === 'chord' ? ' — hold the full shape' : ' — play the run in order'}</span></li>;
          })}
        </ol>
      ) : null}
      {advice.length ? (
        <div className="sheetAdvice">
          <strong>Practice advice</strong>
          <ul>{advice.map(function (a, i) { return <li key={i}>{a}</li>; })}</ul>
        </div>
      ) : null}
    </div>
  );
}
