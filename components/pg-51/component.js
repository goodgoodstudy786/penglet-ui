const PRESETS = {
  Compute: { label: 'Compute', format: (v) => `Compute · ${Math.round(v)}/100h` },
  Accuracy: { label: 'Accuracy', format: (v) => `Accuracy · ${v.toFixed(1)}% F1` },
  Quota: { label: 'Quota', format: (v) => `Quota · ${Math.round(v)}/100k` }
};

const QUICK_LEVELS = [
  { id: 'low', label: 'Low', value: 32 },
  { id: 'optimal', label: 'Optimal', value: 68 },
  { id: 'peak', label: 'Peak', value: 92 }
];

// 240-degree sweep centered around top (-210deg to +30deg in standard screen coords)
const CX = 100;
const CY = 104;
const ARC_R = 70;
const START_DEG = 150; // bottom-left (150deg in screen SVG coords where 0=right, 90=down)
const SWEEP_DEG = 240; // clockwise 240deg to 390deg (30deg, bottom-right)
const TICK_COUNT = 41;

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildArcPath(cx, cy, r, startDeg, sweepDeg) {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, startDeg + sweepDeg);
  const largeArc = sweepDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

const FULL_ARC_PATH = buildArcPath(CX, CY, ARC_R, START_DEG, SWEEP_DEG);
const ARC_LENGTH = (2 * Math.PI * ARC_R * SWEEP_DEG) / 360;

function buildTicksMarkup() {
  const lines = [];
  for (let i = 0; i < TICK_COUNT; i += 1) {
    const t = i / (TICK_COUNT - 1);
    const deg = START_DEG + t * SWEEP_DEG;
    const major = i % 5 === 0;
    const r1 = major ? 81.5 : 83.2;
    const r2 = 88.2;
    const p1 = polar(CX, CY, r1, deg);
    const p2 = polar(CX, CY, r2, deg);
    lines.push(
      `<line class="tick ${major ? 'tick-major' : ''}" data-t="${t.toFixed(4)}" x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(2)}"></line>`
    );
  }
  return lines.join('');
}

function lerpColor(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

function colorForValue(val) {
  const emerald = [16, 185, 129];
  const amber = [245, 132, 46];
  const coral = [232, 74, 56];
  if (val <= 55) return lerpColor(emerald, amber, Math.max(0, (val - 32) / 28));
  if (val <= 82) return lerpColor(amber, coral, (val - 55) / 27);
  return `rgb(${coral[0]}, ${coral[1]}, ${coral[2]})`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 264px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      position: relative;
      width: 100%;
      padding: 14px 16px 14px;
      border-radius: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      background: var(--pg-rhg-bg, linear-gradient(180deg, #FFFFFF 0%, #F9F8F4 100%));
      border: 1px solid var(--pg-rhg-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-rhg-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-rhg-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-rhg-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 18px 34px -10px rgba(23, 23, 23, 0.12));
      user-select: none;
      -webkit-user-select: none;
    }

    .dial-wrap {
      position: relative;
      width: 196px;
      height: 158px;
      display: grid;
      place-items: center;
    }

    .dial-svg {
      display: block;
      width: 196px;
      height: 158px;
      overflow: visible;
    }

    /* Outer Precision Ticks */
    .ticks-group {
      transition: opacity 220ms ease;
    }

    .card[data-ticks="false"] .ticks-group {
      opacity: 0;
    }

    .tick {
      stroke: var(--pg-rhg-tick, rgba(23, 23, 23, 0.14));
      stroke-width: 1.15;
      stroke-linecap: round;
      transition: stroke 220ms ease, opacity 220ms ease;
    }

    .tick-major {
      stroke: var(--pg-rhg-tick-major, rgba(23, 23, 23, 0.28));
      stroke-width: 1.45;
    }

    .tick.is-lit {
      stroke: var(--gauge-color, #F5842E);
      opacity: 0.72;
    }

    .tick-major.is-lit {
      opacity: 1;
    }

    /* Recessed Track & Progress Arc */
    .track-arc {
      fill: none;
      stroke: var(--pg-rhg-track, rgba(23, 23, 23, 0.075));
      stroke-width: 9;
      stroke-linecap: round;
    }

    .glow-arc {
      fill: none;
      stroke: var(--gauge-color, #F5842E);
      stroke-width: 12;
      stroke-linecap: round;
      filter: blur(6px);
      opacity: 0.28;
      transition: opacity 260ms ease;
    }

    .card[data-glow="true"] .glow-arc {
      animation: dial-breathe 2.8s ease-in-out infinite;
    }

    .card[data-glow="false"] .glow-arc {
      opacity: 0;
      animation: none;
    }

    .progress-arc {
      fill: none;
      stroke: var(--gauge-color, #F5842E);
      stroke-width: 9;
      stroke-linecap: round;
    }

    .tip-cap {
      fill: #FFFFFF;
      opacity: 0.92;
      filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.25));
    }

    /* Central Readout */
    .readout {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding-top: 24px;
      pointer-events: none;
    }

    .value-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: -0.04em;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-ink, #171717);
    }

    .value-unit {
      font-size: 1.05rem;
      font-weight: 600;
      color: var(--pg-c-muted, #737373);
      margin-left: 1px;
    }

    .sub-label {
      margin-top: 7px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      font-weight: 500;
      letter-spacing: -0.01em;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
    }

    /* Bottom 3-State Preset Strip */
    .preset-rail {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 3px;
      width: 100%;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-rhg-rail, rgba(23, 23, 23, 0.045));
      border: 1px solid var(--pg-rhg-rail-border, rgba(23, 23, 23, 0.055));
    }

    .preset-btn {
      appearance: none;
      border: 0;
      height: 28px;
      padding: 0 6px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-c-muted, #737373);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      cursor: pointer;
      white-space: nowrap;
      transition:
        background 180ms ease,
        color 180ms ease,
        transform 130ms ease,
        box-shadow 180ms ease;
    }

    .preset-btn:hover {
      color: var(--pg-c-ink, #171717);
    }

    .preset-btn:active {
      transform: scale(0.94);
    }

    .preset-btn:focus-visible {
      outline: 2px solid var(--gauge-color, #FF6B4A);
      outline-offset: 1px;
    }

    .preset-btn[aria-pressed="true"] {
      background: var(--pg-rhg-pill-active, #FFFFFF);
      color: var(--pg-c-ink, #171717);
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(23, 23, 23, 0.1);
    }

    .p-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      opacity: 0.68;
      font-variant-numeric: tabular-nums;
    }

    @keyframes dial-breathe {
      0%, 100% { opacity: 0.22; }
      50% { opacity: 0.44; }
    }

    @media (prefers-reduced-motion: reduce) {
      .card[data-glow="true"] .glow-arc {
        animation: none !important;
        opacity: 0.26;
      }
      .tick,
      .preset-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="card" data-ticks="true" data-glow="true">
    <div class="dial-wrap">
      <svg class="dial-svg" viewBox="0 0 200 164" aria-hidden="true">
        <g class="ticks-group">${buildTicksMarkup()}</g>
        <path class="track-arc" d="${FULL_ARC_PATH}"></path>
        <path class="glow-arc" d="${FULL_ARC_PATH}" stroke-dasharray="${ARC_LENGTH.toFixed(2)}" stroke-dashoffset="${ARC_LENGTH.toFixed(2)}"></path>
        <path class="progress-arc" d="${FULL_ARC_PATH}" stroke-dasharray="${ARC_LENGTH.toFixed(2)}" stroke-dashoffset="${ARC_LENGTH.toFixed(2)}"></path>
        <circle class="tip-cap" cx="39" cy="139" r="2.2"></circle>
      </svg>

      <div class="readout">
        <div class="value-num"><span class="digits">78</span><span class="value-unit">%</span></div>
        <div class="sub-label">Compute · 78/100h</div>
      </div>
    </div>

    <div class="preset-rail" role="group" aria-label="Gauge level presets">
      ${QUICK_LEVELS.map((lvl) => `
        <button type="button" class="preset-btn" data-val="${lvl.value}" aria-pressed="false">
          <span>${lvl.label}</span><span class="p-num">${lvl.value}%</span>
        </button>
      `).join('')}
    </div>
  </div>
`;

export class PgRadialHardwareGauge extends HTMLElement {
  static observedAttributes = ['value', 'show-ticks', 'preset', 'glow'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._glowArc = this.shadowRoot.querySelector('.glow-arc');
    this._progArc = this.shadowRoot.querySelector('.progress-arc');
    this._tipCap = this.shadowRoot.querySelector('.tip-cap');
    this._digits = this.shadowRoot.querySelector('.digits');
    this._subLabel = this.shadowRoot.querySelector('.sub-label');
    this._ticks = [...this.shadowRoot.querySelectorAll('.tick')];
    this._presetBtns = [...this.shadowRoot.querySelectorAll('.preset-btn')];

    this._target = 78;
    this._current = 78;
    this._velocity = 0;
    this._showTicks = true;
    this._preset = 'Compute';
    this._glow = true;
    this._raf = 0;
    this._lastTs = 0;
    this._reducedMotion = false;
  }

  connectedCallback() {
    this._reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this._syncFromAttributes(true);
    this._bindEvents();
  }

  disconnectedCallback() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes(false);
  }

  reset() {
    this.setAttribute('value', '78');
    this.setAttribute('show-ticks', '');
    this.setAttribute('preset', 'Compute');
    this.setAttribute('glow', '');
    this._syncFromAttributes(false);
  }

  _parseBool(name, fallback = true) {
    if (!this.hasAttribute(name)) return fallback;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _syncFromAttributes(immediate = false) {
    const rawVal = parseFloat(this.getAttribute('value'));
    this._target = Number.isFinite(rawVal) ? Math.min(100, Math.max(0, rawVal)) : 78;
    this._showTicks = this._parseBool('show-ticks', true);
    const rawPreset = this.getAttribute('preset') || 'Compute';
    this._preset = PRESETS[rawPreset] ? rawPreset : 'Compute';
    this._glow = this._parseBool('glow', true);

    this._card.dataset.ticks = String(this._showTicks);
    this._card.dataset.glow = String(this._glow);

    for (const btn of this._presetBtns) {
      btn.setAttribute('aria-pressed', String(Math.round(this._target) === Number(btn.dataset.val)));
    }

    if (immediate || this._reducedMotion) {
      this._current = this._target;
      this._velocity = 0;
      this._paintDial(this._current);
    } else {
      this._startSpring();
    }
  }

  _paintDial(val) {
    const clamped = Math.min(100, Math.max(0, val));
    const ratio = clamped / 100;
    const offset = ARC_LENGTH * (1 - ratio);
    const color = colorForValue(clamped);

    this._card.style.setProperty('--gauge-color', color);
    this._progArc.setAttribute('stroke-dashoffset', offset.toFixed(2));
    this._glowArc.setAttribute('stroke-dashoffset', offset.toFixed(2));

    const tipPt = polar(CX, CY, ARC_R, START_DEG + ratio * SWEEP_DEG);
    this._tipCap.setAttribute('cx', tipPt.x.toFixed(2));
    this._tipCap.setAttribute('cy', tipPt.y.toFixed(2));
    this._tipCap.style.opacity = ratio > 0.02 ? '0.92' : '0';

    for (const tick of this._ticks) {
      const t = parseFloat(tick.dataset.t);
      tick.classList.toggle('is-lit', t <= ratio + 0.005 && ratio > 0.01);
    }

    this._digits.textContent = String(Math.round(clamped));
    const presetCfg = PRESETS[this._preset] || PRESETS.Compute;
    this._subLabel.textContent = presetCfg.format(clamped);
  }

  _startSpring() {
    if (this._raf) return;
    this._lastTs = 0;

    const tick = (ts) => {
      if (!this.isConnected) return;
      const dt = this._lastTs ? Math.min(0.032, (ts - this._lastTs) / 1000) : 0.016;
      this._lastTs = ts;

      // Damped harmonic spring (slight crisp overshoot)
      const stiffness = 175;
      const damping = 18.5;
      const force = (this._target - this._current) * stiffness;
      this._velocity += (force - this._velocity * damping) * dt;
      this._current += this._velocity * dt;

      const settled = Math.abs(this._target - this._current) < 0.08 && Math.abs(this._velocity) < 0.15;
      if (settled) {
        this._current = this._target;
        this._velocity = 0;
        this._paintDial(this._current);
        this._raf = 0;
        return;
      }

      this._paintDial(this._current);
      this._raf = requestAnimationFrame(tick);
    };

    this._raf = requestAnimationFrame(tick);
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    for (const btn of this._presetBtns) {
      btn.addEventListener('click', () => {
        const nextVal = Number(btn.dataset.val);
        this.setAttribute('value', String(nextVal));
        this._syncFromAttributes(false);
        this.dispatchEvent(new CustomEvent('pg-gauge-change', {
          bubbles: true,
          composed: true,
          detail: { value: nextVal, preset: this._preset }
        }));
      });
    }
  }
}

if (!customElements.get('pg-radial-hardware-gauge')) {
  customElements.define('pg-radial-hardware-gauge', PgRadialHardwareGauge);
}
