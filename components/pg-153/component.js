// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: '6, 182, 212',
    brightRgb: '34, 211, 238'
  },
  violet: {
    id: 'violet',
    primary: '#8B5CF6',
    bright: '#A855F7',
    rgb: '139, 92, 246',
    brightRgb: '168, 85, 247'
  },
  rose: {
    id: 'rose',
    primary: '#F43F5E',
    bright: '#FB7185',
    rgb: '244, 63, 94',
    brightRgb: '251, 113, 133'
  }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 296px;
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
      width: 296px;
      max-width: 100%;
      height: 176px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 26px;
    }

    .pill-shell {
      position: relative;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Warm pure monochrome ambient floor glow pool synchronized with pill width */
    .pill-aura {
      position: absolute;
      left: 50%;
      bottom: -20px;
      width: 244px;
      height: 44px;
      transform: translateX(-50%);
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 28% 50%,
        rgba(var(--hue-bright, 251, 191, 36), 0.56) 0%,
        rgba(var(--hue-rgb, 245, 158, 11), 0.24) 48%,
        transparent 78%
      );
      filter: blur(18px);
      pointer-events: none;
      transition:
        width 460ms cubic-bezier(0.28, 1.30, 0.36, 1),
        background 260ms ease,
        opacity 240ms ease;
    }

    .pill-shell.is-collapsed .pill-aura {
      width: 82px;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 251, 191, 36), 0.66) 0%,
        rgba(var(--hue-rgb, 245, 158, 11), 0.28) 52%,
        transparent 78%
      );
    }

    /* 268x64px <-> 64x64px Smoked Frosted Glass Search Pill Sculpture */
    .pill {
      position: relative;
      width: 268px;
      height: 64px;
      border-radius: 999px;
      background:
        linear-gradient(174deg, rgba(30, 30, 37, 0.94) 0%, rgba(13, 13, 17, 0.97) 52%, rgba(7, 7, 10, 0.99) 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.30),
        inset 0 -1px 0 rgba(var(--hue-bright, 251, 191, 36), 0.38),
        inset 0 8px 18px rgba(0, 0, 0, 0.66),
        0 22px 38px -16px rgba(0, 0, 0, 0.82),
        0 10px 28px -10px rgba(var(--hue-rgb, 245, 158, 11), 0.38);
      display: flex;
      align-items: center;
      overflow: hidden;
      transition:
        width 460ms cubic-bezier(0.28, 1.30, 0.36, 1),
        border-color 220ms ease,
        box-shadow 260ms ease;
      will-change: width;
    }

    .pill-shell.is-collapsed .pill {
      width: 64px;
      border-color: rgba(var(--hue-bright, 251, 191, 36), 0.44);
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.34),
        inset 0 -2px 8px rgba(var(--hue-bright, 251, 191, 36), 0.44),
        0 22px 38px -16px rgba(0, 0, 0, 0.82),
        0 8px 26px -6px rgba(var(--hue-bright, 251, 191, 36), 0.54);
    }

    .pill:focus-within {
      border-color: rgba(var(--hue-bright, 251, 191, 36), 0.48);
    }

    /* Fine smoked acrylic surface refraction sheen */
    .pill-frost {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.08) 0%,
        rgba(255, 255, 255, 0.015) 36%,
        transparent 60%,
        rgba(255, 255, 255, 0.025) 100%
      );
      pointer-events: none;
      z-index: 1;
    }

    /* Velvety left-side pure monochrome volumetric glow cloud behind magnifier */
    .volumetric-glow {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background:
        radial-gradient(
          92px 84px at 31px 52%,
          rgba(var(--hue-bright, 251, 191, 36), 0.56) 0%,
          rgba(var(--hue-rgb, 245, 158, 11), 0.24) 48%,
          transparent 84%
        ),
        radial-gradient(
          140px 42px at 42% 106%,
          rgba(var(--hue-bright, 251, 191, 36), 0.34) 0%,
          transparent 78%
        );
      pointer-events: none;
      z-index: 1;
      transition: background 260ms ease;
    }

    /* Keystroke bottom-rim monochrome breathing ripple */
    .key-ripple {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 0;
      height: 2px;
      border-radius: 999px;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(255, 255, 255, 0.92) 0%,
        rgba(var(--hue-bright, 251, 191, 36), 0.92) 42%,
        transparent 100%
      );
      box-shadow: 0 0 12px 1px rgba(var(--hue-bright, 251, 191, 36), 0.85);
      transform: scaleX(0.15);
      opacity: 0;
      pointer-events: none;
      z-index: 4;
    }

    .pill.is-typing .key-ripple {
      animation: key-ripple 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes key-ripple {
      0% { transform: scaleX(0.14); opacity: 0.95; }
      55% { transform: scaleX(0.92); opacity: 0.85; }
      100% { transform: scaleX(1.06); opacity: 0; }
    }

    /* Enter confirmation smooth left-to-right light sweep */
    .submit-sweep {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        104deg,
        transparent 16%,
        rgba(var(--hue-bright, 251, 191, 36), 0.44) 46%,
        rgba(255, 255, 255, 0.34) 52%,
        rgba(var(--hue-rgb, 245, 158, 11), 0.22) 60%,
        transparent 84%
      );
      transform: translateX(-115%);
      opacity: 0;
      pointer-events: none;
      z-index: 5;
    }

    .pill.is-sweeping .submit-sweep {
      animation: submit-sweep 540ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes submit-sweep {
      0% { transform: translateX(-115%); opacity: 1; }
      100% { transform: translateX(120%); opacity: 0; }
    }

    /* Left Magnifier Trigger (exact 62x62 centered inside 64x64 collapsed orb) */
    .lens-btn {
      position: relative;
      z-index: 3;
      appearance: none;
      border: 0;
      padding: 0;
      width: 62px;
      height: 62px;
      flex-shrink: 0;
      background: transparent;
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .lens-btn:hover {
      transform: scale(1.07);
    }

    .lens-btn:active {
      transform: scale(0.92);
    }

    .lens-btn:focus-visible {
      outline: 2px solid var(--hue-bright-hex, #FBBF24);
      outline-offset: -8px;
      border-radius: 50%;
    }

    .lens-core {
      position: absolute;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(var(--hue-bright, 251, 191, 36), 0.56) 0%,
        rgba(var(--hue-rgb, 245, 158, 11), 0.16) 60%,
        transparent 100%
      );
      filter: blur(4px);
      pointer-events: none;
      transition: transform 320ms ease, opacity 260ms ease;
    }

    .pill-shell.is-collapsed .lens-core {
      transform: scale(1.22);
    }

    .lens-btn svg {
      position: relative;
      z-index: 2;
      width: 21px;
      height: 21px;
      display: block;
      filter: drop-shadow(0 0 8px rgba(var(--hue-bright, 251, 191, 36), 0.72));
    }

    /* Native Live Search Input */
    .search-input {
      position: relative;
      z-index: 3;
      flex: 1;
      min-width: 0;
      height: 44px;
      padding: 0 4px 0 0;
      border: 0;
      background: transparent;
      color: #F4F4F5;
      caret-color: var(--hue-bright-hex, #FBBF24);
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 14.5px;
      font-weight: 460;
      letter-spacing: -0.01em;
      outline: none;
      opacity: 1;
      transition: opacity 200ms ease 80ms;
      user-select: text;
    }

    .search-input::placeholder {
      color: rgba(212, 212, 216, 0.44);
    }

    .pill-shell.is-collapsed .search-input {
      opacity: 0;
      pointer-events: none;
      transition: opacity 110ms ease;
    }

    /* Right Minimal Collapse / Close Button */
    .close-btn {
      position: relative;
      z-index: 3;
      appearance: none;
      border: 0;
      width: 34px;
      height: 34px;
      margin-right: 12px;
      padding: 0;
      border-radius: 50%;
      flex-shrink: 0;
      background: rgba(255, 255, 255, 0.055);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: rgba(244, 244, 245, 0.64);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      opacity: 1;
      transform: scale(1);
      transition:
        opacity 180ms ease 90ms,
        transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
        background-color 160ms ease,
        color 160ms ease,
        border-color 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(var(--hue-bright, 251, 191, 36), 0.42);
      color: #FFFFFF;
    }

    .close-btn:active {
      transform: scale(0.90);
    }

    .close-btn:focus-visible {
      outline: 1.5px solid var(--hue-bright-hex, #FBBF24);
      outline-offset: 2px;
    }

    .close-btn svg {
      width: 13px;
      height: 13px;
      display: block;
    }

    .pill-shell.is-collapsed .close-btn {
      opacity: 0;
      transform: scale(0.5);
      pointer-events: none;
      transition: opacity 90ms ease, transform 120ms ease;
    }

    /* Bottom 4 Pure Monochrome Dots (zero extra text) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lmsp-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lmsp-dots-border, rgba(23, 23, 23, 0.085));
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
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.44),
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
        0 0 0 2px var(--pg-lmsp-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #F59E0B),
        0 0 10px var(--dot-c, #F59E0B);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #F59E0B);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .pill,
      .pill-aura,
      .close-btn,
      .search-input,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .pill.is-typing .key-ripple,
      .pill.is-sweeping .submit-sweep {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="pill-shell" id="pill-shell">
      <div class="pill-aura" aria-hidden="true"></div>
      <div class="pill" id="pill">
        <div class="pill-frost" aria-hidden="true"></div>
        <div class="volumetric-glow" aria-hidden="true"></div>
        <div class="key-ripple" aria-hidden="true"></div>
        <div class="submit-sweep" aria-hidden="true"></div>

        <button type="button" class="lens-btn" id="lens-btn" aria-label="Toggle or focus search" aria-expanded="true">
          <span class="lens-core" aria-hidden="true"></span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.8" />
            <path d="M16.2 16.2L20.5 20.5" />
          </svg>
        </button>

        <input
          type="text"
          class="search-input"
          id="search-input"
          placeholder="Search anything..."
          autocomplete="off"
          spellcheck="false"
          aria-label="Search query"
        />

        <button type="button" class="close-btn" id="close-btn" aria-label="Collapse search pill">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
            <path d="M4.2 4.2L11.8 11.8M11.8 4.2L4.2 11.8" />
          </svg>
        </button>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#FBBF24"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Glacier Cyan" style="background:#06B6D4;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Electric Violet" style="background:#8B5CF6;--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Neon Rose" style="background:#F43F5E;--dot-c:#FB7185"></button>
    </div>
  </div>
`;

export class PgLuminousMorphingSearchPill extends HTMLElement {
  static get observedAttributes() {
    return ['expanded', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._shell = this.shadowRoot.getElementById('pill-shell');
    this._pill = this.shadowRoot.getElementById('pill');
    this._lensBtn = this.shadowRoot.getElementById('lens-btn');
    this._input = this.shadowRoot.getElementById('search-input');
    this._closeBtn = this.shadowRoot.getElementById('close-btn');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._expanded = true;
    this._hue = 'amber';
    this._rippleTimer = 0;
    this._sweepTimer = 0;

    this._onLensClick = this._onLensClick.bind(this);
    this._onCloseClick = this._onCloseClick.bind(this);
    this._onInput = this._onInput.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyVisuals();

    this._lensBtn.addEventListener('click', this._onLensClick);
    this._closeBtn.addEventListener('click', this._onCloseClick);
    this._input.addEventListener('input', this._onInput);
    this._input.addEventListener('keydown', this._onKeyDown);

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextHue = btn.dataset.hue;
        if (HUES[nextHue]) {
          this._setHue(nextHue, true);
        }
      });
    });
  }

  disconnectedCallback() {
    clearTimeout(this._rippleTimer);
    clearTimeout(this._sweepTimer);
    this._lensBtn.removeEventListener('click', this._onLensClick);
    this._closeBtn.removeEventListener('click', this._onCloseClick);
    this._input.removeEventListener('input', this._onInput);
    this._input.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
    this._applyVisuals();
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
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    if (this.hasAttribute('expanded')) {
      const raw = String(this.getAttribute('expanded') || '').trim().toLowerCase();
      this._expanded = raw !== 'false' && raw !== '0';
    }
  }

  reset() {
    clearTimeout(this._rippleTimer);
    clearTimeout(this._sweepTimer);
    this._expanded = true;
    this._hue = 'amber';
    this._input.value = '';
    this._pill.classList.remove('is-typing', 'is-sweeping');
    this._applyVisuals();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyVisuals();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _setExpanded(nextExpanded, emit = true, focusInput = false) {
    const resolved = Boolean(nextExpanded);
    if (resolved === this._expanded) return;
    this._expanded = resolved;
    if (!resolved) {
      this._input.blur();
    }
    this._applyVisuals();

    if (resolved && focusInput) {
      window.setTimeout(() => {
        this._input.focus({ preventScroll: true });
      }, 160);
    }

    if (emit) {
      this._emitParam('expanded', this._expanded);
      this.dispatchEvent(new CustomEvent('pg-search-toggle', {
        bubbles: true,
        composed: true,
        detail: { expanded: this._expanded, hue: this._hue }
      }));
    }
  }

  _triggerKeyRipple() {
    if (this._prefersReducedMotion()) return;
    clearTimeout(this._rippleTimer);
    this._pill.classList.remove('is-typing');
    void this._pill.offsetWidth;
    this._pill.classList.add('is-typing');
    this._rippleTimer = window.setTimeout(() => {
      this._pill.classList.remove('is-typing');
    }, 400);
  }

  _triggerSubmitSweep() {
    if (!this._prefersReducedMotion()) {
      clearTimeout(this._sweepTimer);
      this._pill.classList.remove('is-sweeping');
      void this._pill.offsetWidth;
      this._pill.classList.add('is-sweeping');
      this._sweepTimer = window.setTimeout(() => {
        this._pill.classList.remove('is-sweeping');
      }, 560);
    }

    this.dispatchEvent(new CustomEvent('pg-search-submit', {
      bubbles: true,
      composed: true,
      detail: { query: this._input.value.trim(), hue: this._hue }
    }));
  }

  _onLensClick() {
    if (!this._expanded) {
      this._setExpanded(true, true, true);
    } else if (this._input.value.trim()) {
      this._triggerSubmitSweep();
    } else {
      this._input.focus({ preventScroll: true });
      this._triggerKeyRipple();
    }
  }

  _onCloseClick() {
    this._input.value = '';
    this._setExpanded(false, true, false);
  }

  _onInput() {
    this._triggerKeyRipple();
    this.dispatchEvent(new CustomEvent('pg-search-input', {
      bubbles: true,
      composed: true,
      detail: { query: this._input.value, hue: this._hue }
    }));
  }

  _onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this._triggerSubmitSweep();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this._setExpanded(false, true, false);
    }
  }

  _applyVisuals() {
    const h = HUES[this._hue] || HUES.amber;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._shell.classList.toggle('is-collapsed', !this._expanded);
    this._lensBtn.setAttribute('aria-expanded', String(this._expanded));
    this._input.tabIndex = this._expanded ? 0 : -1;
    this._closeBtn.tabIndex = this._expanded ? 0 : -1;

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }
}

if (!customElements.get('pg-luminous-morphing-search-pill')) {
  customElements.define('pg-luminous-morphing-search-pill', PgLuminousMorphingSearchPill);
}
