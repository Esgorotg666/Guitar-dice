import { useId } from 'react';
import { bodyLook, hardwareLook, guardLook } from '../lib/locker';
import { boardKind, inlayPath } from '../lib/inlayMark';

function MiniMark(props) {
  const shape = inlayPath(props.kind, props.cx, props.cy, 2.2);
  if (props.kind === 'blank' || !shape) return null;
  if (shape.type === 'path') return <path d={shape.d} fill={props.fill} opacity="0.88" />;
  if (shape.type === 'poly') return <polygon points={shape.points} fill={props.fill} opacity="0.88" />;
  if (shape.type === 'rect') return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={0.4} fill={props.fill} opacity="0.85" />;
  return <circle cx={props.cx} cy={props.cy} r={1.6} fill={props.fill} opacity="0.85" />;
}

export default function GuitarPreview(props) {
  const uid = useId().replace(/:/g, '');
  const g = (props.locker && props.locker.guitar) || { body: 'sunburst', guard: 'pearl', hardware: 'chrome', inlay: 'dots', layout: 'dots' };
  const body = bodyLook(g.body);
  const hw = hardwareLook(g.hardware);
  const guard = guardLook(g.guard);
  const kind = boardKind(g);
  const w = props.width || 220;
  const h = Math.round(w * 0.36);

  return (
    <svg className="guitarPreview" width={w} height={h} viewBox="0 0 320 116" aria-hidden="true">
      <defs>
        <radialGradient id={'gbody-' + uid} cx="42%" cy="48%" r="60%">
          <stop offset="0%" stopColor={body.center || body.wood} />
          <stop offset="68%" stopColor={body.wood} />
          <stop offset="100%" stopColor={body.edge} />
        </radialGradient>
        <linearGradient id={'gneck-' + uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4c3525" />
          <stop offset="50%" stopColor="#352318" />
          <stop offset="100%" stopColor="#261911" />
        </linearGradient>
      </defs>

      {/* Guitar body — sculpted double-cut electric contour */}
      <path
        d="M22 58
           C22 30, 44 16, 74 18
           C92 19, 102 28, 114 28
           C126 28, 134 18, 146 21
           C154 23, 152 35, 140 42
           L140 74
           C152 80, 150 93, 140 95
           C128 97, 122 86, 110 86
           C98 86, 90 97, 72 98
           C42 100, 22 86, 22 58 Z"
        fill={'url(#gbody-' + uid + ')'}
        stroke={body.edge}
        strokeWidth="2.4"
      />
      {/* Subtle top bevel highlight */}
      <path
        d="M32 56 C32 35, 50 24, 75 25 C88 26, 97 32, 108 33"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.4"
        opacity="0.18"
        strokeLinecap="round"
      />

      {/* Pickguard */}
      {guard.fill ? (
        <path
          d="M88 32 C104 30, 120 35, 134 40 L134 76 C118 82, 100 84, 88 76 C82 72, 82 36, 88 32 Z"
          fill={guard.fill}
          opacity="0.88"
          stroke={body.edge}
          strokeWidth="0.9"
        />
      ) : null}

      {/* Neck & fretboard */}
      <rect x="136" y="49" width="136" height="18" rx="2" fill={'url(#gneck-' + uid + ')'} stroke="#1a120c" strokeWidth="1" />
      {/* Nut */}
      <rect x="269" y="49" width="3" height="18" fill="#efe9dc" />

      {/* Angled headstock */}
      <path d="M272 48 L307 40 C312 39, 315 43, 314 48 L308 66 C306 70, 302 71, 297 70 L272 67 Z" fill={body.wood} stroke={body.edge} strokeWidth="1.6" />
      {/* Tuning pegs */}
      {[279, 286, 293, 300, 306, 311].map(function (tx, idx) {
        return <circle key={tx} cx={tx} cy={41 - idx * 0.6} r="2.2" fill={hw.fill} stroke="#111" strokeWidth="0.6" />;
      })}

      {/* Frets */}
      {[152, 168, 184, 200, 215, 229, 243, 256].map(function (fx) {
        return <line key={fx} x1={fx} y1="49.5" x2={fx} y2="66.5" stroke="#c8b99e" strokeWidth="0.9" opacity="0.7" />;
      })}

      {/* Fretboard inlays */}
      {[160, 192, 222, 250].map(function (ix) {
        return <MiniMark key={ix} kind={kind} cx={ix} cy={58} fill={kind === 'glow' ? '#6ee7ff' : '#f1ede4'} />;
      })}

      {/* Bridge & saddles */}
      <rect x="64" y="46" width="14" height="24" rx="2" fill={hw.fill} stroke="#151920" strokeWidth="0.9" />
      <rect x="67" y="49" width="8" height="18" rx="1" fill="#181d24" opacity="0.45" />

      {/* Humbucker / single-coil pickups */}
      <rect x="92" y="47" width="11" height="22" rx="2" fill="#16191f" stroke={hw.fill} strokeWidth="1.1" />
      <rect x="116" y="47" width="11" height="22" rx="2" fill="#16191f" stroke={hw.fill} strokeWidth="1.1" />

      {/* Volume & tone knobs */}
      <circle cx="88" cy="84" r="4" fill={hw.fill} stroke="#151920" strokeWidth="0.9" />
      <circle cx="101" cy="87" r="4" fill={hw.fill} stroke="#151920" strokeWidth="0.9" />

      {/* Strings */}
      {[0, 1, 2, 3, 4, 5].map(function (i) {
        const sy = 51.8 + i * 2.5;
        return <line key={i} x1="68" y1={sy} x2="270" y2={sy} stroke={hw.fill} strokeWidth={0.45 + i * 0.08} opacity="0.82" />;
      })}
    </svg>
  );
}
