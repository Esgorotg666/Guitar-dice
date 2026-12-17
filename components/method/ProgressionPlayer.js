import { useEffect, useRef, useState } from 'react';
import ChordDiagram from '../ChordDiagram';
import { chordColor } from '../../lib/theory';
import { ensureAudio, playClick, strumChord } from '../../lib/audio';
import { CHORDS, E_PROGRESSION, BB_PROGRESSION, AM_PROGRESSION, AM2_PROGRESSION, C_PROGRESSION, BLUES_PROGRESSION, chordLabels } from '../../lib/method/course';

const DEFS = { E: E_PROGRESSION, Bb: BB_PROGRESSION, Am: AM_PROGRESSION, Am2: AM2_PROGRESSION, C: C_PROGRESSION, Blues: BLUES_PROGRESSION };

export default function ProgressionPlayer(props) {
  const def = DEFS[props.prog];
  const [bpm, setBpm] = useState(props.bpm || 80);
  const [loops, setLoops] = useState(props.loops || 2);
  const [click, setClick] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [bar, setBar] = useState(-1);
  const timers = useRef([]);

  function clear() { timers.current.forEach(clearTimeout); timers.current = []; }
  useEffect(function () { return clear; }, []);
  function stop() { clear(); setPlaying(false); setBar(-1); }

  async function play() {
    if (playing) { stop(); return; }
    const ctx = await ensureAudio();
    if (!ctx) return;
    setPlaying(true);
    const spb = 60 / bpm;
    const beatsPerLoop = def.bars * def.bpb;
    const lead = 0.12; // seconds
    const t0 = ctx.currentTime + lead;
    const at = function (beat, fn) { timers.current.push(setTimeout(fn, Math.max(0, (lead + beat * spb) * 1000))); };
    for (let l = 0; l < loops; l++) {
      const off = l * beatsPerLoop;
      if (click) for (let b = 0; b < beatsPerLoop; b++) playClick(ctx, t0 + (off + b) * spb, b % def.bpb === 0, 'click');
      for (let b = 0; b < def.bars; b++) at(off + b * def.bpb, function () { setBar(b); });
      if (l === 0 && def.openingChord) at(0, function () { strumChord(CHORDS[def.openingChord].positions, true); });
      def.events.forEach(function (ev) {
        const beat = off + ev.at;
        // the pushed chord at the end of the last pass would belong to the next pass
        if (def.openingChord && ev.at >= beatsPerLoop - 0.5 && l === loops - 1) return;
        at(beat, function () { strumChord(CHORDS[ev.chord].positions, true); });
      });
    }
    at(loops * beatsPerLoop, function () { setPlaying(false); setBar(-1); });
  }

  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>Chord chart – {def.title}, 4/4</strong></div>
      <div className="mChart">
        {def.chart.map(function (c, i) {
          return <div key={i} className={'mBar' + (bar === i ? ' on' : '')}><small>bar {i + 1}</small><b>{c.join('  ')}</b></div>;
        })}
      </div>
      <div className="mCtl">
        <button className={'btn sm ' + (playing ? 'danger' : 'primary')} onClick={play}>{playing ? 'Stop' : 'Play progression'}</button>
        <label className="mTempo"><span>{bpm} BPM</span><input type="range" min={50} max={130} value={bpm} onChange={function (e) { setBpm(Number(e.target.value)); }} /></label>
        <label className="mTempo"><span>{loops} passes</span><input type="range" min={1} max={8} value={loops} onChange={function (e) { setLoops(Number(e.target.value)); }} /></label>
        <label className="mTempo"><input type="checkbox" checked={click} onChange={function (e) { setClick(e.target.checked); }} /> <span>click</span></label>
      </div>
      {def.shuffle ? <p className="muted sm" style={{ margin: '4px 0' }}>Shuffle: each chord is struck on the beat and again on the last third of the beat, long-short, long-short.</p> : null}
      {props.prog === 'Bb' ? <p className="muted sm" style={{ margin: '4px 0' }}>Changes are pushed: each chord strikes an eighth note before its bar. The chart shows where each bar belongs.</p> : null}
      <div className="chordRow">
        {def.show.map(function (k, i) {
          const c = CHORDS[k];
          return (
            <div key={k} className="chordCard" style={{ borderColor: chordColor(i).dot }} onClick={function () { strumChord(c.positions, true); }}>
              <strong>{c.name}</strong>
              <span className="chordPos">{(c.show || c.tones.map(function (t) { return t.replace('#', '♯'); })).join(' ')}</span>
              <ChordDiagram chord={{ name: c.name, positions: c.positions }} accent={chordColor(i)} noteLabels={chordLabels(c)} />
            </div>
          );
        })}
      </div>
      <p className="muted sm" style={{ margin: '4px 0 0' }}>Tap a chord card to hear it. X = do not play that string. Chord tone names are shown under each chord name.</p>
    </div>
  );
}
