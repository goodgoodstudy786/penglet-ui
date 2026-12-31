const STAGE_W = 292;
const STAGE_H = 172;
const BTN_W = 204;
const BTN_H = 56;
const BTN_CX = STAGE_W / 2;
const BTN_CY = STAGE_H / 2 - 4;
const ROLLBACK_MS = 240;
const AUTO_RESET_MS = 2000;
const SHOCK_MS = 460;

const HUES = {
  gold: { primary: [251, 191, 36], sec: [253, 230, 138], deep: [180, 83, 9] },
  amber: { primary: [255, 107, 43], sec: [253, 186, 116], deep: [168, 56, 14] },
  emerald: { primary: [16, 185, 129], sec: [110, 231, 183], deep: [6, 114, 78] },
  cyan: { primary: [56, 189, 248], sec: [125, 211, 252], deep: [14, 116, 180] }
};

const DURATION_MAP = {
  '600ms': 600,
  '900ms': 900,
  '1400ms': 1400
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

function easeOutBack(t) {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 312px;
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
      width: 292px;
      height: 172px;
      border-radius: 24px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lhc-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lhc-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.24), 0 26px 52px -14px rgba(6, 6, 12, 0.42));
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      --hue-rgb: 251, 191, 36;
      --sec-rgb: 253, 230, 138;
      --deep-rgb: 180, 83, 9;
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
        inset 0 -18px 28px -18px rgba(var(--hue-rgb), 0.34);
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
        rgba(255, 255, 255, 0.16) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    .sound-btn {
      appearance: none;
      position: absolute;
      top: 11px;
      right: 11px;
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
      border-color: rgba(var(--hue-rgb), 0.5);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.45);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='false'] .icon-on { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }

    .hold-btn {
      appearance: none;
      position: relative;
      z-index: 3;
      width: 204px;
      height: 56px;
      margin-top: -8px;
      padding: 0 20px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: linear-gradient(
        180deg,
        rgba(28, 29, 38, 0.86) 0%,
        rgba(14, 15, 21, 0.94) 100%
      );
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: #F7F7FA;
      font: inherit;
      font-size: 0.875rem;
      font-weight: 560;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      overflow: hidden;
      touch-action: none;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.2),
        inset 0 -1px 0 rgba(0, 0, 0, 0.55),
        0 10px 26px -6px rgba(0, 0, 0, 0.72),
        0 0 0 1px rgba(var(--hue-rgb), 0.08);
      transition:
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 220ms ease,
        box-shadow 220ms ease,
        background 240ms ease,
        color 220ms ease;
    }

    .hold-btn:hover {
      border-color: rgba(var(--sec-rgb), 0.36);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.26),
        inset 0 -1px 0 rgba(0, 0, 0, 0.55),
        0 12px 28px -6px rgba(0, 0, 0, 0.76),
        0 0 22px -6px rgba(var(--hue-rgb), 0.36);
    }

    .hold-btn[data-charging='true'] {
      transform: scale(0.96);
      border-color: rgba(var(--sec-rgb), 0.58);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 6px 18px -4px rgba(0, 0, 0, 0.78),
        0 0 28px -4px rgba(var(--hue-rgb), 0.52);
    }

    .hold-btn[data-state='confirmed'] {
      transform: scale(1);
      border-color: rgba(var(--sec-rgb), 0.82);
      background: linear-gradient(
        180deg,
        rgba(var(--sec-rgb), 0.96) 0%,
        rgba(var(--hue-rgb), 0.92) 100%
      );
      color: #13110C;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.65),
        inset 0 -1px 0 rgba(var(--deep-rgb), 0.35),
        0 8px 26px -4px rgba(var(--hue-rgb), 0.55),
        0 0 34px -4px rgba(var(--hue-rgb), 0.48);
    }

    .hold-btn:focus-visible,
    .sound-btn:focus-visible,
    .reset-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 3px;
    }

    .energy-fill {
      position: absolute;
      inset: 0;
      z-index: 0;
      width: 100%;
      height: 100%;
      transform-origin: left center;
      transform: scaleX(0);
      background: linear-gradient(
        90deg,
        rgba(var(--deep-rgb), 0.45) 0%,
        rgba(var(--hue-rgb), 0.52) 68%,
        rgba(var(--sec-rgb), 0.82) 100%
      );
      pointer-events: none;
      opacity: 0;
      transition: opacity 120ms ease;
    }

    .energy-fill::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      width: 16px;
      background: linear-gradient(
        90deg,
        rgba(var(--sec-rgb), 0) 0%,
        rgba(255, 255, 255, 0.85) 100%
      );
      filter: blur(2px);
    }

    .hold-btn[data-state='confirmed'] .energy-fill {
      opacity: 0 !important;
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      z-index: 1;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.14) 0%,
        rgba(255, 255, 255, 0.02) 48%,
        rgba(255, 255, 255, 0) 100%
      );
      pointer-events: none;
    }

    .icon-wrap {
      position: relative;
      z-index: 2;
      width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .ring-svg {
      position: absolute;
      inset: 0;
      width: 24px;
      height: 24px;
      transform: rotate(-90deg);
      transition: opacity 180ms ease, transform 200ms ease;
    }

    .ring-track {
      fill: none;
      stroke: rgba(255, 255, 255, 0.16);
      stroke-width: 1.6;
    }

    .ring-prog {
      fill: none;
      stroke: rgb(var(--sec-rgb));
      stroke-width: 1.85;
      stroke-linecap: round;
      stroke-dasharray: 62.83;
      stroke-dashoffset: 62.83;
      filter: drop-shadow(0 0 4px rgba(var(--hue-rgb), 0.7));
    }

    .hold-btn[data-state='confirmed'] .ring-svg {
      opacity: 0;
      transform: rotate(-90deg) scale(0.7);
    }

    .glyph {
      position: absolute;
      width: 12px;
      height: 12px;
      transition: opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.45, 0.64, 1);
    }

    .glyph-hold {
      opacity: 0.92;
      transform: scale(1);
      color: rgb(var(--sec-rgb));
    }

    .hold-btn[data-state='confirmed'] .glyph-hold {
      opacity: 0;
      transform: scale(0.45) rotate(-25deg);
    }

    .glyph-check {
      width: 16px;
      height: 16px;
      opacity: 0;
      transform: scale(0.5);
      color: #13110C;
    }

    .hold-btn[data-state='confirmed'] .glyph-check {
      opacity: 1;
      transform: scale(1);
    }

    .check-path {
      stroke-dasharray: 22;
      stroke-dashoffset: 22;
      transition: stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1) 40ms;
    }

    .hold-btn[data-state='confirmed'] .check-path {
      stroke-dashoffset: 0;
    }

    .btn-label {
      position: relative;
      z-index: 2;
      white-space: nowrap;
      text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
      transition: color 200ms ease, text-shadow 200ms ease;
    }

    .hold-btn[data-state='confirmed'] .btn-label {
      text-shadow: none;
      font-weight: 620;
    }

    .footer-slot {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 13px;
      z-index: 5;
      height: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    .hint-text {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.38);
      transition: opacity 180ms ease, color 180ms ease;
    }

    .hint-text[data-warn='true'] {
      color: rgba(var(--sec-rgb), 0.92);
    }

    .reset-btn {
      appearance: none;
      position: absolute;
      pointer-events: auto;
      height: 22px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(20, 21, 28, 0.76);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: rgba(255, 255, 255, 0.72);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
      opacity: 0;
      transform: translateY(6px) scale(0.92);
      transition:
        opacity 200ms ease,
        transform 220ms cubic-bezier(0.34, 1.4, 0.64, 1),
        color 150ms ease,
        border-color 150ms ease,
        background 150ms ease;
    }

    .reset-btn:hover {
      color: #FFFFFF;
      border-color: rgba(var(--sec-rgb), 0.48);
      background: rgba(32, 33, 44, 0.88);
    }

    .reset-btn:active {
      transform: scale(0.94);
    }

    .obsidian[data-state='confirmed'] .hint-text {
      opacity: 0;
    }

    .obsidian[data-state='confirmed'] .reset-btn {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    .obsidian[data-state='idle'] .reset-btn {
      pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .hold-btn,
      .sound-btn,
      .reset-btn,
      .glyph,
      .check-path,
      .ring-svg {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian' data-state='idle'>
      <canvas class='bg-canvas' aria-hidden='true'></canvas>

      <button
        class='sound-btn'
        type='button'
        data-sound='false'
        aria-label='Toggle hold charge audio'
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

      <button class='hold-btn' type='button' data-state='idle' data-charging='false' aria-live='polite'>
        <span class='energy-fill' aria-hidden='true'></span>
        <span class='glass-sheen' aria-hidden='true'></span>
        <span class='icon-wrap' aria-hidden='true'>
          <svg class='ring-svg' viewBox='0 0 24 24'>
            <circle class='ring-track' cx='12' cy='12' r='10'/>
            <circle class='ring-prog' cx='12' cy='12' r='10'/>
          </svg>
          <svg class='glyph glyph-hold' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round'>
            <path d='M8.8 1.8 3.6 8.8h4.2l-.6 5.4 5.2-7h-4.2l.6-5.4Z'/>
          </svg>
          <svg class='glyph glyph-check' viewBox='0 0 18 18' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'>
            <path class='check-path' d='M4 9.5 7.4 12.8 14.2 5.6'/>
          </svg>
        </span>
        <span class='btn-label'>Hold to Confirm</span>
      </button>

      <div class='footer-slot'>
        <span class='hint-text' data-warn='false'>Press &amp; hold · 0.9s</span>
        <button class='reset-btn' type='button'>Reset</button>
      </div>

      <canvas class='fx-canvas' aria-hidden='true'></canvas>
      <div class='obsidian-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousHoldConfirmButton extends HTMLElement {
  static observedAttributes = ['duration', 'hue', 'state', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._bgCanvas = this.shadowRoot.querySelector('.bg-canvas');
    this._bgCtx = this._bgCanvas.getContext('2d');
    this._fxCanvas = this.shadowRoot.querySelector('.fx-canvas');
    this._fxCtx = this._fxCanvas.getContext('2d');
    this._holdBtn = this.shadowRoot.querySelector('.hold-btn');
    this._energyFill = this.shadowRoot.querySelector('.energy-fill');
    this._ringProg = this.shadowRoot.querySelector('.ring-prog');
    this._btnLabel = this.shadowRoot.querySelector('.btn-label');
    this._hintText = this.shadowRoot.querySelector('.hint-text');
    this._resetBtn = this.shadowRoot.querySelector('.reset-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._durationKey = '900ms';
    this._durationMs = 900;
    this._hue = 'gold';
    this._state = 'idle';
    this._sound = false;

    this._curPri = [...HUES.gold.primary];
    this._curSec = [...HUES.gold.sec];
    this._curDeep = [...HUES.gold.deep];

    this._holding = false;
    this._progress = 0;
    this._chargeStart = 0;
    this._rollingBack = false;
    this._rollbackStart = 0;
    this._rollbackFrom = 0;
    this._pointerId = null;

    this._particles = [];
    this._sparks = [];
    this._shockwave = 0;
    this._shockTime = 0;
    this._phase = 0;

    this._warnTimer = null;
    this._autoResetTimer = null;
    this._raf = null;
    this._audioCtx = null;
    this._humOsc = null;
    this._humOsc2 = null;
    this._humGain = null;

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

  _startChargeHum() {
    this._stopChargeHum();
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = this._durationMs / 1000;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(1600, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.06);
      gain.gain.linearRampToValueAtTime(0.036, now + dur);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(185, now);
      osc1.frequency.exponentialRampToValueAtTime(420, now + dur);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(278, now);
      osc2.frequency.exponentialRampToValueAtTime(630, now + dur);

      const subGain = ctx.createGain();
      subGain.gain.value = 0.25;

      osc1.connect(filter);
      osc2.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);

      this._humOsc = osc1;
      this._humOsc2 = osc2;
      this._humGain = gain;
    } catch (_) {}
  }

  _stopChargeHum() {
    if (!this._humGain || !this._audioCtx) {
      this._humOsc = null;
      this._humOsc2 = null;
      this._humGain = null;
      return;
    }
    try {
      const now = this._audioCtx.currentTime;
      this._humGain.gain.cancelScheduledValues(now);
      this._humGain.gain.setValueAtTime(Math.max(0.0001, this._humGain.gain.value), now);
      this._humGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      if (this._humOsc) this._humOsc.stop(now + 0.055);
      if (this._humOsc2) this._humOsc2.stop(now + 0.055);
    } catch (_) {}
    this._humOsc = null;
    this._humOsc2 = null;
    this._humGain = null;
  }

  _playRollbackTick() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.09);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.018, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch (_) {}
  }

  _playConfirmChime() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659.25, 987.77, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        const t0 = now + idx * 0.022;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.032 : 0.014, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    } catch (_) {}
  }

  _clearTimers() {
    if (this._warnTimer) {
      clearTimeout(this._warnTimer);
      this._warnTimer = null;
    }
    if (this._autoResetTimer) {
      clearTimeout(this._autoResetTimer);
      this._autoResetTimer = null;
    }
  }

  _defaultHintLabel() {
    const sec = (this._durationMs / 1000).toFixed(1);
    return `Press & hold · ${sec}s`;
  }

  _updateProgressVisuals(p) {
    const clamped = Math.max(0, Math.min(1, p));
    this._energyFill.style.transform = `scaleX(${clamped.toFixed(4)})`;
    this._energyFill.style.opacity = clamped > 0.004 ? '1' : '0';
    const circum = 62.83;
    this._ringProg.style.strokeDashoffset = String((circum * (1 - clamped)).toFixed(2));
  }

  _spawnConvergingParticles(count) {
    if (this._isReducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const rx = 120 + Math.random() * 44;
      const ry = 54 + Math.random() * 34;
      const x = BTN_CX + Math.cos(angle) * rx;
      const y = BTN_CY + Math.sin(angle) * ry;
      this._particles.push({
        x,
        y,
        px: x,
        py: y,
        angle,
        dist: 1,
        speed: 0.75 + Math.random() * 0.75,
        size: 1.4 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.65,
        startX: x,
        startY: y
      });
    }
  }

  _spawnConfirmSparks() {
    if (this._isReducedMotion()) return;
    const count = 18;
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const sx = BTN_CX + Math.cos(a) * (BTN_W * 0.46);
      const sy = BTN_CY + Math.sin(a) * (BTN_H * 0.46);
      const spd = 48 + Math.random() * 54;
      this._sparks.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        born: now,
        life: 360 + Math.random() * 140,
        size: 1.6 + (i % 3) * 0.85
      });
    }
  }

  _startHold(pointerId) {
    if (this._state === 'confirmed') return;
    this._clearTimers();
    this._holding = true;
    this._rollingBack = false;
    this._pointerId = pointerId;
    this._chargeStart = performance.now() - this._progress * this._durationMs;
    this._holdBtn.dataset.charging = 'true';
    this._btnLabel.textContent = 'Hold to Confirm';
    this._hintText.dataset.warn = 'false';
    this._hintText.textContent = 'Charging energy…';
    this._particles = [];
    this._spawnConvergingParticles(22);
    this._startChargeHum();
  }

  _cancelHoldEarly() {
    if (!this._holding) return;
    this._holding = false;
    this._pointerId = null;
    this._holdBtn.dataset.charging = 'false';
    this._stopChargeHum();

    if (this._progress > 0.04) {
      this._rollingBack = true;
      this._rollbackStart = performance.now();
      this._rollbackFrom = this._progress;
      this._btnLabel.textContent = 'Hold longer';
      this._hintText.dataset.warn = 'true';
      this._hintText.textContent = 'Hold longer to lock';
      this._playRollbackTick();
      this._clearTimers();
      this._warnTimer = setTimeout(() => {
        if (!this._holding && this._state === 'idle') {
          this._btnLabel.textContent = 'Hold to Confirm';
          this._hintText.dataset.warn = 'false';
          this._hintText.textContent = this._defaultHintLabel();
        }
      }, 850);
    } else {
      this._progress = 0;
      this._updateProgressVisuals(0);
      this._hintText.textContent = this._defaultHintLabel();
    }
  }

  _enterConfirmed(triggerFX, autoReset, emit) {
    this._holding = false;
    this._rollingBack = false;
    this._pointerId = null;
    this._stopChargeHum();
    this._clearTimers();

    this._state = 'confirmed';
    this._progress = 1;
    this._obsidian.dataset.state = 'confirmed';
    this._holdBtn.dataset.state = 'confirmed';
    this._holdBtn.dataset.charging = 'false';
    this._btnLabel.textContent = 'Confirmed';
    this._updateProgressVisuals(1);
    this._particles = [];

    if (triggerFX) {
      this._shockwave = 1;
      this._shockTime = performance.now();
      this._spawnConfirmSparks();
      this._playConfirmChime();
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-hold-confirm', {
        bubbles: true,
        composed: true,
        detail: { state: 'confirmed', duration: this._durationKey, hue: this._hue }
      }));
    }

    if (autoReset) {
      this._autoResetTimer = setTimeout(() => {
        if (this._state === 'confirmed') {
          this._enterIdle(true);
        }
      }, AUTO_RESET_MS);
    }
  }

  _enterIdle(emit) {
    this._holding = false;
    this._rollingBack = false;
    this._pointerId = null;
    this._stopChargeHum();
    this._clearTimers();

    const changed = this._state !== 'idle';
    this._state = 'idle';
    this._progress = 0;
    this._obsidian.dataset.state = 'idle';
    this._holdBtn.dataset.state = 'idle';
    this._holdBtn.dataset.charging = 'false';
    this._btnLabel.textContent = 'Hold to Confirm';
    this._hintText.dataset.warn = 'false';
    this._hintText.textContent = this._defaultHintLabel();
    this._updateProgressVisuals(0);

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-hold-confirm', {
        bubbles: true,
        composed: true,
        detail: { state: 'idle', duration: this._durationKey, hue: this._hue }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._holdBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (this._state === 'confirmed') return;
      e.preventDefault();
      try {
        this._holdBtn.setPointerCapture(e.pointerId);
      } catch (_) {}
      this._startHold(e.pointerId);
    });

    const endHold = (e) => {
      if (this._pointerId !== null && e.pointerId !== this._pointerId) return;
      if (this._holding) this._cancelHoldEarly();
    };

    this._holdBtn.addEventListener('pointerup', endHold);
    this._holdBtn.addEventListener('pointercancel', endHold);

    this._holdBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && this._state !== 'confirmed') {
        e.preventDefault();
        this._startHold(-1);
      }
    });

    this._holdBtn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this._cancelHoldEarly();
      }
    });

    this._holdBtn.addEventListener('blur', () => {
      if (this._holding) this._cancelHoldEarly();
    });

    this._resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._enterIdle(true);
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playConfirmChime();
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

    const pal = HUES[this._hue] || HUES.gold;
    const rate = dt > 0 ? Math.min(1, dt * 8) : 1;
    this._curPri = lerpRGB(this._curPri, pal.primary, rate);
    this._curSec = lerpRGB(this._curSec, pal.sec, rate);
    this._curDeep = lerpRGB(this._curDeep, pal.deep, rate);

    this._obsidian.style.setProperty('--hue-rgb', this._curPri.join(', '));
    this._obsidian.style.setProperty('--sec-rgb', this._curSec.join(', '));
    this._obsidian.style.setProperty('--deep-rgb', this._curDeep.join(', '));

    // Update hold or elastic rollback
    if (this._holding && this._state === 'idle') {
      const elapsed = now - this._chargeStart;
      this._progress = Math.min(1, elapsed / this._durationMs);
      this._updateProgressVisuals(this._progress);
      if (this._progress >= 1) {
        this._enterConfirmed(true, true, true);
      }
    } else if (this._rollingBack) {
      const t = Math.min(1, (now - this._rollbackStart) / ROLLBACK_MS);
      const eased = easeOutBack(t);
      this._progress = Math.max(0, this._rollbackFrom * (1 - Math.min(1, eased)));
      this._updateProgressVisuals(this._progress);
      if (t >= 1) {
        this._rollingBack = false;
        this._progress = 0;
        this._updateProgressVisuals(0);
      }
    }

    const bg = this._bgCtx;
    const fx = this._fxCtx;
    bg.clearRect(0, 0, STAGE_W, STAGE_H);
    fx.clearRect(0, 0, STAGE_W, STAGE_H);

    // 1. Background volumetric optical glow
    const energyBoost = this._state === 'confirmed' ? 0.56 : 0.22 + this._progress * 0.42;
    const breath = 0.04 * Math.sin(this._phase * 1.8);
    const glowR = 112 + this._progress * 34;
    const grad = bg.createRadialGradient(BTN_CX, BTN_CY, 10, BTN_CX, BTN_CY, glowR);
    grad.addColorStop(0, rgba(this._curPri, energyBoost + breath));
    grad.addColorStop(0.55, rgba(this._curDeep, energyBoost * 0.42));
    grad.addColorStop(1, rgba(this._curDeep, 0));
    bg.fillStyle = grad;
    bg.fillRect(0, 0, STAGE_W, STAGE_H);

    // Subtle specular base sheen under the pill
    const floorGrad = bg.createRadialGradient(BTN_CX, BTN_CY + 34, 4, BTN_CX, BTN_CY + 34, 96);
    floorGrad.addColorStop(0, rgba(this._curSec, 0.14 + this._progress * 0.24));
    floorGrad.addColorStop(1, rgba(this._curPri, 0));
    bg.fillStyle = floorGrad;
    bg.fillRect(0, 0, STAGE_W, STAGE_H);

    // 2. Converging energy particles during hold
    if (this._particles.length > 0) {
      bg.save();
      bg.globalCompositeOperation = 'lighter';
      for (let i = this._particles.length - 1; i >= 0; i--) {
        const pt = this._particles[i];
        pt.px = pt.x;
        pt.py = pt.y;
        if (this._holding) {
          const pull = (1.6 + this._progress * 3.8) * pt.speed * dt;
          pt.dist -= pull;
          if (pt.dist <= 0.08) {
            const a = Math.random() * Math.PI * 2;
            pt.startX = BTN_CX + Math.cos(a) * (116 + Math.random() * 42);
            pt.startY = BTN_CY + Math.sin(a) * (54 + Math.random() * 32);
            pt.x = pt.startX;
            pt.y = pt.startY;
            pt.px = pt.x;
            pt.py = pt.y;
            pt.dist = 1;
          } else {
            const easeDist = Math.pow(pt.dist, 1.35);
            pt.x = lerp(BTN_CX, pt.startX, easeDist);
            pt.y = lerp(BTN_CY, pt.startY, easeDist);
          }
          const alpha = Math.sin(Math.min(1, pt.dist) * Math.PI) * pt.alpha * (0.65 + this._progress * 0.55);
          bg.strokeStyle = rgba(this._curSec, alpha * 0.72);
          bg.lineWidth = Math.max(0.9, pt.size * 0.6);
          bg.beginPath();
          bg.moveTo(pt.px, pt.py);
          bg.lineTo(pt.x, pt.y);
          bg.stroke();

          bg.fillStyle = rgba([255, 252, 240], alpha);
          bg.beginPath();
          bg.arc(pt.x, pt.y, pt.size * (0.6 + (1 - pt.dist) * 0.55), 0, Math.PI * 2);
          bg.fill();
        } else {
          // Gently disperse on early release
          pt.alpha -= dt * 3.6;
          pt.x += (pt.x - BTN_CX) * dt * 1.4;
          pt.y += (pt.y - BTN_CY) * dt * 1.4;
          if (pt.alpha <= 0.02) {
            this._particles.splice(i, 1);
            continue;
          }
          bg.fillStyle = rgba(this._curSec, pt.alpha * 0.7);
          bg.beginPath();
          bg.arc(pt.x, pt.y, pt.size * 0.75, 0, Math.PI * 2);
          bg.fill();
        }
      }
      bg.restore();
    }

    // 3. Confirmation expanding shockwave ring + outer sparks
    if (this._shockwave > 0) {
      const elapsed = now - this._shockTime;
      const t = Math.min(1, elapsed / SHOCK_MS);
      const ease = 1 - Math.pow(1 - t, 3);
      const fade = 1 - t;

      fx.save();
      fx.globalCompositeOperation = 'lighter';

      // Primary champagne optical ring
      const rx = BTN_W * 0.5 + ease * 72;
      const ry = BTN_H * 0.5 + ease * 58;
      fx.strokeStyle = rgba(this._curSec, fade * 0.88);
      fx.lineWidth = Math.max(0.8, 3.2 * fade);
      fx.beginPath();
      fx.ellipse(BTN_CX, BTN_CY, rx, ry, 0, 0, Math.PI * 2);
      fx.stroke();

      // Secondary warm gold refraction echo
      const rx2 = BTN_W * 0.46 + ease * 46;
      const ry2 = BTN_H * 0.46 + ease * 38;
      fx.strokeStyle = rgba(this._curPri, fade * 0.55);
      fx.lineWidth = Math.max(0.6, 1.8 * fade);
      fx.beginPath();
      fx.ellipse(BTN_CX, BTN_CY, rx2, ry2, 0, 0, Math.PI * 2);
      fx.stroke();

      fx.restore();

      if (t >= 1) this._shockwave = 0;
    }

    if (this._sparks.length > 0) {
      fx.save();
      fx.globalCompositeOperation = 'lighter';
      for (let i = this._sparks.length - 1; i >= 0; i--) {
        const sp = this._sparks[i];
        const age = (now - sp.born) / sp.life;
        if (age >= 1) {
          this._sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= Math.pow(0.08, dt);
        sp.vy *= Math.pow(0.08, dt);
        const a = (1 - age) * (1 - age);
        fx.fillStyle = rgba(this._curSec, a * 0.92);
        fx.beginPath();
        fx.arc(sp.x, sp.y, sp.size * (1 - age * 0.45), 0, Math.PI * 2);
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
    const rawDur = this.getAttribute('duration');
    if (rawDur && DURATION_MAP[rawDur]) {
      this._durationKey = rawDur;
      this._durationMs = DURATION_MAP[rawDur];
      if (this._state === 'idle' && !this._holding) {
        this._hintText.textContent = this._defaultHintLabel();
      }
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawState = this.getAttribute('state');
    if (rawState === 'confirmed' && this._state !== 'confirmed') {
      this._enterConfirmed(true, false, false);
    } else if (rawState === 'idle' && this._state !== 'idle') {
      this._enterIdle(false);
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = HUES[this._hue] || HUES.gold;
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curDeep = [...pal.deep];
    this._syncSoundUI();
    this._drawFrames(0, performance.now());
    this._startLoop();
  }

  disconnectedCallback() {
    this._clearTimers();
    this._stopChargeHum();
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
    this._stopChargeHum();

    const rawDur = this.getAttribute('duration');
    this._durationKey = rawDur && DURATION_MAP[rawDur] ? rawDur : '900ms';
    this._durationMs = DURATION_MAP[this._durationKey];

    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'gold';

    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    const pal = HUES[this._hue];
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curDeep = [...pal.deep];
    this._particles = [];
    this._sparks = [];
    this._shockwave = 0;

    const rawState = this.getAttribute('state');
    if (rawState === 'confirmed') {
      this._enterConfirmed(false, false, false);
    } else {
      this._enterIdle(false);
    }
    this._drawFrames(0, performance.now());
  }
}

if (!customElements.get('pg-luminous-hold-confirm-button')) {
  customElements.define('pg-luminous-hold-confirm-button', PgLuminousHoldConfirmButton);
}
