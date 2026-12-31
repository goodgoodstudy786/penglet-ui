const MODES = ['light', 'dark', 'system'];

let maskSeq = 0;

function buildTemplate(maskId) {
  const tpl = document.createElement('template');
  tpl.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 274px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 6px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Local Self-Contained Light / Dark Preview Plinth (244px) */
    .plinth {
      position: relative;
      width: 244px;
      padding: 15px 14px 13px;
      border-radius: 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 13px;
      overflow: hidden;
      background: linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%);
      border: 1px solid var(--pg-tts-light-border, rgba(23, 23, 23, 0.09));
      color: #171614;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.96),
        inset 0 -1px 0 rgba(23, 23, 23, 0.035),
        var(--pg-tts-shadow, 0 3px 8px rgba(23, 23, 23, 0.055), 0 18px 34px -12px rgba(23, 23, 23, 0.16));
      transition:
        width 200ms ease,
        padding 200ms ease,
        gap 200ms ease,
        background 260ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 260ms ease,
        color 260ms ease,
        box-shadow 260ms ease;
    }

    .plinth[data-size='compact'] {
      width: 222px;
      padding: 12px 11px 11px;
      border-radius: 19px;
      gap: 10px;
    }

    .plinth[data-resolved='dark'] {
      background: linear-gradient(180deg, #252421 0%, #171614 100%);
      border-color: rgba(255, 255, 255, 0.11);
      color: #F4F3F0;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        inset 0 -1px 0 rgba(0, 0, 0, 0.55),
        var(--pg-tts-dark-shadow, 0 4px 12px rgba(0, 0, 0, 0.38), 0 20px 38px -12px rgba(0, 0, 0, 0.56));
    }

    /* Ambient Warm Sun / Soft Moon Aura inside Plinth */
    .aura {
      position: absolute;
      top: -26px;
      left: 50%;
      width: 140px;
      height: 92px;
      transform: translateX(-50%);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(253, 109, 32, 0.24) 0%, rgba(253, 109, 32, 0.04) 55%, transparent 75%);
      pointer-events: none;
      transition: background 260ms ease, opacity 260ms ease;
    }

    .plinth[data-resolved='dark'] .aura {
      background: radial-gradient(circle, rgba(255, 210, 174, 0.16) 0%, rgba(253, 109, 32, 0.05) 52%, transparent 74%);
    }

    /* Hero Celestial Emblem / Toggle Trigger */
    .hero-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      width: 50px;
      height: 50px;
      padding: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      cursor: pointer;
      background: linear-gradient(180deg, #FFFFFF 0%, #F4F1EA 100%);
      border: 1px solid rgba(23, 23, 23, 0.085);
      color: #FD6D20;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.96),
        0 4px 14px -4px rgba(253, 109, 32, 0.34),
        0 2px 6px rgba(23, 23, 23, 0.06);
      transition:
        width 200ms ease,
        height 200ms ease,
        background 260ms ease,
        border-color 260ms ease,
        color 260ms ease,
        box-shadow 260ms ease,
        transform 180ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .plinth[data-size='compact'] .hero-btn {
      width: 44px;
      height: 44px;
    }

    .plinth[data-resolved='dark'] .hero-btn {
      background: linear-gradient(180deg, #2E2D29 0%, #201F1D 100%);
      border-color: rgba(255, 255, 255, 0.12);
      color: #FAF9F6;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.14),
        0 4px 14px -4px rgba(0, 0, 0, 0.62);
    }

    .hero-btn:hover {
      transform: scale(1.05);
    }

    .hero-btn:active {
      transform: scale(0.92);
    }

    .hero-btn:focus-visible,
    .seg-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    /* Sun -> Moon Morph SVG */
    .celestial {
      width: 24px;
      height: 24px;
      overflow: visible;
      display: block;
    }

    .plinth[data-size='compact'] .celestial {
      width: 21px;
      height: 21px;
    }

    .sun-core {
      transform-origin: 12px 12px;
      transform: scale(0.76);
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .plinth[data-resolved='dark'] .sun-core {
      transform: scale(1.06);
    }

    .moon-cut {
      transform: translate(11px, -11px);
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .plinth[data-resolved='dark'] .moon-cut {
      transform: translate(0px, 0px);
    }

    .sun-rays {
      transform-origin: 12px 12px;
      transform: scale(1) rotate(0deg);
      opacity: 1;
      transition:
        transform 160ms cubic-bezier(0.34, 1.38, 0.64, 1) 80ms,
        opacity 120ms ease 60ms;
    }

    .plinth[data-resolved='dark'] .sun-rays {
      transform: scale(0.36) rotate(45deg);
      opacity: 0;
      transition:
        transform 120ms cubic-bezier(0.22, 1, 0.36, 1) 0ms,
        opacity 100ms ease 0ms;
    }

    .star-glints {
      transform-origin: 18px 6px;
      opacity: 0;
      transform: scale(0.35);
      transition:
        opacity 140ms ease 0ms,
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1) 0ms;
    }

    .plinth[data-resolved='dark'] .star-glints {
      opacity: 1;
      transform: scale(1);
      transition:
        opacity 180ms ease 110ms,
        transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1) 110ms;
    }

    /* Local Preview Readout Label */
    .status-line {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #6B6862;
      transition: color 260ms ease;
    }

    .plinth[data-resolved='dark'] .status-line {
      color: #A8A59E;
    }

    .plinth[data-show-label='false'] .status-line {
      display: none;
    }

    .status-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      background: #FD6D20;
      transition: background 260ms ease, box-shadow 260ms ease;
      box-shadow: 0 0 0 2px rgba(253, 109, 32, 0.16);
    }

    .plinth[data-resolved='dark'] .status-dot {
      background: #F4F3F0;
      box-shadow: 0 0 0 2px rgba(244, 243, 240, 0.16);
    }

    .status-text.is-swapping {
      animation: tts-swap 200ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes tts-swap {
      0% { opacity: 0.25; transform: translateY(3px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    /* 3-Segment Light / Dark / System Switcher */
    .seg {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 32px;
      padding: 3px;
      border-radius: 999px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: #EFECE6;
      border: 1px solid rgba(23, 23, 23, 0.065);
      box-shadow: inset 0 1px 2px rgba(23, 23, 23, 0.06);
      transition: background 260ms ease, border-color 260ms ease, height 200ms ease;
    }

    .plinth[data-size='compact'] .seg {
      height: 28px;
    }

    .plinth[data-resolved='dark'] .seg {
      background: #141312;
      border-color: rgba(255, 255, 255, 0.08);
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.55);
    }

    .plinth[data-layout='toggle'] .seg {
      display: none;
    }

    .seg-thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: calc((100% - 6px) / 3);
      height: calc(100% - 6px);
      border-radius: 999px;
      background: #FFFFFF;
      box-shadow:
        0 1px 4px rgba(23, 23, 23, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.96);
      transform: translate3d(calc(var(--idx, 0) * 100%), 0, 0);
      transition:
        transform 240ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 240ms ease,
        box-shadow 240ms ease;
      pointer-events: none;
    }

    .plinth[data-resolved='dark'] .seg-thumb {
      background: #2D2C28;
      box-shadow:
        0 1px 4px rgba(0, 0, 0, 0.48),
        inset 0 1px 0 rgba(255, 255, 255, 0.12);
    }

    .seg-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      border: 0;
      padding: 0;
      background: transparent;
      font-family: inherit;
      font-size: 0.6875rem;
      font-weight: 600;
      color: #7D7A73;
      cursor: pointer;
      transition: color 180ms ease;
    }

    .plinth[data-size='compact'] .seg-btn {
      font-size: 0.65625rem;
    }

    .seg-btn[aria-pressed='true'] {
      color: #171614;
    }

    .plinth[data-resolved='dark'] .seg-btn {
      color: #8E8B84;
    }

    .plinth[data-resolved='dark'] .seg-btn[aria-pressed='true'] {
      color: #F4F3F0;
    }

    @media (prefers-reduced-motion: reduce) {
      .plinth,
      .aura,
      .hero-btn,
      .sun-core,
      .moon-cut,
      .sun-rays,
      .star-glints,
      .status-line,
      .status-dot,
      .seg,
      .seg-thumb,
      .seg-btn {
        transition-duration: 0.01ms !important;
        transition-delay: 0ms !important;
      }

      .status-text.is-swapping {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='plinth' data-mode='light' data-resolved='light' data-layout='segmented' data-show-label='true' data-size='regular'>
      <div class='aura' aria-hidden='true'></div>

      <button class='hero-btn' type='button' aria-label='Switch preview theme'>
        <svg class='celestial' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
          <defs>
            <mask id='${maskId}'>
              <rect x='0' y='0' width='24' height='24' fill='#FFFFFF'/>
              <circle class='moon-cut' cx='16.5' cy='8.5' r='6.2' fill='#000000'/>
            </mask>
          </defs>
          <g class='sun-rays' stroke='currentColor' stroke-width='1.9' stroke-linecap='round'>
            <line x1='12' y1='2' x2='12' y2='4.1'/>
            <line x1='12' y1='19.9' x2='12' y2='22'/>
            <line x1='2' y1='12' x2='4.1' y2='12'/>
            <line x1='19.9' y1='12' x2='22' y2='12'/>
            <line x1='4.9' y1='4.9' x2='6.4' y2='6.4'/>
            <line x1='17.6' y1='17.6' x2='19.1' y2='19.1'/>
            <line x1='19.1' y1='4.9' x2='17.6' y2='6.4'/>
            <line x1='6.4' y1='17.6' x2='4.9' y2='19.1'/>
          </g>
          <circle class='sun-core' cx='12' cy='12' r='6.2' fill='currentColor' mask='url(#${maskId})'/>
          <g class='star-glints' fill='#FD6D20'>
            <path d='M18.4 3.4l.45 1.35 1.35.45-1.35.45-.45 1.35-.45-1.35-1.35-.45 1.35-.45.45-1.35Z'/>
            <circle cx='20.8' cy='9.2' r='0.95'/>
          </g>
        </svg>
      </button>

      <div class='status-line' aria-live='polite'>
        <span class='status-dot' aria-hidden='true'></span>
        <span class='status-text'>Light · Ceramic</span>
      </div>

      <div class='seg' role='group' aria-label='Theme mode'>
        <span class='seg-thumb' aria-hidden='true'></span>
        <button class='seg-btn' type='button' data-mode='light' aria-pressed='true'>Light</button>
        <button class='seg-btn' type='button' data-mode='dark' aria-pressed='false'>Dark</button>
        <button class='seg-btn' type='button' data-mode='system' aria-pressed='false'>System</button>
      </div>
    </div>
  </div>
`;
  return tpl;
}

class PgTactileThemeSwitcher extends HTMLElement {
  static observedAttributes = ['mode', 'layout', 'show-label', 'size'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    maskSeq += 1;
    const maskId = `pg-tts-moon-${maskSeq}`;
    this.shadowRoot.appendChild(buildTemplate(maskId).content.cloneNode(true));

    this._plinth = this.shadowRoot.querySelector('.plinth');
    this._heroBtn = this.shadowRoot.querySelector('.hero-btn');
    this._statusText = this.shadowRoot.querySelector('.status-text');
    this._segThumb = this.shadowRoot.querySelector('.seg-thumb');
    this._segBtns = Array.from(this.shadowRoot.querySelectorAll('.seg-btn'));

    this._mode = 'light';
    this._layout = 'segmented';
    this._showLabel = true;
    this._size = 'regular';
    this._swapTimer = null;
    this._mq = null;
    this._onMqChange = () => {
      if (this._mode === 'system') this._render(true);
    };

    this._bindEvents();
  }

  _resolveMode() {
    if (this._mode === 'dark') return 'dark';
    if (this._mode === 'light') return 'light';
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  }

  _labelFor(mode, resolved) {
    if (mode === 'system') {
      return resolved === 'dark' ? 'System · Obsidian' : 'System · Ceramic';
    }
    return resolved === 'dark' ? 'Dark · Obsidian' : 'Light · Ceramic';
  }

  _setMode(next, emit = true) {
    if (!MODES.includes(next)) return;
    const changed = next !== this._mode;
    this._mode = next;
    this._render(changed);
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-theme-change', {
        bubbles: true,
        composed: true,
        detail: { mode: this._mode, resolved: this._resolveMode() }
      }));
    }
  }

  _bindEvents() {
    this._heroBtn.addEventListener('click', () => {
      if (this._layout === 'toggle') {
        const next = this._resolveMode() === 'dark' ? 'light' : 'dark';
        this._setMode(next, true);
      } else {
        const idx = MODES.indexOf(this._mode);
        this._setMode(MODES[(idx + 1) % MODES.length], true);
      }
    });

    for (const btn of this._segBtns) {
      btn.addEventListener('click', () => {
        const next = btn.dataset.mode;
        if (next) this._setMode(next, true);
      });
    }
  }

  _render(animateText = false) {
    const resolved = this._resolveMode();
    const idx = Math.max(0, MODES.indexOf(this._mode));

    this._plinth.dataset.mode = this._mode;
    this._plinth.dataset.resolved = resolved;
    this._plinth.dataset.layout = this._layout;
    this._plinth.dataset.showLabel = String(this._showLabel);
    this._plinth.dataset.size = this._size;

    this._segThumb.style.setProperty('--idx', String(idx));
    for (const btn of this._segBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === this._mode));
    }

    this._statusText.textContent = this._labelFor(this._mode, resolved);
    if (animateText) {
      this._statusText.classList.remove('is-swapping');
      void this._statusText.offsetWidth;
      this._statusText.classList.add('is-swapping');
      if (this._swapTimer) clearTimeout(this._swapTimer);
      this._swapTimer = setTimeout(() => {
        this._statusText.classList.remove('is-swapping');
        this._swapTimer = null;
      }, 220);
    }
  }

  _syncFromAttrs(animate = false) {
    const rawMode = this.getAttribute('mode');
    const prevMode = this._mode;
    if (rawMode && MODES.includes(rawMode)) {
      this._mode = rawMode;
    }

    const rawLayout = this.getAttribute('layout');
    if (rawLayout === 'segmented' || rawLayout === 'toggle') {
      this._layout = rawLayout;
    }

    const rawLabel = this.getAttribute('show-label');
    if (rawLabel !== null) {
      this._showLabel = rawLabel !== 'false';
    }

    const rawSize = this.getAttribute('size');
    if (rawSize === 'compact' || rawSize === 'regular') {
      this._size = rawSize;
    }

    this._render(animate && prevMode !== this._mode);
  }

  connectedCallback() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      this._mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (this._mq.addEventListener) this._mq.addEventListener('change', this._onMqChange);
    }
    this._syncFromAttrs(false);
  }

  disconnectedCallback() {
    if (this._mq && this._mq.removeEventListener) {
      this._mq.removeEventListener('change', this._onMqChange);
    }
    if (this._swapTimer) {
      clearTimeout(this._swapTimer);
      this._swapTimer = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs(true);
  }

  reset() {
    if (this._swapTimer) {
      clearTimeout(this._swapTimer);
      this._swapTimer = null;
    }
    const rawMode = this.getAttribute('mode');
    this._mode = rawMode && MODES.includes(rawMode) ? rawMode : 'light';
    const rawLayout = this.getAttribute('layout');
    this._layout = rawLayout === 'toggle' ? 'toggle' : 'segmented';
    const rawLabel = this.getAttribute('show-label');
    this._showLabel = rawLabel !== 'false';
    const rawSize = this.getAttribute('size');
    this._size = rawSize === 'compact' ? 'compact' : 'regular';
    this._render(false);
  }
}

if (!customElements.get('pg-tactile-theme-switcher')) {
  customElements.define('pg-tactile-theme-switcher', PgTactileThemeSwitcher);
}
