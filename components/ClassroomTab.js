import { useEffect, useState } from 'react';
import LessonPlayer from './LessonPlayer';
import PlayAlong from './PlayAlong';
import ChallengePath from './ChallengePath';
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

export default function ClassroomTab(props) {
  const lessons = props.lessons || [];
  const data = props.data;
  const style = props.style;
  const progress = props.progress;
  const setProgress = props.setProgress;
  const lessonFile = props.lessonFile || {};
  const [shelf, setShelf] = useState('method');
  const [showSteps, setShowSteps] = useState(true);
  const [chordStart, setChordStart] = useState({ root: null, mode: null });
  const [liveTier, setLiveTier] = useState(props.tier || 'free');
  const [picked, setPicked] = useState(null);
  const [courseGenre, setCourseGenre] = useState(props.genre || 'rock');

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

  function openLesson(l) {
    setPicked(l);
    setShowSteps(true);
    if (props.onOpen) props.onOpen(l && l.id ? l.id : l);
  }

  function goBack() {
    setPicked(null);
    if (props.onBack) props.onBack();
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
        <button className="backBtn" onClick={goBack}>&larr; Back</button>
        <div className="card sheetCard">
          <LessonSheet lesson={lesson} />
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
          <PlayAlong notes={lesson.notes} bpm={lesson.bpm} onResult={function (res) {
            const next = recordAttempt(progress, lesson.id, style, res.score);
            if (setProgress) setProgress(next);
            logComplete(lesson, style, res);
          }} />
        </div>
      </div>
    );
  }

  return (
    <div className="learnShell" data-course-genre={courseGenre} style={courseLookVars(courseGenre)}>
      {nav}
      {shelf === 'method' ? <MethodCourse genre={courseGenre} onGenre={pickCourseGenre} /> : null}
      {shelf === 'chords' ? <ChordGuide startRoot={chordStart.root} startMode={chordStart.mode} /> : null}
      {shelf === 'keys' ? <KeyExplorer data={data} onOpenChords={function (root, mode) { setChordStart({ root: root, mode: mode }); setShelf('chords'); }} /> : null}
      {shelf === 'theory' ? <GuideShelf kind="theory" tier={tier} onUpgrade={props.onUpgrade} /> : null}
      {shelf === 'tech' ? <GuideShelf kind="tech" tier={tier} onUpgrade={props.onUpgrade} /> : null}
      {shelf === 'path' ? (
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
      ) : null}
    </div>
  );
}
