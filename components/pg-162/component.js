const CARD_W = 248;
const CARD_H = 296;

const MANEUVERS = {
  straight: {
    id: 'straight',
    label: 'Straight',
    cue: 'CONTINUE STRAIGHT',
    street: 'Neftchilar Ave',
    curve: 0
  },
  right: {
    id: 'right',
    label: 'Right',
    cue: 'TURN RIGHT ONTO',
    street: 'Neftchilar Ave',
    curve: 1
  },
  left: {
    id: 'left',
    label: 'Left',
    cue: 'TURN LEFT ONTO',
    street: 'Neftchilar Ave',
    curve: -1
  }
};

const CRUISE_ORDER = ['straight', 'right', 'left'];
const DEFAULT_MANEUVER = 'right';
const DEFAULT_ACCENT = 'violet';

// Strictly pure monochrome light palettes (zero rainbow gradients)
const ACCENTS = {
  violet: {
    id: 'violet',
    primary: '#7C3AED',
    vivid: '#8B5CF6',
    bright: '#C4B5FD',
    rgb: [124, 58, 237],
    vividRgb: [139, 92, 246],
    brightRgb: [196, 181, 253]
  },
  cyan: {
    id: 'cyan',
    primary: '#0891B2',
    vivid: '#06B6D4',
    bright: '#67E8F9',
    rgb: [8, 145, 178],
    vividRgb: [6, 182, 212],
    brightRgb: [103, 232, 249]
  },
  emerald: {
    id: 'emerald',
    primary: '#059669',
    vivid: '#10B981',
    bright: '#6EE7B7',
    rgb: [5, 150, 105],
    vividRgb: [16, 185, 129],
    brightRgb: [110, 231, 183]
  },
  amber: {
    id: 'amber',
    primary: '#D97706',
    vivid: '#F59E0B',
    bright: '#FDE68A',
    rgb: [217, 119, 6],
    vividRgb: [245, 158, 11],
    brightRgb: [253, 230, 138]
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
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
      --accent-hex: #8B5CF6;
      --accent-bright: #C4B5FD;
      --accent-rgb: 124, 58, 237;
      --accent-vivid-rgb: 139, 92, 246;
      --accent-bright-rgb: 196, 181, 253;
      --_rail-bg: rgba(20, 20, 24, 0.065);
      --_rail-border: rgba(20, 20, 24, 0.095);
      --_rail-ink: rgba(24, 24, 27, 0.58);
      --_rail-ink-hover: rgba(24, 24, 27, 0.88);
      --_rail-active-bg: #17171B;
      --_rail-active-fg: #FFFFFF;
      --_focus-ring: #8B5CF6;
    }

    .stage[data-theme="dark"] {
      --_rail-bg: rgba(255, 255, 255, 0.06);
      --_rail-border: rgba(255, 255, 255, 0.11);
      --_rail-ink: rgba(244, 244, 245, 0.54);
      --_rail-ink-hover: rgba(244, 244, 245, 0.90);
      --_rail-active-bg: rgba(255, 255, 255, 0.14);
      --_rail-active-fg: #FFFFFF;
    }

    .card-wrap {
      position: relative;
      width: ${CARD_W}px;
      height: ${CARD_H}px;
    }

    /* Soft pure-monochrome external floor aura cast below the glass card */
    .card-aura {
      position: absolute;
      left: 22px;
      right: 22px;
      bottom: -16px;
      height: 36px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--accent-vivid-rgb), 0.62) 0%,
        rgba(var(--accent-rgb), 0.24) 55%,
        transparent 82%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: background 360ms ease;
    }

    /* 248x296px Obsidian Mirror-Glass Navigation Card (38px radius) */
    .card {
      position: relative;
      width: ${CARD_W}px;
      height: ${CARD_H}px;
      border-radius: 38px;
      background: linear-gradient(
        172deg,
        rgba(24, 24, 31, 0.96) 0%,
        rgba(12, 12, 17, 0.985) 52%,
        rgba(7, 7, 11, 0.995) 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.145);
      box-shadow:
        inset 0 1.25px 0 rgba(255, 255, 255, 0.28),
        inset 0 -1px 0 rgba(var(--accent-bright-rgb), 0.34),
        inset 0 0 28px rgba(var(--accent-rgb), 0.12),
        0 24px 44px -18px rgba(0, 0, 0, 0.74),
        0 10px 26px -10px rgba(var(--accent-rgb), 0.32);
      overflow: hidden;
      isolation: isolate;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition:
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 320ms ease;
    }

    .card:hover {
      transform: translateY(-1px);
    }

    .card:active {
      transform: scale(0.986);
    }

    .card:focus-visible {
      outline: 2px solid var(--accent-bright);
      outline-offset: 4px;
    }

    /* Full-bleed high-DPR 3D perspective road & floating arrow Canvas */
    .road-canvas {
      position: absolute;
      inset: 0;
      width: ${CARD_W}px;
      height: ${CARD_H}px;
      display: block;
      pointer-events: none;
      z-index: 1;
    }

    /* Subtle mirror-glass top dome reflection */
    .glass-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background:
        linear-gradient(
          168deg,
          rgba(255, 255, 255, 0.105) 0%,
          rgba(255, 255, 255, 0.025) 26%,
          transparent 48%,
          rgba(255, 255, 255, 0.02) 100%
        );
      pointer-events: none;
      z-index: 3;
    }

    /* Top Minimal HUD Header */
    .hud {
      position: relative;
      z-index: 4;
      padding: 23px 22px 0;
      pointer-events: none;
    }

    .hud-cue {
      font-size: 9px;
      font-weight: 680;
      letter-spacing: 0.145em;
      line-height: 1.1;
      text-transform: uppercase;
      color: rgba(232, 232, 240, 0.56);
      margin: 0 0 5px;
      transition: opacity 180ms ease;
    }

    .hud-street {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.028em;
      line-height: 1.18;
      color: #FFFFFF;
      margin: 0;
      text-shadow: 0 1px 10px rgba(0, 0, 0, 0.45);
    }

    .hud-progress-row {
      margin-top: 11px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .progress-track {
      position: relative;
      flex: 1 1 auto;
      height: 3.5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.115);
      overflow: hidden;
    }

    .progress-fill {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 36%;
      border-radius: inherit;
      background: linear-gradient(
        90deg,
        rgba(var(--accent-rgb), 0.72) 0%,
        var(--accent-hex) 72%,
        var(--accent-bright) 100%
      );
      box-shadow: 0 0 10px rgba(var(--accent-vivid-rgb), 0.85);
      will-change: width;
    }

    .hud-dist {
      flex-shrink: 0;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      color: rgba(244, 244, 252, 0.84);
      min-width: 38px;
      text-align: right;
    }

    /* Bottom-Left 48x48px Frosted Glass Maneuver Badge (15px radius) */
    .badge {
      position: absolute;
      left: 18px;
      bottom: 18px;
      z-index: 5;
      width: 48px;
      height: 48px;
      border-radius: 15px;
      background: linear-gradient(
        165deg,
        rgba(255, 255, 255, 0.13) 0%,
        rgba(255, 255, 255, 0.055) 100%
      );
      -webkit-backdrop-filter: blur(14px) saturate(155%);
      backdrop-filter: blur(14px) saturate(155%);
      border: 1px solid rgba(255, 255, 255, 0.19);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.30),
        inset 0 -1px 0 rgba(var(--accent-bright-rgb), 0.18),
        0 10px 20px -8px rgba(0, 0, 0, 0.56);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      pointer-events: none;
    }

    .badge-glyph {
      position: absolute;
      width: 22px;
      height: 22px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transform: scale(0.76) translateY(2px);
      transition:
        opacity 200ms ease,
        transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .badge-glyph.is-active {
      opacity: 1;
      transform: scale(1) translateY(0);
    }

    /* Minimal Bottom Straight / Right / Left Control Pill */
    .mode-pill {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border-radius: 999px;
      background: var(--_rail-bg);
      border: 1px solid var(--_rail-border);
    }

    .mode-btn {
      appearance: none;
      font: inherit;
      border: 0;
      height: 24px;
      padding: 0 11px;
      border-radius: 999px;
      background: transparent;
      color: var(--_rail-ink);
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: pointer;
      outline: none;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 180ms ease, color 180ms ease, transform 140ms ease;
    }

    .mode-btn:hover {
      color: var(--_rail-ink-hover);
    }

    .mode-btn:active {
      transform: scale(0.95);
    }

    .mode-btn.is-active {
      background: var(--_rail-active-bg);
      color: var(--_rail-active-fg);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
    }

    .mode-btn:focus-visible {
      outline: 1.5px solid var(--_focus-ring);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .badge-glyph,
      .mode-btn {
        transition-duration: 0.01ms !important;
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
        role="button"
        tabindex="0"
        aria-label="Luminous perspective navigation card. Click to cycle next turn maneuver."
      >
        <canvas class="road-canvas" id="road-canvas" aria-hidden="true"></canvas>
        <div class="glass-sheen" aria-hidden="true"></div>

        <header class="hud">
          <p class="hud-cue" id="hud-cue">TURN RIGHT ONTO</p>
          <h3 class="hud-street" id="hud-street">Neftchilar Ave</h3>
          <div class="hud-progress-row">
            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill" id="progress-fill"></div>
            </div>
            <span class="hud-dist" id="hud-dist">350 m</span>
          </div>
        </header>

        <div class="badge" part="badge" aria-hidden="true">
          <!-- Straight ↑ -->
          <span class="badge-glyph" data-glyph="straight">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 19.2V5.4M12 5.4L7.2 10.2M12 5.4L16.8 10.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <!-- Right ↱ -->
          <span class="badge-glyph is-active" data-glyph="right">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M7.5 19.2V12.6C7.5 10.28 9.38 8.4 11.7 8.4H17.6M17.6 8.4L13.4 4.4M17.6 8.4L13.4 12.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <!-- Left ↰ -->
          <span class="badge-glyph" data-glyph="left">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M16.5 19.2V12.6C16.5 10.28 14.62 8.4 12.3 8.4H6.4M6.4 8.4L10.6 4.4M6.4 8.4L10.6 12.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </div>
      </div>
    </div>

    <div class="mode-pill" id="mode-pill" role="radiogroup" aria-label="Navigation maneuver">
      <button type="button" class="mode-btn" role="radio" aria-checked="false" data-maneuver="straight">Straight</button>
      <button type="button" class="mode-btn is-active" role="radio" aria-checked="true" data-maneuver="right">Right</button>
      <button type="button" class="mode-btn" role="radio" aria-checked="false" data-maneuver="left">Left</button>
    </div>
  </div>
`;

export class PgLuminousPerspectiveNavCard extends HTMLElement {
  static get observedAttributes() {
    return ['maneuver', 'accent', 'autoplay'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._card = this.shadowRoot.getElementById('card');
    this._canvas = this.shadowRoot.getElementById('road-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._hudCue = this.shadowRoot.getElementById('hud-cue');
    this._progressFill = this.shadowRoot.getElementById('progress-fill');
    this._hudDist = this.shadowRoot.getElementById('hud-dist');
    this._modePill = this.shadowRoot.getElementById('mode-pill');
    this._modeBtns = [...this.shadowRoot.querySelectorAll('.mode-btn')];
    this._glyphs = [...this.shadowRoot.querySelectorAll('.badge-glyph')];

    this._maneuver = DEFAULT_MANEUVER;
    this._accent = DEFAULT_ACCENT;
    this._autoplay = true;

    // Continuous 3D road curvature & floating arrow spring physics
    this._curve = MANEUVERS[DEFAULT_MANEUVER].curve;
    this._targetCurve = MANEUVERS[DEFAULT_MANEUVER].curve;
    this._curveVel = 0;

    // Progress & cruise simulation (350 m -> 120 m)
    this._cruiseProgress = 0; // 0..1 across each maneuver leg
    this._roadPhase = 0;
    this._time = 0;
    this._manualHoldUntil = 0;
    this._lastDisplayedMeters = 350;

    this._isVisible = true;
    this._reducedMotion = false;
    this._raf = 0;
    this._lastTs = 0;
    this._themeObserver = null;
    this._intersectionObserver = null;
    this._colorSchemeMql = null;
    this._reducedMotionMql = null;

    this._tick = this._tick.bind(this);
    this._onCardClick = this._onCardClick.bind(this);
    this._onCardKeyDown = this._onCardKeyDown.bind(this);
    this._onPillClick = this._onPillClick.bind(this);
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
    this._applyHudAndControls();
    this._renderScene();

    this._card.addEventListener('click', this._onCardClick);
    this._card.addEventListener('keydown', this._onCardKeyDown);
    this._modePill.addEventListener('click', this._onPillClick);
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
    this._card.removeEventListener('click', this._onCardClick);
    this._card.removeEventListener('keydown', this._onCardKeyDown);
    this._modePill.removeEventListener('click', this._onPillClick);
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
    this._maneuver = DEFAULT_MANEUVER;
    this._accent = DEFAULT_ACCENT;
    this._autoplay = true;
    this._curve = MANEUVERS[DEFAULT_MANEUVER].curve;
    this._targetCurve = this._curve;
    this._curveVel = 0;
    this._cruiseProgress = 0;
    this._manualHoldUntil = 0;
    this._applyTokens();
    this._applyHudAndControls();
    this._updateProgressHud();
    this._renderScene();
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
      this._curve = this._targetCurve;
      this._curveVel = 0;
      this._cruiseProgress = 0;
      this._updateProgressHud();
      this._renderScene();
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
      const rawAccent = String(this.getAttribute('accent') || DEFAULT_ACCENT).trim().toLowerCase();
      this._accent = ACCENTS[rawAccent] ? rawAccent : DEFAULT_ACCENT;
      this._applyTokens();
    }

    if (initial || changedName === 'autoplay') {
      this._autoplay = this.hasAttribute('autoplay')
        ? parseBoolAttr(this.getAttribute('autoplay'), true)
        : true;
      if (this._autoplay) {
        this._manualHoldUntil = 0;
        this._startLoop();
      }
    }

    if (initial || changedName === 'maneuver') {
      const rawM = String(this.getAttribute('maneuver') || DEFAULT_MANEUVER).trim().toLowerCase();
      const nextM = MANEUVERS[rawM] ? rawM : DEFAULT_MANEUVER;
      if (initial) {
        this._maneuver = nextM;
        this._curve = MANEUVERS[nextM].curve;
        this._targetCurve = this._curve;
        this._curveVel = 0;
        this._cruiseProgress = 0;
        this._applyHudAndControls();
        this._updateProgressHud();
      } else if (nextM !== this._maneuver) {
        this._setManeuver(nextM, 'attr');
      }
    }

    this._renderScene();
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _setManeuver(nextId, source = 'user') {
    if (!MANEUVERS[nextId]) return;
    const prev = this._maneuver;
    this._maneuver = nextId;
    this._targetCurve = MANEUVERS[nextId].curve;
    this._cruiseProgress = 0;

    if (source === 'user' || source === 'attr') {
      // Give the user a comfortable window before autoplay resumes cruising
      this._manualHoldUntil = this._time + 1.4;
    }

    this._applyHudAndControls();
    this._updateProgressHud();

    if (source === 'user' && prev !== nextId) {
      this._emitParam('maneuver', nextId);
    }

    this.dispatchEvent(new CustomEvent('pg-nav-change', {
      bubbles: true,
      composed: true,
      detail: {
        maneuver: nextId,
        cue: MANEUVERS[nextId].cue,
        accent: this._accent,
        source
      }
    }));

    if (this._reducedMotion) {
      this._curve = this._targetCurve;
      this._curveVel = 0;
      this._renderScene();
    } else {
      this._startLoop();
    }
  }

  _applyTokens() {
    const a = ACCENTS[this._accent] || ACCENTS.violet;
    this._stage.style.setProperty('--accent-hex', a.vivid);
    this._stage.style.setProperty('--accent-bright', a.bright);
    this._stage.style.setProperty('--accent-rgb', a.rgb.join(', '));
    this._stage.style.setProperty('--accent-vivid-rgb', a.vividRgb.join(', '));
    this._stage.style.setProperty('--accent-bright-rgb', a.brightRgb.join(', '));
    this._stage.style.setProperty('--_focus-ring', a.vivid);
  }

  _applyHudAndControls() {
    const m = MANEUVERS[this._maneuver] || MANEUVERS.right;
    this._hudCue.textContent = m.cue;

    for (const g of this._glyphs) {
      g.classList.toggle('is-active', g.dataset.glyph === m.id);
    }
    for (const btn of this._modeBtns) {
      const active = btn.dataset.maneuver === m.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  _updateProgressHud() {
    const p = clamp(this._cruiseProgress, 0, 1);
    // Bar fills smoothly from 34% -> 86% as distance counts down 350 m -> 120 m
    const fillPct = 34 + p * 52;
    this._progressFill.style.width = `${fillPct.toFixed(1)}%`;

    // Smoothly step distance in 10 m increments (350 m -> 120 m)
    const meters = Math.round((350 - p * 230) / 10) * 10;
    if (meters !== this._lastDisplayedMeters) {
      this._lastDisplayedMeters = meters;
      this._hudDist.textContent = `${meters} m`;
    }
  }

  _onCardClick() {
    const idx = CRUISE_ORDER.indexOf(this._maneuver);
    const next = CRUISE_ORDER[(idx + 1) % CRUISE_ORDER.length];
    this._setManeuver(next, 'user');
  }

  _onCardKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._onCardClick();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this._setManeuver('right', 'user');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this._setManeuver('left', 'user');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this._setManeuver('straight', 'user');
    }
  }

  _onPillClick(e) {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('.mode-btn')
      : null;
    if (!btn) return;
    const nextM = btn.dataset.maneuver;
    if (nextM && MANEUVERS[nextM]) {
      this._setManeuver(nextM, 'user');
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
    this._roadPhase = (this._roadPhase + dt * 0.58) % 1;

    // 1. Damped spring solves continuous 3D road curvature & arrow banking
    const k = 110;
    const c = 17.5;
    const disp = this._targetCurve - this._curve;
    const acc = k * disp - c * this._curveVel;
    this._curveVel += acc * dt;
    this._curve += this._curveVel * dt;

    if (Math.abs(disp) < 0.0006 && Math.abs(this._curveVel) < 0.002) {
      this._curve = this._targetCurve;
      this._curveVel = 0;
    }

    // 2. Smooth cruise distance advancement & automatic maneuver cycling
    if (this._autoplay && this._time >= this._manualHoldUntil) {
      this._cruiseProgress += dt / 3.4; // ~3.4s calm leg per turn cue
      if (this._cruiseProgress >= 1) {
        this._cruiseProgress = 0;
        const curIdx = CRUISE_ORDER.indexOf(this._maneuver);
        const nextM = CRUISE_ORDER[(curIdx + 1) % CRUISE_ORDER.length];
        this._setManeuver(nextM, 'autoplay');
      }
      this._updateProgressHud();
    } else if (!this._autoplay && this._cruiseProgress < 0.32) {
      // Gentle approach nudge after manual switch even when autoplay is off
      this._cruiseProgress = Math.min(0.32, this._cruiseProgress + dt * 0.14);
      this._updateProgressHud();
    }

    this._renderScene();

    if (this._isVisible && !document.hidden && !this._reducedMotion) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }

  _roadCenterX(t) {
    // Starts centered at foreground bottom (124px), bends smoothly into perspective curve
    const bend = Math.pow(t, 1.62) * 96 * this._curve;
    return CARD_W * 0.5 + bend;
  }

  _roadHalfW(t) {
    // Wide foreground dark-glass corridor narrowing to crisp horizon vanishing throat
    return lerp(86, 13, Math.pow(t, 0.76));
  }

  _roadY(t) {
    // Perspective depth projection from bottom (298px) up to misty horizon (102px)
    const yBottom = CARD_H + 4;
    const yHorizon = 102;
    const projected = 1 - Math.pow(1 - t, 1.55);
    return lerp(yBottom, yHorizon, projected);
  }

  _renderScene() {
    const ctx = this._ctx;
    const a = ACCENTS[this._accent] || ACCENTS.violet;
    const [r, g, b] = a.rgb;
    const [vr, vg, vb] = a.vividRgb;
    const [br, bg, bb] = a.brightRgb;

    ctx.clearRect(0, 0, CARD_W, CARD_H);

    // 1. Large-area pure-monochrome subsurface floor glow haze inside lower card
    const floorGlow = ctx.createRadialGradient(
      CARD_W * 0.5 + this._curve * 10,
      CARD_H + 14,
      14,
      CARD_W * 0.5,
      CARD_H - 18,
      178
    );
    floorGlow.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.54)`);
    floorGlow.addColorStop(0.24, `rgba(${vr}, ${vg}, ${vb}, 0.42)`);
    floorGlow.addColorStop(0.58, `rgba(${r}, ${g}, ${b}, 0.16)`);
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 88, CARD_W, CARD_H - 88);

    // 2. Dark-glass perspective road surface polygon
    const steps = 42;
    const leftPts = [];
    const rightPts = [];
    const centerPts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = this._roadY(t);
      const cx = this._roadCenterX(t);
      const hw = this._roadHalfW(t);
      centerPts.push({ x: cx, y, t, hw });
      leftPts.push({ x: cx - hw, y });
      rightPts.push({ x: cx + hw, y });
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.closePath();

    const roadFill = ctx.createLinearGradient(0, CARD_H, 0, 102);
    roadFill.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.18)`);
    roadFill.addColorStop(0.45, 'rgba(18, 18, 28, 0.46)');
    roadFill.addColorStop(0.85, 'rgba(10, 10, 16, 0.14)');
    roadFill.addColorStop(1, 'rgba(10, 10, 16, 0)');
    ctx.fillStyle = roadFill;
    ctx.fill();

    // Subtle moving perspective depth ribs clipped inside road corridor
    ctx.clip();
    const ribCount = 6;
    for (let k = 0; k < ribCount; k++) {
      const rt = ((k / ribCount) + (1 - this._roadPhase) / ribCount) % 1;
      if (rt < 0.05 || rt > 0.94) continue;
      const ry = this._roadY(rt);
      const rcx = this._roadCenterX(rt);
      const rhw = this._roadHalfW(rt);
      const ribAlpha = Math.sin(rt * Math.PI) * 0.085;
      ctx.strokeStyle = `rgba(${br}, ${bg}, ${bb}, ${ribAlpha.toFixed(3)})`;
      ctx.lineWidth = lerp(1.1, 0.4, rt);
      ctx.beginPath();
      ctx.moveTo(rcx - rhw, ry);
      ctx.lineTo(rcx + rhw, ry);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Crisp translucent silver-white left & right outer lane edge rails
    const drawLaneRail = (pts, alphaPeak) => {
      const railGrad = ctx.createLinearGradient(0, CARD_H, 0, 102);
      railGrad.addColorStop(0, `rgba(255, 255, 255, ${alphaPeak})`);
      railGrad.addColorStop(0.56, `rgba(226, 232, 240, ${(alphaPeak * 0.56).toFixed(3)})`);
      railGrad.addColorStop(0.88, `rgba(226, 232, 240, ${(alphaPeak * 0.14).toFixed(3)})`);
      railGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.save();
      ctx.strokeStyle = railGrad;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
      ctx.restore();
    };
    drawLaneRail(leftPts, 0.44);
    drawLaneRail(rightPts, 0.44);

    // 4. Central High-Saturation Pure-Monochrome Luminous Guidance Light Beam
    this._drawCentralGuidanceBeam(ctx, centerPts, a);

    // 5. Floating 3D Translucent White Navigation Chevron + Vertical Floor Light Pillar
    this._drawFloatingChevron(ctx, a);

    // 6. Soft top atmospheric fade blending horizon cleanly beneath the HUD
    const topFade = ctx.createLinearGradient(0, 76, 0, 126);
    topFade.addColorStop(0, 'rgba(12, 12, 17, 0.94)');
    topFade.addColorStop(0.55, 'rgba(12, 12, 17, 0.36)');
    topFade.addColorStop(1, 'rgba(12, 12, 17, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 76, CARD_W, 50);
  }

  _drawCentralGuidanceBeam(ctx, centerPts, a) {
    const [r, g, b] = a.rgb;
    const [vr, vg, vb] = a.vividRgb;
    const [br, bg, bb] = a.brightRgb;

    // Tapered volumetric passes along perspective centerline (thicker near foreground, fine at horizon)
    const drawTaperedPass = (baseW, endW, rgbaStart, rgbaMid, blur) => {
      ctx.save();
      if (blur > 0) {
        ctx.shadowColor = `rgba(${vr}, ${vg}, ${vb}, 0.85)`;
        ctx.shadowBlur = blur;
      }
      ctx.lineCap = 'round';
      for (let i = 0; i < centerPts.length - 1; i++) {
        const p0 = centerPts[i];
        const p1 = centerPts[i + 1];
        const t = (p0.t + p1.t) * 0.5;
        const fade = Math.pow(1 - t, 0.85);
        if (fade < 0.02) continue;

        ctx.lineWidth = lerp(baseW, endW, Math.pow(t, 0.72));
        ctx.strokeStyle = t < 0.45 ? rgbaStart(fade) : rgbaMid(fade);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Pass 1: Wide atmospheric monochrome bloom
    drawTaperedPass(
      24,
      5,
      (f) => `rgba(${r}, ${g}, ${b}, ${(0.24 * f).toFixed(3)})`,
      (f) => `rgba(${r}, ${g}, ${b}, ${(0.18 * f).toFixed(3)})`,
      0
    );

    // Pass 2: High-saturation pure monochrome guidance beam
    drawTaperedPass(
      9.2,
      2.0,
      (f) => `rgba(${vr}, ${vg}, ${vb}, ${(0.76 * f).toFixed(3)})`,
      (f) => `rgba(${vr}, ${vg}, ${vb}, ${(0.62 * f).toFixed(3)})`,
      10
    );

    // Pass 3: Bright incandescent core filament
    drawTaperedPass(
      3.1,
      0.85,
      (f) => `rgba(${br}, ${bg}, ${bb}, ${(0.96 * f).toFixed(3)})`,
      (f) => `rgba(255, 255, 255, ${(0.88 * f).toFixed(3)})`,
      4
    );

    // Traveling luminous guidance pulse streaming forward along the curve
    const pulseT = this._reducedMotion ? 0.45 : this._roadPhase;
    const pulseIdx = Math.min(centerPts.length - 2, Math.floor(pulseT * (centerPts.length - 1)));
    const pp = centerPts[pulseIdx];
    if (pp && pulseT > 0.05 && pulseT < 0.92) {
      const pulseAlpha = Math.sin(pulseT * Math.PI) * 0.85;
      const pr = lerp(11, 3.5, pulseT);
      const pg = ctx.createRadialGradient(pp.x, pp.y, 0.5, pp.x, pp.y, pr);
      pg.addColorStop(0, `rgba(255, 255, 255, ${pulseAlpha.toFixed(3)})`);
      pg.addColorStop(0.42, `rgba(${br}, ${bg}, ${bb}, ${(pulseAlpha * 0.72).toFixed(3)})`);
      pg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawFloatingChevron(ctx, a) {
    const [r, g, b] = a.rgb;
    const [vr, vg, vb] = a.vividRgb;
    const [br, bg, bb] = a.brightRgb;

    const bob = this._reducedMotion ? 0 : Math.sin(this._time * 2.3) * 2.4;
    // Elastic lateral shift & smooth yaw/bank coupled to live road curvature + velocity overshoot
    const leadX = this._curve * 12 + clamp(this._curveVel * 1.4, -5, 5);
    const ax = CARD_W * 0.5 + leadX;
    const ay = 194 + bob;
    const yaw = this._curve * 0.34 + clamp(this._curveVel * 0.035, -0.12, 0.12);
    const bankScaleX = 1 - Math.abs(this._curve) * 0.06;

    // 1. Soft vertical light pillar connecting the floating chevron directly down to the bottom floor mist
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax - 7, ay + 6);
    ctx.lineTo(ax + 7, ay + 6);
    ctx.lineTo(ax + 24, CARD_H + 4);
    ctx.lineTo(ax - 24, CARD_H + 4);
    ctx.closePath();

    const pillarGrad = ctx.createLinearGradient(ax, ay + 4, ax, CARD_H);
    pillarGrad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.52)`);
    pillarGrad.addColorStop(0.35, `rgba(${vr}, ${vg}, ${vb}, 0.28)`);
    pillarGrad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, 0.16)`);
    pillarGrad.addColorStop(1, `rgba(${vr}, ${vg}, ${vb}, 0.32)`);
    ctx.fillStyle = pillarGrad;
    ctx.fill();

    // Narrow inner bright beam core inside vertical pillar
    const spineGrad = ctx.createLinearGradient(ax, ay + 8, ax, CARD_H);
    spineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    spineGrad.addColorStop(0.45, `rgba(${br}, ${bg}, ${bb}, 0.28)`);
    spineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(ax - 1.4, ay + 8, 2.8, CARD_H - (ay + 8));
    ctx.restore();

    // 2. Sculpted 3D Translucent Luminous Navigation Chevron
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(yaw);
    ctx.scale(bankScaleX, 0.86); // Subtle perspective tilt foreshortening

    // Soft monochrome halo behind 3D chevron
    ctx.shadowColor = `rgba(${vr}, ${vg}, ${vb}, 0.92)`;
    ctx.shadowBlur = 18;

    // 3D bottom thickness extrusion base
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.72)`;
    ctx.beginPath();
    ctx.moveTo(0, -17.5);
    ctx.lineTo(17.5, 16.5);
    ctx.lineTo(0, 10.2);
    ctx.lineTo(-17.5, 16.5);
    ctx.closePath();
    ctx.fill();

    // Left sunlit crystal facet
    ctx.shadowBlur = 8;
    ctx.shadowColor = `rgba(${br}, ${bg}, ${bb}, 0.65)`;
    const leftGrad = ctx.createLinearGradient(-16, -18, 0, 12);
    leftGrad.addColorStop(0, '#FFFFFF');
    leftGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.94)');
    leftGrad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0.88)`);
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(-17, 13.5);
    ctx.lineTo(0, 6.8);
    ctx.closePath();
    ctx.fill();

    // Right delicately shaded facet for unmistakable 3D volume
    ctx.shadowBlur = 0;
    const rightGrad = ctx.createLinearGradient(0, -21, 17, 13.5);
    rightGrad.addColorStop(0, 'rgba(246, 244, 255, 0.96)');
    rightGrad.addColorStop(0.55, `rgba(${br}, ${bg}, ${bb}, 0.84)`);
    rightGrad.addColorStop(1, `rgba(${vr}, ${vg}, ${vb}, 0.88)`);
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(17, 13.5);
    ctx.lineTo(0, 6.8);
    ctx.closePath();
    ctx.fill();

    // Razor-crisp white specular center ridge & rim bevel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -20.5);
    ctx.lineTo(0, 6.6);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(17, 13.5);
    ctx.lineTo(0, 6.8);
    ctx.lineTo(-17, 13.5);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }
}

if (!customElements.get('pg-luminous-perspective-nav-card')) {
  customElements.define('pg-luminous-perspective-nav-card', PgLuminousPerspectiveNavCard);
}
