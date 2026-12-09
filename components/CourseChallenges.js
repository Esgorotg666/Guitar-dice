import { useEffect, useState } from 'react';
import { loadChecks } from '../lib/method/courseProgress';
import { courseChallengeStates, courseNextStep } from '../lib/method/challenges';
import { GOLD_SCORE } from '../lib/path';

// One challenge per Course lesson, in Course order. Each row names the lesson it practices.
export default function CourseChallenges(props) {
  const progress = props.progress || { clears: {}, best: {}, badges: {} };
  const [checks, setChecks] = useState({});
  useEffect(function () { setChecks(loadChecks()); }, []);
  const states = courseChallengeStates(progress, checks);
  const next = courseNextStep(states);
  const clearedN = states.filter(function (s) { return s.status === 'cleared'; }).length;

  const chapters = [];
  states.forEach(function (s) {
    let c = chapters.filter(function (x) { return x.name === s.challenge.chapter; })[0];
    if (!c) { c = { name: s.challenge.chapter, items: [] }; chapters.push(c); }
    c.items.push(s);
  });

  function tap(s) {
    if (s.unlocked) { if (props.onOpen) props.onOpen(s.challenge); }
    else if (props.onLesson) props.onLesson(s.lesson.id);
  }

  return (
    <div className="courseChal">
      <div className="card pathHero">
        <h3>Course challenges</h3>
        <p className="muted sm">
          One challenge for every Course lesson, in the same order. Read the lesson, tick its checklist, then play the challenge to prove it.
          Clear a challenge (70% or better with your guitar and mic) and the next one opens.
        </p>
        <p className="muted sm"><strong>{clearedN} of {states.length}</strong> cleared on this device.</p>
        {next ? (
          <div className="chalNext">
            <span className="optLabel">Next up</span>
            {next.action === 'lesson' ? (
              <div>
                <p><strong>Lesson {next.state.lesson.num}: {next.state.lesson.title}</strong></p>
                <p className="muted sm">Finish its checklist, then take the challenge.</p>
                <button className="btn primary sm" onClick={function () { if (props.onLesson) props.onLesson(next.state.lesson.id); }}>Open lesson {next.state.lesson.num}</button>
                {next.state.unlocked ? (
                  <button className="btn ghost sm" style={{ marginLeft: 8 }} onClick={function () { tap(next.state); }}>Skip to the challenge</button>
                ) : null}
              </div>
            ) : (
              <div>
                <p><strong>Challenge {next.state.challenge.lessonNum}: {next.state.challenge.title}</strong></p>
                <p className="muted sm">You finished lesson {next.state.lesson.num}. Put it to the test.</p>
                <button className="btn primary sm" onClick={function () { tap(next.state); }}>Take the challenge</button>
              </div>
            )}
          </div>
        ) : <p className="okText">Every Course challenge is cleared.</p>}
      </div>

      {chapters.map(function (ch) {
        return (
          <div key={ch.name} className="unitBlock">
            <div className="unitHead">
              <strong>{ch.name}</strong>
              <small>Challenges for lessons {ch.items[0].challenge.lessonNum} to {ch.items[ch.items.length - 1].challenge.lessonNum}</small>
            </div>
            <ol className="pathList">
              {ch.items.map(function (s) {
                const c = s.challenge;
                const cls = 'pathNode' + (s.status === 'cleared' ? ' cleared' : '') + (next && next.state === s ? ' current' : '') + (s.status === 'locked' ? ' locked' : '');
                const label = s.status === 'locked' ? 'locked' : (s.status === 'cleared' ? 'replay' : 'play');
                return (
                  <li key={c.id}>
                    <button className={cls} onClick={function () { tap(s); }}>
                      <span className="pathIdx">{s.status === 'cleared' ? '\u2713' : c.lessonNum}</span>
                      <span className="pathBody">
                        <strong>{c.title}</strong>
                        <small>
                          Practices lesson {c.lessonNum}: {c.lessonTitle}
                        </small>
                        <small>
                          {s.status === 'locked' ? 'Finish lesson ' + c.lessonNum + ' to unlock' : c.seconds + ' sec at ' + c.bpm + ' BPM'}
                          {s.best ? ' | best ' + s.best + '%' : ''}{s.best >= GOLD_SCORE ? ' gold' : ''}
                          {s.status === 'ready' ? ' | lesson done' : ''}
                        </small>
                      </span>
                      <span className="pathLock">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
