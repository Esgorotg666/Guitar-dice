import { useState } from 'react';
import { A4_PRESETS, THEMES, FEATURE_LIST, isFeatureOn } from '../lib/appSettings';
import { TUNINGS } from '../lib/theory';
import { displayNameFor } from '../lib/familyGrant';

const MAIL = 'midnightmechanix@icloud.com';
const TOPICS = ['Question', 'Bug', 'Lesson feedback', 'Billing', 'Other'];

export default function SettingsTab(props) {
  const s = props.settings || {};
  const [topic, setTopic] = useState('Question');
  const [body, setBody] = useState('');
  const [sent, setSent] = useState('');
  const name = displayNameFor(props.user);

  function patch(part) {
    if (props.onChange) props.onChange(Object.assign({}, s, part));
  }

  function toggleFeature(id) {
    const cur = isFeatureOn(s, id);
    patch({ features: Object.assign({}, s.features || {}, { [id]: !cur }) });
  }

  function sendMail() {
    if (!body.trim()) { setSent('Write a short note first.'); return; }
    const subject = 'Guitar Dice — ' + topic;
    const footer = '\n\n—\nUser: ' + (name || 'guest') + '\nStyle: ' + (props.style || 'unknown');
    const url = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body.trim() + footer);
    window.location.href = url;
    setSent('Opened your email app. If nothing popped up, mail ' + MAIL + ' directly.');
  }

  return (
    <div>
      <div className="card">
        <h3>App Features On / Off</h3>
        <p className="muted sm">Toggle added interface and locker features anytime. Saves automatically.</p>
        <div className="featureList">
          {FEATURE_LIST.map(function (f) {
            const on = isFeatureOn(s, f.id);
            return (
              <div key={f.id} className="featureRow">
                <div>
                  <strong>{f.label}</strong>
                  <p className="muted sm" style={{ margin: '2px 0 0' }}>{f.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={f.label}
                  className={'switchBtn' + (on ? ' on' : '')}
                  onClick={function () { toggleFeature(f.id); }}
                >
                  <span className="switchKnob" />
                  <span className="switchText">{on ? 'On' : 'Off'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3>Theme</h3>
        <p className="muted sm">System follows your phone or computer setting.</p>
        <div className="optRow">
          {THEMES.map(function (t) {
            return (
              <button key={t.id} className={'chipBtn' + (s.theme === t.id ? ' on' : '')} onClick={function () { patch({ theme: t.id }); }}>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3>Metronome default</h3>
        <div className="rowBetween">
          <button className="btn ghost sm" onClick={function () { patch({ bpm: Math.max(40, (s.bpm || 90) - 5) }); }}>-</button>
          <strong>{s.bpm || 90} BPM</strong>
          <button className="btn ghost sm" onClick={function () { patch({ bpm: Math.min(240, (s.bpm || 90) + 5) }); }}>+</button>
        </div>
        <input className="slider" type="range" min={40} max={240} value={s.bpm || 90}
          onChange={function (e) { patch({ bpm: Number(e.target.value) }); }} />
      </div>

      <div className="card">
        <h3>Tuner</h3>
        <span className="optLabel">Reference A</span>
        <div className="optRow">
          {A4_PRESETS.map(function (n) {
            return <button key={n} className={'chipBtn' + (s.a4 === n ? ' on' : '')} onClick={function () { patch({ a4: n }); }}>{n} Hz</button>;
          })}
        </div>
        <span className="optLabel">Preset</span>
        <div className="optRow">
          {TUNINGS.map(function (t) {
            return <button key={t.id} className={'chipBtn' + (s.tuningId === t.id ? ' on' : '')} onClick={function () { patch({ tuningId: t.id }); }}>{t.label}</button>;
          })}
        </div>
      </div>

      {props.children}

      <div className="card">
        <h3>Contact us</h3>
        <p className="muted sm">Questions, lesson notes, or something that feels off. Opens your mail app to {MAIL}.</p>
        <span className="optLabel">Topic</span>
        <div className="optRow">
          {TOPICS.map(function (t) {
            return <button key={t} className={'chipBtn' + (topic === t ? ' on' : '')} onClick={function () { setTopic(t); }}>{t}</button>;
          })}
        </div>
        <label className="fieldLabel">Message</label>
        <textarea className="field" rows={5} value={body} onChange={function (e) { setBody(e.target.value); setSent(''); }}
          placeholder="What should we look at?" />
        <button className="btn primary wide" onClick={sendMail}>Open email</button>
        {sent ? <p className="muted sm" style={{ marginTop:8 }}>{sent}</p> : null}
      </div>
    </div>
  );
}
