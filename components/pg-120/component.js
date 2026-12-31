const W = 300;
const H = 124;

// Outer thick-walled crystal glass capsule geometry
const TUBE_X = 6;
const TUBE_Y = 10;
const TUBE_W = 288;
const TUBE_H = 78;
const TUBE_R = 39;

// Inner fluid chamber (6px thick crystal glass wall)
const WALL = 6;
const IN_X = TUBE_X + WALL;
const IN_Y = TUBE_Y + WALL;
const IN_W = TUBE_W - WALL * 2;
const IN_H = TUBE_H - WALL * 2;
const IN_R = TUBE_R - WALL;

const NODE_COUNT = 28;
const BUBBLE_COUNT = 14;

const FLUID_THEMES = {
  'violet-rose': {
    start: '#7C3AED',
    mid: '#A855F7',
    end: '#EC4899',
    backA: 'rgba(91, 33, 182, 0.56)',
    backB: 'rgba(190, 24, 93, 0.46)',
    causticA: 'rgba(124, 58, 237, 0.42)',
    causticB: 'rgba(236, 72, 153, 0.36)',
    rim: 'rgba(253, 242, 248, 0.62)'
  },
  'ocean-cyan': {
    start: '#2563EB',
    mid: '#0EA5E9',
    end: '#2DD4BF',
    backA: 'rgba(29, 78, 216, 0.56)',
    backB: 'rgba(13, 148, 136, 0.46)',
    causticA: 'rgba(37, 99, 235, 0.38)',
    causticB: 'rgba(45, 212, 191, 0.34)',
    rim: 'rgba(236, 254, 255, 0.64)'
  },
  'amber-coral': {
    start: '#F59E0B',
    mid: '#FB7185',
    end: '#E11D48',
    backA: 'rgba(180, 83, 9, 0.52)',
    backB: 'rgba(190, 18, 60, 0.46)',
    causticA: 'rgba(245, 158, 11, 0.38)',
    causticB: 'rgba(225, 29, 72, 0.34)',
    rim: 'rgba(255, 251, 235, 0.62)'
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 300px;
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
      width: 300px;
      max-width: 100%;
      height: 124px;
      margin: 0 auto;
      touch-action: none;
    }

    canvas {
      display: block;
      width: 300px;
      height: 124px;
      cursor: ew-resize;
      outline: none;
      border-radius: 24px;
    }

    canvas:focus-visible {
      box-shadow: 0 0 0 2px #7C3AED;
    }

    /* Crisp right-aligned volume readout overlaid inside the glass tube */
    .readout {
      position: absolute;
      top: 10px;
      right: 22px;
      height: 78px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      pointer-events: none;
      color: var(--pg-lmvt-ink, #1E1B2E);
      transition: color 180ms ease;
    }

    .readout[data-over-liquid="true"] {
      color: #FFFFFF;
      text-shadow: 0 1px 4px rgba(24, 10, 48, 0.35);
    }

    .speaker-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      opacity: 0.88;
    }

    .speaker-icon svg {
      width: 16px;
      height: 16px;
      display: block;
    }

    .pct-val {
      font-family: var(--font-mono, ui-monospace, "SFMono-Regular", Menlo, monospace);
      font-size: 14px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      min-width: 36px;
      text-align: right;
    }
  </style>

  <div class="stage">
    <canvas class="slider-track" id="tube-canvas" role="slider" tabindex="0" aria-label="Liquid volume control" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64"></canvas>
    <div class="readout" id="readout" data-over-liquid="false" aria-hidden="true">
      <span class="speaker-icon" id="speaker-icon"></span>
      <span class="pct-val" id="pct-val">64%</span>
    </div>
  </div>
`;

const ICON_MUTE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
const ICON_LOW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
const ICON_HIGH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;

export class PgLiquidMercuryVolumeTube extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'theme-fluid', 'bubbles'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._canvas = this.shadowRoot.getElementById('tube-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._readout = this.shadowRoot.getElementById('readout');
    this._speakerEl = this.shadowRoot.getElementById('speaker-icon');
    this._pctEl = this.shadowRoot.getElementById('pct-val');

    this._dpr = 2;
    this._targetValue = 64;
    this._displayValue = 64;
    this._dragging = false;
    this._time = 0;
    this._raf = 0;
    this._lastTs = 0;
    this._lastIconKey = '';

    // 1D Shallow-water wave simulation arrays (28 height + velocity nodes)
    this._heights = new Float32Array(NODE_COUNT);
    this._vels = new Float32Array(NODE_COUNT);
    this._slosh = 0;
    this._sloshVel = 0;

    this._bubbles = Array.from({ length: BUBBLE_COUNT }, () => this._createBubble(true));

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  _createBubble(randomY = false) {
    return {
      u: 0.06 + Math.random() * 0.88, // normalized position within current fluid width
      y: randomY ? IN_Y + 18 + Math.random() * (IN_H - 22) : IN_Y + IN_H - 4,
      r: 1.3 + Math.random() * 2.1,
      vy: 12 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.24 + Math.random() * 0.34
    };
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._canvas.addEventListener('pointerdown', this._onPointerDown);
    this._canvas.addEventListener('keydown', this._onKeyDown);
    this._updateReadout();
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      const n = Number(newVal);
      if (Number.isFinite(n)) {
        const clamped = clamp(Math.round(n), 0, 100);
        const delta = clamped - this._targetValue;
        this._targetValue = clamped;
        if (Math.abs(delta) > 1) {
          this._injectImpulse(delta * 0.7);
        }
        this._updateReadout();
      }
    }
  }

  get _fluidPalette() {
    const key = this.getAttribute('theme-fluid');
    return FLUID_THEMES[key] || FLUID_THEMES['violet-rose'];
  }

  get _showBubbles() {
    const raw = this.getAttribute('bubbles');
    return raw === null || raw !== 'false';
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(W * dpr);
    this._canvas.height = Math.round(H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const raw = this.getAttribute('value');
    if (raw !== null && Number.isFinite(Number(raw))) {
      this._targetValue = clamp(Math.round(Number(raw)), 0, 100);
      this._displayValue = this._targetValue;
    }
  }

  reset() {
    this._targetValue = 64;
    this._injectImpulse(14);
    this._updateReadout();
  }

  _clientToValue(clientX) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width) return this._targetValue;
    const lx = (clientX - rect.left) * (W / rect.width);
    const ratio = clamp((lx - IN_X) / IN_W, 0, 1);
    return Math.round(ratio * 100);
  }

  _injectImpulse(deltaVal) {
    if (this._prefersReducedMotion()) return;
    const clampedDelta = clamp(deltaVal, -28, 28);
    // Inertial meniscus tilt impulse
    this._sloshVel += clampedDelta * 2.1;

    // Inject localized splash near the moving meniscus front
    const frontNorm = clamp(this._displayValue / 100, 0.08, 0.96);
    const frontIdx = Math.round(frontNorm * (NODE_COUNT - 1));
    for (let i = 0; i < NODE_COUNT; i += 1) {
      const dist = Math.abs(i - frontIdx);
      if (dist <= 4) {
        const w = 1 - dist / 5;
        this._vels[i] -= clampedDelta * 3.8 * w;
      }
      // Subtle opposing counter-wave across the body
      const bodyTilt = (i / (NODE_COUNT - 1) - 0.5) * 2;
      this._vels[i] += clampedDelta * 1.15 * bodyTilt;
    }
  }

  _onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    this._dragging = true;
    this._canvas.focus({ preventScroll: true });
    try {
      this._canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    const next = this._clientToValue(event.clientX);
    const delta = next - this._targetValue;
    this._targetValue = next;
    this._injectImpulse(delta);
    this._updateReadout();

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(event) {
    if (!this._dragging) return;
    const next = this._clientToValue(event.clientX);
    const delta = next - this._targetValue;
    if (delta !== 0) {
      this._targetValue = next;
      this._injectImpulse(delta * 1.35);
      this._updateReadout();
    }
  }

  _onPointerUp() {
    if (!this._dragging) return;
    this._dragging = false;
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._emitChange();
  }

  _onKeyDown(event) {
    const step = event.shiftKey ? 10 : 5;
    let next = this._targetValue;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = clamp(this._targetValue - step, 0, 100);
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = clamp(this._targetValue + step, 0, 100);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 100;
    else return;

    event.preventDefault();
    const delta = next - this._targetValue;
    this._targetValue = next;
    this._injectImpulse(delta * 1.5);
    this._updateReadout();
    this._emitChange();
  }

  _emitChange() {
    this.dispatchEvent(new CustomEvent('pg-volume-change', {
      bubbles: true,
      composed: true,
      detail: { value: this._targetValue }
    }));
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'value', value: this._targetValue }
    }));
  }

  _updateReadout() {
    const v = this._targetValue;
    this._pctEl.textContent = `${v}%`;
    this._canvas.setAttribute('aria-valuenow', String(v));
    this._readout.dataset.overLiquid = String(v >= 78);

    const iconKey = v === 0 ? 'mute' : v < 45 ? 'low' : 'high';
    if (iconKey !== this._lastIconKey) {
      this._lastIconKey = iconKey;
      this._speakerEl.innerHTML = iconKey === 'mute' ? ICON_MUTE : iconKey === 'low' ? ICON_LOW : ICON_HIGH;
    }
  }

  _stepWavePhysics(dt) {
    const reduced = this._prefersReducedMotion();

    // Smoothly track target value for fluid inertia
    const follow = reduced ? 1 : 1 - Math.exp(-16 * dt);
    this._displayValue += (this._targetValue - this._displayValue) * follow;

    if (reduced) {
      this._heights.fill(0);
      this._vels.fill(0);
      this._slosh = 0;
      this._sloshVel = 0;
      return;
    }

    // Damped spring for front meniscus slosh angle
    const sloshAcc = -110 * this._slosh - 8.5 * this._sloshVel;
    this._sloshVel += sloshAcc * dt;
    this._slosh = clamp(this._slosh + this._sloshVel * dt, -26, 26);

    // 1D Shallow-water wave equation (2 substeps for stability)
    const subSteps = 2;
    const subDt = dt / subSteps;
    const stiffness = 145;
    const damping = 3.2;
    const spread = 0.23;
    const leftDeltas = new Float32Array(NODE_COUNT);
    const rightDeltas = new Float32Array(NODE_COUNT);

    for (let s = 0; s < subSteps; s += 1) {
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const acc = -stiffness * this._heights[i] - damping * this._vels[i];
        this._vels[i] += acc * subDt;
        this._heights[i] = clamp(this._heights[i] + this._vels[i] * subDt, -15, 15);
      }

      for (let pass = 0; pass < 2; pass += 1) {
        for (let i = 0; i < NODE_COUNT; i += 1) {
          if (i > 0) {
            leftDeltas[i] = spread * (this._heights[i] - this._heights[i - 1]);
            this._vels[i - 1] += leftDeltas[i] * 14;
          }
          if (i < NODE_COUNT - 1) {
            rightDeltas[i] = spread * (this._heights[i] - this._heights[i + 1]);
            this._vels[i + 1] += rightDeltas[i] * 14;
          }
        }
        for (let i = 0; i < NODE_COUNT; i += 1) {
          if (i > 0) this._heights[i - 1] += leftDeltas[i];
          if (i < NODE_COUNT - 1) this._heights[i + 1] += rightDeltas[i];
        }
      }
    }

    // Update rising buoyant micro-bubbles
    if (this._showBubbles) {
      for (const b of this._bubbles) {
        b.y -= b.vy * dt;
        if (b.y < IN_Y + 11) {
          b.y = IN_Y + IN_H - 3;
          b.u = 0.06 + Math.random() * 0.88;
        }
      }
    }
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;
    this._time += dt;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    this._stepWavePhysics(dt);
    this._draw();

    this._raf = requestAnimationFrame(this._tick);
  }

  _drawFluidPolygon(ctx, fillX, baseSurfaceY, waveScale, phaseShift) {
    const reduced = this._prefersReducedMotion();
    const minVisibleX = IN_X + 10;
    const effectiveW = Math.max(0, fillX - IN_X);
    if (effectiveW < 1.5) return;

    const sloshOffset = this._slosh * 0.72;
    const topRightX = clamp(fillX - sloshOffset, minVisibleX, IN_X + IN_W);
    const botRightX = clamp(fillX + sloshOffset * 0.85, minVisibleX, IN_X + IN_W);

    ctx.beginPath();
    ctx.moveTo(IN_X - 2, IN_Y + IN_H + 2);
    ctx.lineTo(IN_X - 2, baseSurfaceY);

    // Upper undulating 28-node 1D spring-wave crest across the filled span
    const steps = NODE_COUNT - 1;
    for (let i = 0; i <= steps; i += 1) {
      const frac = i / steps;
      const x = IN_X + frac * Math.max(4, topRightX - IN_X);
      const ambient = reduced
        ? 0
        : Math.sin(this._time * 2.5 + frac * 7.2 + phaseShift) * 1.45
          + Math.cos(this._time * 1.7 - frac * 4.5 + phaseShift) * 0.75;
      const phys = this._heights[i] * waveScale;
      const y = clamp(baseSurfaceY + ambient + phys, IN_Y + 4, IN_Y + IN_H - 8);
      if (i === 0) ctx.lineTo(x, y);
      else ctx.lineTo(x, y);
    }

    // Dynamic curved inertial front meniscus descending to bottom
    const midRightX = (topRightX + botRightX) * 0.5 + (this._slosh * 0.35);
    const midRightY = (baseSurfaceY + IN_Y + IN_H) * 0.5;
    ctx.quadraticCurveTo(midRightX, midRightY, botRightX, IN_Y + IN_H + 2);
    ctx.closePath();
  }

  _draw() {
    const ctx = this._ctx;
    const pal = this._fluidPalette;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const pct = clamp(this._displayValue / 100, 0, 1);
    const fillX = IN_X + pct * IN_W;

    ctx.clearRect(0, 0, W, H);

    // 1. Dynamic Colored Caustic Projection Shadow on surface beneath tube
    if (pct > 0.02) {
      const causticW = Math.max(42, pct * (TUBE_W - 24));
      const causticCX = TUBE_X + 18 + causticW * 0.48;
      const causticCY = TUBE_Y + TUBE_H + 13;

      ctx.save();
      ctx.translate(causticCX, causticCY);
      ctx.scale(1, 0.24);
      const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, causticW * 0.62);
      cg.addColorStop(0, pal.causticB);
      cg.addColorStop(0.52, pal.causticA);
      cg.addColorStop(1, 'rgba(124, 58, 237, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, causticW * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle neutral crystal base drop shadow
    ctx.save();
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 9;
    ctx.beginPath();
    ctx.roundRect(TUBE_X, TUBE_Y, TUBE_W, TUBE_H, TUBE_R);
    ctx.fillStyle = isDark ? 'rgba(28, 27, 30, 0.88)' : 'rgba(255, 255, 255, 0.78)';
    ctx.fill();
    ctx.restore();

    // 2. Thick-Walled Crystal Glass Outer Shell Base
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(TUBE_X, TUBE_Y, TUBE_W, TUBE_H, TUBE_R);
    const outerGlass = ctx.createLinearGradient(0, TUBE_Y, 0, TUBE_Y + TUBE_H);
    if (isDark) {
      outerGlass.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      outerGlass.addColorStop(0.25, 'rgba(42, 40, 46, 0.72)');
      outerGlass.addColorStop(0.85, 'rgba(26, 25, 30, 0.86)');
      outerGlass.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
    } else {
      outerGlass.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
      outerGlass.addColorStop(0.28, 'rgba(241, 240, 245, 0.78)');
      outerGlass.addColorStop(0.82, 'rgba(229, 227, 236, 0.82)');
      outerGlass.addColorStop(1, 'rgba(255, 255, 255, 0.90)');
    }
    ctx.fillStyle = outerGlass;
    ctx.fill();

    // Outer optical rim stroke
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(15, 23, 42, 0.11)';
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.restore();

    // 3. Inner Liquid Chamber + Etched Micro Ruler + Animated 1D Spring Wave Fluid
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(IN_X, IN_Y, IN_W, IN_H, IN_R);
    ctx.clip();

    // Recessed inner cavity tint
    const cavityBg = ctx.createLinearGradient(0, IN_Y, 0, IN_Y + IN_H);
    if (isDark) {
      cavityBg.addColorStop(0, 'rgba(12, 12, 16, 0.86)');
      cavityBg.addColorStop(1, 'rgba(24, 23, 30, 0.72)');
    } else {
      cavityBg.addColorStop(0, 'rgba(226, 225, 234, 0.62)');
      cavityBg.addColorStop(1, 'rgba(246, 245, 250, 0.84)');
    }
    ctx.fillStyle = cavityBg;
    ctx.fillRect(IN_X, IN_Y, IN_W, IN_H);

    // Precision etched calibration ticks along inner cavity floor
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(23, 23, 35, 0.10)';
    for (let t = 1; t < 10; t += 1) {
      const tx = IN_X + (t / 10) * IN_W;
      const major = t % 2 === 0;
      const th = major ? 8 : 4.5;
      ctx.fillRect(tx - 0.5, IN_Y + IN_H - th - 5, 1, th);
    }

    // Back fluid layer (phase-shifted crest for optical depth)
    const baseSurfaceY = IN_Y + 13;
    if (pct > 0.005) {
      this._drawFluidPolygon(ctx, fillX + 3, baseSurfaceY - 2, -0.58, 1.85);
      const backGrad = ctx.createLinearGradient(IN_X, IN_Y, Math.max(IN_X + 40, fillX), IN_Y + IN_H);
      backGrad.addColorStop(0, pal.backA);
      backGrad.addColorStop(1, pal.backB);
      ctx.fillStyle = backGrad;
      ctx.fill();

      // Front primary violet → sakura rose liquid body
      this._drawFluidPolygon(ctx, fillX, baseSurfaceY, 1.0, 0);
      const frontGrad = ctx.createLinearGradient(IN_X, IN_Y + 6, Math.max(IN_X + 56, fillX), IN_Y + IN_H);
      frontGrad.addColorStop(0, pal.start);
      frontGrad.addColorStop(0.55, pal.mid);
      frontGrad.addColorStop(1, pal.end);
      ctx.fillStyle = frontGrad;
      ctx.fill();

      // Luminous top meniscus rim tracing the exact fluid polygon
      ctx.save();
      ctx.clip();

      // Internal lower depth bounce inside fluid
      const innerGlow = ctx.createLinearGradient(0, IN_Y + IN_H, 0, IN_Y + IN_H - 22);
      innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      innerGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = innerGlow;
      ctx.fillRect(IN_X, IN_Y + IN_H - 22, IN_W, 22);

      // Rising buoyant micro-bubbles strictly clipped inside liquid
      if (this._showBubbles && pct > 0.06) {
        const spanW = Math.max(12, fillX - IN_X - 8);
        for (const b of this._bubbles) {
          const bx = IN_X + 4 + b.u * spanW + Math.sin(this._time * 2.4 + b.phase) * 2.5;
          ctx.beginPath();
          ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha.toFixed(2)})`;
          ctx.fill();
        }
      }
      ctx.restore();

      // Crisp specular meniscus highlight line across wave crest
      ctx.save();
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const topRightX = clamp(fillX - this._slosh * 0.72, IN_X + 10, IN_X + IN_W);
      const reduced = this._prefersReducedMotion();
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const frac = i / (NODE_COUNT - 1);
        const x = IN_X + frac * Math.max(4, topRightX - IN_X);
        const ambient = reduced
          ? 0
          : Math.sin(this._time * 2.5 + frac * 7.2) * 1.45
            + Math.cos(this._time * 1.7 - frac * 4.5) * 0.75;
        const y = clamp(baseSurfaceY + ambient + this._heights[i], IN_Y + 4, IN_Y + IN_H - 8);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Inner glass cavity wall refraction ring
    ctx.beginPath();
    ctx.roundRect(IN_X + 0.5, IN_Y + 0.5, IN_W - 1, IN_H - 1, IN_R - 0.5);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.10)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();

    // 4. Razor-sharp curved crystal glass top specular reflection arc
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(TUBE_X + 14, TUBE_Y + 4.5, TUBE_W - 28, 12, 999);
    const topSpec = ctx.createLinearGradient(0, TUBE_Y + 4.5, 0, TUBE_Y + 16.5);
    topSpec.addColorStop(0, isDark ? 'rgba(255, 255, 255, 0.42)' : 'rgba(255, 255, 255, 0.92)');
    topSpec.addColorStop(0.55, isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.34)');
    topSpec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topSpec;
    ctx.fill();

    // Subtle crisp lower refractive bounce glint
    ctx.beginPath();
    ctx.roundRect(TUBE_X + 26, TUBE_Y + TUBE_H - 6, TUBE_W - 52, 3, 999);
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.72)';
    ctx.fill();
    ctx.restore();
  }
}

if (!customElements.get('pg-liquid-mercury-volume-tube')) {
  customElements.define('pg-liquid-mercury-volume-tube', PgLiquidMercuryVolumeTube);
}
