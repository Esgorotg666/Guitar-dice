import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import SeoHead from './SeoHead';
import WhatsNew from './WhatsNew';
import ChordDiagram from './ChordDiagram';
import Fretboard from './Fretboard';
import Metronome from './Metronome';
import Tuner from './Tuner';
import LoopPlayer from './LoopPlayer';
import UpgradeWall from './UpgradeWall';
import Account from './Account';
import DiceConfig from './DiceConfig';
import DiceFocus from './DiceFocus';
import SongBuilder from './SongBuilder';
import ClassroomTab from './ClassroomTab';
import SettingsTab from './SettingsTab';
import FreeAdSlot from './FreeAdSlot';
import AvatarMark from './AvatarMark';
import LockerStudio from './LockerStudio';
import SignupNudge from './SignupNudge';
import PresencePing from './PresencePing';
import TrafficPing from './TrafficPing';
import RewardedAd from './RewardedAd';
import PracticeWorkout from "./PracticeWorkout";
import { genreLook } from '../lib/genreLook';
import { STYLES, GENRES, SKILLS, practiceTip } from '../lib/style';
import { lessonsFor, enrichLesson, mergeLessonLists } from '../lib/lessons';
import { lessonLockedReason } from '../lib/entitlements';
import { familyGrantFor } from '../lib/familyGrant';
import { loadProgress } from '../lib/pathProgress';
import { loadSettings, saveSettings, applyTheme, resolvedTheme } from '../lib/appSettings';
import { loadLocker, saveLocker, guitarTitle } from '../lib/locker';
import { NECK_SYSTEM_LESSONS } from '../lib/neckSystems';
import { parseDeepLink, resolveLessonId, replaceUrl, paramsForTab } from '../lib/deepLink';
import { challengeById } from '../lib/method/challenges';
import { defaultSlots, sanitiseSlots } from '../lib/bridge';
import { assembleRoll, leadScaleFor, moveItem } from '../lib/rollArrange';
import { strumChord, playProgressionChords, playSequence } from '../lib/audio';
import { chordColor, chordPitchClasses, voicingLabel, chordSheet, scaleForChord } from '../lib/theory';

function api(path, opts) {
  const o = Object.assign({ credentials:'include' }, opts || {});
  return fetch('/api/' + path, o).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (body) {
      return { ok:r.ok, status:r.status, body:body };
    });
  });
}

export default function Home() {
  const [data, setData] = useState(null);
  const [lessonFile, setLessonFile] = useState({ lessons:[], legend:null, legendOrder:null });
  const [prefs, setPrefs] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState({ playingStyle:'', preferredGenre:'', skillLevel:'' });
  const [items, setItems] = useState([]);
  const [scale, setScale] = useState(null);
  const [selected, setSelected] = useState(-1);
  const [tip, setTip] = useState('');
  const [usage, setUsage] = useState(null);
  const [streak, setStreak] = useState(null);
  const [saved, setSaved] = useState([]);
  const [msg, setMsg] = useState('');
  const [rolling, setRolling] = useState(false);
  const [tab, setTab] = useState('roll');
  const [openLesson, setOpenLesson] = useState(null);
  const [showNotes, setShowNotes] = useState(false);
  const [recent, setRecent] = useState([]);
  const [wall, setWall] = useState(false);
  const [audioWarn, setAudioWarn] = useState(false);
  const [diceN, setDiceN] = useState(2);
  const [slots, setSlots] = useState(defaultSlots(2));
  const [rollKey, setRollKey] = useState('');
  const [rollMode, setRollMode] = useState('');
  const [pathProgress, setPathProgress] = useState({ clears:{}, best:{}, badges:{} });
  const [appSettings, setAppSettings] = useState({ theme:'dark', bpm:90, a4:440, tuningId:'standard' });
  const [showRewarded, setShowRewarded] = useState(false);
  const [locker, setLocker] = useState({ avatar:{ skin:'tan', hair:'none', hat:'none', shirt:'black' }, guitar:{ body:'natural', guard:'none', hardware:'chrome', inlay:'dots' } });
  const [traffic, setTraffic] = useState(null);
  // Deep links: see lib/deepLink.js. deepIntent is what the address bar asked for, deepInit is handed to the Learn tab.
  const [deepIntent, setDeepIntent] = useState(null);
  const [deepInit, setDeepInit] = useState(null);
  const [focusId, setFocusId] = useState('');
  const urlReady = useRef(false);

  function refresh() {
    return Promise.all([api('preferences'), api('usage/status'), api('streak/status'), api('auth/user'), api('billing/status')])
      .then(function (res) {
        setPrefs(res[0].body || {});
        var usageBody = res[1].body || {};
        var billed = res[4] && res[4].ok ? res[4].body : null;
        if (billed && billed.tier) {
          usageBody = Object.assign({}, usageBody, {
            tier: billed.tier,
            tierLabel: billed.tierLabel,
            unlimitedRolls: billed.unlimitedRolls,
            diceCount: Math.max(usageBody.diceCount || 2, billed.diceCount || 2),
            loopPlayer: !!(usageBody.loopPlayer || billed.loopPlayer),
            exportSheets: !!(usageBody.exportSheets || billed.exportSheets)
          });
        }
        var currentUser = res[3].body || null;
        var grant = familyGrantFor(currentUser);
        if (grant && grant.tier === 'extreme') {
          usageBody = Object.assign({}, usageBody, {
            tier: 'extreme',
            tierLabel: 'Extreme',
            unlimitedRolls: true,
            diceCount: 7,
            loopPlayer: true,
            exportSheets: true
          });
        }
        setUsage(usageBody);
        setStreak(res[2].body || null);
        setUser(currentUser);
        return usageBody;
      });
  }

  useEffect(function () {
    fetch('/api/traffic/stats').then(function (r) { return r.json(); }).then(setTraffic).catch(function () {});
  }, []);
  useEffect(function () {
    let alive = true;
    fetch('/data/musicdata.json').then(function (r) { return r.json(); }).catch(function () { return null; })
      .then(function (d) { if (alive) setData(d); });
    fetch('/data/lessons-v2.json').then(function (r) { return r.json(); }).catch(function () { return { lessons:[] }; })
      .then(function (d) { if (alive && d) setLessonFile({ lessons:mergeLessonLists(d.lessons || [], NECK_SYSTEM_LESSONS), legend:d.legend || null, legendOrder:d.legendOrder || null }); });
    const st = loadSettings();
    setAppSettings(st);
    applyTheme(st.theme);
    const prog = loadProgress();
    setPathProgress(prog);
    // Do not pass a tier here: passing 'extreme' wrote that tier into the local tier cache for every visitor.
    // Show the last known tier first, then re-check against the real tier once it is loaded.
    setLocker(loadLocker(prog));
    refresh().then(function (u) {
      if (!alive) return;
      setLocker(loadLocker(prog, (u && u.tier) || 'free'));
      const max = (u && u.diceCount) || 2;
      setDiceN(max);
      setSlots(defaultSlots(max));
      setLoading(false);
    });
    return function () { alive = false; };
  }, []);

  const allLessons = lessonFile.lessons;
  // A visitor who arrives on a deep link goes straight there. Nothing is saved, so the welcome questions still come on a plain visit.
  const needsOnboarding = prefs && !prefs.hasCompletedOnboarding && !deepIntent;
  const style = (prefs && prefs.playingStyle) || 'rhythm';
  const genre = (prefs && prefs.preferredGenre) || 'rock';
  const skill = (prefs && prefs.skillLevel) || 'intermediate';
  const styleMeta = STYLES.filter(function (s) { return s.value === style; })[0] || STYLES[1];
  const genreLabel = (GENRES.filter(function (g) { return g.value === genre; })[0] || {}).label || genre;
  const diceMax = (usage && usage.diceCount) || 2;
  const tier = (usage && usage.tier) || 'free';
  const paid = tier !== 'free';
  const canLoop = !!(usage && usage.loopPlayer);
  const canExport = !!(usage && usage.exportSheets);
  const canBridge = tier === 'extreme';

  // Open the tab or section a deep link names (see lib/deepLink.js). Locked lessons go to the plans page, never to their content.
  function openDeep(d) {
    urlReady.current = true;
    const init = { shelf: d.shelf, chalView: d.chalView, root: d.root || null, mode: d.mode || null, courseId: d.courseId || null };
    let top = d.tab;
    if (d.tab === 'classroom') {
      if (d.challengeId) {
        const c = challengeById(d.challengeId);
        if (c) { init.challenge = c; init.shelf = 'path'; init.chalView = 'course'; }
      }
      if (d.lesson) {
        const all = lessonFile.lessons || [];
        const id = resolveLessonId(d.lesson, style, all.map(function (l) { return l.id; }));
        const raw = id ? all.filter(function (l) { return l.id === id; })[0] : null;
        if (raw) {
          const l = enrichLesson(raw);
          const gate = lessonLockedReason(l, tier);
          if (gate) top = 'plans';
          else init.lesson = Object.assign({}, l, { gate: gate });
        } else {
          init.shelf = 'method';
        }
      }
    }
    setDeepInit(top === 'classroom' ? init : null);
    setFocusId(d.focus || '');
    setTab(top);
  }
  function openNamed(name) { openDeep(parseDeepLink('?tab=' + name, '')); }

  useEffect(function () {
    const d = parseDeepLink(window.location.search, window.location.hash);
    if (d) setDeepIntent(d); else urlReady.current = true;
  }, []);
  useEffect(function () {
    if (!deepIntent || urlReady.current || loading || !lessonFile.lessons.length) return;
    openDeep(deepIntent);
  }, [deepIntent, loading, lessonFile]);
  useEffect(function () {
    if (tab !== 'classroom') setDeepInit(null);
    if (tab !== 'tools') setFocusId('');
    // The Learn tab writes its own address (section, lesson, key); every other tab is just ?tab=name.
    if (!urlReady.current || tab === 'classroom') return;
    const p = paramsForTab(tab);
    if (tab === 'tools' && focusId) p.tab = focusId;
    replaceUrl(p);
  }, [tab]);
  useEffect(function () {
    if (tab !== 'tools' || !focusId) return;
    const t = setTimeout(function () {
      const el = document.getElementById(focusId);
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' });
    }, 150);
    return function () { clearTimeout(t); };
  }, [tab, focusId, loading]);

  function setCount(n) {
    setDiceN(n);
    setSlots(function (prev) {
      const next = prev.slice(0, n);
      while (next.length < n) next.push('verse');
      return sanitiseSlots(next);
    });
  }
  function setSlot(i, val) {
    setSlots(function (prev) {
      const next = prev.slice();
      next[i] = val;
      return sanitiseSlots(next);
    });
  }
  function savePrefs(next) {
    setPrefs(next);
    return api('preferences', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(next) });
  }
  function finishOnboarding() {
    if (!draft.skillLevel) { setMsg('Pick a skill level to continue.'); return; }
    savePrefs(Object.assign({}, draft, { hasCompletedOnboarding:true })).then(function (res) {
      if (res.ok) {
        setMsg('');
        api('streak/update', { method:'POST' }).then(function (r) { setStreak(r.body); });
      } else setMsg('Could not save. Try again.');
    });
  }

  function spendRoll(done) {
    api('usage/increment-dice-roll', { method:'POST' }).then(function (res) {
      if (!res.ok) {
        if (res.body && res.body.remainingRolls !== undefined) setUsage(res.body);
        if (res.status === 403) setWall(true);
        else setMsg((res.body && res.body.message) || 'Could not roll.');
        done(false, res.body);
        return;
      }
      setUsage(res.body);
      done(true, res.body);
    });
  }

  function doRoll() {
    if (!data) return;
    setRolling(true); setMsg(''); setSelected(-1);
    spendRoll(function (ok, body) {
      if (!ok) { setRolling(false); return; }
      const allowed = Math.min(diceN, body.diceCount || 2);
      const useSlots = canBridge ? sanitiseSlots(slots.slice(0, allowed)) : defaultSlots(allowed, style);
      setTimeout(function () {
        const out = assembleRoll({
          slots: useSlots,
          style: style,
          genre: genre,
          skill: skill,
          chords: data.chords,
          modes: data.modes,
          avoid: recent,
          lockRoot: rollKey,
          lockMode: rollMode
        });
        setScale(leadScaleFor(out, { style:style, genre:genre, skill:skill, modes:data.modes, lockRoot:rollKey, lockMode:rollMode }));
        setItems(out);
        setRecent(out.map(function (c) { return c.key; }).concat(recent).slice(0, 24));
        setTip(practiceTip(style));
        setRolling(false);
      }, 300);
    });
  }

  function watchAd() {
    api('usage/watch-ad-reward', { method:'POST' }).then(function (res) {
      if (res.ok) { setUsage(res.body); setWall(false); setShowRewarded(false); setMsg('Plus 3 rolls added.'); }
      else setMsg((res.body && res.body.message) || 'No more ad rewards today.');
    });
  }
  function saveRecord(payload, done) {
    api('chord-progressions', { method:'POST', headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify(Object.assign({ isFavorite:true }, payload)) })
      .then(function (res) {
        if (res.ok) { refresh(); if (done) done(true, 'Saved.'); }
        else if (done) done(false, (res.body && res.body.message) || 'Could not save');
      });
  }
  function saveProgression() {
    if (!items.length) return;
    saveRecord({ type:style, chords:items.map(function (i) { return i.key; }) }, function (ok, m) { setMsg(m); });
  }
  function exportSheet() {
    const text = chordSheet(items, {
      style:styleMeta.label, genre:genreLabel,
      scale: scale && scale.mode ? scale.root + ' ' + scale.mode.name : null
    });
    if (navigator.share) navigator.share({ title:'Guitar Dice progression', text:text }).catch(function () {});
    else if (navigator.clipboard) { navigator.clipboard.writeText(text); setMsg('Chord sheet copied.'); }
  }
  async function hearProgression() {
    const ok = await playProgressionChords(items.map(function (i) { return i.chord; }), 900);
    setAudioWarn(!ok);
  }
  async function tapChord(i) {
    setSelected(selected === i ? -1 : i);
    const it = items[i];
    if (!it || !it.chord) return;
    if (it.kind === 'solo' && it.run && it.run.length) {
      const ok = await playSequence(it.run, 100);
      setAudioWarn(!ok);
      return;
    }
    const ok = await strumChord(it.chord.positions, true);
    setAudioWarn(!ok);
  }
  function moveRoll(i, dir) {
    setItems(moveItem(items, i, dir));
  }

  useEffect(function () {
    if (tab !== 'saved') return;
    api('chord-progressions').then(function (res) {
      if (res.ok) setSaved(Array.isArray(res.body) ? res.body : []);
    });
  }, [tab]);
  useEffect(function () { setOpenLesson(null); }, [tab, style, genre]);

  if (loading) {
    return <Shell genre={genre} theme={resolvedTheme(appSettings.theme)}><div className="center"><div className="spinner" /><p className="muted">Loading Guitar Dice…</p></div></Shell>;
  }

  if (needsOnboarding) {
    return (
      <Shell genre={draft.preferredGenre || 'rock'} theme={resolvedTheme(appSettings.theme)}>
        <div className="onboard">
          <div className="steps">{[1,2,3].map(function (n) { return <span key={n} className={'stepDot' + (step >= n ? ' on' : '')} />; })}</div>
          {step === 1 ? (
            <div>
              <h1>Welcome to Guitar Dice</h1>
              <p className="muted">What do you play most? This picks your rolls and your lesson list.</p>
              <div className="choices">
                {STYLES.map(function (s) {
                  return (
                    <button key={s.value} className={'choice' + (draft.playingStyle === s.value ? ' sel' : '')}
                      onClick={function () { setDraft(Object.assign({}, draft, { playingStyle:s.value })); setMsg(''); }}>
                      <span className="choiceIcon">{s.icon}</span>
                      <span><strong>{s.label}</strong><small>{s.description}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          {step === 2 ? (
            <div>
              <h1>Genre</h1>
              <p className="muted">This weights the chords. It does not change how the app talks.</p>
              <div className="grid">
                {GENRES.map(function (g) {
                  return <button key={g.value} className={'tile' + (draft.preferredGenre === g.value ? ' sel' : '')}
                    onClick={function () { setDraft(Object.assign({}, draft, { preferredGenre:g.value })); setMsg(''); }}>{g.label}</button>;
                })}
              </div>
            </div>
          ) : null}
          {step === 3 ? (
            <div>
              <h1>Skill</h1>
              <p className="muted">Entry Level includes Day 1 setup. Other levels skip hold, strings, and tune.</p>
              <div className="choices">
                {SKILLS.map(function (s) {
                  return (
                    <button key={s.value} className={'choice' + (draft.skillLevel === s.value ? ' sel' : '')}
                      onClick={function () { setDraft(Object.assign({}, draft, { skillLevel:s.value })); setMsg(''); }}>
                      <span><strong>{s.label}</strong><small>{s.description}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          {msg ? <p className="warn">{msg}</p> : null}
          <div className="onboardNav">
            {step > 1 ? <button className="btn ghost" onClick={function () { setStep(step-1); }}>Back</button> : null}
            {step < 3 ? (
              <button className="btn primary grow" onClick={function () {
                if (step === 1 && !draft.playingStyle) { setMsg('Pick a playing style'); return; }
                if (step === 2 && !draft.preferredGenre) { setMsg('Pick a genre'); return; }
                setMsg(''); setStep(step+1);
              }}>Next</button>
            ) : <button className="btn primary grow" onClick={finishOnboarding}>Start playing</button>}
          </div>
        </div>
      </Shell>
    );
  }

  const lessons = lessonsFor(allLessons, style, genre, skill).map(enrichLesson).map(function (l) { return Object.assign({}, l, { gate: lessonLockedReason(l, tier) }); });
  const lesson = openLesson ? lessons.filter(function (l) { return l.id === openLesson; })[0] : null;
  const sel = selected >= 0 && items[selected] ? items[selected] : null;
  const isBridgeSel = sel && sel.kind === 'bridge' && sel.link;
  const selScale = sel ? (sel.scale || (isBridgeSel ? sel.link : (data ? scaleForChord(sel.key, data.modes) : null))) : null;
  const selColor = selected >= 0 ? chordColor(selected) : null;

  return (
    <Shell genre={genre} theme={resolvedTheme(appSettings.theme)}>
      {wall ? (
        <UpgradeWall modal outOfRolls usage={usage}
          onClose={function () { setWall(false); }} onWatchAd={function () { setShowRewarded(true); }}
          onNeedAccount={function () { setWall(false); setTab('account'); }} />
      ) : null}

      <SignupNudge user={user} onSignup={function () { setTab('account'); }} />
      <PresencePing user={user} />
      <TrafficPing />

      <header className="appHead">
        <button className="idChip" onClick={function () { setTab('account'); }} title="Open locker">
          <AvatarMark locker={locker} size={40} />
        </button>
        <div>
          <h1>Guitar Dice</h1>
          <p className="muted sm">{styleMeta.label} · {genreLabel}</p>
        </div>
        <div className="stats">
          {traffic ? <span className="pill" title="Total page views">{traffic.views} views</span> : null}
          {paid ? <span className="pill tier">{usage.tierLabel}</span> : null}
          {streak && streak.currentStreak > 0 ? <span className="pill">{streak.currentStreak} day{streak.currentStreak === 1 ? '' : 's'}</span> : null}
          <span className="pill">{usage && usage.unlimitedRolls ? 'unlimited' : ((usage && usage.remainingRolls) || 0) + ' rolls'}</span>
        </div>
      </header>

      <nav className="tabs">
        {[['roll','Roll'],['classroom','Learn'],['tools','Tools'],['more','More']].map(function (t) {
          return <button key={t[0]} className={'tab' + (tab === t[0] ? ' on' : '')} onClick={function () { setTab(t[0]); }}>{t[1]}</button>;
        })}
      </nav>
      {tab === 'more' ? (
        <div className="card" style={{ margin: '8px 0', padding: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button className="btn ghost" onClick={function () { setTab('song'); }}>Song Builder</button>
            <button className="btn ghost" onClick={function () { setTab('saved'); }}>Saved</button>
            <button className="btn ghost" onClick={function () { setTab('settings'); }}>Settings</button>
            <button className="btn ghost" onClick={function () { setTab('account'); }}>Account</button>
          </div>
        </div>
      ) : null}
      <FreeAdSlot paid={paid} genre={genre} onUpgrade={function () { setTab('plans'); }} onWatchAd={function () { setShowRewarded(true); }} />
      {showRewarded ? <RewardedAd genre={genre} onClose={function () { setShowRewarded(false); }} onComplete={watchAd} onUpgrade={function () { setShowRewarded(false); setTab('plans'); }} /> : null}

      {tab === 'song' ? (
        <SongBuilder data={data} genre={genre} style={style} skill={skill} canLoop={canLoop}
          onRoll={spendRoll} onSave={saveRecord} />
      ) : null}

      {tab === 'roll' ? (
        <div style={{ textAlign: 'center', padding: '12px 0 8px' }}>
          <WhatsNew onOpen={openNamed} />
          <h1 style={{ fontSize: '2.2rem', margin: '0 0 4px' }}>Roll the Dice</h1>
          <p className="muted" style={{ margin: '0 0 16px' }}>Get a progression. Tap a chord to hear it.</p>
          <button className={'rollBtn' + (rolling ? ' rolling' : '')} onClick={doRoll} disabled={rolling} style={{ maxWidth: 320, margin: '0 auto 12px', fontSize: '1.3rem', padding: '22px 16px' }}>
            {rolling ? 'Rolling…' : (items.length ? 'Roll again' : 'Roll chords')}
          </button>
          {msg ? <div className="notice"><span>{msg}</span></div> : null}
          <details className="moreRoll" style={{ margin: '8px 0', textAlign: 'left' }}>
            <summary style={{ cursor: 'pointer', color: '#8a9bb0', fontSize: 13 }}>More options</summary>
            <div style={{ marginTop: 8 }}>
              <DiceFocus usage={usage} rollKey={rollKey} rollMode={rollMode}
                onKey={setRollKey} onMode={setRollMode} onUpgrade={function () { setTab('plans'); }} />
              {diceMax > 2 ? (
                <DiceConfig max={diceMax} count={diceN} slots={slots} allowBridge={canBridge} tier={tier}
                  onCount={setCount} onSlot={setSlot} onUpgrade={function () { setTab('plans'); }} />
              ) : null}
            </div>
          </details>
          {items.length ? (
            <div className="card">
              <div className="rowBetween">
                <h3>Arrangement</h3>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <button className="btn ghost sm" onClick={hearProgression}>Hear it</button>
                  <button className="btn ghost sm" onClick={saveProgression}>Save</button>
                  {canExport ? <button className="btn ghost sm" onClick={exportSheet}>Export</button> : null}
                </div>
              </div>
              <div className="chordRow">
                {items.map(function (it, i) {
                  const col = chordColor(i);
                  return (
                    <div key={(it.key || 'x') + '-' + i}
                      className={'chordCard' + (it.kind === 'solo' ? ' bridgeCard' : '') + (selected === i ? ' sel' : '')}
                      style={{ borderColor: selected === i ? col.dot : '#1e2a35' }}
                      onClick={function () { tapChord(i); }}>
                      {it.label ? <span className="bridgeTag">{it.label}</span> : null}
                      <strong>
                        <span className="chordIdx" style={{ background:col.dot, color:col.text }}>{i+1}</span>
                        {it.chord && it.chord.name}
                      </strong>
                      <span className="chordPos">{voicingLabel(it.chord)}</span>
                      <ChordDiagram chord={it.chord} accent={col} />
                      <div className="optRow" style={{ marginTop:8 }} onClick={function (e) { e.stopPropagation(); }}>
                        <button type="button" className="btn ghost sm" disabled={i===0} onClick={function () { moveRoll(i, -1); }}>Left</button>
                        <button type="button" className="btn ghost sm" disabled={i===items.length-1} onClick={function () { moveRoll(i, 1); }}>Right</button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="muted sm" style={{ marginTop:8 }}>
                {audioWarn ? 'No sound? On iPhone the side silent switch mutes web audio.' : 'Tap a chord to hear it. Solo dice play the scale. Use Left / Right to rearrange the loop.'}
              </p>
            </div>
          ) : null}
          {sel && selScale && selScale.mode ? (
            <div className="card">
              <div className="rowBetween">
                <h3>{selScale.root} {selScale.mode.name}</h3>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span className="tagBlue">{sel.kind === 'solo' ? 'Solo scale' : 'over ' + (sel.chord && sel.chord.name)}</span>
                </div>
              </div>
              <Fretboard scale={selScale} highlight={selColor} />
            </div>
          ) : null}
          {tip ? <p className="muted sm" style={{ marginTop:12 }}>{tip}</p> : null}
        </div>
      ) : null}

      {tab === 'classroom' ? (
        <ClassroomTab lessons={lessons} openId={openLesson} onOpen={setOpenLesson} tier={tier} data={data} genre={genre}
          style={style} skill={skill} progress={pathProgress} setProgress={setPathProgress} lessonFile={lessonFile}
          initial={deepInit} onUrl={function (p) { if (urlReady.current) replaceUrl(p); }} onUpgrade={function () { setTab('plans'); }} />
      ) : null}

      {tab === 'tools' ? (
        <div>
          <div id="tuner" style={{ scrollMarginTop: 8 }}><Tuner a4={appSettings.a4} tuningId={appSettings.tuningId} /></div>
          <div id="metronome" style={{ scrollMarginTop: 8 }}><Metronome bpm={appSettings.bpm} /></div>
          {canLoop ? <LoopPlayer /> : null}
        </div>
      ) : null}

      {tab === 'saved' ? (
        <div className="card">
          <h3>Saved</h3>
          {!saved.length ? <p className="muted">Nothing saved yet. Roll something and tap Save.</p> : null}
          {saved.map(function (s) {
            return <p key={s.id} className="muted sm">{(s.chords || []).join(' — ')}</p>;
          })}
        </div>
      ) : null}

      {tab === 'account' ? (
        <div>
          <LockerStudio locker={locker} progress={pathProgress} user={user} tier={tier} name={(user && user.username) || 'Player'}
            onChange={function (next) { setLocker(saveLocker(next, pathProgress, tier)); }} />
          <Account user={user} onChange={refresh} />
        </div>
      ) : null}
      {tab === 'plans' ? <div className="card"><UpgradeWall usage={usage} onNeedAccount={function () { setTab('account'); }} /></div> : null}

      {tab === 'settings' ? (
        <SettingsTab settings={appSettings} user={user} style={style} onChange={function (next) { setAppSettings(saveSettings(next)); }}>
        <LockerStudio locker={locker} progress={pathProgress} user={user} tier={tier} name={(user && user.username) || 'Player'}
          onChange={function (next) { setLocker(saveLocker(next, pathProgress, tier)); }} />
        <div className="card">
          <h3>Playing Style</h3>
          <p className="muted sm">Changes voicings and the lesson list.</p>
          <div className="choices">
            {STYLES.map(function (s) {
              return (
                <button key={s.value} className={'choice' + (style === s.value ? ' sel' : '')} onClick={function () {
                  setItems([]); setScale(null); setTip(''); setSelected(-1);
                  savePrefs(Object.assign({}, prefs, { playingStyle:s.value, hasCompletedOnboarding:true }));
                }}>
                  <span className="choiceIcon">{s.icon}</span>
                  <span><strong>{s.label}</strong><small>{s.description}</small></span>
                </button>
              );
            })}
          </div>
          <h3 style={{ marginTop:22 }}>Genre</h3>
          <p className="muted sm">Weights the chords you roll.</p>
          <div className="grid">
            {GENRES.map(function (g) {
              return (
                <button key={g.value} className={'tile' + (genre === g.value ? ' sel' : '')} onClick={function () {
                  setItems([]); setScale(null); setSelected(-1);
                  savePrefs(Object.assign({}, prefs, { preferredGenre:g.value }));
                }}>{g.label}</button>
              );
            })}
          </div>
          <h3 style={{ marginTop:22 }}>Skill</h3>
          <p className="muted sm">Entry Level includes Day 1 setup. Other levels skip it.</p>
          <div className="choices">
            {SKILLS.map(function (s) {
              return (
                <button key={s.value} className={'choice' + (skill === s.value ? ' sel' : '')} onClick={function () {
                  setItems([]); setScale(null); setSelected(-1);
                  savePrefs(Object.assign({}, prefs, { skillLevel:s.value }));
                }}>
                  <span><strong>{s.label}</strong><small>{s.description}</small></span>
                </button>
              );
            })}
          </div>
        </div>
        </SettingsTab>
      ) : null}

      <footer className="appFoot"><a href="/privacy">Privacy</a> · <a href="mailto:midnightmechanix@icloud.com">Contact</a></footer>
    </Shell>
  );
}

function Shell(props) {
  return (
    <div className="themeRoot" data-genre={props.genre || 'rock'} data-theme={props.theme || 'dark'}>
      <SeoHead />
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <div className="wrap">{props.children}</div>
    </div>
  );
}

