const RAIL_W = 296;
const RAIL_H = 58;
const THUMB_SIZE = 48;
const TRACK_PAD = 5;
const MAX_X = RAIL_W - TRACK_PAD * 2 - THUMB_SIZE; // 238
const FX_W = 316;
const FX_H = 108;

const THEMES = {
  pay: {
    id: 'pay',
    chip: 'Pay $48',
    prompt: 'Slide to Pay · $48.00',
    done: 'Paid · $48.00',
    color: '#10B981',
    colorRgb: '16, 185, 129',
    grad: 'linear-gradient(90deg, #059669 0%, #10B981 55%, #34D399 100%)',
    particles: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0']
  },
  deploy: {
    id: 'deploy',
    chip: 'Deploy v2.4',
    prompt: 'Slide to Deploy · v2.4',
    done: 'Deployed · v2.4',
    color: '#2563EB',
    colorRgb: '37, 99, 235',
    grad: 'linear-gradient(90deg, #1D4ED8 0%, #2563EB 55%, #38BDF8 100%)',
    particles: ['#2563EB', '#3B82F6', '#38BDF8', '#93C5FD']
  },
  approve: {
    id: 'approve',
    chip: 'Approve Agent',
    prompt: 'Slide to Approve Agent',
    done: 'Agent Approved',
    color: '#E11D48',
    colorRgb: '225, 29, 72',
    grad: 'linear-gradient(90deg, #BE123C 0%, #E11D48 55%, #FB7185 100%)',
    particles: ['#E11D48', '#F43F5E', '#FB7185', '#FDA4AF']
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
      width: 316px;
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
      width: 316px;
      max-width: 100%;
      height: 146px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
    }

    .rail-slot {
      position: relative;
      width: 316px;
      height: 76px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .fx-canvas {
      position: absolute;
      left: 0;
      top: -16px;
      width: 316px;
      height: 108px;
      pointer-events: none;
      z-index: 6;
    }

    /* Recessed CNC-machined Confirmation Rail */
    .rail {
      position: relative;
      width: 296px;
      height: 58px;
      border-radius: 999px;
      background: var(--pg-stc-rail-bg, linear-gradient(180deg, #E6E5E1 0%, #F1F0EC 100%));
      border: 1px solid var(--pg-stc-rail-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 2px 5px var(--pg-stc-rail-inset, rgba(15, 23, 42, 0.09)),
        inset 0 -1px 0 var(--pg-stc-rail-lip, rgba(255, 255, 255, 0.85)),
        0 10px 22px -14px var(--pg-stc-shadow, rgba(15, 23, 42, 0.18));
      overflow: hidden;
      touch-action: none;
      will-change: width, background-color, box-shadow;
      transition:
        width 360ms cubic-bezier(0.32, 1.18, 0.36, 1),
        background 280ms ease,
        border-color 280ms ease,
        box-shadow 280ms ease;
    }

    .rail[data-phase="loading"] {
      width: 58px;
      background: var(--theme-grad, #10B981);
      border-color: rgba(255, 255, 255, 0.24);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.36),
        0 14px 28px -10px rgba(var(--theme-rgb, 16, 185, 129), 0.56);
    }

    .rail[data-phase="success"] {
      width: 244px;
      background: var(--theme-grad, #10B981);
      border-color: rgba(255, 255, 255, 0.26);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.38),
        0 16px 32px -12px rgba(var(--theme-rgb, 16, 185, 129), 0.56);
    }

    /* Luminous trailing fill bar behind thumb */
    .rail-fill {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 53px;
      border-radius: 999px;
      background: var(--theme-grad, linear-gradient(90deg, #059669 0%, #10B981 55%, #34D399 100%));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32);
      opacity: 0;
      pointer-events: none;
      will-change: width, opacity;
      transition: opacity 140ms ease;
    }

    .rail[data-phase="loading"] .rail-fill,
    .rail[data-phase="success"] .rail-fill {
      opacity: 0 !important;
    }

    /* Prompt label with traveling shimmer + drifting chevrons */
    .rail-prompt {
      position: absolute;
      inset: 0;
      padding-left: 44px;
      padding-right: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      pointer-events: none;
      z-index: 2;
      transition: opacity 150ms ease;
    }

    .rail[data-phase="loading"] .rail-prompt,
    .rail[data-phase="success"] .rail-prompt {
      opacity: 0 !important;
    }

    .prompt-text {
      font-size: 12.5px;
      font-weight: 630;
      letter-spacing: -0.01em;
      white-space: nowrap;
      background: linear-gradient(
        105deg,
        var(--pg-stc-text-base, #6E6C66) 0%,
        var(--pg-stc-text-base, #6E6C66) 38%,
        var(--pg-stc-text-hi, #171717) 50%,
        var(--pg-stc-text-base, #6E6C66) 62%,
        var(--pg-stc-text-base, #6E6C66) 100%
      );
      background-size: 220% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: text-sheen 2.6s linear infinite;
    }

    @keyframes text-sheen {
      0% { background-position: 140% 0; }
      100% { background-position: -100% 0; }
    }

    .chevrons {
      display: inline-flex;
      align-items: center;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 13px;
      font-weight: 700;
      color: var(--theme-color, #10B981);
      letter-spacing: -1px;
      animation: chev-drift 1.4s ease-in-out infinite;
    }

    @keyframes chev-drift {
      0%, 100% { transform: translateX(0); opacity: 0.45; }
      50% { transform: translateX(3.5px); opacity: 0.95; }
    }

    /* Sculptural 3D Specular Thumb */
    .thumb {
      position: absolute;
      top: 4px;
      left: 4px;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--pg-stc-thumb-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F3 100%));
      border: 1px solid var(--pg-stc-thumb-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        inset 0 1.2px 0 var(--pg-stc-thumb-spec, rgba(255, 255, 255, 0.98)),
        0 6px 14px -4px var(--pg-stc-thumb-shadow, rgba(15, 23, 42, 0.22)),
        0 2px 4px rgba(15, 23, 42, 0.10);
      color: var(--theme-color, #10B981);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      z-index: 4;
      outline: none;
      will-change: transform;
      -webkit-tap-highlight-color: transparent;
      transition:
        color 220ms ease,
        box-shadow 180ms ease,
        opacity 180ms ease;
    }

    .thumb.is-dragging {
      cursor: grabbing;
      box-shadow:
        inset 0 1.2px 0 var(--pg-stc-thumb-spec, rgba(255, 255, 255, 0.98)),
        0 10px 20px -6px rgba(var(--theme-rgb, 16, 185, 129), 0.36),
        0 2px 6px rgba(15, 23, 42, 0.14);
    }

    .thumb.is-armed {
      background: #FFFFFF;
      box-shadow:
        0 0 0 3px rgba(255, 255, 255, 0.35),
        0 10px 20px -5px rgba(var(--theme-rgb, 16, 185, 129), 0.45);
    }

    .thumb:focus-visible {
      box-shadow:
        0 0 0 2.5px var(--theme-color, #10B981),
        0 6px 14px -4px var(--pg-stc-thumb-shadow, rgba(15, 23, 42, 0.22));
    }

    .rail[data-phase="loading"] .thumb,
    .rail[data-phase="success"] .thumb {
      opacity: 0;
      pointer-events: none;
    }

    /* Loading Spinner Layer */
    .loading-layer {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      opacity: 0;
      pointer-events: none;
      transition: opacity 180ms ease;
      z-index: 5;
    }

    .rail[data-phase="loading"] .loading-layer {
      opacity: 1;
    }

    .spin-svg {
      width: 22px;
      height: 22px;
      animation: spin-rot 680ms linear infinite;
    }

    @keyframes spin-rot {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Confirmed Success Layer */
    .success-layer {
      position: absolute;
      inset: 0;
      padding: 0 12px 0 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      color: #FFFFFF;
      opacity: 0;
      transform: scale(0.92);
      pointer-events: none;
      transition:
        opacity 220ms ease 110ms,
        transform 300ms cubic-bezier(0.32, 1.28, 0.36, 1) 90ms;
      z-index: 5;
    }

    .rail[data-phase="success"] .success-layer {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
    }

    .success-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .check-circle {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.22);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }

    .check-path {
      stroke-dasharray: 26;
      stroke-dashoffset: 0;
    }

    .rail[data-phase="success"] .check-path {
      animation: check-bloom 360ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
    }

    @keyframes check-bloom {
      from { stroke-dashoffset: 26; }
      to { stroke-dashoffset: 0; }
    }

    .success-text {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .reset-icon-btn {
      appearance: none;
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.16);
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex: 0 0 auto;
      transition: background-color 150ms ease, transform 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .reset-icon-btn:hover {
      background: rgba(255, 255, 255, 0.28);
      transform: rotate(-28deg);
    }

    .reset-icon-btn:active {
      transform: scale(0.9) rotate(-45deg);
    }

    /* Bottom 3 Business Theme Switcher Pills */
    .themes {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-stc-sw-bg, rgba(255, 255, 255, 0.78));
      border: 1px solid var(--pg-stc-sw-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-stc-sw-spec, rgba(255, 255, 255, 0.92)),
        0 6px 14px -8px rgba(15, 23, 42, 0.14);
    }

    .theme-btn {
      appearance: none;
      border: 0;
      height: 25px;
      padding: 0 9.5px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-stc-sw-fg, #525252);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.8px;
      font-weight: 630;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 160ms ease, color 160ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .theme-btn:hover {
      color: var(--pg-stc-sw-hover-fg, #171717);
    }

    .theme-btn.is-active {
      background: var(--pg-stc-sw-active-bg, #171717);
      color: var(--pg-stc-sw-active-fg, #FAF9F6);
    }

    .theme-btn:active {
      transform: scale(0.94);
    }

    .theme-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
    }

    .theme-btn:focus-visible,
    .reset-icon-btn:focus-visible {
      outline: 2px solid var(--theme-color, #10B981);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .rail,
      .success-layer {
        transition-duration: 0.01ms !important;
      }
      .prompt-text,
      .chevrons,
      .spin-svg,
      .rail[data-phase="success"] .check-path {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="rail-slot">
      <canvas class="fx-canvas" id="fx-canvas" aria-hidden="true"></canvas>

      <div class="rail" id="rail" data-phase="idle">
        <div class="rail-fill" id="rail-fill" aria-hidden="true"></div>

        <div class="rail-prompt" id="rail-prompt" aria-hidden="true">
          <span class="prompt-text" id="prompt-text">Slide to Pay · $48.00</span>
          <span class="chevrons">››</span>
        </div>

        <div class="thumb drag-handle" id="thumb" role="slider" tabindex="0" aria-label="Slide to confirm" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="13 6 19 12 13 18"/>
          </svg>
        </div>

        <div class="loading-layer" aria-hidden="true">
          <svg class="spin-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
            <circle cx="12" cy="12" r="9" stroke-opacity="0.28"/>
            <path d="M12 3a9 9 0 0 1 9 9"/>
          </svg>
        </div>

        <div class="success-layer" role="status" aria-live="polite">
          <span class="success-left">
            <span class="check-circle" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path class="check-path" d="M5 13l4.2 4.2L19 7.5"/>
              </svg>
            </span>
            <span class="success-text" id="success-text">Paid · $48.00</span>
          </span>
          <button type="button" class="reset-icon-btn" id="reset-btn" aria-label="Reset confirmation slider">
            <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 2.64-6.36"/>
              <polyline points="3 3 3 9 9 9"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div class="themes" role="tablist" aria-label="Confirmation scenario">
      <button type="button" class="theme-btn is-active" role="tab" data-theme="pay" aria-selected="true">
        <span class="theme-dot" style="background:#10B981"></span>
        <span>Pay $48</span>
      </button>
      <button type="button" class="theme-btn" role="tab" data-theme="deploy" aria-selected="false">
        <span class="theme-dot" style="background:#2563EB"></span>
        <span>Deploy v2.4</span>
      </button>
      <button type="button" class="theme-btn" role="tab" data-theme="approve" aria-selected="false">
        <span class="theme-dot" style="background:#E11D48"></span>
        <span>Approve Agent</span>
      </button>
    </div>
  </div>
`;

export class PgTactileSlideToConfirm extends HTMLElement {
  static get observedAttributes() {
    return ['theme', 'threshold'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._canvas = this.shadowRoot.getElementById('fx-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._rail = this.shadowRoot.getElementById('rail');
    this._railFill = this.shadowRoot.getElementById('rail-fill');
    this._railPrompt = this.shadowRoot.getElementById('rail-prompt');
    this._promptText = this.shadowRoot.getElementById('prompt-text');
    this._successText = this.shadowRoot.getElementById('success-text');
    this._thumb = this.shadowRoot.getElementById('thumb');
    this._resetBtn = this.shadowRoot.getElementById('reset-btn');
    this._themeBtns = [...this.shadowRoot.querySelectorAll('.theme-btn')];

    this._theme = 'pay';
    this._threshold = 85;
    this._phase = 'idle'; // 'idle' | 'loading' | 'success'

    this._x = 0;
    this._vx = 0;
    this._dragging = false;
    this._startClientX = 0;
    this._startX = 0;
    this._scaleX = 1;

    this._dpr = 2;
    this._particles = [];
    this._raf = 0;
    this._lastTs = 0;
    this._loadTimer = 0;

    this._onThumbDown = this._onThumbDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onThumbKeyDown = this._onThumbKeyDown.bind(this);
    this._onResetClick = this._onResetClick.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyThemeVisuals();
    this._applyThumbVisuals();

    this._thumb.addEventListener('pointerdown', this._onThumbDown);
    this._thumb.addEventListener('keydown', this._onThumbKeyDown);
    this._resetBtn.addEventListener('click', this._onResetClick);
    this._themeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = btn.dataset.theme;
        if (next && THEMES[next]) {
          this._setTheme(next, true);
        }
      });
    });
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearTimeout(this._loadTimer);
    this._thumb.removeEventListener('pointerdown', this._onThumbDown);
    this._thumb.removeEventListener('keydown', this._onThumbKeyDown);
    this._resetBtn.removeEventListener('click', this._onResetClick);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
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
    this._dpr = dpr;
    this._canvas.width = Math.round(FX_W * dpr);
    this._canvas.height = Math.round(FX_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawTheme = String(this.getAttribute('theme') || '').trim().toLowerCase();
    if (THEMES[rawTheme]) {
      this._theme = rawTheme;
    }
    const rawThresh = parseFloat(this.getAttribute('threshold'));
    if (Number.isFinite(rawThresh)) {
      this._threshold = clamp(rawThresh, 70, 95);
    }
    this._applyThemeVisuals();
  }

  reset() {
    clearTimeout(this._loadTimer);
    this._dragging = false;
    this._thumb.classList.remove('is-dragging', 'is-armed');
    this._phase = 'idle';
    this._rail.dataset.phase = 'idle';
    this._x = 0;
    this._vx = 0;
    this._particles = [];
    this._ctx.clearRect(0, 0, FX_W, FX_H);
    this._applyThumbVisuals();
  }

  _setTheme(themeId, emit = true) {
    if (!THEMES[themeId]) return;
    this._theme = themeId;
    if (this._phase !== 'idle') {
      this.reset();
    }
    this._applyThemeVisuals();

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'theme', value: themeId }
      }));
    }
  }

  _applyThemeVisuals() {
    const def = THEMES[this._theme] || THEMES.pay;
    this._stage.style.setProperty('--theme-color', def.color);
    this._stage.style.setProperty('--theme-rgb', def.colorRgb);
    this._stage.style.setProperty('--theme-grad', def.grad);
    this._promptText.textContent = def.prompt;
    this._successText.textContent = def.done;

    this._themeBtns.forEach((btn) => {
      const active = btn.dataset.theme === this._theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  _applyThumbVisuals() {
    const x = clamp(this._x, -6, MAX_X);
    const ratio = clamp(x / MAX_X, 0, 1);
    const pct = Math.round(ratio * 100);
    const armed = pct >= this._threshold;

    this._thumb.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    this._thumb.classList.toggle('is-armed', armed && this._dragging);
    this._thumb.setAttribute('aria-valuenow', String(pct));

    const fillW = Math.max(THUMB_SIZE + 8, x + THUMB_SIZE + 6);
    this._railFill.style.width = `${fillW.toFixed(1)}px`;
    this._railFill.style.opacity = x <= 1 ? '0' : `${clamp(0.28 + ratio * 0.72, 0, 1).toFixed(3)}`;

    this._railPrompt.style.opacity = `${clamp(1 - ratio * 1.65, 0, 1).toFixed(3)}`;
  }

  _onThumbDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (this._phase !== 'idle') return;
    event.stopPropagation();

    const rect = this._rail.getBoundingClientRect();
    this._scaleX = rect.width ? RAIL_W / rect.width : 1;
    this._dragging = true;
    this._startClientX = event.clientX;
    this._startX = this._x;
    this._vx = 0;
    this._thumb.classList.add('is-dragging');

    try {
      this._thumb.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(event) {
    if (!this._dragging) return;
    const dx = (event.clientX - this._startClientX) * this._scaleX;
    this._x = clamp(this._startX + dx, 0, MAX_X);
    this._applyThumbVisuals();
  }

  _onPointerUp(event) {
    if (!this._dragging) return;
    event.stopPropagation();
    this._dragging = false;
    this._thumb.classList.remove('is-dragging', 'is-armed');

    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    const pct = (this._x / MAX_X) * 100;
    if (pct >= this._threshold) {
      this._triggerConfirm();
    } else if (this._prefersReducedMotion()) {
      this._x = 0;
      this._vx = 0;
      this._applyThumbVisuals();
    } else {
      this._startLoop();
    }
  }

  _onThumbKeyDown(event) {
    if (this._phase !== 'idle') return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._triggerConfirm();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this._x = clamp(this._x + MAX_X * 0.25, 0, MAX_X);
      this._applyThumbVisuals();
      if ((this._x / MAX_X) * 100 >= this._threshold) {
        this._triggerConfirm();
      }
    }
  }

  _onResetClick(event) {
    event.stopPropagation();
    this.reset();
    this.dispatchEvent(new CustomEvent('pg-confirm-reset', {
      bubbles: true,
      composed: true,
      detail: { theme: this._theme }
    }));
  }

  _triggerConfirm() {
    this._x = MAX_X;
    this._vx = 0;
    this._applyThumbVisuals();

    this._phase = 'loading';
    this._rail.dataset.phase = 'loading';

    clearTimeout(this._loadTimer);
    this._loadTimer = setTimeout(() => {
      this._phase = 'success';
      this._rail.dataset.phase = 'success';
      if (!this._prefersReducedMotion()) {
        this._spawnSuccessParticles();
      }
      this.dispatchEvent(new CustomEvent('pg-confirm-complete', {
        bubbles: true,
        composed: true,
        detail: {
          theme: this._theme,
          label: (THEMES[this._theme] || THEMES.pay).done
        }
      }));
    }, 900);
  }

  _spawnSuccessParticles() {
    const def = THEMES[this._theme] || THEMES.pay;
    const cx = FX_W * 0.5;
    const cy = FX_H * 0.5;

    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
      const ox = cx + Math.cos(angle) * 74;
      const oy = cy + Math.sin(angle) * 20;
      const speed = 42 + Math.random() * 64;
      this._particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.0 + Math.random() * 2.2,
        color: def.particles[i % def.particles.length],
        life: 0,
        maxLife: 0.52 + Math.random() * 0.22
      });
    }
    this._startLoop();
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    let needMore = false;

    // 1. Damped harmonic spring rebound back to 0 when released below threshold
    if (!this._dragging && this._phase === 'idle' && (Math.abs(this._x) > 0.12 || Math.abs(this._vx) > 0.4)) {
      const k = 300;
      const c = 18.8;
      const ax = (0 - this._x) * k - this._vx * c;
      this._vx += ax * dt;
      this._x += this._vx * dt;
      this._applyThumbVisuals();
      needMore = true;
    } else if (!this._dragging && this._phase === 'idle' && this._x !== 0) {
      this._x = 0;
      this._vx = 0;
      this._applyThumbVisuals();
    }

    // 2. Render subtle high-DPR micro-particle diffusion on confirmation
    const ctx = this._ctx;
    ctx.clearRect(0, 0, FX_W, FX_H);
    for (let i = this._particles.length - 1; i >= 0; i -= 1) {
      const p = this._particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this._particles.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-3.6 * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const t = p.life / p.maxLife;
      const alpha = t < 0.18 ? t / 0.18 : Math.pow(1 - (t - 0.18) / 0.82, 1.5);
      const r = p.size * (1 - t * 0.45);

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      needMore = true;
    }

    if (needMore) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }
}

if (!customElements.get('pg-tactile-slide-to-confirm')) {
  customElements.define('pg-tactile-slide-to-confirm', PgTactileSlideToConfirm);
}
