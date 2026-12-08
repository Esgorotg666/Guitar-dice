import { useState } from 'react';
import ChordDiagram from './ChordDiagram';
import { ChordBox } from './method/ChordGuide';
import { NOTE_NAMES, chordColor, voicingLabel } from '../lib/theory';
import { MODES, modeById, keySpelling, diatonic, scaleText } from '../lib/method/keyChords';
import { voicingsFor, positionsOf, chordInfo, pretty } from '../lib/method/chordLib';
import { strumChord } from '../lib/audio';

// Curated diagram keys in musicdata.json for the plain triads ("Dm", "Bdim").
const CURATED = { maj: '', min: 'm', dim: 'dim' };

export default function KeyExplorer(props) {
  const data = props.data || { chords: {} };
  const [root, setRoot] = useState('C');
  const [modeId, setModeId] = useState('major');
  const [sevenths, setSevenths] = useState(false);
  const [problem, setProblem] = useState(false);
  const [ringing, setRinging] = useState(-1);
  const ks = keySpelling(root, root.indexOf('#') > -1 ? 'sharp' : 'flat', modeId);
  const mode = modeById(modeId);
  const chords = diatonic(ks.rootName, modeId);
  const rel = modeId === 'major' || modeId === 'minor'
    ? diatonic(ks.rootName, modeId)[modeId === 'major' ? 5 : 2]
    : null;
  const relative = rel ? pretty(rel.rootName) + (modeId === 'major' ? 'm' : '') : null;

  function play(i, positions) {
    setRinging(i);
    window.setTimeout(function () { setRinging(function (c) { return c === i ? -1 : c; }); }, 900);
    strumChord(positions, true).then(function (ok) { setProblem(!ok); }).catch(function () { setProblem(true); });
  }

  return (
    <div className="card">
      <h3>Key explorer</h3>
      <p className="muted sm">
        Pick a key and a scale. See every chord that belongs to it, as triads or 7th chords. Tap a chord to hear it.
        {relative ? <span> Relative {modeId === 'major' ? 'minor' : 'major'}: <b>{relative}</b>.</span> : null}
      </p>
      <div className="optRow" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
        {NOTE_NAMES.map(function (n) {
          return (
            <button
              key={n}
              className={'chipBtn' + (root === n ? ' on' : '')}
              onClick={function () { setRoot(n); }}
            >{n}</button>
          );
        })}
      </div>
      <div className="optRow" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
        {MODES.map(function (m) {
          return <button key={m.id} className={'chipBtn' + (modeId === m.id ? ' on' : '')} onClick={function () { setModeId(m.id); }}>{m.label}</button>;
        })}
      </div>
      <div className="optRow" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
        <button className={'chipBtn' + (!sevenths ? ' on' : '')} onClick={function () { setSevenths(false); }}>Triads</button>
        <button className={'chipBtn' + (sevenths ? ' on' : '')} onClick={function () { setSevenths(true); }}>7th chords</button>
      </div>
      <p className="muted sm" style={{ margin: '0 0 8px' }}>
        {pretty(ks.rootName)} {mode.label.toLowerCase()}: <b>{scaleText(ks.rootName, modeId)}</b>
      </p>
      {problem ? <p className="muted sm" role="status">No sound? Tap a chord again, and check your phone is not on silent.</p> : null}
      <div className="chordRow">
        {chords.map(function (c, i) {
          const typeId = sevenths ? c.seventh : c.triad;
          const roman = sevenths ? c.romanSeventh : c.romanTriad;
          const info = chordInfo(c.rootName, typeId);
          const curatedKey = !sevenths && CURATED[typeId] !== undefined ? c.rootName + CURATED[typeId] : null;
          const raw = curatedKey ? (data.chords[curatedKey] || data.chords[curatedKey + '_barre']) : null;
          const chord = raw ? Object.assign({ key: curatedKey }, raw) : null;
          const v = voicingsFor(c.rootName, typeId).all[0];
          const col = chordColor(i);
          return (
            <div
              key={roman + info.symbol}
              className="chordCard"
              role="button"
              tabIndex={0}
              aria-label={'Hear ' + info.title}
              style={{ borderColor: ringing === i ? '#b6ff00' : col.dot, cursor: 'pointer' }}
              onClick={function () { play(i, chord ? chord.positions : positionsOf(v)); }}
              onKeyDown={function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(i, chord ? chord.positions : positionsOf(v)); } }}
            >
              <strong>{roman}</strong>
              <span style={{ display: 'block', fontSize: '1.1rem' }}>{info.symbol}</span>
              {chord ? (
                <div>
                  <span className="chordPos">{voicingLabel(chord)}</span>
                  <ChordDiagram chord={chord} accent={col} />
                </div>
              ) : v ? (
                <div><ChordBox voicing={v} label={info.symbol + ' chord diagram, frets ' + v.tab} /></div>
              ) : null}
            </div>
          );
        })}
      </div>
      {props.onOpenChords ? (
        <button className="btn primary wide" style={{ marginTop: 14 }} onClick={function () { props.onOpenChords(root, modeId); }}>
          {'See every chord type in ' + pretty(ks.rootName) + ' (sus, 9ths, 6ths and more)'}
        </button>
      ) : null}
    </div>
  );
}
