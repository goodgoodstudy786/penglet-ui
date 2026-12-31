const PRESETS = {
  'UI Component': { key: 'ui', title: 'Pricing Hero.tsx', lines: 184 },
  'Report PDF': { key: 'pdf', title: 'Q4 Strategy Brief.pdf', lines: 142 },
  'Interactive App': { key: 'app', title: 'Audio Synth Lab.app', lines: 264 }
};

const ACCENTS = {
  Amber: 'amber',
  Emerald: 'emerald'
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 368px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 8px 4px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Accent Tokens */
    .stage[data-accent="amber"] {
      --scan-color: #FF6B4A;
      --scan-soft: rgba(255, 107, 74, 0.24);
      --scan-glow: rgba(255, 134, 86, 0.42);
      --art-hi: #FF6B4A;
      --art-hi-soft: rgba(255, 107, 74, 0.16);
      --art-grad-a: #FFF2EA;
      --art-grad-b: #FFD5BF;
      --ready-fg: #D9552E;
    }

    .stage[data-accent="emerald"] {
      --scan-color: #10B981;
      --scan-soft: rgba(16, 185, 129, 0.24);
      --scan-glow: rgba(16, 185, 129, 0.42);
      --art-hi: #10B981;
      --art-hi-soft: rgba(16, 185, 129, 0.16);
      --art-grad-a: #ECFDF5;
      --art-grad-b: #A7F3D0;
      --ready-fg: #0D9668;
    }

    /* Sculptural Compact Horizontal Artifact Card */
    .card {
      position: relative;
      width: 100%;
      max-width: 356px;
      padding: 12px 13px 14px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      gap: 13px;
      overflow: hidden;
      background: var(--pg-lac-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F5 100%));
      border: 1px solid var(--pg-lac-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-lac-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-lac-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-lac-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 16px 32px -10px rgba(23, 23, 23, 0.12));
      transition: border-color 240ms ease, box-shadow 260ms ease;
    }

    .card[data-phase="ready"] {
      border-color: var(--pg-lac-ready-border, rgba(23, 23, 23, 0.12));
    }

    /* Left 68x68 Miniature Blueprint -> Rendered Viewport */
    .thumb-stage {
      position: relative;
      width: 68px;
      height: 68px;
      flex-shrink: 0;
      border-radius: 12px;
      overflow: hidden;
      background: var(--pg-lac-thumb-bg, #F5F4F0);
      border: 1px solid var(--pg-lac-thumb-border, rgba(23, 23, 23, 0.08));
      box-shadow: inset 0 1px 2px var(--pg-lac-thumb-in, rgba(23, 23, 23, 0.05));
    }

    /* Subtle Blueprint Grid Pattern */
    .blueprint-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, var(--pg-lac-grid, rgba(23, 23, 23, 0.05)) 1px, transparent 1px),
        linear-gradient(to bottom, var(--pg-lac-grid, rgba(23, 23, 23, 0.05)) 1px, transparent 1px);
      background-size: 11px 11px;
      pointer-events: none;
    }

    .thumb-layer {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
    }

    .layer-rendered {
      background: var(--pg-lac-render-bg, linear-gradient(155deg, #FFFFFF 0%, #F7F5F0 100%));
      clip-path: inset(0 calc(100% - var(--pct, 100%)) 0 0);
      will-change: clip-path;
    }

    .preset-svg {
      display: none;
      width: 100%;
      height: 100%;
    }

    .thumb-stage[data-preset="ui"] .preset-ui,
    .thumb-stage[data-preset="pdf"] .preset-pdf,
    .thumb-stage[data-preset="app"] .preset-app {
      display: block;
    }

    /* Wireframe Strokes */
    .wf-stroke {
      fill: none;
      stroke: var(--pg-lac-wf, rgba(23, 23, 23, 0.24));
      stroke-width: 1.15;
    }

    .wf-soft {
      fill: none;
      stroke: var(--pg-lac-wf-soft, rgba(23, 23, 23, 0.13));
      stroke-width: 1;
      stroke-dasharray: 2 2;
    }

    /* Rendered Miniature Surfaces */
    .ren-card {
      fill: var(--pg-lac-ren-card, #FFFFFF);
      stroke: var(--pg-lac-ren-border, rgba(23, 23, 23, 0.1));
      stroke-width: 0.9;
    }

    .ren-ink {
      fill: var(--pg-c-ink, #171717);
    }

    .ren-muted {
      fill: var(--pg-lac-ren-muted, rgba(23, 23, 23, 0.22));
    }

    .ren-accent {
      fill: var(--art-hi);
    }

    .ren-accent-soft {
      fill: var(--art-hi-soft);
    }

    .ren-accent-stroke {
      fill: none;
      stroke: var(--art-hi);
      stroke-width: 1.8;
      stroke-linecap: round;
    }

    /* Sweeping Luminous Laser Scan Beam */
    .scan-beam {
      position: absolute;
      top: 0;
      bottom: 0;
      left: var(--pct, 0%);
      width: 2px;
      margin-left: -1px;
      background: var(--scan-color);
      box-shadow: 0 0 8px 1px var(--scan-glow);
      opacity: 0;
      pointer-events: none;
      transition: opacity 220ms ease;
    }

    .scan-beam::before {
      content: "";
      position: absolute;
      top: 0;
      bottom: 0;
      right: 1px;
      width: 22px;
      background: linear-gradient(90deg, transparent 0%, var(--scan-soft) 100%);
    }

    .card[data-phase="building"] .scan-beam {
      opacity: 1;
    }

    /* Center Clean 2-Line Editorial Info */
    .info {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
    }

    .title {
      font-size: 0.875rem;
      font-weight: 650;
      letter-spacing: -0.02em;
      line-height: 1.2;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .status-row {
      display: flex;
      align-items: center;
      gap: 5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      line-height: 1.15;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
      overflow: hidden;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--scan-color);
      box-shadow: 0 0 6px var(--scan-glow);
      animation: dot-pulse 1.1s ease-in-out infinite;
    }

    .status-check {
      display: none;
      width: 12px;
      height: 12px;
      flex-shrink: 0;
      color: var(--ready-fg);
    }

    .card[data-phase="ready"] .status-dot {
      display: none;
    }

    .card[data-phase="ready"] .status-check {
      display: block;
      animation: check-pop 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .card[data-phase="ready"] .status-text {
      color: var(--pg-c-ink-soft, #404040);
    }

    /* Right High-Contrast Pill Action Key */
    .open-btn {
      appearance: none;
      flex-shrink: 0;
      height: 34px;
      padding: 0 13px;
      border-radius: 999px;
      border: 0;
      background: var(--pg-c-btn-bg, #171819);
      color: var(--pg-c-btn-fg, #FAFAF8);
      font: inherit;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(23, 23, 23, 0.14);
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 220ms ease,
        box-shadow 220ms ease;
    }

    .card[data-phase="building"] .open-btn {
      opacity: 0.64;
    }

    .card[data-phase="ready"] .open-btn {
      opacity: 1;
    }

    .open-btn:hover {
      opacity: 1;
      box-shadow: 0 4px 12px rgba(23, 23, 23, 0.2);
    }

    .open-btn:hover .arrow {
      transform: translate(1.5px, -1.5px);
    }

    .open-btn:active {
      transform: scale(0.94);
    }

    .open-btn:focus-visible,
    .replay-btn:focus-visible {
      outline: 2px solid var(--scan-color);
      outline-offset: 2px;
    }

    .arrow {
      display: inline-block;
      font-size: 0.8125rem;
      line-height: 1;
      transition: transform 180ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    /* Bottom-Edge 2px Progressive Luminous Band */
    .progress-track {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      background: var(--pg-lac-track, rgba(23, 23, 23, 0.05));
      overflow: hidden;
    }

    .progress-fill {
      position: relative;
      height: 100%;
      width: var(--pct, 0%);
      background: linear-gradient(90deg, var(--scan-soft) 0%, var(--scan-color) 100%);
      box-shadow: 0 0 8px var(--scan-glow);
      transition: opacity 320ms ease;
    }

    .card[data-phase="ready"] .progress-fill {
      opacity: 0.42;
    }

    /* Ultra-Light Replay Pill Below Card */
    .replay-btn {
      appearance: none;
      border: 1px solid var(--pg-lac-replay-border, rgba(23, 23, 23, 0.07));
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.04));
      color: var(--pg-stage-muted, #6B6A66);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 500;
      height: 26px;
      padding: 0 10px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      transition:
        background 180ms ease,
        color 180ms ease,
        transform 140ms ease,
        border-color 180ms ease;
    }

    .replay-btn:hover {
      background: var(--pg-stage-pill-active, #FFFFFF);
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.14));
    }

    .replay-btn:active {
      transform: scale(0.94);
    }

    .replay-icon {
      width: 11px;
      height: 11px;
      display: block;
      transition: transform 320ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .replay-btn.is-spinning .replay-icon {
      transform: rotate(-360deg);
    }

    @keyframes dot-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.8); }
    }

    @keyframes check-pop {
      0% { transform: scale(0.5); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }

    @media (prefers-reduced-motion: reduce) {
      .status-dot,
      .status-check {
        animation: none !important;
      }
      .open-btn,
      .replay-btn,
      .scan-beam {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" data-accent="amber">
    <div class="card" data-phase="building">
      <div class="thumb-stage" data-preset="ui" aria-hidden="true">
        <div class="blueprint-grid"></div>

        <!-- Layer 1: Blueprint Wireframe -->
        <div class="thumb-layer layer-blueprint">
          <!-- UI Component Blueprint -->
          <svg class="preset-svg preset-ui" viewBox="0 0 68 68">
            <rect class="wf-stroke" x="8" y="9" width="52" height="10" rx="3"></rect>
            <line class="wf-soft" x1="14" y1="14" x2="34" y2="14"></line>
            <rect class="wf-stroke" x="8" y="24" width="15" height="34" rx="3"></rect>
            <rect class="wf-stroke" x="26.5" y="22" width="15" height="36" rx="3"></rect>
            <rect class="wf-stroke" x="45" y="24" width="15" height="34" rx="3"></rect>
            <line class="wf-soft" x1="30" y1="30" x2="38" y2="30"></line>
            <line class="wf-soft" x1="30" y1="36" x2="38" y2="36"></line>
          </svg>

          <!-- Report PDF Blueprint -->
          <svg class="preset-svg preset-pdf" viewBox="0 0 68 68">
            <rect class="wf-stroke" x="11" y="8" width="46" height="52" rx="4"></rect>
            <line class="wf-stroke" x1="17" y1="16" x2="38" y2="16"></line>
            <line class="wf-soft" x1="17" y1="22" x2="49" y2="22"></line>
            <rect class="wf-stroke" x="17" y="28" width="34" height="17" rx="2.5"></rect>
            <line class="wf-soft" x1="23" y1="41" x2="23" y2="34"></line>
            <line class="wf-soft" x1="31" y1="41" x2="31" y2="31"></line>
            <line class="wf-soft" x1="39" y1="41" x2="39" y2="36"></line>
            <line class="wf-soft" x1="46" y1="41" x2="46" y2="30"></line>
            <rect class="wf-soft" x="17" y="49" width="15" height="5" rx="1.5"></rect>
            <rect class="wf-soft" x="36" y="49" width="15" height="5" rx="1.5"></rect>
          </svg>

          <!-- Interactive App Blueprint -->
          <svg class="preset-svg preset-app" viewBox="0 0 68 68">
            <rect class="wf-stroke" x="8" y="10" width="52" height="18" rx="4"></rect>
            <path class="wf-soft" d="M13 19 Q22 13 30 19 T47 19 T55 19"></path>
            <circle class="wf-stroke" cx="21" cy="45" r="11"></circle>
            <line class="wf-soft" x1="21" y1="45" x2="27" y2="39"></line>
            <rect class="wf-stroke" x="37" y="34" width="23" height="9" rx="3"></rect>
            <rect class="wf-stroke" x="37" y="47" width="10" height="9" rx="2.5"></rect>
            <rect class="wf-stroke" x="50" y="47" width="10" height="9" rx="2.5"></rect>
          </svg>
        </div>

        <!-- Layer 2: Rendered Luminous Artwork (Revealed Left-to-Right) -->
        <div class="thumb-layer layer-rendered">
          <!-- UI Component Rendered -->
          <svg class="preset-svg preset-ui" viewBox="0 0 68 68">
            <rect class="ren-card" x="8" y="9" width="52" height="10" rx="3"></rect>
            <rect class="ren-ink" x="13" y="12.5" width="16" height="3" rx="1.5"></rect>
            <rect class="ren-accent" x="45" y="12" width="10" height="4" rx="2"></rect>

            <rect class="ren-card" x="8" y="24" width="15" height="34" rx="3"></rect>
            <rect class="ren-muted" x="11" y="29" width="9" height="2.4" rx="1.2"></rect>
            <rect class="ren-muted" x="11" y="35" width="7" height="2" rx="1"></rect>

            <rect class="ren-accent-soft" x="26.5" y="22" width="15" height="36" rx="3"></rect>
            <rect class="ren-accent" x="29.5" y="26.5" width="9" height="3.2" rx="1.6"></rect>
            <rect class="ren-ink" x="29.5" y="34" width="9" height="2.4" rx="1.2"></rect>
            <rect class="ren-accent" x="29.5" y="49" width="9" height="4.5" rx="2"></rect>

            <rect class="ren-card" x="45" y="24" width="15" height="34" rx="3"></rect>
            <rect class="ren-muted" x="48" y="29" width="9" height="2.4" rx="1.2"></rect>
            <rect class="ren-muted" x="48" y="35" width="7" height="2" rx="1"></rect>
          </svg>

          <!-- Report PDF Rendered -->
          <svg class="preset-svg preset-pdf" viewBox="0 0 68 68">
            <rect class="ren-card" x="11" y="8" width="46" height="52" rx="4"></rect>
            <rect class="ren-ink" x="17" y="14" width="20" height="3.2" rx="1.6"></rect>
            <rect class="ren-muted" x="17" y="20" width="32" height="2.2" rx="1.1"></rect>
            <rect class="ren-accent-soft" x="17" y="27" width="34" height="18" rx="3"></rect>
            <rect class="ren-muted" x="21" y="36" width="4.5" height="6" rx="1.2"></rect>
            <rect class="ren-muted" x="28" y="33" width="4.5" height="9" rx="1.2"></rect>
            <rect class="ren-accent" x="35" y="30" width="4.5" height="12" rx="1.2"></rect>
            <rect class="ren-accent" x="42" y="32" width="4.5" height="10" rx="1.2"></rect>
            <rect class="ren-ink" x="17" y="49" width="14" height="4.5" rx="1.5"></rect>
            <rect class="ren-muted" x="35" y="49" width="16" height="4.5" rx="1.5"></rect>
          </svg>

          <!-- Interactive App Rendered -->
          <svg class="preset-svg preset-app" viewBox="0 0 68 68">
            <rect class="ren-accent-soft" x="8" y="10" width="52" height="18" rx="4"></rect>
            <path class="ren-accent-stroke" d="M13 19 Q22 12.5 30 19 T47 19 T55 19"></path>
            <circle class="ren-card" cx="21" cy="45" r="11"></circle>
            <circle class="ren-accent-soft" cx="21" cy="45" r="7.5"></circle>
            <line class="ren-accent-stroke" x1="21" y1="45" x2="26.5" y2="39.5"></line>
            <rect class="ren-ink" x="37" y="34" width="23" height="9" rx="3"></rect>
            <rect class="ren-accent" x="37" y="47" width="10" height="9" rx="2.5"></rect>
            <rect class="ren-card" x="50" y="47" width="10" height="9" rx="2.5"></rect>
          </svg>
        </div>

        <div class="scan-beam"></div>
      </div>

      <div class="info">
        <div class="title">Pricing Hero.tsx</div>
        <div class="status-row">
          <span class="status-dot" aria-hidden="true"></span>
          <svg class="status-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="3.2 8.4 6.5 11.6 12.8 4.6"></polyline>
          </svg>
          <span class="status-text">148 lines · Building...</span>
        </div>
      </div>

      <button type="button" class="open-btn" aria-label="Open generated artifact">
        <span class="open-label">Open</span>
        <span class="arrow" aria-hidden="true">↗</span>
      </button>

      <div class="progress-track" aria-hidden="true">
        <div class="progress-fill"></div>
      </div>
    </div>

    <button type="button" class="replay-btn" aria-label="Replay artifact build animation">
      <svg class="replay-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path>
        <path d="M3 3v5h5"></path>
      </svg>
      <span>Replay</span>
    </button>
  </div>
`;

export class PgLiveArtifactCard extends HTMLElement {
  static observedAttributes = ['state', 'preset', 'speed', 'accent'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._card = this.shadowRoot.querySelector('.card');
    this._thumb = this.shadowRoot.querySelector('.thumb-stage');
    this._titleEl = this.shadowRoot.querySelector('.title');
    this._statusEl = this.shadowRoot.querySelector('.status-text');
    this._openBtn = this.shadowRoot.querySelector('.open-btn');
    this._openLabel = this.shadowRoot.querySelector('.open-label');
    this._replayBtn = this.shadowRoot.querySelector('.replay-btn');

    this._attrState = 'building';
    this._preset = 'UI Component';
    this._speed = 1.0;
    this._accent = 'Amber';

    this._progress = 0; // 0..1
    this._phase = 'building';
    this._oneShot = false;
    this._raf = 0;
    this._lastTs = 0;
    this._pauseTimer = 0;
    this._openTimer = 0;
    this._spinTimer = 0;
    this._reducedMotion = false;
  }

  connectedCallback() {
    this._reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this._syncFromAttributes();
    this._bindEvents();
  }

  disconnectedCallback() {
    this._clearTimers();
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
  }

  reset() {
    this.setAttribute('state', 'building');
    this.setAttribute('preset', 'UI Component');
    this.setAttribute('speed', '1');
    this.setAttribute('accent', 'Amber');
    this._oneShot = false;
    this._syncFromAttributes();
    this._startBuildCycle(false);
  }

  _clearTimers() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    if (this._pauseTimer) {
      clearTimeout(this._pauseTimer);
      this._pauseTimer = 0;
    }
    if (this._openTimer) {
      clearTimeout(this._openTimer);
      this._openTimer = 0;
    }
    if (this._spinTimer) {
      clearTimeout(this._spinTimer);
      this._spinTimer = 0;
    }
  }

  _syncFromAttributes() {
    const rawState = String(this.getAttribute('state') || 'building').toLowerCase();
    const nextState = rawState === 'ready' ? 'ready' : 'building';

    const rawPreset = this.getAttribute('preset') || 'UI Component';
    this._preset = PRESETS[rawPreset] ? rawPreset : 'UI Component';

    const rawSpeed = parseFloat(this.getAttribute('speed'));
    this._speed = Number.isFinite(rawSpeed) ? Math.min(2.0, Math.max(0.5, rawSpeed)) : 1.0;

    const rawAccent = this.getAttribute('accent') || 'Amber';
    this._accent = ACCENTS[rawAccent] ? rawAccent : 'Amber';

    const presetInfo = PRESETS[this._preset];
    this._stage.dataset.accent = ACCENTS[this._accent];
    this._thumb.dataset.preset = presetInfo.key;
    this._titleEl.textContent = presetInfo.title;

    const stateChanged = nextState !== this._attrState;
    this._attrState = nextState;

    if (this._attrState === 'ready') {
      if (!this._oneShot || stateChanged) {
        this._clearAnimationOnly();
        this._progress = 1;
        this._phase = 'ready';
        this._renderProgress();
      }
    } else if (!this._raf && !this._pauseTimer) {
      this._startBuildCycle(false);
    } else {
      this._renderProgress();
    }
  }

  _clearAnimationOnly() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    if (this._pauseTimer) {
      clearTimeout(this._pauseTimer);
      this._pauseTimer = 0;
    }
  }

  _renderProgress() {
    const presetInfo = PRESETS[this._preset];
    const pct = Math.min(100, Math.max(0, this._progress * 100));
    this._card.style.setProperty('--pct', `${pct.toFixed(2)}%`);
    this._card.dataset.phase = this._phase;

    if (this._phase === 'ready') {
      this._statusEl.textContent = `Ready · ${presetInfo.lines} lines`;
    } else {
      const currentLines = Math.max(12, Math.round(presetInfo.lines * this._progress));
      this._statusEl.textContent = `${currentLines} lines · Building...`;
    }
  }

  _startBuildCycle(isReplay = false) {
    this._clearAnimationOnly();
    this._oneShot = isReplay && this._attrState === 'ready';

    if (this._reducedMotion) {
      this._progress = this._attrState === 'ready' || isReplay ? 1 : 0.72;
      this._phase = this._progress >= 1 ? 'ready' : 'building';
      this._renderProgress();
      return;
    }

    this._progress = 0;
    this._phase = 'building';
    this._lastTs = 0;
    this._renderProgress();

    const durationSec = 3.1 / this._speed;

    const tick = (ts) => {
      if (!this.isConnected) return;
      const dt = this._lastTs ? Math.min(0.05, (ts - this._lastTs) / 1000) : 0.016;
      this._lastTs = ts;

      const curDur = 3.1 / this._speed;
      // Smooth slight ease near completion
      const step = (dt / curDur) * (0.86 + 0.28 * Math.sin(this._progress * Math.PI));
      this._progress = Math.min(1, this._progress + step);

      if (this._progress >= 1) {
        this._raf = 0;
        this._phase = 'ready';
        this._renderProgress();
        this.dispatchEvent(new CustomEvent('pg-artifact-ready', {
          bubbles: true,
          composed: true,
          detail: { preset: this._preset, lines: PRESETS[this._preset].lines }
        }));

        if (this._attrState === 'building' && !this._oneShot) {
          this._pauseTimer = setTimeout(() => {
            this._pauseTimer = 0;
            if (this.isConnected && this._attrState === 'building') {
              this._startBuildCycle(false);
            }
          }, 2400);
        } else {
          this._oneShot = false;
        }
        return;
      }

      this._renderProgress();
      this._raf = requestAnimationFrame(tick);
    };

    void durationSec;
    this._raf = requestAnimationFrame(tick);
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._replayBtn.addEventListener('click', () => {
      this._replayBtn.classList.remove('is-spinning');
      void this._replayBtn.offsetWidth;
      this._replayBtn.classList.add('is-spinning');
      if (this._spinTimer) clearTimeout(this._spinTimer);
      this._spinTimer = setTimeout(() => this._replayBtn.classList.remove('is-spinning'), 360);

      this._startBuildCycle(true);
      this.dispatchEvent(new CustomEvent('pg-artifact-replay', {
        bubbles: true,
        composed: true,
        detail: { preset: this._preset }
      }));
    });

    this._openBtn.addEventListener('click', () => {
      this._openLabel.textContent = 'Opened';
      if (this._openTimer) clearTimeout(this._openTimer);
      this._openTimer = setTimeout(() => {
        this._openLabel.textContent = 'Open';
      }, 1150);

      this.dispatchEvent(new CustomEvent('pg-artifact-open', {
        bubbles: true,
        composed: true,
        detail: {
          preset: this._preset,
          title: PRESETS[this._preset].title,
          phase: this._phase
        }
      }));
    });
  }
}

if (!customElements.get('pg-live-artifact-card')) {
  customElements.define('pg-live-artifact-card', PgLiveArtifactCard);
}
