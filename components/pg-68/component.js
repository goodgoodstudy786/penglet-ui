const OPTIONS = [
  { value: 'progress', label: 'In Progress', dot: '#FD6D20' },
  { value: 'review', label: 'In Review', dot: '#D97706' },
  { value: 'shipped', label: 'Shipped', dot: '#16A34A' },
  { value: 'archived', label: 'Archived', dot: '#8E8B84' }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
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

    .select-root {
      width: 248px;
      display: flex;
      flex-direction: column;
      --row-h: 34px;
    }

    .select-root[data-size='compact'] {
      --row-h: 30px;
    }

    /* 42px Ceramic Trigger Capsule */
    .trigger-btn {
      appearance: none;
      width: 100%;
      height: 42px;
      padding: 0 12px;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--pg-tds-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-tds-border, rgba(23, 23, 23, 0.1));
      color: var(--pg-c-ink, #171717);
      font-family: inherit;
      font-size: 0.8125rem;
      font-weight: 580;
      letter-spacing: -0.012em;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-tds-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-tds-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-tds-trigger-shadow, 0 1px 4px rgba(23, 23, 23, 0.05), 0 8px 18px -10px rgba(23, 23, 23, 0.12));
      transition:
        height 180ms ease,
        border-color 180ms ease,
        box-shadow 200ms ease,
        transform 150ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .select-root[data-size='compact'] .trigger-btn {
      height: 36px;
      border-radius: 11px;
      font-size: 0.75rem;
    }

    .trigger-btn:hover {
      border-color: var(--pg-tds-border-hover, rgba(23, 23, 23, 0.2));
    }

    .trigger-btn:active {
      transform: scale(0.985);
    }

    .select-root[data-open='true'] .trigger-btn {
      border-color: rgba(253, 109, 32, 0.52);
      box-shadow:
        inset 0 1px 0 var(--pg-tds-spec, rgba(255, 255, 255, 0.96)),
        0 0 0 3px var(--pg-tds-focus-ring, rgba(253, 109, 32, 0.13)),
        var(--pg-tds-trigger-shadow, 0 1px 4px rgba(23, 23, 23, 0.05), 0 8px 18px -10px rgba(23, 23, 23, 0.12));
    }

    .trigger-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .trigger-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .status-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--dot, #FD6D20);
      box-shadow: 0 0 0 2px var(--pg-tds-dot-ring, rgba(23, 23, 23, 0.05));
      transition: background 180ms ease, transform 180ms ease;
    }

    .select-root[data-show-dots='false'] .status-dot {
      display: none;
    }

    .trigger-chevron {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      color: var(--pg-tds-muted, #84817A);
      transform: rotate(0deg);
      transition: transform 200ms cubic-bezier(0.34, 1.48, 0.64, 1), color 160ms ease;
    }

    .select-root[data-open='true'] .trigger-chevron {
      transform: rotate(180deg);
      color: #FD6D20;
    }

    /* Zero-Dead-Space Grid Collapse + Floating Menu Panel (origin: top, 240ms spring) */
    .menu-collapse {
      display: grid;
      grid-template-rows: 0fr;
      margin-top: 0;
      transition:
        grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1),
        margin-top 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .select-root[data-open='true'] .menu-collapse {
      grid-template-rows: 1fr;
      margin-top: 6px;
    }

    .menu-clip {
      overflow: hidden;
    }

    .select-root[data-open='true'] .menu-clip {
      overflow: visible;
    }

    .menu {
      position: relative;
      padding: 5px;
      border-radius: 15px;
      background: var(--pg-tds-menu-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-tds-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-tds-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-tds-menu-shadow, 0 4px 10px rgba(23, 23, 23, 0.06), 0 18px 36px -12px rgba(23, 23, 23, 0.16));
      transform-origin: top center;
      opacity: 0;
      transform: translateY(-6px) scale(0.96);
      pointer-events: none;
      visibility: hidden;
      transition:
        opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.34, 1.38, 0.64, 1),
        visibility 240ms ease;
    }

    .select-root[data-open='true'] .menu {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
      visibility: visible;
    }

    .menu-list {
      position: relative;
      display: flex;
      flex-direction: column;
    }

    /* Independent Magnetic Sliding Hover Highlight Pill */
    .hover-pill {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: var(--row-h);
      border-radius: 10px;
      background: var(--pg-tds-pill-bg, #F1EFEA);
      border: 1px solid var(--pg-tds-pill-border, rgba(23, 23, 23, 0.055));
      transform: translate3d(0, calc(var(--hi, 0) * var(--row-h)), 0);
      opacity: 0;
      pointer-events: none;
      transition:
        transform 180ms cubic-bezier(0.34, 1.38, 0.64, 1),
        opacity 150ms ease,
        height 180ms ease;
    }

    .menu-list[data-has-hover='true'] .hover-pill {
      opacity: 1;
    }

    .option-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      width: 100%;
      height: var(--row-h);
      padding: 0 10px;
      border: 0;
      border-radius: 10px;
      background: transparent;
      color: var(--pg-tds-opt-fg, #3D3B37);
      font-family: inherit;
      font-size: 0.78125rem;
      font-weight: 520;
      letter-spacing: -0.01em;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      transition: color 140ms ease;
    }

    .select-root[data-size='compact'] .option-btn {
      font-size: 0.75rem;
    }

    .option-btn[data-highlighted='true'],
    .option-btn[aria-selected='true'] {
      color: var(--pg-c-ink, #171717);
    }

    .option-btn[aria-selected='true'] {
      font-weight: 620;
    }

    .option-btn:focus-visible {
      outline: none;
    }

    .option-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .opt-check {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
      color: #FD6D20;
      opacity: 0;
      transform: scale(0.6);
      transition:
        opacity 150ms ease,
        transform 190ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .option-btn[aria-selected='true'] .opt-check {
      opacity: 1;
      transform: scale(1);
    }

    @media (prefers-reduced-motion: reduce) {
      .trigger-btn,
      .trigger-chevron,
      .menu-collapse,
      .menu,
      .hover-pill,
      .option-btn,
      .opt-check {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='select-root' data-open='true' data-show-dots='true' data-size='regular'>
      <button
        class='trigger-btn'
        type='button'
        aria-haspopup='listbox'
        aria-expanded='true'
        aria-controls='tds-listbox'
      >
        <span class='trigger-left'>
          <span class='status-dot trigger-dot' aria-hidden='true'></span>
          <span class='trigger-label'>In Progress</span>
        </span>
        <svg class='trigger-chevron' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <polyline points='4 6 8 10 12 6'/>
        </svg>
      </button>

      <div class='menu-collapse'>
        <div class='menu-clip'>
          <div class='menu'>
            <div class='menu-list' id='tds-listbox' role='listbox' aria-label='Status options' data-has-hover='true'>
              <div class='hover-pill' aria-hidden='true'></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
`;

class PgTactileDropdownSelect extends HTMLElement {
  static observedAttributes = ['selected', 'open', 'show-dots', 'size'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._root = this.shadowRoot.querySelector('.select-root');
    this._trigger = this.shadowRoot.querySelector('.trigger-btn');
    this._triggerDot = this.shadowRoot.querySelector('.trigger-dot');
    this._triggerLabel = this.shadowRoot.querySelector('.trigger-label');
    this._menuList = this.shadowRoot.querySelector('.menu-list');
    this._hoverPill = this.shadowRoot.querySelector('.hover-pill');

    this._selected = 'progress';
    this._open = true;
    this._showDots = true;
    this._size = 'regular';
    this._highlightIdx = 0;

    this._onDocPointerDown = (e) => {
      if (!this._open) return;
      const path = e.composedPath ? e.composedPath() : [e.target];
      if (!path.includes(this)) {
        this._setOpen(false, true);
      }
    };

    this._buildOptions();
    this._bindEvents();
  }

  _selectedIndex() {
    const idx = OPTIONS.findIndex((o) => o.value === this._selected);
    return idx >= 0 ? idx : 0;
  }

  _buildOptions() {
    this._optBtns = OPTIONS.map((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.setAttribute('role', 'option');
      btn.dataset.value = opt.value;
      btn.dataset.index = String(idx);
      btn.innerHTML =
        `<span class='option-left'><span class='status-dot' style='--dot: ${opt.dot}' aria-hidden='true'></span><span>${opt.label}</span></span>` +
        "<svg class='opt-check' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><polyline points='2.8 7.4 5.8 10.3 11.4 4.1'/></svg>";

      btn.addEventListener('pointerenter', () => {
        this._highlightIdx = idx;
        this._renderHighlight(true);
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._commitSelection(opt.value);
      });

      this._menuList.appendChild(btn);
      return btn;
    });
  }

  _setOpen(next, emit = false) {
    if (this._open === next) return;
    this._open = next;
    if (next) {
      this._highlightIdx = this._selectedIndex();
    }
    this._render();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-select-toggle', {
        bubbles: true,
        composed: true,
        detail: { open: this._open }
      }));
    }
  }

  _commitSelection(val) {
    const found = OPTIONS.find((o) => o.value === val);
    if (!found) return;
    const changed = this._selected !== found.value;
    this._selected = found.value;
    this._highlightIdx = OPTIONS.indexOf(found);
    this._open = false;
    this._render();
    if (changed) {
      this.dispatchEvent(new CustomEvent('pg-select-change', {
        bubbles: true,
        composed: true,
        detail: { value: found.value, label: found.label }
      }));
    }
  }

  _bindEvents() {
    this._trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setOpen(!this._open, true);
    });

    this._menuList.addEventListener('pointerleave', () => {
      this._highlightIdx = this._selectedIndex();
      this._renderHighlight(true);
    });

    const handleKey = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!this._open) {
          this._setOpen(true, true);
        } else {
          this._highlightIdx = (this._highlightIdx + 1) % OPTIONS.length;
          this._renderHighlight(true);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!this._open) {
          this._setOpen(true, true);
        } else {
          this._highlightIdx = (this._highlightIdx + OPTIONS.length - 1) % OPTIONS.length;
          this._renderHighlight(true);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (this._open) {
          e.preventDefault();
          const opt = OPTIONS[this._highlightIdx];
          if (opt) this._commitSelection(opt.value);
          this._trigger.focus({ preventScroll: true });
        }
      } else if (e.key === 'Escape' && this._open) {
        e.preventDefault();
        this._setOpen(false, true);
        this._trigger.focus({ preventScroll: true });
      }
    };

    this._trigger.addEventListener('keydown', handleKey);
    this._menuList.addEventListener('keydown', handleKey);
  }

  _renderHighlight(visible) {
    this._menuList.dataset.hasHover = String(visible);
    this._hoverPill.style.setProperty('--hi', String(this._highlightIdx));
    this._optBtns.forEach((btn, idx) => {
      btn.dataset.highlighted = String(visible && idx === this._highlightIdx);
    });
  }

  _render() {
    const active = OPTIONS[this._selectedIndex()] || OPTIONS[0];
    this._root.dataset.open = String(this._open);
    this._root.dataset.showDots = String(this._showDots);
    this._root.dataset.size = this._size;

    this._trigger.setAttribute('aria-expanded', String(this._open));
    this._triggerLabel.textContent = active.label;
    this._triggerDot.style.setProperty('--dot', active.dot);

    this._optBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.value === active.value));
    });

    this._renderHighlight(true);
  }

  _syncFromAttrs() {
    const rawSel = this.getAttribute('selected');
    if (rawSel && OPTIONS.some((o) => o.value === rawSel)) {
      this._selected = rawSel;
      this._highlightIdx = this._selectedIndex();
    }

    const rawOpen = this.getAttribute('open');
    if (rawOpen !== null) {
      this._open = rawOpen !== 'false';
    }

    const rawDots = this.getAttribute('show-dots');
    if (rawDots !== null) {
      this._showDots = rawDots !== 'false';
    }

    const rawSize = this.getAttribute('size');
    if (rawSize === 'compact' || rawSize === 'regular') {
      this._size = rawSize;
    }

    this._render();
  }

  connectedCallback() {
    document.addEventListener('pointerdown', this._onDocPointerDown);
    this._syncFromAttrs();
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointerDown);
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    const rawSel = this.getAttribute('selected');
    this._selected = rawSel && OPTIONS.some((o) => o.value === rawSel) ? rawSel : 'progress';
    const rawOpen = this.getAttribute('open');
    this._open = rawOpen !== 'false';
    const rawDots = this.getAttribute('show-dots');
    this._showDots = rawDots !== 'false';
    const rawSize = this.getAttribute('size');
    this._size = rawSize === 'compact' ? 'compact' : 'regular';
    this._highlightIdx = this._selectedIndex();
    this._render();
  }
}

if (!customElements.get('pg-tactile-dropdown-select')) {
  customElements.define('pg-tactile-dropdown-select', PgTactileDropdownSelect);
}
