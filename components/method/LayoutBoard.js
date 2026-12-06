import { useMemo, useState } from 'react';
import { KEYS, PATTERNS, patternNotes, patternWindow, stackedAt, KEY_BY_PC } from '../../lib/method/theory';
import { playNote } from '../../lib/audio';
import { BoardSvg, GEOM, xAtFn } from './PatternBoard';

const COLORS = { 1: '#ff7a7a', 2: '#ffb347', 3: '#ffe066', 4: '#5ee6a8', 5: '#6fb7ff' };

export function LayoutBoard(props) {
  const [keyName, setKeyName] = useState(props.keyName || 'C');
  const [which, setWhich] = useState(0); // 0 = all
  const wins = PATTERNS.map(function (p) { return Object.assign({ id: p.id, shape: p.shape }, patternWindow(p.id, keyName)); });
  const frets = Math.max(12, Math.max.apply(null, wins.map(function (w) { return w.hi + 1; })));
  const cells = useMemo(function () {
    const map = {};
    PATTERNS.forEach(function (p) {
      patternNotes(p.id, keyName).forEach(function (n) {
        const k = n.string + '-' + n.fret;
        if (!map[k]) map[k] = { n: n, ids: [] };
        map[k].ids.push(p.id);
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }, [keyName]);
  const shown = cells.filter(function (c) { return !which || c.ids.indexOf(which) >= 0; });
  const sorted = wins.slice().sort(function (a, b) { return a.lo - b.lo; });
  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>The five patterns in {keyName} major</strong></div>
      <div className="levelRow" style={{ margin: '4px 0' }}>
        {KEYS.map(function (k) { return <button key={k} className={'chipBtn' + (k === keyName ? ' on' : '')} onClick={function () { setKeyName(k); }}>{k}</button>; })}
      </div>
      <div className="levelRow" style={{ margin: '4px 0' }}>
        <button className={'chipBtn' + (!which ? ' on' : '')} onClick={function () { setWhich(0); }}>All</button>
        {PATTERNS.map(function (p) {
          return <button key={p.id} className={'chipBtn' + (which === p.id ? ' on' : '')} style={{ borderColor: COLORS[p.id] }} onClick={function () { setWhich(p.id); }}>{p.id} · {p.shape}</button>;
        })}
      </div>
      <div className="mBoardScroll">
        <BoardSvg frets={frets} label={'All five patterns in ' + keyName}>
          {shown.map(function (c) {
            const n = c.n;
            const x = xAtFn(n.fret);
            const y = GEOM.PAD_T + (5 - n.string) * GEOM.DY;
            const first = which || c.ids[0];
            const second = !which && c.ids.length > 1 ? c.ids[1] : null;
            return (
              <g key={n.string + '-' + n.fret} style={{ cursor: 'pointer' }} onClick={function () { playNote(n.string, n.fret, 1.4); }}>
                {second ? <circle cx={x} cy={y} r="12.5" fill="none" stroke={COLORS[second]} strokeWidth="3" /> : null}
                <circle cx={x} cy={y} r="9.5" fill={COLORS[first]} stroke={n.root ? '#ffffff' : '#00000055'} strokeWidth={n.root ? 3 : 1} />
                <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#111">{n.name}</text>
              </g>
            );
          })}
        </BoardSvg>
      </div>
      <p className="muted sm" style={{ margin: '4px 0' }}>Tonic notes have a white outline. Where two patterns share a note, the dot has a second colored ring.</p>
      <table className="mTable">
        <thead><tr><th>Pattern</th><th>Open chord</th><th>Frets</th></tr></thead>
        <tbody>
          {sorted.map(function (w) {
            return <tr key={w.id}><td><span className="mSwatch" style={{ background: COLORS[w.id] }} />{w.id}</td><td>{w.shape}</td><td>{w.lo === 0 ? 'open' : w.lo}–{w.hi}</td></tr>;
          })}
        </tbody>
      </table>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>In the key of C the patterns run 1, 2, 3, 4, 5 up the neck. In other keys the order starts at a different pattern and wraps around, because the whole set repeats every 12 frets.</p>
    </div>
  );
}

export function StackedTable(props) {
  const [pos, setPos] = useState(props.position || 2);
  const rows = stackedAt(pos);
  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>Same spot, five keys</strong></div>
      <p className="muted sm" style={{ margin: '2px 0 6px' }}>Pick the fret where the pattern's lowest finger starts. Each pattern gives a different key in that spot.</p>
      <div className="levelRow" style={{ margin: '4px 0' }}>
        {[1, 2, 3, 4, 5, 7, 9, 10, 12].map(function (p) { return <button key={p} className={'chipBtn' + (p === pos ? ' on' : '')} onClick={function () { setPos(p); }}>{p}</button>; })}
      </div>
      <table className="mTable">
        <thead><tr><th>Pattern</th><th>Open chord</th><th>Key</th><th>Frets used</th></tr></thead>
        <tbody>{rows.map(function (r) { return <tr key={r.id}><td>{r.id}</td><td>{r.shape}</td><td><strong>{r.key} major</strong></td><td>{r.lo}–{r.hi}</td></tr>; })}</tbody>
      </table>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>Keys are spelled with flats for the black-key notes (D♭ rather than C♯); they are the same notes.</p>
    </div>
  );
}
void KEY_BY_PC;
