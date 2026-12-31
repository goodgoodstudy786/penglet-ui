const PLANE_W = 264;
const PLANE_H = 114;
const DEFAULT_HEX = '#4F46E5';

const PRESET_SWATCHES = [
  { hex: '#2563EB', name: 'Klein Blue' },
  { hex: '#10B981', name: 'Emerald' },
  { hex: '#7C3AED', name: 'Violet' },
  { hex: '#E11D48', name: 'Rose Berry' },
  { hex: '#F59E0B', name: 'Amber Gold' }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function normalizeHex(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned.split('').map((c) => c + c).join('').toUpperCase()}`;
  }
  return null;
}

function hexToHsv(hex) {
  const clean = (normalizeHex(hex) || DEFAULT_HEX).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d > 1e-6) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max <= 1e-6 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToHex(h, s, v) {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hh < 60) { r = c; g = x; }
  else if (hh < 120) { r = x; g = c; }
  else if (hh < 180) { g = c; b = x; }
  else if (hh < 240) { g = x; b = c; }
  else if (hh < 300) { r = x; b = c; }
  else { r = c; b = x; }

  const toHex = (n) => Math.round(clamp((n + m) * 255, 0, 255)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
  document.body.append(ta);
  ta.select();
  try {
    return document.execCommand('copy');
  } finally {
    ta.remove();
  }
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 292px;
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

    .card {
      width: 100%;
      padding: 13px 14px 13px;
      border-radius: 18px;
      background: var(--pg-tsp-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 100%));
      border: 1px solid var(--pg-tsp-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        0 2px 5px var(--pg-tsp-shadow-sm, rgba(15, 23, 42, 0.045)),
        0 14px 30px -12px var(--pg-tsp-shadow, rgba(15, 23, 42, 0.14)),
        inset 0 1px 0 var(--pg-tsp-spec, rgba(255, 255, 255, 0.94));
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    /* 2D Saturation/Value High-DPR Canvas Plane */
    .plane-wrap {
      position: relative;
      width: 100%;
      height: 114px;
      border-radius: 12px;
      overflow: hidden;
      cursor: crosshair;
      touch-action: none;
      box-shadow:
        inset 0 0 0 1px var(--pg-tsp-plane-ring, rgba(15, 23, 42, 0.10)),
        0 2px 6px var(--pg-tsp-shadow-sm, rgba(15, 23, 42, 0.06));
    }

    .plane-canvas {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: inherit;
    }

    /* Dual-ring precision crosshair reticle */
    .reticle {
      position: absolute;
      top: 0;
      left: 0;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 2.5px solid #FFFFFF;
      box-shadow:
        0 0 0 1px rgba(15, 23, 42, 0.34),
        0 3px 8px rgba(15, 23, 42, 0.36),
        inset 0 0 0 1px rgba(15, 23, 42, 0.18);
      transform: translate(-50%, -50%);
      pointer-events: none;
      transition: transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      will-change: left, top;
    }

    .plane-wrap.is-dragging .reticle {
      transform: translate(-50%, -50%) scale(1.18);
    }

    /* 360° Full-Spectrum Rainbow Hue Rail */
    .hue-track {
      position: relative;
      width: 100%;
      height: 18px;
      display: flex;
      align-items: center;
      cursor: pointer;
      touch-action: none;
    }

    .hue-bar {
      width: 100%;
      height: 11px;
      border-radius: 999px;
      background: linear-gradient(
        90deg,
        #FF0000 0%,
        #FFFF00 16.67%,
        #00FF00 33.33%,
        #00FFFF 50%,
        #0000FF 66.67%,
        #FF00FF 83.33%,
        #FF0000 100%
      );
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.10),
        inset 0 1px 2px rgba(15, 23, 42, 0.12);
    }

    .hue-thumb {
      position: absolute;
      top: 50%;
      left: 0;
      appearance: none;
      width: 18px;
      height: 18px;
      padding: 0;
      margin: 0;
      border-radius: 50%;
      border: 2.5px solid #FFFFFF;
      background: #4F46E5;
      box-shadow:
        0 0 0 1px rgba(15, 23, 42, 0.22),
        0 3px 8px rgba(15, 23, 42, 0.28);
      transform: translate(-50%, -50%);
      cursor: grab;
      touch-action: none;
      transition: transform 130ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 130ms ease;
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }

    .hue-thumb:hover {
      transform: translate(-50%, -50%) scale(1.08);
    }

    .hue-thumb.is-dragging,
    .hue-thumb:focus-visible {
      transform: translate(-50%, -50%) scale(1.14);
      box-shadow:
        0 0 0 2.5px rgba(79, 70, 229, 0.34),
        0 4px 10px rgba(15, 23, 42, 0.34);
    }

    .hue-thumb.is-dragging {
      cursor: grabbing;
    }

    /* Bottom Control Dock: Swatch + Copyable HEX Pill + 5 Gemstone Presets */
    .dock {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 2px;
    }

    .readout-group {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .swatch-preview {
      width: 24px;
      height: 24px;
      border-radius: 8px;
      background: #4F46E5;
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.14),
        inset 0 1px 0 rgba(255, 255, 255, 0.35),
        0 2px 6px -1px rgba(15, 23, 42, 0.16);
      flex-shrink: 0;
    }

    .hex-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      height: 26px;
      min-width: 82px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1px solid var(--pg-tsp-hex-border, rgba(23, 23, 23, 0.095));
      background: var(--pg-tsp-hex-bg, #F4F3EF);
      color: var(--pg-tsp-ink, #171717);
      font-family: var(--font-mono, ui-monospace, "SFMono-Regular", Menlo, monospace);
      font-size: 11.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.01em;
      cursor: pointer;
      transition:
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease,
        transform 130ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hex-btn:hover {
      background: var(--pg-tsp-hex-hover, #ECEAE4);
      border-color: var(--pg-tsp-hex-border-hover, rgba(23, 23, 23, 0.2));
    }

    .hex-btn:active {
      transform: scale(0.95);
    }

    .hex-btn:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: 2px;
    }

    .hex-btn.is-copied {
      background: rgba(16, 185, 129, 0.13);
      border-color: rgba(16, 185, 129, 0.38);
      color: var(--pg-tsp-copied-ink, #059669);
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-weight: 620;
      letter-spacing: -0.01em;
    }

    .hex-check {
      display: none;
      color: #10B981;
    }

    .hex-btn.is-copied .hex-check {
      display: inline-flex;
    }

    /* 5 Gemstone Quick-Preset Dots */
    .presets {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .presets[hidden] {
      display: none;
    }

    .gem-btn {
      position: relative;
      appearance: none;
      width: 18px;
      height: 18px;
      padding: 0;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.72);
      background: var(--gem, #2563EB);
      box-shadow:
        0 0 0 1px rgba(15, 23, 42, 0.12),
        0 2px 5px rgba(15, 23, 42, 0.16),
        inset 0 1.5px 2px rgba(255, 255, 255, 0.42);
      cursor: pointer;
      transition:
        transform 170ms cubic-bezier(0.22, 1.3, 0.36, 1),
        box-shadow 170ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .gem-btn:hover {
      transform: scale(1.18);
    }

    .gem-btn:active {
      transform: scale(0.92);
    }

    .gem-btn[aria-pressed="true"] {
      transform: scale(1.12);
      box-shadow:
        0 0 0 2px var(--pg-tsp-ring-gap, #FFFFFF),
        0 0 0 3.5px var(--gem, #2563EB),
        inset 0 1.5px 2px rgba(255, 255, 255, 0.45);
    }

    .gem-btn:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .reticle,
      .hue-thumb,
      .gem-btn,
      .hex-btn {
        transition-duration: 80ms;
      }
    }
  </style>

  <div class="card">
    <div class="plane-wrap slider-track" id="plane-wrap" role="slider" aria-label="Color saturation and brightness">
      <canvas class="plane-canvas" id="plane-canvas"></canvas>
      <span class="reticle" id="reticle" aria-hidden="true"></span>
    </div>

    <div class="hue-track slider-track" id="hue-track">
      <div class="hue-bar" aria-hidden="true"></div>
      <button type="button" class="hue-thumb drag-handle" id="hue-thumb" role="slider" aria-label="Hue angle" aria-valuemin="0" aria-valuemax="360" aria-valuenow="243"></button>
    </div>

    <div class="dock">
      <div class="readout-group">
        <span class="swatch-preview" id="swatch-preview" aria-hidden="true"></span>
        <button type="button" class="hex-btn" id="hex-btn" title="Copy HEX color">
          <span class="hex-check" aria-hidden="true">
            <svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
          <span id="hex-label">#4F46E5</span>
        </button>
      </div>

      <div class="presets" id="presets" role="group" aria-label="Gemstone color presets"></div>
    </div>
  </div>
`;

export class PgTactileSpectrumPicker extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'show-presets'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._planeWrap = this.shadowRoot.getElementById('plane-wrap');
    this._canvas = this.shadowRoot.getElementById('plane-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._reticle = this.shadowRoot.getElementById('reticle');
    this._hueTrack = this.shadowRoot.getElementById('hue-track');
    this._hueThumb = this.shadowRoot.getElementById('hue-thumb');
    this._swatch = this.shadowRoot.getElementById('swatch-preview');
    this._hexBtn = this.shadowRoot.getElementById('hex-btn');
    this._hexLabel = this.shadowRoot.getElementById('hex-label');
    this._presetsWrap = this.shadowRoot.getElementById('presets');

    const initHsv = hexToHsv(DEFAULT_HEX);
    this._h = initHsv.h;
    this._s = initHsv.s;
    this._v = initHsv.v;
    this._dpr = 2;
    this._dragMode = null;
    this._animRaf = 0;
    this._copyTimer = 0;
    this._gemBtns = [];

    this._buildPresets();

    this._onPlaneDown = this._onPlaneDown.bind(this);
    this._onHueDown = this._onHueDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onHueKeyDown = this._onHueKeyDown.bind(this);
    this._onCopyHex = this._onCopyHex.bind(this);
  }

  _buildPresets() {
    const frag = document.createDocumentFragment();
    for (const preset of PRESET_SWATCHES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gem-btn';
      btn.style.setProperty('--gem', preset.hex);
      btn.dataset.hex = preset.hex;
      btn.setAttribute('aria-label', `${preset.name} ${preset.hex}`);
      btn.setAttribute('aria-pressed', 'false');
      btn.title = `${preset.name} (${preset.hex})`;
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        this._animateToHex(preset.hex, true);
      });
      frag.append(btn);
      this._gemBtns.push(btn);
    }
    this._presetsWrap.append(frag);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._planeWrap.addEventListener('pointerdown', this._onPlaneDown);
    this._hueTrack.addEventListener('pointerdown', this._onHueDown);
    this._hueThumb.addEventListener('keydown', this._onHueKeyDown);
    this._hexBtn.addEventListener('click', this._onCopyHex);
    this._render();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    clearTimeout(this._copyTimer);
    this._planeWrap.removeEventListener('pointerdown', this._onPlaneDown);
    this._hueTrack.removeEventListener('pointerdown', this._onHueDown);
    this._hueThumb.removeEventListener('keydown', this._onHueKeyDown);
    this._hexBtn.removeEventListener('click', this._onCopyHex);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value' && newVal) {
      const norm = normalizeHex(newVal);
      if (norm && norm !== this._currentHex()) {
        const next = hexToHsv(norm);
        this._h = next.h;
        this._s = next.s;
        this._v = next.v;
        if (this.isConnected) this._render();
      }
    } else if (name === 'show-presets') {
      this._syncPresetsVisibility();
    }
  }

  _syncFromAttributes() {
    const attrHex = normalizeHex(this.getAttribute('value'));
    if (attrHex) {
      const hsv = hexToHsv(attrHex);
      this._h = hsv.h;
      this._s = hsv.s;
      this._v = hsv.v;
    }
    this._syncPresetsVisibility();
  }

  _syncPresetsVisibility() {
    const raw = this.getAttribute('show-presets');
    const show = raw === null || raw !== 'false';
    this._presetsWrap.hidden = !show;
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _currentHex() {
    return hsvToHex(this._h, this._s, this._v);
  }

  reset() {
    this._animateToHex(DEFAULT_HEX, false);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(PLANE_W * dpr);
    this._canvas.height = Math.round(PLANE_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawPlane() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    const ctx = this._ctx;
    const pureHue = hsvToHex(this._h, 1, 1);

    ctx.clearRect(0, 0, PLANE_W, PLANE_H);

    // Base pure hue fill
    ctx.fillStyle = pureHue;
    ctx.fillRect(0, 0, PLANE_W, PLANE_H);

    // Horizontal white → transparent saturation sweep
    const whiteGrad = ctx.createLinearGradient(0, 0, PLANE_W, 0);
    whiteGrad.addColorStop(0, '#FFFFFF');
    whiteGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, PLANE_W, PLANE_H);

    // Vertical transparent → black value sweep
    const blackGrad = ctx.createLinearGradient(0, 0, 0, PLANE_H);
    blackGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    blackGrad.addColorStop(1, '#000000');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, PLANE_W, PLANE_H);
  }

  _render() {
    this._drawPlane();

    const hex = this._currentHex();
    const pureHueHex = hsvToHex(this._h, 1, 1);
    const xPct = clamp(this._s, 0, 1) * 100;
    const yPct = (1 - clamp(this._v, 0, 1)) * 100;
    const huePct = clamp((((this._h % 360) + 360) % 360) / 360, 0, 1) * 100;

    this._reticle.style.left = `${xPct.toFixed(2)}%`;
    this._reticle.style.top = `${yPct.toFixed(2)}%`;
    this._reticle.style.background = hex;

    this._hueThumb.style.left = `${huePct.toFixed(2)}%`;
    this._hueThumb.style.background = pureHueHex;
    this._hueThumb.setAttribute('aria-valuenow', String(Math.round(((this._h % 360) + 360) % 360)));

    this._swatch.style.background = hex;
    if (!this._hexBtn.classList.contains('is-copied')) {
      this._hexLabel.textContent = hex;
    }

    for (const btn of this._gemBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.hex === hex));
    }
  }

  _animateToHex(targetHex, emit = true) {
    const norm = normalizeHex(targetHex);
    if (!norm) return;
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;

    const target = hexToHsv(norm);
    if (this._prefersReducedMotion() || !this.isConnected) {
      this._h = target.h;
      this._s = target.s;
      this._v = target.v;
      this._render();
      if (emit) this._emitChange();
      return;
    }

    const startH = this._h;
    const startS = this._s;
    const startV = this._v;
    // Shortest circular hue arc
    let deltaH = ((target.h - startH + 540) % 360) - 180;
    if (Math.abs(deltaH) < 0.01) deltaH = 0;

    const startTs = performance.now();
    const duration = 340;

    const step = (now) => {
      const t = Math.min(1, (now - startTs) / duration);
      // Smooth spring-like cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      this._h = ((startH + deltaH * eased) % 360 + 360) % 360;
      this._s = startS + (target.s - startS) * eased;
      this._v = startV + (target.v - startV) * eased;
      this._render();

      if (t < 1) {
        this._animRaf = requestAnimationFrame(step);
      } else {
        this._animRaf = 0;
        this._h = target.h;
        this._s = target.s;
        this._v = target.v;
        this._render();
        if (emit) this._emitChange();
      }
    };

    this._animRaf = requestAnimationFrame(step);
  }

  _updateFromPlane(clientX, clientY) {
    const rect = this._planeWrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this._s = clamp((clientX - rect.left) / rect.width, 0, 1);
    this._v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    this._render();
  }

  _updateFromHue(clientX) {
    const rect = this._hueTrack.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    this._h = ratio * 359.9;
    this._render();
  }

  _onPlaneDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._dragMode = 'plane';
    this._planeWrap.classList.add('is-dragging');
    try {
      this._planeWrap.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }
    this._updateFromPlane(event.clientX, event.clientY);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onHueDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._dragMode = 'hue';
    this._hueThumb.classList.add('is-dragging');
    this._hueThumb.focus({ preventScroll: true });
    try {
      this._hueTrack.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }
    this._updateFromHue(event.clientX);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(event) {
    if (this._dragMode === 'plane') {
      this._updateFromPlane(event.clientX, event.clientY);
    } else if (this._dragMode === 'hue') {
      this._updateFromHue(event.clientX);
    }
  }

  _onPointerUp() {
    if (!this._dragMode) return;
    this._dragMode = null;
    this._planeWrap.classList.remove('is-dragging');
    this._hueThumb.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._emitChange();
  }

  _onHueKeyDown(event) {
    const step = event.shiftKey ? 15 : 4;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      this._h = (this._h - step + 360) % 360;
      this._render();
      this._emitChange();
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      this._h = (this._h + step) % 360;
      this._render();
      this._emitChange();
    }
  }

  async _onCopyHex(event) {
    event.stopPropagation();
    const hex = this._currentHex();
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
        ok = true;
      } else {
        ok = legacyCopy(hex);
      }
    } catch {
      ok = legacyCopy(hex);
    }

    if (ok) {
      clearTimeout(this._copyTimer);
      this._hexBtn.classList.add('is-copied');
      this._hexLabel.textContent = 'Copied';
      this.dispatchEvent(new CustomEvent('pg-color-copy', {
        bubbles: true,
        composed: true,
        detail: { hex }
      }));
      this._copyTimer = setTimeout(() => {
        this._hexBtn.classList.remove('is-copied');
        this._hexLabel.textContent = this._currentHex();
      }, 1400);
    }
  }

  _emitChange() {
    const hex = this._currentHex();
    this.dispatchEvent(new CustomEvent('pg-color-change', {
      bubbles: true,
      composed: true,
      detail: {
        hex,
        h: Math.round(this._h),
        s: Math.round(this._s * 100),
        v: Math.round(this._v * 100)
      }
    }));
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'value', value: hex }
    }));
  }
}

if (!customElements.get('pg-tactile-spectrum-picker')) {
  customElements.define('pg-tactile-spectrum-picker', PgTactileSpectrumPicker);
}
