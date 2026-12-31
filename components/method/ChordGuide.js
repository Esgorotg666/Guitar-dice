import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  NATURAL_ROOTS, ACCIDENTAL_ROOTS, CHORD_TYPES, FAMILY_INFO,
  voicingsFor, chordInfo, positionsOf, pretty, prettyNote, plainEquivalent
} from '../../lib/method/chordLib';
import { GROUPS, MODES, modeById, keySpelling, diatonic, scaleText } from '../../lib/method/keyChords';
import { strumChord, playProgressionChords } from '../../lib/audio';
import { bestVoicing, chooseRowShapes } from '../../lib/method/rowVoicings';

const STORE = 'gdChordLib.v1';
const EXTRA_FROM = 16; // chord types after the first 16 are shown under "More chords"

function load() {
  try {
    const v = JSON.parse(window.localStorage.getItem(STORE) || '{}') || {};
    return v;
  } catch (e) { return {}; }
}
function save(v) {
  try { window.localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {}
}

function rootNameFor(key, spell) {
  const acc = ACCIDENTAL_ROOTS.filter(function (r) { return r.flat === key || r.sharp === key; })[0];
  if (!acc) return key;
  return spell === 'sharp' ? acc.sharp : acc.flat;
}

const STR_X = [0, 1, 2, 3, 4, 5];

export function ChordBox(props) {
  const v = props.voicing;
  // Diagrams that spell a note with a double sharp or flat get a second label line, so they grow a little.
  const hasPlain = v.notes.some(function (n) { return !!plainEquivalent(n); });
  const W = 176, H = hasPlain ? 226 : 214, padX = 30, top = 34, dx = 23, dy = 22, rows = 5;
  const base = v.baseFret;
  const x = function (i) { return padX + dx * i; };
  const rowY = function (fret) { return top + dy * (fret - base + 0.5); };
  const labelY = top + rows * dy + 20;
  const barre = v.barre;
  const nums = [];
  for (let r = 0; r < rows; r++) nums.push(base + r);
  const gridBottom = top + rows * dy;
  return (
    <svg className="cvBox" viewBox={'0 0 ' + W + ' ' + H} role="img" aria-label={props.label}>
      <rect x="0" y="0" width={W} height={H} rx="10" fill="#150f0a" />
      <rect x={padX - 9} y={top - 7} width={dx * 5 + 18} height={rows * dy + 14} rx="5" fill="#2a1a10" />
      {base === 1
        ? <rect x={padX - 3} y={top - 5} width={dx * 5 + 6} height={5} rx="1.5" fill="#efe3c4" />
        : <rect x={padX - 1} y={top - 1} width={dx * 5 + 2} height={2} fill="#b7a27a" />}
      {[1, 2, 3, 4, 5].map(function (r) {
        return <rect key={'f' + r} x={padX - 1} y={top + dy * r - 1} width={dx * 5 + 2} height={2} fill="#b7a27a" opacity="0.9" />;
      })}
      {STR_X.map(function (i) {
        return <line key={'s' + i} x1={x(i)} y1={top} x2={x(i)} y2={gridBottom} stroke="#e6d7b8" strokeWidth={1 + i * 0.14} opacity="0.85" />;
      })}
      {nums.map(function (n, r) {
        return <text key={'n' + r} x={padX - 13} y={top + dy * (r + 0.5) + 3.5} className="cvFretNum" textAnchor="middle">{n}</text>;
      })}
      {barre ? (
        <g>
          <rect x={x(barre.from) - 10} y={rowY(barre.fret) - 9} width={dx * (barre.to - barre.from) + 20} height={18} rx="9" className="cvBarre" />
          <text x={x(barre.from)} y={rowY(barre.fret) + 4} className="cvDotText" textAnchor="middle">1</text>
        </g>
      ) : null}
      {v.frets.map(function (f, i) {
        if (f < 0) return <text key={'m' + i} x={x(i)} y={20} className="cvMute" textAnchor="middle">x</text>;
        if (f === 0) {
          const isRoot = v.ints[i] === 'R';
          return <circle key={'o' + i} cx={x(i)} cy={16} r={5.5} className={isRoot ? 'cvOpen cvOpenRoot' : 'cvOpen'} />;
        }
        if (barre && f === barre.fret && i >= barre.from && i <= barre.to) return null;
        const isRoot = v.ints[i] === 'R';
        const fg = v.fingers.fingers[i];
        return (
          <g key={'d' + i}>
            <circle cx={x(i)} cy={rowY(f)} r={9.5} className={isRoot ? 'cvDot cvDotRoot' : 'cvDot'} />
            {fg ? <text x={x(i)} y={rowY(f) + 4} className="cvDotText" textAnchor="middle">{fg}</text> : null}
          </g>
        );
      })}
      {v.frets.map(function (f, i) {
        if (f < 0) return null;
        return (
          <g key={'l' + i}>
            <text x={x(i)} y={labelY} className={v.ints[i] === 'R' ? 'cvInt cvIntRoot' : 'cvInt'} textAnchor="middle">{pretty(v.ints[i])}</text>
            <text x={x(i)} y={labelY + 16} className="cvNote" textAnchor="middle">
              {pretty(v.notes[i])}
              {plainEquivalent(v.notes[i]) ? (
                <tspan x={x(i)} dy="12" className="cvNoteAlt">{'(' + pretty(plainEquivalent(v.notes[i])) + ')'}</tspan>
              ) : null}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// One audio path for the whole library. strumChord() is the same helper the roll screen uses.
// It is called straight from the tap handler, so the audio context starts inside the user
// gesture (required on iOS Safari).
function useStrum() {
  const [ringing, setRinging] = useState('');
  const [problem, setProblem] = useState(false);
  const timers = useRef([]);
  useEffect(function () {
    return function () { timers.current.forEach(function (t) { window.clearTimeout(t); }); };
  }, []);
  const mark = useCallback(function (id, ms) {
    setRinging(id);
    timers.current.push(window.setTimeout(function () { setRinging(function (cur) { return cur === id ? '' : cur; }); }, ms));
  }, []);
  const strum = useCallback(function (id, v) {
    mark(id, 900);
    let p;
    try { p = strumChord(positionsOf(v), true); } catch (e) { p = Promise.resolve(false); }
    p.then(function (ok) { setProblem(!ok); }).catch(function () { setProblem(true); });
  }, [mark]);
  const strumAll = useCallback(function (items, gap) {
    let p;
    try {
      p = playProgressionChords(items.map(function (it) { return { positions: positionsOf(it.voicing) }; }), gap);
    } catch (e) { p = Promise.resolve(false); }
    p.then(function (ok) { setProblem(!ok); }).catch(function () { setProblem(true); });
    items.forEach(function (it, i) {
      timers.current.push(window.setTimeout(function () { mark(it.id, gap - 80); }, 60 + i * gap));
    });
  }, [mark]);
  return { ringing: ringing, problem: problem, strum: strum, strumAll: strumAll };
}

function SoundNote(props) {
  if (!props.show) return null;
  return (
    <p className="cvSoundNote" role="status">
      No sound? Tap a chord again. On an iPhone, check that the ringer switch is not on silent and the volume is up.
    </p>
  );
}

// The tile shows the friendliest voicing: an open shape when the chord has one, otherwise the
// movable shape that sits lowest on the neck (most strings sounding wins a tie).
function ChordTile(props) {
  const best = bestVoicing(props.rootName, props.typeId);
  const v = props.voicing || best.voicing;
  const info = best.res.info;
  const id = props.tileId;
  const label = info.symbol + (props.tag ? ' (' + props.tag + ')' : '');
  const notes = info.tones.map(function (t) { return prettyNote(t.name); }).join(' ');
  if (!v) return null;
  return (
    <div className={'cvTile' + (props.ringing === id ? ' ringing' : '')}>
      <button
        type="button" className="cvTileMain"
        onClick={function () { props.onPlay(id, v); }}
        aria-label={'Hear ' + info.title + (props.tag ? ', ' + props.tag : '')}
      >
        <span className="cvTileTop">{props.tag || info.type.label}</span>
        <strong className="cvTileName">{info.symbol}</strong>
        <ChordBox voicing={v} label={label + ' chord diagram, frets ' + v.tab} />
        <span className="cvTileNotes">{notes}</span>
        <span className="cvTilePlay" aria-hidden="true">{props.ringing === id ? 'Playing\u2026' : '\u25B6 Tap to hear'}</span>
      </button>
      <button type="button" className="cvTileMore" onClick={function () { props.onMore(props.rootName, props.typeId); }}>
        {best.res.all.length + ' voicings \u203A'}
      </button>
    </div>
  );
}

function VoicingCard(props) {
  const v = props.voicing, info = props.info;
  const id = 'v:' + info.symbol + ':' + v.tab;
  const busy = props.ringing === id;
  function play() { props.onPlay(id, v); }
  let where = 'Open position';
  if (v.family !== 'open') {
    where = v.barre ? 'Barre at fret ' + v.barre.fret : 'Starts at fret ' + v.baseFret;
    if (v.barre && v.barre.from > v.bassString) where = 'Mini-barre at fret ' + v.barre.fret;
  }
  const fingerText = v.frets.map(function (f, i) { return f < 0 ? 'x' : (v.fingers.fingers[i] || 'o'); }).join(' ');
  const label = info.symbol + ' voicing, frets ' + v.tab + ', ' + where;
  return (
    <article className={'cvCard' + (busy ? ' ringing' : '')}>
      <div className="cvCardHead">
        <strong>{where}</strong>
        <code className="cvTab">{v.tab}</code>
      </div>
      <button type="button" className="cvBoxBtn" onClick={play} aria-label={'Strum ' + label}>
        <ChordBox voicing={v} label={label} />
      </button>
      <p className="cvFingers"><span>Fingers</span> {fingerText}</p>
      <button type="button" className={'btn primary cvStrum' + (busy ? ' busy' : '')} onClick={play}>
        {busy ? 'Strumming\u2026' : '\u25B6 Strum'}
      </button>
    </article>
  );
}

function TypeMenu(props) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const btn = useRef(null);
  const current = props.types.filter(function (t) { return t.id === props.value; })[0] || props.types[0];

  useEffect(function () {
    if (!open) return undefined;
    function onDown(e) { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); }
    function onKey(e) { if (e.key === 'Escape') { setOpen(false); if (btn.current) btn.current.focus(); } }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return function () {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="cvSelectWrap" ref={wrap}>
      <button
        type="button" ref={btn} className={'cvSelectBtn' + (open ? ' open' : '')}
        aria-haspopup="listbox" aria-expanded={open}
        onClick={function () { setOpen(!open); }}
      >
        <span className="cvSelectSym">{pretty(props.rootName) + current.symbol}</span>
        <span className="cvSelectLabel">{current.label}</span>
        <span className="cvCaret" aria-hidden="true">{open ? '\u25B2' : '\u25BC'}</span>
      </button>
      {open ? (
        <ul className="cvMenu" role="listbox" aria-label="Chord type">
          {props.types.map(function (t, i) {
            return (
              <li key={t.id} role="presentation">
                {i === EXTRA_FROM ? <div className="cvMenuDivider">More chords</div> : null}
                <button
                  type="button" role="option" aria-selected={t.id === props.value}
                  className={'cvOpt' + (t.id === props.value ? ' on' : '')}
                  onClick={function () { props.onChange(t.id); setOpen(false); }}
                >
                  <span className="cvOptSym">{pretty(props.rootName) + t.symbol}</span>
                  <span className="cvOptLabel">{t.label}</span>
                  <span className="cvOptFormula">{t.iv.map(function (iv) { return pretty(iv.n); }).join(' ')}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export default function ChordGuide(props) {
  const [rootKey, setRootKey] = useState('C');
  const [modeId, setModeId] = useState('major');
  const [sevenths, setSevenths] = useState(false);
  const [spell, setSpell] = useState('flat');
  const [detail, setDetail] = useState({ rootName: null, typeId: 'maj' });
  const [ready, setReady] = useState(false);
  const sound = useStrum();
  const detailRef = useRef(null);

  useEffect(function () {
    const s = load();
    const okRoot = NATURAL_ROOTS.indexOf(s.root) > -1 || ACCIDENTAL_ROOTS.some(function (r) { return r.flat === s.root; });
    if (okRoot) setRootKey(s.root);
    if (CHORD_TYPES.some(function (t) { return t.id === s.type; })) setDetail({ rootName: null, typeId: s.type });
    if (s.spell === 'sharp' || s.spell === 'flat') setSpell(s.spell);
    if (MODES.some(function (m) { return m.id === s.mode; })) setModeId(s.mode);
    if (s.sevenths === true) setSevenths(true);
    // Opened from the Keys tab: jump straight to the key and scale the player was looking at.
    if (props.startRoot) {
      const acc = ACCIDENTAL_ROOTS.filter(function (r) { return r.flat === props.startRoot || r.sharp === props.startRoot; })[0];
      if (acc) { setRootKey(acc.flat); setSpell(acc.sharp === props.startRoot ? 'sharp' : 'flat'); }
      else if (NATURAL_ROOTS.indexOf(props.startRoot) > -1) setRootKey(props.startRoot);
      setDetail({ rootName: null, typeId: 'maj' });
    }
    if (props.startMode && MODES.some(function (m) { return m.id === props.startMode; })) setModeId(props.startMode);
    setReady(true);
  }, [props.startRoot, props.startMode]);

  // Tell the page which key is on screen so the address bar can follow it.
  useEffect(function () {
    if (ready && props.onKeyChange) props.onKeyChange(rootNameFor(rootKey, spell), modeId);
  }, [ready, rootKey, spell, modeId]);

  function update(next) {
    const merged = Object.assign({ root: rootKey, type: detail.typeId, spell: spell, mode: modeId, sevenths: sevenths }, next);
    save(merged);
  }
  function pickRoot(k) { setRootKey(k); setDetail({ rootName: null, typeId: detail.typeId }); update({ root: k }); }
  function pickType(id) { setDetail({ rootName: detail.rootName, typeId: id }); update({ type: id }); }
  function pickSpell(sp) { setSpell(sp); setDetail({ rootName: null, typeId: detail.typeId }); update({ spell: sp }); }
  function pickMode(id) { setModeId(id); update({ mode: id }); }
  function pickSevenths(on) { setSevenths(on); update({ sevenths: on }); }
  function openDetail(rootName, typeId) {
    setDetail({ rootName: rootName, typeId: typeId });
    update({ type: typeId });
    window.setTimeout(function () {
      if (detailRef.current && detailRef.current.scrollIntoView) detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }

  // Root key for accidentals is always stored by the flat name; the spelling toggle only changes the label.
  const keyName = rootNameFor(rootKey, spell);
  const ks = keySpelling(rootKey, spell, modeId);
  const mode = modeById(modeId);
  const keyLabel = pretty(ks.rootName) + ' ' + mode.label.toLowerCase();
  const chords = useMemo(function () { return diatonic(ks.rootName, modeId); }, [ks.rootName, modeId]);

  const detailRoot = detail.rootName || keyName;
  const info = chordInfo(detailRoot, detail.typeId);
  const res = voicingsFor(detailRoot, detail.typeId);
  const groups = [];
  ['open', 'E', 'A', 'D', 'G'].forEach(function (f) {
    const list = res.all.filter(function (v) { return v.family === f; });
    if (list.length) groups.push({ family: f, list: list });
  });

  function playKey() {
    const items = chords.map(function (c, i) {
      const typeId = sevenths ? c.seventh : c.triad;
      const rowShape = chooseRowShapes(chords, { sevenths: sevenths })[i];
      return { id: 'k:' + i, voicing: rowShape && rowShape.kind === 'voicing' ? rowShape.voicing : bestVoicing(c.rootName, typeId).voicing };
    });
    sound.strumAll(items, 900);
  }

  return (
    <div className="chordLib" data-ready={ready ? '1' : '0'}>
      <div className="card cvIntro">
        <p className="mHeroKicker">Chord Library</p>
        <h3>Pick a key. See and hear every chord.</h3>
        <p>Choose a key, then tap any chord to hear it strummed. Below you will find the chords that belong to the key, then every chord type built on that note, from triads to 13ths.</p>
      </div>
      <SoundNote show={sound.problem} />

      <section className="card cvStep" aria-labelledby="cvStep1">
        <div className="cvStepHead"><span className="mPick mPickChapter">1</span><strong id="cvStep1">Pick a key</strong></div>
        <div className="cvRoots" role="group" aria-label="Key">
          {NATURAL_ROOTS.map(function (n) {
            return (
              <button key={n} type="button" className={'cvRoot' + (rootKey === n ? ' on' : '')} aria-pressed={rootKey === n} onClick={function () { pickRoot(n); }}>{n}</button>
            );
          })}
        </div>
        <div className="cvAccHead">
          <span>Sharps and flats</span>
          <div className="cvSpell" role="group" aria-label="Accidental names">
            <button type="button" className={spell === 'flat' ? 'on' : ''} aria-pressed={spell === 'flat'} onClick={function () { pickSpell('flat'); }}>{'\u266d flats'}</button>
            <button type="button" className={spell === 'sharp' ? 'on' : ''} aria-pressed={spell === 'sharp'} onClick={function () { pickSpell('sharp'); }}>{'\u266f sharps'}</button>
          </div>
        </div>
        <div className="cvRoots cvRootsAcc" role="group" aria-label="Sharp and flat keys">
          {ACCIDENTAL_ROOTS.map(function (r) {
            const main = spell === 'sharp' ? r.sharp : r.flat;
            const alt = spell === 'sharp' ? r.flat : r.sharp;
            return (
              <button key={r.flat} type="button" className={'cvRoot cvRootAcc' + (rootKey === r.flat ? ' on' : '')} aria-pressed={rootKey === r.flat} onClick={function () { pickRoot(r.flat); }}>
                <b>{pretty(main)}</b><small>{pretty(alt)}</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card cvResult cvKey" aria-labelledby="cvStep2">
        <div className="cvStepHead"><span className="mPick mPickChapter">2</span><strong id="cvStep2">Chords in the key of {keyLabel}</strong></div>
        <div className="cvModes" role="group" aria-label="Scale or mode">
          {MODES.map(function (m) {
            return (
              <button key={m.id} type="button" className={'cvModeBtn' + (modeId === m.id ? ' on' : '')} aria-pressed={modeId === m.id} onClick={function () { pickMode(m.id); }}>{m.label}</button>
            );
          })}
        </div>
        <div className="cvKeyBar">
          <div className="cvSpell" role="group" aria-label="Chord size">
            <button type="button" className={!sevenths ? 'on' : ''} aria-pressed={!sevenths} onClick={function () { pickSevenths(false); }}>Triads</button>
            <button type="button" className={sevenths ? 'on' : ''} aria-pressed={sevenths} onClick={function () { pickSevenths(true); }}>7th chords</button>
          </div>
          <button type="button" className="btn ghost cvPlayAll" onClick={playKey}>{'\u25B6 Play all seven'}</button>
        </div>
        <p className="cvScaleLine"><span>Notes</span> {scaleText(ks.rootName, modeId)}</p>
        {ks.swapped ? <p className="muted sm">{pretty(keyName)} {mode.label.toLowerCase()} would need double sharps or flats, so it is written as {pretty(ks.rootName)} {mode.label.toLowerCase()} (the same sound).</p> : null}
        <div className="cvTileGrid">
          {chords.map(function (c, i) {
            const typeId = sevenths ? c.seventh : c.triad;
            const rowShapes = chooseRowShapes(chords, { sevenths: sevenths });
            const rowShape = rowShapes[i];
            return (
              <ChordTile
                key={i + ':' + c.rootName + typeId}
                voicing={rowShape && rowShape.kind === 'voicing' ? rowShape.voicing : null}
                tileId={'k:' + i} rootName={c.rootName} typeId={typeId}
                tag={sevenths ? c.romanSeventh : c.romanTriad}
                ringing={sound.ringing} onPlay={sound.strum} onMore={openDetail}
              />
            );
          })}
        </div>
      </section>

      <section className="card cvResult" aria-labelledby="cvStep3">
        <div className="cvStepHead"><span className="mPick mPickChapter">3</span><strong id="cvStep3">Every chord on {pretty(keyName)}</strong></div>
        <p className="muted sm">All {CHORD_TYPES.length} chord types built on {pretty(keyName)}. Tap one to hear it, or open its voicings for every way to play it.</p>
        {GROUPS.map(function (g) {
          return (
            <div key={g.id} className="cvGroup">
              <h5>{g.title}</h5>
              <p className="muted sm">{g.note}</p>
              <div className="cvTileGrid">
                {g.types.map(function (tid) {
                  return (
                    <ChordTile
                      key={g.id + tid + keyName}
                      tileId={'a:' + tid} rootName={keyName} typeId={tid}
                      ringing={sound.ringing} onPlay={sound.strum} onMore={openDetail}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <section className="card cvResult" aria-labelledby="cvStep4" ref={detailRef}>
        <div className="cvStepHead"><span className="mPick mPickChapter">4</span><strong id="cvStep4">Every way to play {info.symbol}</strong></div>
        <div className="cvStepMenu">
          <TypeMenu types={CHORD_TYPES} value={detail.typeId} rootName={detailRoot} onChange={pickType} />
        </div>
        <div className="cvSummary">
          <div className="cvSymbol">{info.symbol}</div>
          <div>
            <h4>{info.title}</h4>
            <p className="muted sm">{info.type.blurb}</p>
          </div>
        </div>
        <div className="cvTones" aria-label="Chord tones">
          {info.tones.map(function (t) {
            return (
              <span key={t.n} className={'cvTone' + (t.n === 'R' ? ' root' : '')}>
                <small>{pretty(t.n)}</small><b>{prettyNote(t.name)}</b>
              </span>
            );
          })}
        </div>
        <p className="cvCount">{res.all.length} voicings. Tap a diagram to hear it. Diagrams show finger numbers; the labels under the strings give each note and its job in the chord.</p>
        {groups.map(function (g) {
          const fi = FAMILY_INFO[g.family];
          return (
            <div key={g.family} className="cvGroup">
              <h5>{fi.title}</h5>
              <p className="muted sm">{fi.note}</p>
              <div className="cvGrid">
                {g.list.map(function (v) { return <VoicingCard key={v.tab} voicing={v} info={info} ringing={sound.ringing} onPlay={sound.strum} />; })}
              </div>
            </div>
          );
        })}
        <p className="muted sm cvLegend">x = muted string, o = open string, brighter dot = the root note. The numbers beside each diagram are fret numbers.</p>
      </section>
    </div>
  );
}
