import { useEffect, useState } from 'react';
import AvatarMark from './AvatarMark';
import GuitarPreview from './GuitarPreview';
import {
  SKINS, HAIR_COLORS, HAIR, HATS, FACIAL, SHIRTS, BACKDROPS,
  BODIES, GUARDS, HARDWARE, INLAYS, LAYOUTS,
  defaults, randomLocker, isOpen, lockHint, nextUnlocks, clearCount, guitarTitle, hasTier
} from '../lib/locker';
import { FEATURE_LIST, isFeatureOn } from '../lib/appSettings';
import { LAYOUT_SKUS, formatUsd, cacheOwnedLayouts, ownsLayout } from '../lib/shopLayouts';
import { fetchAppTier } from '../lib/resolveTier';
import { familyGrantFor } from '../lib/familyGrant';
import { inlayPath } from '../lib/inlayMark';

function Swatch(props) {
  if (!props.color) return null;
  return <span className="lockerSwatch" style={{ background: props.color }} aria-hidden="true" />;
}

function ChipRow(props) {
  return (
    <div className="lockerGroup">
      <span className="optLabel">{props.label}</span>
      <div className="optRow">
        {props.list.map(function (opt) {
          const open = props.alwaysOpen || isOpen(props.kind, opt.id, props.progress, props.tier);
          const on = props.value === opt.id;
          const swatchColor = opt.fill || opt.wood || opt.ring || null;
          const hint = !open ? lockHint(opt, props.progress, props.tier) : opt.label;
          const shortReq = !open ? (opt.price || (opt.need ? opt.need + ' clears' : 'Badge')) : '';
          return (
            <button
              key={opt.id}
              type="button"
              className={'chipBtn lockerChip' + (on ? ' on' : '') + (!open ? ' lockedChip' : '')}
              title={hint}
              onClick={function () {
                if (!open) return;
                props.onPick(opt.id);
              }}
            >
              <Swatch color={swatchColor} />
              <span>{opt.label}</span>
              {!open ? <span className="lockTag">{shortReq}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MiniBoardPreview(props) {
  const kind = props.kind || 'dots';
  return (
    <svg className="miniBoardSvg" viewBox="0 0 120 26" width="100%" height="26" aria-hidden="true">
      <rect x="0" y="2" width="120" height="22" rx="4" fill="#3a2618" stroke="#5c402c" strokeWidth="1" />
      {[20, 44, 68, 92].map(function (x) {
        return <line key={x} x1={x} y1="2" x2={x} y2="24" stroke="#9e8e74" strokeWidth="1" opacity="0.65" />;
      })}
      {[32, 56, 80, 104].map(function (cx) {
        const s = inlayPath(kind, cx, 13, 3.4);
        if (kind === 'blank' || !s) return null;
        const fill = kind === 'glow' ? '#6ee7ff' : '#f1ede4';
        if (s.type === 'path') return <path key={cx} d={s.d} fill={fill} />;
        if (s.type === 'poly') return <polygon key={cx} points={s.points} fill={fill} />;
        if (s.type === 'rect') return <rect key={cx} x={s.x} y={s.y} width={s.w} height={s.h} rx="0.8" fill={fill} />;
        return <circle key={cx} cx={cx} cy={13} r="2.6" fill={fill} />;
      })}
    </svg>
  );
}

export default function LockerStudio(props) {
  const locker = props.locker || defaults();
  const avatar = locker.avatar || defaults().avatar;
  const guitar = locker.guitar || defaults().guitar;
  const progress = props.progress || { clears: {}, badges: {} };
  const settings = props.settings || null;
  const signedIn = !!(props.user && props.user.hasAccount);
  const [tier, setTier] = useState(props.tier || 'free');
  const [owned, setOwned] = useState([]);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [section, setSection] = useState('avatar');
  const coming = nextUnlocks(progress);
  const n = clearCount(progress);

  useEffect(function () {
    const grant = familyGrantFor(props.user || {});
    if (grant && grant.tier === 'extreme') {
      setTier('extreme');
      setOwned([]);
      return;
    }
    fetchAppTier(props.tier).then(function (info) {
      setTier(info.tier);
      setOwned(cacheOwnedLayouts(info.layouts || []));
    });
  }, [props.tier, props.user]);

  function patchAvatar(part) {
    props.onChange({ avatar: Object.assign({}, avatar, part), guitar: guitar });
  }
  function patchGuitar(part) {
    props.onChange({ avatar: avatar, guitar: Object.assign({}, guitar, part) });
  }
  function toggleFeature(id) {
    if (!props.onSettingsChange || !settings) return;
    const cur = isFeatureOn(settings, id);
    const nextFeatures = Object.assign({}, settings.features || {}, { [id]: !cur });
    props.onSettingsChange(Object.assign({}, settings, { features: nextFeatures }));
  }

  function buySku(id) {
    setBusy(id); setErr('');
    fetch('/api/billing/checkout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku: id })
    })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, b: b }; }); })
      .then(function (res) {
        if (res.ok && res.b.url) { window.location.href = res.b.url; return; }
        setBusy('');
        if (res.b.needsAccount) {
          setErr('Sign in first so this layout stays on your account.');
          if (props.onNeedAccount) props.onNeedAccount();
          return;
        }
        setErr(res.b.message || 'Could not start checkout.');
      })
      .catch(function () { setBusy(''); setErr('Could not reach Stripe.'); });
  }

  function included(sku) {
    if (hasTier(tier, 'extreme')) return true;
    if (hasTier(tier, 'premium') && (sku.id === 'blank' || sku.id === 'birds' || sku.id === 'split')) {
      return true;
    }
    return ownsLayout(sku.id) || owned.indexOf(sku.id) >= 0;
  }

  const tierBadge = tier === 'extreme' ? 'Extreme' : (tier === 'premium' ? 'Premium' : 'Free Plan');

  return (
    <div className="card lockerCard">
      <div className="lockerHeader">
        <div>
          <h3 style={{ margin: 0 }}>Player Locker</h3>
          <p className="muted sm" style={{ margin: '4px 0 0' }}>
            Customize your guitarist avatar, stage rig, fretboard look, and app features.
          </p>
        </div>
        <span className="lockerTierPill">{tierBadge}</span>
      </div>

      {/* Hero Stage Showcase */}
      <div className="lockerStageHero">
        <div className="lockerStageLeft">
          <AvatarMark locker={locker} size={92} />
          <div className="lockerIdentity">
            <strong>{props.name || 'Guest Guitarist'}</strong>
            <small>{guitarTitle(locker)}</small>
            <span className="lockerMetaPill">
              {n} challenge{n === 1 ? '' : 's'} cleared
            </span>
          </div>
        </div>
        <div className="lockerStageRight">
          <GuitarPreview locker={locker} width={220} />
          <div className="lockerQuickBtns">
            <button
              type="button"
              className="btn ghost sm"
              onClick={function () { props.onChange(randomLocker(locker, progress, tier)); }}
            >
              Randomize
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={function () { props.onChange(defaults()); }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {!signedIn ? (
        <div className="lockerAccountCallout">
          <div>
            <strong>Keep your look &amp; progress across devices</strong>
            <p className="muted sm" style={{ margin: '2px 0 0' }}>
              Create a free account below to save progressions, streaks, course clears, and your Player Locker.
            </p>
          </div>
          {props.onNeedAccount ? (
            <button type="button" className="btn primary sm" onClick={props.onNeedAccount}>
              Sign up free
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Locker Sub-Tabs */}
      <div className="lockerTabs" role="tablist" aria-label="Locker sections">
        {[
          ['avatar', 'Avatar'],
          ['guitar', 'Guitar Rig'],
          ['shop', 'Fretboard Shop'],
          ['features', 'Features On/Off']
        ].map(function (t) {
          return (
            <button
              key={t[0]}
              type="button"
              role="tab"
              aria-selected={section === t[0]}
              className={'lockerTab' + (section === t[0] ? ' on' : '')}
              onClick={function () { setSection(t[0]); }}
            >
              {t[1]}
            </button>
          );
        })}
      </div>

      {section === 'avatar' ? (
        <div className="lockerPane">
          <ChipRow label="Skin Tone" kind="skin" alwaysOpen list={SKINS} value={avatar.skin} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ skin: id }); }} />
          <ChipRow label="Hair Style" kind="hair" list={HAIR} value={avatar.hair} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ hair: id }); }} />
          <ChipRow label="Hair Color" kind="hairColor" alwaysOpen list={HAIR_COLORS} value={avatar.hairColor} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ hairColor: id }); }} />
          <ChipRow label="Gear & Headwear" kind="hat" list={HATS} value={avatar.hat} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ hat: id }); }} />
          <ChipRow label="Facial Hair" kind="facial" alwaysOpen list={FACIAL} value={avatar.facial} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ facial: id }); }} />
          <ChipRow label="Stage Outfit" kind="shirt" list={SHIRTS} value={avatar.shirt} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ shirt: id }); }} />
          <ChipRow label="Badge Glow & Ring" kind="backdrop" alwaysOpen list={BACKDROPS} value={avatar.backdrop} progress={progress} tier={tier} onPick={function (id) { patchAvatar({ backdrop: id }); }} />
        </div>
      ) : null}

      {section === 'guitar' ? (
        <div className="lockerPane">
          <ChipRow label="Body Finish" kind="body" list={BODIES} value={guitar.body} progress={progress} tier={tier} onPick={function (id) { patchGuitar({ body: id }); }} />
          <ChipRow label="Pickguard" kind="guard" list={GUARDS} value={guitar.guard} progress={progress} tier={tier} onPick={function (id) { patchGuitar({ guard: id }); }} />
          <ChipRow label="Hardware" kind="hardware" list={HARDWARE} value={guitar.hardware} progress={progress} tier={tier} onPick={function (id) { patchGuitar({ hardware: id }); }} />
          <ChipRow label="Base Inlays" kind="inlay" list={INLAYS} value={guitar.inlay} progress={progress} tier={tier} onPick={function (id) { patchGuitar({ inlay: id, layout: id }); }} />
          <ChipRow
            label="Active Fretboard Layout"
            kind="layout"
            list={LAYOUTS}
            value={guitar.layout || guitar.inlay || 'dots'}
            progress={progress}
            tier={tier}
            onPick={function (id) { patchGuitar({ layout: id, inlay: id === 'blocks' ? 'blocks' : guitar.inlay }); }}
          />
          {coming.length ? (
            <div className="nextUnlocks">
              <span className="optLabel">Next Challenge Unlocks</span>
              <div className="unlockList">
                {coming.map(function (u) {
                  return <span key={u.id} className="unlockPill">{u.label} · {u.hint}</span>;
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {section === 'shop' ? (
        <div className="lockerPane">
          <p className="muted sm" style={{ marginTop: 0 }}>
            Extreme includes every board layout. Premium includes Blank, Birds, and Split Blocks. Free accounts can unlock any layout individually.
          </p>
          <div className="shopGrid">
            {LAYOUT_SKUS.map(function (sku) {
              const mine = included(sku);
              const equipped = (guitar.layout || 'dots') === sku.id;
              return (
                <div key={sku.id} className={'shopTile' + (equipped ? ' equipped' : '')}>
                  <div className="rowBetween">
                    <strong>{sku.label}</strong>
                    <span className="tagAmber">{mine ? 'Unlocked' : formatUsd(sku.cents)}</span>
                  </div>
                  {sku.id !== 'all' ? <MiniBoardPreview kind={sku.id} /> : null}
                  <p className="muted sm" style={{ margin: '6px 0 10px' }}>{sku.blurb}</p>
                  {mine ? (
                    sku.id === 'all' ? (
                      <span className="okText sm">All layouts unlocked</span>
                    ) : (
                      <button
                        type="button"
                        className={'btn sm wide ' + (equipped ? 'ghost' : 'primary')}
                        onClick={function () { patchGuitar({ layout: sku.id }); }}
                      >
                        {equipped ? 'Equipped' : 'Equip layout'}
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      className="btn primary sm wide"
                      disabled={!!busy}
                      onClick={function () { buySku(sku.id); }}
                    >
                      {busy === sku.id ? 'Opening checkout…' : 'Unlock — ' + formatUsd(sku.cents)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {err ? <p className="warn" style={{ marginTop: 10 }}>{err}</p> : null}
        </div>
      ) : null}

      {section === 'features' ? (
        <div className="lockerPane">
          <p className="muted sm" style={{ marginTop: 0 }}>
            Turn added interface and locker features on or off anytime. Preferences save automatically on this device.
          </p>
          <div className="featureList">
            {FEATURE_LIST.map(function (f) {
              const on = isFeatureOn(settings, f.id);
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
      ) : null}
    </div>
  );
}
