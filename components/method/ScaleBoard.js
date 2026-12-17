import { useEffect, useMemo, useRef, useState } from 'react';
import { stringNumber, patternDef } from '../../lib/method/theory';
import { MODES, scaleNotes, lowerOctave, fullRoute, leftOut, windowOf, tonicNames, partnerTonic, modeTitle } from '../../lib/method/scales';
import { playNote, playSequence } from '../../lib/audio';
import { BoardSvg, GEOM, xAtFn } from './PatternBoard';

const MODE_BUTTON = { major: 'Major', minor: 'Natural minor', majorPent: 'Major pentatonic', minorPent: 'Minor pentatonic', blues: 'Blues scale' };

// Scale board for chapter 3: any of the five patterns, as major, natural minor or either pentatonic scale.
// Same look and behaviour as the Pattern board used in chapters 1 and 2.
export default function ScaleBoard(props) {
  const [id, setId] = useState(props.pattern || 3);
  const [mode, setMode] = useState(props.mode || 'major');
  const [tonic, setTonic] = useState(props.tonic || 'C');
  const [view, setView] = useState(props.view || 'full');
  const [label, setLabel] = useState(props.label || 'finger');
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef(null);
  const modes = Array.isArray(props.modePick) ? props.modePick : null;
  const def = patternDef(id);
  const m = MODES[mode];

  const all = useMemo(function () { return scaleNotes(id, tonic, mode); }, [id, tonic, mode]);
  const octave = useMemo(function () { return lowerOctave(id, tonic, mode); }, [id, tonic, mode]);
  const canOctave = octave.length === m.semis.length + 1;
  const shownView = view === 'octave' && canOctave ? 'octave' : 'full';
  const notes = shownView === 'octave' ? octave : all;
  const ghosts = useMemo(function () {
    if (props.ghost === false || mode.indexOf('Pent') < 0) return [];
    const g = leftOut(id, tonic, mode);
    if (shownView === 'octave' && octave.length) return g.filter(function (n) { return n.midi >= octave[0].midi && n.midi <= octave[octave.length - 1].midi; });
    return g;
  }, [id, tonic, mode, shownView, octave, props.ghost]);
  const lowestTonic = all.filter(function (n) { return n.root; })[0];
  const route = useMemo(function () {
    return shownView === 'octave' ? notes.concat(notes.slice().reverse()) : fullRoute(id, tonic, mode);
  }, [shownView, notes, id, tonic, mode]);
  const w = windowOf(id, tonic, mode);

  useEffect(function () { return function () { if (stopRef.current) { try { stopRef.current(); } catch (e) {} } }; }, []);
  useEffect(function () {
    if (stopRef.current) { try { stopRef.current(); } catch (e) {} stopRef.current = null; }
    setActive(-1); setPlaying(false);
  }, [id, tonic, mode, view]);

  function changeMode(next) {
    if (next === mode) return;
    const sameFamily = MODES[next].minor === MODES[mode].minor;
    setTonic(sameFamily ? tonic : partnerTonic(tonic, mode));
    setMode(next);
  }

  async function toggle() {
    if (playing) { if (stopRef.current) stopRef.current(); stopRef.current = null; setPlaying(false); setActive(-1); return; }
    setPlaying(true);
    const seq = route.map(function (n) { return { string: n.string, fret: n.fret, beats: 0.5 }; });
    const s = await playSequence(seq, 96, function (i) { setActive(i); }, function () { setPlaying(false); setActive(-1); stopRef.current = null; });
    if (!s) { setPlaying(false); return; }
    stopRef.current = s;
  }

  const frets = Math.max(12, w.hi + 1 + (def.reach ? def.reach.extra : 0));
  const scrollRef = useRef(null);
  useEffect(function () {
    const el = scrollRef.current;
    const svg = el && el.querySelector('svg');
    if (!svg) return;
    const ratio = svg.getBoundingClientRect().width / (GEOM.PAD_L + frets * GEOM.DX + 16);
    el.scrollLeft = Math.max(0, (GEOM.PAD_L + (w.lo - 1.3) * GEOM.DX) * ratio - 10);
  }, [id, tonic, mode, shownView, frets, w.lo]);
  const activeNote = active >= 0 ? route[active] : null;
  const below = function (n) { return shownView === 'full' && lowestTonic && n.midi < lowestTonic.midi; };
  const names = tonicNames(mode);
  const labelOptions = ['finger', 'name', 'degree'];

  return (
    <div className="mBoard">
      <div className="mBoardHead">
        <strong>Pattern {id} ({def.shape} shape) in {modeTitle(tonic, mode)}</strong>
        <span className="muted sm">frets {w.lo === 0 ? 'open–' : w.lo + '–'}{w.hi + (def.reach ? def.reach.extra : 0)}</span>
      </div>
      {props.patternPick ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {props.patternPick.map(function (p) { return <button key={p} className={'chipBtn' + (p === id ? ' on' : '')} onClick={function () { setId(p); }}>Pattern {p}</button>; })}
        </div>
      ) : null}
      {modes ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {modes.map(function (x) { return <button key={x} className={'chipBtn' + (x === mode ? ' on' : '')} onClick={function () { changeMode(x); }}>{MODE_BUTTON[x]}</button>; })}
        </div>
      ) : null}
      {props.keyPick ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {names.map(function (k) { return <button key={k} className={'chipBtn' + (k === tonic ? ' on' : '')} onClick={function () { setTonic(k); }}>{k}</button>; })}
        </div>
      ) : null}
      <div className="levelRow" style={{ margin: '4px 0' }}>
        {canOctave ? ['octave', 'full'].map(function (v) {
          return <button key={v} className={'chipBtn' + (shownView === v ? ' on' : '')} onClick={function () { setView(v); }}>{v === 'octave' ? 'Lower octave' : 'Full pattern'}</button>;
        }) : null}
        {props.labelPick ? labelOptions.map(function (l) {
          return <button key={l} className={'chipBtn' + (label === l ? ' on' : '')} onClick={function () { setLabel(l); }}>{l === 'finger' ? 'Fingers' : l === 'name' ? 'Note names' : 'Scale steps'}</button>;
        }) : null}
        {props.play ? <button className={'btn sm ' + (playing ? 'danger' : 'primary')} onClick={toggle}>{playing ? 'Stop' : 'Play it'}</button> : null}
      </div>
      <div className="mBoardScroll" ref={scrollRef}>
        <BoardSvg frets={frets} window={{ lo: w.lo === 0 ? 1 : w.lo, hi: w.hi + (def.reach ? def.reach.extra : 0) }} label={'Pattern ' + id + ' in ' + modeTitle(tonic, mode)}>
          {ghosts.map(function (n) {
            return <circle key={'g' + n.string + '-' + n.fret} cx={xAtFn(n.fret)} cy={GEOM.PAD_T + (5 - n.string) * GEOM.DY} r="7" fill="none" stroke="#8b97a3" strokeWidth="1.4" strokeDasharray="2 2" opacity={below(n) ? 0.5 : 0.9} />;
          })}
          {notes.map(function (n) {
            const x = xAtFn(n.fret);
            const y = GEOM.PAD_T + (5 - n.string) * GEOM.DY;
            const isActive = activeNote && activeNote.string === n.string && activeNote.fret === n.fret;
            const text = label === 'finger' ? (n.reach ? '4*' : String(n.finger)) : label === 'degree' ? n.step : n.name;
            return (
              <g key={n.string + '-' + n.fret} style={{ cursor: 'pointer' }} opacity={below(n) ? 0.6 : 1}
                onClick={function () { playNote(n.string, n.fret, 1.6); }}>
                <circle cx={x} cy={y} r={n.root ? 12 : 10.5} fill={isActive ? '#ffc65c' : n.root ? '#f4f7fb' : n.blue ? '#ff9f43' : '#35c46b'} stroke={n.root ? '#3b9dff' : n.blue ? '#7a3e00' : '#14532d'} strokeWidth={n.root ? 3 : 1} strokeDasharray={below(n) ? '3 2' : undefined} />
                <text x={x} y={y + 4} textAnchor="middle" fontSize={text.length > 1 ? 10 : 11} fontWeight="800" fill={n.root || isActive ? '#08121c' : '#042313'}>{text}</text>
              </g>
            );
          })}
        </BoardSvg>
      </div>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>
        White dot with a blue ring = tonic. Green = other notes of the scale. Tap a dot to hear it. A finger number of 0 is an open string.
        {notes.some(function (n) { return n.blue; }) ? ' Orange = the flat 5th, the blue note.' : ''}
        {ghosts.length ? ' Hollow dashed circles are notes of the full scale that the pentatonic leaves out.' : ''}
        {shownView === 'full' ? ' Faded dots are below the lowest tonic.' : ''}
        {notes.some(function (n) { return n.reach; }) ? ' 4* = reach up one fret with the pinky.' : ''}
      </p>
      {props.caption ? <p className="muted sm" style={{ margin: '2px 0 0' }}>{props.caption}</p> : null}
      <p className="mNoteList sm"><strong>Notes (low to high):</strong> {notes.map(function (n) { return n.name + '(' + stringNumber(n.string) + '/' + n.fret + ')'; }).join('  ')}</p>
    </div>
  );
}
