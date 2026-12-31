const CANVAS_SIZE = 204;
const CX = CANVAS_SIZE / 2;
const CY = CANVAS_SIZE / 2;
const R_OUT = 82; // 164px outer diameter
const RING_W = 18;
const R_IN = R_OUT - RING_W; // 64px
const R_MID = (R_OUT + R_IN) / 2; // 73px
const TAU = Math.PI * 2;

// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: [6, 182, 212],
    brightRgb: [34, 211, 238]
  },
  violet: {
    id: 'violet',
    primary: '#8B5CF6',
    bright: '#A855F7',
    rgb: [139, 92, 246],
    brightRgb: [168, 85, 247]
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: [245, 158, 11],
    brightRgb: [251, 191, 36]
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F472B6',
    rgb: [236, 72, 153],
    brightRgb: [244, 114, 182]
  }
};

function rgba(arr, a) {
  return `rgba(${arr[0]}, ${arr[1]}, ${arr[2]}, ${a.toFixed(4)})`;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 260px;
      max-width: 100%;
      box-sizing: border-box;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      -webkit-font-smoothing: antialiased;
      user-select: none;
    }

    :host([hidden]),
    [hidden] {
      display: none !important;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .stage {
      position: relative;
      width: 260px;
      max-width: 100%;
      height: 238px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    /* Frameless 204x204 Canvas Sculpture Container */
    .ring-trigger {
      position: relative;
      width: 204px;
      height: 204px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      border-radius: 50%;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .ring-trigger:active,
    .ring-trigger.is-overclock {
      transform: scale(0.972);
    }

    .ring-trigger:focus-visible {
      outline: 2px solid var(--hue-bright-hex, #22D3EE);
      outline-offset: -8px;
    }

    .ring-canvas {
      display: block;
      width: 204px;
      height: 204px;
      pointer-events: none;
    }

    /* Minimal Open Center Overlay */
    .center-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    /* Orbit Mode: Serene Breathing Micro-Orb Dot */
    .center-dot {
      position: relative;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: radial-gradient(
        circle at 42% 38%,
        #FFFFFF 0%,
        var(--hue-bright-hex, #22D3EE) 54%,
        rgba(var(--hue-rgb, 6, 182, 212), 0.72) 100%
      );
      box-shadow:
        0 0 12px 1px rgba(var(--hue-bright, 34, 211, 238), 0.82),
        0 0 26px 4px rgba(var(--hue-rgb, 6, 182, 212), 0.42);
      transition: opacity 240ms ease, transform 240ms ease;
      animation: dot-breathe 2.4s ease-in-out infinite;
    }

    .ring-trigger.is-overclock .center-dot {
      animation: none;
      transform: scale(1.24);
      box-shadow:
        0 0 16px 3px rgba(var(--hue-bright, 34, 211, 238), 0.96),
        0 0 36px 8px rgba(var(--hue-rgb, 6, 182, 212), 0.56);
    }

    @keyframes dot-breathe {
      0%, 100% { transform: scale(0.92); opacity: 0.78; }
      50% { transform: scale(1.14); opacity: 1; }
    }

    /* Progress Mode: Crisp Ultra-Light Tabular Percentage */
    .center-pct {
      position: absolute;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 28px;
      font-weight: 300;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      color: var(--pg-lorl-num-fg, #18181B);
      opacity: 0;
      transform: scale(0.90);
      transition: opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .center-pct .pct-sym {
      font-size: 13px;
      font-weight: 400;
      opacity: 0.56;
      margin-left: 1px;
    }

    /* Completion Mode: Luminous Minimal Checkmark */
    .center-check {
      position: absolute;
      width: 34px;
      height: 34px;
      color: var(--hue-bright-hex, #22D3EE);
      filter: drop-shadow(0 0 12px rgba(var(--hue-bright, 34, 211, 238), 0.85));
      opacity: 0;
      transform: scale(0.68);
      transition: opacity 240ms ease, transform 340ms cubic-bezier(0.32, 1.38, 0.36, 1);
    }

    .center-check path {
      stroke-dasharray: 36;
      stroke-dashoffset: 36;
      transition: stroke-dashoffset 360ms cubic-bezier(0.22, 1, 0.36, 1) 40ms;
    }

    /* Visibility states */
    .ring-trigger[data-view="orbit"] .center-dot {
      opacity: 1;
    }

    .ring-trigger[data-view="progress"] .center-dot,
    .ring-trigger[data-view="complete"] .center-dot {
      opacity: 0;
      transform: scale(0.5);
    }

    .ring-trigger[data-view="progress"] .center-pct {
      opacity: 1;
      transform: scale(1);
    }

    .ring-trigger[data-view="complete"] .center-check {
      opacity: 1;
      transform: scale(1);
    }

    .ring-trigger[data-view="complete"] .center-check path {
      stroke-dashoffset: 0;
    }

    /* Bottom 4 Pure Monochrome Dots (zero extra text) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lorl-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lorl-dots-border, rgba(23, 23, 23, 0.085));
    }

    .hue-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.44),
        0 0 0 1px rgba(0, 0, 0, 0.16);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.18);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-lorl-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #06B6D4),
        0 0 10px var(--dot-c, #06B6D4);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #06B6D4);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .center-dot {
        animation: none !important;
      }
      .ring-trigger,
      .hue-dot,
      .center-pct,
      .center-check {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div
      class="ring-trigger"
      id="ring-trigger"
      role="button"
      tabindex="0"
      data-view="orbit"
      aria-label="Optical ring loader — click to switch orbit or charge mode, press and hold to overclock"
    >
      <canvas class="ring-canvas" id="ring-canvas" aria-hidden="true"></canvas>
      <div class="center-overlay" aria-live="polite">
        <span class="center-dot" aria-hidden="true"></span>
        <span class="center-pct" id="center-pct"><span id="pct-num">0</span><span class="pct-sym">%</span></span>
        <svg class="center-check" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6.5 14.5L11.8 19.6L21.8 9.2" />
        </svg>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="cyan" aria-label="Glacier Cyan" style="background:#06B6D4;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Electric Violet" style="background:#8B5CF6;--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#FBBF24"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Neon Rose" style="background:#EC4899;--dot-c:#F472B6"></button>
    </div>
  </div>
`;

export class PgLuminousOpticalRingLoader extends HTMLElement {
  static get observedAttributes() {
    return ['mode', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._trigger = this.shadowRoot.getElementById('ring-trigger');
    this._canvas = this.shadowRoot.getElementById('ring-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._pctNum = this.shadowRoot.getElementById('pct-num');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._mode = 'orbit'; // 'orbit' | 'progress'
    this._hue = 'cyan';

    // Animation & optical simulation state
    this._angle = -Math.PI * 0.32;
    this._speedMult = 1;
    this._targetSpeedMult = 1;
    this._tailScale = 1;
    this._targetTailScale = 1;
    this._progress = 0; // 0..1 in progress mode
    this._completing = false;
    this._pulse = 0; // 0..1 full-ring bloom pulse on 100% completion
    this._lastShownPct = -1;

    this._holdTimer = 0;
    this._completeTimer = 0;
    this._pointerDown = false;
    this._overclockEngaged = false;
    this._raf = 0;
    this._lastTs = 0;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyTokens();
    this._updateViewAttr();
    this._drawFrame();
    this._startLoop();

    this._trigger.addEventListener('pointerdown', this._onPointerDown);
    this._trigger.addEventListener('pointerup', this._onPointerUp);
    this._trigger.addEventListener('pointercancel', this._onPointerUp);
    this._trigger.addEventListener('pointerleave', this._onPointerUp);
    this._trigger.addEventListener('keydown', this._onKeyDown);

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextHue = btn.dataset.hue;
        if (HUES[nextHue]) {
          this._setHue(nextHue, true);
        }
      });
    });
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearTimeout(this._holdTimer);
    clearTimeout(this._completeTimer);
    this._trigger.removeEventListener('pointerdown', this._onPointerDown);
    this._trigger.removeEventListener('pointerup', this._onPointerUp);
    this._trigger.removeEventListener('pointercancel', this._onPointerUp);
    this._trigger.removeEventListener('pointerleave', this._onPointerUp);
    this._trigger.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    this._canvas.width = Math.round(CANVAS_SIZE * dpr);
    this._canvas.height = Math.round(CANVAS_SIZE * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawMode = String(this.getAttribute('mode') || '').trim().toLowerCase();
    if ((rawMode === 'orbit' || rawMode === 'progress') && rawMode !== this._mode) {
      this._setMode(rawMode, false);
      return;
    }

    this._applyTokens();
    this._updateViewAttr();
    this._drawFrame();
  }

  reset() {
    clearTimeout(this._holdTimer);
    clearTimeout(this._completeTimer);
    this._mode = 'orbit';
    this._hue = 'cyan';
    this._angle = -Math.PI * 0.32;
    this._speedMult = 1;
    this._targetSpeedMult = 1;
    this._tailScale = 1;
    this._targetTailScale = 1;
    this._progress = 0;
    this._completing = false;
    this._pulse = 0;
    this._overclockEngaged = false;
    this._pointerDown = false;
    this._trigger.classList.remove('is-overclock');
    this._applyTokens();
    this._updateViewAttr();
    this._drawFrame();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    this._drawFrame();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _setMode(nextMode, emit = true) {
    if (nextMode !== 'orbit' && nextMode !== 'progress') return;
    clearTimeout(this._completeTimer);
    this._mode = nextMode;
    this._completing = false;
    this._pulse = 0;

    if (nextMode === 'progress') {
      this._progress = this._prefersReducedMotion() ? 0.74 : 0.02;
      this._lastShownPct = -1;
      this._syncPctText();
    }

    this._applyTokens();
    this._updateViewAttr();
    this._drawFrame();

    if (emit) {
      this._emitParam('mode', nextMode);
      this.dispatchEvent(new CustomEvent('pg-loader-mode', {
        bubbles: true,
        composed: true,
        detail: { mode: nextMode, hue: this._hue }
      }));
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.cyan;
    this._stage.style.setProperty('--hue-rgb', h.rgb.join(', '));
    this._stage.style.setProperty('--hue-bright', h.brightRgb.join(', '));
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _updateViewAttr() {
    const view = this._completing ? 'complete' : this._mode;
    this._trigger.dataset.view = view;
  }

  _syncPctText() {
    const pct = Math.round(clamp(this._progress, 0, 1) * 100);
    if (pct !== this._lastShownPct) {
      this._lastShownPct = pct;
      this._pctNum.textContent = String(pct);
    }
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    this._pointerDown = true;
    this._overclockEngaged = false;
    clearTimeout(this._holdTimer);

    // Holding >= 210ms activates smooth 2.5x overclock boost without toggling mode
    this._holdTimer = window.setTimeout(() => {
      if (!this._pointerDown) return;
      this._overclockEngaged = true;
      this._targetSpeedMult = 2.5;
      this._targetTailScale = 1.48;
      this._trigger.classList.add('is-overclock');
    }, 210);
  }

  _onPointerUp(e) {
    if (!this._pointerDown) return;
    const isLeave = e.type === 'pointerleave';
    clearTimeout(this._holdTimer);
    this._pointerDown = false;

    if (this._overclockEngaged) {
      this._overclockEngaged = false;
      this._targetSpeedMult = 1;
      this._targetTailScale = 1;
      this._trigger.classList.remove('is-overclock');
      return;
    }

    if (!isLeave && e.type === 'pointerup') {
      // Clean click: toggle between orbit and 0%->100% progress charge
      this._setMode(this._mode === 'orbit' ? 'progress' : 'orbit', true);
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._setMode(this._mode === 'orbit' ? 'progress' : 'orbit', true);
    }
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(ts) {
    const dt = Math.min(0.04, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    if (this._prefersReducedMotion()) {
      this._drawFrame();
      this._raf = 0;
      return;
    }

    const ease = 1 - Math.exp(-8 * dt);
    this._speedMult += (this._targetSpeedMult - this._speedMult) * ease;
    this._tailScale += (this._targetTailScale - this._tailScale) * ease;

    if (this._mode === 'orbit') {
      // Base smooth cruise ~ 2.15 rad/s; 2.5x overclock ~ 5.38 rad/s
      this._angle = (this._angle + 2.15 * this._speedMult * dt) % TAU;
    } else if (this._mode === 'progress') {
      if (!this._completing) {
        // Charge from 0 -> 100% in ~2.6s (accelerates 2.5x while holding)
        const chargeRate = 0.38 * this._speedMult;
        this._progress = Math.min(1, this._progress + chargeRate * dt);
        this._syncPctText();

        if (this._progress >= 1) {
          this._completing = true;
          this._pulse = 1;
          this._updateViewAttr();
          this.dispatchEvent(new CustomEvent('pg-loader-complete', {
            bubbles: true,
            composed: true,
            detail: { hue: this._hue }
          }));
          clearTimeout(this._completeTimer);
          this._completeTimer = window.setTimeout(() => {
            if (this._mode === 'progress' && this._completing) {
              this._angle = -Math.PI / 2;
              this._setMode('orbit', true);
            }
          }, 1500);
        }
      } else {
        // Decay full-ring bloom pulse smoothly
        this._pulse = Math.max(0, this._pulse - dt * 1.45);
      }
    }

    this._drawFrame();
    this._raf = requestAnimationFrame(this._tick);
  }

  _drawFrame() {
    const ctx = this._ctx;
    const h = HUES[this._hue] || HUES.cyan;
    const boost = clamp((this._speedMult - 1) / 1.5, 0, 1);

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Determine active head angle & swept arc length
    let headAngle;
    let arcSpan;
    if (this._mode === 'orbit') {
      headAngle = this._angle;
      arcSpan = Math.min(Math.PI * 1.72, Math.PI * 1.18 * this._tailScale);
    } else {
      const startAngle = -Math.PI / 2;
      arcSpan = Math.max(0.06, this._progress * TAU);
      headAngle = startAngle + arcSpan;
    }

    const hx = CX + Math.cos(headAngle) * R_MID;
    const hy = CY + Math.sin(headAngle) * R_MID;

    // 1. Synchronized rotating ambient floor & exterior optical glow pool
    ctx.save();
    const glowX = CX + Math.cos(headAngle) * 28;
    const glowY = CY + 22 + Math.sin(headAngle) * 14;
    const floorGrad = ctx.createRadialGradient(glowX, glowY, 6, glowX, glowY, 82);
    const floorAlpha = (this._completing ? 0.42 + this._pulse * 0.24 : 0.34 + boost * 0.16);
    floorGrad.addColorStop(0, rgba(h.brightRgb, floorAlpha));
    floorGrad.addColorStop(0.52, rgba(h.rgb, floorAlpha * 0.42));
    floorGrad.addColorStop(1, rgba(h.rgb, 0));
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Subtle directional comet exterior halo
    const cometHalo = ctx.createRadialGradient(hx, hy, 2, hx, hy, 44 + boost * 10);
    cometHalo.addColorStop(0, rgba(h.brightRgb, 0.36 + boost * 0.18));
    cometHalo.addColorStop(0.55, rgba(h.rgb, 0.12 + boost * 0.08));
    cometHalo.addColorStop(1, rgba(h.rgb, 0));
    ctx.fillStyle = cometHalo;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.restore();

    // 2. Smoked Frosted Glass Hollow Torus Body (with soft elevation shadow)
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.46)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;

    ctx.beginPath();
    ctx.arc(CX, CY, R_OUT, 0, TAU, false);
    ctx.arc(CX, CY, R_IN, 0, TAU, true);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(CX, CY - R_OUT, CX, CY + R_OUT);
    bodyGrad.addColorStop(0, 'rgba(30, 32, 39, 0.94)');
    bodyGrad.addColorStop(0.45, 'rgba(13, 14, 18, 0.96)');
    bodyGrad.addColorStop(1, 'rgba(8, 9, 12, 0.98)');
    ctx.fillStyle = bodyGrad;
    ctx.fill('evenodd');
    ctx.restore();

    // 3. Internal Refracted Optical Fiber Beam (strictly clipped inside the 18px frosted glass channel)
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R_OUT - 0.6, 0, TAU, false);
    ctx.arc(CX, CY, R_IN + 0.6, 0, TAU, true);
    ctx.closePath();
    ctx.clip('evenodd');

    // Subtle smoked frosted radial depth shading inside channel
    const channelShade = ctx.createRadialGradient(CX, CY, R_IN, CX, CY, R_OUT);
    channelShade.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    channelShade.addColorStop(0.24, 'rgba(255, 255, 255, 0.035)');
    channelShade.addColorStop(0.54, 'rgba(255, 255, 255, 0.01)');
    channelShade.addColorStop(0.84, 'rgba(255, 255, 255, 0.045)');
    channelShade.addColorStop(1, 'rgba(0, 0, 0, 0.50)');
    ctx.fillStyle = channelShade;
    ctx.fillRect(CX - R_OUT, CY - R_OUT, R_OUT * 2, R_OUT * 2);

    // Velvety internal subsurface monochrome mist bleeding softly from head
    ctx.globalCompositeOperation = 'lighter';
    const subMist = ctx.createRadialGradient(hx, hy, 2, hx, hy, 56 + boost * 14);
    subMist.addColorStop(0, rgba(h.brightRgb, 0.62 + boost * 0.16));
    subMist.addColorStop(0.46, rgba(h.rgb, 0.24 + boost * 0.10));
    subMist.addColorStop(1, rgba(h.rgb, 0));
    ctx.fillStyle = subMist;
    ctx.fillRect(CX - R_OUT, CY - R_OUT, R_OUT * 2, R_OUT * 2);

    // Segmented smooth refracted comet arc inside the fiber channel
    const segments = 64;
    const tailStart = headAngle - arcSpan;
    ctx.lineCap = 'round';

    for (let i = 0; i < segments; i += 1) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;
      const a0 = tailStart + arcSpan * t0;
      const a1 = tailStart + arcSpan * t1;
      const midT = (t0 + t1) * 0.5;

      // Smooth optical falloff (progress mode keeps filled body gently luminous)
      const curveAlpha = this._mode === 'progress'
        ? (0.28 + Math.pow(midT, 1.55) * 0.72)
        : Math.pow(midT, 2.25);

      // Broad velvety outer bloom inside frosted acrylic
      ctx.beginPath();
      ctx.arc(CX, CY, R_MID, a0, a1 + 0.015);
      ctx.lineWidth = RING_W * (0.72 + midT * 0.22);
      ctx.strokeStyle = rgba(h.rgb, curveAlpha * (0.34 + boost * 0.12));
      ctx.stroke();

      // Luminous inner core filament
      ctx.beginPath();
      ctx.arc(CX, CY, R_MID, a0, a1 + 0.015);
      ctx.lineWidth = 4.2 + midT * (4.6 + boost * 1.4);
      ctx.strokeStyle = rgba(h.brightRgb, curveAlpha * (0.64 + boost * 0.18));
      ctx.stroke();

      // White-hot optical center highlight near the leading tip
      if (midT > 0.72) {
        const hot = (midT - 0.72) / 0.28;
        ctx.beginPath();
        ctx.arc(CX, CY, R_MID, a0, a1 + 0.015);
        ctx.lineWidth = 2.2 + hot * 2.8;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(hot * hot * 0.85).toFixed(4)})`;
        ctx.stroke();
      }
    }

    // Incandescent overexposed comet head bloom
    if (!this._completing) {
      const headCore = ctx.createRadialGradient(hx, hy, 0.5, hx, hy, 14 + boost * 4);
      headCore.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      headCore.addColorStop(0.28, rgba(h.brightRgb, 0.88));
      headCore.addColorStop(0.68, rgba(h.rgb, 0.34));
      headCore.addColorStop(1, rgba(h.rgb, 0));
      ctx.fillStyle = headCore;
      ctx.beginPath();
      ctx.arc(hx, hy, 14 + boost * 4, 0, TAU);
      ctx.fill();
    }

    // Full-ring soft monochrome pulse on 100% completion
    if (this._completing) {
      const ringGlowAlpha = 0.26 + Math.sin(this._pulse * Math.PI) * 0.52;
      ctx.beginPath();
      ctx.arc(CX, CY, R_MID, 0, TAU);
      ctx.lineWidth = RING_W * 0.82;
      ctx.strokeStyle = rgba(h.brightRgb, ringGlowAlpha);
      ctx.stroke();

      if (this._pulse > 0.05) {
        ctx.beginPath();
        ctx.arc(CX, CY, R_MID, 0, TAU);
        ctx.lineWidth = 5;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(Math.sin(this._pulse * Math.PI) * 0.65).toFixed(4)})`;
        ctx.stroke();
      }
    }

    ctx.restore();

    // 4. Razor-sharp 1px Outer & Inner Glass Specular Refraction Edges
    ctx.save();
    // Outer glass rim
    const outerRim = ctx.createLinearGradient(CX, CY - R_OUT, CX, CY + R_OUT);
    outerRim.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
    outerRim.addColorStop(0.45, 'rgba(255, 255, 255, 0.09)');
    outerRim.addColorStop(1, rgba(h.brightRgb, 0.28));
    ctx.beginPath();
    ctx.arc(CX, CY, R_OUT - 0.5, 0, TAU);
    ctx.lineWidth = 1;
    ctx.strokeStyle = outerRim;
    ctx.stroke();

    // Inner glass rim
    const innerRim = ctx.createLinearGradient(CX, CY - R_IN, CX, CY + R_IN);
    innerRim.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    innerRim.addColorStop(0.55, 'rgba(255, 255, 255, 0.06)');
    innerRim.addColorStop(1, 'rgba(255, 255, 255, 0.24)');
    ctx.beginPath();
    ctx.arc(CX, CY, R_IN + 0.5, 0, TAU);
    ctx.lineWidth = 1;
    ctx.strokeStyle = innerRim;
    ctx.stroke();

    // Dynamic single-hue edge caustic flare immediately adjacent to comet head
    ctx.globalCompositeOperation = 'lighter';
    const causticSpan = 0.42;
    ctx.beginPath();
    ctx.arc(CX, CY, R_OUT - 0.5, headAngle - causticSpan, headAngle + 0.14);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = rgba(h.brightRgb, 0.72 + boost * 0.24);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(CX, CY, R_IN + 0.5, headAngle - causticSpan, headAngle + 0.14);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = rgba(h.brightRgb, 0.58 + boost * 0.24);
    ctx.stroke();
    ctx.restore();
  }
}

if (!customElements.get('pg-luminous-optical-ring-loader')) {
  customElements.define('pg-luminous-optical-ring-loader', PgLuminousOpticalRingLoader);
}
