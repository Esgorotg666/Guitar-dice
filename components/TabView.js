import { useEffect, useRef } from 'react';

// Top line of the tab is the thin high e string, bottom line is the low E.
// Lesson data uses string 0 = low E ... string 5 = high e.
const ROWS = [
  { name: 'e', string: 5 },
  { name: 'B', string: 4 },
  { name: 'G', string: 3 },
  { name: 'D', string: 2 },
  { name: 'A', string: 1 },
  { name: 'E', string: 0 }
];

// Group the notes into columns that read left to right in time.
// Notes of one chord shape share a column (numbers stacked = play together);
// every other note gets its own column.
function buildColumns(notes) {
  const cols = [];
  notes.forEach(function (n, i) {
    if (!n || n.string == null || n.fret == null) return;
    const last = cols[cols.length - 1];
    const isChord = n.role === 'chord' && n.group != null;
    if (isChord && last && last.chord && last.group === n.group && !last.cells[n.string]) {
      last.cells[n.string] = { note: n, index: i };
      last.indexes.push(i);
      return;
    }
    const cells = {};
    cells[n.string] = { note: n, index: i };
    cols.push({
      chord: isChord,
      group: n.group,
      label: isChord ? (n.groupLabel || '') : '',
      cells: cells,
      indexes: [i]
    });
  });
  return cols;
}

function techText(note) {
  const list = (note.tech || []).filter(function (t) { return String(t).length <= 3; });
  return list.join(' ');
}

export default function TabView(props) {
  const notes = props.notes || [];
  const active = props.active == null ? -1 : props.active;
  const scrollRef = useRef(null);
  const cols = buildColumns(notes);
  const hasLabels = cols.some(function (c) { return !!c.label; });

  useEffect(function () {
    const box = scrollRef.current;
    if (!box) return;
    const el = box.querySelector('[data-active="1"]');
    if (!el) return;
    // Scroll only the tab strip sideways. scrollIntoView would also move the whole page.
    const left = el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2;
    box.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [active]);

  if (!cols.length) return <div className="tabEmpty">No notes in this lesson.</div>;

  return (
    <div className="tabView">
      <p className="tabHelp">
        <b>How to read this:</b> each line is a string (top line = thinnest string). A number is the fret to press, 0 is an open string.
        Read left to right. Numbers stacked in one column are played together. Swipe sideways for the rest.
      </p>
      <div className="tabScroll" ref={scrollRef}>
        <div className="tabGrid">
          <div className="tabNames">
            {hasLabels ? <span className="tabLabelSpace" /> : null}
            {ROWS.map(function (r) { return <span key={r.name} className="tabName">{r.name}</span>; })}
          </div>
          {cols.map(function (c, ci) {
            const on = c.indexes.indexOf(active) !== -1;
            return (
              <div key={ci} className={'tabCol' + (c.chord ? ' chord' : '') + (on ? ' on' : '')} data-active={on ? '1' : '0'}>
                {hasLabels ? <span className="tabLabel">{c.label}</span> : null}
                {ROWS.map(function (r) {
                  const cell = c.cells[r.string];
                  if (!cell) return <span key={r.name} className="tabCell"><i /></span>;
                  const t = techText(cell.note);
                  return (
                    <span key={r.name} className="tabCell has">
                      <i />
                      <b>{cell.note.fret}{t ? <sup>{t}</sup> : null}</b>
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
