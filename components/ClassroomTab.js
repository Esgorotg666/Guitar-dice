import { useEffect, useState } from 'react';
import LessonPlayer from './LessonPlayer';
import PlayAlong from './PlayAlong';
import ChallengePath from './ChallengePath';
import CourseChallenges from './CourseChallenges';
import ChordDiagram from './ChordDiagram';
import GuideShelf from './GuideShelf';
import LessonPictures from './LessonPictures';
import LessonSheet from './LessonSheet';
import KeyExplorer from './KeyExplorer';
import MethodCourse from './method/MethodCourse';
import ChordGuide from './method/ChordGuide';
import { courseLookVars, loadCourseGenre, saveCourseGenre } from '../lib/method/genreGuitars';
import { chordColor, voicingLabel } from '../lib/theory';
import { placementLines } from '../lib/chordFingers';
import { strumChord } from '../lib/audio';
import { PASS_SCORE } from '../lib/path';
import { recordAttempt } from '../lib/pathProgress';
import { bestTier } from '../lib/entitlements';
import { loadChecks } from '../lib/method/courseProgress';
import { COURSE_CHALLENGES, courseChallengeStates } from '../lib/method/challenges';
import { courseLessonNum } from '../lib/deepLink';

function resolveLesson(picked, fromParent, list) {
  var raw = fromParent || picked;
  if (!raw) return null;
  if (typeof raw === 'string') {
    return (list || []).filter(function (l) { return l.id === raw; })[0] || null;
  }
  if (raw.id && raw.notes) return raw;
  if (raw.id) {
    return (list || []).filter(function (l) { return l.id === raw.id; })[0] || raw;
  }
  return raw;
}

function logComplete(lesson, style, res) {
  fetch('/api/lessons/complete', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lessonId: lesson && lesson.id,
      title: lesson && lesson.title,
      style: style,
      level: lesson && lesson.level,
      score: res && res.score,
      passed: !!(res && res.passed)
    })
  }).catch(function () {});
}

// Shown under a Course challenge once it is cleared: what to do next.
function ChallengeNext(props) {
  const lesson = props.lesson;
  const progress = props.progress;
  const cleared = !!(progress && progress.clears && progress.clears[lesson.id]);
  if (!cleared) return null;
  const best = (progress.best && progress.best[lesson.id]) || 0;
  const states = courseChallengeStates(progress, typeof window === 'undefined' ? {} : loadChecks());
  const nextC = COURSE_CHALLENGES[COURSE_CHALLENGES.indexOf(COURSE_CHALLENGES.filter(function (c) { return c.id === lesson.id; })[0]) + 1];
  const ns = nextC ? states.filter(function (x) { return x.challenge.id === nextC.id; })[0] : null;
  return (
    <div className="chalNextBox">
      <p><strong>Challenge cleared{best ? ' (best ' + best + '%)' : ''}.</strong></p>
      {nextC ? (
        <div>
          <p className="muted sm">{ns && ns.lessonDone ? 'Lesson ' + nextC.lessonNum + ' is finished. ' : 'Next is lesson ' + nextC.lessonNum + ': ' + nextC.lessonTitle + '. '}Challenge {nextC.lessonNum} is open.</p>
          <div className="chalNextBtns">
            {ns && ns.lessonDone ? (
              <button className="btn primary" onClick={function () { props.onChallenge(nextC); }}>Take challenge {nextC.lessonNum}</button>
            ) : (
              <button className="btn primary" onClick={function () { props.onLesson(nextC.lessonId); }}>Open lesson {nextC.lessonNum}</button>
            )}
            {ns && ns.lessonDone ? null : (
              <button className="btn ghost" onClick={function () { props.onChallenge(nextC); }}>Skip to challenge {nextC.lessonNum}</button>
            )}
            <button className="btn ghost" onClick={props.onBack}>All challenges</button>
          </div>
        </div>
      ) : (
        <div>
          <p className="muted sm">That was the last Course challenge.</p>
          <button className="btn ghost" onClick={props.onBack}>All challenges</button>
        </div>
      )}
    </div>
  );
}

export default function ClassroomTab(props) {
  const lessons = props.lessons || [];
  const data = props.data;
  const style = props.style;
  const progress = props.progress;
  const setProgress = props.setProgress;
  const lessonFile = props.lessonFile || {};
  // A deep link can open this tab on a specific section, lesson or challenge (see lib/deepLink.js).
  const initial = props.initial || {};
  const [shelf, setShelf] = useState(initial.shelf || 'method');
  const [showSteps, setShowSteps] = useState(true);
  const [chordStart, setChordStart] = useState({ root: initial.root || null, mode: initial.mode || null });
  const [liveTier, setLiveTier] = useState(props.tier || 'free');
  const [picked, setPicked] = useState(initial.challenge || initial.lesson || null);
  const [courseGenre, setCourseGenre] = useState(props.genre || 'rock');
  const [chalView, setChalView] = useState(initial.chalView || 'course');
  const [courseStart, setCourseStart] = useState(initial.courseId || null);
  const [courseOpen, setCourseOpen] = useState(initial.courseId || null);
  const [chordNow, setChordNow] = useState({ root: initial.root || '', mode: initial.mode || '' });

  useEffect(function () {
    setCourseGenre(loadCourseGenre(props.genre));
  }, []);

  function pickCourseGenre(v) {
    setCourseGenre(v);
    saveCourseGenre(v);
  }

  useEffect(function () {
    var alive = true;
    fetch('/api/billing/status', { credentials: 'include' })
      .then(function (r) { return r.json(); })
      .then(function (b) {
        if (!alive) return;
        setLiveTier(bestTier(props.tier, b && b.tier));
      })
      .catch(function () {});
    return function () { alive = false; };
  }, [props.tier]);

  const tier = bestTier(props.tier, liveTier);
  const lesson = resolveLesson(picked, props.lesson, lessons);

  // Keep the address bar in step with what is on screen, so a copied link opens the same place.
  const lessonKey = lesson ? lesson.id : '';
  useEffect(function () {
    if (!props.onUrl) return;
    let p;
    if (lesson && lesson.courseChallenge) p = { tab: 'challenges', challenge: lesson.lessonNum };
    else if (lesson) p = { tab: 'learn', lesson: lesson.id };
    else if (shelf === 'method') p = { tab: 'course', lesson: courseLessonNum(courseOpen) };
    else if (shelf === 'chords') p = { tab: 'chords', key: chordNow.root, mode: chordNow.mode };
    else if (shelf === 'path') p = { tab: chalView === 'drills' ? 'drills' : 'challenges' };
    else p = { tab: shelf };
    props.onUrl(p);
  }, [shelf, chalView, lessonKey, courseOpen, chordNow.root, chordNow.mode]);

  function openLesson(l) {
    setPicked(l);
    setShowSteps(true);
    if (props.onOpen) props.onOpen(l && l.id ? l.id : l);
  }

  function goBack() {
    setPicked(null);
    if (props.onBack) props.onBack();
  }

  function scrollTop() {
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }

  // Course lesson -> its challenge.
  function openChallenge(c) {
    setChalView('course');
    setShelf('path');
    openLesson(c);
    scrollTop();
  }

  // Challenge -> the Course lesson it practices.
  function openCourseLesson(lessonId) {
    setPicked(null);
    setCourseStart(lessonId);
    setShelf('method');
    if (props.onBack) props.onBack();
    scrollTop();
  }

  const nav = (
    <div className="levelRow learnNav learnPicks">
      <button className={'chipBtn' + (shelf === 'method' ? ' on' : '')} onClick={function () { setShelf('method'); }}>Course</button>
      <button className={'chipBtn' + (shelf === 'chords' ? ' on' : '')} onClick={function () { setShelf('chords'); }}>Chords</button>
      <button className={'chipBtn' + (shelf === 'keys' ? ' on' : '')} onClick={function () { setShelf('keys'); }}>Keys</button>
      <button className={'chipBtn' + (shelf === 'theory' ? ' on' : '')} onClick={function () { setShelf('theory'); }}>Theory</button>
      <button className={'chipBtn' + (shelf === 'tech' ? ' on' : '')} onClick={function () { setShelf('tech'); }}>Tech</button>
      <button className={'chipBtn' + (shelf === 'path' ? ' on' : '')} onClick={function () { setShelf('path'); }}>Challenge</button>
    </div>
  );

  if (lesson) {
    return (
      <div>
        <button className="backBtn" onClick={goBack}>{lesson.courseChallenge ? '\u2190 Back to challenges' : '\u2190 Back'}</button>
        <div className="card sheetCard">
          <LessonSheet lesson={lesson} />
          {lesson.courseChallenge ? (
            <div className="chalBanner">
              <span>
                <strong>Practices Course lesson {lesson.lessonNum}</strong>
                <small>{lesson.lessonTitle}. Tests: {lesson.tests}</small>
              </span>
              <button className="btn ghost sm" onClick={function () { openCourseLesson(lesson.lessonId); }}>Open lesson {lesson.lessonNum}</button>
            </div>
          ) : null}
          <LessonPictures lesson={lesson} />
          {(lesson.steps && lesson.steps.length) || lesson.watchFor ? (
          <div className="howTo">
            <button className="howToToggle" onClick={function () { setShowSteps(!showSteps); }} aria-expanded={showSteps}>
              <strong>How to play this</strong>
              <span>{showSteps ? 'hide' : 'show'}</span>
            </button>
            {showSteps ? (
              <div>
                <ol className="stepList">{(lesson.steps || []).map(function (s, i) { return <li key={i}>{s}</li>; })}</ol>
                {lesson.watchFor ? <div className="watchFor"><strong>Watch for</strong>{lesson.watchFor}</div> : null}
              </div>
            ) : null}
          </div>
          ) : null}
          <LessonPlayer notes={lesson.notes} bpm={lesson.bpm}
            legend={lessonFile.legend} legendOrder={lessonFile.legendOrder} />
          {lesson.chords && data ? (
            <div className="chordRow" style={{ marginTop: 12 }}>
              {lesson.chords.map(function (k, i) {
                const c = data.chords[k] ? Object.assign({ key: k }, data.chords[k]) : null;
                if (!c) return null;
                const col = chordColor(i);
                const lines = placementLines(c);
                return (
                  <div key={k} className="chordCard" style={{ borderColor:col.dot }} onClick={function () { strumChord(c.positions, true); }}>
                    <strong>{c.name}</strong>
                    <span className="chordPos">{voicingLabel(c)}</span>
                    <ChordDiagram chord={c} accent={col} />
                    {lines.length ? (
                      <ul className="muted sm" style={{ textAlign:'left', marginTop:8 }}>
                        {lines.slice(0, 4).map(function (line) { return <li key={line}>{line}</li>; })}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
          <PlayAlong notes={lesson.notes} bpm={lesson.bpm} unit={lesson.courseChallenge ? 'challenge' : 'lesson'} onResult={function (res) {
            const next = recordAttempt(progress, lesson.id, style, res.score);
            if (setProgress) setProgress(next);
            logComplete(lesson, style, res);
          }} />
          {lesson.courseChallenge ? (
            <ChallengeNext lesson={lesson} progress={progress} onChallenge={openChallenge} onLesson={openCourseLesson} onBack={goBack} />
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="learnShell" data-course-genre={courseGenre} style={courseLookVars(courseGenre)}>
      {nav}
      {shelf === 'method' ? (
        <MethodCourse key={'mc-' + (courseStart || 'list')} genre={courseGenre} onGenre={pickCourseGenre}
          startId={courseStart} progress={progress} onChallenge={openChallenge} onOpenChange={setCourseOpen} />
      ) : null}
      {shelf === 'chords' ? <ChordGuide startRoot={chordStart.root} startMode={chordStart.mode}
        onKeyChange={function (root, mode) { setChordNow(function (cur) { return cur.root === root && cur.mode === mode ? cur : { root: root, mode: mode }; }); }} /> : null}
      {shelf === 'keys' ? <KeyExplorer data={data} onOpenChords={function (root, mode) { setChordStart({ root: root, mode: mode }); setShelf('chords'); }} /> : null}
      {shelf === 'theory' ? <GuideShelf kind="theory" tier={tier} onUpgrade={props.onUpgrade} /> : null}
      {shelf === 'tech' ? <GuideShelf kind="tech" tier={tier} onUpgrade={props.onUpgrade} /> : null}
      {shelf === 'path' ? (
        <div>
          <div className="levelRow chalTabs">
            <button className={'chipBtn' + (chalView === 'course' ? ' on' : '')} onClick={function () { setChalView('course'); }}>Course challenges</button>
            <button className={'chipBtn' + (chalView === 'drills' ? ' on' : '')} onClick={function () { setChalView('drills'); }}>Skill drills</button>
          </div>
          {chalView === 'course' ? (
            <CourseChallenges progress={progress} onOpen={openLesson} onLesson={openCourseLesson} />
          ) : (
            <ChallengePath
              style={style}
              skill={props.skill}
              lessons={lessons}
              progress={progress}
              pass={PASS_SCORE}
              tier={tier}
              onOpen={openLesson}
              onUpgrade={props.onUpgrade}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
