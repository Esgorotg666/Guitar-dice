import { useEffect, useMemo, useRef, useState } from 'react';
import { KEYS, patternNotes, lowerOctave, patternWindow, fullRoute, STRING_LABELS, stringNumber, patternDef } from '../../lib/method/theory';
import { playNote, playSequence } from '../../lib/audio';

const PAD_L = 54, PAD_T = 18, DX = 46, DY = 26;
const SINGLE = [3, 5, 7, 9, 15, 17];
const DOUBLE = [12];

export function BoardSvg(props) {
  const frets = props.frets;
  const W = PAD_L + frets * DX + 16;
  const H = PAD_T + DY * 5 + 46;
  const xAt = function (f) { return f === 0 ? PAD_L - 16 : PAD_L + (f - 0.5) * DX; };
  const yAt = function (s) { return PAD_T + (5 - s) * DY; };
  return (
    <svg viewBox={'0 0 ' + W + ' ' + H} style={{ width: '100%', minWidth: Math.min(W, 560), display: 'block' }} role="img" aria-label={props.label || 'Fretboard diagram'}>
      <rect x={PAD_L} y={PAD_T - 8} width={frets * DX} height={DY * 5 + 16} fill="#2a1d12" rx="4" />
      {props.window ? <rect x={PAD_L + (props.window.lo - 1) * DX} y={PAD_T - 8} width={(props.window.hi - props.window.lo + 1) * DX} height={DY * 5 + 16} fill="#3b9dff" opacity="0.14" /> : null}
      {SINGLE.concat(DOUBLE).filter(function (f) { return f <= frets; }).map(function (f) {
        const x = PAD_L + (f - 0.5) * DX;
        const mid = PAD_T + DY * 2.5;
        return DOUBLE.indexOf(f) >= 0
          ? <g key={'in' + f}><circle cx={x} cy={mid - DY} r="5" fill="#4a3a28" /><circle cx={x} cy={mid + DY} r="5" fill="#4a3a28" /></g>
          : <circle key={'in' + f} cx={x} cy={mid} r="5" fill="#4a3a28" />;
      })}
      {Array.from({ length: frets + 1 }).map(function (_, f) {
        return <line key={'f' + f} x1={PAD_L + f * DX} x2={PAD_L + f * DX} y1={PAD_T - 8} y2={PAD_T + DY * 5 + 8} stroke={f === 0 ? '#e8dcc8' : '#7d6a52'} strokeWidth={f === 0 ? 4 : 1.5} />;
      })}
      {[0, 1, 2, 3, 4, 5].map(function (s) {
        return (
          <g key={'s' + s}>
            <line x1={PAD_L - 4} x2={PAD_L + frets * DX} y1={yAt(s)} y2={yAt(s)} stroke="#cdbd9f" strokeWidth={0.8 + (5 - s) * 0.25} />
            <text x={PAD_L - 40} y={yAt(s) + 4} fontSize="12" fill="#e8dcc8" fontWeight="700">{STRING_LABELS[s]}</text>
            <text x={2} y={yAt(s) + 4} fontSize="9" fill="#8b97a3">{stringNumber(s)}</text>
          </g>
        );
      })}
      {props.children}
      {Array.from({ length: frets }).map(function (_, i) {
        const f = i + 1;
        const mark = SINGLE.indexOf(f) >= 0 || f === 12;
        return <text key={'n' + f} x={PAD_L + (f - 0.5) * DX} y={PAD_T + DY * 5 + 30} textAnchor="middle" fontSize={mark ? 13 : 11} fill={mark ? '#f0d37a' : '#8b97a3'} fontWeight={mark ? 700 : 400}>{f}</text>;
      })}
    </svg>
  );
}
export const GEOM = { PAD_L: PAD_L, PAD_T: PAD_T, DX: DX, DY: DY };
export function xAtFn(f) { return f === 0 ? PAD_L - 16 : PAD_L + (f - 0.5) * DX; }

export default function PatternBoard(props) {
  const id = props.pattern;
  const def = patternDef(id);
  const [keyName, setKeyName] = useState(props.keyName || 'G');
  const [view, setView] = useState(props.view || 'octave');
  const [label, setLabel] = useState(props.label || 'name');
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef(null);
  const canFinger = id === 2 || id === 4;
  const canOctave = id === 2 || id === 4;
  const shownView = canOctave ? view : 'full';
  const shownLabel = label === 'finger' && !canFinger ? 'name' : label;

  const w = patternWindow(id, keyName);
  const all = useMemo(function () { return patternNotes(id, keyName); }, [id, keyName]);
  const notes = useMemo(function () { return shownView === 'octave' ? lowerOctave(id, keyName) : all; }, [shownView, id, keyName, all]);
  const lowestTonic = all.filter(function (n) { return n.root; })[0];
  const route = useMemo(function () {
    if (!canOctave) return all;
    return shownView === 'octave' ? notes.concat(notes.slice().reverse()) : fullRoute(id, keyName);
  }, [canOctave, shownView, notes, id, keyName, all]);

  useEffect(function () { return function () { if (stopRef.current) { try { stopRef.current(); } catch (e) {} } }; }, []);
  useEffect(function () { if (stopRef.current) { try { stopRef.current(); } catch (e) {} stopRef.current = null; } setActive(-1); setPlaying(false); }, [keyName, view, id]);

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
    const ratio = svg.getBoundingClientRect().width / (PAD_L + frets * DX + 16);
    el.scrollLeft = Math.max(0, (PAD_L + (w.lo - 1.3) * DX) * ratio - 10);
  }, [keyName, shownView, id, frets, w.lo]);
  const activeNote = active >= 0 ? route[active] : null;
  const below = function (n) { return shownView === 'full' && lowestTonic && n.midi < lowestTonic.midi; };

  return (
    <div className="mBoard">
      <div className="mBoardHead">
        <strong>Pattern {id} ({def.shape} shape) in {keyName} major</strong>
        <span className="muted sm">frets {w.lo === 0 ? 'open–' : w.lo + '–'}{w.hi}{canFinger ? ' · ' + (w.lo === 0 ? 'open' : ordinal(w.lo)) + ' position' : ''}</span>
      </div>
      {props.keyPick ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {KEYS.map(function (k) { return <button key={k} className={'chipBtn' + (k === keyName ? ' on' : '')} onClick={function () { setKeyName(k); }}>{k}</button>; })}
        </div>
      ) : null}
      <div className="levelRow" style={{ margin: '4px 0' }}>
        {props.modePick && canOctave ? ['octave', 'full'].map(function (v) {
          return <button key={v} className={'chipBtn' + (shownView === v ? ' on' : '')} onClick={function () { setView(v); }}>{v === 'octave' ? 'Lower octave' : 'Full pattern'}</button>;
        }) : null}
        {props.labelPick ? ['finger', 'name', 'degree'].filter(function (l) { return l !== 'finger' || canFinger; }).map(function (l) {
          return <button key={l} className={'chipBtn' + (shownLabel === l ? ' on' : '')} onClick={function () { setLabel(l); }}>{l === 'finger' ? 'Fingers' : l === 'name' ? 'Note names' : 'Scale steps'}</button>;
        }) : null}
        {props.play ? <button className={'btn sm ' + (playing ? 'danger' : 'primary')} onClick={toggle}>{playing ? 'Stop' : 'Play it'}</button> : null}
      </div>
      <div className="mBoardScroll" ref={scrollRef}>
        <BoardSvg frets={frets} window={w} label={'Pattern ' + id + ' in ' + keyName}>
          {notes.map(function (n) {
            const x = xAtFn(n.fret);
            const y = PAD_T + (5 - n.string) * DY;
            const isActive = activeNote && activeNote.string === n.string && activeNote.fret === n.fret;
            const text = shownLabel === 'finger' ? (n.finger ? (n.reach ? '4*' : String(n.finger)) : n.name) : shownLabel === 'degree' ? String(n.degree) : n.name;
            return (
              <g key={n.string + '-' + n.fret} style={{ cursor: 'pointer' }} opacity={below(n) ? 0.6 : 1}
                onClick={function () { playNote(n.string, n.fret, 1.6); }}>
                <circle cx={x} cy={y} r={n.root ? 12 : 10.5} fill={isActive ? '#ffc65c' : n.root ? '#f4f7fb' : '#35c46b'} stroke={n.root ? '#3b9dff' : '#14532d'} strokeWidth={n.root ? 3 : 1} strokeDasharray={below(n) ? '3 2' : undefined} />
                <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={n.root || isActive ? '#08121c' : '#042313'}>{text}</text>
              </g>
            );
          })}
        </BoardSvg>
      </div>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>
        White dot with a blue ring = tonic. Green = other notes of the scale. Tap a dot to hear it.
        {shownView === 'full' ? ' Dashed dots are below the lowest tonic.' : ''}
        {canFinger && notes.some(function (n) { return n.reach; }) ? ' 4* = reach up one fret with the pinky.' : ''}
      </p>
      {props.caption ? <p className="muted sm" style={{ margin: '2px 0 0' }}>{props.caption}</p> : null}
      <p className="mNoteList sm"><strong>Notes (low to high):</strong> {notes.map(function (n) { return n.name + '(' + stringNumber(n.string) + '/' + n.fret + ')'; }).join('  ')}</p>
    </div>
  );
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
