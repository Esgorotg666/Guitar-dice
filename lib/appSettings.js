const KEY = 'gd-app-settings-v1';
export const A4_PRESETS = [432, 440, 442];
export const THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'system', label: 'System' }
];

export const DEFAULT_FEATURES = {
  playerAvatar: true,
  customGuitarTheme: true,
  showViewsPill: true,
  showStreakPill: true,
  showWhatsNew: true,
  showQuickExplore: true,
  showPracticeTips: true,
  showSignupPrompts: true
};

export const FEATURE_LIST = [
  {
    id: 'playerAvatar',
    label: 'Header player avatar',
    desc: 'Show your custom avatar button in the top bar for quick Locker access.'
  },
  {
    id: 'customGuitarTheme',
    label: 'Custom fretboard styling',
    desc: 'Apply your Locker guitar finish, hardware, and inlays to the interactive fretboard.'
  },
  {
    id: 'showViewsPill',
    label: 'Live page views counter',
    desc: 'Show the total page views pill in the top header.'
  },
  {
    id: 'showStreakPill',
    label: 'Practice streak badge',
    desc: 'Show your daily practice streak pill in the top header.'
  },
  {
    id: 'showWhatsNew',
    label: "What's New spotlight",
    desc: 'Show the recent-updates callout banner on the Roll screen.'
  },
  {
    id: 'showQuickExplore',
    label: 'Home quick-launch cards',
    desc: 'Show the Chord Library, Course, Tools, Song Builder, and Locker cards on Home.'
  },
  {
    id: 'showPracticeTips',
    label: 'Practice tips after rolls',
    desc: 'Show a playing-style practice tip underneath rolled chord progressions.'
  },
  {
    id: 'showSignupPrompts',
    label: 'Account signup reminders',
    desc: 'Allow periodic reminders to create a free account while signed out.'
  }
];

function cleanFeatures(raw) {
  const out = Object.assign({}, DEFAULT_FEATURES);
  if (!raw || typeof raw !== 'object') return out;
  Object.keys(DEFAULT_FEATURES).forEach(function (k) {
    if (typeof raw[k] === 'boolean') out[k] = raw[k];
  });
  return out;
}

export function defaults() {
  return {
    theme: 'dark',
    bpm: 90,
    a4: 440,
    tuningId: 'standard',
    features: Object.assign({}, DEFAULT_FEATURES)
  };
}

export function isFeatureOn(settings, id) {
  if (!settings || !settings.features || typeof settings.features[id] !== 'boolean') {
    return DEFAULT_FEATURES[id] !== false;
  }
  return settings.features[id];
}

export function loadSettings() {
  const base = defaults();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return base;
    const p = JSON.parse(raw);
    const bpm = Math.max(40, Math.min(240, Number(p.bpm) || 90));
    const a4 = A4_PRESETS.indexOf(Number(p.a4)) >= 0 ? Number(p.a4) : 440;
    const theme = THEMES.some(function (t) { return t.id === p.theme; }) ? p.theme : 'dark';
    return {
      theme: theme,
      bpm: bpm,
      a4: a4,
      tuningId: p.tuningId || 'standard',
      features: cleanFeatures(p.features)
    };
  } catch (e) {
    return base;
  }
}

export function saveSettings(next) {
  const base = defaults();
  const clean = Object.assign({}, base, next || {}, {
    features: cleanFeatures(next && next.features)
  });
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(KEY, JSON.stringify(clean)); } catch (e) {}
    applyTheme(clean.theme);
  }
  return clean;
}

export function resolvedTheme(theme) {
  if (theme === 'light') return 'light';
  if (theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  const mode = resolvedTheme(theme || 'dark');
  document.documentElement.setAttribute('data-theme', mode);
  const roots = document.querySelectorAll('.themeRoot');
  for (let i = 0; i < roots.length; i++) roots[i].setAttribute('data-theme', mode);
}
