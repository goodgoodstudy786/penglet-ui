const MODES = {
  prod: {
    id: 'prod',
    label: 'Deploy Prod',
    busyLabel: 'Deploying...',
    doneLabel: '✓ Live · 0.8s',
    sub: 'Production edge',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  preview: {
    id: 'preview',
    label: 'Ship Preview',
    busyLabel: 'Shipping...',
    doneLabel: '✓ Preview · 0.6s',
    sub: 'Branch sandbox',
    primary: '#2563EB',
    bright: '#3B82F6',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246'
  },
  check: {
    id: 'check',
    label: 'Run Dry Check',
    busyLabel: 'Checking...',
    doneLabel: '✓ Passed · 0.4s',
    sub: 'Zero-side-effect audit',
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  }
};

function parseBoolAttr(val) {
  if (val === null || val === undefined) return false;
  const s = String(val).trim().toLowerCase();
  return s === '' || s === 'true' || s === '1' || s === 'yes';
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 288px;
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
      width: 288px;
      max-width: 100%;
      height: 220px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding-top: 26px;
    }

    .split-wrap {
      position: relative;
      width: 252px;
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Center vertically when menu is closed for crisp thumbnail composition */
    .stage:not(.is-open) .split-wrap {
      transform: translateY(50px);
    }

    /* Monochrome soft reflection pool beneath the button */
    .btn-pool {
      position: absolute;
      left: 16px;
      right: 16px;
      top: 40px;
      height: 30px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 251, 191, 36), 0.56) 0%,
        rgba(var(--hue-rgb, 245, 158, 11), 0.24) 56%,
        transparent 80%
      );
      filter: blur(15px);
      pointer-events: none;
      transition: opacity 240ms ease, background 260ms ease, filter 240ms ease;
    }

    .stage.is-open .btn-pool {
      opacity: 0.45;
    }

    .stage[data-exec="busy"] .btn-pool,
    .stage[data-exec="done"] .btn-pool {
      filter: blur(16px) brightness(1.25);
    }

    /* 252x56px Brushed Titanium-Obsidian Split Pill (r=16px) */
    .split-shell {
      position: relative;
      z-index: 3;
      width: 252px;
      height: 56px;
      border-radius: 16px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.014) 0px,
          rgba(255, 255, 255, 0.014) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(170deg, #1E1E24 0%, #121216 54%, #09090C 100%);
      border: 1px solid rgba(var(--hue-bright, 251, 191, 36), 0.52);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        inset 0 -1px 0 rgba(var(--hue-bright, 251, 191, 36), 0.34),
        0 18px 34px -14px rgba(0, 0, 0, 0.80),
        0 6px 22px -8px rgba(var(--hue-rgb, 245, 158, 11), 0.48);
      display: flex;
      align-items: stretch;
      overflow: hidden;
      transition:
        transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1),
        border-color 240ms ease,
        box-shadow 260ms ease;
    }

    .split-shell.is-pressed {
      transform: scale(0.965);
    }

    /* Subtle pure monochrome corner sheen inside shell */
    .shell-glow {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        82% 110% at 14% 50%,
        rgba(var(--hue-bright, 251, 191, 36), 0.18) 0%,
        transparent 68%
      );
      transition: background 260ms ease;
    }

    /* Left-to-right pure light sweep on primary click */
    .sweep-beam {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -46%;
      width: 46%;
      pointer-events: none;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(var(--hue-bright, 251, 191, 36), 0.52) 52%,
        rgba(255, 255, 255, 0.82) 74%,
        transparent 100%
      );
      opacity: 0;
      z-index: 4;
    }

    .split-shell.is-sweeping .sweep-beam {
      animation: split-sweep 480ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes split-sweep {
      0% { left: -46%; opacity: 0.95; }
      85% { left: 90%; opacity: 1; }
      100% { left: 112%; opacity: 0; }
    }

    /* Left 198px Primary Action Zone */
    .primary-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      width: 198px;
      height: 100%;
      padding: 0 14px;
      border: 0;
      background: transparent;
      color: #FFFFFF;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 650;
      letter-spacing: -0.01em;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      overflow: hidden;
      transition: background-color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .primary-btn:hover {
      background: rgba(255, 255, 255, 0.045);
    }

    .primary-btn:focus-visible {
      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.78);
      border-radius: 15px 0 0 15px;
    }

    .label-layer {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      white-space: nowrap;
      transition: opacity 200ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .layer-idle {
      opacity: 1;
      transform: translateY(0);
    }

    .layer-busy,
    .layer-done {
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
    }

    .stage[data-exec="busy"] .layer-idle {
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
    }

    .stage[data-exec="busy"] .layer-busy {
      opacity: 1;
      transform: translateY(0);
    }

    .stage[data-exec="done"] .layer-idle,
    .stage[data-exec="done"] .layer-busy {
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
    }

    .stage[data-exec="done"] .layer-done {
      opacity: 1;
      transform: translateY(0);
      color: var(--hue-bright-hex, #FBBF24);
      text-shadow: 0 0 14px rgba(var(--hue-bright, 251, 191, 36), 0.75);
    }

    .mode-led {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--hue-bright-hex, #FBBF24);
      box-shadow:
        0 0 6px #FFFFFF,
        0 0 11px var(--hue-bright-hex, #FBBF24);
      transition: background-color 240ms ease, box-shadow 240ms ease;
    }

    .spin-svg {
      animation: spin-ring 720ms linear infinite;
      color: var(--hue-bright-hex, #FBBF24);
      filter: drop-shadow(0 0 7px rgba(var(--hue-bright, 251, 191, 36), 0.85));
    }

    @keyframes spin-ring {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Razor-sharp 1px Vertical Metallic Seam */
    .seam {
      width: 1px;
      margin: 10px 0;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.06) 0%,
        rgba(255, 255, 255, 0.26) 50%,
        rgba(255, 255, 255, 0.06) 100%
      );
      flex-shrink: 0;
    }

    /* Right 53px Dropdown Chevron Zone */
    .caret-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      width: 53px;
      height: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: rgba(244, 244, 245, 0.78);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      transition: background-color 180ms ease, color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .caret-btn:hover {
      background: rgba(255, 255, 255, 0.055);
      color: #FFFFFF;
    }

    .caret-btn:focus-visible {
      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.78);
      border-radius: 0 15px 15px 0;
    }

    .caret-svg {
      transition: transform 220ms cubic-bezier(0.32, 1.24, 0.36, 1);
    }

    .stage.is-open .caret-svg {
      transform: rotate(180deg);
    }

    /* Compact Obsidian Glass Floating Release Menu */
    .menu {
      position: absolute;
      left: 0;
      right: 0;
      top: 64px;
      z-index: 5;
      padding: 6px;
      border-radius: 16px;
      background: linear-gradient(166deg, #18181D 0%, #0E0E12 58%, #08080A 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 20px 36px -14px rgba(0, 0, 0, 0.84),
        0 6px 20px -8px rgba(var(--hue-rgb, 245, 158, 11), 0.28);
      display: flex;
      flex-direction: column;
      gap: 3px;
      transform-origin: top center;
      opacity: 0;
      transform: translateY(-8px) scale(0.96);
      pointer-events: none;
      transition:
        opacity 190ms ease,
        transform 240ms cubic-bezier(0.32, 1.24, 0.36, 1);
    }

    .stage.is-open .menu {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .menu-item {
      appearance: none;
      width: 100%;
      height: 36px;
      padding: 0 10px;
      border: 1px solid transparent;
      border-radius: 10px;
      background: transparent;
      color: rgba(228, 228, 231, 0.78);
      font-family: inherit;
      font-size: 12px;
      font-weight: 560;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      outline: none;
      text-align: left;
      transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .menu-item:hover,
    .menu-item:focus-visible {
      background: rgba(255, 255, 255, 0.065);
      color: #FFFFFF;
    }

    .menu-item.is-active {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.12);
      color: #FFFFFF;
      font-weight: 640;
    }

    .item-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
    }

    .item-led {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--item-c);
      box-shadow: 0 0 8px var(--item-c);
    }

    .item-check {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 11px;
      font-weight: 700;
      color: var(--item-c);
      opacity: 0;
    }

    .menu-item.is-active .item-check {
      opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
      .spin-svg,
      .split-shell.is-sweeping .sweep-beam {
        animation: none !important;
      }
      .split-wrap,
      .split-shell,
      .menu,
      .label-layer,
      .caret-svg {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-exec="idle">
    <div class="split-wrap" id="split-wrap">
      <div class="btn-pool" aria-hidden="true"></div>

      <div class="split-shell" id="split-shell">
        <div class="shell-glow" aria-hidden="true"></div>
        <div class="sweep-beam" aria-hidden="true"></div>

        <button type="button" class="primary-btn" id="primary-btn" aria-live="polite">
          <span class="label-layer layer-idle">
            <span class="mode-led" aria-hidden="true"></span>
            <span id="idle-label">Deploy Prod</span>
          </span>
          <span class="label-layer layer-busy" aria-hidden="true">
            <svg class="spin-svg" width="15" height="15" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="6.5" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
              <path d="M9 2.5A6.5 6.5 0 0 1 15.5 9" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
            </svg>
            <span id="busy-label">Deploying...</span>
          </span>
          <span class="label-layer layer-done" aria-hidden="true">
            <span id="done-label">✓ Live · 0.8s</span>
          </span>
        </button>

        <span class="seam" aria-hidden="true"></span>

        <button type="button" class="caret-btn" id="caret-btn" aria-haspopup="menu" aria-expanded="false" aria-label="Choose release mode">
          <svg class="caret-svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4.2 6.2L8 10L11.8 6.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>

      <div class="menu" id="menu" role="menu" aria-label="Release modes">
        <button type="button" class="menu-item is-active" role="menuitemradio" aria-checked="true" data-mode="prod" style="--item-c:#F59E0B">
          <span class="item-left">
            <span class="item-led" aria-hidden="true"></span>
            <span>Deploy Prod</span>
          </span>
          <span class="item-check" aria-hidden="true">✓</span>
        </button>

        <button type="button" class="menu-item" role="menuitemradio" aria-checked="false" data-mode="preview" style="--item-c:#3B82F6">
          <span class="item-left">
            <span class="item-led" aria-hidden="true"></span>
            <span>Ship Preview</span>
          </span>
          <span class="item-check" aria-hidden="true">✓</span>
        </button>

        <button type="button" class="menu-item" role="menuitemradio" aria-checked="false" data-mode="check" style="--item-c:#10B981">
          <span class="item-left">
            <span class="item-led" aria-hidden="true"></span>
            <span>Run Dry Check</span>
          </span>
          <span class="item-check" aria-hidden="true">✓</span>
        </button>
      </div>
    </div>
  </div>
`;

export class PgPrecisionSplitActionButton extends HTMLElement {
  static get observedAttributes() {
    return ['mode', 'menuopen'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._shell = this.shadowRoot.getElementById('split-shell');
    this._primaryBtn = this.shadowRoot.getElementById('primary-btn');
    this._caretBtn = this.shadowRoot.getElementById('caret-btn');
    this._idleLabel = this.shadowRoot.getElementById('idle-label');
    this._busyLabel = this.shadowRoot.getElementById('busy-label');
    this._doneLabel = this.shadowRoot.getElementById('done-label');
    this._menuItems = [...this.shadowRoot.querySelectorAll('.menu-item')];

    this._mode = 'prod';
    this._menuOpen = false;
    this._exec = 'idle';
    this._timers = [];

    this._onPrimaryClick = this._onPrimaryClick.bind(this);
    this._onCaretClick = this._onCaretClick.bind(this);
    this._onDocClick = this._onDocClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyVisuals();

    this._primaryBtn.addEventListener('click', this._onPrimaryClick);
    this._caretBtn.addEventListener('click', this._onCaretClick);
    this._stage.addEventListener('keydown', this._onKeyDown);
    document.addEventListener('pointerdown', this._onDocClick);

    this._menuItems.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextMode = btn.dataset.mode;
        if (nextMode && MODES[nextMode]) {
          this._setMode(nextMode, true);
          this._setMenuOpen(false, true);
        }
      });
    });
  }

  disconnectedCallback() {
    this._clearTimers();
    this._primaryBtn.removeEventListener('click', this._onPrimaryClick);
    this._caretBtn.removeEventListener('click', this._onCaretClick);
    this._stage.removeEventListener('keydown', this._onKeyDown);
    document.removeEventListener('pointerdown', this._onDocClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
    this._shell.classList.remove('is-sweeping', 'is-pressed');
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _syncFromAttributes() {
    const rawMode = String(this.getAttribute('mode') || '').trim().toLowerCase();
    if (MODES[rawMode]) {
      this._mode = rawMode;
    }
    if (this.hasAttribute('menuopen')) {
      this._menuOpen = parseBoolAttr(this.getAttribute('menuopen'));
    }
    this._applyVisuals();
  }

  reset() {
    this._clearTimers();
    this._mode = 'prod';
    this._menuOpen = false;
    this._exec = 'idle';
    this._applyVisuals();
  }

  _setMode(modeId, emit = true) {
    if (!MODES[modeId]) return;
    this._mode = modeId;
    this._applyVisuals();
    if (emit) {
      this._emitParam('mode', modeId);
    }
  }

  _setMenuOpen(open, emit = true) {
    const next = Boolean(open);
    if (next === this._menuOpen) return;
    this._menuOpen = next;
    this._applyVisuals();
    if (emit) {
      this._emitParam('menuOpen', next);
    }
  }

  _onCaretClick(e) {
    e.stopPropagation();
    this._setMenuOpen(!this._menuOpen, true);
  }

  _onDocClick(e) {
    if (!this._menuOpen) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(this)) {
      this._setMenuOpen(false, true);
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' && this._menuOpen) {
      e.preventDefault();
      this._setMenuOpen(false, true);
      this._caretBtn.focus();
    }
  }

  _onPrimaryClick() {
    if (this._exec !== 'idle') return;
    if (this._menuOpen) {
      this._setMenuOpen(false, true);
    }
    this._clearTimers();

    if (!this._prefersReducedMotion()) {
      this._shell.classList.add('is-pressed');
      const pTid = setTimeout(() => this._shell.classList.remove('is-pressed'), 130);
      this._timers.push(pTid);

      void this._shell.offsetWidth;
      this._shell.classList.add('is-sweeping');
      const sTid = setTimeout(() => this._shell.classList.remove('is-sweeping'), 500);
      this._timers.push(sTid);
    }

    this._exec = 'busy';
    this._applyVisuals();

    this.dispatchEvent(new CustomEvent('pg-split-action', {
      bubbles: true,
      composed: true,
      detail: { mode: this._mode, phase: 'busy' }
    }));

    const t1 = setTimeout(() => {
      this._exec = 'done';
      this._applyVisuals();
      this.dispatchEvent(new CustomEvent('pg-split-action', {
        bubbles: true,
        composed: true,
        detail: { mode: this._mode, phase: 'done' }
      }));

      const t2 = setTimeout(() => {
        this._exec = 'idle';
        this._applyVisuals();
      }, 2000);
      this._timers.push(t2);
    }, 1000);
    this._timers.push(t1);
  }

  _applyVisuals() {
    const m = MODES[this._mode] || MODES.prod;
    this._stage.dataset.exec = this._exec;
    this._stage.classList.toggle('is-open', this._menuOpen);
    this._stage.style.setProperty('--hue-rgb', m.rgb);
    this._stage.style.setProperty('--hue-bright', m.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', m.bright);

    this._idleLabel.textContent = m.label;
    this._busyLabel.textContent = m.busyLabel;
    this._doneLabel.textContent = m.doneLabel;
    this._caretBtn.setAttribute('aria-expanded', String(this._menuOpen));

    this._menuItems.forEach((btn) => {
      const active = btn.dataset.mode === this._mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }
}

if (!customElements.get('pg-precision-split-action-button')) {
  customElements.define('pg-precision-split-action-button', PgPrecisionSplitActionButton);
}
