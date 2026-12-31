const CHART_W = 266;
const CHART_H = 84;
const PAD_X = 8;
const PAD_TOP = 10;
const PAD_BOT = 10;

// Strictly pure monochrome light palettes
const HUES = {
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  cobalt: {
    id: 'cobalt',
    primary: '#2563EB',
    bright: '#3B82F6',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  crimson: {
    id: 'crimson',
    primary: '#EF4444',
    bright: '#FF2E2E',
    rgb: '239, 68, 68',
    brightRgb: '255, 46, 46'
  }
};

const DATASETS = {
  '24h': {
    id: '24h',
    summaryValue: 7840,
    summaryDelta: '+9.2%',
    summaryStamp: 'Live · 24H',
    points: [5120, 5280, 5040, 5490, 5810, 5690, 6120, 6380, 6240, 6710, 7050, 6920, 7380, 7610, 7840],
    stamps: [
      '00:00', '01:40', '03:20', '05:00', '06:40',
      '08:20', '10:00', '11:40', '13:20', '15:00',
      '16:40', '18:20', '20:00', '21:40', 'Now'
    ]
  },
  '7d': {
    id: '7d',
    summaryValue: 48920,
    summaryDelta: '+18.4%',
    summaryStamp: 'Live · Today',
    points: [34200, 35800, 34900, 37600, 39100, 38400, 41200, 40500, 43400, 42900, 45600, 44800, 47100, 48150, 48920],
    stamps: [
      'Mon AM', 'Mon PM', 'Tue AM', 'Tue PM', 'Wed AM',
      'Wed PM', 'Thu AM', 'Thu PM', 'Fri AM', 'Fri PM',
      'Sat AM', 'Sat PM', 'Sun AM', 'Sun PM', 'Today'
    ]
  },
  '30d': {
    id: '30d',
    summaryValue: 194650,
    summaryDelta: '+26.8%',
    summaryStamp: 'Live · 30D',
    points: [128000, 134500, 131200, 141800, 149200, 145600, 156400, 162900, 159800, 171200, 176800, 174100, 184900, 190200, 194650],
    stamps: [
      'Day 02', 'Day 04', 'Day 06', 'Day 08', 'Day 10',
      'Day 12', 'Day 14', 'Day 16', 'Day 18', 'Day 20',
      'Day 22', 'Day 24', 'Day 26', 'Day 28', 'Day 30'
    ]
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function formatUsd(val) {
  return `$${Math.round(val).toLocaleString('en-US')}`;
}

function normalizePoints(points) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);
  return points.map((p) => (p - min) / span);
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
      height: 238px;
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
      height: 192px;
    }

    /* Restrained pure monochrome bottom cast aura */
    .card-aura {
      position: absolute;
      left: 24px;
      right: 24px;
      bottom: -13px;
      height: 34px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 52, 211, 153), 0.46) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), 0.18) 55%,
        transparent 78%
      );
      filter: blur(16px);
      pointer-events: none;
      transition: background 260ms ease;
    }

    /* 296x192px Deep Neutral Obsidian Data Card (r=24px) */
    .card {
      position: relative;
      width: 296px;
      height: 192px;
      padding: 15px 15px 12px;
      border-radius: 24px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.006) 0px,
          rgba(255, 255, 255, 0.006) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(162deg, #17171B 0%, #0D0D10 56%, #070709 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.20),
        inset 0 -1px 0 rgba(var(--hue-bright, 52, 211, 153), 0.24),
        0 20px 36px -16px rgba(0, 0, 0, 0.80),
        0 8px 24px -10px rgba(var(--hue-rgb, 16, 185, 129), 0.28);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F4F4F5;
      transition: box-shadow 260ms ease;
    }

    /* Restrained pure monochrome bottom edge glow */
    .subsurface {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        88% 60% at 50% 106%,
        rgba(var(--hue-bright, 52, 211, 153), 0.26) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), 0.09) 46%,
        transparent 76%
      );
      transition: background 260ms ease;
    }

    /* Top KPI Header */
    .top-bar {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .metric-col {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .meta-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .metric-label {
      font-size: 11.5px;
      font-weight: 620;
      color: rgba(244, 244, 245, 0.82);
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .stamp {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 600;
      color: rgba(212, 212, 216, 0.48);
      letter-spacing: 0.02em;
      white-space: nowrap;
    }

    .value-row {
      display: inline-flex;
      align-items: baseline;
      gap: 7px;
    }

    .metric-value {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 21px;
      font-weight: 760;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      color: #FFFFFF;
      line-height: 1.05;
      text-shadow: 0 0 14px rgba(var(--hue-bright, 52, 211, 153), 0.34);
    }

    .delta-pill {
      display: inline-flex;
      align-items: center;
      height: 18px;
      padding: 0 6px;
      border-radius: 999px;
      background: rgba(var(--hue-rgb, 16, 185, 129), 0.16);
      border: 1px solid rgba(var(--hue-bright, 52, 211, 153), 0.38);
      color: var(--hue-bright-hex, #34D399);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* Compact Milled Timeframe Switcher (24H / 7D / 30D) */
    .range-pills {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border-radius: 9px;
      background: rgba(0, 0, 0, 0.44);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.65);
      flex-shrink: 0;
    }

    .range-btn {
      appearance: none;
      border: 0;
      height: 20px;
      padding: 0 6px;
      border-radius: 6px;
      background: transparent;
      color: rgba(212, 212, 216, 0.48);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 660;
      cursor: pointer;
      outline: none;
      transition: background-color 180ms ease, color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .range-btn:hover {
      color: rgba(244, 244, 245, 0.84);
    }

    .range-btn.is-active {
      background: linear-gradient(180deg, #2B2B31 0%, #1E1E23 100%);
      color: #FFFFFF;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
    }

    .range-btn:focus-visible {
      outline: 1.5px solid rgba(255, 255, 255, 0.72);
    }

    /* Scrubbable High-DPR Canvas Sparkline Area */
    .chart-wrap {
      position: relative;
      z-index: 3;
      width: 266px;
      height: 84px;
      touch-action: none;
    }

    .chart-canvas {
      display: block;
      width: 266px;
      height: 84px;
      cursor: crosshair;
      outline: none;
    }

    .chart-canvas:focus-visible {
      outline: 1.5px solid rgba(var(--hue-bright, 52, 211, 153), 0.72);
      border-radius: 8px;
    }

    /* Bottom 4 Pure Monochrome Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lssc-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lssc-dots-border, rgba(23, 23, 23, 0.085));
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
        0 0 0 2px var(--pg-lssc-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #10B981),
        0 0 10px var(--dot-c, #10B981);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #10B981);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .range-btn,
      .hue-dot,
      .card {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="subsurface" aria-hidden="true"></div>

        <div class="top-bar">
          <div class="metric-col">
            <div class="meta-row">
              <span class="metric-label">Net Revenue</span>
              <span class="stamp" id="stamp">Live · Today</span>
            </div>
            <div class="value-row">
              <span class="metric-value" id="metric-value">$48,920</span>
              <span class="delta-pill" id="delta-pill">+18.4%</span>
            </div>
          </div>

          <div class="range-pills" role="tablist" aria-label="Timeframe">
            <button type="button" class="range-btn" role="tab" aria-selected="false" data-range="24h">24H</button>
            <button type="button" class="range-btn is-active" role="tab" aria-selected="true" data-range="7d">7D</button>
            <button type="button" class="range-btn" role="tab" aria-selected="false" data-range="30d">30D</button>
          </div>
        </div>

        <div class="chart-wrap">
          <canvas class="chart-canvas" id="chart-canvas" role="img" tabindex="0" aria-label="Scrubbable net revenue sparkline"></canvas>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Curve monochrome color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="emerald" aria-label="Emerald Laser Green" style="background:#10B981;--dot-c:#10B981"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cobalt" aria-label="Klein Blue" style="background:#2563EB;--dot-c:#3B82F6"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#F59E0B"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="crimson" aria-label="Leica Red" style="background:#EF4444;--dot-c:#EF4444"></button>
    </div>
  </div>
`;

export class PgLuminousScrubSparklineCard extends HTMLElement {
  static get observedAttributes() {
    return ['range', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._stampEl = this.shadowRoot.getElementById('stamp');
    this._valueEl = this.shadowRoot.getElementById('metric-value');
    this._deltaEl = this.shadowRoot.getElementById('delta-pill');
    this._canvas = this.shadowRoot.getElementById('chart-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._rangeBtns = [...this.shadowRoot.querySelectorAll('.range-btn')];
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._range = '7d';
    this._hue = 'emerald';
    this._curNorm = normalizePoints(DATASETS['7d'].points);
    this._targetNorm = [...this._curNorm];
    this._displayVal = DATASETS['7d'].summaryValue;
    this._targetVal = DATASETS['7d'].summaryValue;

    this._scrubNormX = null; // 0..1 when scrubbing, null when resting
    this._scrubActive = false;
    this._raf = 0;
    this._lastTs = 0;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyTokens();
    this._drawChart();

    this._canvas.addEventListener('pointerdown', this._onPointerDown);
    this._canvas.addEventListener('pointermove', this._onPointerMove);
    this._canvas.addEventListener('pointerleave', this._onPointerLeave);
    this._canvas.addEventListener('pointerup', this._onPointerLeave);
    this._canvas.addEventListener('pointercancel', this._onPointerLeave);

    this._rangeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = btn.dataset.range;
        if (r && DATASETS[r]) {
          this._setRange(r, true);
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
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
    this._canvas.removeEventListener('pointermove', this._onPointerMove);
    this._canvas.removeEventListener('pointerleave', this._onPointerLeave);
    this._canvas.removeEventListener('pointerup', this._onPointerLeave);
    this._canvas.removeEventListener('pointercancel', this._onPointerLeave);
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
    this._canvas.width = Math.round(CHART_W * dpr);
    this._canvas.height = Math.round(CHART_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }
    const rawRange = String(this.getAttribute('range') || '').trim().toLowerCase();
    if (DATASETS[rawRange] && rawRange !== this._range) {
      this._setRange(rawRange, false);
    }
    this._applyTokens();
    this._drawChart();
  }

  reset() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._range = '7d';
    this._hue = 'emerald';
    this._scrubNormX = null;
    this._scrubActive = false;
    this._curNorm = normalizePoints(DATASETS['7d'].points);
    this._targetNorm = [...this._curNorm];
    this._displayVal = DATASETS['7d'].summaryValue;
    this._targetVal = DATASETS['7d'].summaryValue;
    this._applyTokens();
    this._restoreSummaryText();
    this._drawChart();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    this._drawChart();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _setRange(rangeId, emit = true) {
    if (!DATASETS[rangeId]) return;
    this._range = rangeId;
    const ds = DATASETS[rangeId];
    this._targetNorm = normalizePoints(ds.points);
    this._targetVal = ds.summaryValue;
    this._scrubNormX = null;
    this._scrubActive = false;

    this._applyTokens();
    this._stampEl.textContent = ds.summaryStamp;
    this._deltaEl.textContent = ds.summaryDelta;

    if (this._prefersReducedMotion()) {
      this._curNorm = [...this._targetNorm];
      this._displayVal = this._targetVal;
      this._valueEl.textContent = formatUsd(this._displayVal);
      this._drawChart();
    } else {
      this._startLoop();
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'range', value: rangeId }
      }));
      this.dispatchEvent(new CustomEvent('pg-sparkline-change', {
        bubbles: true,
        composed: true,
        detail: { range: rangeId, value: ds.summaryValue, hue: this._hue }
      }));
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.emerald;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._rangeBtns.forEach((btn) => {
      const active = btn.dataset.range === this._range;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _restoreSummaryText() {
    const ds = DATASETS[this._range];
    this._targetVal = ds.summaryValue;
    this._stampEl.textContent = ds.summaryStamp;
    this._deltaEl.textContent = ds.summaryDelta;
    if (this._prefersReducedMotion()) {
      this._displayVal = ds.summaryValue;
      this._valueEl.textContent = formatUsd(this._displayVal);
    } else {
      this._startLoop();
    }
  }

  _updateScrubFromClientX(clientX) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width) return;
    const innerLeft = (PAD_X / CHART_W) * rect.width;
    const innerWidth = ((CHART_W - PAD_X * 2) / CHART_W) * rect.width;
    const nx = clamp((clientX - rect.left - innerLeft) / Math.max(1, innerWidth), 0, 1);

    this._scrubNormX = nx;
    this._scrubActive = true;

    const ds = DATASETS[this._range];
    const pts = ds.points;
    const fIdx = nx * (pts.length - 1);
    const lo = Math.floor(fIdx);
    const hi = Math.min(pts.length - 1, lo + 1);
    const frac = fIdx - lo;
    const val = pts[lo] + (pts[hi] - pts[lo]) * frac;
    const base = pts[0];
    const pct = ((val - base) / Math.max(1, base)) * 100;
    const nearestIdx = Math.round(fIdx);

    this._displayVal = val;
    this._targetVal = val;
    this._valueEl.textContent = formatUsd(val);
    this._stampEl.textContent = ds.stamps[nearestIdx] || ds.summaryStamp;
    this._deltaEl.textContent = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;

    this._drawChart();
  }

  _onPointerDown(e) {
    if (e.pointerType === 'touch') e.preventDefault();
    this._updateScrubFromClientX(e.clientX);
  }

  _onPointerMove(e) {
    if (e.pointerType === 'touch' && e.buttons === 0) return;
    this._updateScrubFromClientX(e.clientX);
  }

  _onPointerLeave() {
    if (!this._scrubActive) return;
    this._scrubActive = false;
    this._scrubNormX = null;
    this._restoreSummaryText();
    this._drawChart();
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = 0;
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(ts) {
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.05) : 0.016;
    this._lastTs = ts;
    const ease = 1 - Math.exp(-11 * dt);

    let maxDiff = 0;
    for (let i = 0; i < this._curNorm.length; i++) {
      const diff = this._targetNorm[i] - this._curNorm[i];
      this._curNorm[i] += diff * ease;
      if (Math.abs(diff) > maxDiff) maxDiff = Math.abs(diff);
    }

    const valDiff = this._targetVal - this._displayVal;
    this._displayVal += valDiff * ease;
    this._valueEl.textContent = formatUsd(this._displayVal);

    this._drawChart();

    if (maxDiff < 0.0015 && Math.abs(valDiff) < 2) {
      this._curNorm = [...this._targetNorm];
      this._displayVal = this._targetVal;
      this._valueEl.textContent = formatUsd(this._displayVal);
      this._drawChart();
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _buildCoords() {
    const n = this._curNorm.length;
    const usableW = CHART_W - PAD_X * 2;
    const usableH = CHART_H - PAD_TOP - PAD_BOT;
    const coords = [];
    for (let i = 0; i < n; i++) {
      const x = PAD_X + (i / (n - 1)) * usableW;
      const y = PAD_TOP + (1 - this._curNorm[i]) * usableH;
      coords.push({ x, y });
    }
    return coords;
  }

  _traceSmoothCurve(ctx, coords) {
    ctx.beginPath();
    ctx.moveTo(coords[0].x, coords[0].y);
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[Math.max(0, i - 1)];
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const p3 = coords[Math.min(coords.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = clamp(p1.y + (p2.y - p0.y) / 6, PAD_TOP - 4, CHART_H - PAD_BOT + 4);
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = clamp(p2.y - (p3.y - p1.y) / 6, PAD_TOP - 4, CHART_H - PAD_BOT + 4);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
    }
  }

  _sampleYAtNormX(coords, nx) {
    const n = coords.length - 1;
    const f = clamp(nx, 0, 1) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const t = f - i;
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(n, i + 2)];
    const cp1y = clamp(p1.y + (p2.y - p0.y) / 6, PAD_TOP - 4, CHART_H - PAD_BOT + 4);
    const cp2y = clamp(p2.y - (p3.y - p1.y) / 6, PAD_TOP - 4, CHART_H - PAD_BOT + 4);
    const mt = 1 - t;
    return mt * mt * mt * p1.y + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * p2.y;
  }

  _drawChart() {
    const ctx = this._ctx;
    const h = HUES[this._hue] || HUES.emerald;
    const coords = this._buildCoords();
    ctx.clearRect(0, 0, CHART_W, CHART_H);

    // Subtle precision horizontal baseline guide
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_X, CHART_H - PAD_BOT + 3);
    ctx.lineTo(CHART_W - PAD_X, CHART_H - PAD_BOT + 3);
    ctx.stroke();

    const drawCurveAndFill = (alphaScale = 1) => {
      // 1. Downward-dissolving pure monochrome area fill
      this._traceSmoothCurve(ctx, coords);
      ctx.lineTo(coords[coords.length - 1].x, CHART_H);
      ctx.lineTo(coords[0].x, CHART_H);
      ctx.closePath();

      const areaGrad = ctx.createLinearGradient(0, PAD_TOP, 0, CHART_H);
      areaGrad.addColorStop(0, `rgba(${h.brightRgb}, ${(0.30 * alphaScale).toFixed(3)})`);
      areaGrad.addColorStop(0.55, `rgba(${h.rgb}, ${(0.10 * alphaScale).toFixed(3)})`);
      areaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // 2. Outer monochrome luminous glow stroke
      ctx.save();
      this._traceSmoothCurve(ctx, coords);
      ctx.strokeStyle = h.bright;
      ctx.globalAlpha = 0.92 * alphaScale;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = h.bright;
      ctx.shadowBlur = 11 * alphaScale;
      ctx.stroke();

      // 3. Crisp bright filament core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.globalAlpha = 0.65 * alphaScale;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    };

    if (this._scrubActive && this._scrubNormX !== null) {
      const scrubX = PAD_X + this._scrubNormX * (CHART_W - PAD_X * 2);
      const scrubY = this._sampleYAtNormX(coords, this._scrubNormX);

      // Left active scrubbed region at full luminance
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, scrubX, CHART_H);
      ctx.clip();
      drawCurveAndFill(1);
      ctx.restore();

      // Right trailing region dimmed gently for laser focus
      ctx.save();
      ctx.beginPath();
      ctx.rect(scrubX, 0, CHART_W - scrubX, CHART_H);
      ctx.clip();
      drawCurveAndFill(0.32);
      ctx.restore();

      // 1px vertical glowing laser crosshair line
      const crossGrad = ctx.createLinearGradient(0, 2, 0, CHART_H);
      crossGrad.addColorStop(0, `rgba(${h.brightRgb}, 0.12)`);
      crossGrad.addColorStop(0.45, `rgba(${h.brightRgb}, 0.85)`);
      crossGrad.addColorStop(1, `rgba(${h.brightRgb}, 0.08)`);
      ctx.save();
      ctx.strokeStyle = crossGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(scrubX, 2);
      ctx.lineTo(scrubX, CHART_H - 2);
      ctx.stroke();

      // Curve-locked glowing monochrome beacon dot
      ctx.shadowColor = h.bright;
      ctx.shadowBlur = 14;
      ctx.fillStyle = h.bright;
      ctx.beginPath();
      ctx.arc(scrubX, scrubY, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 4;
      ctx.shadowColor = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(scrubX, scrubY, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      drawCurveAndFill(1);

      // Resting live endpoint glow dot
      const end = coords[coords.length - 1];
      ctx.save();
      ctx.shadowColor = h.bright;
      ctx.shadowBlur = 12;
      ctx.fillStyle = h.bright;
      ctx.beginPath();
      ctx.arc(end.x, end.y, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(end.x, end.y, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

if (!customElements.get('pg-luminous-scrub-sparkline-card')) {
  customElements.define('pg-luminous-scrub-sparkline-card', PgLuminousScrubSparklineCard);
}
