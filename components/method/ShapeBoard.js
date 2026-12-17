import { useEffect, useMemo, useRef, useState } from 'react';
import { stringNumber } from '../../lib/method/theory';
import { triadsOnSet, triadFingers, chordTones, chordName, arpNotes, QUALITY, STRING_SETS } from '../../lib/method/harmony';
import { scaleNotes, windowOf } from '../../lib/method/scales';
import { playNote, playSequence, strumChord } from '../../lib/audio';
import { BoardSvg, GEOM, xAtFn } from './PatternBoard';

const TONE_FILL = ['#f4f7fb', '#35c46b', '#6fb7ff', '#ffb347'];

// Chapter 4 board with two modes:
//  view 'triads': every close-position triad of one chord on one group of three strings, shown one at a time.
//  view 'arp':    the notes of one chord that sit inside one pattern, with the rest of the pattern as hollow dots.
export default function ShapeBoard(props) {
  const view = props.view || 'triads';
  const [root, setRoot] = useState(props.root || 'C');
  const [quality, setQuality] = useState(props.quality || 'maj');
  const [setId, setSetId] = useState(props.set || 3);
  const [idx, setIdx] = useState(0);
  const [pattern, setPattern] = useState(props.pattern || 3);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef(null);

  const triads = useMemo(function () { return view === 'triads' ? triadsOnSet(root, quality, setId) : []; }, [view, root, quality, setId]);
  const arp = useMemo(function () { return view === 'arp' ? arpNotes(pattern, props.keyName || root, root, quality) : []; }, [view, pattern, root, quality, props.keyName]);
  const arpAll = useMemo(function () { return view === 'arp' ? scaleNotes(pattern, props.keyName || root, 'major') : []; }, [view, pattern, root, props.keyName]);

  useEffect(function () { return function () { if (stopRef.current) { try { stopRef.current(); } catch (e) {} } }; }, []);
  useEffect(function () {
    if (stopRef.current) { try { stopRef.current(); } catch (e) {} stopRef.current = null; }
    setActive(-1); setPlaying(false); setIdx(0);
  }, [root, quality, setId, pattern]);

  const cur = triads[Math.min(idx, Math.max(0, triads.length - 1))];

  async function playArp() {
    if (playing) { if (stopRef.current) stopRef.current(); stopRef.current = null; setPlaying(false); setActive(-1); return; }
    setPlaying(true);
    const seq = arp.concat(arp.slice(0, -1).reverse()).map(function (n) { return { string: n.string, fret: n.fret, beats: 0.5 }; });
    const s = await playSequence(seq, 92, function (i) { setActive(i); }, function () { setPlaying(false); setActive(-1); stopRef.current = null; });
    if (!s) { setPlaying(false); return; }
    stopRef.current = s;
  }
  function strum() {
    if (!cur) return;
    const pos = [null, null, null, null, null, null];
    cur.notes.forEach(function (n) { pos[n.string] = n.fret; });
    strumChord(pos.map(function (x) { return x === null ? 'X' : x; }), true);
  }

  const roots = props.roots || ['C', 'G', 'D', 'A', 'E', 'F'];
  let frets = 12, win = null;
  if (view === 'triads') frets = Math.max(12, cur ? cur.hi + 1 : 12);
  else { const w = windowOf(pattern, props.keyName || root, 'major'); win = w; frets = Math.max(12, w.hi + 2); }

  const title = view === 'triads'
    ? root + ' ' + QUALITY[quality].label + ' triads on strings ' + (setId) + ', ' + (setId - 1) + ' and ' + (setId - 2)
    : chordName(root, quality) + ' arpeggio inside pattern ' + pattern;

  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>{title}</strong></div>
      {props.rootPick ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {roots.map(function (r) { return <button key={r} className={'chipBtn' + (r === root ? ' on' : '')} onClick={function () { setRoot(r); }}>{r}</button>; })}
        </div>
      ) : null}
      {props.qualityPick ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {['maj', 'min'].map(function (q) { return <button key={q} className={'chipBtn' + (q === quality ? ' on' : '')} onClick={function () { setQuality(q); }}>{QUALITY[q].label}</button>; })}
        </div>
      ) : null}
      {view === 'triads' ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {STRING_SETS.map(function (s) { return <button key={s.id} className={'chipBtn' + (s.id === setId ? ' on' : '')} onClick={function () { setSetId(s.id); }}>Strings {s.id}-{s.id - 2}</button>; })}
        </div>
      ) : null}
      {view === 'triads' && triads.length ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          <button className="btn sm ghost" aria-label="Previous shape" onClick={function () { setIdx((idx - 1 + triads.length) % triads.length); }}>‹ Prev</button>
          <button className="btn sm ghost" aria-label="Next shape" onClick={function () { setIdx((idx + 1) % triads.length); }}>Next ›</button>
          <button className="btn sm primary" onClick={strum}>Strum it</button>
          <span className="muted sm" style={{ alignSelf: 'center', flexBasis: '100%' }}>Shape {Math.min(idx, triads.length - 1) + 1} of {triads.length}: {cur.shape === 'root' ? 'root position' : cur.shape + ' inversion'} (bass {cur.bass})</span>
        </div>
      ) : null}
      {view === 'arp' ? (
        <div className="levelRow" style={{ margin: '4px 0' }}>
          {[1, 2, 3, 4, 5].map(function (p) { return <button key={p} className={'chipBtn' + (p === pattern ? ' on' : '')} onClick={function () { setPattern(p); }}>Pattern {p}</button>; })}
          <button className={'btn sm ' + (playing ? 'danger' : 'primary')} onClick={playArp}>{playing ? 'Stop' : 'Play it'}</button>
        </div>
      ) : null}
      <div className="mBoardScroll">
        <BoardSvg frets={frets} window={win ? { lo: win.lo === 0 ? 1 : win.lo, hi: win.hi } : (cur ? { lo: Math.max(1, cur.lo), hi: Math.max(1, cur.hi) } : null)} label={title}>
          {view === 'arp' ? arpAll.filter(function (n) { return !arp.some(function (a) { return a.string === n.string && a.fret === n.fret; }); }).map(function (n) {
            return <circle key={'g' + n.string + '-' + n.fret} cx={xAtFn(n.fret)} cy={GEOM.PAD_T + (5 - n.string) * GEOM.DY} r="7" fill="none" stroke="#8b97a3" strokeWidth="1.4" strokeDasharray="2 2" />;
          }) : null}
          {view === 'arp' ? arp.map(function (n, i) {
            const isA = active >= 0 && arp.concat(arp.slice(0, -1).reverse())[active] === n;
            return (
              <g key={n.string + '-' + n.fret} style={{ cursor: 'pointer' }} onClick={function () { playNote(n.string, n.fret, 1.6); }}>
                <circle cx={xAtFn(n.fret)} cy={GEOM.PAD_T + (5 - n.string) * GEOM.DY} r={n.root ? 12 : 10.5} fill={isA ? '#ffc65c' : TONE_FILL[n.tone]} stroke={n.root ? '#3b9dff' : '#123'} strokeWidth={n.root ? 3 : 1} />
                <text x={xAtFn(n.fret)} y={GEOM.PAD_T + (5 - n.string) * GEOM.DY + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#08121c">{n.name}</text>
              </g>
            );
          }) : null}
          {view === 'triads' && cur ? cur.notes.map(function (n, i) {
            const f = triadFingers(cur)[i];
            return (
              <g key={n.string + '-' + n.fret} style={{ cursor: 'pointer' }} onClick={function () { playNote(n.string, n.fret, 1.6); }}>
                <circle cx={xAtFn(n.fret)} cy={GEOM.PAD_T + (5 - n.string) * GEOM.DY} r={n.tone === 0 ? 12 : 10.5} fill={TONE_FILL[n.tone]} stroke={n.tone === 0 ? '#3b9dff' : '#123'} strokeWidth={n.tone === 0 ? 3 : 1} />
                <text x={xAtFn(n.fret)} y={GEOM.PAD_T + (5 - n.string) * GEOM.DY + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#08121c">{props.fingers ? f : n.name}</text>
              </g>
            );
          }) : null}
        </BoardSvg>
      </div>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>
        White dot with a blue ring = root. Green = third. Blue = fifth. Tap a dot to hear it.
        {view === 'arp' ? ' Hollow dashed circles are the other notes of the pattern.' : ' Only the three strings of the group are played; mute the others.'}
      </p>
      {props.caption ? <p className="muted sm" style={{ margin: '2px 0 0' }}>{props.caption}</p> : null}
      {view === 'triads' && cur ? <p className="mNoteList sm"><strong>Notes:</strong> {cur.notes.map(function (n) { return n.name + '(' + stringNumber(n.string) + '/' + n.fret + ')'; }).join('  ')}</p> : null}
      {view === 'arp' ? <p className="mNoteList sm"><strong>Notes (low to high):</strong> {arp.map(function (n) { return n.name + '(' + stringNumber(n.string) + '/' + n.fret + ')'; }).join('  ')}</p> : null}
    </div>
  );
}
