const DIAL_SIZE = 178;
const DIAL_CX = DIAL_SIZE * 0.5;
const DIAL_CY = DIAL_SIZE * 0.5;
const START_ANGLE = (135 * Math.PI) / 180; // 7:30 o'clock
const SWEEP_ANGLE = (270 * Math.PI) / 180; // 270 deg clockwise to 4:30 o'clock

const PRESET_VALUES = [25, 76, 100];

const HUES = {
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    core: '#ECFEFF',
    rgb: '34, 211, 238',
    deepRgb: '6, 182, 212'
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F43F5E',
    core: '#FFE4E6',
    rgb: '244, 63, 94',
    deepRgb: '236, 72, 153'
  },
  violet: {
    id: 'violet',
    primary: '#9333EA',
    bright: '#A855F7',
    core: '#F3E8FF',
    rgb: '168, 85, 247',
    deepRgb: '147, 51, 234'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FB923C',
    core: '#FEF3C7',
    rgb: '251, 146, 60',
    deepRgb: '245, 158, 11'
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function modeLabelFor(val) {
  if (val <= 0) return 'Standby';
  if (val <= 40) return 'Ambient Glow';
  if (val <= 85) return 'Studio Glow';
  return 'Max Output';
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 280px;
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
      width: 280px;
      max-width: 100%;
      height: 256px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }

    .card-wrap {
      position: relative;
      width: 256px;
      height: 214px;
    }

    /* External neon ambient cast glow beneath the obsidian card */
    .card-aura {
      position: absolute;
      left: 16px;
      right: 12px;
      bottom: -14px;
      height: 44px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 65% 50%,
        rgba(var(--hue-rgb, 34, 211, 238), calc(0.64 * var(--lum, 0.76))) 0%,
        rgba(var(--hue-deep, 6, 182, 212), calc(0.28 * var(--lum, 0.76))) 55%,
        transparent 78%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: background 240ms ease;
    }

    /* Deep Obsidian Subsurface-Lit Acrylic Card (256x214px, r=28px) */
    .card {
      position: relative;
      width: 256px;
      height: 214px;
      border-radius: 28px;
      background: linear-gradient(155deg, #13111D 0%, #0B0A11 54%, #09080E 100%);
      border: 1px solid rgba(255, 255, 255, calc(0.10 + 0.12 * var(--lum, 0.76)));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, calc(0.14 + 0.14 * var(--lum, 0.76))),
        inset -1px -1px 0 rgba(var(--hue-rgb, 34, 211, 238), calc(0.45 * var(--lum, 0.76))),
        0 20px 38px -16px rgba(4, 3, 10, 0.68),
        0 8px 28px -10px rgba(var(--hue-deep, 6, 182, 212), calc(0.38 * var(--lum, 0.76)));
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      transition: box-shadow 220ms ease, border-color 220ms ease;
    }

    /* Intense Bottom-Right & Top-Left Subsurface Corner Beams */
    .subsurface-br {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(
          92% 82% at 98% 98%,
          rgba(var(--hue-rgb, 34, 211, 238), calc(0.82 * var(--lum, 0.76))) 0%,
          rgba(var(--hue-deep, 6, 182, 212), calc(0.42 * var(--lum, 0.76))) 34%,
          rgba(var(--hue-deep, 6, 182, 212), calc(0.08 * var(--lum, 0.76))) 62%,
          transparent 82%
        );
    }

    .subsurface-tl {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(
          74% 66% at 4% 4%,
          rgba(var(--hue-rgb, 34, 211, 238), calc(0.48 * var(--lum, 0.76))) 0%,
          rgba(var(--hue-deep, 6, 182, 212), calc(0.16 * var(--lum, 0.76))) 38%,
          transparent 72%
        );
    }

    /* Crisp 1px chromatic corner refraction edge */
    .corner-refract {
      position: absolute;
      inset: 0;
      border-radius: 28px;
      pointer-events: none;
      box-shadow:
        inset 1px 1px 0 rgba(var(--hue-rgb, 34, 211, 238), calc(0.28 * var(--lum, 0.76))),
        inset -1.5px -1.5px 0 rgba(var(--hue-rgb, 34, 211, 238), calc(0.62 * var(--lum, 0.76)));
    }

    /* Dial interactive arena */
    .dial-wrap {
      position: relative;
      z-index: 3;
      width: 178px;
      height: 178px;
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
    }

    .dial-canvas {
      position: absolute;
      inset: 0;
      width: 178px;
      height: 178px;
      cursor: grab;
      outline: none;
    }

    .dial-canvas.is-dragging {
      cursor: grabbing;
    }

    /* Machined Dark Metallic Center Cap Button */
    .center-cap {
      position: relative;
      z-index: 4;
      appearance: none;
      width: 92px;
      height: 92px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background:
        radial-gradient(120% 100% at 32% 18%, rgba(255, 255, 255, 0.10) 0%, transparent 52%),
        radial-gradient(90% 90% at 75% 88%, rgba(var(--hue-rgb, 34, 211, 238), calc(0.22 * var(--lum, 0.76))) 0%, transparent 66%),
        linear-gradient(160deg, #1D1B2A 0%, #100F18 58%, #09080F 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -2px 6px rgba(0, 0, 0, 0.65),
        0 10px 22px -6px rgba(0, 0, 0, 0.72),
        0 0 18px -6px rgba(var(--hue-rgb, 34, 211, 238), calc(0.45 * var(--lum, 0.76)));
      color: #F8FAFC;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      outline: none;
      transition: transform 160ms cubic-bezier(0.22, 1.4, 0.36, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .center-cap:hover {
      border-color: rgba(255, 255, 255, 0.24);
    }

    .center-cap:active {
      transform: scale(0.94);
    }

    .center-cap:focus-visible {
      box-shadow:
        0 0 0 2px #FFFFFF,
        0 10px 22px -6px rgba(0, 0, 0, 0.72);
    }

    .readout-val {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 22px;
      font-weight: 760;
      letter-spacing: -0.03em;
      line-height: 1.05;
      font-variant-numeric: tabular-nums;
      color: #FFFFFF;
      text-shadow: 0 0 14px rgba(var(--hue-rgb, 34, 211, 238), calc(0.55 * var(--lum, 0.76)));
    }

    .readout-sub {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: rgba(241, 245, 249, 0.62);
      white-space: nowrap;
    }

    /* Unified 4-Color High-Saturation Light Source Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-arsd-dots-bg, rgba(16, 15, 24, 0.065));
      border: 1px solid var(--pg-arsd-dots-border, rgba(23, 23, 23, 0.08));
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
        inset 0 1px 1px rgba(255, 255, 255, 0.55),
        0 0 0 1px rgba(0, 0, 0, 0.14);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.16);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-arsd-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #22D3EE),
        0 0 12px var(--dot-c, #22D3EE);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #22D3EE);
      outline-offset: 3px;
    }
  </style>

  <div class="stage" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="subsurface-br" aria-hidden="true"></div>
        <div class="subsurface-tl" aria-hidden="true"></div>
        <div class="corner-refract" aria-hidden="true"></div>

        <div class="dial-wrap" id="dial-wrap">
          <canvas class="dial-canvas slider-track" id="dial-canvas" role="slider" tabindex="0" aria-label="Smart luminance dial" aria-valuemin="0" aria-valuemax="100" aria-valuenow="76"></canvas>
          <button type="button" class="center-cap" id="center-cap" aria-label="Cycle luminance preset">
            <span class="readout-val" id="readout-val">76%</span>
            <span class="readout-sub" id="readout-sub">Studio Glow</span>
          </button>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Light source hue">
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Violet glow" style="background:linear-gradient(135deg,#C084FC,#9333EA);--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Rose glow" style="background:linear-gradient(135deg,#FB7185,#EC4899);--dot-c:#F43F5E"></button>
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="cyan" aria-label="Cyan glow" style="background:linear-gradient(135deg,#67E8F9,#06B6D4);--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber glow" style="background:linear-gradient(135deg,#FCD34D,#F59E0B);--dot-c:#FB923C"></button>
    </div>
  </div>
`;

export class PgAuroraRimSmartDial extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._dialWrap = this.shadowRoot.getElementById('dial-wrap');
    this._canvas = this.shadowRoot.getElementById('dial-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._centerCap = this.shadowRoot.getElementById('center-cap');
    this._readoutVal = this.shadowRoot.getElementById('readout-val');
    this._readoutSub = this.shadowRoot.getElementById('readout-sub');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._dpr = 2;
    this._hue = 'cyan';
    this._value = 76;
    this._targetValue = 76;
    this._vel = 0;
    this._dragging = false;
    this._ripples = [];
    this._raf = 0;
    this._lastTs = 0;

    this._onDialDown = this._onDialDown.bind(this);
    this._onDialMove = this._onDialMove.bind(this);
    this._onDialUp = this._onDialUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onCenterClick = this._onCenterClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyVisuals();

    this._canvas.addEventListener('pointerdown', this._onDialDown);
    this._canvas.addEventListener('keydown', this._onKeyDown);
    this._dialWrap.addEventListener('wheel', this._onWheel, { passive: false });
    this._centerCap.addEventListener('click', this._onCenterClick);

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const h = btn.dataset.hue;
        if (h && HUES[h]) {
          this._setHue(h, true);
        }
      });
    });
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._canvas.removeEventListener('pointerdown', this._onDialDown);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    this._dialWrap.removeEventListener('wheel', this._onWheel);
    this._centerCap.removeEventListener('click', this._onCenterClick);
    window.removeEventListener('pointermove', this._onDialMove);
    window.removeEventListener('pointerup', this._onDialUp);
    window.removeEventListener('pointercancel', this._onDialUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(DIAL_SIZE * dpr);
    this._canvas.height = Math.round(DIAL_SIZE * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawVal = parseFloat(this.getAttribute('value'));
    if (Number.isFinite(rawVal)) {
      const clamped = clamp(Math.round(rawVal), 0, 100);
      if (Math.abs(clamped - this._targetValue) >= 1) {
        this._targetValue = clamped;
        if (this._prefersReducedMotion()) {
          this._value = clamped;
        } else {
          this._startLoop();
        }
      }
    }

    this._applyVisuals();
  }

  reset() {
    this._hue = 'cyan';
    this._value = 76;
    this._targetValue = 76;
    this._vel = 0;
    this._ripples = [];
    this._applyVisuals();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyVisuals();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _setTargetValue(val, emit = true, spawnRipple = false) {
    const clamped = clamp(Math.round(val), 0, 100);
    this._targetValue = clamped;
    if (spawnRipple && !this._prefersReducedMotion()) {
      this._ripples.push({ r: 46, maxR: 86, alpha: 0.72 });
    }
    if (this._prefersReducedMotion()) {
      this._value = clamped;
      this._applyVisuals();
    } else {
      this._startLoop();
    }
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-dial-change', {
        bubbles: true,
        composed: true,
        detail: { value: clamped, hue: this._hue }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'value', value: clamped }
      }));
    }
  }

  _pointerToValue(clientX, clientY) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return this._targetValue;
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let rad = Math.atan2(dy, dx);
    // Normalize relative to START_ANGLE (135 deg)
    let rel = rad - START_ANGLE;
    if (rel < 0) rel += Math.PI * 2;
    // Bottom dead-zone (270 deg .. 360 deg): snap smoothly to 0 or 100
    if (rel > SWEEP_ANGLE) {
      const midDead = SWEEP_ANGLE + (Math.PI * 2 - SWEEP_ANGLE) * 0.5;
      return rel < midDead ? 100 : 0;
    }
    return clamp(Math.round((rel / SWEEP_ANGLE) * 100), 0, 100);
  }

  _onDialDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();
    this._dragging = true;
    this._vel = 0;
    this._canvas.classList.add('is-dragging');

    const v = this._pointerToValue(event.clientX, event.clientY);
    this._value = v;
    this._targetValue = v;
    this._applyVisuals();

    try {
      this._canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onDialMove);
    window.addEventListener('pointerup', this._onDialUp);
    window.addEventListener('pointercancel', this._onDialUp);
  }

  _onDialMove(event) {
    if (!this._dragging) return;
    const v = this._pointerToValue(event.clientX, event.clientY);
    if (v !== this._targetValue) {
      this._value = v;
      this._targetValue = v;
      this._applyVisuals();
      this.dispatchEvent(new CustomEvent('pg-dial-change', {
        bubbles: true,
        composed: true,
        detail: { value: v, hue: this._hue }
      }));
    }
  }

  _onDialUp(event) {
    if (!this._dragging) return;
    event.stopPropagation();
    this._dragging = false;
    this._canvas.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this._onDialMove);
    window.removeEventListener('pointerup', this._onDialUp);
    window.removeEventListener('pointercancel', this._onDialUp);

    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'value', value: Math.round(this._value) }
    }));
  }

  _onWheel(event) {
    event.preventDefault();
    event.stopPropagation();
    const delta = event.deltaY < 0 ? 4 : -4;
    this._setTargetValue(this._targetValue + delta, true, false);
  }

  _onCenterClick(event) {
    event.stopPropagation();
    const cur = Math.round(this._targetValue);
    let next = PRESET_VALUES[0];
    for (const p of PRESET_VALUES) {
      if (p > cur + 2) {
        next = p;
        break;
      }
    }
    this._setTargetValue(next, true, true);
  }

  _onKeyDown(event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      this._setTargetValue(this._targetValue + 5, true, false);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      this._setTargetValue(this._targetValue - 5, true, false);
    }
  }

  _applyVisuals() {
    const h = HUES[this._hue] || HUES.cyan;
    const lum = clamp(this._value / 100, 0, 1);
    const rounded = Math.round(this._value);

    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-deep', h.deepRgb);
    this._stage.style.setProperty('--lum', lum.toFixed(3));

    this._readoutVal.textContent = `${rounded}%`;
    this._readoutSub.textContent = modeLabelFor(rounded);
    this._canvas.setAttribute('aria-valuenow', String(rounded));

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    this._drawDial(h, lum);
  }

  _drawDial(h, lum) {
    const ctx = this._ctx;
    ctx.clearRect(0, 0, DIAL_SIZE, DIAL_SIZE);

    // 1. Expanding light pulse ripples (on preset cycle)
    for (const rip of this._ripples) {
      ctx.save();
      ctx.strokeStyle = `rgba(${h.rgb}, ${clamp(rip.alpha, 0, 1).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(DIAL_CX, DIAL_CY, rip.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. 24 Radial Outer Ticks across 270 deg
    const tickCount = 24;
    for (let i = 0; i < tickCount; i += 1) {
      const frac = i / (tickCount - 1);
      const a = START_ANGLE + frac * SWEEP_ANGLE;
      const lit = lum > 0.005 && frac <= lum + 0.008;
      const isMajor = i % 6 === 0;
      const r0 = isMajor ? 73.5 : 75;
      const r1 = isMajor ? 82.5 : 80.5;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineWidth = isMajor ? 2.0 : 1.4;
      if (lit) {
        ctx.strokeStyle = h.bright;
        ctx.shadowColor = `rgba(${h.rgb}, ${(0.85 * lum).toFixed(2)})`;
        ctx.shadowBlur = 7;
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      }
      ctx.beginPath();
      ctx.moveTo(DIAL_CX + Math.cos(a) * r0, DIAL_CY + Math.sin(a) * r0);
      ctx.lineTo(DIAL_CX + Math.cos(a) * r1, DIAL_CY + Math.sin(a) * r1);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Recessed Background Track Arc
    const arcR = 62;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.085)';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(DIAL_CX, DIAL_CY, arcR, START_ANGLE, START_ANGLE + SWEEP_ANGLE);
    ctx.stroke();
    ctx.restore();

    // 4. Continuous High-Saturation Luminous Progress Arc
    const endA = START_ANGLE + lum * SWEEP_ANGLE;
    if (lum > 0.005) {
      const grad = ctx.createLinearGradient(DIAL_CX - arcR, DIAL_CY + arcR * 0.5, DIAL_CX + arcR, DIAL_CY - arcR * 0.5);
      grad.addColorStop(0, h.primary);
      grad.addColorStop(0.65, h.bright);
      grad.addColorStop(1, h.core);

      // Soft outer neon bloom pass
      ctx.save();
      ctx.strokeStyle = `rgba(${h.rgb}, ${(0.48 * lum).toFixed(3)})`;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.shadowColor = `rgba(${h.rgb}, 0.9)`;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(DIAL_CX, DIAL_CY, arcR, START_ANGLE, endA);
      ctx.stroke();
      ctx.restore();

      // Crisp core plasma arc
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(DIAL_CX, DIAL_CY, arcR, START_ANGLE, endA);
      ctx.stroke();
      ctx.restore();

      // Incandescent tip spark dot
      const tx = DIAL_CX + Math.cos(endA) * arcR;
      const ty = DIAL_CY + Math.sin(endA) * arcR;
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = h.bright;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Orbiting Luminous Indicator Pointer Dot on the metallic bezel
    const ptrR = 51.5;
    const px = DIAL_CX + Math.cos(endA) * ptrR;
    const py = DIAL_CY + Math.sin(endA) * ptrR;
    ctx.save();
    ctx.fillStyle = lum > 0.02 ? h.core : 'rgba(255, 255, 255, 0.25)';
    if (lum > 0.02) {
      ctx.shadowColor = h.bright;
      ctx.shadowBlur = 8;
    }
    ctx.beginPath();
    ctx.arc(px, py, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    let needMore = false;

    if (!this._dragging) {
      const k = 220;
      const c = 21;
      const acc = (this._targetValue - this._value) * k - this._vel * c;
      this._vel += acc * dt;
      this._value = clamp(this._value + this._vel * dt, 0, 100);
      if (Math.abs(this._targetValue - this._value) > 0.08 || Math.abs(this._vel) > 0.25) {
        needMore = true;
      } else {
        this._value = this._targetValue;
        this._vel = 0;
      }
    }

    for (let i = this._ripples.length - 1; i >= 0; i -= 1) {
      const rip = this._ripples[i];
      rip.r += (rip.maxR - rip.r) * (1 - Math.exp(-8 * dt));
      rip.alpha -= dt * 1.45;
      if (rip.alpha <= 0.01) {
        this._ripples.splice(i, 1);
      } else {
        needMore = true;
      }
    }

    this._applyVisuals();

    if (needMore) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }
}

if (!customElements.get('pg-aurora-rim-smart-dial')) {
  customElements.define('pg-aurora-rim-smart-dial', PgAuroraRimSmartDial);
}
