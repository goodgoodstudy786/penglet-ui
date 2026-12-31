const RULER_W = 268;
const RULER_H = 64;
const TICK_SPACING = 9; // px per minor tick

// Strictly pure monochrome reticle colors
const HUES = {
  crimson: {
    id: 'crimson',
    primary: '#EF4444',
    bright: '#FF2E2E',
    rgb: '239, 68, 68',
    brightRgb: '255, 46, 46'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: '6, 182, 212',
    brightRgb: '34, 211, 238'
  },
  white: {
    id: 'white',
    primary: '#D4D4D8',
    bright: '#FFFFFF',
    rgb: '212, 212, 216',
    brightRgb: '255, 255, 255'
  }
};

const F_STOPS = [1.2, 1.4, 1.8, 2.0, 2.8, 4.0, 5.6, 8.0, 11, 16];

const MODE_CONFIG = {
  aperture: {
    id: 'aperture',
    label: 'Aperture',
    minTick: 0,
    maxTick: (F_STOPS.length - 1) * 4, // 36 ticks, 4 per f-stop
    majorEvery: 4,
    defaultTick: 8, // f/1.8
    format(tick) {
      const stopPos = clamp(tick / 4, 0, F_STOPS.length - 1);
      const lo = Math.floor(stopPos);
      const hi = Math.min(F_STOPS.length - 1, lo + 1);
      const frac = stopPos - lo;
      const val = F_STOPS[lo] + (F_STOPS[hi] - F_STOPS[lo]) * frac;
      return val >= 10 ? `f/${Math.round(val)}` : `f/${val.toFixed(1)}`;
    },
    majorLabel(tick) {
      const idx = Math.round(tick / 4);
      const v = F_STOPS[idx];
      if (v === undefined) return '';
      return v >= 10 ? `${v}` : v.toFixed(1);
    }
  },
  zoom: {
    id: 'zoom',
    label: 'Zoom',
    minTick: 5, // 0.5x
    maxTick: 100, // 10.0x
    majorEvery: 5,
    defaultTick: 24, // 2.4x
    format(tick) {
      return `${(tick / 10).toFixed(1)}×`;
    },
    majorLabel(tick) {
      const v = tick / 10;
      return Number.isInteger(v) ? `${v}×` : `${v.toFixed(1)}`;
    }
  },
  exposure: {
    id: 'exposure',
    label: 'Exposure',
    minTick: -30, // -3.0 EV
    maxTick: 30, // +3.0 EV
    majorEvery: 5,
    defaultTick: 3, // +0.3 EV
    format(tick) {
      const ev = tick / 10;
      const sign = ev > 0.04 ? '+' : ev < -0.04 ? '−' : '';
      return `${sign}${Math.abs(ev).toFixed(1)} EV`;
    },
    majorLabel(tick) {
      if (tick === 0) return '0';
      const ev = tick / 10;
      return `${ev > 0 ? '+' : '−'}${Number.isInteger(ev) ? Math.abs(ev) : Math.abs(ev).toFixed(1)}`;
    }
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
      width: 312px;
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
      width: 312px;
      max-width: 100%;
      height: 206px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }

    .card-wrap {
      position: relative;
      width: 296px;
      height: 160px;
    }

    /* Localized pure monochrome glow right beneath center laser reticle */
    .card-aura {
      position: absolute;
      left: 50%;
      bottom: -12px;
      width: 132px;
      height: 30px;
      border-radius: 50%;
      transform: translateX(-50%);
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 255, 46, 46), calc(0.52 + 0.28 * var(--active-glow, 0))) 0%,
        rgba(var(--hue-rgb, 239, 68, 68), 0.16) 56%,
        transparent 80%
      );
      filter: blur(15px);
      pointer-events: none;
    }

    /* 296x160px Matte Gunmetal-Obsidian Precision HUD Card (r=24px) */
    .card {
      position: relative;
      width: 296px;
      height: 160px;
      padding: 15px 14px 12px;
      border-radius: 24px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.007) 0px,
          rgba(255, 255, 255, 0.007) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(164deg, #1B1B1F 0%, #111114 54%, #09090B 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -1px 0 rgba(255, 255, 255, 0.05),
        0 20px 36px -16px rgba(0, 0, 0, 0.80);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F4F4F5;
    }

    /* Restrained localized subsurface reticle bounce at bottom center */
    .reticle-ambient {
      position: absolute;
      left: 50%;
      bottom: -8px;
      width: 120px;
      height: 54px;
      transform: translateX(-50%);
      background: radial-gradient(
        ellipse at 50% 90%,
        rgba(var(--hue-bright, 255, 46, 46), calc(0.28 + 0.22 * var(--active-glow, 0))) 0%,
        rgba(var(--hue-rgb, 239, 68, 68), 0.08) 52%,
        transparent 80%
      );
      pointer-events: none;
    }

    /* Top HUD Header Row */
    .hud-top {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .mode-pills {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.42);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.65);
    }

    .mode-pill {
      appearance: none;
      border: 0;
      height: 22px;
      padding: 0 7px;
      border-radius: 7px;
      background: transparent;
      color: rgba(212, 212, 216, 0.48);
      font-family: inherit;
      font-size: 9.5px;
      font-weight: 620;
      letter-spacing: 0.01em;
      cursor: pointer;
      outline: none;
      transition: background-color 180ms ease, color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .mode-pill:hover {
      color: rgba(244, 244, 245, 0.82);
    }

    .mode-pill.is-active {
      background: linear-gradient(180deg, #2D2D33 0%, #1F1F24 100%);
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        0 1px 4px rgba(0, 0, 0, 0.55);
    }

    .mode-pill:focus-visible {
      outline: 1.5px solid rgba(255, 255, 255, 0.72);
    }

    .readout {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 19px;
      font-weight: 720;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      color: #FFFFFF;
      line-height: 1;
      white-space: nowrap;
      text-shadow: 0 0 14px rgba(var(--hue-bright, 255, 46, 46), calc(0.24 + 0.34 * var(--active-glow, 0)));
    }

    /* Recessed Precision Optical Vernier Track */
    .ruler-well {
      position: relative;
      z-index: 3;
      width: 268px;
      height: 64px;
      border-radius: 13px;
      background: linear-gradient(180deg, #070709 0%, #0E0E11 100%);
      border: 1px solid rgba(255, 255, 255, 0.075);
      box-shadow:
        inset 0 3px 8px rgba(0, 0, 0, 0.88),
        inset 0 -1px 0 rgba(255, 255, 255, 0.06);
      overflow: hidden;
      touch-action: none;
    }

    .ruler-canvas {
      display: block;
      width: 268px;
      height: 64px;
      cursor: grab;
      outline: none;
    }

    .ruler-canvas.is-dragging {
      cursor: grabbing;
    }

    .ruler-canvas:focus-visible {
      outline: 1.5px solid rgba(var(--hue-bright, 255, 46, 46), 0.75);
      outline-offset: -2px;
      border-radius: 12px;
    }

    /* Bottom 4 Pure Monochrome Pointer Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lpor-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lpor-dots-border, rgba(23, 23, 23, 0.085));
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
        inset 0 1px 1px rgba(255, 255, 255, 0.42),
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
        0 0 0 2px var(--pg-lpor-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #EF4444),
        0 0 10px var(--dot-c, #EF4444);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #EF4444);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .mode-pill,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="reticle-ambient" aria-hidden="true"></div>

        <div class="hud-top">
          <div class="mode-pills" role="tablist" aria-label="Optical HUD mode">
            <button type="button" class="mode-pill is-active" role="tab" aria-selected="true" data-mode="aperture">Aperture</button>
            <button type="button" class="mode-pill" role="tab" aria-selected="false" data-mode="zoom">Zoom</button>
            <button type="button" class="mode-pill" role="tab" aria-selected="false" data-mode="exposure">Exposure</button>
          </div>
          <span class="readout" id="readout" aria-live="polite">f/1.8</span>
        </div>

        <div class="ruler-well" id="ruler-well">
          <canvas class="ruler-canvas slider-track" id="ruler-canvas" role="slider" tabindex="0" aria-label="Optical precision ruler" aria-valuemin="0" aria-valuemax="36" aria-valuenow="8" aria-valuetext="f/1.8"></canvas>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Laser pointer color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="crimson" aria-label="Leica Red" style="background:#EF4444;--dot-c:#EF4444"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber" style="background:#F59E0B;--dot-c:#F59E0B"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Ice Cyan" style="background:#22D3EE;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="white" aria-label="Pure White" style="background:#E4E4E7;--dot-c:#A1A1AA"></button>
    </div>
  </div>
`;

export class PgLeicaPrecisionOpticalRuler extends HTMLElement {
  static get observedAttributes() {
    return ['mode', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._readout = this.shadowRoot.getElementById('readout');
    this._well = this.shadowRoot.getElementById('ruler-well');
    this._canvas = this.shadowRoot.getElementById('ruler-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._modeBtns = [...this.shadowRoot.querySelectorAll('.mode-pill')];
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._mode = 'aperture';
    this._hue = 'crimson';
    this._modeValues = {
      aperture: MODE_CONFIG.aperture.defaultTick,
      zoom: MODE_CONFIG.zoom.defaultTick,
      exposure: MODE_CONFIG.exposure.defaultTick
    };

    this._pos = MODE_CONFIG.aperture.defaultTick;
    this._vel = 0; // ticks/sec
    this._dragging = false;
    this._lastDragX = 0;
    this._lastDragT = 0;
    this._activeGlow = 0;
    this._snapTarget = null;
    this._raf = 0;
    this._lastTs = 0;

    this._onDown = this._onDown.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onUp = this._onUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyTokens();
    this._updateReadout();
    this._drawRuler();

    this._canvas.addEventListener('pointerdown', this._onDown);
    this._canvas.addEventListener('keydown', this._onKeyDown);
    this._well.addEventListener('wheel', this._onWheel, { passive: false });

    this._modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.mode;
        if (m && MODE_CONFIG[m]) {
          this._setMode(m, true);
        }
      });
    });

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
    this._canvas.removeEventListener('pointerdown', this._onDown);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    this._well.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);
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
    this._canvas.width = Math.round(RULER_W * dpr);
    this._canvas.height = Math.round(RULER_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _cfg() {
    return MODE_CONFIG[this._mode] || MODE_CONFIG.aperture;
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }
    const rawMode = String(this.getAttribute('mode') || '').trim().toLowerCase();
    if (MODE_CONFIG[rawMode] && rawMode !== this._mode) {
      this._setMode(rawMode, false);
    }
    this._applyTokens();
    this._updateReadout();
    this._drawRuler();
  }

  reset() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._mode = 'aperture';
    this._hue = 'crimson';
    this._modeValues = {
      aperture: MODE_CONFIG.aperture.defaultTick,
      zoom: MODE_CONFIG.zoom.defaultTick,
      exposure: MODE_CONFIG.exposure.defaultTick
    };
    this._pos = this._modeValues.aperture;
    this._vel = 0;
    this._activeGlow = 0;
    this._snapTarget = null;
    this._applyTokens();
    this._updateReadout();
    this._drawRuler();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    this._drawRuler();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _setMode(modeId, emit = true) {
    if (!MODE_CONFIG[modeId]) return;
    this._modeValues[this._mode] = this._pos;
    this._mode = modeId;
    this._pos = this._modeValues[modeId];
    this._vel = 0;
    this._snapTarget = null;
    this._applyTokens();
    this._updateReadout();
    this._drawRuler();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'mode', value: modeId }
      }));
      this._emitChange();
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.crimson;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--active-glow', this._activeGlow.toFixed(3));

    this._modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === this._mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _updateReadout() {
    const cfg = this._cfg();
    const formatted = cfg.format(this._pos);
    this._readout.textContent = formatted;
    this._canvas.setAttribute('aria-valuemin', String(cfg.minTick));
    this._canvas.setAttribute('aria-valuemax', String(cfg.maxTick));
    this._canvas.setAttribute('aria-valuenow', String(Math.round(this._pos)));
    this._canvas.setAttribute('aria-valuetext', formatted);
  }

  _emitChange() {
    const cfg = this._cfg();
    this.dispatchEvent(new CustomEvent('pg-ruler-change', {
      bubbles: true,
      composed: true,
      detail: {
        mode: this._mode,
        value: cfg.format(this._pos),
        tick: Math.round(this._pos),
        hue: this._hue
      }
    }));
  }

  _pxPerTickScaled() {
    const rect = this._canvas.getBoundingClientRect();
    const scale = rect.width ? rect.width / RULER_W : 1;
    return TICK_SPACING * scale;
  }

  _onDown(e) {
    e.preventDefault();
    this._canvas.focus({ preventScroll: true });
    this._dragging = true;
    this._snapTarget = null;
    this._vel = 0;
    this._lastDragX = e.clientX;
    this._lastDragT = performance.now();
    this._canvas.classList.add('is-dragging');
    this._startLoop();

    window.addEventListener('pointermove', this._onMove);
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onUp);
  }

  _onMove(e) {
    if (!this._dragging) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - this._lastDragT) / 1000);
    const dx = e.clientX - this._lastDragX;
    const pxPerTick = this._pxPerTickScaled();
    const dTick = -dx / pxPerTick;

    const cfg = this._cfg();
    this._pos = clamp(this._pos + dTick, cfg.minTick, cfg.maxTick);
    this._modeValues[this._mode] = this._pos;

    // Smooth velocity tracker for inertial fling
    const instVel = dTick / dt;
    this._vel = this._vel * 0.45 + instVel * 0.55;

    this._lastDragX = e.clientX;
    this._lastDragT = now;
    this._updateReadout();
    this._drawRuler();
  }

  _onUp() {
    if (!this._dragging) return;
    this._dragging = false;
    this._canvas.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);

    if (this._prefersReducedMotion()) {
      const cfg = this._cfg();
      this._pos = clamp(Math.round(this._pos), cfg.minTick, cfg.maxTick);
      this._vel = 0;
      this._activeGlow = 0;
      this._updateReadout();
      this._drawRuler();
    } else {
      this._startLoop();
    }
    this._emitChange();
  }

  _onWheel(e) {
    e.preventDefault();
    const cfg = this._cfg();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const step = delta > 0 ? 1 : -1;
    const next = clamp(Math.round(this._pos) + step, cfg.minTick, cfg.maxTick);
    this._snapTarget = next;
    this._vel = 0;
    this._activeGlow = 0.85;
    if (this._prefersReducedMotion()) {
      this._pos = next;
      this._modeValues[this._mode] = next;
      this._activeGlow = 0;
      this._updateReadout();
      this._drawRuler();
    } else {
      this._startLoop();
    }
    this._emitChange();
  }

  _onKeyDown(e) {
    const cfg = this._cfg();
    let step = 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') step = 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') step = -1;
    if (!step) return;
    e.preventDefault();
    const next = clamp(Math.round(this._pos) + step, cfg.minTick, cfg.maxTick);
    this._snapTarget = next;
    this._vel = 0;
    this._activeGlow = 0.75;
    if (this._prefersReducedMotion()) {
      this._pos = next;
      this._modeValues[this._mode] = next;
      this._activeGlow = 0;
      this._updateReadout();
      this._drawRuler();
    } else {
      this._startLoop();
    }
    this._emitChange();
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = 0;
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(ts) {
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.04) : 0.016;
    this._lastTs = ts;
    const cfg = this._cfg();

    const targetGlow = this._dragging || Math.abs(this._vel) > 1.5 ? 1 : 0;
    this._activeGlow += (targetGlow - this._activeGlow) * (1 - Math.exp(-10 * dt));
    this._stage.style.setProperty('--active-glow', this._activeGlow.toFixed(3));

    if (!this._dragging) {
      if (this._snapTarget !== null) {
        const disp = this._snapTarget - this._pos;
        const acc = 240 * disp - 24 * this._vel;
        this._vel += acc * dt;
        this._pos += this._vel * dt;
        if (Math.abs(disp) < 0.012 && Math.abs(this._vel) < 0.08) {
          this._pos = this._snapTarget;
          this._vel = 0;
          this._snapTarget = null;
        }
      } else if (Math.abs(this._vel) > 0.45) {
        // Real inertial coasting friction
        this._vel *= Math.exp(-6.8 * dt);
        this._pos += this._vel * dt;
        if (this._pos <= cfg.minTick) {
          this._pos = cfg.minTick;
          this._vel = 0;
        } else if (this._pos >= cfg.maxTick) {
          this._pos = cfg.maxTick;
          this._vel = 0;
        }
      } else {
        // Gentle magnetic snap to nearest integer tick (stronger pull toward major detents)
        const nearestMinor = clamp(Math.round(this._pos), cfg.minTick, cfg.maxTick);
        const nearestMajor = clamp(Math.round(this._pos / cfg.majorEvery) * cfg.majorEvery, cfg.minTick, cfg.maxTick);
        const target = Math.abs(this._pos - nearestMajor) < 0.38 ? nearestMajor : nearestMinor;
        const disp = target - this._pos;
        if (Math.abs(disp) > 0.008) {
          this._pos += disp * (1 - Math.exp(-14 * dt));
        } else {
          this._pos = target;
          this._vel = 0;
        }
      }
      this._modeValues[this._mode] = this._pos;
      this._updateReadout();
    }

    this._drawRuler();

    const settled =
      !this._dragging &&
      this._snapTarget === null &&
      Math.abs(this._vel) < 0.05 &&
      Math.abs(this._pos - Math.round(this._pos)) < 0.008 &&
      this._activeGlow < 0.01;

    if (settled) {
      this._activeGlow = 0;
      this._stage.style.setProperty('--active-glow', '0');
      this._drawRuler();
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _drawRuler() {
    const ctx = this._ctx;
    const cfg = this._cfg();
    const h = HUES[this._hue] || HUES.crimson;
    const cx = RULER_W * 0.5;

    ctx.clearRect(0, 0, RULER_W, RULER_H);

    // 1. Subtle localized center laser ambient glow behind ticks
    const glowStrength = 0.24 + this._activeGlow * 0.24;
    const centerGlow = ctx.createRadialGradient(cx, 26, 1, cx, 26, 46);
    centerGlow.addColorStop(0, `rgba(${h.brightRgb}, ${glowStrength.toFixed(3)})`);
    centerGlow.addColorStop(0.5, `rgba(${h.rgb}, ${(glowStrength * 0.28).toFixed(3)})`);
    centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(cx - 50, 0, 100, RULER_H);

    // 2. Graduated precision metallic ticks with smooth horizontal edge feathering
    const visibleHalfTicks = Math.ceil(RULER_W / (2 * TICK_SPACING)) + 2;
    const startTick = Math.max(cfg.minTick, Math.floor(this._pos - visibleHalfTicks));
    const endTick = Math.min(cfg.maxTick, Math.ceil(this._pos + visibleHalfTicks));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';

    for (let t = startTick; t <= endTick; t++) {
      const dx = (t - this._pos) * TICK_SPACING;
      const x = cx + dx;
      const normDist = Math.abs(dx) / (RULER_W * 0.5);
      if (normDist >= 1) continue;

      // Smooth cosine edge feather into obsidian sides
      const edgeFade = Math.pow(Math.max(0, 1 - Math.pow(normDist, 1.85)), 1.35);
      const centerProx = Math.exp(-(dx * dx) / (2 * 24 * 24));

      const isMajor = t % cfg.majorEvery === 0;
      const isMid = !isMajor && cfg.majorEvery % 2 === 0 && t % (cfg.majorEvery / 2) === 0;
      const tickH = isMajor ? 22 : isMid ? 15 : 10;
      const tickTop = isMajor ? 14 : isMid ? 21 : 26;
      const baseAlpha = isMajor ? 0.88 : isMid ? 0.52 : 0.30;
      const alpha = (baseAlpha + centerProx * 0.14) * edgeFade;

      ctx.strokeStyle = `rgba(244, 244, 245, ${Math.min(1, alpha).toFixed(3)})`;
      ctx.lineWidth = isMajor ? 1.45 : 1.0;
      ctx.beginPath();
      ctx.moveTo(x, tickTop);
      ctx.lineTo(x, tickTop + tickH);
      ctx.stroke();

      if (isMajor) {
        const lbl = cfg.majorLabel(t);
        if (lbl) {
          ctx.fillStyle = `rgba(212, 212, 216, ${(0.64 * edgeFade).toFixed(3)})`;
          ctx.fillText(lbl, x, 43);
        }
      }
    }

    // 3. Surgical 2px Fixed Center Glowing Monochrome Laser Reticle Needle
    const boost = 1 + this._activeGlow * 0.55;
    ctx.save();
    ctx.shadowColor = h.bright;
    ctx.shadowBlur = 12 * boost;
    ctx.fillStyle = h.bright;
    ctx.fillRect(cx - 1, 8, 2, 34);

    // Incandescent crisp hairline core inside the 2px laser pointer
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#FFFFFF';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.fillRect(cx - 0.45, 9, 0.9, 32);

    // Precision top alignment triangle caret
    ctx.shadowColor = h.bright;
    ctx.shadowBlur = 8 * boost;
    ctx.fillStyle = h.bright;
    ctx.beginPath();
    ctx.moveTo(cx, 8);
    ctx.lineTo(cx - 3.6, 3);
    ctx.lineTo(cx + 3.6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

if (!customElements.get('pg-leica-precision-optical-ruler')) {
  customElements.define('pg-leica-precision-optical-ruler', PgLeicaPrecisionOpticalRuler);
}
