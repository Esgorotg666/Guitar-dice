import { useEffect, useState } from 'react';

const KEY = 'gd-whatsnew-2026-12';

// A small, dismissible note on the home screen. It remembers the dismissal on this device only.
export default function WhatsNew(props) {
  const [show, setShow] = useState(false);
  useEffect(function () {
    try { setShow(window.localStorage.getItem(KEY) !== 'x'); } catch (e) { setShow(true); }
  }, []);
  if (!show) return null;
  function dismiss() {
    setShow(false);
    try { window.localStorage.setItem(KEY, 'x'); } catch (e) {}
  }
  return (
    <aside className="whatsNew" aria-label="What's new">
      <div className="whatsNewHead">
        <strong>What's new</strong>
        <button type="button" className="whatsNewX" onClick={dismiss} aria-label="Dismiss what's new">{'\u00d7'}</button>
      </div>
      <p className="muted sm">Look up chords in any key, then test what you learned.</p>
      <div className="whatsNewBtns">
        <button type="button" className="btn ghost sm" onClick={function () { if (props.onOpen) props.onOpen('chords'); }}>Chord Library</button>
        <button type="button" className="btn ghost sm" onClick={function () { if (props.onOpen) props.onOpen('challenges'); }}>Course challenges</button>
      </div>
    </aside>
  );
}
