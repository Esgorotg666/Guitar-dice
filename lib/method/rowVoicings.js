// Picks the diagram for each chord of a key so that the seven chords of one key look
// different from each other (Learn > Keys and the "chords that belong to the key" row in
// Learn > Chords).
//
// Each chord starts from its usual diagram (the curated shape in Keys when there is one,
// otherwise the Chord Library's friendliest voicing). If two chords in the same key would
// look alike (the same picture moved up the neck, two long index-finger barres, or two small
// grips on the top three strings), one of them switches to another valid voicing of the same
// chord from the Chord Library, preferring low, familiar shapes. Every candidate comes from
// the Chord Library search or the curated data, so every note is a chord tone.

import { voicingsFor, positionsOf, tabString } from './chordLib.js';

const CURATED = { maj: '', min: 'm', dim: 'dim' };

export function bestVoicing(rootName, typeId) {
  const res = voicingsFor(rootName, typeId);
  let voicing = res.open[0];
  if (!voicing) {
    voicing = res.movable.slice().sort(function (a, b) {
      return a.baseFret - b.baseFret || b.count - a.count || (b.score - a.score);
    })[0];
  }
  return { res: res, voicing: voicing || res.all[0] };
}

function fromVoicing(v) {
  return { kind: 'voicing', voicing: v, frets: v.frets.slice(), positions: positionsOf(v), tab: v.tab };
}

function fromCurated(key, c) {
  const frets = c.positions.map(function (p) { return (p === 'X' || p === 'x') ? -1 : Number(p); });
  return { kind: 'curated', key: key, chord: Object.assign({ key: key }, c), frets: frets, positions: c.positions, tab: tabString(frets) };
}

function features(s) {
  const f = s.frets;
  const fr = f.filter(function (x) { return x > 0; });
  const mn = fr.length ? Math.min.apply(null, fr) : 0;
  const rel = f.map(function (x) { return x < 0 ? 'x' : x === 0 ? 'o' : String(Math.min(x - mn, 9)); }).join('');
  const atMin = [];
  f.forEach(function (x, i) { if (x === mn && x > 0) atMin.push(i); });
  let barre = false, span = 0;
  if (atMin.length >= 2) {
    const lo = atMin[0], hi = atMin[atMin.length - 1];
    let under = false;
    for (let i = lo; i <= hi; i++) if (f[i] < mn) under = true;
    // an index-finger barre drawn across 4 or more strings (E-shape and A-shape barres)
    if (!under && hi - lo >= 3 && (atMin.length >= 3 || hi - lo >= 4)) { barre = true; span = hi - lo; }
  }
  const sounded = f.filter(function (x) { return x >= 0; }).length;
  const top = f[0] < 0 && f[1] < 0 && f[2] < 0;
  return { rel: rel, longBarre: barre, span: span, sounded: sounded, top: top, mn: mn };
}

export function lookAlike(a, b) {
  const A = features(a), B = features(b);
  if (A.rel === B.rel) return 3;
  if (A.longBarre && B.longBarre) return 2;
  if (A.top && B.top) return 1;
  return 0;
}

function candidatesFor(rootName, typeId, data, useCurated) {
  const res = voicingsFor(rootName, typeId);
  const def = bestVoicing(rootName, typeId).voicing;
  const list = [];
  if (useCurated && data && data.chords && CURATED[typeId] !== undefined) {
    const k = rootName + CURATED[typeId];
    const raw = data.chords[k] || data.chords[k + '_barre'];
    if (raw) list.push(fromCurated(data.chords[k] ? k : k + '_barre', raw));
  }
  const lib = [def].concat(res.all.filter(function (v) { return v !== def; }));
  lib.forEach(function (v) { if (v) list.push(fromVoicing(v)); });
  // Keep familiar chords low on the neck: a shape whose lowest fretted note is above the
  // 7th fret is only a candidate when the usual diagram is already up there, or when the
  // chord has no lower shape at all.
  const lowEnough = function (s) { return features(s).mn <= 7; };
  if (lowEnough(list[0]) && list.some(lowEnough)) return list.filter(lowEnough);
  return list;
}

// chords: diatonic() entries. opts: { sevenths, data, curated }.
// Returns one shape per chord: { kind:'curated', chord, positions } or { kind:'voicing', voicing, positions }.
export function chooseRowShapes(chords, opts) {
  const o = opts || {};
  const items = chords.map(function (c) {
    const t = o.sevenths ? c.seventh : c.triad;
    return candidatesFor(c.rootName, t, o.data, !!o.curated && !o.sevenths);
  });
  const n = items.length;
  const cur = items.map(function (list) { return list[0]; });
  function score(arr) {
    let s = 0;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const k = lookAlike(arr[a], arr[b]);
      if (k) s += 100 * k + (b === a + 1 ? 20 : 0);
    }
    arr.forEach(function (v, j) {
      const idx = items[j].indexOf(v);
      const F = features(v);
      s += idx * 1.0 + Math.max(0, F.mn - 5) * 1.5 + (6 - F.sounded) * 0.1;
    });
    return s;
  }
  for (let pass = 0; pass < 6; pass++) {
    let improved = false;
    for (let j = 0; j < n; j++) {
      let bs = score(cur), bv = cur[j];
      for (let ci = 0; ci < items[j].length; ci++) {
        const v = items[j][ci];
        const old = cur[j];
        cur[j] = v;
        const s = score(cur);
        cur[j] = old;
        if (s < bs - 1e-9) { bs = s; bv = v; }
      }
      if (bv !== cur[j]) { cur[j] = bv; improved = true; }
    }
    if (!improved) break;
  }
  return cur;
}
