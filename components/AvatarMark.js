import { useId } from 'react';
import { skinLook, shirtLook, hairColorLook, backdropLook } from '../lib/locker';

export default function AvatarMark(props) {
  const uid = useId().replace(/:/g, '');
  const a = Object.assign(
    { skin: 'tan', hair: 'short', hairColor: 'jet', hat: 'headphones', facial: 'none', shirt: 'black', backdrop: 'neon' },
    (props.locker && props.locker.avatar) || {}
  );
  const skinObj = skinLook(a.skin);
  const skin = skinObj.fill;
  const skinShade = skinObj.shade || skin;
  const hairObj = hairColorLook(a.hairColor);
  const hair = hairObj.fill;
  const hairHi = hairObj.hi;
  const shirtObj = shirtLook(a.shirt);
  const shirt = shirtObj.fill;
  const shirtAccent = shirtObj.accent || '#3b4858';
  const bg = backdropLook(a.backdrop);
  const size = props.size || 48;

  return (
    <svg className="avatarMark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={'bg-' + uid} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={bg.c1} />
          <stop offset="100%" stopColor={bg.c2} />
        </radialGradient>
        <radialGradient id={'face-' + uid} cx="46%" cy="36%" r="64%">
          <stop offset="0%" stopColor={skin} />
          <stop offset="100%" stopColor={skinShade} />
        </radialGradient>
        <clipPath id={'clip-' + uid}>
          <circle cx="50" cy="50" r="46.5" />
        </clipPath>
      </defs>

      {/* Outer badge & stage backdrop */}
      <circle cx="50" cy="50" r="48" fill={'url(#bg-' + uid + ')'} stroke={bg.ring} strokeWidth="2.4" />

      <g clipPath={'url(#clip-' + uid + ')'}>
        {/* Subtle studio spotlight */}
        <circle cx="50" cy="24" r="34" fill={bg.ring} opacity="0.12" />

        {/* Long hair back layer */}
        {a.hair === 'long' && (
          <path d="M23 44c0-20 12-30 27-30s27 10 27 30v36H23V44z" fill={hair} />
        )}
        {a.hair === 'curly' && (
          <g fill={hair}>
            <circle cx="29" cy="34" r="9" />
            <circle cx="71" cy="34" r="9" />
            <circle cx="34" cy="24" r="9" />
            <circle cx="66" cy="24" r="9" />
            <circle cx="50" cy="20" r="10" />
            <circle cx="27" cy="45" r="7" />
            <circle cx="73" cy="45" r="7" />
          </g>
        )}

        {/* Shoulders & outfit */}
        <path d="M13 84c4-17 16-24 37-24s33 7 37 24v18H13V84z" fill={shirt} />
        {/* Jacket/collar detail */}
        {a.shirt === 'leather' ? (
          <g>
            <path d="M36 62l14 16 14-16" fill="#0d0e12" />
            <path d="M34 62l10 14-8 4-6-16z" fill={shirtAccent} opacity="0.65" />
            <path d="M66 62l-10 14 8 4 6-16z" fill={shirtAccent} opacity="0.65" />
            <line x1="50" y1="78" x2="50" y2="98" stroke={shirtAccent} strokeWidth="1.4" opacity="0.7" />
          </g>
        ) : (
          <path d="M36 62c4 8 9 11 14 11s10-3 14-11" fill="none" stroke={shirtAccent} strokeWidth="2.4" strokeLinecap="round" />
        )}
        {/* Guitar strap diagonal */}
        <path d="M27 66l29 34h10L36 63z" fill="#0e1116" opacity="0.85" />
        <path d="M29 66l29 34" stroke={bg.ring} strokeWidth="1.2" opacity="0.65" />

        {/* Neck */}
        <rect x="43" y="54" width="14" height="14" rx="5" fill={skinShade} />

        {/* Ears */}
        <ellipse cx="30.5" cy="44" rx="3.8" ry="5.5" fill={skinShade} />
        <ellipse cx="69.5" cy="44" rx="3.8" ry="5.5" fill={skinShade} />

        {/* Head */}
        <path d="M31 41c0-13 8-21 19-21s19 8 19 21c0 13-7.5 22-19 22s-19-9-19-22z" fill={'url(#face-' + uid + ')'} />

        {/* Facial hair */}
        {a.facial === 'stubble' && (
          <path d="M33 48c1 9 8 15 17 15s16-6 17-15c-4 6-10 9-17 9s-13-3-17-9z" fill={hair} opacity="0.28" />
        )}
        {a.facial === 'beard' && (
          <path d="M32 45c0 11 8 19 18 19s18-8 18-19c-3 5-8 8-18 8s-15-3-18-8z" fill={hair} opacity="0.92" />
        )}
        {a.facial === 'goatee' && (
          <path d="M42 54c1 6 4 9 8 9s7-3 8-9c-2 2-5 3-8 3s-6-1-8-3z" fill={hair} opacity="0.9" />
        )}
        {(a.facial === 'stache' || a.facial === 'beard' || a.facial === 'goatee') && (
          <path d="M41 51c3-2.4 6.5-2.4 9 0 2.5-2.4 6-2.4 9 0-2.5 1.8-6 2.2-9 .6-3 1.6-6.5 1.2-9-.6z" fill={hair} />
        )}

        {/* Eyes & brows */}
        <g>
          <path d="M36.5 36.5c2.8-1.8 6.5-1.8 9.2 0" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M54.3 36.5c2.8-1.8 6.5-1.8 9.2 0" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="41.5" cy="42" rx="2.7" ry="3" fill="#17141a" />
          <ellipse cx="58.5" cy="42" rx="2.7" ry="3" fill="#17141a" />
          <circle cx="42.4" cy="41" r="1" fill="#ffffff" />
          <circle cx="59.4" cy="41" r="1" fill="#ffffff" />
        </g>

        {/* Nose */}
        <path d="M48.5 46.5c1 1.6 2 1.6 3 0" stroke={skinShade} strokeWidth="1.6" fill="none" strokeLinecap="round" />

        {/* Confident smile */}
        <path d="M43.5 52.8c3.2 2.8 9.8 2.8 13 0" stroke={a.facial === 'beard' ? '#f3efe8' : '#3a2218'} strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Hair front styles */}
        {a.hair === 'short' && (
          <g>
            <path d="M30 39c1-14 9-21 20-21s19 7 20 21c-5-7-12-9-20-9s-15 2-20 9z" fill={hair} />
            <path d="M36 28c6-5 19-5 27 0" stroke={hairHi} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.55" />
          </g>
        )}
        {a.hair === 'mop' && (
          <g>
            <path d="M27 42c0-18 10-26 23-26s23 8 23 26c-6-9-13-11-23-11s-17 2-23 11z" fill={hair} />
            <path d="M31 35c5-8 12-10 19-9 8 1 13 4 17 9" stroke={hairHi} strokeWidth="2.2" fill="none" opacity="0.45" />
          </g>
        )}
        {a.hair === 'side' && (
          <g>
            <path d="M29 39c1-16 11-22 22-22 12 0 20 7 20 21-8-8-22-10-33-6-4 1.5-7 4-9 7z" fill={hair} />
            <path d="M37 25c8-4 18-3 25 3" stroke={hairHi} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.5" />
          </g>
        )}
        {a.hair === 'bun' && (
          <g>
            <circle cx="50" cy="14" r="8.5" fill={hair} />
            <circle cx="48" cy="12" r="3.5" fill={hairHi} opacity="0.45" />
            <path d="M31 37c2-13 9-19 19-19s17 6 19 19c-6-6-13-8-19-8s-13 2-19 8z" fill={hair} />
          </g>
        )}
        {a.hair === 'long' && (
          <path d="M30 38c3-14 11-20 20-20s17 6 20 20c-7-8-14-10-20-10s-13 2-20 10z" fill={hair} />
        )}
        {a.hair === 'mohawk' && (
          <g>
            <path d="M44 26L46 9l4 4 4-4 2 17c-4-2-8-2-12 0z" fill={hair} />
            <path d="M48 13l2 3 2-3" stroke={hairHi} strokeWidth="1.8" fill="none" opacity="0.7" />
          </g>
        )}
        {a.hair === 'curly' && (
          <g fill={hair}>
            <circle cx="38" cy="27" r="6" />
            <circle cx="50" cy="25" r="6.5" />
            <circle cx="62" cy="27" r="6" />
          </g>
        )}

        {/* Headwear & Accessories */}
        {a.hat === 'shades' && (
          <g>
            <rect x="33" y="37" width="15" height="9.5" rx="3" fill="#0d1117" stroke={bg.ring} strokeWidth="1.2" />
            <rect x="52" y="37" width="15" height="9.5" rx="3" fill="#0d1117" stroke={bg.ring} strokeWidth="1.2" />
            <line x1="48" y1="40.5" x2="52" y2="40.5" stroke={bg.ring} strokeWidth="1.5" />
            <line x1="36" y1="39.5" x2="41" y2="44" stroke="#ffffff" strokeWidth="1.3" opacity="0.35" strokeLinecap="round" />
            <line x1="55" y1="39.5" x2="60" y2="44" stroke="#ffffff" strokeWidth="1.3" opacity="0.35" strokeLinecap="round" />
          </g>
        )}
        {a.hat === 'headphones' && (
          <g>
            <path d="M27 44c0-17 10-27 23-27s23 10 23 27" fill="none" stroke="#222936" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M27 44c0-17 10-27 23-27s23 10 23 27" fill="none" stroke={bg.ring} strokeWidth="1.2" opacity="0.7" strokeLinecap="round" />
            <rect x="23.5" y="37" width="7" height="14" rx="3.5" fill="#1b2230" stroke={bg.ring} strokeWidth="1.3" />
            <rect x="69.5" y="37" width="7" height="14" rx="3.5" fill="#1b2230" stroke={bg.ring} strokeWidth="1.3" />
          </g>
        )}
        {a.hat === 'cap' && (
          <g>
            <path d="M29 31c3-14 11-18 21-18s18 4 21 18H29z" fill="#234887" />
            <path d="M29 31h42c-2 4-7 5-14 5H43c-7 0-12-1-14-5z" fill="#183260" />
            <path d="M68 30h14c-3 6-9 7-16 5z" fill="#2c59a3" />
            <circle cx="50" cy="23" r="3" fill={bg.ring} opacity="0.85" />
          </g>
        )}
        {a.hat === 'beanie' && (
          <g>
            <path d="M29 32c3-16 11-20 21-20s18 4 21 20v5H29v-5z" fill="#7c283b" />
            <rect x="28" y="29" width="44" height="7" rx="3" fill="#571a29" />
            <line x1="38" y1="29" x2="38" y2="36" stroke="#8f384b" strokeWidth="1.2" opacity="0.5" />
            <line x1="50" y1="29" x2="50" y2="36" stroke="#8f384b" strokeWidth="1.2" opacity="0.5" />
            <line x1="62" y1="29" x2="62" y2="36" stroke="#8f384b" strokeWidth="1.2" opacity="0.5" />
          </g>
        )}
        {a.hat === 'bandana' && (
          <g>
            <path d="M30 30c6-3 34-3 40 0v5.5c-6-2.5-34-2.5-40 0V30z" fill="#b8293d" />
            <path d="M69 32l8 4-3 4-6-4z" fill="#8f1e2e" />
          </g>
        )}
      </g>
    </svg>
  );
}
