const STAGE_W = 296;
const STAGE_H = 168;
const EMBER_LIFE_MS = 380;
const SHARE_HOLD_MS = 1600;
const BASE_COUNT = 247;

const HUES = {
  sunset: { primary: [253, 109, 32], sec: [251, 146, 60], hi: [254, 215, 170], deep: [176, 56, 12] },
  amber: { primary: [255, 122, 24], sec: [251, 191, 36], hi: [254, 240, 138], deep: [168, 66, 8] },
  champagne: { primary: [245, 158, 11], sec: [253, 230, 138], hi: [255, 251, 235], deep: [146, 64, 14] },
  copper: { primary: [217, 119, 6], sec: [245, 158, 11], hi: [253, 230, 138], deep: [120, 53, 15] }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 316px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #F4F5FA;
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 4px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .obsidian {
      position: relative;
      width: 296px;
      height: 168px;
      border-radius: 24px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lwr-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lwr-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.24), 0 26px 52px -14px rgba(6, 6, 12, 0.42));
      display: flex;
      align-items: center;
      justify-content: center;
      --hue-rgb: 253, 109, 32;
      --sec-rgb: 251, 146, 60;
      --hi-rgb: 254, 215, 170;
    }

    .bg-canvas,
    .fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
    }

    .bg-canvas { z-index: 0; }
    .fx-canvas { z-index: 4; }

    .obsidian-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 6;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -18px 28px -18px rgba(var(--hue-rgb), 0.38);
    }

    .obsidian-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.28) 0%,
        rgba(255, 255, 255, 0.05) 38%,
        rgba(255, 255, 255, 0.02) 64%,
        rgba(var(--sec-rgb), 0.22) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    .sound-btn {
      appearance: none;
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 5;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(16, 17, 25, 0.58);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: rgba(255, 255, 255, 0.46);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        color 160ms ease,
        border-color 160ms ease,
        background 160ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .sound-btn:hover {
      color: rgba(255, 255, 255, 0.92);
      border-color: rgba(255, 255, 255, 0.28);
      background: rgba(28, 30, 42, 0.76);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn[data-sound='true'] {
      color: rgba(255, 255, 255, 0.95);
      border-color: rgba(var(--hue-rgb), 0.52);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.48);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='false'] .icon-on { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }

    .reaction-pill {
      position: relative;
      z-index: 3;
      height: 56px;
      padding: 6px 8px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: linear-gradient(
        180deg,
        rgba(28, 26, 30, 0.88) 0%,
        rgba(14, 13, 17, 0.94) 100%
      );
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -12px 20px -14px rgba(var(--hue-rgb), 0.45),
        0 14px 28px -8px rgba(0, 0, 0, 0.8),
        0 0 26px -10px rgba(var(--hue-rgb), 0.42);
    }

    .divider {
      width: 1px;
      height: 22px;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.02) 0%,
        rgba(255, 255, 255, 0.14) 50%,
        rgba(255, 255, 255, 0.02) 100%
      );
      flex-shrink: 0;
    }

    .act-btn {
      appearance: none;
      height: 44px;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: rgba(255, 255, 255, 0.68);
      font: inherit;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      transition:
        background 180ms ease,
        border-color 180ms ease,
        color 180ms ease,
        box-shadow 200ms ease,
        width 240ms cubic-bezier(0.34, 1.38, 0.64, 1),
        padding 240ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .act-btn:hover {
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.94);
    }

    .like-btn {
      padding: 0 15px 0 13px;
      gap: 8px;
    }

    .like-btn[aria-pressed='true'] {
      color: rgb(var(--hi-rgb));
      background: rgba(var(--hue-rgb), 0.16);
      border-color: rgba(var(--sec-rgb), 0.36);
      box-shadow:
        inset 0 1px 0 rgba(var(--hi-rgb), 0.25),
        0 0 18px -6px rgba(var(--hue-rgb), 0.65);
    }

    .heart-svg {
      width: 19px;
      height: 19px;
      display: block;
      transition: transform 90ms cubic-bezier(0.34, 1.56, 0.64, 1), color 180ms ease, filter 180ms ease;
    }

    .like-btn:active .heart-svg {
      transform: scale(0.8);
      transition-duration: 0ms;
    }

    .like-btn[aria-pressed='true'] .heart-svg {
      color: rgb(var(--hue-rgb));
      filter: drop-shadow(0 0 8px rgba(var(--hue-rgb), 0.85));
    }

    .heart-fill {
      fill: transparent;
      transition: fill 180ms ease;
    }

    .like-btn[aria-pressed='true'] .heart-fill {
      fill: rgb(var(--hue-rgb));
    }

    .heart-svg.is-popping {
      animation: heart-pop 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes heart-pop {
      0% { transform: scale(0.8); }
      42% { transform: scale(1.22); }
      100% { transform: scale(1); }
    }

    .count-window {
      position: relative;
      height: 18px;
      min-width: 28px;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      line-height: 18px;
    }

    .count-val {
      display: block;
      will-change: transform, opacity;
    }

    .count-val.roll-up {
      animation: roll-in-up 200ms cubic-bezier(0.22, 1.2, 0.36, 1);
    }

    .count-val.roll-down {
      animation: roll-in-down 200ms cubic-bezier(0.22, 1.2, 0.36, 1);
    }

    @keyframes roll-in-up {
      0% { opacity: 0; transform: translateY(12px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    @keyframes roll-in-down {
      0% { opacity: 0; transform: translateY(-12px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    .save-btn {
      width: 44px;
      padding: 0;
    }

    .save-btn[aria-pressed='true'] {
      color: #FDE68A;
      background: rgba(245, 158, 11, 0.16);
      border-color: rgba(253, 230, 138, 0.42);
      box-shadow: 0 0 16px -6px rgba(245, 158, 11, 0.65);
    }

    .save-svg {
      width: 17px;
      height: 17px;
      display: block;
      transform-origin: top center;
      transition: transform 200ms cubic-bezier(0.34, 1.5, 0.64, 1), filter 180ms ease;
    }

    .save-btn[aria-pressed='true'] .save-svg {
      filter: drop-shadow(0 0 7px rgba(253, 230, 138, 0.72));
    }

    .save-fill {
      fill: transparent;
      transition: fill 180ms ease;
    }

    .save-btn[aria-pressed='true'] .save-fill {
      fill: #FDE68A;
    }

    .save-svg.is-folding {
      animation: bookmark-fold 280ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    @keyframes bookmark-fold {
      0% { transform: scaleY(0.76); }
      48% { transform: scaleY(1.16); }
      100% { transform: scaleY(1); }
    }

    .share-btn {
      width: 44px;
      padding: 0;
      overflow: hidden;
      white-space: nowrap;
    }

    .share-btn[data-copied='true'] {
      width: 92px;
      padding: 0 12px;
      background: rgba(var(--sec-rgb), 0.22);
      border-color: rgba(var(--hi-rgb), 0.54);
      color: rgb(var(--hi-rgb));
      box-shadow: 0 0 18px -6px rgba(var(--sec-rgb), 0.62);
    }

    .share-svg {
      width: 17px;
      height: 17px;
      display: block;
      flex-shrink: 0;
    }

    .share-btn[data-copied='true'] .share-svg {
      display: none;
    }

    .share-copied {
      display: none;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.71875rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }

    .share-btn[data-copied='true'] .share-copied {
      display: inline;
    }

    .act-btn:focus-visible,
    .sound-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .act-btn,
      .heart-svg,
      .save-svg,
      .sound-btn {
        transition-duration: 0.01ms !important;
      }
      .heart-svg.is-popping,
      .save-svg.is-folding,
      .count-val.roll-up,
      .count-val.roll-down {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian'>
      <canvas class='bg-canvas' aria-hidden='true'></canvas>

      <button
        class='sound-btn'
        type='button'
        data-sound='false'
        aria-label='Toggle glass reaction sound'
        aria-pressed='false'
      >
        <svg class='sound-icon icon-muted' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
          <path d='M10.8 6.2 13.8 9.8M13.8 6.2l-3 3.6'/>
        </svg>
        <svg class='sound-icon icon-on' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
          <path d='M10.6 5.9a3.1 3.1 0 0 1 0 4.2M12.5 4.2a5.4 5.4 0 0 1 0 7.6'/>
        </svg>
      </button>

      <div class='reaction-pill' role='group' aria-label='Reaction actions'>
        <button class='act-btn like-btn' type='button' aria-pressed='true' aria-label='Like'>
          <svg class='heart-svg' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <path class='heart-fill' d='M10 16.8s-6.2-3.9-6.2-8.4A3.7 3.7 0 0 1 10 5.6a3.7 3.7 0 0 1 6.2 2.8c0 4.5-6.2 8.4-6.2 8.4Z'/>
          </svg>
          <span class='count-window'><span class='count-val'>248</span></span>
        </button>

        <span class='divider' aria-hidden='true'></span>

        <button class='act-btn save-btn' type='button' aria-pressed='false' aria-label='Bookmark'>
          <svg class='save-svg' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <path class='save-fill' d='M5.5 3.6h9a1.1 1.1 0 0 1 1.1 1.1v12.1L10 13.6l-5.6 3.2V4.7a1.1 1.1 0 0 1 1.1-1.1Z'/>
          </svg>
        </button>

        <span class='divider' aria-hidden='true'></span>

        <button class='act-btn share-btn' type='button' data-copied='false' aria-label='Share link'>
          <svg class='share-svg' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <path d='M10 3.4v8.8M6.6 6.8 10 3.4l3.4 3.4M4.4 12.6v2.6a1.4 1.4 0 0 0 1.4 1.4h8.4a1.4 1.4 0 0 0 1.4-1.4v-2.6'/>
          </svg>
          <span class='share-copied'>Copied ✓</span>
        </button>
      </div>

      <canvas class='fx-canvas' aria-hidden='true'></canvas>
      <div class='obsidian-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousWarmReactionBar extends HTMLElement {
  static observedAttributes = ['liked', 'bookmarked', 'hue', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._bgCanvas = this.shadowRoot.querySelector('.bg-canvas');
    this._bgCtx = this._bgCanvas.getContext('2d');
    this._fxCanvas = this.shadowRoot.querySelector('.fx-canvas');
    this._fxCtx = this._fxCanvas.getContext('2d');
    this._likeBtn = this.shadowRoot.querySelector('.like-btn');
    this._heartSvg = this.shadowRoot.querySelector('.heart-svg');
    this._countVal = this.shadowRoot.querySelector('.count-val');
    this._saveBtn = this.shadowRoot.querySelector('.save-btn');
    this._saveSvg = this.shadowRoot.querySelector('.save-svg');
    this._shareBtn = this.shadowRoot.querySelector('.share-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._liked = true;
    this._bookmarked = false;
    this._count = BASE_COUNT + 1;
    this._hue = 'sunset';
    this._sound = false;

    this._curPri = [...HUES.sunset.primary];
    this._curSec = [...HUES.sunset.sec];
    this._curHi = [...HUES.sunset.hi];
    this._curDeep = [...HUES.sunset.deep];

    this._embers = [];
    this._glowPulse = 0;
    this._phase = 0;

    this._shareTimer = null;
    this._raf = null;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this._audioCtx) this._audioCtx = new Ctx();
    if (this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  _playGlassClick(kind) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (kind === 'like') {
        [680, 1020].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          const t0 = now + idx * 0.022;
          osc.frequency.setValueAtTime(freq, t0);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.24, t0 + 0.06);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.026 : 0.015, t0 + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.16);
        });
      } else if (kind === 'unlike') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.065);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.018, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (kind === 'bookmark') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(840, now);
        osc.frequency.exponentialRampToValueAtTime(1120, now + 0.055);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      } else {
        [940, 1260].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t0 = now + idx * 0.032;
          osc.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.02, t0 + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.16);
        });
      }
    } catch (_) {}
  }

  _clearTimers() {
    if (this._shareTimer) {
      clearTimeout(this._shareTimer);
      this._shareTimer = null;
    }
  }

  _originOf(el) {
    const oRect = this._obsidian.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (oRect.width <= 0 || oRect.height <= 0) {
      return { x: STAGE_W * 0.34, y: STAGE_H * 0.5 };
    }
    return {
      x: ((eRect.left + eRect.width / 2 - oRect.left) / oRect.width) * STAGE_W,
      y: ((eRect.top + eRect.height / 2 - oRect.top) / oRect.height) * STAGE_H
    };
  }

  _spawnEmbers(origin, count, goldOnly = false) {
    if (this._isReducedMotion()) return;
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
      const spd = 62 + Math.random() * 82;
      this._embers.push({
        x: origin.x + Math.cos(a) * 4,
        y: origin.y + Math.sin(a) * 4,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 24,
        born: now,
        life: EMBER_LIFE_MS + Math.random() * 90,
        size: 1.35 + Math.random() * 1.45,
        goldOnly: goldOnly || i % 3 === 0
      });
    }
    if (this._embers.length > 96) {
      this._embers.splice(0, this._embers.length - 96);
    }
  }

  _animateCount(direction) {
    this._countVal.textContent = String(this._count);
    if (this._isReducedMotion()) return;
    this._countVal.classList.remove('roll-up', 'roll-down');
    void this._countVal.offsetWidth;
    this._countVal.classList.add(direction > 0 ? 'roll-up' : 'roll-down');
  }

  _setLiked(next, withFX, emit) {
    const val = Boolean(next);
    const changed = val !== this._liked;
    this._liked = val;
    this._count = val ? BASE_COUNT + 1 : BASE_COUNT;
    this._likeBtn.setAttribute('aria-pressed', val ? 'true' : 'false');

    if (withFX && changed) {
      this._animateCount(val ? 1 : -1);
      if (val) {
        this._glowPulse = 1;
        if (!this._isReducedMotion()) {
          this._heartSvg.classList.remove('is-popping');
          void this._heartSvg.offsetWidth;
          this._heartSvg.classList.add('is-popping');
        }
        this._spawnEmbers(this._originOf(this._heartSvg), 14, false);
        this._playGlassClick('like');
      } else {
        this._playGlassClick('unlike');
      }
    } else {
      this._countVal.textContent = String(this._count);
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-reaction-change', {
        bubbles: true,
        composed: true,
        detail: { liked: this._liked, count: this._count, bookmarked: this._bookmarked, action: 'like' }
      }));
    }
  }

  _setBookmarked(next, withFX, emit) {
    const val = Boolean(next);
    const changed = val !== this._bookmarked;
    this._bookmarked = val;
    this._saveBtn.setAttribute('aria-pressed', val ? 'true' : 'false');

    if (withFX && changed) {
      if (!this._isReducedMotion()) {
        this._saveSvg.classList.remove('is-folding');
        void this._saveSvg.offsetWidth;
        this._saveSvg.classList.add('is-folding');
      }
      if (val) {
        this._spawnEmbers(this._originOf(this._saveSvg), 8, true);
      }
      this._playGlassClick('bookmark');
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-reaction-change', {
        bubbles: true,
        composed: true,
        detail: { liked: this._liked, count: this._count, bookmarked: this._bookmarked, action: 'bookmark' }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._likeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setLiked(!this._liked, true, true);
    });

    this._saveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setBookmarked(!this._bookmarked, true, true);
    });

    this._shareBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._shareBtn.dataset.copied = 'true';
      this._playGlassClick('share');
      this._spawnEmbers(this._originOf(this._shareBtn), 6, true);
      this.dispatchEvent(new CustomEvent('pg-reaction-change', {
        bubbles: true,
        composed: true,
        detail: { liked: this._liked, count: this._count, bookmarked: this._bookmarked, action: 'share' }
      }));
      if (this._shareTimer) clearTimeout(this._shareTimer);
      this._shareTimer = setTimeout(() => {
        this._shareBtn.dataset.copied = 'false';
      }, SHARE_HOLD_MS);
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playGlassClick('like');
    });
  }

  _syncCanvasSize(canvas, ctx) {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const tw = Math.round(STAGE_W * dpr);
    const th = Math.round(STAGE_H * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawFrames(dt, now) {
    this._syncCanvasSize(this._bgCanvas, this._bgCtx);
    this._syncCanvasSize(this._fxCanvas, this._fxCtx);

    const pal = HUES[this._hue] || HUES.sunset;
    const rate = dt > 0 ? Math.min(1, dt * 8.5) : 1;
    this._curPri = lerpRGB(this._curPri, pal.primary, rate);
    this._curSec = lerpRGB(this._curSec, pal.sec, rate);
    this._curHi = lerpRGB(this._curHi, pal.hi, rate);
    this._curDeep = lerpRGB(this._curDeep, pal.deep, rate);
    this._glowPulse = Math.max(0, this._glowPulse - dt * 2.8);

    this._obsidian.style.setProperty('--hue-rgb', this._curPri.join(', '));
    this._obsidian.style.setProperty('--sec-rgb', this._curSec.join(', '));
    this._obsidian.style.setProperty('--hi-rgb', this._curHi.join(', '));

    const bg = this._bgCtx;
    const fx = this._fxCtx;
    bg.clearRect(0, 0, STAGE_W, STAGE_H);
    fx.clearRect(0, 0, STAGE_W, STAGE_H);

    // Warm stage glow beneath capsule
    const activeBoost = (this._liked ? 0.34 : 0.16) + this._glowPulse * 0.24;
    const breath = this._isReducedMotion() ? 0 : Math.sin(this._phase * 1.6) * 0.03;
    const g = bg.createRadialGradient(STAGE_W * 0.44, STAGE_H * 0.54, 8, STAGE_W * 0.48, STAGE_H * 0.54, 132);
    g.addColorStop(0, rgba(this._curPri, activeBoost + breath));
    g.addColorStop(0.55, rgba(this._curDeep, (activeBoost + breath) * 0.45));
    g.addColorStop(1, rgba(this._curDeep, 0));
    bg.fillStyle = g;
    bg.fillRect(0, 0, STAGE_W, STAGE_H);

    if (this._bookmarked) {
      const sg = bg.createRadialGradient(STAGE_W * 0.58, STAGE_H * 0.54, 4, STAGE_W * 0.58, STAGE_H * 0.54, 72);
      sg.addColorStop(0, 'rgba(253, 230, 138, 0.22)');
      sg.addColorStop(1, 'rgba(253, 230, 138, 0)');
      bg.fillStyle = sg;
      bg.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    // 14-ember gravity-decelerated warm spark burst
    if (this._embers.length > 0) {
      fx.save();
      fx.globalCompositeOperation = 'lighter';
      for (let i = this._embers.length - 1; i >= 0; i--) {
        const p = this._embers[i];
        const age = (now - p.born) / p.life;
        if (age >= 1) {
          this._embers.splice(i, 1);
          continue;
        }
        p.vy += 170 * dt;
        p.vx *= Math.pow(0.16, dt);
        p.vy *= Math.pow(0.28, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = (1 - age) * (1 - age * 0.5);
        const col = p.goldOnly ? [253, 230, 138] : this._curPri;
        fx.fillStyle = rgba(col, alpha * 0.92);
        fx.beginPath();
        fx.arc(p.x, p.y, p.size * (1 - age * 0.45), 0, Math.PI * 2);
        fx.fill();

        fx.fillStyle = rgba([255, 250, 235], alpha * 0.75);
        fx.beginPath();
        fx.arc(p.x, p.y, p.size * 0.45 * (1 - age * 0.4), 0, Math.PI * 2);
        fx.fill();
      }
      fx.restore();
    }
  }

  _startLoop() {
    if (this._raf) return;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!this._isReducedMotion()) {
        this._phase += dt;
      }
      this._drawFrames(dt, now);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  _syncFromAttrs() {
    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawLiked = this.getAttribute('liked');
    if (rawLiked !== null) {
      const next = rawLiked !== 'false';
      if (next !== this._liked) {
        this._setLiked(next, true, false);
      }
    }

    const rawBookmarked = this.getAttribute('bookmarked');
    if (rawBookmarked !== null) {
      const next = rawBookmarked === 'true';
      if (next !== this._bookmarked) {
        this._setBookmarked(next, true, false);
      }
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = HUES[this._hue] || HUES.sunset;
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._syncSoundUI();
    this._setLiked(this._liked, false, false);
    this._setBookmarked(this._bookmarked, false, false);
    this._drawFrames(0, performance.now());
    this._startLoop();
  }

  disconnectedCallback() {
    this._clearTimers();
    this._stopLoop();
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    this._clearTimers();
    this._shareBtn.dataset.copied = 'false';

    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'sunset';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    const rawLiked = this.getAttribute('liked');
    const liked = rawLiked === null ? true : rawLiked !== 'false';
    const rawBookmarked = this.getAttribute('bookmarked');
    const bookmarked = rawBookmarked === 'true';

    const pal = HUES[this._hue];
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._embers = [];
    this._glowPulse = 0;

    this._syncSoundUI();
    this._setLiked(liked, false, false);
    this._setBookmarked(bookmarked, false, false);
    this._drawFrames(0, performance.now());
  }
}

if (!customElements.get('pg-luminous-warm-reaction-bar')) {
  customElements.define('pg-luminous-warm-reaction-bar', PgLuminousWarmReactionBar);
}
