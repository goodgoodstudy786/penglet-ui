const TOOLS = [
  {
    id: 'search',
    label: 'Search',
    shortcut: '⌘K',
    svg: "<circle cx='8.5' cy='8.5' r='5.2'/><path d='M12.4 12.4l3.4 3.4'/>"
  },
  {
    id: 'filter',
    label: 'Filter',
    shortcut: 'F',
    svg: "<path d='M2.8 4.2h12.4M5.1 9h7.8M7.4 13.8h3.2'/>"
  },
  {
    id: 'share',
    label: 'Share',
    shortcut: 'S',
    svg: "<path d='M9 11.4V3.2M5.8 6.2L9 3l3.2 3.2'/><path d='M3.6 10.2v3.2a1.6 1.6 0 0 0 1.6 1.6h7.6a1.6 1.6 0 0 0 1.6-1.6v-3.2'/>"
  },
  {
    id: 'export',
    label: 'Export',
    shortcut: 'E',
    svg: "<path d='M9 3.2v8.2M5.8 8.4L9 11.6l3.2-3.2'/><path d='M3.6 13.4v1a1.2 1.2 0 0 0 1.2 1.2h8.4a1.2 1.2 0 0 0 1.2-1.2v-1'/>"
  },
  {
    id: 'settings',
    label: 'Settings',
    shortcut: ',',
    svg: "<circle cx='9' cy='9' r='2.4'/><path d='M9 2.6v1.6M9 13.8v1.6M2.6 9h1.6M13.8 9h1.6M4.5 4.5l1.1 1.1M12.4 12.4l1.1 1.1M13.5 4.5l-1.1 1.1M5.6 12.4l-1.1 1.1'/>"
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 286px;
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
      padding: 12px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .root {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    .root[data-placement='bottom'] {
      flex-direction: column-reverse;
    }

    /* Single Shared Magnetic Sliding Tooltip Track */
    .tip-track {
      position: relative;
      width: 228px;
      height: 30px;
      display: flex;
      justify-content: center;
      align-items: center;
      pointer-events: none;
    }

    .tooltip {
      position: relative;
      height: 30px;
      border-radius: 10px;
      background: var(--pg-stt-tip-bg, #171819);
      color: var(--pg-stt-tip-fg, #FAF9F6);
      border: 1px solid var(--pg-stt-tip-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-stt-tip-shadow, 0 4px 12px -2px rgba(23, 23, 23, 0.24), 0 12px 24px -8px rgba(23, 23, 23, 0.28));
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translate3d(var(--tip-x, -44px), 0, 0) scale(1);
      opacity: 1;
      transition:
        transform 240ms cubic-bezier(0.34, 1.38, 0.64, 1),
        width 200ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 160ms ease;
    }

    .root[data-visible='false'] .tooltip {
      opacity: 0;
      transform: translate3d(var(--tip-x, -44px), 5px, 0) scale(0.94);
    }

    .root[data-placement='bottom'][data-visible='false'] .tooltip {
      transform: translate3d(var(--tip-x, -44px), -5px, 0) scale(0.94);
    }

    .tip-clip {
      overflow: hidden;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .tip-inner,
    .tip-sizer {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0 10px;
      white-space: nowrap;
      font-size: 0.71875rem;
      font-weight: 580;
      letter-spacing: -0.01em;
    }

    .tip-inner.is-swapping {
      animation: stt-swap 140ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes stt-swap {
      0% { opacity: 0.28; transform: translateY(2px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    .tip-sizer {
      position: absolute;
      visibility: hidden;
      pointer-events: none;
      height: 0;
      overflow: hidden;
    }

    .tip-kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 5px;
      background: var(--pg-stt-kbd-bg, rgba(255, 255, 255, 0.14));
      border: 1px solid var(--pg-stt-kbd-border, rgba(255, 255, 255, 0.12));
      color: var(--pg-stt-kbd-fg, rgba(250, 249, 246, 0.86));
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 650;
      line-height: 1;
    }

    .root[data-show-shortcut='false'] .tip-kbd {
      display: none;
    }

    .tip-caret {
      position: absolute;
      left: 50%;
      bottom: -3.5px;
      width: 7px;
      height: 7px;
      margin-left: -3.5px;
      background: var(--pg-stt-tip-bg, #171819);
      transform: rotate(45deg);
      border-radius: 1px;
    }

    .root[data-placement='bottom'] .tip-caret {
      bottom: auto;
      top: -3.5px;
    }

    /* Sculpted 48px Ceramic 5-Button Floating Toolbar */
    .toolbar {
      position: relative;
      display: flex;
      align-items: center;
      gap: 4px;
      height: 48px;
      padding: 6px;
      border-radius: 999px;
      background: var(--pg-stt-bar-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-stt-bar-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-stt-bar-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-stt-bar-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-stt-bar-shadow, 0 2px 6px rgba(23, 23, 23, 0.05), 0 16px 32px -10px rgba(23, 23, 23, 0.16));
    }

    /* 200ms Spring Magnetic Pill Inside Toolbar */
    .bar-pill {
      position: absolute;
      top: 6px;
      left: 6px;
      width: 40px;
      height: 36px;
      border-radius: 999px;
      background: var(--pg-stt-pill-bg, #EFECE6);
      border: 1px solid var(--pg-stt-pill-border, rgba(23, 23, 23, 0.06));
      box-shadow: inset 0 1px 0 var(--pg-stt-pill-spec, rgba(255, 255, 255, 0.72));
      transform: translate3d(calc(var(--idx, 1) * 44px), 0, 0);
      transition: transform 200ms cubic-bezier(0.34, 1.38, 0.64, 1), background 160ms ease;
      pointer-events: none;
    }

    .tool-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      width: 40px;
      height: 36px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-stt-icon-idle, #6E6B64);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        color 160ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .tool-btn[data-active='true'] {
      color: #FD6D20;
    }

    .tool-btn:active {
      transform: scale(0.9);
    }

    .tool-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .tool-btn svg {
      width: 17px;
      height: 17px;
      display: block;
    }

    @media (prefers-reduced-motion: reduce) {
      .tooltip,
      .bar-pill,
      .tool-btn {
        transition-duration: 0.01ms !important;
      }

      .tip-inner.is-swapping {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='root' data-placement='top' data-show-shortcut='true' data-visible='true'>
      <div class='tip-track'>
        <div class='tooltip' role='tooltip' aria-live='polite'>
          <div class='tip-clip'>
            <span class='tip-inner'>
              <span class='tip-label'>Filter</span>
              <kbd class='tip-kbd'>F</kbd>
            </span>
          </div>
          <span class='tip-caret' aria-hidden='true'></span>
        </div>
        <span class='tip-sizer' aria-hidden='true'>
          <span class='sizer-label'>Filter</span>
          <kbd class='tip-kbd sizer-kbd'>F</kbd>
        </span>
      </div>

      <div class='toolbar' role='toolbar' aria-label='Quick actions'>
        <span class='bar-pill' aria-hidden='true'></span>
      </div>
    </div>
  </div>
`;

class PgSlidingToolbarTooltip extends HTMLElement {
  static observedAttributes = ['active', 'placement', 'show-shortcut', 'always-open'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._root = this.shadowRoot.querySelector('.root');
    this._toolbar = this.shadowRoot.querySelector('.toolbar');
    this._barPill = this.shadowRoot.querySelector('.bar-pill');
    this._tip = this.shadowRoot.querySelector('.tooltip');
    this._tipInner = this.shadowRoot.querySelector('.tip-inner');
    this._tipLabel = this.shadowRoot.querySelector('.tip-label');
    this._tipKbd = this.shadowRoot.querySelector('.tip-kbd');
    this._sizer = this.shadowRoot.querySelector('.tip-sizer');
    this._sizerLabel = this.shadowRoot.querySelector('.sizer-label');
    this._sizerKbd = this.shadowRoot.querySelector('.sizer-kbd');

    this._active = 1;
    this._placement = 'top';
    this._showShortcut = true;
    this._alwaysOpen = true;
    this._hovering = false;
    this._focused = false;
    this._swapTimer = null;
    this._raf = null;

    this._buildButtons();
    this._bindEvents();
  }

  _buildButtons() {
    this._btns = TOOLS.map((tool, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn';
      btn.dataset.index = String(idx);
      btn.dataset.active = String(idx === this._active);
      btn.setAttribute('aria-label', `${tool.label} (${tool.shortcut})`);
      btn.setAttribute('aria-pressed', String(idx === this._active));
      btn.innerHTML = `<svg viewBox='0 0 18 18' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>${tool.svg}</svg>`;

      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') {
          this._setActive(idx, true, false);
        }
      });

      btn.addEventListener('focus', () => {
        this._focused = true;
        this._setActive(idx, true, false);
      });

      btn.addEventListener('blur', () => {
        this._focused = false;
        this._renderVisibility();
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._hovering = true;
        this._setActive(idx, true, true);
      });

      this._toolbar.appendChild(btn);
      return btn;
    });
  }

  _bindEvents() {
    this._toolbar.addEventListener('pointerenter', () => {
      this._hovering = true;
      this._renderVisibility();
    });

    this._toolbar.addEventListener('pointerleave', () => {
      this._hovering = false;
      this._renderVisibility();
    });
  }

  _setActive(idx, animate, emit) {
    const clamped = Math.max(0, Math.min(TOOLS.length - 1, Math.round(Number(idx)) || 0));
    const changed = clamped !== this._active;
    this._active = clamped;
    this._render(animate && changed);

    if (emit) {
      const tool = TOOLS[this._active];
      this.dispatchEvent(new CustomEvent('pg-toolbar-select', {
        bubbles: true,
        composed: true,
        detail: { index: this._active, id: tool.id, label: tool.label, shortcut: tool.shortcut }
      }));
    }
  }

  _measureTipWidth() {
    const w = this._sizer.offsetWidth;
    if (w > 0) {
      this._tip.style.width = `${w}px`;
    } else {
      if (this._raf) cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(() => {
        this._raf = null;
        const nextW = this._sizer.offsetWidth;
        if (nextW > 0) this._tip.style.width = `${nextW}px`;
      });
    }
  }

  _renderVisibility() {
    const visible = this._alwaysOpen || this._hovering || this._focused;
    this._root.dataset.visible = String(visible);
  }

  _render(animateSwap = false) {
    const tool = TOOLS[this._active] || TOOLS[0];
    this._root.dataset.placement = this._placement;
    this._root.dataset.showShortcut = String(this._showShortcut);
    this._renderVisibility();

    this._barPill.style.setProperty('--idx', String(this._active));

    /* 5 icons (40px + 4px gap = 44px pitch), centered at index 2 */
    const tipX = (this._active - 2) * 44;
    this._tip.style.setProperty('--tip-x', `${tipX}px`);

    this._tipLabel.textContent = tool.label;
    this._tipKbd.textContent = tool.shortcut;
    this._sizerLabel.textContent = tool.label;
    this._sizerKbd.textContent = tool.shortcut;

    this._measureTipWidth();

    if (animateSwap) {
      this._tipInner.classList.remove('is-swapping');
      void this._tipInner.offsetWidth;
      this._tipInner.classList.add('is-swapping');
      if (this._swapTimer) clearTimeout(this._swapTimer);
      this._swapTimer = setTimeout(() => {
        this._tipInner.classList.remove('is-swapping');
        this._swapTimer = null;
      }, 160);
    }

    this._btns.forEach((btn, idx) => {
      const isAct = idx === this._active;
      btn.dataset.active = String(isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
  }

  _syncFromAttrs(animate = false) {
    const prev = this._active;
    const rawAct = this.getAttribute('active');
    if (rawAct !== null) {
      this._active = Math.max(0, Math.min(TOOLS.length - 1, Math.round(Number(rawAct)) || 0));
    }

    const rawPlace = this.getAttribute('placement');
    if (rawPlace === 'top' || rawPlace === 'bottom') {
      this._placement = rawPlace;
    }

    const rawKbd = this.getAttribute('show-shortcut');
    if (rawKbd !== null) {
      this._showShortcut = rawKbd !== 'false';
    }

    const rawOpen = this.getAttribute('always-open');
    if (rawOpen !== null) {
      this._alwaysOpen = rawOpen !== 'false';
    }

    this._render(animate && prev !== this._active);
  }

  connectedCallback() {
    this._syncFromAttrs(false);
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      this._measureTipWidth();
    });
  }

  disconnectedCallback() {
    if (this._swapTimer) {
      clearTimeout(this._swapTimer);
      this._swapTimer = null;
    }
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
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
    this._hovering = false;
    this._focused = false;
    const rawAct = this.getAttribute('active');
    this._active = rawAct !== null ? Math.max(0, Math.min(TOOLS.length - 1, Math.round(Number(rawAct)) || 0)) : 1;
    const rawPlace = this.getAttribute('placement');
    this._placement = rawPlace === 'bottom' ? 'bottom' : 'top';
    const rawKbd = this.getAttribute('show-shortcut');
    this._showShortcut = rawKbd !== 'false';
    const rawOpen = this.getAttribute('always-open');
    this._alwaysOpen = rawOpen !== 'false';
    this._render(false);
  }
}

if (!customElements.get('pg-sliding-toolbar-tooltip')) {
  customElements.define('pg-sliding-toolbar-tooltip', PgSlidingToolbarTooltip);
}
