import { useEffect, useMemo, useRef, useState } from 'react';
import { playSequence } from '../../lib/audio';

const LINE = 14;
const TOP = 14;
const LEFT = 30;

function layout(notes, bpb, barsPerRow) {
  let t = 0;
  const placed = notes.map(function (n, i) {
    const p = Object.assign({}, n, { i: i, start: t, pick: i % 2 === 0 ? 'D' : 'U' });
    t += n.beats;
    return p;
  });
  const rowBeats = bpb * barsPerRow;
  const rows = [];
  placed.forEach(function (n) {
    const r = Math.floor((n.start + 1e-6) / rowBeats);
    if (!rows[r]) rows[r] = [];
    rows[r].push(n);
  });
  return { rows: rows, total: t, rowBeats: rowBeats };
}

export default function TabStaff(props) {
  const bpb = props.bpb || 4;
  const barsPerRow = props.barsPerRow || 2;
  const beatPx = props.beatPx || 46;
  const [bpm, setBpm] = useState(props.bpm || 70);
  const [attacks, setAttacks] = useState(1);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef(null);

  const notes = useMemo(function () {
    const base = props.notes || [];
    if (attacks === 1) return base;
    const out = [];
    base.forEach(function (n) {
      for (let k = 0; k < attacks; k++) out.push({ string: n.string, fret: n.fret, beats: n.beats / attacks });
    });
    return out;
  }, [props.notes, attacks]);

  const L = useMemo(function () { return layout(notes, bpb, barsPerRow); }, [notes, bpb, barsPerRow]);

  useEffect(function () {
    return function () { if (stopRef.current) { try { stopRef.current(); } catch (e) {} } };
  }, []);

  function stop() {
    if (stopRef.current) { try { stopRef.current(); } catch (e) {} stopRef.current = null; }
    setPlaying(false); setActive(-1);
  }
  async function play() {
    if (playing) { stop(); return; }
    setPlaying(true);
    const s = await playSequence(notes, bpm, function (i) { setActive(i); }, function () { setPlaying(false); setActive(-1); stopRef.current = null; });
    if (!s) { setPlaying(false); return; }
    stopRef.current = s;
  }

  const width = LEFT + L.rowBeats * beatPx + 12;
  const height = TOP + LINE * 5 + 62;
  const staffBottom = TOP + LINE * 5;

  return (
    <div className="mTab">
      <div className="mTabHead">
        <strong>{props.title}</strong>
        <div className="mTabCtl">
          <button className={'btn sm ' + (playing ? 'danger' : 'primary')} onClick={play}>{playing ? 'Stop' : 'Play'}</button>
          <label className="mTempo">
            <span>{bpm} BPM</span>
            <input type="range" min={40} max={160} step={2} value={bpm} onChange={function (e) { setBpm(Number(e.target.value)); }} />
          </label>
        </div>
      </div>
      {props.repeatControl ? (
        <div className="levelRow" style={{ margin: '2px 0 6px' }}>
          <span className="muted sm" style={{ alignSelf: 'center' }}>Attacks per note</span>
          {[1, 2, 3].map(function (k) {
            return <button key={k} className={'chipBtn' + (attacks === k ? ' on' : '')} onClick={function () { stop(); setAttacks(k); }}>{k}</button>;
          })}
        </div>
      ) : null}
      <div className="mTabScroll">
        {L.rows.map(function (row, ri) {
          if (!row) return null;
          const rowStart = ri * L.rowBeats;
          const xOf = function (n) { return LEFT + (n.start - rowStart) * beatPx + 8; };
          const lastBeat = Math.min(L.total, rowStart + L.rowBeats);
          const barLines = [];
          for (let b = 0; b <= barsPerRow; b++) {
            const bt = rowStart + b * bpb;
            if (bt <= lastBeat + 1e-6) barLines.push(b * bpb * beatPx + LEFT);
          }
          // beams: group consecutive short notes inside the same beat
          const beams = [];
          let cur = null;
          row.forEach(function (n) {
            const short = n.beats < 1 - 1e-6;
            const beat = Math.floor(n.start + 1e-6);
            if (short && cur && cur.beat === beat) cur.notes.push(n);
            else { cur = short ? { beat: beat, notes: [n] } : null; if (cur) beams.push(cur); }
          });
          return (
            <svg key={ri} viewBox={'0 0 ' + width + ' ' + height} style={{ width: '100%', maxWidth: width * 1.5, display: 'block' }} role="img" aria-label={'Tab row ' + (ri + 1)}>
              {[0, 1, 2, 3, 4, 5].map(function (i) {
                return <line key={i} x1={LEFT} x2={LEFT + L.rowBeats * beatPx + 4} y1={TOP + i * LINE} y2={TOP + i * LINE} stroke="#6b7a8d" strokeWidth="1" />;
              })}
              <text x="4" y={TOP + 2.5 * LINE + 4} fontSize="12" fill="#8b97a3" fontWeight="700">TAB</text>
              {barLines.map(function (x, i) { return <line key={'b' + i} x1={x} x2={x} y1={TOP} y2={staffBottom} stroke="#8b97a3" strokeWidth={i === 0 ? 2 : 1} />; })}
              {row.map(function (n) {
                const x = xOf(n);
                const y = TOP + (5 - n.string) * LINE;
                const on = n.i === active;
                const label = String(n.fret);
                const w = label.length * 7 + 4;
                return (
                  <g key={n.i}>
                    <rect x={x - w / 2} y={y - 7} width={w} height={14} rx="3" fill={on ? '#3b9dff' : '#0e141b'} />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill={on ? '#fff' : '#e8eef5'}>{label}</text>
                    {n.beats < 4 ? <line x1={x} x2={x} y1={staffBottom + 6} y2={staffBottom + 24} stroke="#c3ced9" strokeWidth="1.2" /> : null}
                    <text x={x} y={staffBottom + 40} textAnchor="middle" fontSize="9" fill={n.pick === 'D' ? '#7dffa8' : '#ffc65c'}>{n.pick === 'D' ? '▼' : '▲'}</text>
                    {Math.abs(n.beats - 1 / 3) < 1e-6 && n.start % 1 < 1e-6 ? <text x={x + 12} y={TOP - 4} fontSize="10" fill="#c3ced9" textAnchor="middle">3</text> : null}
                  </g>
                );
              })}
              {beams.map(function (g, bi) {
                if (g.notes.length < 2) return null;
                const x1 = xOf(g.notes[0]), x2 = xOf(g.notes[g.notes.length - 1]);
                const fine = g.notes.every(function (n) { return n.beats <= 0.25 + 1e-6; });
                return (
                  <g key={'bm' + bi}>
                    <line x1={x1} x2={x2} y1={staffBottom + 24} y2={staffBottom + 24} stroke="#c3ced9" strokeWidth="2.2" />
                    {fine ? <line x1={x1} x2={x2} y1={staffBottom + 19} y2={staffBottom + 19} stroke="#c3ced9" strokeWidth="2.2" /> : null}
                  </g>
                );
              })}
            </svg>
          );
        })}
      </div>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>Numbers are frets. {'▼'} down-pick, {'▲'} up-pick. Total length: {L.total % 1 === 0 ? L.total : L.total.toFixed(1)} beats.</p>
    </div>
  );
}
