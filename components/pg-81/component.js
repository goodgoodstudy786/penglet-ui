const CARD_W = 264;
const CARD_H = 252;
const CX = CARD_W / 2;
const CY = CARD_H / 2;
const INNER_R = 62;
const TRACK_R = 83;
const TICK_IN = 76;
const TICK_OUT_MINOR = 86;
const TICK_OUT_MAJOR = 90;
const MIN_MINUTES = 5;
const MAX_MINUTES = 60;
const HUE_MORPH_MS = 320;

const HUES = {
  cyan: {
    rgb: [56, 189, 248],
    hi: [168, 236, 255],
    deep: [14, 116, 204],
    hex: '#38BDF8',
    label: 'Glacier Cyan'
  },
  amber: {
    rgb: [251, 146, 60],
    hi: [255, 220, 162],
    deep: [217, 94, 24],
    hex: '#FB923C',
    label: 'Solar Amber'
  },
  rose: {
    rgb: [244, 63, 142],
    hi: [255, 182, 218],
    deep: [184, 28, 102],
    hex: '#F43F8E',
    label: 'Silk Rose'
  },
  violet: {
    rgb: [168, 85, 247],
    hi: [224, 190, 255],
    deep: [108, 42, 206],
    hex: '#A855F7',
    label: 'Aurora Violet'
  }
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

function formatClock(totalSeconds) {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 284px;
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

    .dial-card {
      position: relative;
      width: 264px;
      height: 252px;
      border-radius: 26px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lof-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lof-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.28), 0 26px 52px -14px rgba(6, 6, 12, 0.46));
      cursor: grab;
      touch-action: none;
      --hue-rgb: 56, 189, 248;
    }

    .dial-card.is-dragging {
      cursor: grabbing;
    }

    .dial-card:focus-visible,
    .ctrl-btn:focus-visible,
    .hue-dot:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .dial-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    .glass-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 4;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.2),
        inset 0 0 26px -10px rgba(var(--hue-rgb), 0.24),
        inset 0 -18px 28px -16px rgba(var(--hue-rgb), 0.34);
    }

    .glass-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.32) 0%,
        rgba(255, 255, 255, 0.06) 38%,
        rgba(255, 255, 255, 0.03) 64%,
        rgba(255, 255, 255, 0.2) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    /* Four-corner micro luminous color dots */
    .hue-dot {
      appearance: none;
      position: absolute;
      z-index: 5;
      width: 24px;
      height: 24px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .hue-dot:hover {
      transform: scale(1.16);
    }

    .hue-dot:active {
      transform: scale(0.88);
    }

    .hue-dot[data-hue='cyan'] { top: 12px; left: 12px; --dot-hex: #38BDF8; --dot-rgb: 56, 189, 248; }
    .hue-dot[data-hue='amber'] { top: 12px; right: 12px; --dot-hex: #FB923C; --dot-rgb: 251, 146, 60; }
    .hue-dot[data-hue='rose'] { bottom: 12px; left: 12px; --dot-hex: #F43F8E; --dot-rgb: 244, 63, 142; }
    .hue-dot[data-hue='violet'] { bottom: 12px; right: 12px; --dot-hex: #A855F7; --dot-rgb: 168, 85, 247; }

    .hue-orb {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--dot-hex);
      opacity: 0.56;
      box-shadow: 0 0 8px rgba(var(--dot-rgb), 0.45);
      transition:
        opacity 200ms ease,
        transform 200ms cubic-bezier(0.34, 1.5, 0.64, 1),
        box-shadow 200ms ease;
    }

    .hue-dot:hover .hue-orb {
      opacity: 0.9;
    }

    .hue-dot[aria-pressed='true'] .hue-orb {
      opacity: 1;
      transform: scale(1.18);
      box-shadow:
        0 0 0 2px rgba(255, 255, 255, 0.78),
        0 0 12px rgba(var(--dot-rgb), 0.95);
    }

    /* Inner Watch Crystal Overlay */
    .inner-hud {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 112px;
      height: 112px;
      transform: translate(-50%, -50%);
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    .mode-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.48);
      margin-bottom: 3px;
    }

    .time-readout {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 1.625rem;
      font-weight: 520;
      line-height: 1.05;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      color: rgba(255, 255, 255, 0.96);
      text-shadow:
        0 2px 12px rgba(0, 0, 0, 0.65),
        0 0 18px rgba(var(--hue-rgb), 0.34);
    }

    .controls-row {
      margin-top: 9px;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      pointer-events: auto;
    }

    .ctrl-btn {
      appearance: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(20, 22, 32, 0.68);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: rgba(255, 255, 255, 0.62);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
      transition:
        color 160ms ease,
        background 160ms ease,
        border-color 160ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .ctrl-btn:hover {
      color: #FFFFFF;
      border-color: rgba(255, 255, 255, 0.28);
      background: rgba(34, 36, 50, 0.82);
    }

    .ctrl-btn:active {
      transform: scale(0.88);
    }

    .play-btn {
      width: 28px;
      height: 28px;
      color: #FFFFFF;
      border-color: rgba(var(--hue-rgb), 0.42);
      background: rgba(var(--hue-rgb), 0.16);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        0 0 12px -2px rgba(var(--hue-rgb), 0.46);
    }

    .play-btn:hover {
      background: rgba(var(--hue-rgb), 0.28);
      border-color: rgba(var(--hue-rgb), 0.72);
    }

    .sound-btn[data-sound='true'] {
      color: rgba(255, 255, 255, 0.94);
      border-color: rgba(var(--hue-rgb), 0.45);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.42);
    }

    .btn-svg {
      width: 11px;
      height: 11px;
      display: block;
    }

    .play-btn .btn-svg {
      width: 12px;
      height: 12px;
    }

    .dial-card[data-running='true'] .icon-play { display: none; }
    .dial-card[data-running='false'] .icon-pause { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }
    .sound-btn[data-sound='false'] .icon-on { display: none; }

    @media (prefers-reduced-motion: reduce) {
      .hue-dot,
      .hue-orb,
      .ctrl-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div
      class='dial-card slider-track'
      role='slider'
      tabindex='0'
      aria-label='Luminous orbital focus dial'
      aria-valuemin='5'
      aria-valuemax='60'
      aria-valuenow='25'
      data-running='false'
    >
      <canvas class='dial-canvas' aria-hidden='true'></canvas>

      <button class='hue-dot' type='button' data-hue='cyan' aria-label='Glacier Cyan theme' aria-pressed='true'>
        <span class='hue-orb' aria-hidden='true'></span>
      </button>
      <button class='hue-dot' type='button' data-hue='amber' aria-label='Solar Amber theme' aria-pressed='false'>
        <span class='hue-orb' aria-hidden='true'></span>
      </button>
      <button class='hue-dot' type='button' data-hue='rose' aria-label='Silk Rose theme' aria-pressed='false'>
        <span class='hue-orb' aria-hidden='true'></span>
      </button>
      <button class='hue-dot' type='button' data-hue='violet' aria-label='Aurora Violet theme' aria-pressed='false'>
        <span class='hue-orb' aria-hidden='true'></span>
      </button>

      <div class='inner-hud'>
        <span class='mode-label'>FOCUS</span>
        <span class='time-readout' aria-live='off'>25:00</span>
        <div class='controls-row'>
          <button class='ctrl-btn reset-btn' type='button' aria-label='Reset timer'>
            <svg class='btn-svg' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M3.2 7.8a4.9 4.9 0 1 1 1.4 3.5'/>
              <polyline points='3.2 4.3 3.2 7.8 6.7 7.8'/>
            </svg>
          </button>

          <button class='ctrl-btn play-btn' type='button' aria-label='Start or pause focus countdown'>
            <svg class='btn-svg icon-play' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <path d='M5 3.3c0-.55.6-.88 1.07-.6l6.7 4.02c.46.28.46.94 0 1.22l-6.7 4.02c-.47.28-1.07-.05-1.07-.6V3.3Z'/>
            </svg>
            <svg class='btn-svg icon-pause' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <rect x='4.2' y='3.3' width='2.6' height='9.4' rx='1'/>
              <rect x='9.2' y='3.3' width='2.6' height='9.4' rx='1'/>
            </svg>
          </button>

          <button class='ctrl-btn sound-btn' type='button' data-sound='false' aria-label='Toggle watch crown sound' aria-pressed='false'>
            <svg class='btn-svg icon-muted' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
              <path d='M10.8 6.2 13.8 9.8M13.8 6.2l-3 3.6'/>
            </svg>
            <svg class='btn-svg icon-on' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
              <path d='M10.6 5.9a3.1 3.1 0 0 1 0 4.2M12.5 4.2a5.4 5.4 0 0 1 0 7.6'/>
            </svg>
          </button>
        </div>
      </div>

      <div class='glass-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousOrbitalFocusDial extends HTMLElement {
  static observedAttributes = ['minutes', 'running', 'hue', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.dial-card');
    this._canvas = this.shadowRoot.querySelector('.dial-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._modeLabel = this.shadowRoot.querySelector('.mode-label');
    this._readout = this.shadowRoot.querySelector('.time-readout');
    this._playBtn = this.shadowRoot.querySelector('.play-btn');
    this._resetBtn = this.shadowRoot.querySelector('.reset-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');
    this._hueDots = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._minutes = 25;
    this._remainingSeconds = 25 * 60;
    this._running = false;
    this._hue = 'cyan';
    this._sound = false;

    // 320ms smooth color morph state
    this._fromHue = HUES.cyan;
    this._toHue = HUES.cyan;
    this._hueMorphStart = 0;
    this._hueMorphT = 1;
    this._curRgb = [...HUES.cyan.rgb];
    this._curHi = [...HUES.cyan.hi];
    this._curDeep = [...HUES.cyan.deep];

    // Dial continuous visual minutes & spring physics
    this._visualMinutes = 25;
    this._velMinutes = 0;
    this._targetMinutes = 25;
    this._press = 0;
    this._targetPress = 0;
    this._completeFlash = 0;

    // 360-degree continuous unwrapped drag tracking
    this._dragging = false;
    this._pointerId = null;
    this._lastAngle = 0;
    this._unwrappedMinutes = 25;
    this._downX = 0;
    this._downY = 0;
    this._dragMoved = false;
    this._lastDetentMin = 25;

    this._phase = 0;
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

  _playCrownTick(minute) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const isMajor = minute % 5 === 0;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f0 = (isMajor ? 1680 : 1260) + (minute / 60) * 320;
      osc.type = isMajor ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.58, now + 0.015);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(isMajor ? 0.024 : 0.016, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    } catch (_) {}
  }

  _playButtonClick(high = true) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(high ? 880 : 620, now);
      osc.frequency.exponentialRampToValueAtTime(high ? 1120 : 480, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.062);
    } catch (_) {}
  }

  _playCompleteChime() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [660, 990].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t0 = now + i * 0.14;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.028, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    } catch (_) {}
  }

  _localCoords(e) {
    const rect = this._card.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: CX, y: CY };
    return {
      x: ((e.clientX - rect.left) / rect.width) * CARD_W,
      y: ((e.clientY - rect.top) / rect.height) * CARD_H
    };
  }

  _angleToMinutes(angle) {
    // 12 o'clock is -PI/2; clockwise 0..2PI maps to 0..60 min
    let rel = angle + Math.PI / 2;
    while (rel < 0) rel += Math.PI * 2;
    while (rel >= Math.PI * 2) rel -= Math.PI * 2;
    const mins = (rel / (Math.PI * 2)) * 60;
    return mins < 2.5 ? 60 : mins;
  }

  _applyMinuteRubber(rawMin) {
    if (rawMin < MIN_MINUTES) {
      return MIN_MINUTES - Math.min(2.2, (MIN_MINUTES - rawMin) * 0.22);
    }
    if (rawMin > MAX_MINUTES) {
      return MAX_MINUTES + Math.min(1.8, (rawMin - MAX_MINUTES) * 0.22);
    }
    return rawMin;
  }

  _switchHue(nextHue, emit = false, withSound = false) {
    if (!HUES[nextHue]) return;
    const changed = nextHue !== this._hue;
    this._fromHue = { rgb: [...this._curRgb], hi: [...this._curHi], deep: [...this._curDeep] };
    this._toHue = HUES[nextHue];
    this._hue = nextHue;
    this._hueMorphStart = performance.now();
    this._hueMorphT = this._isReducedMotion() ? 1 : 0;

    if (this._isReducedMotion()) {
      this._curRgb = [...this._toHue.rgb];
      this._curHi = [...this._toHue.hi];
      this._curDeep = [...this._toHue.deep];
    }

    this._hueDots.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.hue === nextHue ? 'true' : 'false');
    });

    if (withSound && changed) this._playButtonClick(true);
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-focus-dial-hue', {
        bubbles: true,
        composed: true,
        detail: { hue: nextHue }
      }));
    }
    if (this._isReducedMotion()) this._drawFrame();
  }

  _setMinutes(mins, emit = false, withSound = false) {
    const clamped = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(mins)));
    const changed = clamped !== this._minutes;
    this._minutes = clamped;
    this._remainingSeconds = clamped * 60;
    this._targetMinutes = clamped;
    this._lastDetentMin = clamped;
    this._card.setAttribute('aria-valuenow', String(clamped));
    this._syncReadout();

    if (this._isReducedMotion()) {
      this._visualMinutes = clamped;
      this._velMinutes = 0;
      this._drawFrame();
    }

    if (withSound && changed) this._playCrownTick(clamped);
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-focus-dial-change', {
        bubbles: true,
        composed: true,
        detail: { minutes: clamped, running: this._running }
      }));
    }
  }

  _setRunning(nextRunning, emit = false, withSound = false) {
    const val = Boolean(nextRunning);
    if (val && this._remainingSeconds <= 0.5) {
      this._remainingSeconds = this._minutes * 60;
      this._targetMinutes = this._minutes;
    }
    const changed = val !== this._running;
    this._running = val;
    this._card.dataset.running = val ? 'true' : 'false';
    this._syncReadout();

    if (withSound && changed) this._playButtonClick(val);
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-focus-dial-state', {
        bubbles: true,
        composed: true,
        detail: { running: val, minutes: this._minutes, remainingSeconds: Math.ceil(this._remainingSeconds) }
      }));
    }
  }

  _syncReadout() {
    this._readout.textContent = formatClock(this._remainingSeconds);
    if (this._remainingSeconds <= 0.05) {
      this._modeLabel.textContent = 'DONE';
    } else if (this._running) {
      this._modeLabel.textContent = 'RUNNING';
    } else {
      this._modeLabel.textContent = 'FOCUS';
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    const stopDown = (e) => e.stopPropagation();

    this._hueDots.forEach((btn) => {
      btn.addEventListener('pointerdown', stopDown);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._switchHue(btn.dataset.hue, true, true);
      });
    });

    this._playBtn.addEventListener('pointerdown', stopDown);
    this._playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setRunning(!this._running, true, true);
    });

    this._resetBtn.addEventListener('pointerdown', stopDown);
    this._resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setRunning(false, false, false);
      this._remainingSeconds = this._minutes * 60;
      this._targetMinutes = this._minutes;
      this._syncReadout();
      this._playButtonClick(false);
    });

    this._soundBtn.addEventListener('pointerdown', stopDown);
    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playCrownTick(this._minutes);
      this.dispatchEvent(new CustomEvent('pg-focus-dial-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    // 360-degree continuous rotational drag along the outer dial ring
    this._card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const path = e.composedPath();
      if (path.some((n) => n instanceof HTMLButtonElement)) return;

      const pt = this._localCoords(e);
      const dist = Math.hypot(pt.x - CX, pt.y - CY);
      // Only engage dial rotation outside the inner control well
      if (dist < INNER_R - 8) return;

      e.preventDefault();
      this._dragging = true;
      this._pointerId = e.pointerId;
      this._downX = pt.x;
      this._downY = pt.y;
      this._dragMoved = false;
      this._targetPress = 1;
      this._lastAngle = Math.atan2(pt.y - CY, pt.x - CX);
      this._unwrappedMinutes = this._visualMinutes;
      this._lastDetentMin = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(this._visualMinutes)));

      this._card.classList.add('is-dragging');
      try {
        this._card.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._card.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      const pt = this._localCoords(e);
      if (!this._dragMoved && Math.hypot(pt.x - this._downX, pt.y - this._downY) > 4) {
        this._dragMoved = true;
        if (this._running) this._setRunning(false, true, false);
      }

      const angle = Math.atan2(pt.y - CY, pt.x - CX);
      // Shortest signed angular delta -> zero 12-o'clock wrap-around jump!
      const dTheta = Math.atan2(Math.sin(angle - this._lastAngle), Math.cos(angle - this._lastAngle));
      this._lastAngle = angle;

      if (this._dragMoved) {
        this._unwrappedMinutes += (dTheta / (Math.PI * 2)) * 60;
        // Soft clamp unwrapped accumulator so user doesn't have to unwind infinitely
        this._unwrappedMinutes = Math.max(MIN_MINUTES - 10, Math.min(MAX_MINUTES + 10, this._unwrappedMinutes));

        const visual = this._applyMinuteRubber(this._unwrappedMinutes);
        this._visualMinutes = visual;
        this._velMinutes = 0;

        const snapped = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(this._unwrappedMinutes)));
        if (snapped !== this._lastDetentMin) {
          this._lastDetentMin = snapped;
          this._minutes = snapped;
          this._remainingSeconds = snapped * 60;
          this._targetMinutes = snapped;
          this._card.setAttribute('aria-valuenow', String(snapped));
          this._syncReadout();
          this._playCrownTick(snapped);
        }
      }
    });

    const endRotate = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._targetPress = 0;
      this._card.classList.remove('is-dragging');
      try {
        this._card.releasePointerCapture(e.pointerId);
      } catch (_) {}
      this._pointerId = null;

      if (!this._dragMoved) {
        // Direct tap on ring -> smoothly spring to clicked minute
        const angle = Math.atan2(this._downY - CY, this._downX - CX);
        const targetMin = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(this._angleToMinutes(angle))));
        if (this._running) this._setRunning(false, false, false);
        this._setMinutes(targetMin, true, true);
      } else {
        const finalMin = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(this._unwrappedMinutes)));
        this._targetMinutes = finalMin;
        this._minutes = finalMin;
        this._remainingSeconds = finalMin * 60;
        this._card.setAttribute('aria-valuenow', String(finalMin));
        this._syncReadout();
        this.dispatchEvent(new CustomEvent('pg-focus-dial-change', {
          bubbles: true,
          composed: true,
          detail: { minutes: finalMin, running: this._running }
        }));
      }
    };

    this._card.addEventListener('pointerup', endRotate);
    this._card.addEventListener('pointercancel', endRotate);

    this._card.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (this._running) this._setRunning(false, false, false);
        this._setMinutes(this._minutes + 1, true, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (this._running) this._setRunning(false, false, false);
        this._setMinutes(this._minutes - 1, true, true);
      } else if (e.key === ' ') {
        e.preventDefault();
        this._setRunning(!this._running, true, true);
      }
    });
  }

  _drawFrame() {
    const ctx = this._ctx;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const cw = Math.round(CARD_W * dpr);
    const ch = Math.round(CARD_H * dpr);
    if (this._canvas.width !== cw || this._canvas.height !== ch) {
      this._canvas.width = cw;
      this._canvas.height = ch;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CARD_W, CARD_H);

    const rgb = this._curRgb;
    const hi = this._curHi;
    const deep = this._curDeep;
    this._card.style.setProperty('--hue-rgb', `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`);

    const dispMins = Math.max(0, Math.min(62, this._visualMinutes));
    const clampedArcMins = Math.max(0, Math.min(60, dispMins));
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (clampedArcMins / 60) * Math.PI * 2;
    const photonAngle = startAngle + (dispMins / 60) * Math.PI * 2;
    const px = CX + Math.cos(photonAngle) * TRACK_R;
    const py = CY + Math.sin(photonAngle) * TRACK_R;
    const breathe = this._running ? (1 + 0.15 * Math.sin(this._phase * 2.8)) : (1 + 0.04 * Math.sin(this._phase * 1.6));

    // 1. Deep Obsidian Optical Stage Base + Photon Directional Spill onto Outer Glass
    const baseBg = ctx.createRadialGradient(CX, CY, 16, CX, CY, 168);
    baseBg.addColorStop(0, '#0B0C14');
    baseBg.addColorStop(0.65, '#07070C');
    baseBg.addColorStop(1, '#050509');
    ctx.fillStyle = baseBg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Ambient optical glow cast from the photon bead onto the obsidian plate
    const spillGrad = ctx.createRadialGradient(px, py, 2, px, py, 86 * breathe);
    spillGrad.addColorStop(0, rgba(rgb, 0.36 + this._press * 0.12));
    spillGrad.addColorStop(0.45, rgba(deep, 0.16));
    spillGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spillGrad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle completion pulse wave
    if (this._completeFlash > 0.01) {
      const pulseR = TRACK_R + (1 - this._completeFlash) * 34;
      ctx.beginPath();
      ctx.arc(CX, CY, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(hi, this._completeFlash * 0.72);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    ctx.restore();

    // 2. Outer Recessed Optical Ring Channel
    ctx.beginPath();
    ctx.arc(CX, CY, TRACK_R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 14;
    ctx.stroke();

    // Fine outer concentric hairline ring
    ctx.beginPath();
    ctx.arc(CX, CY, 96, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // 3. 60 Laser-Micro-Etched Radial Ticks (with Gaussian proximity lift & luminescence near photon bead)
    for (let i = 0; i < 60; i++) {
      const a = startAngle + (i / 60) * Math.PI * 2;
      const isMajor = i % 5 === 0;

      // Angular distance from photon bead (in tick units, wrapping cleanly around 60)
      let tickDiff = Math.abs(i - (dispMins % 60));
      if (tickDiff > 30) tickDiff = 60 - tickDiff;
      const prox = Math.exp(-(tickDiff * tickDiff) / (2 * 2.1 * 2.1));

      const isActive = i > 0 ? (i <= clampedArcMins + 0.05) : (clampedArcMins >= 59.8);
      const lift = prox * 3.8;
      const rIn = TICK_IN - prox * 1.1;
      const rOut = (isMajor ? TICK_OUT_MAJOR : TICK_OUT_MINOR) + lift;

      const x0 = CX + Math.cos(a) * rIn;
      const y0 = CY + Math.sin(a) * rIn;
      const x1 = CX + Math.cos(a) * rOut;
      const y1 = CY + Math.sin(a) * rOut;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);

      if (prox > 0.12) {
        const mix = lerpRGB(rgb, [255, 255, 255], Math.min(1, prox * 0.92));
        ctx.strokeStyle = rgba(mix, 0.55 + 0.45 * prox);
        ctx.lineWidth = (isMajor ? 1.75 : 1.3) + prox * 0.5;
      } else if (isActive) {
        const progressRatio = i === 0 ? 1 : i / Math.max(1, clampedArcMins);
        const col = lerpRGB(deep, hi, 0.28 + 0.72 * progressRatio);
        ctx.strokeStyle = rgba(col, isMajor ? 0.84 : 0.56);
        ctx.lineWidth = isMajor ? 1.55 : 1.1;
      } else {
        ctx.strokeStyle = isMajor ? 'rgba(255, 255, 255, 0.26)' : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = isMajor ? 1.3 : 0.95;
      }
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // 4. Illuminated Active Gradient Light Rail Arc (multi-layer optical bloom)
    if (clampedArcMins > 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Soft wide optical aura along the active arc
      ctx.beginPath();
      ctx.arc(CX, CY, TRACK_R, startAngle, endAngle);
      ctx.strokeStyle = rgba(rgb, 0.22 + this._press * 0.08);
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Medium luminous rail
      const railGrad = ctx.createLinearGradient(CX, CY - TRACK_R, px, py);
      railGrad.addColorStop(0, rgba(deep, 0.45));
      railGrad.addColorStop(0.55, rgba(rgb, 0.82));
      railGrad.addColorStop(1, rgba(hi, 0.98));

      ctx.beginPath();
      ctx.arc(CX, CY, TRACK_R, startAngle, endAngle);
      ctx.strokeStyle = railGrad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Thin incandescent highlight core near leading edge
      const leadSpan = Math.min(endAngle - startAngle, 0.48);
      ctx.beginPath();
      ctx.arc(CX, CY, TRACK_R, endAngle - leadSpan, endAngle);
      ctx.strokeStyle = rgba(hi, 0.92);
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.restore();
    }

    // 5. Inner Micro-Recessed Dark Optical Glass Watch Crystal
    {
      // Grounded recessed well shadow
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, INNER_R + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#050508';
      ctx.fill();

      // Concave dark crystal gradient
      const crystalGrad = ctx.createRadialGradient(CX - 18, CY - 22, 6, CX, CY, INNER_R + 4);
      crystalGrad.addColorStop(0, '#161824');
      crystalGrad.addColorStop(0.58, '#0D0E16');
      crystalGrad.addColorStop(1, '#08090F');
      ctx.beginPath();
      ctx.arc(CX, CY, INNER_R, 0, Math.PI * 2);
      ctx.fillStyle = crystalGrad;
      ctx.fill();

      // Clip interior watch crystal reflections
      ctx.clip();

      // Upper-left soft optical crystal sheen
      const sheenGrad = ctx.createLinearGradient(CX - INNER_R, CY - INNER_R, CX + 12, CY + 8);
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      sheenGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(CX - INNER_R, CY - INNER_R, INNER_R * 2, INNER_R * 1.25);

      // Subtle inner ambient bleed from the photon direction
      ctx.globalCompositeOperation = 'lighter';
      const innerBleed = ctx.createRadialGradient(
        CX + Math.cos(photonAngle) * INNER_R,
        CY + Math.sin(photonAngle) * INNER_R,
        2,
        CX + Math.cos(photonAngle) * INNER_R,
        CY + Math.sin(photonAngle) * INNER_R,
        46
      );
      innerBleed.addColorStop(0, rgba(rgb, 0.24));
      innerBleed.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = innerBleed;
      ctx.fillRect(CX - INNER_R, CY - INNER_R, INNER_R * 2, INNER_R * 2);

      ctx.restore();

      // Directional 1px watch bezel rim
      const bezelGrad = ctx.createLinearGradient(CX - INNER_R, CY - INNER_R, CX + INNER_R, CY + INNER_R);
      bezelGrad.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
      bezelGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.06)');
      bezelGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.04)');
      bezelGrad.addColorStop(1, rgba(rgb, 0.34));
      ctx.beginPath();
      ctx.arc(CX, CY, INNER_R, 0, Math.PI * 2);
      ctx.strokeStyle = bezelGrad;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // 6. Glowing Photon Bead (Pure-White Incandescent Core + Multi-Layer Optical Bloom)
    {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const bloomR = (24 + this._press * 7) * breathe;
      const bloomGrad = ctx.createRadialGradient(px, py, 1, px, py, bloomR);
      bloomGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      bloomGrad.addColorStop(0.22, rgba(hi, 0.72));
      bloomGrad.addColorStop(0.52, rgba(rgb, 0.32));
      bloomGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bloomGrad;
      ctx.beginPath();
      ctx.arc(px, py, bloomR, 0, Math.PI * 2);
      ctx.fill();

      // Pure-white photon core
      const coreR = 4.2 + this._press * 0.9;
      ctx.beginPath();
      ctx.arc(px, py, coreR, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.restore();
    }
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      this._curRgb = [...this._toHue.rgb];
      this._curHi = [...this._toHue.hi];
      this._curDeep = [...this._toHue.deep];
      this._visualMinutes = this._remainingSeconds / 60;
      this._syncReadout();
      this._drawFrame();
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      this._phase += dt;

      // 320ms cubic ease-out optical color morph
      if (this._hueMorphT < 1) {
        const raw = Math.min(1, (now - this._hueMorphStart) / HUE_MORPH_MS);
        const eased = 1 - Math.pow(1 - raw, 3);
        this._hueMorphT = raw;
        this._curRgb = lerpRGB(this._fromHue.rgb, this._toHue.rgb, eased);
        this._curHi = lerpRGB(this._fromHue.hi, this._toHue.hi, eased);
        this._curDeep = lerpRGB(this._fromHue.deep, this._toHue.deep, eased);
      }

      // Live real-time countdown
      if (this._running && !this._dragging) {
        const prevSec = Math.ceil(this._remainingSeconds);
        this._remainingSeconds = Math.max(0, this._remainingSeconds - dt);
        const curSec = Math.ceil(this._remainingSeconds);
        this._targetMinutes = this._remainingSeconds / 60;

        if (curSec !== prevSec) {
          this._syncReadout();
        }
        if (this._remainingSeconds <= 0) {
          this._running = false;
          this._card.dataset.running = 'false';
          this._completeFlash = 1;
          this._syncReadout();
          this._playCompleteChime();
          this.dispatchEvent(new CustomEvent('pg-focus-dial-complete', {
            bubbles: true,
            composed: true,
            detail: { minutes: this._minutes }
          }));
        }
      }

      // Smooth press state & completion wave decay
      this._press += (this._targetPress - this._press) * Math.min(1, dt * 18);
      if (this._completeFlash > 0.005) {
        this._completeFlash = Math.max(0, this._completeFlash - dt * 1.9);
      }

      // Spring settle / smooth tracking of photon bead
      if (!this._dragging) {
        if (this._running) {
          this._visualMinutes += (this._targetMinutes - this._visualMinutes) * Math.min(1, dt * 14);
          this._velMinutes = 0;
        } else {
          const k = 420;
          const c = 30;
          const dm = this._targetMinutes - this._visualMinutes;
          const am = k * dm - c * this._velMinutes;
          this._velMinutes += am * dt;
          this._visualMinutes += this._velMinutes * dt;
          if (Math.abs(dm) < 0.004 && Math.abs(this._velMinutes) < 0.02) {
            this._visualMinutes = this._targetMinutes;
            this._velMinutes = 0;
          }
        }
      }

      this._drawFrame();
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
    const rawMin = this.getAttribute('minutes');
    if (rawMin !== null) {
      const m = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(Number(rawMin) || 25)));
      if (m !== this._minutes) {
        this._setMinutes(m, false, false);
      }
    }

    const rawRunning = this.getAttribute('running');
    if (rawRunning !== null) {
      this._setRunning(rawRunning === 'true', false, false);
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue] && rawHue !== this._hue) {
      this._switchHue(rawHue, false, false);
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    if (this._isReducedMotion()) {
      this._drawFrame();
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const target = HUES[this._hue] || HUES.cyan;
    this._fromHue = target;
    this._toHue = target;
    this._hueMorphT = 1;
    this._curRgb = [...target.rgb];
    this._curHi = [...target.hi];
    this._curDeep = [...target.deep];
    this._visualMinutes = this._remainingSeconds / 60;
    this._targetMinutes = this._visualMinutes;
    this._hueDots.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.hue === this._hue ? 'true' : 'false');
    });
    this._syncSoundUI();
    this._syncReadout();
    this._drawFrame();
    this._startLoop();
  }

  disconnectedCallback() {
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
    const rawMin = this.getAttribute('minutes');
    const m = rawMin !== null ? Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(Number(rawMin) || 25))) : 25;
    const rawRunning = this.getAttribute('running');
    const run = rawRunning === 'true';
    const rawHue = this.getAttribute('hue');
    const h = rawHue && HUES[rawHue] ? rawHue : 'cyan';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    this._minutes = m;
    this._remainingSeconds = m * 60;
    this._running = run;
    this._card.dataset.running = run ? 'true' : 'false';
    this._card.setAttribute('aria-valuenow', String(m));

    this._hue = h;
    const target = HUES[h];
    this._fromHue = target;
    this._toHue = target;
    this._hueMorphT = 1;
    this._curRgb = [...target.rgb];
    this._curHi = [...target.hi];
    this._curDeep = [...target.deep];
    this._hueDots.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.hue === h ? 'true' : 'false');
    });

    this._dragging = false;
    this._targetPress = 0;
    this._press = 0;
    this._completeFlash = 0;
    this._visualMinutes = m;
    this._targetMinutes = m;
    this._velMinutes = 0;
    this._syncReadout();
    this._drawFrame();
  }
}

if (!customElements.get('pg-luminous-orbital-focus-dial')) {
  customElements.define('pg-luminous-orbital-focus-dial', PgLuminousOrbitalFocusDial);
}
