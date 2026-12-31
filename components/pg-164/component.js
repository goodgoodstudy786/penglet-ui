const TUBE_W = 204;
const TUBE_H = 68;
const DEFAULT_LEVEL = 64;

// Thermal plasma color stops across 0% -> 100% (smooth continuous RGB interpolation)
const COLOR_STOPS = [
  {
    at: 0,
    deep: [122, 16, 16],
    mid: [220, 38, 38],     // #DC2626
    bright: [249, 115, 22], // #F97316
    core: [254, 215, 102],
    wisp: [255, 240, 214],
    pct: [249, 115, 22]
  },
  {
    at: 22,
    deep: [148, 28, 16],
    mid: [234, 68, 28],
    bright: [251, 138, 32],
    core: [254, 226, 118],
    wisp: [255, 244, 220],
    pct: [251, 146, 60]
  },
  {
    at: 36,
    deep: [132, 62, 10],
    mid: [245, 158, 11],    // #F59E0B
    bright: [234, 179, 8],  // #EAB308
    core: [254, 240, 138],
    wisp: [255, 251, 232],
    pct: [250, 204, 21]
  },
  {
    at: 54,
    deep: [52, 92, 16],
    mid: [132, 204, 22],    // #84CC16
    bright: [34, 197, 94],  // #22C55E
    core: [217, 249, 157],
    wisp: [240, 253, 220],
    pct: [163, 230, 53]
  },
  {
    at: 64,
    deep: [6, 95, 70],
    mid: [16, 185, 129],    // #10B981
    bright: [74, 222, 128], // #4ADE80
    core: [167, 243, 208],
    wisp: [236, 253, 245],
    pct: [74, 222, 128]
  },
  {
    at: 100,
    deep: [5, 102, 74],
    mid: [16, 185, 129],
    bright: [74, 222, 128],
    core: [187, 247, 218],
    wisp: [240, 253, 250],
    pct: [74, 222, 128]
  }
];

// Layered velvety smoke & aurora vortex cloud seeds (zero sharp lines)
const PLASMA_TROUGHS = [
  { x0: 0.14, y0: 0.68, rx: 56, ry: 24, vx: 0.22, vy: -0.46, rot: 0.28, ph: 0.5 },
  { x0: 0.38, y0: 0.26, rx: 60, ry: 22, vx: 0.19, vy: 0.42, rot: -0.24, ph: 1.9 },
  { x0: 0.62, y0: 0.74, rx: 58, ry: 24, vx: 0.24, vy: -0.38, rot: 0.22, ph: 3.3 },
  { x0: 0.84, y0: 0.30, rx: 54, ry: 22, vx: 0.20, vy: 0.48, rot: -0.26, ph: 4.7 },
  { x0: 0.50, y0: 0.52, rx: 48, ry: 18, vx: 0.17, vy: 0.34, rot: 0.16, ph: 2.6 }
];

const PLASMA_PLUMES = [
  // Broad mid-tone velvet smoke swells
  { x0: 0.08, y0: 0.40, rx: 64, ry: 26, vx: 0.30, vy: 0.52, rot: -0.22, ph: 0.2, kind: 'bright', a: 0.36 },
  { x0: 0.28, y0: 0.62, rx: 68, ry: 25, vx: 0.26, vy: -0.48, rot: 0.18, ph: 1.3, kind: 'bright', a: 0.34 },
  { x0: 0.50, y0: 0.34, rx: 66, ry: 24, vx: 0.32, vy: 0.44, rot: -0.16, ph: 2.4, kind: 'bright', a: 0.36 },
  { x0: 0.72, y0: 0.64, rx: 62, ry: 26, vx: 0.28, vy: -0.50, rot: 0.24, ph: 3.6, kind: 'bright', a: 0.34 },
  { x0: 0.92, y0: 0.42, rx: 58, ry: 24, vx: 0.25, vy: 0.46, rot: -0.20, ph: 4.9, kind: 'bright', a: 0.32 },
  // Elongated silky aurora core folds
  { x0: 0.16, y0: 0.54, rx: 54, ry: 16, vx: 0.42, vy: -0.62, rot: -0.32, ph: 0.8, kind: 'core', a: 0.30 },
  { x0: 0.36, y0: 0.42, rx: 58, ry: 15, vx: 0.38, vy: 0.58, rot: 0.28, ph: 2.0, kind: 'core', a: 0.28 },
  { x0: 0.58, y0: 0.56, rx: 56, ry: 16, vx: 0.44, vy: -0.56, rot: -0.26, ph: 3.2, kind: 'core', a: 0.30 },
  { x0: 0.80, y0: 0.44, rx: 52, ry: 15, vx: 0.40, vy: 0.64, rot: 0.30, ph: 4.4, kind: 'core', a: 0.28 },
  { x0: 0.98, y0: 0.56, rx: 48, ry: 16, vx: 0.36, vy: -0.54, rot: -0.24, ph: 5.5, kind: 'core', a: 0.26 },
  // Delicate luminous gossamer smoke wisps (subtle screen/lighter aurora sheen)
  { x0: 0.12, y0: 0.34, rx: 44, ry: 13, vx: 0.48, vy: 0.72, rot: -0.34, ph: 1.1, kind: 'wisp', a: 0.22 },
  { x0: 0.42, y0: 0.58, rx: 48, ry: 14, vx: 0.45, vy: -0.68, rot: 0.32, ph: 2.9, kind: 'wisp', a: 0.20 },
  { x0: 0.66, y0: 0.36, rx: 46, ry: 13, vx: 0.50, vy: 0.66, rot: -0.28, ph: 4.1, kind: 'wisp', a: 0.22 },
  { x0: 0.88, y0: 0.54, rx: 42, ry: 13, vx: 0.46, vy: -0.70, rot: 0.26, ph: 5.3, kind: 'wisp', a: 0.20 }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function samplePlasmaPalette(level) {
  const lv = clamp(level, 0, 100);
  let lo = COLOR_STOPS[0];
  let hi = COLOR_STOPS[COLOR_STOPS.length - 1];
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    if (lv >= COLOR_STOPS[i].at && lv <= COLOR_STOPS[i + 1].at) {
      lo = COLOR_STOPS[i];
      hi = COLOR_STOPS[i + 1];
      break;
    }
  }
  const span = Math.max(1, hi.at - lo.at);
  const t = clamp((lv - lo.at) / span, 0, 1);
  return {
    deep: lerpRgb(lo.deep, hi.deep, t),
    mid: lerpRgb(lo.mid, hi.mid, t),
    bright: lerpRgb(lo.bright, hi.bright, t),
    core: lerpRgb(lo.core, hi.core, t),
    wisp: lerpRgb(lo.wisp, hi.wisp, t),
    pct: lerpRgb(lo.pct, hi.pct, t)
  };
}

function formatChargeStatus(level) {
  const lv = clamp(Math.round(level), 0, 100);
  if (lv <= 19) return 'Charging started';
  if (lv >= 100) return 'Fully charged';
  if (lv >= 90) return 'Almost full · 1 min left';
  // Exact 38 min at 64%, smoothly decreasing from 89 min (20%) to 2 min (89%)
  const mins = lv <= 64
    ? 38 + Math.round((64 - lv) * 1.15)
    : Math.max(2, Math.round(38 - ((lv - 64) / 25) * 36));
  return `Fast charging · ${mins} min left`;
}

function parseBoolAttr(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  const s = String(raw).trim().toLowerCase();
  if (s === 'false' || s === '0' || s === 'off' || s === 'no') return false;
  return true;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 276px;
      max-width: 100%;
      box-sizing: border-box;
      background: transparent;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif);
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
      width: 276px;
      max-width: 100%;
      margin: 0 auto;
      padding: 10px 0 14px;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Sculpted 248x296px Matte Obsidian Apple-Industrial Card (44px radius) */
    .card {
      position: relative;
      width: 248px;
      height: 296px;
      border-radius: 44px;
      background: linear-gradient(
        176deg,
        #15161C 0%,
        #0D0E12 44%,
        #090A0D 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.085);
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.16),
        inset 0 -1px 0 rgba(255, 255, 255, 0.03),
        0 28px 50px -18px rgba(0, 0, 0, 0.56),
        0 10px 22px -10px rgba(0, 0, 0, 0.32);
      padding: 28px 22px 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      overflow: hidden;
      isolation: isolate;
    }

    /* Ultra-restrained top curved surface highlight */
    .card::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.065) 0%,
        rgba(255, 255, 255, 0.014) 18%,
        transparent 38%
      );
      pointer-events: none;
      z-index: 1;
    }

    /* Clickable Upper Readout Zone (toggles 5%->99% smooth fast-charge cycle) */
    .top-zone {
      position: relative;
      z-index: 2;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      cursor: pointer;
      outline: none;
      border-radius: 22px;
      padding: 2px 4px 6px;
      -webkit-tap-highlight-color: transparent;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .top-zone:active {
      transform: scale(0.985);
    }

    .top-zone:focus-visible {
      outline: 1.5px solid rgba(255, 255, 255, 0.52);
      outline-offset: 4px;
    }

    .eyebrow {
      font-size: 13px;
      font-weight: 560;
      letter-spacing: -0.01em;
      line-height: 1.2;
      color: #E5E7EB;
      margin: 0 0 6px;
    }

    /* Oversized Masked Odometer Number + Optically Centered Dynamic Thermal % Sign */
    .readout {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      margin: 0 0 6px;
    }

    .digits {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 58px;
    }

    .digit-slot {
      position: relative;
      display: inline-block;
      width: 32px;
      height: 58px;
      line-height: 58px;
      overflow: hidden;
      -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
      mask-image: linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
      transition: width 240ms cubic-bezier(0.24, 1.12, 0.34, 1), opacity 180ms ease;
    }

    .digit-slot.is-collapsed {
      width: 0;
      opacity: 0;
    }

    .digit-glyph {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 54px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.04em;
      height: 58px;
      line-height: 58px;
      color: #FFFFFF;
      will-change: transform, opacity;
    }

    .digit-glyph.enter-up {
      animation: roll-in-up 270ms cubic-bezier(0.22, 1.16, 0.32, 1) forwards;
    }

    .digit-glyph.exit-up {
      animation: roll-out-up 240ms cubic-bezier(0.32, 0.72, 0.24, 1) forwards;
    }

    .digit-glyph.enter-down {
      animation: roll-in-down 270ms cubic-bezier(0.22, 1.16, 0.32, 1) forwards;
    }

    .digit-glyph.exit-down {
      animation: roll-out-down 240ms cubic-bezier(0.32, 0.72, 0.24, 1) forwards;
    }

    @keyframes roll-in-up {
      0% { transform: translate3d(0, 44px, 0); opacity: 0.12; }
      100% { transform: translate3d(0, 0, 0); opacity: 1; }
    }

    @keyframes roll-out-up {
      0% { transform: translate3d(0, 0, 0); opacity: 1; }
      100% { transform: translate3d(0, -44px, 0); opacity: 0; }
    }

    @keyframes roll-in-down {
      0% { transform: translate3d(0, -44px, 0); opacity: 0.12; }
      100% { transform: translate3d(0, 0, 0); opacity: 1; }
    }

    @keyframes roll-out-down {
      0% { transform: translate3d(0, 0, 0); opacity: 1; }
      100% { transform: translate3d(0, 44px, 0); opacity: 0; }
    }

    .pct-sign {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1;
      transform: translateY(-1px);
      color: var(--pct-color, #4ADE80);
      transition: color 180ms ease;
    }

    .status {
      font-size: 11.5px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.005em;
      line-height: 1.3;
      color: #8E9099;
      margin: 0;
      min-height: 15px;
    }

    /* Bottom Meter Assembly: 0 / 40 / 80 / 100 Scale + Recessed Plasma Glass Tube */
    .meter-wrap {
      position: relative;
      z-index: 2;
      width: ${TUBE_W}px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .scale-row {
      width: 100%;
      padding: 0 3px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .scale-tick {
      font-size: 10.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.01em;
      line-height: 1;
      color: #52525B;
      transition: color 240ms ease, text-shadow 240ms ease;
    }

    .scale-tick.is-lit {
      color: #FFFFFF;
      text-shadow: 0 0 8px rgba(255, 255, 255, 0.28);
    }

    /* 204x68px Thick Recessed Glass Plasma Chamber (22px radius) */
    .tube {
      position: relative;
      width: ${TUBE_W}px;
      height: ${TUBE_H}px;
      border-radius: 22px;
      background: linear-gradient(180deg, #050608 0%, #0B0C10 52%, #07080B 100%);
      border: 1px solid rgba(255, 255, 255, 0.065);
      box-shadow:
        inset 0 5px 14px rgba(0, 0, 0, 0.92),
        inset 0 -3px 8px rgba(0, 0, 0, 0.72),
        inset 0 1px 0 rgba(255, 255, 255, 0.06),
        0 1px 0 rgba(255, 255, 255, 0.08);
      overflow: hidden;
      cursor: ew-resize;
      touch-action: none;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    .tube:focus-visible {
      outline: 1.5px solid rgba(255, 255, 255, 0.62);
      outline-offset: 3px;
    }

    .plasma-canvas {
      position: absolute;
      inset: 0;
      width: ${TUBE_W}px;
      height: ${TUBE_H}px;
      display: block;
      pointer-events: none;
      z-index: 1;
    }

    /* Embedded Right-Side Pure White Lightning Bolt (submerges past 82%, fades at 95%+) */
    .bolt {
      position: absolute;
      right: 16px;
      top: 50%;
      width: 17px;
      height: 22px;
      transform: translate3d(0, -50%, 0);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      z-index: 3;
      pointer-events: none;
      will-change: opacity, transform, filter;
    }

    /* Curved Upper & Lower Thick Glass Specular Glints */
    .tube-glass {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 4;
      box-shadow:
        inset 0 1.2px 1px rgba(255, 255, 255, 0.14),
        inset 0 -1px 1.2px rgba(255, 255, 255, 0.07),
        inset 0 0 12px rgba(0, 0, 0, 0.38);
    }

    .tube-glass::before {
      content: "";
      position: absolute;
      top: 3px;
      left: 14px;
      right: 14px;
      height: 11px;
      border-radius: 999px;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.22) 0%,
        rgba(255, 255, 255, 0.05) 62%,
        transparent 100%
      );
    }

    .tube-glass::after {
      content: "";
      position: absolute;
      bottom: 3px;
      left: 18px;
      right: 18px;
      height: 6px;
      border-radius: 999px;
      background: linear-gradient(
        0deg,
        rgba(255, 255, 255, 0.12) 0%,
        transparent 100%
      );
    }

    @media (prefers-reduced-motion: reduce) {
      .digit-slot,
      .pct-sign,
      .scale-tick,
      .top-zone {
        transition-duration: 0.01ms !important;
      }
      .digit-glyph.enter-up,
      .digit-glyph.exit-up,
      .digit-glyph.enter-down,
      .digit-glyph.exit-down {
        animation: none !important;
      }
    }
  </style>

  <div class="stage">
    <section class="card" part="card" aria-label="Plasma fluid fast-charge meter">
      <div
        class="top-zone"
        id="top-zone"
        role="button"
        tabindex="0"
        aria-pressed="false"
        aria-label="Toggle automatic fast-charge demonstration cycle"
      >
        <p class="eyebrow">Charge up.</p>
        <div class="readout" aria-live="off">
          <div class="digits" aria-hidden="true">
            <span class="digit-slot is-collapsed" id="slot-h"><span class="digit-glyph">1</span></span>
            <span class="digit-slot" id="slot-t"><span class="digit-glyph">6</span></span>
            <span class="digit-slot" id="slot-o"><span class="digit-glyph">4</span></span>
          </div>
          <span class="pct-sign" id="pct-sign" aria-hidden="true">%</span>
        </div>
        <p class="status" id="status-text">Fast charging · 38 min left</p>
      </div>

      <div class="meter-wrap">
        <div class="scale-row" aria-hidden="true">
          <span class="scale-tick is-lit" data-tick="0">0</span>
          <span class="scale-tick is-lit" data-tick="40">40</span>
          <span class="scale-tick" data-tick="80">80</span>
          <span class="scale-tick" data-tick="100">100</span>
        </div>

        <div
          class="tube"
          id="tube"
          part="tube"
          role="slider"
          tabindex="0"
          aria-label="Battery charge level"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="64"
        >
          <canvas class="plasma-canvas" id="plasma-canvas" aria-hidden="true"></canvas>
          <span class="bolt" id="bolt" aria-hidden="true">
            <svg width="16" height="22" viewBox="0 0 18 24" fill="none">
              <path d="M10.4 1.6L2.6 13.1H9.1L7.6 22.4L15.4 10.9H8.9L10.4 1.6Z" fill="currentColor"/>
            </svg>
          </span>
          <div class="tube-glass" aria-hidden="true"></div>
        </div>
      </div>
    </section>
  </div>
`;

export class PgPlasmaFluidFastChargeCard extends HTMLElement {
  static get observedAttributes() {
    return ['level', 'autoplay'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._topZone = this.shadowRoot.getElementById('top-zone');
    this._slotH = this.shadowRoot.getElementById('slot-h');
    this._slotT = this.shadowRoot.getElementById('slot-t');
    this._slotO = this.shadowRoot.getElementById('slot-o');
    this._pctSign = this.shadowRoot.getElementById('pct-sign');
    this._statusText = this.shadowRoot.getElementById('status-text');
    this._ticks = [...this.shadowRoot.querySelectorAll('.scale-tick')];
    this._tube = this.shadowRoot.getElementById('tube');
    this._canvas = this.shadowRoot.getElementById('plasma-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._bolt = this.shadowRoot.getElementById('bolt');

    // Offscreen plasma synthesis buffer for smooth organic feathered leading wave front
    this._bufCanvas = document.createElement('canvas');
    this._bufCtx = this._bufCanvas.getContext('2d');

    this._level = DEFAULT_LEVEL;
    this._displayLevel = DEFAULT_LEVEL;
    this._levelVel = 0;
    this._autoplay = false;
    this._autoFloat = DEFAULT_LEVEL;
    this._autoPauseTimer = 0;

    // Digit memory for directional rolling odometer transitions
    this._shownDigits = { h: '', t: '6', o: '4' };
    this._digitTimers = new WeakMap();

    this._dragging = false;
    this._pointerId = null;
    this._time = 0;
    this._isVisible = true;
    this._reducedMotion = false;
    this._raf = 0;
    this._lastTs = 0;
    this._intersectionObserver = null;
    this._reducedMotionMql = null;

    this._tick = this._tick.bind(this);
    this._onTopClick = this._onTopClick.bind(this);
    this._onTopKeyDown = this._onTopKeyDown.bind(this);
    this._onTubePointerDown = this._onTubePointerDown.bind(this);
    this._onTubePointerMove = this._onTubePointerMove.bind(this);
    this._onTubePointerUp = this._onTubePointerUp.bind(this);
    this._onTubeKeyDown = this._onTubeKeyDown.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this._onReducedMotionChange = this._onReducedMotionChange.bind(this);
  }

  connectedCallback() {
    this._setupCanvases();
    this._initMediaQueries();
    this._syncFromAttributes(true);
    this._applyReadoutInstant(this._level);
    this._applyScaleAndBolt(this._displayLevel);
    this._renderPlasma();

    this._topZone.addEventListener('click', this._onTopClick);
    this._topZone.addEventListener('keydown', this._onTopKeyDown);
    this._tube.addEventListener('pointerdown', this._onTubePointerDown);
    this._tube.addEventListener('pointermove', this._onTubePointerMove);
    this._tube.addEventListener('pointerup', this._onTubePointerUp);
    this._tube.addEventListener('pointercancel', this._onTubePointerUp);
    this._tube.addEventListener('keydown', this._onTubeKeyDown);
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if (typeof IntersectionObserver !== 'undefined') {
      this._intersectionObserver = new IntersectionObserver(
        (entries) => {
          const vis = Boolean(entries[0] && entries[0].isIntersecting);
          if (vis !== this._isVisible) {
            this._isVisible = vis;
            if (vis) {
              this._lastTs = 0;
              this._startLoop();
            } else {
              this._stopLoop();
            }
          }
        },
        { threshold: 0.1 }
      );
      this._intersectionObserver.observe(this);
    }

    this._startLoop();
  }

  disconnectedCallback() {
    this._stopLoop();
    this._topZone.removeEventListener('click', this._onTopClick);
    this._topZone.removeEventListener('keydown', this._onTopKeyDown);
    this._tube.removeEventListener('pointerdown', this._onTubePointerDown);
    this._tube.removeEventListener('pointermove', this._onTubePointerMove);
    this._tube.removeEventListener('pointerup', this._onTubePointerUp);
    this._tube.removeEventListener('pointercancel', this._onTubePointerUp);
    this._tube.removeEventListener('keydown', this._onTubeKeyDown);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    if (this._intersectionObserver) {
      this._intersectionObserver.disconnect();
      this._intersectionObserver = null;
    }
    if (this._reducedMotionMql) {
      this._reducedMotionMql.removeEventListener('change', this._onReducedMotionChange);
      this._reducedMotionMql = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (!this.isConnected) return;
    this._syncFromAttributes(false, name);
  }

  reset() {
    this._autoplay = false;
    this._autoPauseTimer = 0;
    this._level = DEFAULT_LEVEL;
    this._displayLevel = DEFAULT_LEVEL;
    this._levelVel = 0;
    this._autoFloat = DEFAULT_LEVEL;
    this._topZone.setAttribute('aria-pressed', 'false');
    this._applyReadoutInstant(DEFAULT_LEVEL);
    this._applyScaleAndBolt(DEFAULT_LEVEL);
    this._renderPlasma();
    this._startLoop();
  }

  _setupCanvases() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;

    this._canvas.width = Math.round(TUBE_W * dpr);
    this._canvas.height = Math.round(TUBE_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this._bufCanvas.width = Math.round(TUBE_W * dpr);
    this._bufCanvas.height = Math.round(TUBE_H * dpr);
    this._bufCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _initMediaQueries() {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    this._reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._reducedMotionMql.matches;
    this._reducedMotionMql.addEventListener('change', this._onReducedMotionChange);
  }

  _onReducedMotionChange(e) {
    this._reducedMotion = Boolean(e.matches);
    if (this._reducedMotion) {
      this._stopLoop();
      this._displayLevel = this._level;
      this._levelVel = 0;
      this._applyScaleAndBolt(this._displayLevel);
      this._renderPlasma();
    } else {
      this._lastTs = 0;
      this._startLoop();
    }
  }

  _onVisibilityChange() {
    if (document.hidden) {
      this._stopLoop();
    } else if (this._isVisible) {
      this._lastTs = 0;
      this._startLoop();
    }
  }

  _syncFromAttributes(initial, changedName = null) {
    if (initial || changedName === 'autoplay') {
      const nextAuto = this.hasAttribute('autoplay')
        ? parseBoolAttr(this.getAttribute('autoplay'), false)
        : false;
      this._setAutoplay(nextAuto, false);
    }

    if (initial || changedName === 'level') {
      const parsed = Number(this.getAttribute('level'));
      const nextLv = Number.isFinite(parsed) ? clamp(Math.round(parsed), 0, 100) : DEFAULT_LEVEL;
      if (initial) {
        this._level = nextLv;
        this._displayLevel = nextLv;
        this._autoFloat = nextLv;
        this._applyReadoutInstant(nextLv);
        this._applyScaleAndBolt(nextLv);
      } else if (nextLv !== this._level) {
        this._setLevel(nextLv, 'attr');
      }
    }
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _setAutoplay(enabled, emit = true) {
    const next = Boolean(enabled);
    const changed = next !== this._autoplay;
    this._autoplay = next;
    this._topZone.setAttribute('aria-pressed', String(next));
    this._autoPauseTimer = 0;

    if (next) {
      // Begin dramatic flame->emerald fast-charge cycle from 5% when toggled on from resting 64% or 99%+
      if (changed && (this._level >= 95 || this._level === DEFAULT_LEVEL)) {
        this._autoFloat = 5;
        this._setLevel(5, 'autoplay');
      } else {
        this._autoFloat = this._level;
      }
      this._startLoop();
    }

    if (emit && changed) {
      this._emitParam('autoplay', next);
    }
  }

  _setLevel(nextLevel, source = 'user') {
    const clamped = clamp(Math.round(nextLevel), 0, 100);
    const prev = this._level;
    if (clamped === prev && source !== 'init') return;

    const dir = clamped >= prev ? 1 : -1;
    this._level = clamped;
    this._tube.setAttribute('aria-valuenow', String(clamped));
    this._updateReadoutRolling(clamped, dir);

    if (this._reducedMotion) {
      this._displayLevel = clamped;
      this._levelVel = 0;
      this._applyScaleAndBolt(clamped);
      this._renderPlasma();
    } else {
      this._startLoop();
    }

    if (source === 'user') {
      this._emitParam('level', clamped);
    }

    this.dispatchEvent(new CustomEvent('pg-charge-change', {
      bubbles: true,
      composed: true,
      detail: {
        level: clamped,
        status: formatChargeStatus(clamped),
        autoplay: this._autoplay,
        source
      }
    }));
  }

  _applyReadoutInstant(level) {
    const str = String(clamp(Math.round(level), 0, 100));
    const h = str.length === 3 ? str[0] : '';
    const t = str.length >= 2 ? str[str.length - 2] : '';
    const o = str[str.length - 1];

    this._shownDigits = { h, t, o };
    this._setSlotStatic(this._slotH, h);
    this._setSlotStatic(this._slotT, t);
    this._setSlotStatic(this._slotO, o);
    this._statusText.textContent = formatChargeStatus(level);
    this._tube.setAttribute('aria-valuenow', String(level));
    this._updatePctColor(level);
  }

  _setSlotStatic(slot, ch) {
    slot.classList.toggle('is-collapsed', ch === '');
    slot.innerHTML = `<span class="digit-glyph">${ch || '0'}</span>`;
  }

  _rollSlot(slot, prevCh, nextCh, dir) {
    const wasCollapsed = prevCh === '';
    const willCollapse = nextCh === '';
    slot.classList.toggle('is-collapsed', willCollapse);
    if (willCollapse) return;

    if (wasCollapsed || prevCh === nextCh || this._reducedMotion) {
      slot.innerHTML = `<span class="digit-glyph">${nextCh}</span>`;
      return;
    }

    const oldTimer = this._digitTimers.get(slot);
    if (oldTimer) clearTimeout(oldTimer);

    const outEl = document.createElement('span');
    outEl.className = `digit-glyph ${dir >= 0 ? 'exit-up' : 'exit-down'}`;
    outEl.textContent = prevCh;

    const inEl = document.createElement('span');
    inEl.className = `digit-glyph ${dir >= 0 ? 'enter-up' : 'enter-down'}`;
    inEl.textContent = nextCh;

    slot.innerHTML = '';
    slot.append(outEl, inEl);

    const timer = window.setTimeout(() => {
      if (outEl.parentNode === slot) outEl.remove();
      inEl.classList.remove('enter-up', 'enter-down');
      this._digitTimers.delete(slot);
    }, 280);
    this._digitTimers.set(slot, timer);
  }

  _updateReadoutRolling(level, dir) {
    const str = String(clamp(Math.round(level), 0, 100));
    const nextH = str.length === 3 ? str[0] : '';
    const nextT = str.length >= 2 ? str[str.length - 2] : '';
    const nextO = str[str.length - 1];

    this._rollSlot(this._slotH, this._shownDigits.h, nextH, dir);
    this._rollSlot(this._slotT, this._shownDigits.t, nextT, dir);
    this._rollSlot(this._slotO, this._shownDigits.o, nextO, dir);

    this._shownDigits = { h: nextH, t: nextT, o: nextO };
    this._statusText.textContent = formatChargeStatus(level);
    this._updatePctColor(level);
  }

  _updatePctColor(level) {
    const pal = samplePlasmaPalette(level);
    this._pctSign.style.setProperty('--pct-color', `rgb(${pal.pct[0]}, ${pal.pct[1]}, ${pal.pct[2]})`);
  }

  _applyScaleAndBolt(level) {
    const lv = clamp(level, 0, 100);

    // Light up 0 / 40 / 80 / 100 thresholds as plasma crosses each milestone
    for (const tick of this._ticks) {
      const thresh = Number(tick.dataset.tick || 0);
      const lit = thresh === 0 ? lv > 0.5 : lv >= thresh - 0.5;
      tick.classList.toggle('is-lit', lit);
    }

    // Embedded right-side lightning bolt immersion past 82%, fading out gracefully above 95%
    if (lv <= 82) {
      this._bolt.style.opacity = '0.95';
      this._bolt.style.filter = 'drop-shadow(0 1px 4px rgba(0, 0, 0, 0.42))';
      this._bolt.style.transform = 'translate3d(0, -50%, 0) scale(1)';
    } else if (lv < 95) {
      const t = (lv - 82) / 13; // 0..1
      const op = lerp(0.95, 0.24, t);
      const blur = lerp(0, 1.35, t);
      const sc = lerp(1, 0.91, t);
      this._bolt.style.opacity = op.toFixed(3);
      this._bolt.style.filter = `blur(${blur.toFixed(2)}px) drop-shadow(0 0 8px rgba(74, 222, 128, 0.65))`;
      this._bolt.style.transform = `translate3d(0, -50%, 0) scale(${sc.toFixed(3)})`;
    } else {
      const t = clamp((lv - 95) / 5, 0, 1);
      const op = lerp(0.24, 0, t);
      this._bolt.style.opacity = op.toFixed(3);
      this._bolt.style.filter = 'blur(1.6px)';
      this._bolt.style.transform = 'translate3d(0, -50%, 0) scale(0.86)';
    }
  }

  _updateLevelFromClientX(clientX) {
    const rect = this._tube.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const nextLv = Math.round(ratio * 100);
    if (this._autoplay) {
      this._setAutoplay(false, true);
    }
    this._setLevel(nextLv, 'user');
  }

  _onTopClick() {
    this._setAutoplay(!this._autoplay, true);
  }

  _onTopKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._onTopClick();
    }
  }

  _onTubePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    this._dragging = true;
    this._pointerId = e.pointerId;
    try {
      this._tube.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    this._updateLevelFromClientX(e.clientX);
  }

  _onTubePointerMove(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._updateLevelFromClientX(e.clientX);
  }

  _onTubePointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    try {
      if (this._tube.hasPointerCapture(e.pointerId)) {
        this._tube.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  }

  _onTubeKeyDown(e) {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (this._autoplay) this._setAutoplay(false, true);
      this._setLevel(this._level + step, 'user');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (this._autoplay) this._setAutoplay(false, true);
      this._setLevel(this._level - step, 'user');
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (this._autoplay) this._setAutoplay(false, true);
      this._setLevel(0, 'user');
    } else if (e.key === 'End') {
      e.preventDefault();
      if (this._autoplay) this._setAutoplay(false, true);
      this._setLevel(100, 'user');
    }
  }

  _startLoop() {
    if (this._raf || this._reducedMotion || !this._isVisible || document.hidden) return;
    this._lastTs = 0;
    this._raf = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  _tick(ts) {
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.04) : 0.016;
    this._lastTs = ts;
    this._time += dt;

    // 1. Optional smooth 5% -> 99% fast-charge demonstration loop
    if (this._autoplay && !this._dragging) {
      if (this._autoPauseTimer > 0) {
        this._autoPauseTimer -= dt;
        if (this._autoPauseTimer <= 0) {
          this._autoFloat = 5;
          this._setLevel(5, 'autoplay');
        }
      } else {
        this._autoFloat += dt * 13.5; // Smooth ~7s sweep across 5% -> 99%
        if (this._autoFloat >= 99) {
          this._autoFloat = 99;
          this._setLevel(99, 'autoplay');
          this._autoPauseTimer = 1.45;
        } else {
          const nextInt = Math.floor(this._autoFloat);
          if (nextInt !== this._level) {
            this._setLevel(nextInt, 'autoplay');
          }
        }
      }
    }

    // 2. Smooth damped spring for plasma fill front tracking
    const k = this._dragging ? 340 : 180;
    const c = this._dragging ? 32 : 22;
    const disp = this._level - this._displayLevel;
    const acc = k * disp - c * this._levelVel;
    this._levelVel += acc * dt;
    this._displayLevel += this._levelVel * dt;
    if (Math.abs(disp) < 0.03 && Math.abs(this._levelVel) < 0.08) {
      this._displayLevel = this._level;
      this._levelVel = 0;
    }

    this._applyScaleAndBolt(this._displayLevel);
    this._renderPlasma();

    if (this._isVisible && !document.hidden && !this._reducedMotion) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }

  _renderPlasma() {
    const ctx = this._ctx;
    const bctx = this._bufCtx;
    const lv = clamp(this._displayLevel, 0, 100);
    ctx.clearRect(0, 0, TUBE_W, TUBE_H);

    if (lv <= 0.3) return;

    const pal = samplePlasmaPalette(lv);
    const [dr, dg, db] = pal.deep;
    const [mr, mg, mb] = pal.mid;
    const [br, bg, bb] = pal.bright;
    const [cr, cg, cb] = pal.core;
    const [wr, wg, wb] = pal.wisp;

    const t = this._reducedMotion ? 1.8 : this._time;
    const fillX = clamp((lv / 100) * TUBE_W, 0, TUBE_W);

    // --- Step 1: Synthesize velvety Gaussian volumetric smoke & aurora clouds onto offscreen buffer ---
    bctx.save();
    bctx.globalCompositeOperation = 'source-over';
    bctx.clearRect(0, 0, TUBE_W, TUBE_H);

    const spanW = Math.min(TUBE_W, fillX + 40);

    // Base deep molten fluid bed (soft vertical + diagonal depth, never flat)
    const bedGrad = bctx.createLinearGradient(0, TUBE_H, TUBE_W * 0.9, 0);
    bedGrad.addColorStop(0, `rgb(${Math.round(dr * 0.72)}, ${Math.round(dg * 0.72)}, ${Math.round(db * 0.72)})`);
    bedGrad.addColorStop(0.38, `rgb(${dr}, ${dg}, ${db})`);
    bedGrad.addColorStop(0.76, `rgb(${mr}, ${mg}, ${mb})`);
    bedGrad.addColorStop(1, `rgb(${dr}, ${dg}, ${db})`);
    bctx.fillStyle = bedGrad;
    bctx.fillRect(0, 0, spanW, TUBE_H);

    // Helper: paints a true multi-stop Gaussian-falloff elliptical smoke cloud (zero hard edges)
    const drawGaussianCloud = (cx, cy, rx, ry, rot, col, peakAlpha, mode) => {
      bctx.save();
      bctx.globalCompositeOperation = mode;
      bctx.translate(cx, cy);
      bctx.rotate(rot);
      bctx.scale(1, ry / rx);

      const g = bctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${peakAlpha.toFixed(3)})`);
      g.addColorStop(0.28, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${(peakAlpha * 0.74).toFixed(3)})`);
      g.addColorStop(0.56, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${(peakAlpha * 0.34).toFixed(3)})`);
      g.addColorStop(0.80, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${(peakAlpha * 0.09).toFixed(3)})`);
      g.addColorStop(1, `rgba(${col[0]}, ${col[1]}, ${col[2]}, 0)`);

      bctx.fillStyle = g;
      bctx.beginPath();
      bctx.arc(0, 0, rx, 0, Math.PI * 2);
      bctx.fill();
      bctx.restore();
    };

    // Layer A: Broad velvety smoke swells & elongated aurora core folds
    for (let i = 0; i < PLASMA_PLUMES.length; i++) {
      const p = PLASMA_PLUMES[i];
      const cx = (((p.x0 + t * 0.048 * p.vx) % 1.32) - 0.16) * TUBE_W;
      const cy =
        p.y0 * TUBE_H +
        Math.sin(t * p.vy + p.ph) * 12 +
        Math.cos(t * 0.55 - p.ph * 0.7) * 5;
      if (cx - p.rx > fillX + 44) continue;

      const rot = p.rot + Math.sin(t * 0.36 + p.ph) * 0.24;
      const breath = 0.88 + Math.sin(t * 0.85 + p.ph) * 0.14;
      const col = p.kind === 'wisp' ? [wr, wg, wb] : p.kind === 'core' ? [cr, cg, cb] : [br, bg, bb];
      const mode = p.kind === 'wisp' ? 'lighter' : 'screen';
      drawGaussianCloud(cx, cy, p.rx * breath, p.ry * breath, rot, col, p.a, mode);
    }

    // Layer B: Soft billowing chiaroscuro dark smoke pockets folding gently through the luminous cloud
    const darkTint = [Math.round(dr * 0.55), Math.round(dg * 0.55), Math.round(db * 0.55)];
    for (let i = 0; i < PLASMA_TROUGHS.length; i++) {
      const tr = PLASMA_TROUGHS[i];
      const cx = (((tr.x0 + t * 0.036 * tr.vx) % 1.34) - 0.17) * TUBE_W;
      const cy = tr.y0 * TUBE_H + Math.cos(t * tr.vy + tr.ph) * 11;
      if (cx - tr.rx > fillX + 44) continue;
      const rot = tr.rot + Math.cos(t * 0.3 + tr.ph) * 0.2;
      drawGaussianCloud(cx, cy, tr.rx, tr.ry, rot, darkTint, 0.58, 'multiply');
    }

    // Layer C: Gentle silk aurora inner-glow drift near fluid heart (pure volumetric radiance)
    for (let k = 0; k < 3; k++) {
      const lx = (((0.2 + k * 0.34 + t * 0.032) % 1.24) - 0.12) * TUBE_W;
      const ly = TUBE_H * (0.44 + Math.sin(t * 0.62 + k * 2.1) * 0.14);
      if (lx - 48 > fillX + 36) continue;
      drawGaussianCloud(lx, ly, 46, 17, Math.sin(t * 0.4 + k) * 0.26, [wr, wg, wb], 0.16, 'lighter');
    }

    // --- Step 2: Apply organic billowing cloud-puff feather mask (NEVER a hard straight cutoff!) ---
    if (lv < 99.5) {
      bctx.save();
      bctx.globalCompositeOperation = 'destination-in';

      const feather = Math.min(36, Math.max(16, fillX * 0.6));
      const solidEnd = Math.max(0, fillX - feather * 0.68);
      const fadeEnd = Math.min(TUBE_W, fillX + feather * 0.56);

      // Base soft horizontal gradient body
      const maskGrad = bctx.createLinearGradient(solidEnd, 0, fadeEnd, 0);
      maskGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      maskGrad.addColorStop(0.42, 'rgba(0, 0, 0, 0.86)');
      maskGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0.32)');
      maskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bctx.fillStyle = maskGrad;
      bctx.fillRect(0, 0, fadeEnd, TUBE_H);

      // Billowing organic smoke-front puffs along the leading wave
      bctx.globalCompositeOperation = 'destination-over';
      for (let p = 0; p < 5; p++) {
        const py = (p + 0.5) * (TUBE_H / 5) + Math.sin(t * 1.9 + p * 1.7) * 5;
        const px = fillX - 4 + Math.cos(t * 1.4 + p * 2.1) * 7;
        const pr = 16 + Math.sin(t * 1.2 + p) * 4;
        const puff = bctx.createRadialGradient(px, py, 1, px, py, pr);
        puff.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.42)`);
        puff.addColorStop(0.55, `rgba(${mr}, ${mg}, ${mb}, 0.16)`);
        puff.addColorStop(1, 'rgba(0, 0, 0, 0)');
        bctx.fillStyle = puff;
        bctx.beginPath();
        bctx.arc(px, py, pr, 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.restore();
    }

    bctx.restore();

    // --- Step 3: Composite feathered turbulent plasma onto main tube canvas ---
    ctx.drawImage(this._bufCanvas, 0, 0, TUBE_W, TUBE_H);

    // Subtle soft atmospheric plasma spill right ahead of the feathered wave front
    if (lv < 98) {
      const mistX = clamp(fillX, 4, TUBE_W - 4);
      const mistGrad = ctx.createRadialGradient(mistX, TUBE_H * 0.5, 2, mistX, TUBE_H * 0.5, 34);
      mistGrad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.28)`);
      mistGrad.addColorStop(0.55, `rgba(${mr}, ${mg}, ${mb}, 0.10)`);
      mistGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(Math.max(0, mistX - 36), 0, 72, TUBE_H);
    }

    // --- Step 4: Live matching colored inner-wall specular reflections along top & bottom glass walls ---
    const rimSpan = Math.min(TUBE_W, fillX + 20);
    const topWall = ctx.createLinearGradient(0, 0, 0, 12);
    topWall.addColorStop(0, `rgba(${wr}, ${wg}, ${wb}, 0.34)`);
    topWall.addColorStop(0.45, `rgba(${br}, ${bg}, ${bb}, 0.16)`);
    topWall.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topWall;
    ctx.fillRect(0, 0, rimSpan, 12);

    const botWall = ctx.createLinearGradient(0, TUBE_H, 0, TUBE_H - 12);
    botWall.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.38)`);
    botWall.addColorStop(0.5, `rgba(${br}, ${bg}, ${bb}, 0.14)`);
    botWall.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = botWall;
    ctx.fillRect(0, TUBE_H - 12, rimSpan, 12);
  }
}

if (!customElements.get('pg-plasma-fluid-fast-charge-card')) {
  customElements.define('pg-plasma-fluid-fast-charge-card', PgPlasmaFluidFastChargeCard);
}
