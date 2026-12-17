import { useEffect, useMemo, useRef, useState } from 'react';
import { playSequence } from '../../lib/audio';

const LINE = 14;
const BASE_TOP = 14;
const BEND_LABEL = { 1: '\u00BD', 2: 'full', 3: '1\u00BD' };
const TECH_NAMES = { H: 'h = hammer-on', P: 'p = pull-off', S: '/ \\ = slide', B: 'curved arrow = bend (full = whole step, \u00BD = half step)', V: 'wavy line = vibrato' };

function hasCode(n, c) { return (n.tech || []).indexOf(c) >= 0; }
function isLegato(n) { return hasCode(n, 'H') || hasCode(n, 'P') || (hasCode(n, 'S') && n.slideFrom != null); }
function isVibrato(n) { return hasCode(n, '~') || hasCode(n, 'VW') || hasCode(n, 'VF') || hasCode(n, 'VD') || hasCode(n, 'VC'); }
const LEFT = 30;

function layout(notes, bpb, barsPerRow) {
  let t = 0;
  let picked = 0;
  const placed = notes.map(function (n, i) {
    // hammer-ons, pull-offs and tied slides are not picked again, so they do not get a pick direction
    const pick = isLegato(n) ? null : (picked++ % 2 === 0 ? 'D' : 'U');
    const p = Object.assign({}, n, { i: i, start: t, pick: pick });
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
  return { rows: rows, total: t, rowBeats: rowBeats, placed: placed };
}

// Marks for hammer-ons (h), pull-offs (p), slides, bends and vibrato, drawn around the fret number boxes.
function techMarks(n, prev, x, y, w, xOf, TOP, rowStart) {
  const out = [];
  const sameRow = prev && prev.start >= rowStart - 1e-6 && prev.string === n.string;
  if ((hasCode(n, 'H') || hasCode(n, 'P')) && sameRow) {
    const px = xOf(prev);
    const lab = hasCode(n, 'H') ? 'h' : 'p';
    out.push(
      <g key="leg">
        <path d={'M ' + (px + 2) + ' ' + (y - 9) + ' Q ' + ((px + x) / 2) + ' ' + (y - 24) + ' ' + (x - 2) + ' ' + (y - 9)} fill="none" stroke="#c3ced9" strokeWidth="1.3" />
        <text x={(px + x) / 2} y={y - 18} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffc65c">{lab}</text>
      </g>
    );
  }
  if (hasCode(n, 'S') && sameRow) {
    const px = xOf(prev);
    const pw = String(prev.fret).length * 7 + 4;
    const up = n.fret > prev.fret;
    const x1 = px + pw / 2 + 1, x2 = x - w / 2 - 1;
    out.push(<line key="sl" x1={x1} x2={x2} y1={up ? y + 5 : y - 5} y2={up ? y - 5 : y + 5} stroke="#ffc65c" strokeWidth="1.8" />);
  }
  if (hasCode(n, 'B')) {
    const semis = n.bendSemis || 2;
    const bx = x + w / 2;
    out.push(
      <g key="bend">
        <path d={'M ' + (bx + 1) + ' ' + (y - 3) + ' Q ' + (bx + 13) + ' ' + (y - 3) + ' ' + (bx + 13) + ' ' + (y - 17)} fill="none" stroke="#ffc65c" strokeWidth="1.6" />
        <path d={'M ' + (bx + 9) + ' ' + (y - 15) + ' L ' + (bx + 13) + ' ' + (y - 21) + ' L ' + (bx + 17) + ' ' + (y - 15) + ' Z'} fill="#ffc65c" />
        <text x={bx + 13} y={y - 25} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffc65c">{BEND_LABEL[semis] || semis}</text>
      </g>
    );
  }
  if (isVibrato(n)) {
    const vx = x + w / 2 + 3;
    const pts = [];
    for (let k = 0; k <= 16; k++) pts.push((vx + k * 1.8).toFixed(1) + ',' + (y - 9 + Math.sin(k * 1.6) * 2.6).toFixed(1));
    out.push(<polyline key="vib" points={pts.join(' ')} fill="none" stroke="#ffc65c" strokeWidth="1.4" />);
  }
  return out;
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
  const techOn = notes.some(function (n) { return n.tech && n.tech.length; });
  const chordNames = notes.some(function (n) { return n.chord; });
  const TOP = (techOn ? 32 : BASE_TOP) + (chordNames ? 14 : 0);
  const techUsed = [];
  notes.forEach(function (n) {
    (n.tech || []).forEach(function (c) {
      const k = c === 'H' || c === 'P' || c === 'S' || c === 'B' ? c : (isVibrato({ tech: [c] }) ? 'V' : null);
      if (k && techUsed.indexOf(k) < 0) techUsed.push(k);
    });
  });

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
                    {n.pick ? <text x={x} y={staffBottom + 40} textAnchor="middle" fontSize="9" fill={n.pick === 'D' ? '#7dffa8' : '#ffc65c'}>{n.pick === 'D' ? '▼' : '▲'}</text> : null}
                    {(n.with || []).map(function (x2, k) {
                      const y2 = TOP + (5 - x2.string) * LINE;
                      const lab2 = String(x2.fret);
                      const w2 = lab2.length * 7 + 4;
                      return (
                        <g key={'w' + k}>
                          <rect x={x - w2 / 2} y={y2 - 7} width={w2} height={14} rx="3" fill={on ? '#3b9dff' : '#0e141b'} />
                          <text x={x} y={y2 + 4} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill={on ? '#fff' : '#e8eef5'}>{lab2}</text>
                        </g>
                      );
                    })}
                    {n.chord ? <text x={x + (n.with && n.with.length ? 12 : 0)} y={TOP - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffc65c">{n.chord}</text> : null}
                    {techMarks(n, L.placed[n.i - 1], x, y, w, xOf, TOP, rowStart)}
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
      {techUsed.length ? <p className="muted sm" style={{ margin: '4px 0 0' }}>Techniques: {techUsed.map(function (k) { return TECH_NAMES[k]; }).join(', ')}. Notes joined by a technique are not picked again.</p> : null}
      <p className="muted sm" style={{ margin: '4px 0 0' }}>{notes.some(function (n) { return n.with && n.with.length; }) ? 'Numbers stacked in one column are played together. ' : ''}Numbers are frets. {'▼'} down-pick, {'▲'} up-pick. Total length: {L.total % 1 === 0 ? L.total : L.total.toFixed(1)} beats.</p>
    </div>
  );
}
