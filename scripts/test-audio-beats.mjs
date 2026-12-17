// playSequence timing: a note with beats:0 sounds together with the note before it.
// Run: node --no-warnings scripts/test-audio-beats.mjs
function node() {
  const t = {};
  return new Proxy(function () {}, {
    get(_, k) {
      if (k === 'then') return undefined;
      if (k in t) return t[k];
      if (k === 'gain' || k === 'frequency' || k === 'detune' || k === 'Q' || k === 'pan' || k === 'threshold' || k === 'knee' || k === 'ratio' || k === 'attack' || k === 'release') return node();
      return node();
    },
    set(_, k, v) { t[k] = v; return true; },
    apply() { return node(); }
  });
}
class FakeCtx {
  constructor() { this.currentTime = 0; this.state = 'running'; this.sampleRate = 44100; this.destination = node(); }
  resume() { return Promise.resolve(); }
  createBuffer(ch, len) { return { getChannelData() { return new Float32Array(len || 1); }, length: len || 1, numberOfChannels: ch || 1 }; }
}
['createGain', 'createBiquadFilter', 'createConvolver', 'createDynamicsCompressor', 'createOscillator', 'createBufferSource', 'createWaveShaper', 'createDelay', 'createStereoPanner', 'createAnalyser', 'createConstantSource'].forEach(function (m) { FakeCtx.prototype[m] = function () { return node(); }; });
globalThis.window = { AudioContext: FakeCtx, setTimeout: setTimeout };

const timers = [];
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = function (fn, ms) { timers.push({ fn: fn, ms: ms }); return 0; };
// Run every captured timer and keep the ones that report a step: { step index -> ms }. -1 is the end of the sequence.
async function stepTimes(notes, bpm) {
  timers.length = 0;
  let cur = null;
  const stop = await playSequence(notes, bpm, function (i) { cur = i; }, function () {});
  const out = {};
  timers.slice().forEach(function (t) { cur = null; try { t.fn(); } catch (e) {} if (cur !== null) out[cur] = t.ms; });
  return { stop: stop, at: out };
}

const { playSequence } = await import('../lib/audio.js');
let fails = 0;
function ok(c, m) { if (!c) { fails++; console.log('FAIL: ' + m); } }

// chord strum: first note carries the length, the rest are beats:0; then a single note of 1 beat.
const notes = [
  { string: 0, fret: 0, beats: 4 }, { string: 1, fret: 2, beats: 0 }, { string: 2, fret: 2, beats: 0 },
  { string: 3, fret: 0, beats: 1 }
];
const r = await stepTimes(notes, 60);
const a = r.at;
ok(r.stop, 'playSequence returned a stop function (fake audio context accepted)');
ok(Math.abs(a[1] - a[0]) < 60, 'beats:0 note starts with the previous note, got gap ' + (a[1] - a[0]) + ' ms');
ok(Math.abs(a[2] - a[0]) < 60, 'second beats:0 note also starts with the chord, got gap ' + (a[2] - a[0]) + ' ms');
ok(Math.abs((a[3] - a[0]) - 4000) < 60, 'next note starts after the 4-beat chord (4 s at 60 bpm), got ' + (a[3] - a[0]) + ' ms');
ok(Math.abs((a[-1] - a[0]) - 5000) < 60, 'sequence ends after 5 beats in total, got ' + (a[-1] - a[0]) + ' ms');

// a note without a beats value still defaults to 1 beat
const r2 = await stepTimes([{ string: 0, fret: 0 }, { string: 0, fret: 1 }], 60);
ok(Math.abs((r2.at[1] - r2.at[0]) - 1000) < 60, 'missing beats defaults to 1 beat, got ' + (r2.at[1] - r2.at[0]) + ' ms');

globalThis.setTimeout = realSetTimeout;
console.log(fails ? fails + ' failed' : 'ALL AUDIO TIMING CHECKS PASSED');
process.exit(fails ? 1 : 0);
