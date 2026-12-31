const RANGE_MIN = 0;
const RANGE_MAX = 1000;
const STEP = 10;
const MIN_GAP = 60;

// Sculpted 20-bucket distribution curve (e-commerce / hotel / SaaS price density)
const HISTOGRAM_BUCKETS = [
  20, 32, 46, 64, 82, 94, 100, 92, 80, 72,
  68, 76, 86, 70, 56, 44, 36, 28, 22, 16
];

const PRESETS = {
  budget: [0, 300],
  mid: [220, 650],
  pro: [580, 1000]
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function snap(v) {
  return Math.round(v / STEP) * STEP;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 320px;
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
      padding: 15px 16px 14px;
      border-radius: 16px;
      background: var(--pg-hrs-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-hrs-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        0 1px 2px var(--pg-hrs-shadow-sm, rgba(23, 23, 23, 0.04)),
        0 10px 24px -10px var(--pg-hrs-shadow, rgba(23, 23, 23, 0.11)),
        inset 0 1px 0 var(--pg-hrs-spec, rgba(255, 255, 255, 0.92));
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    /* Smart floating value readout lane above histogram */
    .readout-lane {
      position: relative;
      height: 26px;
      margin-bottom: 6px;
    }

    .bubble {
      position: absolute;
      top: 0;
      left: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 22px;
      padding: 0 8px;
      border-radius: 999px;
      background: var(--pg-hrs-bubble-bg, #F3F1EC);
      border: 1px solid var(--pg-hrs-bubble-border, rgba(23, 23, 23, 0.08));
      color: var(--pg-hrs-ink, #171717);
      font-size: 11.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.015em;
      white-space: nowrap;
      transform: translateX(-50%);
      transition:
        opacity 160ms ease,
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease;
      pointer-events: none;
    }

    .bubble.is-active {
      background: #FF4F17;
      border-color: rgba(255, 79, 23, 0.25);
      color: #FFFFFF;
    }

    .bubble.is-merged {
      background: var(--pg-hrs-merged-bg, #171717);
      border-color: var(--pg-hrs-merged-border, rgba(23, 23, 23, 0.12));
      color: var(--pg-hrs-merged-fg, #FAFAF8);
      opacity: 0;
      transform: translateX(-50%) scale(0.94);
      transition:
        opacity 170ms ease,
        transform 190ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .readout-lane[data-merged="true"] .bubble-min,
    .readout-lane[data-merged="true"] .bubble-max {
      opacity: 0;
    }

    .readout-lane[data-merged="true"] .bubble.is-merged {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }

    /* 20-bar distribution histogram directly above the rail */
    .histogram {
      height: 54px;
      display: grid;
      grid-template-columns: repeat(20, minmax(0, 1fr));
      align-items: end;
      gap: 3px;
      padding: 0 2px;
      margin-bottom: -1px;
      cursor: pointer;
    }

    .bar {
      width: 100%;
      border-radius: 3px 3px 1.5px 1.5px;
      background: var(--pg-hrs-bar-off, rgba(23, 23, 23, 0.105));
      transition:
        background-color 190ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 190ms ease,
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      transform-origin: bottom center;
    }

    .bar.in-range {
      background: #FF4F17;
    }

    .bar:hover {
      opacity: 0.84;
    }

    /* Slider track & precision ceramic thumbs */
    .slider-track {
      position: relative;
      height: 24px;
      display: flex;
      align-items: center;
      cursor: pointer;
      touch-action: none;
    }

    .rail {
      position: relative;
      width: 100%;
      height: 4px;
      border-radius: 999px;
      background: var(--pg-hrs-rail, rgba(23, 23, 23, 0.10));
      overflow: hidden;
    }

    .rail-fill {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 0;
      border-radius: 999px;
      background: #FF4F17;
    }

    .drag-handle {
      position: absolute;
      top: 50%;
      left: 0;
      width: 20px;
      height: 20px;
      padding: 0;
      margin: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-hrs-thumb-border, rgba(23, 23, 23, 0.14));
      background: var(--pg-hrs-thumb-bg, linear-gradient(180deg, #FFFFFF 0%, #F0EFEA 100%));
      box-shadow:
        0 1px 2px var(--pg-hrs-thumb-shadow-sm, rgba(23, 23, 23, 0.14)),
        0 4px 10px -2px var(--pg-hrs-thumb-shadow, rgba(23, 23, 23, 0.22)),
        inset 0 1px 0 var(--pg-hrs-thumb-spec, rgba(255, 255, 255, 0.96));
      transform: translate(-50%, -50%);
      display: grid;
      place-items: center;
      cursor: grab;
      touch-action: none;
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 150ms ease,
        box-shadow 150ms ease;
      -webkit-tap-highlight-color: transparent;
      z-index: 2;
    }

    .drag-handle::after {
      content: "";
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--pg-hrs-thumb-dot, rgba(23, 23, 23, 0.24));
      transition: background-color 150ms ease, transform 150ms ease;
    }

    .drag-handle:hover {
      border-color: var(--pg-hrs-thumb-hover, rgba(23, 23, 23, 0.28));
      transform: translate(-50%, -50%) scale(1.07);
    }

    .drag-handle.is-dragging,
    .drag-handle:focus-visible {
      z-index: 4;
      border-color: #FF4F17;
      box-shadow:
        0 0 0 3px rgba(255, 79, 23, 0.18),
        0 5px 12px -2px var(--pg-hrs-thumb-shadow, rgba(23, 23, 23, 0.26)),
        inset 0 1px 0 var(--pg-hrs-thumb-spec, rgba(255, 255, 255, 0.96));
      outline: none;
    }

    .drag-handle.is-dragging {
      cursor: grabbing;
      transform: translate(-50%, -50%) scale(1.11);
    }

    .drag-handle.is-dragging::after,
    .drag-handle:focus-visible::after {
      background: #FF4F17;
      transform: scale(1.15);
    }

    /* Footer row: scale endpoints + quick preset pills */
    .footer {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--pg-hrs-divider, rgba(23, 23, 23, 0.06));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .range-summary {
      font-size: 11px;
      font-weight: 500;
      color: var(--pg-hrs-muted, #76746E);
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .presets {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .preset-btn {
      appearance: none;
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--pg-hrs-pill-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-hrs-pill-bg, rgba(23, 23, 23, 0.035));
      color: var(--pg-hrs-muted, #68665F);
      font-family: inherit;
      font-size: 11px;
      font-weight: 560;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition:
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease,
        transform 130ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .preset-btn:hover {
      color: var(--pg-hrs-ink, #171717);
      border-color: var(--pg-hrs-pill-hover, rgba(23, 23, 23, 0.2));
    }

    .preset-btn:active {
      transform: scale(0.95);
    }

    .preset-btn[aria-pressed="true"] {
      background: var(--pg-hrs-pill-active-bg, #171717);
      border-color: var(--pg-hrs-pill-active-bg, #171717);
      color: var(--pg-hrs-pill-active-fg, #FAFAF8);
    }

    .preset-btn:focus-visible {
      outline: 2px solid #FF4F17;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .bar,
      .bubble,
      .drag-handle,
      .preset-btn {
        transition-duration: 80ms;
      }
    }
  </style>

  <div class="card">
    <div class="readout-lane" id="readout-lane" data-merged="false">
      <span class="bubble bubble-min" id="bubble-min">$180</span>
      <span class="bubble bubble-max" id="bubble-max">$720</span>
      <span class="bubble is-merged" id="bubble-merged">$180 – $720</span>
    </div>

    <div class="histogram" id="histogram" aria-hidden="true"></div>

    <div class="slider-track" id="slider-track">
      <div class="rail">
        <div class="rail-fill" id="rail-fill"></div>
      </div>
      <button type="button" class="drag-handle" id="thumb-min" role="slider" aria-label="Minimum price" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="180"></button>
      <button type="button" class="drag-handle" id="thumb-max" role="slider" aria-label="Maximum price" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="720"></button>
    </div>

    <div class="footer">
      <span class="range-summary" id="range-summary">$0 – $1000</span>
      <div class="presets" role="group" aria-label="Price presets">
        <button type="button" class="preset-btn" data-preset="budget" aria-pressed="false">Budget</button>
        <button type="button" class="preset-btn" data-preset="mid" aria-pressed="false">Mid</button>
        <button type="button" class="preset-btn" data-preset="pro" aria-pressed="false">Pro</button>
      </div>
    </div>
  </div>
`;

export class PgHistogramRangeSlider extends HTMLElement {
  static get observedAttributes() {
    return ['min-val', 'max-val', 'currency', 'preset'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._readoutLane = this.shadowRoot.getElementById('readout-lane');
    this._bubbleMin = this.shadowRoot.getElementById('bubble-min');
    this._bubbleMax = this.shadowRoot.getElementById('bubble-max');
    this._bubbleMerged = this.shadowRoot.getElementById('bubble-merged');
    this._histogram = this.shadowRoot.getElementById('histogram');
    this._track = this.shadowRoot.getElementById('slider-track');
    this._railFill = this.shadowRoot.getElementById('rail-fill');
    this._thumbMin = this.shadowRoot.getElementById('thumb-min');
    this._thumbMax = this.shadowRoot.getElementById('thumb-max');
    this._rangeSummary = this.shadowRoot.getElementById('range-summary');
    this._presetBtns = [...this.shadowRoot.querySelectorAll('.preset-btn')];

    this._minVal = 180;
    this._maxVal = 720;
    this._activeThumb = null;
    this._animRaf = 0;
    this._bars = [];

    this._buildHistogram();

    this._onTrackPointerDown = this._onTrackPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onThumbKeyDown = this._onThumbKeyDown.bind(this);
    this._onHistogramClick = this._onHistogramClick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._track.addEventListener('pointerdown', this._onTrackPointerDown);
    this._histogram.addEventListener('click', this._onHistogramClick);
    this._thumbMin.addEventListener('keydown', this._onThumbKeyDown);
    this._thumbMax.addEventListener('keydown', this._onThumbKeyDown);

    for (const btn of this._presetBtns) {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        this._applyPreset(btn.dataset.preset, true);
      });
    }

    this._render();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._track.removeEventListener('pointerdown', this._onTrackPointerDown);
    this._histogram.removeEventListener('click', this._onHistogramClick);
    this._thumbMin.removeEventListener('keydown', this._onThumbKeyDown);
    this._thumbMax.removeEventListener('keydown', this._onThumbKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'preset' && newVal && PRESETS[newVal]) {
      this._applyPreset(newVal, Boolean(this.isConnected));
      return;
    }
    this._syncFromAttributes();
    this._render();
  }

  get _currency() {
    return this.getAttribute('currency') || '$';
  }

  _formatPrice(val) {
    return `${this._currency}${Math.round(val)}`;
  }

  _buildHistogram() {
    const frag = document.createDocumentFragment();
    HISTOGRAM_BUCKETS.forEach((pct, idx) => {
      const bar = document.createElement('span');
      bar.className = 'bar';
      bar.style.height = `${pct}%`;
      bar.dataset.index = String(idx);
      frag.append(bar);
      this._bars.push(bar);
    });
    this._histogram.append(frag);
  }

  _syncFromAttributes() {
    const rawMin = this.getAttribute('min-val');
    const rawMax = this.getAttribute('max-val');
    let nextMin = rawMin !== null && Number.isFinite(Number(rawMin)) ? Number(rawMin) : this._minVal;
    let nextMax = rawMax !== null && Number.isFinite(Number(rawMax)) ? Number(rawMax) : this._maxVal;

    nextMin = clamp(snap(nextMin), RANGE_MIN, RANGE_MAX - MIN_GAP);
    nextMax = clamp(snap(nextMax), RANGE_MIN + MIN_GAP, RANGE_MAX);
    if (nextMax - nextMin < MIN_GAP) {
      if (nextMin + MIN_GAP <= RANGE_MAX) nextMax = nextMin + MIN_GAP;
      else nextMin = nextMax - MIN_GAP;
    }

    this._minVal = nextMin;
    this._maxVal = nextMax;
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  reset() {
    this._animateTo(180, 720, false);
  }

  _applyPreset(key, emit = true) {
    const pair = PRESETS[key];
    if (!pair) return;
    this._animateTo(pair[0], pair[1], emit);
  }

  _animateTo(targetMin, targetMax, emit = true) {
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;

    if (this._prefersReducedMotion() || !this.isConnected) {
      this._minVal = targetMin;
      this._maxVal = targetMax;
      this._render();
      if (emit) this._emitChange();
      return;
    }

    const startMin = this._minVal;
    const startMax = this._maxVal;
    const startTs = performance.now();
    const duration = 340;

    const step = (now) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this._minVal = startMin + (targetMin - startMin) * eased;
      this._maxVal = startMax + (targetMax - startMax) * eased;
      this._render();
      if (t < 1) {
        this._animRaf = requestAnimationFrame(step);
      } else {
        this._animRaf = 0;
        this._minVal = targetMin;
        this._maxVal = targetMax;
        this._render();
        if (emit) this._emitChange();
      }
    };

    this._animRaf = requestAnimationFrame(step);
  }

  _clientXToValue(clientX) {
    const rect = this._track.getBoundingClientRect();
    if (!rect.width) return this._minVal;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return snap(RANGE_MIN + ratio * (RANGE_MAX - RANGE_MIN));
  }

  _onHistogramClick(event) {
    const bar = event.target.closest('.bar');
    if (!bar) return;
    const idx = Number(bar.dataset.index);
    if (!Number.isFinite(idx)) return;
    const bucketMid = ((idx + 0.5) / HISTOGRAM_BUCKETS.length) * (RANGE_MAX - RANGE_MIN) + RANGE_MIN;
    const val = snap(bucketMid);
    const distMin = Math.abs(val - this._minVal);
    const distMax = Math.abs(val - this._maxVal);
    if (distMin <= distMax) {
      this._animateTo(clamp(val, RANGE_MIN, this._maxVal - MIN_GAP), this._maxVal, true);
    } else {
      this._animateTo(this._minVal, clamp(val, this._minVal + MIN_GAP, RANGE_MAX), true);
    }
  }

  _onTrackPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;

    if (event.target === this._thumbMin) {
      this._activeThumb = 'min';
    } else if (event.target === this._thumbMax) {
      this._activeThumb = 'max';
    } else {
      const val = this._clientXToValue(event.clientX);
      const distMin = Math.abs(val - this._minVal);
      const distMax = Math.abs(val - this._maxVal);
      this._activeThumb = distMin <= distMax ? 'min' : 'max';
      this._updateActiveValue(val);
    }

    const activeEl = this._activeThumb === 'min' ? this._thumbMin : this._thumbMax;
    activeEl.classList.add('is-dragging');
    activeEl.focus({ preventScroll: true });
    try {
      this._track.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events
    }

    this._render();
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(event) {
    if (!this._activeThumb) return;
    const val = this._clientXToValue(event.clientX);
    this._updateActiveValue(val);
  }

  _onPointerUp() {
    if (!this._activeThumb) return;
    this._thumbMin.classList.remove('is-dragging');
    this._thumbMax.classList.remove('is-dragging');
    this._activeThumb = null;
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._render();
    this._emitChange();
  }

  _updateActiveValue(val) {
    if (this._activeThumb === 'min') {
      const next = clamp(val, RANGE_MIN, this._maxVal - MIN_GAP);
      if (next !== this._minVal) {
        this._minVal = next;
        this._render();
      }
    } else if (this._activeThumb === 'max') {
      const next = clamp(val, this._minVal + MIN_GAP, RANGE_MAX);
      if (next !== this._maxVal) {
        this._maxVal = next;
        this._render();
      }
    }
  }

  _onThumbKeyDown(event) {
    const isMin = event.currentTarget === this._thumbMin;
    const delta = event.shiftKey ? STEP * 5 : STEP;
    let nextMin = this._minVal;
    let nextMax = this._maxVal;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      if (isMin) nextMin = clamp(this._minVal - delta, RANGE_MIN, this._maxVal - MIN_GAP);
      else nextMax = clamp(this._maxVal - delta, this._minVal + MIN_GAP, RANGE_MAX);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      if (isMin) nextMin = clamp(this._minVal + delta, RANGE_MIN, this._maxVal - MIN_GAP);
      else nextMax = clamp(this._maxVal + delta, this._minVal + MIN_GAP, RANGE_MAX);
    } else if (event.key === 'Home') {
      if (isMin) nextMin = RANGE_MIN;
      else nextMax = this._minVal + MIN_GAP;
    } else if (event.key === 'End') {
      if (isMin) nextMin = this._maxVal - MIN_GAP;
      else nextMax = RANGE_MAX;
    } else {
      return;
    }

    event.preventDefault();
    this._minVal = nextMin;
    this._maxVal = nextMax;
    this._render();
    this._emitChange();
  }

  _emitChange() {
    const minRounded = Math.round(this._minVal);
    const maxRounded = Math.round(this._maxVal);
    this.dispatchEvent(new CustomEvent('pg-range-change', {
      bubbles: true,
      composed: true,
      detail: { min: minRounded, max: maxRounded, currency: this._currency }
    }));
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'min-val', value: minRounded }
    }));
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'max-val', value: maxRounded }
    }));
  }

  _render() {
    const span = RANGE_MAX - RANGE_MIN;
    const minRatio = (this._minVal - RANGE_MIN) / span;
    const maxRatio = (this._maxVal - RANGE_MIN) / span;
    const minPct = minRatio * 100;
    const maxPct = maxRatio * 100;

    // Position thumbs and active orange rail fill
    this._thumbMin.style.left = `${minPct.toFixed(3)}%`;
    this._thumbMax.style.left = `${maxPct.toFixed(3)}%`;
    this._railFill.style.left = `${minPct.toFixed(3)}%`;
    this._railFill.style.width = `${Math.max(0, maxPct - minPct).toFixed(3)}%`;

    this._thumbMin.setAttribute('aria-valuenow', String(Math.round(this._minVal)));
    this._thumbMax.setAttribute('aria-valuenow', String(Math.round(this._maxVal)));

    // Update 20 histogram bars
    const bucketStep = span / HISTOGRAM_BUCKETS.length;
    for (let i = 0; i < this._bars.length; i += 1) {
      const center = RANGE_MIN + (i + 0.5) * bucketStep;
      const inRange = center >= this._minVal && center <= this._maxVal;
      this._bars[i].classList.toggle('in-range', inRange);
    }

    // Update smart merging readout bubbles
    const minText = this._formatPrice(this._minVal);
    const maxText = this._formatPrice(this._maxVal);
    this._bubbleMin.textContent = minText;
    this._bubbleMax.textContent = maxText;
    this._bubbleMerged.textContent = `${minText} – ${maxText}`;
    this._rangeSummary.textContent = `${this._formatPrice(RANGE_MIN)} – ${this._formatPrice(RANGE_MAX)}`;

    const minBubblePct = clamp(minPct, 10, 90);
    const maxBubblePct = clamp(maxPct, 10, 90);
    const midBubblePct = clamp((minPct + maxPct) / 2, 20, 80);

    this._bubbleMin.style.left = `${minBubblePct.toFixed(2)}%`;
    this._bubbleMax.style.left = `${maxBubblePct.toFixed(2)}%`;
    this._bubbleMerged.style.left = `${midBubblePct.toFixed(2)}%`;

    this._bubbleMin.classList.toggle('is-active', this._activeThumb === 'min');
    this._bubbleMax.classList.toggle('is-active', this._activeThumb === 'max');

    // Merge into unified pill when thumbs come within ~26% track width
    const shouldMerge = (maxPct - minPct) < 26;
    this._readoutLane.dataset.merged = String(shouldMerge);

    // Highlight matching preset button
    const rMin = Math.round(this._minVal);
    const rMax = Math.round(this._maxVal);
    for (const btn of this._presetBtns) {
      const pair = PRESETS[btn.dataset.preset];
      const active = Boolean(pair && pair[0] === rMin && pair[1] === rMax);
      btn.setAttribute('aria-pressed', String(active));
    }
  }
}

if (!customElements.get('pg-histogram-range-slider')) {
  customElements.define('pg-histogram-range-slider', PgHistogramRangeSlider);
}
