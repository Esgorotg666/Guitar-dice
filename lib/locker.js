import { cachedTier, rememberTier } from './tierCache';
import { ownsLayout } from './shopLayouts';
import { hasTier as planHas } from './entitlements';

const KEY = 'gd-locker-v1';
const PREMIUM_BOARDS = { blank: 1, birds: 1, split: 1 };
const EXTREME_BOARDS = { blank: 1, birds: 1, split: 1, shark: 1, glow: 1 };

export const SKINS = [
  { id: 'porcelain', label: 'Porcelain', fill: '#f9dcc4', shade: '#e2b799' },
  { id: 'fair', label: 'Fair', fill: '#f1c29b', shade: '#d49a70' },
  { id: 'warm', label: 'Warm', fill: '#dfa579', shade: '#be8055' },
  { id: 'tan', label: 'Tan', fill: '#c68655', shade: '#a26538' },
  { id: 'chestnut', label: 'Chestnut', fill: '#8e5534', shade: '#6c3c21' },
  { id: 'deep', label: 'Deep', fill: '#5f341d', shade: '#432211' }
];

export const HAIR_COLORS = [
  { id: 'jet', label: 'Jet Black', fill: '#18181f', hi: '#3a3a4a' },
  { id: 'espresso', label: 'Espresso', fill: '#3d2518', hi: '#6a442d' },
  { id: 'auburn', label: 'Auburn', fill: '#85361d', hi: '#b55634' },
  { id: 'blonde', label: 'Blonde', fill: '#d1a449', hi: '#edd07c' },
  { id: 'silver', label: 'Silver', fill: '#9aa4b2', hi: '#d6dee8' },
  { id: 'violet', label: 'Stage Violet', fill: '#7c3aed', hi: '#b58cff' }
];

export const HAIR = [
  { id: 'short', label: 'Fade', need: 0 },
  { id: 'none', label: 'Buzz', need: 0 },
  { id: 'mop', label: 'Shag', need: 0 },
  { id: 'side', label: 'Side Sweep', need: 0 },
  { id: 'curly', label: 'Curly', need: 0 },
  { id: 'long', label: 'Long Rock', need: 0 },
  { id: 'bun', label: 'Top Bun', need: 3 },
  { id: 'mohawk', label: 'Mohawk', need: 6 }
];

export const HATS = [
  { id: 'none', label: 'None', need: 0 },
  { id: 'shades', label: 'Shades', need: 0 },
  { id: 'headphones', label: 'Headphones', need: 0 },
  { id: 'cap', label: 'Snapback', need: 0 },
  { id: 'beanie', label: 'Beanie', need: 3 },
  { id: 'bandana', label: 'Headband', need: 6 }
];

export const FACIAL = [
  { id: 'none', label: 'Clean', need: 0 },
  { id: 'stubble', label: 'Stubble', need: 0 },
  { id: 'goatee', label: 'Goatee', need: 0 },
  { id: 'beard', label: 'Full Beard', need: 0 },
  { id: 'stache', label: 'Mustache', need: 0 }
];

export const SHIRTS = [
  { id: 'black', label: 'Charcoal', fill: '#1f252e', accent: '#354050', need: 0 },
  { id: 'red', label: 'Stage Red', fill: '#a12532', accent: '#d64554', need: 0 },
  { id: 'teal', label: 'Teal', fill: '#1b6f6a', accent: '#2ea69f', need: 0 },
  { id: 'denim', label: 'Denim', fill: '#26466d', accent: '#4570a3', need: 0 },
  { id: 'leather', label: 'Leather', fill: '#14151a', accent: '#7c8696', need: 3 },
  { id: 'gold', label: 'Gold Night', fill: '#8f6b1b', accent: '#e3bc4b', badge: 'gold-ear' }
];

export const BACKDROPS = [
  { id: 'neon', label: 'Neon Pulse', c1: '#14192b', c2: '#080a12', ring: '#38bdf8' },
  { id: 'amp', label: 'Amp Glow', c1: '#2b1910', c2: '#0f0906', ring: '#f59e0b' },
  { id: 'emerald', label: 'Emerald', c1: '#0e2820', c2: '#07120e', ring: '#34d399' },
  { id: 'magenta', label: 'Stage Pink', c1: '#2a1026', c2: '#100712', ring: '#f472b6' },
  { id: 'purple', label: 'Violet', c1: '#1e1233', c2: '#0b0714', ring: '#a78bfa' },
  { id: 'gold', label: 'Gold Studio', c1: '#2c220c', c2: '#100c05', ring: '#eab308' }
];

export const BODIES = [
  { id: 'sunburst', label: 'Sunburst', wood: '#b8501c', center: '#e59a38', edge: '#240f06', need: 0 },
  { id: 'natural', label: 'Natural', wood: '#8c5730', center: '#b37a4c', edge: '#3d2412', need: 0 },
  { id: 'black', label: 'Matte Black', wood: '#1c2026', center: '#2c323b', edge: '#090b0d', need: 0 },
  { id: 'seafoam', label: 'Seafoam', wood: '#3d8a7c', center: '#5fb0a1', edge: '#163832', need: 3 },
  { id: 'candy', label: 'Candy Red', wood: '#9e1b2d', center: '#cf344a', edge: '#3b0910', badge: 'path-rhythm' },
  { id: 'ivory', label: 'Ivory', wood: '#dfd0ad', center: '#f2e8cf', edge: '#756444', badge: 'path-lead' }
];

export const GUARDS = [
  { id: 'none', label: 'No Guard', fill: null, need: 0 },
  { id: 'pearl', label: 'Pearl White', fill: '#e6e1d5', need: 0 },
  { id: 'tortoise', label: 'Tortoise', fill: '#6e351c', need: 0 },
  { id: 'mint', label: 'Mint', fill: '#8cc4b3', need: 5 }
];

export const HARDWARE = [
  { id: 'chrome', label: 'Chrome', fill: '#cdd6df', need: 0 },
  { id: 'black', label: 'Black', fill: '#2c333b', need: 0 },
  { id: 'gold', label: 'Gold', fill: '#d4af37', badge: 'gold-ear' }
];

export const INLAYS = [
  { id: 'dots', label: 'Dots', need: 0 },
  { id: 'blocks', label: 'Blocks', need: 5 }
];

export const LAYOUTS = [
  { id: 'dots', label: 'Standard dots', shop: null, price: 'Free', blurb: 'Classic 3-5-7-9-12 markers.' },
  { id: 'blocks', label: 'Block markers', shop: null, need: 5, price: '5 clears', blurb: 'Wide blocks at the same frets.' },
  { id: 'blank', label: 'Blank board', shop: 'sku', price: '$1.99', blurb: 'No inlays. Read the neck by notes only.' },
  { id: 'birds', label: 'Bird markers', shop: 'sku', price: '$2.99', blurb: 'Teardrop birds on 3-5-7-9-12.' },
  { id: 'split', label: 'Split blocks', shop: 'sku', price: '$2.99', blurb: 'Offset rectangles, two per 12.' },
  { id: 'shark', label: 'Shark fins', shop: 'sku', price: '$3.99', blurb: 'Triangles pointing toward the nut.' },
  { id: 'glow', label: 'Glow dots', shop: 'sku', price: '$3.99', blurb: 'Bright side-dot glow on every marker.' }
];

export function defaults() {
  return {
    avatar: {
      skin: 'tan',
      hair: 'short',
      hairColor: 'jet',
      hat: 'headphones',
      facial: 'none',
      shirt: 'black',
      backdrop: 'neon'
    },
    guitar: {
      body: 'sunburst',
      guard: 'pearl',
      hardware: 'chrome',
      inlay: 'dots',
      layout: 'dots'
    }
  };
}

export function clearCount(progress) {
  return Object.keys((progress && progress.clears) || {}).length;
}

function optionOpen(opt, progress) {
  if (!opt) return false;
  if (opt.badge) return !!(progress && progress.badges && progress.badges[opt.badge]);
  return clearCount(progress) >= (opt.need || 0);
}

export function hasTier(tier, min) {
  return planHas(tier, min);
}

function layoutIncluded(id, tier) {
  const t = cachedTier(tier);
  if (planHas(t, 'extreme')) return true;
  if (planHas(t, 'premium') && PREMIUM_BOARDS[id]) return true;
  return ownsLayout(id);
}

const LISTS = {
  skin: SKINS,
  hair: HAIR,
  hairColor: HAIR_COLORS,
  hat: HATS,
  facial: FACIAL,
  shirt: SHIRTS,
  backdrop: BACKDROPS,
  body: BODIES,
  guard: GUARDS,
  hardware: HARDWARE,
  inlay: INLAYS,
  layout: LAYOUTS
};

export function isOpen(kind, id, progress, tier) {
  const list = LISTS[kind];
  if (!list) return false;
  const opt = list.filter(function (o) { return o.id === id; })[0];
  if (!opt) return false;
  if (kind === 'layout') {
    if (!opt.shop) return optionOpen(opt, progress);
    return layoutIncluded(id, tier);
  }
  return optionOpen(opt, progress);
}

export function lockHint(opt, progress, tier) {
  if (!opt) return '';
  if (opt.shop) {
    if (layoutIncluded(opt.id, tier)) return 'Unlocked';
    if (PREMIUM_BOARDS[opt.id]) return opt.price + ' or Premium/Extreme';
    if (EXTREME_BOARDS[opt.id]) return opt.price + ' or Extreme';
    return opt.price || 'Shop item';
  }
  if (opt.badge) {
    if (opt.badge === 'gold-ear') return 'Earn the Gold Ear badge';
    if (opt.badge === 'path-rhythm') return 'Complete the Rhythm path';
    if (opt.badge === 'path-lead') return 'Complete the Lead path';
    return 'Earn badge: ' + opt.badge;
  }
  const n = clearCount(progress);
  const need = opt.need || 0;
  return 'Clear ' + need + ' challenge' + (need === 1 ? '' : 's') + ' (' + n + '/' + need + ')';
}

export function nextUnlocks(progress) {
  const out = [];
  const all = HAIR.concat(HATS, SHIRTS, BODIES, GUARDS, HARDWARE, INLAYS);
  all.forEach(function (opt) {
    if (opt.need && clearCount(progress) < opt.need) {
      out.push({ id: opt.id + '-' + opt.label, label: opt.label, need: opt.need, hint: lockHint(opt, progress) });
    }
  });
  out.sort(function (a, b) { return a.need - b.need; });
  return out.slice(0, 4);
}

function sanitize(raw, progress, tier) {
  const base = defaults();
  const a = (raw && raw.avatar) || {};
  const g = (raw && raw.guitar) || {};
  function pick(list, kind, val, fb) {
    const ok = list.some(function (o) { return o.id === val; }) && isOpen(kind, val, progress, tier);
    return ok ? val : fb;
  }
  const rawLayout = g.layout || g.inlay || base.guitar.layout;
  const layout = pick(LAYOUTS, 'layout', rawLayout, base.guitar.layout);
  return {
    avatar: {
      skin: pick(SKINS, 'skin', a.skin, base.avatar.skin),
      hair: pick(HAIR, 'hair', a.hair, base.avatar.hair),
      hairColor: pick(HAIR_COLORS, 'hairColor', a.hairColor, base.avatar.hairColor),
      hat: pick(HATS, 'hat', a.hat, base.avatar.hat),
      facial: pick(FACIAL, 'facial', a.facial, base.avatar.facial),
      shirt: pick(SHIRTS, 'shirt', a.shirt, base.avatar.shirt),
      backdrop: pick(BACKDROPS, 'backdrop', a.backdrop, base.avatar.backdrop)
    },
    guitar: {
      body: pick(BODIES, 'body', g.body, base.guitar.body),
      guard: pick(GUARDS, 'guard', g.guard, base.guitar.guard),
      hardware: pick(HARDWARE, 'hardware', g.hardware, base.guitar.hardware),
      inlay: pick(INLAYS, 'inlay', g.inlay, base.guitar.inlay),
      layout: layout
    }
  };
}

export function randomLocker(current, progress, tier) {
  function pickRand(kind, list) {
    const open = list.filter(function (o) { return isOpen(kind, o.id, progress, tier); });
    const pool = open.length ? open : list.slice(0, 1);
    return pool[Math.floor(Math.random() * pool.length)].id;
  }
  return {
    avatar: {
      skin: pickRand('skin', SKINS),
      hair: pickRand('hair', HAIR),
      hairColor: pickRand('hairColor', HAIR_COLORS),
      hat: pickRand('hat', HATS),
      facial: pickRand('facial', FACIAL),
      shirt: pickRand('shirt', SHIRTS),
      backdrop: pickRand('backdrop', BACKDROPS)
    },
    guitar: Object.assign({}, (current && current.guitar) || defaults().guitar, {
      body: pickRand('body', BODIES),
      guard: pickRand('guard', GUARDS),
      hardware: pickRand('hardware', HARDWARE)
    })
  };
}

export function loadLocker(progress, tier) {
  if (typeof window === 'undefined') return sanitize(defaults(), progress, tier);
  try {
    const raw = window.localStorage.getItem(KEY);
    return sanitize(raw ? JSON.parse(raw) : defaults(), progress, tier);
  } catch (e) {
    return sanitize(defaults(), progress, tier);
  }
}

export function saveLocker(next, progress, tier) {
  rememberTier(tier);
  const clean = sanitize(next, progress, tier);
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(KEY, JSON.stringify(clean)); } catch (e) {}
  }
  return clean;
}

export function bodyLook(id) {
  return BODIES.filter(function (b) { return b.id === id; })[0] || BODIES[0];
}

export function hardwareLook(id) {
  return HARDWARE.filter(function (b) { return b.id === id; })[0] || HARDWARE[0];
}

export function guardLook(id) {
  return GUARDS.filter(function (b) { return b.id === id; })[0] || GUARDS[0];
}

export function skinLook(id) {
  return SKINS.filter(function (b) { return b.id === id; })[0] || SKINS[3];
}

export function hairColorLook(id) {
  return HAIR_COLORS.filter(function (b) { return b.id === id; })[0] || HAIR_COLORS[0];
}

export function shirtLook(id) {
  return SHIRTS.filter(function (b) { return b.id === id; })[0] || SHIRTS[0];
}

export function backdropLook(id) {
  return BACKDROPS.filter(function (b) { return b.id === id; })[0] || BACKDROPS[0];
}

export function layoutLook(id) {
  return LAYOUTS.filter(function (b) { return b.id === id; })[0] || LAYOUTS[0];
}

export function guitarTitle(locker) {
  const b = bodyLook(locker && locker.guitar && locker.guitar.body);
  const lay = layoutLook(locker && locker.guitar && locker.guitar.layout);
  return ((b && b.label) || 'Sunburst') + ' · ' + ((lay && lay.label) || 'Standard dots');
}
