const SPARK_W = 312;
const SPARK_H = 136;

const THEMES = {
  prismatic: {
    id: 'prismatic',
    label: 'Prismatic',
    conic: 'conic-gradient(from 0deg, transparent 0deg, transparent 212deg, rgba(34,211,238,0.18) 236deg, #22D3EE 278deg, #8B5CF6 318deg, #EC4899 346deg, #FFFFFF 356deg, rgba(236,72,153,0.45) 360deg)',
    haloConic: 'conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #22D3EE 276deg, #8B5CF6 318deg, #EC4899 352deg, transparent 360deg)',
    poolA: '34, 211, 238',
    poolB: '139, 92, 246',
    poolC: '236, 72, 153',
    coreRgb: '168, 85, 247',
    accentHex: '#EC4899',
    readyColor: '#67E8F9',
    sparkPalette: ['#22D3EE', '#A78BFA', '#EC4899', '#FFFFFF']
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald Laser',
    conic: 'conic-gradient(from 0deg, transparent 0deg, transparent 212deg, rgba(6,182,212,0.16) 236deg, #06B6D4 278deg, #10B981 318deg, #34D399 346deg, #FFFFFF 356deg, rgba(52,211,153,0.45) 360deg)',
    haloConic: 'conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #06B6D4 278deg, #10B981 320deg, #34D399 352deg, transparent 360deg)',
    poolA: '6, 182, 212',
    poolB: '16, 185, 129',
    poolC: '52, 211, 153',
    coreRgb: '16, 185, 129',
    accentHex: '#10B981',
    readyColor: '#6EE7B7',
    sparkPalette: ['#34D399', '#10B981', '#22D3EE', '#FFFFFF']
  },
  crimson: {
    id: 'crimson',
    label: 'Crimson Nova',
    conic: 'conic-gradient(from 0deg, transparent 0deg, transparent 212deg, rgba(249,115,22,0.18) 236deg, #F97316 278deg, #F43F5E 320deg, #FB7185 346deg, #FFFFFF 356deg, rgba(244,63,94,0.48) 360deg)',
    haloConic: 'conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #F97316 278deg, #F43F5E 322deg, #FB7185 352deg, transparent 360deg)',
    poolA: '249, 115, 22',
    poolB: '244, 63, 94',
    poolC: '251, 113, 133',
    coreRgb: '244, 63, 94',
    accentHex: '#F43F5E',
    readyColor: '#FDA4AF',
    sparkPalette: ['#FB7185', '#F43F5E', '#F97316', '#FFFFFF']
  }
};

const SPEED_DEG_PER_SEC = {
  slow: 72,
  normal: 138,
  fast: 228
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
      height: 188px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 22px;
    }

    /* Interactive 3D & Spark Arena */
    .cta-arena {
      position: relative;
      width: 312px;
      height: 112px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .spark-canvas {
      position: absolute;
      left: 0;
      top: -12px;
      width: 312px;
      height: 136px;
      pointer-events: none;
      z-index: 6;
    }

    /* Diffuse colored reflection pool directly under the capsule */
    .floor-pool {
      position: absolute;
      left: 50%;
      bottom: 8px;
      width: 226px;
      height: 36px;
      border-radius: 50%;
      transform: translateX(calc(-50% + var(--pool-x, 0px)));
      background:
        radial-gradient(
          ellipse at 32% 50%,
          rgba(var(--pool-a, 34, 211, 238), 0.52) 0%,
          transparent 66%
        ),
        radial-gradient(
          ellipse at 68% 50%,
          rgba(var(--pool-c, 236, 72, 153), 0.56) 0%,
          rgba(var(--pool-b, 139, 92, 246), 0.28) 46%,
          transparent 76%
        );
      filter: blur(17px);
      opacity: 0.78;
      pointer-events: none;
      transition: opacity 260ms ease, transform 220ms ease, filter 260ms ease;
    }

    .stage.is-overdrive .floor-pool {
      opacity: 1;
      filter: blur(20px) brightness(1.24);
    }

    .cta-tilt {
      position: relative;
      z-index: 3;
      width: 244px;
      height: 60px;
      transform-style: preserve-3d;
      will-change: transform;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Volumetric blurred comet halo behind the 1px orbital rim */
    .beam-halo {
      position: absolute;
      inset: -3px;
      border-radius: 999px;
      overflow: hidden;
      filter: blur(11px);
      opacity: 0.72;
      pointer-events: none;
      transition: opacity 240ms ease, filter 240ms ease;
    }

    .stage.is-overdrive .beam-halo {
      opacity: 1;
      filter: blur(14px) brightness(1.32);
    }

    .beam-halo-spin,
    .beam-rim-spin {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 296px;
      height: 296px;
      transform: translate(-50%, -50%) rotate(var(--beam-deg, 0deg));
      will-change: transform;
      pointer-events: none;
    }

    .beam-halo-spin {
      background: var(--halo-conic);
    }

    .beam-rim-spin {
      background: var(--rim-conic);
    }

    /* Flagship Obsidian Capsule Trigger Button (244x60px, r=999px) */
    .cta-btn {
      position: relative;
      appearance: none;
      width: 244px;
      height: 60px;
      padding: 1.5px;
      border: 0;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
      box-shadow:
        0 18px 34px -14px rgba(4, 3, 12, 0.78),
        0 4px 16px -6px rgba(var(--pool-b, 139, 92, 246), 0.36);
      cursor: pointer;
      outline: none;
      overflow: hidden;
      display: block;
      transition:
        transform 170ms cubic-bezier(0.34, 1.56, 0.64, 1),
        box-shadow 240ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .cta-btn:active {
      transform: scale(0.955);
    }

    .cta-btn:focus-visible {
      box-shadow:
        0 0 0 2.5px #FFFFFF,
        0 0 0 5px rgba(var(--core-rgb, 168, 85, 247), 0.75),
        0 18px 34px -14px rgba(4, 3, 12, 0.78);
    }

    .stage.is-overdrive .cta-btn {
      box-shadow:
        0 20px 38px -12px rgba(4, 3, 12, 0.84),
        0 0 28px -4px rgba(var(--pool-c, 236, 72, 153), 0.75);
    }

    /* Inner Obsidian Mirror-Glass Capsule Core (masks conic gradient to crisp 1.5px rim) */
    .btn-core {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 100%;
      border-radius: 999px;
      background:
        radial-gradient(96% 80% at 50% 0%, rgba(255, 255, 255, 0.10) 0%, transparent 56%),
        radial-gradient(82% 85% at 88% 100%, rgba(var(--pool-c, 236, 72, 153), 0.22) 0%, transparent 66%),
        radial-gradient(82% 85% at 14% 100%, rgba(var(--pool-a, 34, 211, 238), 0.16) 0%, transparent 66%),
        linear-gradient(164deg, #161423 0%, #0C0B13 54%, #07060C 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(var(--core-rgb, 168, 85, 247), 0.24);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      color: #FFFFFF;
    }

    /* Pointer-following volumetric light core inside obsidian body */
    .pointer-core {
      position: absolute;
      inset: 0;
      border-radius: 999px;
      pointer-events: none;
      opacity: 0;
      background: radial-gradient(
        92px circle at var(--mx, 50%) var(--my, 50%),
        rgba(255, 255, 255, 0.22) 0%,
        rgba(var(--core-rgb, 168, 85, 247), 0.42) 34%,
        rgba(var(--pool-a, 34, 211, 238), 0.16) 58%,
        transparent 78%
      );
      transition: opacity 220ms ease;
    }

    .cta-btn:hover .pointer-core,
    .stage.is-overdrive .pointer-core {
      opacity: 1;
    }

    /* Smooth 3-State Content Layers */
    .label-layer {
      position: absolute;
      inset: 0;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      font-size: 14px;
      font-weight: 650;
      letter-spacing: -0.01em;
      white-space: nowrap;
      transition: opacity 220ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms ease;
    }

    .layer-idle {
      opacity: 1;
      transform: translateY(0) scale(1);
      filter: blur(0px);
    }

    .layer-synth,
    .layer-ready {
      opacity: 0;
      transform: translateY(9px) scale(0.95);
      filter: blur(2px);
      pointer-events: none;
    }

    .stage[data-phase="synthesizing"] .layer-idle {
      opacity: 0;
      transform: translateY(-9px) scale(0.95);
      filter: blur(2px);
      pointer-events: none;
    }

    .stage[data-phase="synthesizing"] .layer-synth {
      opacity: 1;
      transform: translateY(0) scale(1);
      filter: blur(0px);
    }

    .stage[data-phase="ready"] .layer-idle,
    .stage[data-phase="ready"] .layer-synth {
      opacity: 0;
      transform: translateY(-9px) scale(0.95);
      filter: blur(2px);
      pointer-events: none;
    }

    .stage[data-phase="ready"] .layer-ready {
      opacity: 1;
      transform: translateY(0) scale(1);
      filter: blur(0px);
      color: var(--ready-color, #67E8F9);
      text-shadow: 0 0 16px rgba(var(--core-rgb, 168, 85, 247), 0.72);
    }

    .sparkle-svg {
      filter: drop-shadow(0 0 8px rgba(var(--core-rgb, 168, 85, 247), 0.85));
    }

    .spin-svg {
      animation: orbital-spin 720ms linear infinite;
      filter: drop-shadow(0 0 9px rgba(var(--pool-c, 236, 72, 153), 0.9));
    }

    .check-svg {
      filter: drop-shadow(0 0 9px rgba(var(--pool-a, 34, 211, 238), 0.92));
    }

    @keyframes orbital-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Bottom 3 High-Saturation Beam Theme Switcher Capsules */
    .theme-rail {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: var(--pg-olbc-rail-bg, rgba(16, 15, 24, 0.06));
      border: 1px solid var(--pg-olbc-rail-border, rgba(23, 23, 23, 0.09));
    }

    .theme-pill {
      appearance: none;
      border: 0;
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-olbc-pill-fg, #525252);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      transition: background-color 200ms ease, color 200ms ease, box-shadow 200ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .theme-pill:hover {
      color: var(--pg-olbc-pill-hover-fg, #171717);
    }

    .theme-pill:active {
      transform: scale(0.95);
    }

    .theme-pill.is-active {
      background: var(--pg-olbc-pill-active-bg, #14131B);
      color: var(--pg-olbc-pill-active-fg, #FFFFFF);
      box-shadow:
        0 3px 10px -4px rgba(0, 0, 0, 0.45),
        0 0 0 1px rgba(255, 255, 255, 0.12) inset;
    }

    .theme-pill:focus-visible {
      outline: 2px solid var(--pill-c, #EC4899);
      outline-offset: 2px;
    }

    .pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      box-shadow: 0 0 7px var(--pill-c, #EC4899);
    }

    @media (prefers-reduced-motion: reduce) {
      .spin-svg {
        animation: none;
      }
      .cta-tilt,
      .cta-btn,
      .label-layer,
      .pointer-core,
      .floor-pool {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-phase="idle">
    <div class="cta-arena" id="cta-arena">
      <div class="floor-pool" id="floor-pool" aria-hidden="true"></div>
      <canvas class="spark-canvas" id="spark-canvas" aria-hidden="true"></canvas>

      <div class="cta-tilt" id="cta-tilt">
        <div class="beam-halo" aria-hidden="true">
          <div class="beam-halo-spin"></div>
        </div>

        <button type="button" class="cta-btn" id="cta-btn" aria-live="polite" aria-label="Generate with AI">
          <div class="beam-rim-spin" aria-hidden="true"></div>
          <span class="btn-core">
            <span class="pointer-core" aria-hidden="true"></span>

            <span class="label-layer layer-idle">
              <svg class="sparkle-svg" width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M9 1.6L10.65 6.35L15.4 8L10.65 9.65L9 14.4L7.35 9.65L2.6 8L7.35 6.35L9 1.6Z" fill="#FFFFFF"/>
                <path d="M14.5 11.4L15.1 13.1L16.8 13.7L15.1 14.3L14.5 16L13.9 14.3L12.2 13.7L13.9 13.1L14.5 11.4Z" fill="rgba(255,255,255,0.86)"/>
              </svg>
              <span>Generate with AI</span>
            </span>

            <span class="label-layer layer-synth" aria-hidden="true">
              <svg class="spin-svg" width="16" height="16" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="6.5" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
                <path d="M9 2.5A6.5 6.5 0 0 1 15.5 9" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>
              </svg>
              <span>Synthesizing...</span>
            </span>

            <span class="label-layer layer-ready" aria-hidden="true">
              <svg class="check-svg" width="16" height="16" viewBox="0 0 18 18" fill="none">
                <path d="M4.2 9.4L7.5 12.7L14 5.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>Ready to Ship</span>
            </span>
          </span>
        </button>
      </div>
    </div>

    <div class="theme-rail" role="radiogroup" aria-label="Orbital beam theme">
      <button type="button" class="theme-pill is-active" role="radio" aria-checked="true" data-theme="prismatic" style="--pill-c:#EC4899">
        <span class="pill-dot" style="background:linear-gradient(135deg,#22D3EE,#8B5CF6,#EC4899)"></span>
        <span>Prismatic</span>
      </button>
      <button type="button" class="theme-pill" role="radio" aria-checked="false" data-theme="emerald" style="--pill-c:#10B981">
        <span class="pill-dot" style="background:linear-gradient(135deg,#06B6D4,#10B981,#34D399)"></span>
        <span>Emerald Laser</span>
      </button>
      <button type="button" class="theme-pill" role="radio" aria-checked="false" data-theme="crimson" style="--pill-c:#F43F5E">
        <span class="pill-dot" style="background:linear-gradient(135deg,#F97316,#F43F5E,#FB7185)"></span>
        <span>Crimson Nova</span>
      </button>
    </div>
  </div>
`;

export class PgOrbitalLightBeamCta extends HTMLElement {
  static get observedAttributes() {
    return ['theme', 'speed'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._tiltEl = this.shadowRoot.getElementById('cta-tilt');
    this._btn = this.shadowRoot.getElementById('cta-btn');
    this._canvas = this.shadowRoot.getElementById('spark-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._themeBtns = [...this.shadowRoot.querySelectorAll('.theme-pill')];

    this._theme = 'prismatic';
    this._speed = 'normal';
    this._phase = 'idle'; // idle | synthesizing | ready

    this._angle = 32;
    this._curSpeed = SPEED_DEG_PER_SEC.normal;
    this._rotX = 0;
    this._rotY = 0;
    this._targetRotX = 0;
    this._targetRotY = 0;

    this._sparks = [];
    this._timers = [];
    this._raf = 0;
    this._lastTs = 0;
    this._isVisible = true;
    this._observer = null;

    this._onClick = this._onClick.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyThemeTokens();

    this._btn.addEventListener('click', this._onClick);
    this._btn.addEventListener('pointermove', this._onPointerMove);
    this._btn.addEventListener('pointerleave', this._onPointerLeave);

    this._themeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = btn.dataset.theme;
        if (t && THEMES[t]) {
          this._setTheme(t, true);
        }
      });
    });

    if (typeof IntersectionObserver !== 'undefined') {
      this._observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          this._isVisible = visible;
          if (visible && !this._raf && !this._prefersReducedMotion()) {
            this._lastTs = 0;
            this._raf = requestAnimationFrame(this._tick);
          } else if (!visible && this._raf) {
            cancelAnimationFrame(this._raf);
            this._raf = 0;
          }
        },
        { threshold: 0.02 }
      );
      this._observer.observe(this);
    }

    if (!this._prefersReducedMotion()) {
      this._lastTs = 0;
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._stage.style.setProperty('--beam-deg', `${this._angle.toFixed(1)}deg`);
    }
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._clearTimers();
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
    this._btn.removeEventListener('click', this._onClick);
    this._btn.removeEventListener('pointermove', this._onPointerMove);
    this._btn.removeEventListener('pointerleave', this._onPointerLeave);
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
    this._canvas.width = Math.round(SPARK_W * dpr);
    this._canvas.height = Math.round(SPARK_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
  }

  _syncFromAttributes() {
    const rawTheme = String(this.getAttribute('theme') || '').trim().toLowerCase();
    if (THEMES[rawTheme]) {
      this._theme = rawTheme;
    }
    const rawSpeed = String(this.getAttribute('speed') || '').trim().toLowerCase();
    if (SPEED_DEG_PER_SEC[rawSpeed]) {
      this._speed = rawSpeed;
    }
    this._applyThemeTokens();
  }

  reset() {
    this._clearTimers();
    this._theme = 'prismatic';
    this._speed = 'normal';
    this._phase = 'idle';
    this._sparks = [];
    this._rotX = 0;
    this._rotY = 0;
    this._targetRotX = 0;
    this._targetRotY = 0;
    this._ctx.clearRect(0, 0, SPARK_W, SPARK_H);
    this._stage.dataset.phase = 'idle';
    this._stage.classList.remove('is-overdrive');
    this._tiltEl.style.transform = '';
    this._applyThemeTokens();
  }

  _setTheme(themeId, emit = true) {
    if (!THEMES[themeId]) return;
    this._theme = themeId;
    this._applyThemeTokens();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'theme', value: themeId }
      }));
    }
  }

  _applyThemeTokens() {
    const t = THEMES[this._theme] || THEMES.prismatic;
    this._stage.style.setProperty('--rim-conic', t.conic);
    this._stage.style.setProperty('--halo-conic', t.haloConic);
    this._stage.style.setProperty('--pool-a', t.poolA);
    this._stage.style.setProperty('--pool-b', t.poolB);
    this._stage.style.setProperty('--pool-c', t.poolC);
    this._stage.style.setProperty('--core-rgb', t.coreRgb);
    this._stage.style.setProperty('--ready-color', t.readyColor);

    for (const btn of this._themeBtns) {
      const active = btn.dataset.theme === this._theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  _onPointerMove(e) {
    const rect = this._btn.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);

    this._btn.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    this._btn.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

    if (!this._prefersReducedMotion()) {
      this._targetRotY = (nx - 0.5) * 16; // max ±8 deg
      this._targetRotX = (0.5 - ny) * 13; // max ±6.5 deg
    }
  }

  _onPointerLeave() {
    this._targetRotX = 0;
    this._targetRotY = 0;
  }

  _spawnBurstSparks() {
    if (this._prefersReducedMotion()) return;
    const palette = (THEMES[this._theme] || THEMES.prismatic).sparkPalette;
    const cx = SPARK_W * 0.5;
    const cy = SPARK_H * 0.5;
    const rx = 114;
    const ry = 28;

    // 8 fine luminous sparks bursting gently outward from the capsule perimeter
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + (i % 2 === 0 ? 0.14 : -0.14);
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + Math.sin(a) * ry;
      const speed = 44 + (i % 3) * 18;
      this._sparks.push({
        x: sx,
        y: sy,
        px: sx,
        py: sy,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 6,
        radius: 1.7 + (i % 3) * 0.55,
        life: 0,
        maxLife: 0.62 + (i % 3) * 0.14,
        color: palette[i % palette.length]
      });
    }
  }

  _onClick() {
    if (this._phase !== 'idle') return;
    this._clearTimers();

    this._phase = 'synthesizing';
    this._stage.dataset.phase = 'synthesizing';
    this._stage.classList.add('is-overdrive');
    this._btn.setAttribute('aria-label', 'Synthesizing with AI');

    this.dispatchEvent(new CustomEvent('pg-cta-ignite', {
      bubbles: true,
      composed: true,
      detail: { theme: this._theme, speed: this._speed }
    }));

    const t1 = setTimeout(() => {
      this._phase = 'ready';
      this._stage.dataset.phase = 'ready';
      this._stage.classList.remove('is-overdrive');
      this._btn.setAttribute('aria-label', 'Ready to Ship');
      this._spawnBurstSparks();

      this.dispatchEvent(new CustomEvent('pg-cta-complete', {
        bubbles: true,
        composed: true,
        detail: { theme: this._theme, speed: this._speed }
      }));

      const t2 = setTimeout(() => {
        this._phase = 'idle';
        this._stage.dataset.phase = 'idle';
        this._btn.setAttribute('aria-label', 'Generate with AI');
      }, 2000);
      this._timers.push(t2);
    }, 1100);

    this._timers.push(t1);
  }

  _tick(ts) {
    if (!this._isVisible) {
      this._raf = 0;
      return;
    }
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.05) : 0.016;
    this._lastTs = ts;

    // Smooth angular speed interpolation (3x overdrive during synthesizing)
    const baseSpeed = SPEED_DEG_PER_SEC[this._speed] || SPEED_DEG_PER_SEC.normal;
    const targetSpeed = this._phase === 'synthesizing' ? baseSpeed * 3.0 : baseSpeed;
    this._curSpeed += (targetSpeed - this._curSpeed) * (1 - Math.exp(-7.5 * dt));
    this._angle = (this._angle + this._curSpeed * dt) % 360;

    this._stage.style.setProperty('--beam-deg', `${this._angle.toFixed(2)}deg`);
    const poolShift = Math.cos((this._angle * Math.PI) / 180) * 14;
    this._stage.style.setProperty('--pool-x', `${poolShift.toFixed(1)}px`);

    // Smooth restrained 3D perspective tilt damping
    const tiltEase = 1 - Math.exp(-12 * dt);
    this._rotX += (this._targetRotX - this._rotX) * tiltEase;
    this._rotY += (this._targetRotY - this._rotY) * tiltEase;
    if (Math.abs(this._rotX) > 0.02 || Math.abs(this._rotY) > 0.02) {
      this._tiltEl.style.transform = `perspective(680px) rotateX(${this._rotX.toFixed(2)}deg) rotateY(${this._rotY.toFixed(2)}deg)`;
    } else if (this._tiltEl.style.transform) {
      this._tiltEl.style.transform = '';
    }

    // Update & render 8 edge-burst luminous particles
    if (this._sparks.length > 0) {
      const ctx = this._ctx;
      ctx.clearRect(0, 0, SPARK_W, SPARK_H);
      const next = [];
      for (let i = 0; i < this._sparks.length; i++) {
        const s = this._sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) continue;
        s.px = s.x;
        s.py = s.y;
        const drag = Math.exp(-2.9 * dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 16 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const progress = s.life / s.maxLife;
        const alpha = Math.pow(1 - progress, 1.35);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(0.8, s.radius * (1 - progress * 0.4));
        ctx.lineCap = 'round';
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        next.push(s);
      }
      this._sparks = next;
      if (next.length === 0) {
        ctx.clearRect(0, 0, SPARK_W, SPARK_H);
      }
    }

    this._raf = requestAnimationFrame(this._tick);
  }
}

if (!customElements.get('pg-orbital-light-beam-cta')) {
  customElements.define('pg-orbital-light-beam-cta', PgOrbitalLightBeamCta);
}
