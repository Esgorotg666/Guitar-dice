import { useMemo, useState } from 'react';
import { fromLowestTonic, groupsOfFour, diatonicThirds, patternWindow, stringNumber } from '../../lib/method/theory';
import { playSequence } from '../../lib/audio';

export default function SeqView(props) {
  const id = props.pattern, key = props.keyName, kind = props.kind;
  const base = useMemo(function () { return fromLowestTonic(id, key); }, [id, key]);
  const groups = useMemo(function () { return kind === 'four' ? groupsOfFour(base) : diatonicThirds(base); }, [base, kind]);
  const [open, setOpen] = useState(false);
  const w = patternWindow(id, key);
  const stepOf = function (n) { return base.indexOf(n) + 1; };
  const up = groups.length / 2;
  const list = open ? groups : groups.slice(0, 5).concat(groups.slice(up, up + 3));
  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>Pattern {id} in {key}: {kind === 'four' ? 'groups of four' : 'diatonic thirds'}</strong></div>
      <p className="muted sm" style={{ margin: '2px 0 6px' }}>
        Steps are numbered from the lowest tonic (1) to the top of the pattern ({base.length}). Index finger at fret {w.lo}. Tap a group to hear it.
      </p>
      <div className="mChips">
        {list.map(function (g, i) {
          const idx = groups.indexOf(g);
          const dirDown = idx >= up;
          const steps = g.map(stepOf);
          const interval = kind === 'thirds' ? Math.abs(g[1].midi - g[0].midi) === 4 ? ' · major 3rd' : ' · minor 3rd' : '';
          return (
            <button key={i} className={'chipBtn mSeqChip' + (dirDown ? ' down' : '')}
              onClick={function () { playSequence(g.map(function (n) { return { string: n.string, fret: n.fret, beats: 0.5 }; }), 100); }}>
              <b>{steps.join('–')}</b>
              <span>{g.map(function (n) { return n.name; }).join(' ')}</span>
              <small>{g.map(function (n) { return stringNumber(n.string) + '/' + n.fret; }).join('  ')}{interval}</small>
            </button>
          );
        })}
      </div>
      <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={function () { setOpen(!open); }}>{open ? 'Show fewer' : 'Show all ' + groups.length + ' groups'}</button>
      {props.caption ? <p className="muted sm" style={{ margin: '6px 0 0' }}>{props.caption}</p> : null}
      <p className="muted sm" style={{ margin: '2px 0 0' }}>Small text under each group is string/fret.</p>
    </div>
  );
}
