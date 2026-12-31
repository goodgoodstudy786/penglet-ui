const CONTROLS = ['agent', 'paused', 'user_takeover'];
const URLS = [
  'app.stripe.com/billing',
  'github.com/org/pulls',
  'linear.app/sprint'
];

// 5 normalized target coordinates inside the 324x114 mini viewport
const STEPS = [
  { x: 108, y: 21, target: 'search', label: 'Filtering Q4 invoices...' },
  { x: 162, y: 51, target: 'row1', label: 'Inspecting Invoice #4082...' },
  { x: 152, y: 76, target: 'row2', label: 'Verifying tax line item...' },
  { x: 266, y: 97, target: 'cta', label: 'Clicking Export PDF...' },
  { x: 266, y: 97, target: 'cta', label: 'Awaiting final confirmation' }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 356px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    /* Mini Browser Shell with State-Responsive Ambient Aura */
    .shell {
      position: relative;
      width: 100%;
      border-radius: 18px;
      overflow: hidden;
      background: var(--pg-btk-bg, #FFFFFF);
      border: 1px solid var(--pg-btk-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-btk-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-btk-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 34px -8px rgba(23, 23, 23, 0.13));
      user-select: none;
      -webkit-user-select: none;
      transition:
        border-color 320ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 340ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .shell[data-control="agent"] {
      border-color: rgba(255, 107, 74, 0.38);
      box-shadow:
        inset 0 1px 0 var(--pg-btk-spec, rgba(255, 255, 255, 0.96)),
        0 0 0 3.5px rgba(255, 107, 74, 0.09),
        var(--pg-btk-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 34px -8px rgba(23, 23, 23, 0.13));
    }

    .shell[data-control="user_takeover"] {
      border-color: rgba(16, 185, 129, 0.42);
      box-shadow:
        inset 0 1px 0 var(--pg-btk-spec, rgba(255, 255, 255, 0.96)),
        0 0 0 3.5px rgba(16, 185, 129, 0.1),
        var(--pg-btk-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 34px -8px rgba(23, 23, 23, 0.13));
    }

    /* Top Minimal Browser Chrome Bar */
    .chrome {
      height: 36px;
      padding: 0 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--pg-btk-chrome-bg, linear-gradient(180deg, #F8F7F4 0%, #F2F0EB 100%));
      border-bottom: 1px solid var(--pg-btk-divider, rgba(23, 23, 23, 0.07));
    }

    .chrome-left {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      flex: 1;
    }

    .dots {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--pg-btk-dot, rgba(23, 23, 23, 0.16));
    }

    .url-pill {
      height: 22px;
      padding: 0 8px;
      border-radius: 7px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
      max-width: 174px;
      background: var(--pg-btk-url-bg, rgba(255, 255, 255, 0.86));
      border: 1px solid var(--pg-btk-divider, rgba(23, 23, 23, 0.075));
      color: var(--pg-c-muted, #6E6E6E);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.59375rem;
      letter-spacing: 0.01em;
    }

    .url-text {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .status-pill {
      flex-shrink: 0;
      height: 21px;
      padding: 0 7px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-muted, #666666);
      background: var(--pg-btk-pill-bg, rgba(23, 23, 23, 0.05));
      transition: color 240ms ease, background 240ms ease;
    }

    .shell[data-control="agent"] .status-pill {
      color: #C2410C;
      background: rgba(255, 107, 74, 0.12);
    }

    .shell[data-control="user_takeover"] .status-pill {
      color: var(--pg-c-emerald, #047857);
      background: var(--pg-c-emerald-bg, rgba(16, 185, 129, 0.13));
    }

    .status-led {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      background: var(--pg-c-muted, #8A8A8A);
      transition: background 240ms ease, box-shadow 240ms ease;
    }

    .shell[data-control="agent"] .status-led {
      background: #FF6B4A;
      box-shadow: 0 0 0 2.5px rgba(255, 107, 74, 0.24);
      animation: led-breathe 1.7s ease-in-out infinite;
    }

    .shell[data-control="user_takeover"] .status-led {
      background: #10B981;
      box-shadow: 0 0 0 2.5px rgba(16, 185, 129, 0.24);
    }

    @keyframes led-breathe {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.52; transform: scale(0.84); }
    }

    /* Abstract Minimalist Browser Viewport */
    .viewport {
      position: relative;
      width: 100%;
      height: 116px;
      padding: 10px 14px 10px;
      background: var(--pg-btk-view-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    /* Abstract Wireframe Elements */
    .wf-search {
      height: 22px;
      width: 68%;
      border-radius: 7px;
      padding: 0 8px;
      display: flex;
      align-items: center;
      gap: 6px;
      background: var(--pg-btk-wf-bg, #F4F3EF);
      border: 1px solid var(--pg-btk-wf-border, rgba(23, 23, 23, 0.07));
      color: var(--pg-c-muted, #8A8A8A);
      font-size: 0.625rem;
      transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;
    }

    .wf-row {
      height: 21px;
      width: 100%;
      border-radius: 6px;
      padding: 0 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--pg-btk-wf-row, rgba(23, 23, 23, 0.028));
      border: 1px solid var(--pg-btk-wf-border, rgba(23, 23, 23, 0.055));
      cursor: default;
      transition: border-color 180ms ease, background 180ms ease, box-shadow 180ms ease;
    }

    .shell[data-control="user_takeover"] .wf-row,
    .shell[data-control="user_takeover"] .wf-search,
    .shell[data-control="user_takeover"] .wf-cta {
      cursor: pointer;
    }

    .shell[data-control="user_takeover"] .wf-row:hover {
      border-color: rgba(16, 185, 129, 0.36);
      background: var(--pg-c-emerald-bg, rgba(16, 185, 129, 0.08));
    }

    .wf-bars {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .wf-line {
      height: 4px;
      border-radius: 99px;
      background: var(--pg-btk-wf-bar, rgba(23, 23, 23, 0.14));
    }

    .wf-line.soft {
      background: var(--pg-btk-wf-bar-soft, rgba(23, 23, 23, 0.08));
    }

    .wf-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      color: var(--pg-c-muted, #8A8A8A);
      font-variant-numeric: tabular-nums;
    }

    .wf-bottom {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .wf-hint {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      color: var(--pg-c-muted, #969696);
    }

    .wf-cta {
      height: 20px;
      padding: 0 9px;
      border-radius: 6px;
      border: 1px solid var(--pg-btk-wf-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-btk-cta-bg, #171717);
      color: var(--pg-btk-cta-fg, #FAFAF8);
      font-size: 0.59375rem;
      font-weight: 550;
      display: inline-flex;
      align-items: center;
      transition: transform 160ms cubic-bezier(0.34, 1.38, 0.64, 1), box-shadow 200ms ease;
    }

    /* Active AI Highlighted Target Wireframe */
    [data-hit="true"] {
      border-color: rgba(255, 107, 74, 0.52) !important;
      box-shadow: 0 0 0 2.5px rgba(255, 107, 74, 0.12);
    }

    .shell[data-control="user_takeover"] [data-hit="true"] {
      border-color: rgba(16, 185, 129, 0.52) !important;
      box-shadow: 0 0 0 2.5px rgba(16, 185, 129, 0.14);
    }

    .wf-cta[data-hit="true"] {
      transform: scale(0.95);
    }

    /* Subtle Bezier Trajectory SVG Layer */
    .trail-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 1;
      transition: opacity 240ms ease;
    }

    .shell[data-trail="false"] .trail-svg,
    .shell[data-control="user_takeover"] .trail-svg {
      opacity: 0;
    }

    .trail-path {
      fill: none;
      stroke: rgba(255, 107, 74, 0.28);
      stroke-width: 1.25;
      stroke-dasharray: 3 4;
      stroke-linecap: round;
    }

    /* Click Ripple Effect */
    .click-ripple {
      position: absolute;
      left: 0;
      top: 0;
      width: 22px;
      height: 22px;
      margin-left: -11px;
      margin-top: -11px;
      border-radius: 50%;
      border: 1.5px solid #FF6B4A;
      background: rgba(255, 107, 74, 0.18);
      pointer-events: none;
      opacity: 0;
      transform: translate3d(100px, 50px, 0) scale(0.3);
      z-index: 4;
    }

    .click-ripple[data-burst="true"] {
      animation: ripple-burst 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes ripple-burst {
      0% { opacity: 0.9; transform: translate3d(var(--rx, 0px), var(--ry, 0px), 0) scale(0.32); }
      100% { opacity: 0; transform: translate3d(var(--rx, 0px), var(--ry, 0px), 0) scale(1.65); }
    }

    /* Autonomous AI Pointer + Micro AI Pill */
    .ai-cursor {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 5;
      pointer-events: none;
      display: flex;
      align-items: flex-start;
      will-change: transform, opacity;
      transform: translate3d(108px, 21px, 0);
      opacity: 1;
      transition: opacity 220ms ease;
    }

    .shell[data-control="user_takeover"] .ai-cursor {
      opacity: 0;
    }

    .shell[data-control="paused"] .ai-cursor {
      opacity: 0.52;
    }

    .cursor-arrow {
      width: 14px;
      height: 16px;
      display: block;
      filter: drop-shadow(0 2px 4px rgba(23, 23, 23, 0.24));
    }

    .cursor-tag {
      margin-left: -1px;
      margin-top: 9px;
      height: 15px;
      padding: 0 5px;
      border-radius: 999px;
      background: #FF6B4A;
      color: #FFFFFF;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 2px 6px rgba(255, 107, 74, 0.38);
    }

    /* Bottom Hardware Control Deck */
    .deck {
      height: 44px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--pg-btk-deck-bg, #FAF9F6);
      border-top: 1px solid var(--pg-btk-divider, rgba(23, 23, 23, 0.07));
    }

    .action-log {
      font-size: 0.65625rem;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }

    .shell[data-control="user_takeover"] .action-log {
      color: var(--pg-c-emerald, #047857);
      font-weight: 500;
    }

    .deck-btns {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .btn {
      appearance: none;
      font: inherit;
      height: 26px;
      padding: 0 10px;
      border-radius: 8px;
      font-size: 0.6875rem;
      font-weight: 550;
      letter-spacing: -0.005em;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      transition:
        transform 140ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 180ms ease,
        border-color 180ms ease,
        color 180ms ease;
    }

    .btn:active {
      transform: scale(0.94);
    }

    .btn:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.42);
    }

    .btn-pause {
      border: 1px solid var(--pg-btk-btn-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-btk-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #F3F2EE 100%));
      color: var(--pg-c-ink, #171717);
      box-shadow: inset 0 1px 0 var(--pg-btk-btn-spec, rgba(255, 255, 255, 0.94)), 0 1px 2px rgba(23, 23, 23, 0.05);
    }

    .btn-pause:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.2));
    }

    .shell[data-control="user_takeover"] .btn-pause {
      display: none;
    }

    .btn-primary {
      border: 1px solid transparent;
      background: var(--pg-c-btn-bg, #171717);
      color: var(--pg-c-btn-fg, #FAFAF8);
      box-shadow: 0 2px 6px rgba(23, 23, 23, 0.16);
    }

    .btn-primary:hover {
      opacity: 0.9;
    }

    .shell[data-control="user_takeover"] .btn-primary {
      background: var(--pg-c-emerald-bg, rgba(16, 185, 129, 0.14));
      color: var(--pg-c-emerald, #047857);
      border-color: rgba(16, 185, 129, 0.32);
      box-shadow: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .shell,
      .status-led,
      .ai-cursor,
      .trail-svg,
      .btn,
      .wf-cta {
        animation: none !important;
        transition-duration: 0.01ms !important;
      }
      .click-ripple[data-burst="true"] {
        animation: none !important;
      }
    }
  </style>

  <div class="shell" part="card" data-control="agent" data-trail="true">
    <div class="chrome">
      <div class="chrome-left">
        <span class="dots" aria-hidden="true">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </span>
        <span class="url-pill">
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="4" y="11" width="16" height="10" rx="2"/>
            <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
          </svg>
          <span class="url-text">app.stripe.com/billing</span>
        </span>
      </div>

      <span class="status-pill" aria-live="polite">
        <span class="status-led" aria-hidden="true"></span>
        <span class="status-label">Agent · 3/5</span>
      </span>
    </div>

    <div class="viewport" part="viewport">
      <svg class="trail-svg" viewBox="0 0 324 116" preserveAspectRatio="none" aria-hidden="true">
        <path class="trail-path" d="M 108 21 C 145 20, 148 44, 162 51 C 174 58, 134 68, 152 76 C 178 86, 224 94, 266 97"/>
      </svg>

      <div class="wf-search" data-wf="search">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7"/>
          <line x1="20" y1="20" x2="16.5" y2="16.5"/>
        </svg>
        <span>Filter invoices · Q4 2026</span>
      </div>

      <div class="wf-row" data-wf="row1">
        <span class="wf-bars">
          <span class="wf-line" style="width: 68px"></span>
          <span class="wf-line soft" style="width: 38px"></span>
        </span>
        <span class="wf-num">#4082 · $240</span>
      </div>

      <div class="wf-row" data-wf="row2">
        <span class="wf-bars">
          <span class="wf-line" style="width: 54px"></span>
          <span class="wf-line soft" style="width: 48px"></span>
        </span>
        <span class="wf-num">#4083 · $180</span>
      </div>

      <div class="wf-bottom">
        <span class="wf-hint">2 selected · USD</span>
        <span class="wf-cta" data-wf="cta">Export PDF</span>
      </div>

      <span class="click-ripple" aria-hidden="true"></span>

      <div class="ai-cursor" aria-hidden="true">
        <svg class="cursor-arrow" viewBox="0 0 18 20" fill="none">
          <path d="M2 1.8L15.4 10.6L9.1 11.7L6.2 17.5L2 1.8Z" fill="#171717" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>
        </svg>
        <span class="cursor-tag">AI</span>
      </div>
    </div>

    <div class="deck">
      <span class="action-log">Inspecting Invoice #4082...</span>
      <div class="deck-btns">
        <button type="button" class="btn btn-pause">Pause</button>
        <button type="button" class="btn btn-primary">Take Over</button>
      </div>
    </div>
  </div>
`;

export class PgBrowserTakeoverCard extends HTMLElement {
  static observedAttributes = ['control', 'loop', 'url', 'show-trail'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.shell');
    this._viewport = this.shadowRoot.querySelector('.viewport');
    this._urlEl = this.shadowRoot.querySelector('.url-text');
    this._statusLabel = this.shadowRoot.querySelector('.status-label');
    this._logEl = this.shadowRoot.querySelector('.action-log');
    this._cursor = this.shadowRoot.querySelector('.ai-cursor');
    this._ripple = this.shadowRoot.querySelector('.click-ripple');
    this._pauseBtn = this.shadowRoot.querySelector('.btn-pause');
    this._takeoverBtn = this.shadowRoot.querySelector('.btn-primary');
    this._wfTargets = {
      search: this.shadowRoot.querySelector('[data-wf="search"]'),
      row1: this.shadowRoot.querySelector('[data-wf="row1"]'),
      row2: this.shadowRoot.querySelector('[data-wf="row2"]'),
      cta: this.shadowRoot.querySelector('[data-wf="cta"]')
    };

    this._control = 'agent';
    this._loop = true;
    this._url = URLS[0];
    this._showTrail = true;

    this._stepIdx = 2;
    this._fromPt = { x: STEPS[1].x, y: STEPS[1].y };
    this._toPt = { x: STEPS[2].x, y: STEPS[2].y };
    this._ctrlPt = { x: 148, y: 64 };
    this._curPt = { x: STEPS[2].x, y: STEPS[2].y };
    this._moveStart = 0;
    this._moveDur = 760;
    this._moving = false;
    this._raf = 0;
    this._stepTimer = 0;
    this._rippleTimer = 0;
    this._reducedMotion = false;

    this._onPauseClick = this._onPauseClick.bind(this);
    this._onTakeoverClick = this._onTakeoverClick.bind(this);
    this._onViewportClick = this._onViewportClick.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mql.matches;
    this._onMotionChange = (e) => {
      this._reducedMotion = e.matches;
      if (this._reducedMotion) {
        this._stopAll();
        this._placeCursor(STEPS[this._stepIdx].x, STEPS[this._stepIdx].y);
      } else if (this._control === 'agent') {
        this._scheduleNextStep(900);
      }
    };
    if (this._mql.addEventListener) {
      this._mql.addEventListener('change', this._onMotionChange);
    }

    this._pauseBtn.addEventListener('click', this._onPauseClick);
    this._takeoverBtn.addEventListener('click', this._onTakeoverClick);
    this._viewport.addEventListener('click', this._onViewportClick);

    this._syncFromAttributes();
    this._placeCursor(STEPS[this._stepIdx].x, STEPS[this._stepIdx].y);
    this._highlightTarget(STEPS[this._stepIdx].target);
    if (!this._reducedMotion && this._control === 'agent') {
      this._scheduleNextStep(950);
    }
  }

  disconnectedCallback() {
    this._stopAll();
    if (this._mql && this._onMotionChange && this._mql.removeEventListener) {
      this._mql.removeEventListener('change', this._onMotionChange);
    }
    this._pauseBtn.removeEventListener('click', this._onPauseClick);
    this._takeoverBtn.removeEventListener('click', this._onTakeoverClick);
    this._viewport.removeEventListener('click', this._onViewportClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'control') {
      this._setControl(CONTROLS.includes(newVal) ? newVal : 'agent', false);
    } else if (name === 'loop') {
      this._loop = newVal !== 'false';
      if (this._loop && this._control === 'agent' && !this._reducedMotion && !this._moving && !this._stepTimer) {
        this._scheduleNextStep(800);
      }
    } else if (name === 'url') {
      this._url = newVal || URLS[0];
      this._urlEl.textContent = this._url;
    } else if (name === 'show-trail') {
      this._showTrail = newVal !== 'false';
      this._shell.dataset.trail = this._showTrail ? 'true' : 'false';
    }
  }

  reset() {
    this._stopAll();
    this._stepIdx = 2;
    this._syncFromAttributes();
    this._placeCursor(STEPS[this._stepIdx].x, STEPS[this._stepIdx].y);
    this._highlightTarget(STEPS[this._stepIdx].target);
    if (!this._reducedMotion && this._control === 'agent') {
      this._scheduleNextStep(900);
    }
  }

  _syncFromAttributes() {
    const c = this.getAttribute('control');
    this._control = CONTROLS.includes(c) ? c : 'agent';
    this._loop = this.getAttribute('loop') !== 'false';
    this._url = this.getAttribute('url') || URLS[0];
    this._showTrail = this.getAttribute('show-trail') !== 'false';

    this._urlEl.textContent = this._url;
    this._shell.dataset.trail = this._showTrail ? 'true' : 'false';
    this._setControl(this._control, false);
  }

  _setControl(next, emit) {
    this._control = CONTROLS.includes(next) ? next : 'agent';
    this._shell.dataset.control = this._control;

    if (this._control === 'agent') {
      this._statusLabel.textContent = `Agent · ${this._stepIdx + 1}/${STEPS.length}`;
      this._logEl.textContent = STEPS[this._stepIdx].label;
      this._pauseBtn.textContent = 'Pause';
      this._takeoverBtn.textContent = 'Take Over';
      if (!this._reducedMotion && this.isConnected) {
        this._scheduleNextStep(650);
      }
    } else if (this._control === 'paused') {
      this._stopAll();
      this._statusLabel.textContent = `Paused · ${this._stepIdx + 1}/${STEPS.length}`;
      this._logEl.textContent = 'Agent paused at step ' + (this._stepIdx + 1);
      this._pauseBtn.textContent = 'Resume';
      this._takeoverBtn.textContent = 'Take Over';
    } else {
      this._stopAll();
      this._highlightTarget(null);
      this._statusLabel.textContent = 'You have control';
      this._logEl.textContent = 'Direct interactive control';
      this._takeoverBtn.textContent = 'Hand back to AI';
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-browser-control', {
        bubbles: true,
        composed: true,
        detail: { control: this._control, step: this._stepIdx + 1 }
      }));
    }
  }

  _stopAll() {
    this._moving = false;
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    if (this._stepTimer) {
      clearTimeout(this._stepTimer);
      this._stepTimer = 0;
    }
    if (this._rippleTimer) {
      clearTimeout(this._rippleTimer);
      this._rippleTimer = 0;
    }
  }

  _placeCursor(x, y) {
    const scaleX = (this._viewport.offsetWidth || 324) / 324;
    const px = x * scaleX;
    this._curPt = { x, y };
    this._cursor.style.transform = `translate3d(${px.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }

  _highlightTarget(key) {
    for (const [k, el] of Object.entries(this._wfTargets)) {
      if (!el) continue;
      if (k === key) el.dataset.hit = 'true';
      else delete el.dataset.hit;
    }
  }

  _triggerRipple(x, y) {
    const scaleX = (this._viewport.offsetWidth || 324) / 324;
    const px = x * scaleX;
    delete this._ripple.dataset.burst;
    if (this._rippleTimer) clearTimeout(this._rippleTimer);
    this._ripple.style.setProperty('--rx', `${px.toFixed(1)}px`);
    this._ripple.style.setProperty('--ry', `${y.toFixed(1)}px`);
    void this._ripple.offsetWidth;
    this._ripple.dataset.burst = 'true';
    this._rippleTimer = window.setTimeout(() => {
      delete this._ripple.dataset.burst;
      this._rippleTimer = 0;
    }, 440);
  }

  _scheduleNextStep(delayMs) {
    if (this._stepTimer) clearTimeout(this._stepTimer);
    if (this._control !== 'agent' || this._reducedMotion) return;

    this._stepTimer = window.setTimeout(() => {
      this._stepTimer = 0;
      if (this._control !== 'agent') return;
      const nextIdx = this._stepIdx + 1;
      if (nextIdx >= STEPS.length) {
        if (!this._loop) return;
        this._beginMove(0);
      } else {
        this._beginMove(nextIdx);
      }
    }, delayMs);
  }

  _beginMove(nextIdx) {
    const from = { ...this._curPt };
    const to = { x: STEPS[nextIdx].x, y: STEPS[nextIdx].y };
    const midX = (from.x + to.x) * 0.5 + (nextIdx % 2 === 0 ? -18 : 22);
    const midY = (from.y + to.y) * 0.5 - 16;

    this._stepIdx = nextIdx;
    this._fromPt = from;
    this._toPt = to;
    this._ctrlPt = { x: midX, y: Math.max(10, midY) };
    this._moveStart = performance.now();
    this._moving = true;

    this._statusLabel.textContent = `Agent · ${this._stepIdx + 1}/${STEPS.length}`;
    this._logEl.textContent = STEPS[this._stepIdx].label;

    if (!this._raf) {
      this._raf = requestAnimationFrame(this._tick);
    }
  }

  _tick(ts) {
    this._raf = 0;
    if (!this._moving || this._control !== 'agent') return;

    const raw = Math.min(1, (ts - this._moveStart) / this._moveDur);
    // Smooth cubic ease-in-out along quadratic Bezier trajectory
    const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
    const inv = 1 - t;
    const x = inv * inv * this._fromPt.x + 2 * inv * t * this._ctrlPt.x + t * t * this._toPt.x;
    const y = inv * inv * this._fromPt.y + 2 * inv * t * this._ctrlPt.y + t * t * this._toPt.y;
    this._placeCursor(x, y);

    if (raw < 1) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._moving = false;
      const step = STEPS[this._stepIdx];
      this._highlightTarget(step.target);
      this._triggerRipple(step.x, step.y);
      this.dispatchEvent(new CustomEvent('pg-browser-step', {
        bubbles: true,
        composed: true,
        detail: { step: this._stepIdx + 1, total: STEPS.length, label: step.label }
      }));
      this._scheduleNextStep(1150);
    }
  }

  _onPauseClick() {
    const next = this._control === 'paused' ? 'agent' : 'paused';
    this._setControl(next, true);
  }

  _onTakeoverClick() {
    const next = this._control === 'user_takeover' ? 'agent' : 'user_takeover';
    this._setControl(next, true);
  }

  _onViewportClick(e) {
    if (this._control !== 'user_takeover') return;
    const wf = e.target.closest && e.target.closest('[data-wf]');
    if (!wf) return;
    this._highlightTarget(wf.dataset.wf);
    const labelMap = {
      search: 'Editing filter manually',
      row1: 'Selected Invoice #4082',
      row2: 'Selected Invoice #4083',
      cta: 'Triggered Export PDF manually'
    };
    this._logEl.textContent = labelMap[wf.dataset.wf] || 'Direct interactive control';
  }
}

if (!customElements.get('pg-browser-takeover-card')) {
  customElements.define('pg-browser-takeover-card', PgBrowserTakeoverCard);
}
