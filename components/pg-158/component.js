const CANVAS_SIZE = 184;
const CX = CANVAS_SIZE / 2;
const CY = CANVAS_SIZE / 2;
const R_OUT = 84; // Exact 168px outer lens barrel diameter
const R_KNURL_IN = 73;
const R_COLLAR_IN = 57;
const R_CHAMBER = 55;
const BLADE_COUNT = 8;
const TAU = Math.PI * 2;

const FINISHES = {
  'leica-dark': {
    barrelTop: '#34363D',
    barrelMid: '#1C1E23',
    barrelBot: '#101114',
    knurlHi: 'rgba(255, 255, 255, 0.22)',
    knurlLo: 'rgba(0, 0, 0, 0.72)',
    collarTop: '#24262C',
    collarBot: '#141519',
    collarStroke: 'rgba(255, 255, 255, 0.14)',
    tickColor: 'rgba(244, 244, 245, 0.56)',
    textColor: 'rgba(244, 244, 245, 0.78)',
    chamferHi: 'rgba(255, 255, 255, 0.32)',
    witnessColor: '#F4F4F5'
  },
  'silver-chrome': {
    barrelTop: '#F3F4F6',
    barrelMid: '#D4D7DE',
    barrelBot: '#9CA1AE',
    knurlHi: 'rgba(255, 255, 255, 0.85)',
    knurlLo: 'rgba(39, 39, 46, 0.42)',
    collarTop: '#E5E7EB',
    collarBot: '#B8BDC8',
    collarStroke: 'rgba(255, 255, 255, 0.75)',
    tickColor: 'rgba(24, 24, 27, 0.62)',
    textColor: 'rgba(24, 24, 27, 0.82)',
    chamferHi: 'rgba(255, 255, 255, 0.90)',
    witnessColor: '#18181B'
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function formatFStop(open01) {
  // Smooth optical stop mapping: 100% -> f/1.4, 45% -> f/4.0, 0% -> f/16
  const inv = clamp(1 - open01, 0, 1);
  const f = 1.4 * Math.pow(16 / 1.4, Math.pow(inv, 1.42));
  if (f >= 10) return `f/${Math.round(f)}`;
  return `f/${f.toFixed(1)}`;
}

// Evaluate cubic-bezier(0.22, 1, 0.36, 1) cleanly for snappy mechanical shutter feel
function easeOutShutter(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3.6);
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 248px;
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
      width: 248px;
      max-width: 100%;
      height: 228px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }

    .lens-wrap {
      position: relative;
      width: 184px;
      height: 184px;
      border-radius: 50%;
      cursor: grab;
      touch-action: none;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform 160ms ease;
    }

    .lens-wrap.is-dragging {
      cursor: grabbing;
    }

    .lens-wrap:focus-visible {
      outline: 2px solid #EF4444;
      outline-offset: 2px;
    }

    .lens-canvas {
      display: block;
      width: 184px;
      height: 184px;
      pointer-events: none;
    }

    /* Compact Live Aperture Telemetry Capsule (zero 4-color dots) */
    .telemetry {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 26px;
      padding: 0 11px;
      border-radius: 999px;
      background: var(--pg-mcis-pill-bg, rgba(15, 23, 42, 0.065));
      border: 1px solid var(--pg-mcis-pill-border, rgba(15, 23, 42, 0.10));
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 620;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      color: var(--pg-mcis-pill-fg, #18181B);
    }

    .leica-pip {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #EF4444;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.62);
      flex-shrink: 0;
    }

    .tel-sep {
      color: var(--pg-mcis-pill-muted, #71717A);
      opacity: 0.7;
    }

    .tel-state {
      color: var(--pg-mcis-pill-muted, #71717A);
      font-weight: 540;
    }
  </style>

  <div class="stage" id="stage">
    <div
      class="lens-wrap"
      id="lens-wrap"
      role="slider"
      tabindex="0"
      aria-label="Mechanical camera iris shutter — click to snap open or closed, drag around ring or scroll to adjust aperture"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="45"
    >
      <canvas class="lens-canvas" id="lens-canvas" aria-hidden="true"></canvas>
    </div>

    <div class="telemetry" aria-live="polite">
      <span class="leica-pip" aria-hidden="true"></span>
      <span id="tel-fstop">f/4.0</span>
      <span class="tel-sep" aria-hidden="true">·</span>
      <span class="tel-state" id="tel-state">45% Open</span>
    </div>
  </div>
`;

export class PgMechanicalCameraIrisShutter extends HTMLElement {
  static get observedAttributes() {
    return ['aperture', 'finish'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._lensWrap = this.shadowRoot.getElementById('lens-wrap');
    this._canvas = this.shadowRoot.getElementById('lens-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._telFstop = this.shadowRoot.getElementById('tel-fstop');
    this._telState = this.shadowRoot.getElementById('tel-state');

    this._aperture = 45; // 0..100 integer
    this._curOpen = 0.45; // 0..1 continuous visual state
    this._finish = 'leica-dark';

    this._animRaf = 0;
    this._dragging = false;
    this._pointerId = null;
    this._startAngle = 0;
    this._lastAngle = 0;
    this._startX = 0;
    this._startY = 0;
    this._moved = false;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes(false);
    this._updateTelemetry();
    this._drawLens();

    this._lensWrap.addEventListener('pointerdown', this._onPointerDown);
    this._lensWrap.addEventListener('pointermove', this._onPointerMove);
    this._lensWrap.addEventListener('pointerup', this._onPointerUp);
    this._lensWrap.addEventListener('pointercancel', this._onPointerUp);
    this._lensWrap.addEventListener('wheel', this._onWheel, { passive: false });
    this._lensWrap.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._lensWrap.removeEventListener('pointerdown', this._onPointerDown);
    this._lensWrap.removeEventListener('pointermove', this._onPointerMove);
    this._lensWrap.removeEventListener('pointerup', this._onPointerUp);
    this._lensWrap.removeEventListener('pointercancel', this._onPointerUp);
    this._lensWrap.removeEventListener('wheel', this._onWheel);
    this._lensWrap.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes(true);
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

  _syncFromAttributes(animate) {
    const rawFinish = String(this.getAttribute('finish') || '').trim().toLowerCase();
    if (FINISHES[rawFinish]) {
      this._finish = rawFinish;
    }

    if (this.hasAttribute('aperture')) {
      const parsed = Number(this.getAttribute('aperture'));
      if (Number.isFinite(parsed)) {
        const clamped = clamp(Math.round(parsed), 0, 100);
        if (clamped !== this._aperture) {
          this._setAperture(clamped, false, animate);
          return;
        }
      }
    }

    this._updateTelemetry();
    this._drawLens();
  }

  reset() {
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._dragging = false;
    this._lensWrap.classList.remove('is-dragging');
    this._aperture = 45;
    this._curOpen = 0.45;
    this._finish = 'leica-dark';
    this._updateTelemetry();
    this._drawLens();
  }

  _updateTelemetry() {
    const fStr = formatFStop(this._curOpen);
    const pct = Math.round(clamp(this._curOpen, 0, 1) * 100);
    this._telFstop.textContent = fStr;
    if (pct <= 1) {
      this._telState.textContent = 'Locked';
    } else if (pct >= 99) {
      this._telState.textContent = 'Wide Open';
    } else {
      this._telState.textContent = `${pct}% Open`;
    }
    this._lensWrap.setAttribute('aria-valuenow', String(this._aperture));
  }

  _setAperture(nextVal, emit = true, animate = true) {
    const clamped = clamp(Math.round(nextVal), 0, 100);
    const changed = clamped !== this._aperture;
    this._aperture = clamped;

    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;

    if (!animate || this._prefersReducedMotion()) {
      this._curOpen = clamped / 100;
      this._updateTelemetry();
      this._drawLens();
    } else {
      const startOpen = this._curOpen;
      const targetOpen = clamped / 100;
      const startTime = performance.now();
      const duration = 290;

      const step = (now) => {
        const t = clamp((now - startTime) / duration, 0, 1);
        this._curOpen = startOpen + (targetOpen - startOpen) * easeOutShutter(t);
        this._updateTelemetry();
        this._drawLens();
        if (t < 1) {
          this._animRaf = requestAnimationFrame(step);
        } else {
          this._animRaf = 0;
          this._curOpen = targetOpen;
          this._updateTelemetry();
          this._drawLens();
        }
      };

      this._animRaf = requestAnimationFrame(step);
    }

    if (emit && changed) {
      this._emitParam('aperture', clamped);
      this.dispatchEvent(new CustomEvent('pg-iris-change', {
        bubbles: true,
        composed: true,
        detail: { aperture: clamped, fStop: formatFStop(clamped / 100), finish: this._finish }
      }));
    }
  }

  _pointerAngle(e) {
    const rect = this._lensWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(e.clientY - cy, e.clientX - cx);
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._startX = e.clientX;
    this._startY = e.clientY;
    this._lastAngle = this._pointerAngle(e);
    this._moved = false;
    this._lensWrap.classList.add('is-dragging');
    try {
      this._lensWrap.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  _onPointerMove(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    const dist = Math.hypot(e.clientX - this._startX, e.clientY - this._startY);
    if (dist > 6) {
      this._moved = true;
    }
    if (!this._moved) return;

    const ang = this._pointerAngle(e);
    let delta = ang - this._lastAngle;
    if (delta > Math.PI) delta -= TAU;
    if (delta < -Math.PI) delta += TAU;
    this._lastAngle = ang;

    // 145 degrees clockwise rotation smoothly opens 0% -> 100%
    const nextOpen = clamp(this._curOpen + delta / 2.4, 0, 1);
    const nextInt = Math.round(nextOpen * 100);
    const changed = nextInt !== this._aperture;
    this._curOpen = nextOpen;
    this._aperture = nextInt;
    this._updateTelemetry();
    this._drawLens();

    if (changed) {
      this._emitParam('aperture', nextInt);
    }
  }

  _onPointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    this._lensWrap.classList.remove('is-dragging');
    try {
      if (this._lensWrap.hasPointerCapture(e.pointerId)) {
        this._lensWrap.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (!this._moved) {
      // Snappy mechanical shutter click: wide-open (100% / f/1.4) <-> sealed lock (0% / f/16)
      const target = this._aperture < 85 ? 100 : 0;
      this._setAperture(target, true, true);
    } else {
      this.dispatchEvent(new CustomEvent('pg-iris-change', {
        bubbles: true,
        composed: true,
        detail: { aperture: this._aperture, fStop: formatFStop(this._curOpen), finish: this._finish }
      }));
    }
  }

  _onWheel(e) {
    e.preventDefault();
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    const dir = (e.deltaY < 0 || e.deltaX > 0) ? 1 : -1;
    const step = e.shiftKey ? 2 : 5;
    const next = clamp(this._aperture + dir * step, 0, 100);
    this._setAperture(next, true, false);
  }

  _onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._setAperture(this._aperture < 85 ? 100 : 0, true, true);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this._setAperture(Math.min(100, this._aperture + 5), true, false);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this._setAperture(Math.max(0, this._aperture - 5), true, false);
    }
  }

  _drawSingleBlade(ctx, idx, baseRot, rAp) {
    const a = baseRot + idx * (TAU / BLADE_COUNT);
    const xL = -rAp * Math.tan(Math.PI / BLADE_COUNT);
    const rMax = R_CHAMBER + 12;

    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(a);

    // Sculpted overlapping matte charcoal titanium blade path occupying y <= -rAp
    ctx.beginPath();
    ctx.moveTo(xL, -rAp);
    ctx.lineTo(rMax, -rAp);
    ctx.lineTo(rMax, -rMax);
    ctx.lineTo(-rMax, -rMax);
    ctx.lineTo(xL - 34, -rAp - 34);
    ctx.closePath();

    // Directional anodized metallic tonal variation across each of the 8 blades
    const shadeBoost = Math.sin(a + 0.9) * 10;
    const c1 = clamp(Math.round(35 + shadeBoost), 20, 56);
    const c2 = clamp(Math.round(20 + shadeBoost * 0.55), 12, 34);
    const bladeGrad = ctx.createLinearGradient(0, -rAp, 0, -rMax);
    bladeGrad.addColorStop(0, `rgb(${c1}, ${c1 + 1}, ${c1 + 5})`);
    bladeGrad.addColorStop(0.55, `rgb(${c2}, ${c2 + 1}, ${c2 + 4})`);
    bladeGrad.addColorStop(1, '#0F1013');

    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = bladeGrad;
    ctx.fill();

    // Razor-sharp 1px chamfered metallic inner edge highlight along aperture rim
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.beginPath();
    ctx.moveTo(xL, -rAp + 0.5);
    ctx.lineTo(rMax, -rAp + 0.5);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.stroke();

    // Fine bevel groove separating overlapping blades
    ctx.beginPath();
    ctx.moveTo(xL, -rAp);
    ctx.lineTo(xL - 34, -rAp - 34);
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    ctx.restore();
  }

  _drawLens() {
    const ctx = this._ctx;
    const f = FINISHES[this._finish] || FINISHES['leica-dark'];
    const open = clamp(this._curOpen, 0, 1);
    const ringRot = (open - 0.45) * 1.45;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 1. Grounded Outer Barrel Elevation Shadow & 72-Tooth Knurled Focus Ring
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.arc(CX, CY, R_OUT, 0, TAU);
    const barrelGrad = ctx.createLinearGradient(CX, CY - R_OUT, CX, CY + R_OUT);
    barrelGrad.addColorStop(0, f.barrelTop);
    barrelGrad.addColorStop(0.5, f.barrelMid);
    barrelGrad.addColorStop(1, f.barrelBot);
    ctx.fillStyle = barrelGrad;
    ctx.fill();
    ctx.restore();

    // Rotating 72-tooth radial metallic knurling around outer focus barrel
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(ringRot);
    const teeth = 72;
    for (let i = 0; i < teeth; i += 1) {
      const ang = (i / teeth) * TAU;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(cosA * (R_KNURL_IN + 1), sinA * (R_KNURL_IN + 1));
      ctx.lineTo(cosA * (R_OUT - 1), sinA * (R_OUT - 1));
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = i % 2 === 0 ? f.knurlHi : f.knurlLo;
      ctx.stroke();
    }
    // Witness notch on rotating focus ring
    ctx.beginPath();
    ctx.arc(0, -(R_KNURL_IN + 5.5), 2.1, 0, TAU);
    ctx.fillStyle = f.witnessColor;
    ctx.fill();
    ctx.restore();

    // Crisp outer rim chamfer
    ctx.beginPath();
    ctx.arc(CX, CY, R_OUT - 0.5, 0, TAU);
    ctx.lineWidth = 1;
    ctx.strokeStyle = f.chamferHi;
    ctx.stroke();

    // 2. Engraved Aperture Scale Collar (f/1.4 · f/2.8 · f/8 · f/16 + Leica Red Dot)
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R_KNURL_IN, 0, TAU);
    const collarGrad = ctx.createLinearGradient(CX, CY - R_KNURL_IN, CX, CY + R_KNURL_IN);
    collarGrad.addColorStop(0, f.collarTop);
    collarGrad.addColorStop(1, f.collarBot);
    ctx.fillStyle = collarGrad;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = f.collarStroke;
    ctx.stroke();

    // Radial micro-engraved ticks around upper scale arc
    for (let i = -8; i <= 8; i += 1) {
      const ang = -Math.PI / 2 + i * 0.145;
      if (Math.abs(i) < 1) continue; // reserve 12 o'clock for Leica Red dot
      const major = i % 4 === 0;
      const r0 = R_COLLAR_IN + 2;
      const r1 = major ? R_KNURL_IN - 4 : R_COLLAR_IN + 5.5;
      ctx.beginPath();
      ctx.moveTo(CX + Math.cos(ang) * r0, CY + Math.sin(ang) * r0);
      ctx.lineTo(CX + Math.cos(ang) * r1, CY + Math.sin(ang) * r1);
      ctx.lineWidth = major ? 1.1 : 0.7;
      ctx.strokeStyle = f.tickColor;
      ctx.stroke();
    }

    // Crisp micro-engraved f-stop markings along the lower/side collar
    ctx.font = '600 7.4px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = f.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const marks = [
      { label: 'f/1.4', ang: Math.PI * 0.72 },
      { label: 'f/2.8', ang: Math.PI * 0.58 },
      { label: 'f/8', ang: Math.PI * 0.43 },
      { label: 'f/16', ang: Math.PI * 0.28 }
    ];
    for (const m of marks) {
      const mx = CX + Math.cos(m.ang) * 65.2;
      const my = CY + Math.sin(m.ang) * 65.2;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(m.ang - Math.PI / 2);
      ctx.fillText(m.label, 0, 0);
      ctx.restore();
    }

    // Iconic Leica Red (#EF4444) Alignment Index Dot at 12 o'clock
    ctx.beginPath();
    ctx.arc(CX, CY - 65, 3.1, 0, TAU);
    ctx.fillStyle = '#EF4444';
    ctx.shadowColor = 'rgba(239, 68, 68, 0.72)';
    ctx.shadowBlur = 7;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(CX - 0.8, CY - 65.8, 0.9, 0, TAU);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fill();
    ctx.restore();

    // 3. Recessed Inner Optical Chamber (Clipped to R_CHAMBER)
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R_CHAMBER, 0, TAU);
    ctx.clip();

    // Deep sapphire-cobalt & warm amber luminous optical prism core behind the blades
    const coreGrad = ctx.createRadialGradient(CX, CY, 2, CX, CY, R_CHAMBER);
    coreGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.24 + open * 0.22).toFixed(3)})`);
    coreGrad.addColorStop(0.38, `rgba(37, 99, 235, ${(0.42 + open * 0.24).toFixed(3)})`);
    coreGrad.addColorStop(0.76, '#0B1838');
    coreGrad.addColorStop(1, '#060A17');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(CX - R_CHAMBER, CY - R_CHAMBER, R_CHAMBER * 2, R_CHAMBER * 2);

    // Subtle concentric optical prism refraction rings inside vault
    ctx.strokeStyle = `rgba(251, 191, 36, ${(0.18 + open * 0.20).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(CX, CY, 34, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = `rgba(96, 165, 250, ${(0.24 + open * 0.20).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(CX, CY, 23, 0, TAU);
    ctx.stroke();

    // Crisp Glowing Security Core Emblem + KEY · 94A2 Badge
    const badgeAlpha = clamp(0.35 + open * 0.65, 0, 1);
    ctx.save();
    ctx.globalAlpha = badgeAlpha;

    // Tiny luminous amber optical diamond above text
    ctx.fillStyle = '#FBBF24';
    ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(CX, CY - 15);
    ctx.lineTo(CX + 5, CY - 9.5);
    ctx.lineTo(CX, CY - 4);
    ctx.lineTo(CX - 5, CY - 9.5);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KEY · 94A2', CX, CY + 6.5);

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(191, 219, 254, 0.72)';
    ctx.font = '600 7.2px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('VERIFIED VAULT', CX, CY + 19);
    ctx.restore();

    // 4. Mathematically Seamless Cyclic 8-Blade Overlapping Mechanical Iris
    const rAp = open * 51.5;
    const baseRot = open * 0.68 + 0.16;

    for (let k = 0; k < BLADE_COUNT; k += 1) {
      this._drawSingleBlade(ctx, k, baseRot, rAp);
    }

    // Cyclic Escher overlap pass: restore Blade 0 cleanly ON TOP of Blade 7 (x <= 0 in Blade 0 frame)
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(baseRot);
    ctx.beginPath();
    ctx.rect(-R_CHAMBER - 16, -R_CHAMBER - 16, R_CHAMBER + 16, (R_CHAMBER + 16) * 2);
    ctx.clip();
    ctx.rotate(-baseRot);
    ctx.translate(-CX, -CY);
    this._drawSingleBlade(ctx, 0, baseRot, rAp);
    ctx.restore();

    // Inner chamber recessed shadow bevel
    const innerShadow = ctx.createRadialGradient(CX, CY, R_CHAMBER - 7, CX, CY, R_CHAMBER);
    innerShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
    innerShadow.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
    ctx.fillStyle = innerShadow;
    ctx.fillRect(CX - R_CHAMBER, CY - R_CHAMBER, R_CHAMBER * 2, R_CHAMBER * 2);

    // Subtle AR-coated front curved glass specular reflection crescent
    ctx.beginPath();
    ctx.ellipse(CX - 16, CY - 24, 30, 14, -0.45, 0, TAU);
    const glassGlint = ctx.createLinearGradient(CX - 36, CY - 38, CX + 6, CY - 8);
    glassGlint.addColorStop(0, 'rgba(255, 255, 255, 0.17)');
    glassGlint.addColorStop(0.55, 'rgba(147, 197, 253, 0.05)');
    glassGlint.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glassGlint;
    ctx.fill();

    ctx.restore();

    // Crisp inner metal retaining ring framing optical chamber
    ctx.beginPath();
    ctx.arc(CX, CY, R_CHAMBER + 0.5, 0, TAU);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(CX, CY, R_CHAMBER + 1.8, 0, TAU);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = f.chamferHi;
    ctx.stroke();
  }
}

if (!customElements.get('pg-mechanical-camera-iris-shutter')) {
  customElements.define('pg-mechanical-camera-iris-shutter', PgMechanicalCameraIrisShutter);
}
