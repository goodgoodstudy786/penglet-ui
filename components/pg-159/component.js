const STAGE_W = 344;
const STAGE_H = 158;
const BAR_W = 308;
const BAR_H = 64;
const BAR_LEFT = (STAGE_W - BAR_W) / 2; // 18
const BAR_TOP = 66;
const BAR_PAD_X = 14;
const SLOT_W = (BAR_W - BAR_PAD_X * 2) / 5; // 56

const TABS = [
  {
    id: 'home',
    label: 'Home',
    hex: '#8B5CF6',
    bright: '#C4B5FD',
    deep: '#7C3AED',
    rgb: [139, 92, 246],
    brightRgb: [196, 181, 253],
    lightRgb: [124, 58, 237]
  },
  {
    id: 'explore',
    label: 'Explore',
    hex: '#0EA5E9',
    bright: '#7DD3FC',
    deep: '#0284C7',
    rgb: [14, 165, 233],
    brightRgb: [125, 211, 252],
    lightRgb: [2, 132, 199]
  },
  {
    id: 'favorites',
    label: 'Favorites',
    hex: '#F43F5E',
    bright: '#FDA4AF',
    deep: '#E11D48',
    rgb: [244, 63, 94],
    brightRgb: [253, 164, 175],
    lightRgb: [225, 29, 72]
  },
  {
    id: 'alerts',
    label: 'Alerts',
    hex: '#F59E0B',
    bright: '#FDE68A',
    deep: '#D97706',
    rgb: [245, 158, 11],
    brightRgb: [253, 230, 138],
    lightRgb: [217, 119, 6]
  },
  {
    id: 'profile',
    label: 'Profile',
    hex: '#10B981',
    bright: '#6EE7B7',
    deep: '#059669',
    rgb: [16, 185, 129],
    brightRgb: [110, 231, 183],
    lightRgb: [5, 150, 105]
  }
];

// Engaging wide-arc demo sequence showcasing alternating left/right seesaw tilts
const AUTOPLAY_ORDER = [2, 0, 3, 1, 4];
const AUTOPLAY_INTERVAL_MS = 2650;
const MANUAL_COOLDOWN_MS = 3600;
const FLIGHT_DURATION_S = 0.39;
const DEFAULT_TAB_ID = 'favorites';
const DEFAULT_TAB_IDX = 2;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function barTabCenterX(index) {
  return BAR_PAD_X + SLOT_W * (index + 0.5);
}

function stageTabCenterX(index) {
  return BAR_LEFT + barTabCenterX(index);
}

// Precompute hexagonal-staggered halftone dot coordinates inside the 308x64 pill
const HALFTONE_POINTS = (() => {
  const pts = [];
  const dx = 6.2;
  const dy = 5.35;
  const padY = 4.2;
  let row = 0;
  for (let y = padY; y <= BAR_H - padY; y += dy, row++) {
    const xOffset = (row % 2) * (dx * 0.5);
    for (let x = 5 + xOffset; x <= BAR_W - 5; x += dx) {
      pts.push({ x, y });
    }
  }
  return pts;
})();

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: ${STAGE_W}px;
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
      width: ${STAGE_W}px;
      max-width: 100%;
      height: ${STAGE_H}px;
      margin: 0 auto;
      background: transparent;
      overflow: visible;
      --_glass-bg: linear-gradient(
        176deg,
        rgba(255, 255, 255, 0.86) 0%,
        rgba(248, 248, 246, 0.76) 54%,
        rgba(239, 239, 236, 0.84) 100%
      );
      --_glass-border: rgba(24, 24, 27, 0.11);
      --_glass-spec-top: rgba(255, 255, 255, 0.98);
      --_glass-spec-bot: rgba(24, 24, 27, 0.055);
      --_glass-shadow:
        0 14px 28px -14px rgba(20, 20, 24, 0.22),
        0 4px 12px -4px rgba(20, 20, 24, 0.09);
      --_glass-sheen: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.56) 0%,
        rgba(255, 255, 255, 0.10) 34%,
        transparent 56%,
        rgba(255, 255, 255, 0.16) 100%
      );
      --_icon-idle: rgba(24, 24, 27, 0.64);
      --_icon-hover: rgba(24, 24, 27, 0.92);
      --_focus-ring: rgba(24, 24, 27, 0.55);
    }

    .stage[data-theme="dark"] {
      --_glass-bg: linear-gradient(
        176deg,
        rgba(44, 44, 52, 0.74) 0%,
        rgba(22, 22, 27, 0.82) 56%,
        rgba(14, 14, 18, 0.88) 100%
      );
      --_glass-border: rgba(255, 255, 255, 0.145);
      --_glass-spec-top: rgba(255, 255, 255, 0.26);
      --_glass-spec-bot: rgba(255, 255, 255, 0.06);
      --_glass-shadow:
        0 16px 32px -12px rgba(0, 0, 0, 0.74),
        0 4px 14px -4px rgba(0, 0, 0, 0.44);
      --_glass-sheen: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.12) 0%,
        rgba(255, 255, 255, 0.025) 36%,
        transparent 60%,
        rgba(255, 255, 255, 0.04) 100%
      );
      --_icon-idle: rgba(255, 255, 255, 0.68);
      --_icon-hover: rgba(255, 255, 255, 0.96);
      --_focus-ring: rgba(255, 255, 255, 0.72);
    }

    .bar-anchor {
      position: absolute;
      left: ${BAR_LEFT}px;
      top: ${BAR_TOP}px;
      width: ${BAR_W}px;
      height: ${BAR_H}px;
      transform-origin: 50% 50%;
      will-change: transform;
    }

    .bar {
      position: relative;
      width: ${BAR_W}px;
      height: ${BAR_H}px;
      padding: 0 ${BAR_PAD_X}px;
      border-radius: 999px;
      background: var(--_glass-bg);
      -webkit-backdrop-filter: blur(18px) saturate(165%);
      backdrop-filter: blur(18px) saturate(165%);
      border: 1px solid var(--_glass-border);
      box-shadow:
        inset 0 1px 0 var(--_glass-spec-top),
        inset 0 -1px 0 var(--_glass-spec-bot),
        var(--_glass-shadow);
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: center;
      overflow: hidden;
      isolation: isolate;
      transition: background 240ms ease, border-color 240ms ease, box-shadow 240ms ease;
    }

    /* Clipped internal radial halftone dot matrix layer */
    .halftone-canvas {
      position: absolute;
      inset: 0;
      width: ${BAR_W}px;
      height: ${BAR_H}px;
      border-radius: inherit;
      pointer-events: none;
      z-index: 1;
    }

    /* Subtle top optical glass sheen over halftone cavity */
    .bar-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: var(--_glass-sheen);
      pointer-events: none;
      z-index: 2;
    }

    /* Upper + overlay high-DPR droplet flight & impact splash canvas */
    .fx-canvas {
      position: absolute;
      inset: 0;
      width: ${STAGE_W}px;
      height: ${STAGE_H}px;
      pointer-events: none;
      z-index: 6;
    }

    .tab-btn {
      position: relative;
      z-index: 3;
      appearance: none;
      font: inherit;
      height: 100%;
      border: 0;
      padding: 0;
      margin: 0;
      background: transparent;
      color: var(--_icon-idle);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: color 180ms ease;
    }

    .tab-btn:hover {
      color: var(--_icon-hover);
    }

    .tab-btn:focus-visible::after {
      content: "";
      position: absolute;
      inset: 10px 6px;
      border-radius: 999px;
      border: 1.5px solid var(--_focus-ring);
      pointer-events: none;
    }

    .icon-stack {
      position: relative;
      width: 24px;
      height: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transform-origin: 50% 54%;
      will-change: transform, filter;
    }

    .icon-svg {
      position: absolute;
      inset: 0;
      width: 24px;
      height: 24px;
      display: block;
    }

    .icon-outline {
      opacity: 1;
      transform: scale(1);
      transition: opacity 150ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .icon-solid {
      color: var(--tab-accent, #F43F5E);
      opacity: 0;
      transform: scale(0.76);
      transition: opacity 150ms ease, transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .tab-btn.is-active .icon-outline {
      opacity: 0;
      transform: scale(0.84);
    }

    .tab-btn.is-active .icon-solid {
      opacity: 1;
      transform: scale(1.06);
      filter: drop-shadow(0 0 8px var(--tab-glow, rgba(244, 63, 94, 0.42)));
    }

    .stage:not([data-theme="dark"]) .tab-btn.is-active .icon-solid {
      filter: drop-shadow(0 2px 6px var(--tab-glow-light, rgba(244, 63, 94, 0.32)));
    }

    .tab-btn.is-popping .icon-stack {
      animation: icon-impact-pop 380ms cubic-bezier(0.22, 1.48, 0.36, 1);
    }

    @keyframes icon-impact-pop {
      0% { transform: translateY(0) scale(1); }
      24% { transform: translateY(2.2px) scale(0.86, 0.82); }
      62% { transform: translateY(-1.2px) scale(1.16, 1.14); }
      100% { transform: translateY(0) scale(1); }
    }

    @media (prefers-reduced-motion: reduce) {
      .bar,
      .tab-btn,
      .icon-outline,
      .icon-solid {
        transition-duration: 0.01ms !important;
      }
      .tab-btn.is-popping .icon-stack {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-theme="light">
    <div class="bar-anchor" id="bar-anchor">
      <nav class="bar" id="bar" part="bar" role="tablist" aria-label="Primary navigation">
        <canvas class="halftone-canvas" id="halftone-canvas" aria-hidden="true"></canvas>
        <div class="bar-sheen" aria-hidden="true"></div>

        <!-- 0: Home (#8B5CF6 Electric Violet) -->
        <button
          type="button"
          class="tab-btn"
          part="tab"
          role="tab"
          aria-selected="false"
          aria-label="Home"
          tabindex="-1"
          data-tab="home"
          data-idx="0"
          style="--tab-accent:#8B5CF6;--tab-glow:rgba(139,92,246,0.52);--tab-glow-light:rgba(124,58,237,0.34)"
        >
          <span class="icon-stack" aria-hidden="true">
            <svg class="icon-svg icon-outline" viewBox="0 0 24 24" fill="none">
              <path d="M4.2 10.6L12 4.3L19.8 10.6V19C19.8 19.66 19.26 20.2 18.6 20.2H14.6V14.7C14.6 14.04 14.06 13.5 13.4 13.5H10.6C9.94 13.5 9.4 14.04 9.4 14.7V20.2H5.4C4.74 20.2 4.2 19.66 4.2 19V10.6Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <svg class="icon-svg icon-solid" viewBox="0 0 24 24" fill="none">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M11.12 3.68C11.63 3.27 12.37 3.27 12.88 3.68L20.18 9.57C20.51 9.84 20.7 10.24 20.7 10.66V18.9C20.7 20.06 19.76 21 18.6 21H14.5C13.95 21 13.5 20.55 13.5 20V15.1C13.5 14.66 13.14 14.3 12.7 14.3H11.3C10.86 14.3 10.5 14.66 10.5 15.1V20C10.5 20.55 10.05 21 9.5 21H5.4C4.24 21 3.3 20.06 3.3 18.9V10.66C3.3 10.24 3.49 9.84 3.82 9.57L11.12 3.68Z" fill="currentColor"/>
            </svg>
          </span>
        </button>

        <!-- 1: Explore (#0EA5E9 Sky Cyan) -->
        <button
          type="button"
          class="tab-btn"
          part="tab"
          role="tab"
          aria-selected="false"
          aria-label="Explore"
          tabindex="-1"
          data-tab="explore"
          data-idx="1"
          style="--tab-accent:#0EA5E9;--tab-glow:rgba(14,165,233,0.52);--tab-glow-light:rgba(2,132,199,0.34)"
        >
          <span class="icon-stack" aria-hidden="true">
            <svg class="icon-svg icon-outline" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/>
              <path d="M15.45 8.55L13.55 13.55L8.55 15.45L10.45 10.45L15.45 8.55Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            </svg>
            <svg class="icon-svg icon-solid" viewBox="0 0 24 24" fill="none">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.75C6.89 2.75 2.75 6.89 2.75 12C2.75 17.11 6.89 21.25 12 21.25C17.11 21.25 21.25 17.11 21.25 12C21.25 6.89 17.11 2.75 12 2.75ZM16.12 7.88C16.36 8.12 16.43 8.47 16.31 8.79L14.24 14.24C14.15 14.47 13.97 14.65 13.74 14.74L8.29 16.81C7.97 16.93 7.62 16.86 7.38 16.62C7.14 16.38 7.07 16.03 7.19 15.71L9.26 10.26C9.35 10.03 9.53 9.85 9.76 9.76L15.21 7.69C15.53 7.57 15.88 7.64 16.12 7.88ZM12 10.85C11.36 10.85 10.85 11.36 10.85 12C10.85 12.64 11.36 13.15 12 13.15C12.64 13.15 13.15 12.64 13.15 12C13.15 11.36 12.64 10.85 12 10.85Z" fill="currentColor"/>
            </svg>
          </span>
        </button>

        <!-- 2: Favorites (#F43F5E Coral Rose, default active) -->
        <button
          type="button"
          class="tab-btn is-active"
          part="tab"
          role="tab"
          aria-selected="true"
          aria-label="Favorites"
          tabindex="0"
          data-tab="favorites"
          data-idx="2"
          style="--tab-accent:#F43F5E;--tab-glow:rgba(244,63,94,0.52);--tab-glow-light:rgba(225,29,72,0.34)"
        >
          <span class="icon-stack" aria-hidden="true">
            <svg class="icon-svg icon-outline" viewBox="0 0 24 24" fill="none">
              <path d="M12 19.6C12 19.6 4.4 14.95 4.4 9.2C4.4 6.65 6.38 4.7 8.82 4.7C10.35 4.7 11.55 5.45 12 6.55C12.45 5.45 13.65 4.7 15.18 4.7C17.62 4.7 19.6 6.65 19.6 9.2C19.6 14.95 12 19.6 12 19.6Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <svg class="icon-svg icon-solid" viewBox="0 0 24 24" fill="none">
              <path d="M12 20.4C11.72 20.4 11.45 20.31 11.22 20.15C10.12 19.38 3.6 14.68 3.6 9.15C3.6 6.18 5.95 3.9 8.85 3.9C10.22 3.9 11.44 4.47 12 5.42C12.56 4.47 13.78 3.9 15.15 3.9C18.05 3.9 20.4 6.18 20.4 9.15C20.4 14.68 13.88 19.38 12.78 20.15C12.55 20.31 12.28 20.4 12 20.4Z" fill="currentColor"/>
            </svg>
          </span>
        </button>

        <!-- 3: Alerts (#F59E0B Amber Gold) -->
        <button
          type="button"
          class="tab-btn"
          part="tab"
          role="tab"
          aria-selected="false"
          aria-label="Alerts"
          tabindex="-1"
          data-tab="alerts"
          data-idx="3"
          style="--tab-accent:#F59E0B;--tab-glow:rgba(245,158,11,0.52);--tab-glow-light:rgba(217,119,6,0.34)"
        >
          <span class="icon-stack" aria-hidden="true">
            <svg class="icon-svg icon-outline" viewBox="0 0 24 24" fill="none">
              <path d="M6.4 15.4V10.4C6.4 7.3 8.9 4.8 12 4.8C15.1 4.8 17.6 7.3 17.6 10.4V15.4L19.2 17.2H4.8L6.4 15.4Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M9.8 19.8C10.35 20.5 11.12 20.9 12 20.9C12.88 20.9 13.65 20.5 14.2 19.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <svg class="icon-svg icon-solid" viewBox="0 0 24 24" fill="none">
              <path d="M12 3.9C8.4 3.9 5.5 6.8 5.5 10.4V14.85L4.05 16.52C3.61 17.03 3.97 17.82 4.65 17.82H19.35C20.03 17.82 20.39 17.03 19.95 16.52L18.5 14.85V10.4C18.5 6.8 15.6 3.9 12 3.9Z" fill="currentColor"/>
              <path d="M9.4 19.25C9.88 20.42 10.87 21.15 12 21.15C13.13 21.15 14.12 20.42 14.6 19.25H9.4Z" fill="currentColor"/>
            </svg>
          </span>
        </button>

        <!-- 4: Profile (#10B981 Emerald Green) -->
        <button
          type="button"
          class="tab-btn"
          part="tab"
          role="tab"
          aria-selected="false"
          aria-label="Profile"
          tabindex="-1"
          data-tab="profile"
          data-idx="4"
          style="--tab-accent:#10B981;--tab-glow:rgba(16,185,129,0.52);--tab-glow-light:rgba(5,150,105,0.34)"
        >
          <span class="icon-stack" aria-hidden="true">
            <svg class="icon-svg icon-outline" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8.1" r="3.6" stroke="currentColor" stroke-width="1.8"/>
              <path d="M5.2 19.5C6.25 16.15 8.82 14.4 12 14.4C15.18 14.4 17.75 16.15 18.8 19.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <svg class="icon-svg icon-solid" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="7.9" r="4.15" fill="currentColor"/>
              <path d="M12 13.75C8.08 13.75 4.82 16.12 4.1 19.28C3.97 19.86 4.41 20.4 5 20.4H19C19.59 20.4 20.03 19.86 19.9 19.28C19.18 16.12 15.92 13.75 12 13.75Z" fill="currentColor"/>
            </svg>
          </span>
        </button>
      </nav>
    </div>

    <canvas class="fx-canvas" id="fx-canvas" aria-hidden="true"></canvas>
  </div>
`;

export class PgHalftoneDropletGlassTabBar extends HTMLElement {
  static get observedAttributes() {
    return ['active', 'autoplay'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._barAnchor = this.shadowRoot.getElementById('bar-anchor');
    this._bar = this.shadowRoot.getElementById('bar');
    this._htCanvas = this.shadowRoot.getElementById('halftone-canvas');
    this._htCtx = this._htCanvas.getContext('2d');
    this._fxCanvas = this.shadowRoot.getElementById('fx-canvas');
    this._fxCtx = this._fxCanvas.getContext('2d');
    this._tabBtns = [...this.shadowRoot.querySelectorAll('.tab-btn')];

    // Core state
    this._activeIdx = DEFAULT_TAB_IDX; // Currently lit icon + halftone center
    this._pendingIdx = DEFAULT_TAB_IDX; // Destination during droplet flight
    this._autoplay = true;
    this._demoStep = 0;
    this._isDark = false;
    this._isVisible = true;
    this._reducedMotion = false;

    // Halftone bloom state (supports smooth cross-dissolve between old & new blooms)
    this._bloom = {
      idx: DEFAULT_TAB_IDX,
      progress: 1, // 0..1
      shock: 0 // 0..1 shockwave progress
    };
    this._prevBloom = null;

    // Active droplet flight state
    this._droplet = null;

    // Impact beam + micro-splash particles
    this._impact = null;
    this._splashes = [];

    // Coupled 2nd-order spring physics for seesaw tilt & downward dip
    this._tilt = 0;
    this._tiltVel = 0;
    this._dip = 0;
    this._dipVel = 0;
    this._squash = 0;
    this._squashVel = 0;

    // Animation & scheduling handles
    this._raf = 0;
    this._lastTs = 0;
    this._time = 0;
    this._autoTimer = 0;
    this._popTimers = new Map();
    this._themeObserver = null;
    this._intersectionObserver = null;
    this._colorSchemeMql = null;
    this._reducedMotionMql = null;

    this._tick = this._tick.bind(this);
    this._onBarClick = this._onBarClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this._onSchemeChange = this._onSchemeChange.bind(this);
    this._onReducedMotionChange = this._onReducedMotionChange.bind(this);
  }

  connectedCallback() {
    this._setupCanvases();
    this._initMediaQueries();
    this._detectTheme();
    this._syncFromAttributes(true);
    this._applyActiveClasses();
    this._renderAll();

    this._bar.addEventListener('click', this._onBarClick);
    this._bar.addEventListener('keydown', this._onKeyDown);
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
          const entry = entries[0];
          const vis = Boolean(entry && entry.isIntersecting);
          if (vis !== this._isVisible) {
            this._isVisible = vis;
            if (vis) {
              this._startLoop();
              this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
            } else {
              this._clearAutoplayTimer();
              this._stopLoop();
            }
          }
        },
        { threshold: 0.1 }
      );
      this._intersectionObserver.observe(this);
    }

    this._startLoop();
    this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
  }

  disconnectedCallback() {
    this._stopLoop();
    this._clearAutoplayTimer();
    for (const timer of this._popTimers.values()) clearTimeout(timer);
    this._popTimers.clear();
    this._bar.removeEventListener('click', this._onBarClick);
    this._bar.removeEventListener('keydown', this._onKeyDown);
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
    this._clearAutoplayTimer();
    this._droplet = null;
    this._impact = null;
    this._splashes = [];
    this._prevBloom = null;
    this._tilt = 0;
    this._tiltVel = 0;
    this._dip = 0;
    this._dipVel = 0;
    this._squash = 0;
    this._squashVel = 0;
    this._activeIdx = DEFAULT_TAB_IDX;
    this._pendingIdx = DEFAULT_TAB_IDX;
    this._demoStep = 0;
    this._autoplay = true;
    this._bloom = { idx: DEFAULT_TAB_IDX, progress: 1, shock: 0 };
    this._applyActiveClasses();
    this._applyBarTransform();
    this._renderAll();
    this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
  }

  _setupCanvases() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);

    this._htCanvas.width = Math.round(BAR_W * dpr);
    this._htCanvas.height = Math.round(BAR_H * dpr);
    this._htCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this._fxCanvas.width = Math.round(STAGE_W * dpr);
    this._fxCanvas.height = Math.round(STAGE_H * dpr);
    this._fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
      this._clearAutoplayTimer();
      this._droplet = null;
      this._impact = null;
      this._splashes = [];
      this._tilt = 0;
      this._tiltVel = 0;
      this._dip = 0;
      this._dipVel = 0;
      this._squash = 0;
      this._squashVel = 0;
      this._bloom.progress = 1;
      this._bloom.shock = 0;
      this._applyBarTransform();
      this._renderAll();
      this._stopLoop();
    } else {
      this._startLoop();
      this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
    }
  }

  _onVisibilityChange() {
    if (document.hidden) {
      this._clearAutoplayTimer();
      this._stopLoop();
    } else if (this._isVisible) {
      this._lastTs = 0;
      this._startLoop();
      this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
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
    this._isDark = dark;
    this._stage.setAttribute('data-theme', dark ? 'dark' : 'light');
    this._renderAll();
  }

  _parseBoolAttr(name, fallback) {
    if (!this.hasAttribute(name)) return fallback;
    const raw = String(this.getAttribute(name) || '').trim().toLowerCase();
    if (raw === 'false' || raw === '0' || raw === 'off' || raw === 'no') return false;
    return true;
  }

  _syncFromAttributes(initial, changedName = null) {
    if (initial || changedName === 'autoplay') {
      this._autoplay = this._parseBoolAttr('autoplay', true);
      if (this._autoplay) {
        this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
      } else {
        this._clearAutoplayTimer();
      }
    }

    if (initial || changedName === 'active') {
      const rawActive = String(this.getAttribute('active') || DEFAULT_TAB_ID).trim().toLowerCase();
      const idx = TABS.findIndex((t) => t.id === rawActive);
      const safeIdx = idx >= 0 ? idx : DEFAULT_TAB_IDX;

      if (initial) {
        this._activeIdx = safeIdx;
        this._pendingIdx = safeIdx;
        this._bloom = { idx: safeIdx, progress: 1, shock: 0 };
        const pos = AUTOPLAY_ORDER.indexOf(safeIdx);
        this._demoStep = pos >= 0 ? pos : 0;
        this._applyActiveClasses();
      } else if (safeIdx !== this._pendingIdx) {
        this._triggerTransition(safeIdx, 'attr');
      }
    }
  }

  _onBarClick(e) {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('.tab-btn')
      : null;
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    if (Number.isInteger(idx) && idx >= 0 && idx < TABS.length) {
      this._triggerTransition(idx, 'user');
    }
  }

  _onKeyDown(e) {
    let next = -1;
    if (e.key === 'ArrowRight') {
      next = (this._pendingIdx + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft') {
      next = (this._pendingIdx - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = TABS.length - 1;
    }
    if (next >= 0) {
      e.preventDefault();
      this._triggerTransition(next, 'user');
      this._tabBtns[next]?.focus();
    }
  }

  _clearAutoplayTimer() {
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = 0;
    }
  }

  _scheduleAutoplay(delayMs) {
    this._clearAutoplayTimer();
    if (!this._autoplay || this._reducedMotion || !this._isVisible || document.hidden) return;
    this._autoTimer = window.setTimeout(() => {
      this._autoTimer = 0;
      if (!this._autoplay || this._reducedMotion || !this._isVisible || document.hidden) return;
      this._demoStep = (this._demoStep + 1) % AUTOPLAY_ORDER.length;
      let nextIdx = AUTOPLAY_ORDER[this._demoStep];
      if (nextIdx === this._pendingIdx) {
        this._demoStep = (this._demoStep + 1) % AUTOPLAY_ORDER.length;
        nextIdx = AUTOPLAY_ORDER[this._demoStep];
      }
      this._triggerTransition(nextIdx, 'autoplay');
      this._scheduleAutoplay(AUTOPLAY_INTERVAL_MS);
    }, delayMs);
  }

  _triggerTransition(targetIdx, source = 'user') {
    if (targetIdx < 0 || targetIdx >= TABS.length) return;

    // Immediately honor manual interaction & reset autoplay countdown
    if (source === 'user' || source === 'attr') {
      const pos = AUTOPLAY_ORDER.indexOf(targetIdx);
      if (pos >= 0) this._demoStep = pos;
      if (this._autoplay) {
        this._scheduleAutoplay(MANUAL_COOLDOWN_MS);
      }
    }

    const tab = TABS[targetIdx];

    // Emit bidirectional parameter sync for user interactions
    if (source === 'user') {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'active', value: tab.id }
      }));
    }

    this.dispatchEvent(new CustomEvent('pg-tab-change', {
      bubbles: true,
      composed: true,
      detail: { active: tab.id, index: targetIdx, color: tab.hex, source }
    }));

    // Instant switch for reduced motion
    if (this._reducedMotion) {
      this._activeIdx = targetIdx;
      this._pendingIdx = targetIdx;
      this._droplet = null;
      this._prevBloom = null;
      this._bloom = { idx: targetIdx, progress: 1, shock: 0 };
      this._applyActiveClasses();
      this._renderAll();
      return;
    }

    // Determine smooth launch origin (from live droplet if interrupting mid-flight, or above active icon)
    let startX;
    let startY;
    const targetX = stageTabCenterX(targetIdx);
    const targetY = BAR_TOP + 22;

    if (this._droplet) {
      const livePos = this._evalDropletPoint(this._droplet, this._droplet.u);
      startX = livePos.x;
      startY = livePos.y;
    } else if (targetIdx === this._activeIdx) {
      // Re-tap active tab: playful short hop from slightly above & offset
      const side = targetIdx >= 2 ? -20 : 20;
      startX = targetX + side;
      startY = BAR_TOP - 8;
    } else {
      startX = stageTabCenterX(this._activeIdx);
      startY = BAR_TOP + 6;
    }

    const span = Math.abs(targetX - startX);
    const apexY = clamp(24 - span * 0.065, 11, 24);
    const ctrl1X = lerp(startX, targetX, 0.24);
    const ctrl1Y = apexY - 2;
    // Second control point directly over targetX ensures vertical accelerated terminal plunge
    const ctrl2X = targetX;
    const ctrl2Y = apexY + 4;

    this._pendingIdx = targetIdx;
    this._droplet = {
      elapsed: 0,
      duration: clamp(FLIGHT_DURATION_S + span * 0.00028, 0.34, 0.45),
      u: 0,
      p0: { x: startX, y: startY },
      p1: { x: ctrl1X, y: ctrl1Y },
      p2: { x: ctrl2X, y: ctrl2Y },
      p3: { x: targetX, y: targetY },
      targetIdx,
      tab
    };

    this._startLoop();
  }

  _evalDropletPoint(d, u) {
    const inv = 1 - u;
    const inv2 = inv * inv;
    const inv3 = inv2 * inv;
    const u2 = u * u;
    const u3 = u2 * u;

    const x = inv3 * d.p0.x + 3 * inv2 * u * d.p1.x + 3 * inv * u2 * d.p2.x + u3 * d.p3.x;
    const y = inv3 * d.p0.y + 3 * inv2 * u * d.p1.y + 3 * inv * u2 * d.p2.y + u3 * d.p3.y;

    // Exact cubic Bezier derivative for velocity-aligned streamlined teardrop orientation
    const dx = 3 * inv2 * (d.p1.x - d.p0.x) + 6 * inv * u * (d.p2.x - d.p1.x) + 3 * u2 * (d.p3.x - d.p2.x);
    const dy = 3 * inv2 * (d.p1.y - d.p0.y) + 6 * inv * u * (d.p2.y - d.p1.y) + 3 * u2 * (d.p3.y - d.p2.y);

    return { x, y, dx, dy };
  }

  _onDropletImpact(d) {
    const idx = d.targetIdx;
    const tab = d.tab;

    // Preserve previous halftone to fade smoothly while new halftone blooms
    if (this._bloom.idx !== idx) {
      this._prevBloom = {
        idx: this._bloom.idx,
        alpha: 0.85
      };
    }

    this._activeIdx = idx;
    this._bloom = {
      idx,
      progress: 0.04,
      shock: 0.02
    };

    this._applyActiveClasses();
    this._triggerIconPop(idx);

    // 1. Vertical optical impact beam + delicate top-rim splash droplets
    const impactX = stageTabCenterX(idx);
    this._impact = {
      x: impactX,
      y: BAR_TOP + 2,
      elapsed: 0,
      duration: 0.24,
      tab
    };

    this._splashes = [];
    const splashCount = 6;
    for (let i = 0; i < splashCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const vx = side * (22 + tier * 20 + Math.random() * 14);
      const vy = -(42 + (2 - tier) * 18 + Math.random() * 16);
      this._splashes.push({
        x: impactX + side * (2 + tier * 1.5),
        y: BAR_TOP + 3,
        vx,
        vy,
        r: 1.9 - tier * 0.35,
        age: 0,
        life: 0.22 + tier * 0.045,
        tab
      });
    }

    // 2. Physical seesaw tilt impulse + cushioned downward dip on the whole glass capsule
    // Lever arm: Home(-1) -> left tilt, Favorites(0) -> level dip, Profile(+1) -> right tilt
    const lever = (idx - 2) / 2;
    this._tiltVel += lever * 54; // Produces crisp ~2.8-3.2 deg peak seesaw tilt with spring rebound
    this._dipVel += 42 + (1 - Math.abs(lever)) * 12; // Produces ~2.2-2.8px downward dip
    this._squashVel += 0.34;
  }

  _triggerIconPop(idx) {
    const btn = this._tabBtns[idx];
    if (!btn) return;
    const oldTimer = this._popTimers.get(idx);
    if (oldTimer) clearTimeout(oldTimer);
    btn.classList.remove('is-popping');
    void btn.offsetWidth;
    btn.classList.add('is-popping');
    const t = window.setTimeout(() => {
      btn.classList.remove('is-popping');
      this._popTimers.delete(idx);
    }, 400);
    this._popTimers.set(idx, t);
  }

  _applyActiveClasses() {
    this._tabBtns.forEach((btn, i) => {
      const active = i === this._activeIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });
  }

  _applyBarTransform() {
    const tiltDeg = clamp(this._tilt, -3.6, 3.6);
    const dipPx = clamp(this._dip, -2, 4.5);
    const sx = 1 + clamp(this._squash * 0.32, -0.014, 0.016);
    const sy = 1 - clamp(this._squash * 0.44, -0.018, 0.022);

    if (
      Math.abs(tiltDeg) < 0.005 &&
      Math.abs(dipPx) < 0.01 &&
      Math.abs(this._squash) < 0.001
    ) {
      this._barAnchor.style.transform = 'none';
    } else {
      this._barAnchor.style.transform =
        `translate3d(0, ${dipPx.toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(3)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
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

    // 1. Update flying droplet along eased-to-accelerated parabolic Bezier
    if (this._droplet) {
      const d = this._droplet;
      d.elapsed += dt;
      const rawT = clamp(d.elapsed / d.duration, 0, 1);
      // Slight launch ease-out + gravity-accelerated terminal plunge
      d.u = rawT < 0.42
        ? 0.42 * (1 - Math.pow(1 - rawT / 0.42, 1.45))
        : 0.42 + 0.58 * Math.pow((rawT - 0.42) / 0.58, 1.26);

      if (rawT >= 1) {
        const landed = this._droplet;
        this._droplet = null;
        this._onDropletImpact(landed);
      }
    }

    // 2. Update impact vertical beam & micro-splashes
    if (this._impact) {
      this._impact.elapsed += dt;
      if (this._impact.elapsed >= this._impact.duration) {
        this._impact = null;
      }
    }

    if (this._splashes.length > 0) {
      for (let i = this._splashes.length - 1; i >= 0; i--) {
        const s = this._splashes[i];
        s.age += dt;
        if (s.age >= s.life) {
          this._splashes.splice(i, 1);
        } else {
          s.vy += 380 * dt; // Gravity
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
      }
    }

    // 3. Update radial halftone bloom expansion & previous bloom dissolve
    if (this._bloom.progress < 1) {
      this._bloom.progress = Math.min(1, this._bloom.progress + dt * 2.75);
    }
    if (this._bloom.shock > 0) {
      this._bloom.shock += dt * 2.35;
      if (this._bloom.shock >= 1) this._bloom.shock = 0;
    }
    if (this._prevBloom) {
      this._prevBloom.alpha -= dt * 3.8;
      if (this._prevBloom.alpha <= 0.01) {
        this._prevBloom = null;
      }
    }

    // 4. Solve coupled damped harmonic springs for seesaw tilt & downward dip
    const tiltAcc = -240 * this._tilt - 15.5 * this._tiltVel;
    this._tiltVel += tiltAcc * dt;
    this._tilt += this._tiltVel * dt;

    const dipAcc = -310 * this._dip - 19 * this._dipVel;
    this._dipVel += dipAcc * dt;
    this._dip += this._dipVel * dt;

    const sqAcc = -320 * this._squash - 20 * this._squashVel;
    this._squashVel += sqAcc * dt;
    this._squash += this._squashVel * dt;

    if (Math.abs(this._tilt) < 0.004 && Math.abs(this._tiltVel) < 0.02) {
      this._tilt = 0;
      this._tiltVel = 0;
    }
    if (Math.abs(this._dip) < 0.006 && Math.abs(this._dipVel) < 0.02) {
      this._dip = 0;
      this._dipVel = 0;
    }
    if (Math.abs(this._squash) < 0.0008 && Math.abs(this._squashVel) < 0.005) {
      this._squash = 0;
      this._squashVel = 0;
    }

    this._applyBarTransform();
    this._renderAll();

    if (this._isVisible && !document.hidden && !this._reducedMotion) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }

  _renderAll() {
    this._renderHalftone();
    this._renderFx();
  }

  _renderHalftone() {
    const ctx = this._htCtx;
    ctx.clearRect(0, 0, BAR_W, BAR_H);

    // Subtle dimming of current bloom while droplet is mid-flight transferring energy
    const flightDim = this._droplet ? 0.72 : 1.0;

    if (this._prevBloom) {
      this._drawHalftoneCluster(ctx, this._prevBloom.idx, 1, 0, this._prevBloom.alpha);
    }
    this._drawHalftoneCluster(
      ctx,
      this._bloom.idx,
      this._bloom.progress,
      this._bloom.shock,
      flightDim
    );
  }

  _drawHalftoneCluster(ctx, tabIdx, progress, shock, opacityMul) {
    const tab = TABS[tabIdx];
    if (!tab || opacityMul <= 0.01) return;

    const cx = barTabCenterX(tabIdx);
    const cy = BAR_H * 0.5;
    // Cubic ease-out with subtle elastic bloom crest
    const eased = 1 - Math.pow(1 - clamp(progress, 0, 1), 3);
    const maxRadius = 82 * (0.28 + 0.72 * eased);
    const shockRadius = shock > 0 ? shock * 88 : -99;

    const [r, g, b] = this._isDark ? tab.rgb : tab.lightRgb;
    const [br, bg, bb] = tab.brightRgb;

    // 1. Ultra-restrained optical tint right behind the active icon (keeps halftone dots crisp, never muddy)
    const tintR = maxRadius * 0.76;
    const baseGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, tintR);
    const tintPeak = (this._isDark ? 0.15 : 0.11) * eased * opacityMul;
    baseGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${tintPeak.toFixed(3)})`);
    baseGrad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(tintPeak * 0.30).toFixed(3)})`);
    baseGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(cx - tintR - 4, 0, tintR * 2 + 8, BAR_H);

    // 2. Crisp Radial Halftone Dot Matrix (larger & brighter near center, finer & softer outward)
    const breathTime = this._reducedMotion ? 0 : this._time;
    const dotMaxR = this._isDark ? 2.25 : 2.18;

    for (let i = 0; i < HALFTONE_POINTS.length; i++) {
      const pt = HALFTONE_POINTS[i];
      const dx = pt.x - cx;
      const dy = (pt.y - cy) * 1.1;
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius) continue;

      const norm = dist / maxRadius; // 0 at center -> 1 at perimeter
      const radialFalloff = Math.pow(1 - norm, 1.22);
      if (radialFalloff <= 0.025) continue;

      // Subtle living breathing wave radiating softly from active icon
      const breath = 1 + Math.sin(breathTime * 1.85 - dist * 0.068) * 0.095;

      // Expanding shockwave ring boost right after droplet impact
      let shockBoost = 0;
      if (shock > 0 && shock < 1) {
        const ringDelta = Math.abs(dist - shockRadius);
        if (ringDelta < 16) {
          shockBoost = Math.cos((ringDelta / 16) * (Math.PI * 0.5)) * (1 - shock) * 0.44;
        }
      }

      const radius = dotMaxR * radialFalloff * breath * (1 + shockBoost);
      if (radius < 0.26) continue;

      const alphaBase = this._isDark ? 0.92 : 0.88;
      const alpha = clamp(
        alphaBase * Math.pow(1 - norm, 1.1) * (0.9 + breath * 0.1 + shockBoost * 0.35) * opacityMul,
        0,
        0.96
      );
      if (alpha < 0.025) continue;

      // Blend inner core dots slightly toward bright highlight in dark mode for jewel-like depth
      const hot = this._isDark ? clamp((1 - norm * 1.45) * 0.46 + shockBoost * 0.5, 0, 0.72) : shockBoost * 0.22;
      const dr = Math.round(lerp(r, br, hot));
      const dg = Math.round(lerp(g, bg, hot));
      const db = Math.round(lerp(b, bb, hot));

      ctx.fillStyle = `rgba(${dr}, ${dg}, ${db}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Delicate monochrome edge refraction hairline along top/bottom glass rim
    const rimSpan = 42 * eased;
    const rimAlpha = (this._isDark ? 0.55 : 0.38) * eased * opacityMul;
    const rimGrad = ctx.createLinearGradient(cx - rimSpan, 0, cx + rimSpan, 0);
    rimGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
    rimGrad.addColorStop(0.5, `rgba(${br}, ${bg}, ${bb}, ${rimAlpha.toFixed(3)})`);
    rimGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = rimGrad;
    ctx.fillRect(cx - rimSpan, BAR_H - 1.4, rimSpan * 2, 1.4);
  }

  _renderFx() {
    const ctx = this._fxCtx;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    // 1. Render vertical impact beam + micro-splash flecks
    if (this._impact) {
      this._drawImpactBeam(ctx, this._impact);
    }

    if (this._splashes.length > 0) {
      for (let i = 0; i < this._splashes.length; i++) {
        const s = this._splashes[i];
        const t = clamp(s.age / s.life, 0, 1);
        const alpha = (1 - t) * (1 - t) * 0.92;
        const [r, g, b] = this._isDark ? s.tab.rgb : s.tab.lightRgb;
        ctx.save();
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.4, s.r * (1 - t * 0.45)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Render flying streamlined liquid droplet
    if (this._droplet) {
      this._drawStreamlinedDroplet(ctx, this._droplet);
    }
  }

  _drawStreamlinedDroplet(ctx, d) {
    const pos = this._evalDropletPoint(d, d.u);
    const speed = Math.hypot(pos.dx, pos.dy);
    const angle = Math.atan2(pos.dy, pos.dx);

    // Extra vertical stretch during terminal gravity plunge (u > 0.62)
    const diveFactor = clamp((d.u - 0.58) / 0.42, 0, 1);
    const speedFactor = clamp(speed / 420, 0, 1.3);

    const baseR = 5.4;
    const headR = baseR * (0.94 - diveFactor * 0.14);
    const tailLen = baseR * (1.85 + speedFactor * 1.15 + diveFactor * 1.55);
    const [r, g, b] = this._isDark ? d.tab.rgb : d.tab.lightRgb;
    const [br, bg, bb] = d.tab.brightRgb;

    // Subtle trailing pinch-off micro-beads behind droplet during fast descent
    if (d.u > 0.16 && d.u < 0.96) {
      const trailOffsets = [0.065, 0.125];
      for (let i = 0; i < trailOffsets.length; i++) {
        const tu = d.u - trailOffsets[i];
        if (tu <= 0.02) continue;
        const tp = this._evalDropletPoint(d, tu);
        const beadR = (1.85 - i * 0.65) * (0.7 + diveFactor * 0.45);
        const beadAlpha = (0.58 - i * 0.22) * Math.sin(d.u * Math.PI);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${clamp(beadAlpha, 0, 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, beadR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    // Soft colored aura around droplet
    ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${this._isDark ? 0.68 : 0.42})`;
    ctx.shadowBlur = 11;

    // C2-smooth aerodynamic teardrop contour (nose at +headR, sleek tapered tail at -tailLen)
    ctx.beginPath();
    ctx.moveTo(headR, 0);
    ctx.bezierCurveTo(
      headR, headR * 0.96,
      -headR * 0.45, headR * 0.84,
      -tailLen, 0
    );
    ctx.bezierCurveTo(
      -headR * 0.45, -headR * 0.84,
      headR, -headR * 0.96,
      headR, 0
    );
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(-tailLen, 0, headR, 0);
    bodyGrad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.22)`);
    bodyGrad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.92)`);
    bodyGrad.addColorStop(0.76, d.tab.hex);
    bodyGrad.addColorStop(1, d.tab.deep);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Inner incandescent liquid core
    ctx.shadowBlur = 0;
    const coreGrad = ctx.createRadialGradient(headR * 0.16, -headR * 0.12, 0.4, 0, 0, headR * 1.15);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
    coreGrad.addColorStop(0.42, `rgba(${br}, ${bg}, ${bb}, 0.45)`);
    coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = coreGrad;
    ctx.fill();

    // Crisp specular liquid meniscus highlight along leading edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(headR * 0.04, -headR * 0.06, headR * 0.62, -Math.PI * 0.56, -Math.PI * 0.08);
    ctx.stroke();

    ctx.restore();
  }

  _drawImpactBeam(ctx, imp) {
    const t = clamp(imp.elapsed / imp.duration, 0, 1);
    const fade = Math.pow(1 - t, 1.8);
    const [r, g, b] = this._isDark ? imp.tab.rgb : imp.tab.lightRgb;
    const [br, bg, bb] = imp.tab.brightRgb;

    const topY = imp.y - 12 * (1 - t * 0.5);
    const botY = imp.y + 34 + t * 14;
    const beamW = lerp(3.4, 1.1, t);

    ctx.save();
    // Colored slender vertical impact streak
    const grad = ctx.createLinearGradient(imp.x, topY, imp.x, botY);
    grad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0)`);
    grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${(fade * 0.92).toFixed(3)})`);
    grad.addColorStop(0.68, `rgba(${br}, ${bg}, ${bb}, ${(fade * 0.72).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${(fade * 0.75).toFixed(3)})`;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = grad;
    ctx.lineWidth = beamW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(imp.x, topY);
    ctx.lineTo(imp.x, botY);
    ctx.stroke();

    // Crisp incandescent white central spine
    ctx.shadowBlur = 0;
    const coreGrad = ctx.createLinearGradient(imp.x, topY + 6, imp.x, botY - 8);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    coreGrad.addColorStop(0.45, `rgba(255, 255, 255, ${(fade * 0.95).toFixed(3)})`);
    coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = Math.max(0.8, beamW * 0.42);
    ctx.beginPath();
    ctx.moveTo(imp.x, topY + 6);
    ctx.lineTo(imp.x, botY - 8);
    ctx.stroke();

    // Subtle horizontal impact ripple glint right on the top glass rim
    const rimW = lerp(10, 34, Math.pow(t, 0.7));
    const rimGrad = ctx.createLinearGradient(imp.x - rimW, imp.y, imp.x + rimW, imp.y);
    rimGrad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0)`);
    rimGrad.addColorStop(0.5, `rgba(${br}, ${bg}, ${bb}, ${(fade * 0.9).toFixed(3)})`);
    rimGrad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0)`);
    ctx.fillStyle = rimGrad;
    ctx.fillRect(imp.x - rimW, imp.y - 0.8, rimW * 2, 1.8);

    ctx.restore();
  }
}

if (!customElements.get('pg-halftone-droplet-glass-tab-bar')) {
  customElements.define('pg-halftone-droplet-glass-tab-bar', PgHalftoneDropletGlassTabBar);
}
