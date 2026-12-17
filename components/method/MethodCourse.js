import { useEffect, useState } from 'react';
import { LESSONS } from '../../lib/method/course';
import { AMAZON_PEDAL_LIST_URL, AMAZON_DISCLOSURE, PEDALS } from '../../lib/method/affiliates';
import { COURSE_GENRES, courseLookVars } from '../../lib/method/genreGuitars';
import GuitarArt from './GuitarArt';
import TabStaff from './TabStaff';
import PatternBoard from './PatternBoard';
import ScaleBoard from './ScaleBoard';
import LinkBoard from './LinkBoard';
import ShapeBoard from './ShapeBoard';
import { LayoutBoard, StackedTable } from './LayoutBoard';
import SeqView from './SeqView';
import ProgressionPlayer from './ProgressionPlayer';
import RhythmGrid from './RhythmGrid';
import Metronome from '../Metronome';
import { loadChecks, saveChecks, lessonProgress, lessonDone } from '../../lib/method/courseProgress';
import { courseChallengeStates } from '../../lib/method/challenges';

function Checklist(props) {
  const s = props.section;
  const state = props.checks[s.id] || [];
  return (
    <div className="mCheck">
      <strong>{s.title}</strong>
      {s.items.map(function (it, i) {
        return (
          <label key={i} className={'mCheckRow' + (state[i] ? ' done' : '')}>
            <input type="checkbox" checked={!!state[i]} onChange={function () { props.onToggle(s.id, i, s.items.length); }} />
            <span>{it}</span>
          </label>
        );
      })}
    </div>
  );
}

function QA(props) {
  const [open, setOpen] = useState({});
  return (
    <div className="mQA">
      <strong>Quick questions</strong>
      {props.items.map(function (x, i) {
        return (
          <div key={i} className="mQAItem">
            <p>{x.q}</p>
            <button className="btn ghost sm" onClick={function () { const o = Object.assign({}, open); o[i] = !o[i]; setOpen(o); }}>{open[i] ? 'Hide answer' : 'Show answer'}</button>
            {open[i] ? <p className="mAnswer">{x.a}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

function Section(props) {
  const s = props.s;
  switch (s.t) {
    case 'h': return <h3 className="mH">{s.text}</h3>;
    case 'p': return <p className="mP">{s.text}</p>;
    case 'tip': return <div className="mTip">{s.text}</div>;
    case 'ul': return <div>{s.title ? <strong>{s.title}</strong> : null}<ul className="mList">{s.items.map(function (x, i) { return <li key={i}>{x}</li>; })}</ul></div>;
    case 'ol': return <ol className="mList">{s.items.map(function (x, i) { return <li key={i}>{x}</li>; })}</ol>;
    case 'table':
      return (
        <table className="mTable"><thead><tr>{s.head.map(function (h, i) { return <th key={i}>{h}</th>; })}</tr></thead>
          <tbody>{s.rows.map(function (r, i) { return <tr key={i}>{r.map(function (c, j) { return <td key={j}>{c}</td>; })}</tr>; })}</tbody></table>
      );
    case 'tab': return <TabStaff {...s} />;
    case 'board': return <PatternBoard {...s} />;
    case 'sboard': return <ScaleBoard {...s} />;
    case 'link': return <LinkBoard {...s} />;
    case 'shape': return <ShapeBoard {...s} />;
    case 'layout': return <LayoutBoard {...s} />;
    case 'stacked': return <StackedTable {...s} />;
    case 'seqview': return <SeqView {...s} />;
    case 'prog': return <ProgressionPlayer {...s} />;
    case 'rhythm': return <RhythmGrid />;
    case 'metro': return <Metronome defaultBpm={s.bpm} paid={false} />;
    case 'qa': return <QA items={s.items} />;
    case 'check': return <Checklist section={s} checks={props.checks} onToggle={props.onToggle} />;
    default: return null;
  }
}


function PedalPick(props) {
  const pedal = PEDALS[props.lessonId];
  if (!pedal) return null;
  return (
    <aside className="mPedal">
      <div className="mPedalBadge" aria-hidden="true">Try a pedal</div>
      <h3>Try a pedal: {pedal.type}</h3>
      <p>{pedal.why}</p>
      <a className="btn primary mPedalBtn" href={AMAZON_PEDAL_LIST_URL} target="_blank" rel="noopener noreferrer">Browse pedals on Amazon</a>
      <p className="mDisclose">{AMAZON_DISCLOSURE}</p>
    </aside>
  );
}

function ChallengeLink(props) {
  const st = props.state;
  if (!st) return null;
  const c = st.challenge;
  const cleared = st.status === 'cleared';
  const pr = lessonProgress(props.lesson, props.checks);
  return (
    <div className={'lessonChallenge' + (st.unlocked ? ' open' : '') + (cleared ? ' cleared' : '')}>
      <div className="lessonChallengeText">
        <p className="sheetKicker">Challenge for lesson {props.lesson.num}</p>
        <strong>{c.title}</strong>
        <small>
          Tests: {c.tests} About {c.seconds} seconds at {c.bpm} BPM.
          {cleared ? ' Cleared' + (st.best ? ' (best ' + st.best + '%).' : '.') : ''}
        </small>
        {!st.unlocked ? <small className="lessonChallengeHint">Tick every box in the checklist above to unlock it ({pr.done}/{pr.total} so far).</small> : null}
      </div>
      {st.unlocked && props.onChallenge ? (
        <button className="btn primary" onClick={function () { props.onChallenge(c); }}>{cleared ? 'Play it again' : 'Take the challenge'}</button>
      ) : (
        <button className="btn ghost" disabled>Locked</button>
      )}
    </div>
  );
}

export default function MethodCourse(props) {
  const [openId, setOpenId] = useState(props.startId || null);
  const [checks, setChecks] = useState({});
  const genre = props.genre || 'rock';
  const look = courseLookVars(genre);

  const progress = props.progress;
  const states = courseChallengeStates(progress, checks);

  useEffect(function () { setChecks(loadChecks()); }, []);
  // Tell the page which lesson is open so the address bar can follow it.
  useEffect(function () { if (props.onOpenChange) props.onOpenChange(openId); }, [openId]);

  function toggle(id, i, n) {
    const next = Object.assign({}, checks);
    const arr = (next[id] || []).slice();
    while (arr.length < n) arr.push(false);
    arr[i] = !arr[i];
    next[id] = arr;
    setChecks(next);
    saveChecks(next);
  }

  const lesson = openId ? LESSONS.filter(function (l) { return l.id === openId; })[0] : null;

  if (lesson) {
    const idx = LESSONS.indexOf(lesson);
    const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
    const pr = lessonProgress(lesson, checks);
    return (
      <div className="methodCourse" data-course-genre={genre} style={look}>
        <button className="backBtn" onClick={function () { setOpenId(null); if (typeof window !== 'undefined') window.scrollTo(0, 0); }}>Back to the course</button>
        <div className="card mLesson">
          <div className="mLessonHead">
            <span className="mPick mPickHead">{lesson.num}</span>
            <div>
              <p className="sheetKicker">{lesson.chapter}</p>
              <h2>{lesson.title}</h2>
              <p className="muted sm">{lesson.summary} About {lesson.minutes} minutes. Checklist: {pr.done}/{pr.total}.</p>
            </div>
          </div>
          {lesson.sections.map(function (s, i) { return <Section key={lesson.id + i} s={s} checks={checks} onToggle={toggle} />; })}
          <PedalPick lessonId={lesson.id} />
          <ChallengeLink lesson={lesson} checks={checks} state={states.filter(function (x) { return x.lesson.id === lesson.id; })[0]} onChallenge={props.onChallenge} />
          <div className="mNav">
            {prev ? <button className="btn ghost" onClick={function () { setOpenId(prev.id); window.scrollTo(0, 0); }}>← {prev.num} {prev.title}</button> : <span />}
            {next ? <button className="btn primary" onClick={function () { setOpenId(next.id); window.scrollTo(0, 0); }}>{next.num} {next.title} →</button> : <span />}
          </div>
        </div>
      </div>
    );
  }

  const chapters = [];
  LESSONS.forEach(function (l) {
    let c = chapters.filter(function (x) { return x.name === l.chapter; })[0];
    if (!c) { c = { name: l.chapter, lessons: [] }; chapters.push(c); }
    c.lessons.push(l);
  });

  return (
    <div className="methodCourse" data-course-genre={genre} style={look}>
      <div className="card mHero">
        <GuitarArt genre={genre} />
        <div className="mHeroCopy">
          <p className="mHeroKicker">Guitar Dice Method</p>
          <h3>Guitar Method: Foundations</h3>
          <p>A step-by-step course built around moveable major-scale patterns. Every diagram is interactive: change the key, tap a dot to hear the note, press play to hear the tab. More chapters are on the way.</p>
          <div className="mGenrePick" role="group" aria-label="Course guitar style">
            <span className="mGenreLabel">Style</span>
            {COURSE_GENRES.map(function (g) {
              return (
                <button
                  key={g.value}
                  type="button"
                  className={g.value === genre ? 'on' : ''}
                  aria-pressed={g.value === genre}
                  onClick={function () { if (props.onGenre) props.onGenre(g.value); }}
                >{g.label}</button>
              );
            })}
          </div>
        </div>
      </div>
      {chapters.map(function (c, ci) {
        return (
          <div key={c.name} className={'mChapterCard ch' + (ci + 1)}>
            <div className="mChapterHead">
              <span className="mPick mPickChapter">{ci + 1}</span>
              <strong>{c.name}</strong>
            </div>
            <div className="mLessonGrid">
              {c.lessons.map(function (l) {
                const pr = lessonProgress(l, checks);
                const pct = pr.total ? Math.round((pr.done / pr.total) * 100) : 0;
                const chState = states.filter(function (x) { return x.lesson.id === l.id; })[0];
                const chDone = !!(chState && chState.status === 'cleared');
                return (
                  <button key={l.id} className={'mLessonTab' + (pct === 100 ? ' cleared' : '')} onClick={function () { setOpenId(l.id); window.scrollTo(0, 0); }}>
                    <span className="mPick">{l.num}</span>
                    <span className="mLessonTabBody">
                      <strong>{l.title}</strong>
                      <small>{l.summary}</small>
                      <em>{pct === 100 ? 'Done' : pct ? pct + '% complete' : l.minutes + ' min'}{chDone ? ' \u00B7 Challenge cleared' : ''}</em>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
