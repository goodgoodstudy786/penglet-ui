const CARD_W = 248;
const CARD_H = 296;
const PEAK_U = 0.72;
const FINAL_EYEBROW = 'REVENUE';
const FINAL_METRIC = '48%';
const FINAL_SUB = 'growth vs last quarter';
const SYNC_TEXT = 'Syncing revenue';
const DECODE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%';

// Strictly pure monochrome optical light palettes
const ACCENTS = {
  mint: {
    id: 'mint',
    label: 'Mint Emerald',
    primary: '#10B981',
    vivid: '#2DD4BF',
    bright: '#99F6E4',
    dot: '#10B981',
    rgb: [16, 185, 129],
    vividRgb: [45, 212, 191],
    brightRgb: [153, 246, 228]
  },
  violet: {
    id: 'violet',
    label: 'Electric Violet',
    primary: '#7C3AED',
    vivid: '#A78BFA',
    bright: '#DDD6FE',
    dot: '#8B5CF6',
    rgb: [124, 58, 237],
    vividRgb: [167, 139, 250],
    brightRgb: [221, 214, 254]
  },
  cyan: {
    id: 'cyan',
    label: 'Glacier Cyan',
    primary: '#0891B2',
    vivid: '#22D3EE',
    bright: '#A5F3FC',
    dot: '#06B6D4',
    rgb: [8, 145, 178],
    vividRgb: [34, 211, 238],
    brightRgb: [165, 243, 252]
  },
  amber: {
    id: 'amber',
    label: 'Solar Amber',
    primary: '#D97706',
    vivid: '#FBBF24',
    bright: '#FDE68A',
    dot: '#F59E0B',
    rgb: [217, 119, 6],
    vividRgb: [251, 191, 36],
    brightRgb: [253, 230, 138]
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Smooth analytic peak curve: gentle approach + subtle dip + iconic luminous summit at u = 0.72
function evalCurveY(u, peakMorph) {
  const baseLine =
    226 -
    u * 14 -
    Math.sin(u * Math.PI * 1.35) * 6.5 +
    Math.sin(u * Math.PI * 3.1) * 2.4;

  // Dramatic Gaussian-Bell summit centered cleanly at u = 0.72
  const dPeak = (u - PEAK_U) / 0.118;
  const summit = 72 * Math.exp(-(dPeak * dPeak));

  // Subtle pre-surge tension dip around u = 0.48
  const dDip = (u - 0.48) / 0.11;
  const dip = 7.5 * Math.exp(-(dDip * dDip));

  // Secondary subtle shoulder rise on left around u = 0.24
  const dLeft = (u - 0.24) / 0.14;
  const shoulder = 6 * Math.exp(-(dLeft * dLeft));

  return baseLine - peakMorph * (summit - dip + shoulder);
}

// Map curve position u -> crisp human percentage (exact 48% at PEAK_U)
function evalCurveMetric(u) {
  const yPeak = evalCurveY(PEAK_U, 1);
  const yLow = 228;
  const y = evalCurveY(u, 1);
  const norm = clamp((yLow - y) / (yLow - yPeak), 0, 1);
  const pct = Math.round(10 + norm * 38);
  let sub = FINAL_SUB;
  if (Math.abs(u - PEAK_U) > 0.045) {
    if (u < 0.28) sub = 'Apr · early baseline';
    else if (u < 0.56) sub = 'May · steady buildup';
    else if (u < PEAK_U) sub = 'Jun · accelerating surge';
    else sub = 'Jul · post-peak settle';
  }
  return { pct, sub };
}

function decodeString(target, progress, seed) {
  const p = clamp(progress, 0, 1);
  if (p >= 0.999) return target;
  const len = target.length;
  const settledCount = Math.floor(p * len);
  let out = '';
  for (let i = 0; i < len; i++) {
    const ch = target[i];
    if (ch === ' ' || i < settledCount) {
      out += ch;
    } else if (i < settledCount + 4) {
      const idx = Math.abs(Math.floor(seed * 37 + i * 13)) % DECODE_GLYPHS.length;
      out += ch === '%' ? '%' : DECODE_GLYPHS[idx];
    } else {
      out += ch === '%' ? '%' : '·';
    }
  }
  return out;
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
      width: 276px;
      max-width: 100%;
      margin: 0 auto;
      padding: 6px 0 8px;
      background: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      --accent-hex: #2DD4BF;
      --accent-bright: #99F6E4;
      --accent-rgb: 16, 185, 129;
      --accent-vivid-rgb: 45, 212, 191;
      --accent-bright-rgb: 153, 246, 228;
      --_dots-bg: rgba(20, 20, 24, 0.065);
      --_dots-border: rgba(20, 20, 24, 0.09);
      --_dot-gap: #F3F2EF;
    }

    .stage[data-theme="dark"] {
      --_dots-bg: rgba(255, 255, 255, 0.065);
      --_dots-border: rgba(255, 255, 255, 0.11);
      --_dot-gap: #1A1918;
    }

    .card-wrap {
      position: relative;
      width: ${CARD_W}px;
      height: ${CARD_H}px;
    }

    /* Soft pure-monochrome external floor aura cast beneath the smoked glass card */
    .card-aura {
      position: absolute;
      left: 22px;
      right: 22px;
      bottom: -16px;
      height: 36px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--accent-vivid-rgb), 0.58) 0%,
        rgba(var(--accent-rgb), 0.24) 56%,
        transparent 82%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: background 340ms ease;
    }

    /* 248x296px Obsidian Mirror-Glass Stat Card (38px radius) */
    .card {
      position: relative;
      width: ${CARD_W}px;
      height: ${CARD_H}px;
      border-radius: 38px;
      background: linear-gradient(
        172deg,
        rgba(24, 25, 30, 0.96) 0%,
        rgba(12, 13, 17, 0.985) 52%,
        rgba(7, 8, 11, 0.995) 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.145);
      box-shadow:
        inset 0 1.25px 0 rgba(255, 255, 255, 0.28),
        inset 0 -1px 0 rgba(var(--accent-bright-rgb), 0.34),
        inset 0 0 28px rgba(var(--accent-rgb), 0.11),
        0 24px 44px -18px rgba(0, 0, 0, 0.74),
        0 10px 26px -10px rgba(var(--accent-rgb), 0.30);
      overflow: hidden;
      isolation: isolate;
      cursor: pointer;
      touch-action: pan-y;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease;
    }

    .card:hover {
      transform: translateY(-1px);
    }

    .card:focus-visible {
      outline: 2px solid var(--accent-bright);
      outline-offset: 4px;
    }

    /* Full-bleed high-DPR peak curve & subsurface glow Canvas */
    .chart-canvas {
      position: absolute;
      inset: 0;
      width: ${CARD_W}px;
      height: ${CARD_H}px;
      display: block;
      pointer-events: none;
      z-index: 1;
    }

    /* Subtle top mirror-glass optical sheen */
    .glass-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        168deg,
        rgba(255, 255, 255, 0.105) 0%,
        rgba(255, 255, 255, 0.025) 26%,
        transparent 48%,
        rgba(255, 255, 255, 0.02) 100%
      );
      pointer-events: none;
      z-index: 3;
    }

    /* Subtle Top-Right Replay Micro-Trigger */
    .replay-btn {
      position: absolute;
      top: 19px;
      right: 19px;
      z-index: 6;
      appearance: none;
      font: inherit;
      width: 26px;
      height: 26px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.065);
      color: rgba(244, 244, 248, 0.72);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .replay-btn:hover {
      background: rgba(255, 255, 255, 0.13);
      border-color: rgba(255, 255, 255, 0.28);
      color: #FFFFFF;
    }

    .replay-btn:active {
      transform: scale(0.92) rotate(-30deg);
    }

    .replay-btn:focus-visible {
      outline: 1.5px solid var(--accent-bright);
      outline-offset: 2px;
    }

    /* Top-Left Core Metric Block */
    .metric-block {
      position: relative;
      z-index: 4;
      padding: 24px 24px 0;
      pointer-events: none;
      transition: opacity 220ms ease, transform 240ms ease;
    }

    .metric-block.is-hidden {
      opacity: 0;
      transform: translateY(-3px);
    }

    .eyebrow {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 650;
      letter-spacing: 0.16em;
      line-height: 1.1;
      text-transform: uppercase;
      color: rgba(232, 236, 240, 0.56);
      margin: 0 0 6px;
    }

    .metric-val {
      font-size: 42px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.04em;
      line-height: 1.02;
      color: #FFFFFF;
      margin: 0 0 6px;
      text-shadow: 0 2px 16px rgba(var(--accent-rgb), 0.24);
    }

    .metric-sub {
      font-size: 11.5px;
      font-weight: 480;
      letter-spacing: -0.005em;
      line-height: 1.25;
      color: rgba(226, 232, 240, 0.58);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Stage 2: Minimal 3-bar dark-glass skeleton placeholder */
    .skeleton-block {
      position: absolute;
      top: 24px;
      left: 24px;
      z-index: 5;
      display: flex;
      flex-direction: column;
      gap: 9px;
      pointer-events: none;
      opacity: 0;
      transform: translateY(3px);
      transition: opacity 180ms ease, transform 200ms ease;
    }

    .skeleton-block.is-visible {
      opacity: 1;
      transform: translateY(0);
    }

    .skel-bar {
      position: relative;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.085);
      border: 1px solid rgba(255, 255, 255, 0.06);
      overflow: hidden;
    }

    .skel-bar::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.16) 48%,
        transparent 100%
      );
      transform: translateX(-100%);
      animation: skel-sweep 760ms ease-in-out infinite;
    }

    @keyframes skel-sweep {
      to { transform: translateX(100%); }
    }

    .skel-sm { width: 58px; height: 9px; }
    .skel-lg { width: 98px; height: 34px; border-radius: 11px; }
    .skel-md { width: 138px; height: 11px; }

    /* Stage 1: Center Typewriter "Syncing revenue" */
    .sync-overlay {
      position: absolute;
      inset: 0;
      z-index: 5;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 200ms ease, transform 220ms ease;
    }

    .sync-overlay.is-visible {
      opacity: 1;
      transform: translateY(0);
    }

    .sync-pill {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 12px;
      font-weight: 550;
      letter-spacing: 0.02em;
      color: rgba(244, 248, 250, 0.90);
      text-shadow: 0 0 14px rgba(var(--accent-vivid-rgb), 0.55);
    }

    .sync-caret {
      display: inline-block;
      width: 1.5px;
      height: 13px;
      border-radius: 1px;
      background: var(--accent-bright);
      box-shadow: 0 0 8px var(--accent-hex);
      animation: caret-blink 560ms steps(2, start) infinite;
    }

    @keyframes caret-blink {
      50% { opacity: 0.15; }
    }

    /* Bottom 4 Pure Monochrome Light Source Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--_dots-bg);
      border: 1px solid var(--_dots-border);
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
      touch-action: manipulation;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.45),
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
        0 0 0 2px var(--_dot-gap),
        0 0 0 3.6px var(--dot-c, #2DD4BF),
        0 0 10px var(--dot-c, #2DD4BF);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #2DD4BF);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .metric-block,
      .skeleton-block,
      .sync-overlay,
      .replay-btn,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .skel-bar::after,
      .sync-caret {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-theme="light">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div
        class="card"
        id="card"
        part="card"
        role="region"
        tabindex="0"
        aria-label="Revenue growth 48% vs last quarter. Hover or drag curve to inspect, click to replay sync sequence."
      >
        <canvas class="chart-canvas" id="chart-canvas" aria-hidden="true"></canvas>
        <div class="glass-sheen" aria-hidden="true"></div>

        <button type="button" class="replay-btn" id="replay-btn" aria-label="Replay revenue sync animation" title="Replay">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13.2 8A5.2 5.2 0 1 1 11.7 4.35L13.5 6.1M13.5 2.8V6.1H10.2" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <header class="metric-block" id="metric-block">
          <p class="eyebrow" id="eyebrow">REVENUE</p>
          <p class="metric-val" id="metric-val">48%</p>
          <p class="metric-sub" id="metric-sub">growth vs last quarter</p>
        </header>

        <div class="skeleton-block" id="skeleton-block" aria-hidden="true">
          <span class="skel-bar skel-sm"></span>
          <span class="skel-bar skel-lg"></span>
          <span class="skel-bar skel-md"></span>
        </div>

        <div class="sync-overlay" id="sync-overlay" aria-hidden="true">
          <span class="sync-pill">
            <span id="sync-text"></span><span class="sync-caret"></span>
          </span>
        </div>
      </div>
    </div>

    <div class="hue-bar" id="hue-bar" role="radiogroup" aria-label="Monochrome light source">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-accent="mint" aria-label="Mint Emerald" style="background:#10B981;--dot-c:#2DD4BF"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-accent="violet" aria-label="Electric Violet" style="background:#7C3AED;--dot-c:#A78BFA"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-accent="cyan" aria-label="Glacier Cyan" style="background:#0891B2;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-accent="amber" aria-label="Solar Amber" style="background:#D97706;--dot-c:#FBBF24"></button>
    </div>
  </div>
`;

export class PgLuminousPeakSyncStatCard extends HTMLElement {
  static get observedAttributes() {
    return ['accent', 'state'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._card = this.shadowRoot.getElementById('card');
    this._canvas = this.shadowRoot.getElementById('chart-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._replayBtn = this.shadowRoot.getElementById('replay-btn');
    this._metricBlock = this.shadowRoot.getElementById('metric-block');
    this._eyebrowEl = this.shadowRoot.getElementById('eyebrow');
    this._metricValEl = this.shadowRoot.getElementById('metric-val');
    this._metricSubEl = this.shadowRoot.getElementById('metric-sub');
    this._skeletonBlock = this.shadowRoot.getElementById('skeleton-block');
    this._syncOverlay = this.shadowRoot.getElementById('sync-overlay');
    this._syncTextEl = this.shadowRoot.getElementById('sync-text');
    this._hueBar = this.shadowRoot.getElementById('hue-bar');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._accent = 'mint';
    this._state = 'revealed'; // 'revealed' | 'replay'

    // Visual curve & orb physics state (defaults directly to full resting 48% peak)
    this._drawProgress = 1; // 0..1 curve reveal along X
    this._peakMorph = 1; // 0..1 vertical summit climb
    this._curveAlpha = 1; // 0..1 overall chart visibility
    this._orbU = PEAK_U; // Current orb normalized X
    this._targetOrbU = PEAK_U;
    this._orbVel = 0;
    this._laserIntensity = 0.28; // Brightens during climb & interactive scrub
    this._targetLaser = 0.28;

    // Replay timeline state
    this._replaying = false;
    this._replayElapsed = 0;

    // Interactive pointer scrub state
    this._scrubbing = false;
    this._pointerDown = false;
    this._downX = 0;
    this._downY = 0;
    this._movedDuringDown = false;

    this._time = 0;
    this._isVisible = true;
    this._reducedMotion = false;
    this._raf = 0;
    this._lastTs = 0;
    this._themeObserver = null;
    this._intersectionObserver = null;
    this._colorSchemeMql = null;
    this._reducedMotionMql = null;

    this._tick = this._tick.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onCardKeyDown = this._onCardKeyDown.bind(this);
    this._onReplayBtnClick = this._onReplayBtnClick.bind(this);
    this._onHueBarClick = this._onHueBarClick.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this._onSchemeChange = this._onSchemeChange.bind(this);
    this._onReducedMotionChange = this._onReducedMotionChange.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._initMediaQueries();
    this._detectTheme();
    this._syncFromAttributes(true);
    this._applyTokens();
    this._renderChart();

    this._card.addEventListener('pointerdown', this._onPointerDown);
    this._card.addEventListener('pointermove', this._onPointerMove);
    this._card.addEventListener('pointerup', this._onPointerUp);
    this._card.addEventListener('pointercancel', this._onPointerUp);
    this._card.addEventListener('pointerleave', this._onPointerLeave);
    this._card.addEventListener('keydown', this._onCardKeyDown);
    this._replayBtn.addEventListener('click', this._onReplayBtnClick);
    this._hueBar.addEventListener('click', this._onHueBarClick);
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this._themeObserver = new MutationObserver(() => {
        this._detectTheme();
      });
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class']
      });
    }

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
    this._card.removeEventListener('pointerdown', this._onPointerDown);
    this._card.removeEventListener('pointermove', this._onPointerMove);
    this._card.removeEventListener('pointerup', this._onPointerUp);
    this._card.removeEventListener('pointercancel', this._onPointerUp);
    this._card.removeEventListener('pointerleave', this._onPointerLeave);
    this._card.removeEventListener('keydown', this._onCardKeyDown);
    this._replayBtn.removeEventListener('click', this._onReplayBtnClick);
    this._hueBar.removeEventListener('click', this._onHueBarClick);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    if (this._intersectionObserver) {
      this._intersectionObserver.disconnect();
      this._intersectionObserver = null;
    }
    if (this._colorSchemeMql) {
      this._colorSchemeMql.removeEventListener('change', this._onSchemeChange);
      this._colorSchemeMql = null;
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
    this._accent = 'mint';
    this._state = 'revealed';
    this._settleToRevealed(false);
    this._applyTokens();
    this._renderChart();
    this._startLoop();
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._canvas.width = Math.round(CARD_W * dpr);
    this._canvas.height = Math.round(CARD_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _initMediaQueries() {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    this._colorSchemeMql = window.matchMedia('(prefers-color-scheme: dark)');
    this._colorSchemeMql.addEventListener('change', this._onSchemeChange);
    this._reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._reducedMotionMql.matches;
    this._reducedMotionMql.addEventListener('change', this._onReducedMotionChange);
  }

  _onSchemeChange() {
    this._detectTheme();
  }

  _onReducedMotionChange(e) {
    this._reducedMotion = Boolean(e.matches);
    if (this._reducedMotion) {
      this._stopLoop();
      this._settleToRevealed(false);
      this._renderChart();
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

  _detectTheme() {
    const html = typeof document !== 'undefined' ? document.documentElement : null;
    const attrTheme = html ? html.getAttribute('data-theme') : null;
    let dark = false;
    if (attrTheme === 'dark') {
      dark = true;
    } else if (attrTheme === 'light') {
      dark = false;
    } else if (this._colorSchemeMql) {
      dark = this._colorSchemeMql.matches;
    }
    this._stage.setAttribute('data-theme', dark ? 'dark' : 'light');
  }

  _syncFromAttributes(initial, changedName = null) {
    if (initial || changedName === 'accent') {
      const rawA = String(this.getAttribute('accent') || 'mint').trim().toLowerCase();
      this._accent = ACCENTS[rawA] ? rawA : 'mint';
      this._applyTokens();
    }

    if (initial || changedName === 'state') {
      const rawS = String(this.getAttribute('state') || 'revealed').trim().toLowerCase();
      const nextState = rawS === 'replay' ? 'replay' : 'revealed';
      if (nextState === 'replay') {
        this._startReplay('attr');
      } else {
        this._state = 'revealed';
        this._settleToRevealed(false);
      }
    }

    this._renderChart();
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _applyTokens() {
    const a = ACCENTS[this._accent] || ACCENTS.mint;
    this._stage.style.setProperty('--accent-hex', a.vivid);
    this._stage.style.setProperty('--accent-bright', a.bright);
    this._stage.style.setProperty('--accent-rgb', a.rgb.join(', '));
    this._stage.style.setProperty('--accent-vivid-rgb', a.vividRgb.join(', '));
    this._stage.style.setProperty('--accent-bright-rgb', a.brightRgb.join(', '));

    for (const btn of this._hueBtns) {
      const active = btn.dataset.accent === this._accent;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  _settleToRevealed(emitParam = true) {
    this._replaying = false;
    this._replayElapsed = 0;
    this._state = 'revealed';
    this._drawProgress = 1;
    this._peakMorph = 1;
    this._curveAlpha = 1;
    this._orbU = PEAK_U;
    this._targetOrbU = PEAK_U;
    this._orbVel = 0;
    this._laserIntensity = 0.28;
    this._targetLaser = 0.28;

    this._syncOverlay.classList.remove('is-visible');
    this._skeletonBlock.classList.remove('is-visible');
    this._metricBlock.classList.remove('is-hidden');
    this._eyebrowEl.textContent = FINAL_EYEBROW;
    this._metricValEl.textContent = FINAL_METRIC;
    this._metricSubEl.textContent = FINAL_SUB;

    if (emitParam) {
      this._emitParam('state', 'revealed');
    }
  }

  _startReplay(source = 'user') {
    this._scrubbing = false;
    this._state = 'replay';

    if (this._reducedMotion) {
      this._settleToRevealed(source === 'user');
      this._renderChart();
      return;
    }

    this._replaying = true;
    this._replayElapsed = 0;
    this._drawProgress = 0;
    this._peakMorph = 0;
    this._curveAlpha = 0;
    this._orbU = 0.06;
    this._targetOrbU = 0.06;
    this._orbVel = 0;
    this._laserIntensity = 0.92;
    this._targetLaser = 0.92;

    this._metricBlock.classList.add('is-hidden');
    this._skeletonBlock.classList.remove('is-visible');
    this._syncOverlay.classList.add('is-visible');
    this._syncTextEl.textContent = '';

    if (source === 'user') {
      this._emitParam('state', 'replay');
    }

    this.dispatchEvent(new CustomEvent('pg-stat-change', {
      bubbles: true,
      composed: true,
      detail: { state: 'replay', accent: this._accent, value: 48 }
    }));

    this._startLoop();
  }

  _updateReplayTimeline(dt) {
    this._replayElapsed += dt;
    const t = this._replayElapsed;

    // Stage 1 (0.00s - 0.76s): Center typewriter "Syncing revenue"
    if (t < 0.76) {
      this._curveAlpha = clamp(1 - t / 0.16, 0, 1) * 0;
      this._metricBlock.classList.add('is-hidden');
      this._skeletonBlock.classList.remove('is-visible');
      this._syncOverlay.classList.add('is-visible');
      const charCount = Math.min(SYNC_TEXT.length, Math.floor((t / 0.44) * SYNC_TEXT.length));
      this._syncTextEl.textContent = SYNC_TEXT.slice(0, charCount);
      return;
    }

    // Stage 2 (0.76s - 1.16s): Dark-glass 3-bar skeleton shimmer in top-left
    if (t < 1.16) {
      this._syncOverlay.classList.remove('is-visible');
      this._skeletonBlock.classList.add('is-visible');
      this._metricBlock.classList.add('is-hidden');
      this._curveAlpha = 0;
      return;
    }

    // Stage 3 (1.16s - 2.02s): Smooth curve draw + horizontal laser glide + elastic upward peak climb
    this._syncOverlay.classList.remove('is-visible');
    const drawT = clamp((t - 1.16) / 0.44, 0, 1);
    const drawEase = 1 - Math.pow(1 - drawT, 3);
    this._curveAlpha = clamp((t - 1.16) / 0.18, 0, 1);
    this._drawProgress = drawEase;

    // Orb glides smoothly along X from 0.08 -> PEAK_U (0.72) as curve draws
    const orbGlideT = clamp((t - 1.18) / 0.56, 0, 1);
    const orbGlideEase = 1 - Math.pow(1 - orbGlideT, 2.8);
    this._orbU = lerp(0.08, PEAK_U, orbGlideEase);
    this._targetOrbU = this._orbU;

    // Elastic upward peak deformation starting at 1.44s with crisp subtle overshoot
    if (t >= 1.44) {
      const climbT = clamp((t - 1.44) / 0.54, 0, 1);
      // Slight underdamped spring overshoot (~1.055 -> 1.0)
      const back = 1 - Math.exp(-6.2 * climbT) * Math.cos(climbT * Math.PI * 1.45);
      this._peakMorph = clamp(back, 0, 1.06);
    } else {
      this._peakMorph = 0;
    }

    this._laserIntensity = lerp(0.95, 0.28, clamp((t - 1.72) / 0.42, 0, 1));

    // Stage 4 (1.62s - 2.08s): Crisp 0.46s character decode into final sharp KPI strings
    if (t >= 1.62) {
      this._skeletonBlock.classList.remove('is-visible');
      this._metricBlock.classList.remove('is-hidden');
      const decT = clamp((t - 1.62) / 0.45, 0, 1);
      const seed = t * 18;
      this._eyebrowEl.textContent = decodeString(FINAL_EYEBROW, clamp(decT * 1.25, 0, 1), seed);
      this._metricValEl.textContent = decodeString(FINAL_METRIC, clamp((decT - 0.08) * 1.2, 0, 1), seed + 5);
      this._metricSubEl.textContent = decodeString(FINAL_SUB, decT, seed + 11);
    }

    // Finish sequence cleanly and return state to 'revealed'
    if (t >= 2.16) {
      this._settleToRevealed(true);
      this.dispatchEvent(new CustomEvent('pg-stat-change', {
        bubbles: true,
        composed: true,
        detail: { state: 'revealed', accent: this._accent, value: 48 }
      }));
    }
  }

  _updateScrubFromClientX(clientX) {
    const rect = this._card.getBoundingClientRect();
    const u = clamp((clientX - rect.left) / Math.max(1, rect.width), 0.07, 0.93);
    this._scrubbing = true;
    this._targetOrbU = u;
    this._targetLaser = 0.95;

    const { pct, sub } = evalCurveMetric(u);
    this._metricValEl.textContent = `${pct}%`;
    this._metricSubEl.textContent = sub;
    this._startLoop();
  }

  _endScrub() {
    if (!this._scrubbing) return;
    this._scrubbing = false;
    this._targetOrbU = PEAK_U;
    this._targetLaser = 0.28;
    this._metricValEl.textContent = FINAL_METRIC;
    this._metricSubEl.textContent = FINAL_SUB;
    this._startLoop();
  }

  _onPointerDown(e) {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('#replay-btn')) {
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this._pointerDown = true;
    this._downX = e.clientX;
    this._downY = e.clientY;
    this._movedDuringDown = false;
    if (e.pointerType !== 'mouse' && !this._replaying) {
      const rect = this._card.getBoundingClientRect();
      if (e.clientY - rect.top >= 104) {
        this._updateScrubFromClientX(e.clientX);
      }
    }
  }

  _onPointerMove(e) {
    if (this._replaying) return;
    const rect = this._card.getBoundingClientRect();
    const relY = e.clientY - rect.top;

    if (this._pointerDown) {
      if (Math.hypot(e.clientX - this._downX, e.clientY - this._downY) > 6) {
        this._movedDuringDown = true;
      }
      if (this._movedDuringDown || relY >= 104) {
        this._updateScrubFromClientX(e.clientX);
      }
      return;
    }

    // Hover scrubbing along lower chart canvas area
    if (e.pointerType === 'mouse') {
      if (relY >= 108 && relY <= rect.height - 6) {
        this._updateScrubFromClientX(e.clientX);
      } else if (this._scrubbing) {
        this._endScrub();
      }
    }
  }

  _onPointerUp(e) {
    if (!this._pointerDown) return;
    const wasClick = !this._movedDuringDown;
    this._pointerDown = false;
    this._movedDuringDown = false;

    if (e.pointerType !== 'mouse') {
      this._endScrub();
    }

    if (wasClick) {
      this._startReplay('user');
    }
  }

  _onPointerLeave() {
    this._pointerDown = false;
    this._movedDuringDown = false;
    this._endScrub();
  }

  _onReplayBtnClick(e) {
    e.stopPropagation();
    this._startReplay('user');
  }

  _onCardKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._startReplay('user');
    }
  }

  _onHueBarClick(e) {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('.hue-dot')
      : null;
    if (!btn) return;
    const nextAccent = btn.dataset.accent;
    if (nextAccent && ACCENTS[nextAccent] && nextAccent !== this._accent) {
      this._accent = nextAccent;
      this._applyTokens();
      this._renderChart();
      this._emitParam('accent', nextAccent);
      this.dispatchEvent(new CustomEvent('pg-stat-change', {
        bubbles: true,
        composed: true,
        detail: { state: this._state, accent: nextAccent, value: 48 }
      }));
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

    if (this._replaying) {
      this._updateReplayTimeline(dt);
    } else {
      // Smooth spring orb tracking during interactive scrub & return-to-peak
      const k = 220;
      const c = 24;
      const disp = this._targetOrbU - this._orbU;
      const acc = k * disp - c * this._orbVel;
      this._orbVel += acc * dt;
      this._orbU += this._orbVel * dt;
      if (Math.abs(disp) < 0.0005 && Math.abs(this._orbVel) < 0.002) {
        this._orbU = this._targetOrbU;
        this._orbVel = 0;
      }
      this._laserIntensity = lerp(this._laserIntensity, this._targetLaser, clamp(dt * 12, 0, 1));
    }

    this._renderChart();

    if (this._isVisible && !document.hidden && !this._reducedMotion) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }

  _renderChart() {
    const ctx = this._ctx;
    const a = ACCENTS[this._accent] || ACCENTS.mint;
    const [r, g, b] = a.rgb;
    const [vr, vg, vb] = a.vividRgb;
    const [br, bg, bb] = a.brightRgb;

    ctx.clearRect(0, 0, CARD_W, CARD_H);

    const orbX = this._orbU * CARD_W;
    const orbY = evalCurveY(this._orbU, this._peakMorph);

    // 1. Large-area pure-monochrome subsurface floor glow mist inside lower card
    const glowAnchorX = lerp(CARD_W * 0.54, orbX, 0.36);
    const floorGlow = ctx.createRadialGradient(
      glowAnchorX,
      CARD_H + 16,
      14,
      CARD_W * 0.52,
      CARD_H - 18,
      188
    );
    floorGlow.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.52)`);
    floorGlow.addColorStop(0.24, `rgba(${vr}, ${vg}, ${vb}, 0.42)`);
    floorGlow.addColorStop(0.58, `rgba(${r}, ${g}, ${b}, 0.16)`);
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 96, CARD_W, CARD_H - 96);

    if (this._curveAlpha <= 0.01 || this._drawProgress <= 0.005) {
      return;
    }

    const alpha = this._curveAlpha;
    const maxDrawX = this._drawProgress * CARD_W;
    const samples = 96;
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = u * CARD_W;
      if (x > maxDrawX + 2) break;
      pts.push({ u, x, y: evalCurveY(u, this._peakMorph) });
    }
    if (pts.length < 2) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    // 2. Restrained monochrome gradient veil filling beneath the luminous curve
    ctx.beginPath();
    ctx.moveTo(pts[0].x, CARD_H);
    for (let i = 0; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[pts.length - 1].x, CARD_H);
    ctx.closePath();

    const areaGrad = ctx.createLinearGradient(0, 128, 0, CARD_H);
    areaGrad.addColorStop(0, `rgba(${vr}, ${vg}, ${vb}, 0.24)`);
    areaGrad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 0.11)`);
    areaGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.02)`);
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // 3. Delicate equidistant vertical micro-glow ticks dissolving downward into bottom mist
    const tickSpacing = 18;
    for (let tx = 16; tx <= Math.min(CARD_W - 14, maxDrawX); tx += tickSpacing) {
      const tu = tx / CARD_W;
      const ty = evalCurveY(tu, this._peakMorph);
      const distToOrb = Math.abs(tx - orbX);
      const prox = Math.exp(-(distToOrb * distToOrb) / (2 * 44 * 44));
      const tickAlpha = 0.09 + prox * 0.24;

      const tg = ctx.createLinearGradient(tx, ty + 4, tx, CARD_H - 12);
      tg.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, ${tickAlpha.toFixed(3)})`);
      tg.addColorStop(0.55, `rgba(${vr}, ${vg}, ${vb}, ${(tickAlpha * 0.42).toFixed(3)})`);
      tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.strokeStyle = tg;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, ty + 4);
      ctx.lineTo(tx, CARD_H - 12);
      ctx.stroke();
    }

    // 4. Multi-pass luminous monochrome Bezier peak curve
    const traceCurve = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    };

    // Pass A: Soft atmospheric bloom behind stroke
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${vr}, ${vg}, ${vb}, 0.26)`;
    ctx.lineWidth = 10;
    traceCurve();
    ctx.stroke();
    ctx.restore();

    // Pass B: Crisp saturated monochrome main stroke
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = `rgba(${vr}, ${vg}, ${vb}, 0.9)`;
    ctx.shadowBlur = 14;
    const strokeGrad = ctx.createLinearGradient(0, 0, CARD_W, 0);
    strokeGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.55)`);
    strokeGrad.addColorStop(0.45, `rgba(${vr}, ${vg}, ${vb}, 0.92)`);
    strokeGrad.addColorStop(PEAK_U, `rgba(${br}, ${bg}, ${bb}, 1)`);
    strokeGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.58)`);
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 2.6;
    traceCurve();
    ctx.stroke();
    ctx.restore();

    // Pass C: Razor-fine incandescent white-tinted ridge concentrated near the active orb / peak
    ctx.save();
    ctx.lineCap = 'round';
    const hotGrad = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 54);
    hotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    hotGrad.addColorStop(0.45, `rgba(${br}, ${bg}, ${bb}, 0.65)`);
    hotGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = hotGrad;
    ctx.lineWidth = 1.5;
    traceCurve();
    ctx.stroke();
    ctx.restore();

    // 5. 1px Vertical Laser Plumb Line dropping straight down from active orb into bottom haze
    if (orbX <= maxDrawX + 4) {
      const lAlpha = clamp(this._laserIntensity, 0.16, 1);
      const laserGrad = ctx.createLinearGradient(orbX, orbY + 4, orbX, CARD_H - 4);
      laserGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.88 * lAlpha).toFixed(3)})`);
      laserGrad.addColorStop(0.28, `rgba(${br}, ${bg}, ${bb}, ${(0.64 * lAlpha).toFixed(3)})`);
      laserGrad.addColorStop(0.76, `rgba(${vr}, ${vg}, ${vb}, ${(0.26 * lAlpha).toFixed(3)})`);
      laserGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = laserGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(orbX, orbY + 4);
      ctx.lineTo(orbX, CARD_H - 4);
      ctx.stroke();

      // 6. Incandescent White Orb Node with Soft Breathing Monochrome Outer Halo
      const breath = this._reducedMotion ? 1 : 1 + Math.sin(this._time * 2.4) * 0.08;
      const haloR = 23 * breath;
      const orbHalo = ctx.createRadialGradient(orbX, orbY, 1, orbX, orbY, haloR);
      orbHalo.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      orbHalo.addColorStop(0.26, `rgba(${br}, ${bg}, ${bb}, 0.72)`);
      orbHalo.addColorStop(0.58, `rgba(${vr}, ${vg}, ${vb}, 0.28)`);
      orbHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = orbHalo;
      ctx.beginPath();
      ctx.arc(orbX, orbY, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp incandescent white bead core
      ctx.save();
      ctx.shadowColor = `rgba(${br}, ${bg}, ${bb}, 0.95)`;
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}

if (!customElements.get('pg-luminous-peak-sync-stat-card')) {
  customElements.define('pg-luminous-peak-sync-stat-card', PgLuminousPeakSyncStatCard);
}
