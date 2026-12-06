import { useEffect, useRef, useState } from 'react';
import { ensureAudio, playClick } from '../../lib/audio';
import { RHYTHMS } from '../../lib/method/course';

const COUNT = ['1', '&', '2', '&', '3', '&', '4', '&'];

export default function RhythmGrid() {
  const [bpm, setBpm] = useState(70);
  const [which, setWhich] = useState(-1);
  const timer = useRef(null);
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);

  async function play(i) {
    if (which === i) { clearTimeout(timer.current); setWhich(-1); return; }
    const ctx = await ensureAudio();
    if (!ctx) return;
    setWhich(i);
    const eighth = 60 / bpm / 2;
    const t0 = ctx.currentTime + 0.1;
    const bars = 2;
    for (let b = 0; b < bars; b++) {
      RHYTHMS[i].cells.split('').forEach(function (c, k) {
        if (c === 'x') playClick(ctx, t0 + (b * 8 + k) * eighth, k === 0, 'wood');
      });
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(function () { setWhich(-1); }, (0.1 + bars * 8 * eighth) * 1000);
  }

  return (
    <div className="mBoard">
      <div className="mBoardHead"><strong>Four rhythms to clap</strong></div>
      <label className="mTempo" style={{ margin: '4px 0' }}><span>{bpm} BPM</span><input type="range" min={50} max={110} value={bpm} onChange={function (e) { setBpm(Number(e.target.value)); }} /></label>
      {RHYTHMS.map(function (r, i) {
        return (
          <div key={i} className="mRhythm">
            <div className="mRhythmTop"><span>{i + 1}. {r.name}</span><button className={'btn sm ' + (which === i ? 'danger' : 'ghost')} onClick={function () { play(i); }}>{which === i ? 'Stop' : 'Hear it'}</button></div>
            <div className="mCells">
              {r.cells.split('').map(function (c, k) {
                return (
                  <div key={k} className={'mCell ' + (c === 'x' ? 'hit' : c === '-' ? 'rest' : 'hold')}>
                    <small>{COUNT[k]}</small>
                    <b>{c === 'x' ? '●' : c === '-' ? 'z' : '–'}</b>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <p className="muted sm" style={{ margin: '6px 0 0' }}>● = play or clap, – = let the previous note ring, z = rest (stay silent but keep counting). Each row is one bar of 4/4. Then play a scale note on every ●: first the same note, then climbing the scale one note per ●.</p>
    </div>
  );
}
