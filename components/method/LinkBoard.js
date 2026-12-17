import { useEffect, useMemo, useRef, useState } from 'react';
import { KEYS, patternNotes, patternDef, patternWindow, stringNumber } from '../../lib/method/theory';
import { patternOrder, linkRoute, sharedNotes } from '../../lib/method/scales';
import { playSequence } from '../../lib/audio';
import { BoardSvg, GEOM, xAtFn } from './PatternBoard';

const LOW = '#ffb347', HIGH = '#6fb7ff';

// Two neighbouring patterns on one fretboard, the notes they share, and the string where the hand changes patterns.
export default function LinkBoard(props) {
  const [keyName, setKeyName] = useState(props.keyName || 'C');
  const [pair, setPair] = useState(props.pair || 0);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef(null);
  const order = patternOrder(keyName);
  const a = order[pair], b = order[pair + 1];
  const link = useMemo(function () { return linkRoute(a, b, keyName); }, [a, b, keyName]);
  const A = useMemo(function () { return patternNotes(a, keyName); }, [a, keyName]);
  const B = useMemo(function () { return patternNotes(b, keyName); }, [b, keyName]);
  const shared = useMemo(function () { return sharedNotes(a, b, keyName); }, [a, b, keyName]);
  const isShared = function (n) { return shared.some(function (x) { return x.string === n.string && x.fret === n.fret; }); };
  const wa = patternWindow(a, keyName), wb = patternWindow(b, keyName);
  const frets = Math.max(12, wb.hi + 2);
  const route = link ? link.route.concat(link.route.slice().reverse()) : [];

  useEffect(function () { return function () { if (stopRef.current) { try { stopRef.current(); } catch (e) {} } }; }, []);
  useEffect(function () {
    if (stopRef.current) { try { stopRef.current(); } catch (e) {} stopRef.current = null; }
    setActive(-1); setPlaying(false);
  }, [keyName, pair]);

  async function toggle() {
    if (playing) { if (stopRef.current) stopRef.current(); stopRef.current = null; setPlaying(false); setActive(-1); return; }
    setPlaying(true);
    const seq = route.map(function (n) { return { string: n.string, fret: n.fret, beats: 0.5 }; });
    const s = await playSequence(seq, 88, function (i) { setActive(i); }, function () { setPlaying(false); setActive(-1); stopRef.current = null; });
    if (!s) { setPlaying(false); return; }
    stopRef.current = s;
  }

  const scrollRef = useRef(null);
  useEffect(function () {
    const el = scrollRef.current;
    const svg = el && el.querySelector('svg');
    if (!svg) return;
    const ratio = svg.getBoundingClientRect().width / (GEOM.PAD_L + frets * GEOM.DX + 16);
    el.scrollLeft = Math.max(0, (GEOM.PAD_L + (Math.max(1, wa.lo) - 1.3) * GEOM.DX) * ratio - 10);
  }, [keyName, pair, frets, wa.lo]);

  const activeNote = active >= 0 ? route[active] : null;
  const dot = function (n, color, extra) {
    const x = xAtFn(n.fret), y = GEOM.PAD_T + (5 - n.string) * GEOM.DY;
    const on = activeNote && activeNote.string === n.string && activeNote.fret === n.fret;
    return (
      <g key={color + n.string + '-' + n.fret}>
        {extra ? <circle cx={x} cy={y} r="13.5" fill="none" stroke={extra} strokeWidth="3" /> : null}
        <circle cx={x} cy={y} r="10" fill={on ? '#ffffff' : color} stroke={n.root ? '#ffffff' : '#00000066'} strokeWidth={n.root ? 3 : 1} />
        <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#111">{n.name}</text>
      </g>
    );
  };

  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>Pattern {a} to pattern {b} in {keyName} major</strong></div>
      <div className="levelRow" style={{ margin: '4px 0' }}>
        {KEYS.map(function (k) { return <button key={k} className={'chipBtn' + (k === keyName ? ' on' : '')} onClick={function () { setKeyName(k); }}>{k}</button>; })}
      </div>
      <div className="levelRow" style={{ margin: '4px 0' }}>
        {[0, 1, 2, 3].map(function (i) {
          return <button key={i} className={'chipBtn' + (pair === i ? ' on' : '')} onClick={function () { setPair(i); }}>{order[i]} → {order[i + 1]}</button>;
        })}
        <button className={'btn sm ' + (playing ? 'danger' : 'primary')} onClick={toggle} disabled={!link}>{playing ? 'Stop' : 'Play the link'}</button>
      </div>
      <div className="mBoardScroll" ref={scrollRef}>
        <BoardSvg frets={frets} label={'Patterns ' + a + ' and ' + b + ' in ' + keyName}>
          {A.map(function (n) { return isShared(n) ? null : dot(n, LOW); })}
          {B.map(function (n) { return isShared(n) ? null : dot(n, HIGH); })}
          {shared.map(function (n) { return dot(n, LOW, HIGH); })}
          {link ? (
            <g>
              <line x1={xAtFn(link.from.fret)} y1={GEOM.PAD_T + (5 - link.string) * GEOM.DY} x2={xAtFn(link.to.fret)} y2={GEOM.PAD_T + (5 - link.string) * GEOM.DY} stroke="#ffffff" strokeWidth="2.5" strokeDasharray="4 3" />
              <text x={(xAtFn(link.from.fret) + xAtFn(link.to.fret)) / 2} y={GEOM.PAD_T + (5 - link.string) * GEOM.DY - 15} textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">shift {link.shift}</text>
            </g>
          ) : null}
        </BoardSvg>
      </div>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>
        <span className="mSwatch" style={{ background: LOW }} />Pattern {a} (frets {wa.lo === 0 ? 'open' : wa.lo}–{wa.hi}).{' '}
        <span className="mSwatch" style={{ background: HIGH }} />Pattern {b} (frets {wb.lo}–{wb.hi}). Dots with a blue ring are notes both patterns share.
      </p>
      {link ? (
        <p className="muted sm" style={{ margin: '2px 0 0' }}>
          Change patterns on string {stringNumber(link.string)}: the top note of pattern {a} there is {link.from.name} at fret {link.from.fret}; the next step up, {link.to.name} at fret {link.to.fret}, belongs to pattern {b}. Your hand moves {link.shift} frets. The link has {link.route.length} notes.
        </p>
      ) : null}
      <p className="muted sm" style={{ margin: '2px 0 0' }}>Shared notes: {shared.map(function (n) { return n.name + '(' + stringNumber(n.string) + '/' + n.fret + ')'; }).join('  ')}</p>
    </div>
  );
}
void patternDef;
