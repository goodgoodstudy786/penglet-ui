const ITEMS = [
  {
    q: 'Zero dependencies?',
    a: 'Pure Shadow DOM web components. Drop one ES module into any stack without build overhead.'
  },
  {
    q: 'Dark mode included?',
    a: 'Warm charcoal tokens pierce Shadow DOM automatically across light and dark themes.'
  },
  {
    q: 'Commercial license?',
    a: 'Ready for personal and client work with clean, standalone copy-paste source.'
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 308px;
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

    /* Unified Ceramic Card Variant (default) */
    .accordion {
      width: 284px;
      display: flex;
      flex-direction: column;
      border-radius: 18px;
      background: var(--pg-spa-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-spa-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-spa-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-spa-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-spa-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 32px -12px rgba(23, 23, 23, 0.14));
      overflow: hidden;
      transition: background 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
    }

    /* Separated Floating Cards Variant */
    .accordion[data-variant='separated'] {
      gap: 7px;
      border-radius: 0;
      background: transparent;
      border-color: transparent;
      box-shadow: none;
      overflow: visible;
    }

    .item {
      position: relative;
      transition:
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
        margin 240ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 220ms ease,
        border-color 200ms ease,
        background 200ms ease;
    }

    .accordion[data-variant='card'] .item + .item {
      border-top: 1px solid var(--pg-spa-divider, rgba(23, 23, 23, 0.075));
    }

    .accordion[data-variant='separated'] .item {
      border-radius: 14px;
      background: var(--pg-spa-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-spa-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-spa-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-spa-item-shadow, 0 1px 4px rgba(23, 23, 23, 0.045), 0 8px 18px -10px rgba(23, 23, 23, 0.11));
      overflow: hidden;
    }

    .accordion[data-variant='separated'] .item[data-open='true'] {
      margin-block: 3px;
      transform: translateY(-1.5px);
      border-color: var(--pg-spa-sep-open-border, rgba(253, 109, 32, 0.32));
      box-shadow:
        inset 0 1px 0 var(--pg-spa-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-spa-sep-open-shadow, 0 4px 12px -4px rgba(23, 23, 23, 0.1), 0 16px 30px -12px rgba(23, 23, 23, 0.18));
    }

    .acc-trigger {
      appearance: none;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      border: 0;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      font-family: inherit;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      text-align: left;
      cursor: pointer;
      transition: background 150ms ease, color 160ms ease;
    }

    .acc-trigger:hover {
      background: var(--pg-spa-hover, rgba(23, 23, 23, 0.025));
    }

    .acc-trigger:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: -2px;
      border-radius: 10px;
    }

    .acc-title {
      flex: 1 1 auto;
      min-width: 0;
      line-height: 1.25;
    }

    /* Animated Right Icon (+ -> x OR Chevron 180deg) */
    .icon-box {
      position: relative;
      flex: 0 0 20px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: var(--pg-spa-icon, #7C7972);
      background: var(--pg-spa-icon-bg, rgba(23, 23, 23, 0.04));
      transition: background 200ms ease, color 200ms ease;
    }

    .item[data-open='true'] .icon-box {
      color: #FD6D20;
      background: var(--pg-spa-icon-open-bg, rgba(253, 109, 32, 0.11));
    }

    .icon-svg {
      width: 12px;
      height: 12px;
      display: block;
      transition: transform 240ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .icon-chevron { display: none; }
    .accordion[data-icon='chevron'] .icon-plus { display: none; }
    .accordion[data-icon='chevron'] .icon-chevron { display: block; }

    .item[data-open='true'] .icon-plus {
      transform: rotate(45deg);
    }

    .item[data-open='true'] .icon-chevron {
      transform: rotate(180deg);
    }

    /* Zero-Jitter CSS Grid Accordion Body (0fr -> 1fr) */
    .panel-grid {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .item[data-open='true'] .panel-grid {
      grid-template-rows: 1fr;
    }

    .panel-inner {
      overflow: hidden;
    }

    .panel-body {
      margin: 0;
      padding: 0 14px 13px;
      font-size: 0.75rem;
      line-height: 1.5;
      color: var(--pg-spa-body, #68655E);
      opacity: 0;
      transform: translateY(-4px);
      transition:
        opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .item[data-open='true'] .panel-body {
      opacity: 1;
      transform: translateY(0);
    }

    @media (prefers-reduced-motion: reduce) {
      .accordion,
      .item,
      .acc-trigger,
      .icon-box,
      .icon-svg,
      .panel-grid,
      .panel-body {
        transition-duration: 0.01ms !important;
      }

      .accordion[data-variant='separated'] .item[data-open='true'] {
        transform: none;
      }
    }
  </style>

  <div class='stage'>
    <div class='accordion' data-variant='card' data-icon='plus'></div>
  </div>
`;

class PgSpringAccordion extends HTMLElement {
  static observedAttributes = ['open-index', 'multiple', 'variant', 'icon'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._root = this.shadowRoot.querySelector('.accordion');
    this._multiple = false;
    this._variant = 'card';
    this._icon = 'plus';
    this._openSet = new Set([0]);

    this._buildItems();
  }

  _buildItems() {
    this._root.innerHTML = '';
    this._itemEls = ITEMS.map((item, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'item';
      wrap.dataset.index = String(idx);
      wrap.dataset.open = String(this._openSet.has(idx));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'acc-trigger';
      btn.id = `acc-btn-${idx}`;
      btn.setAttribute('aria-expanded', String(this._openSet.has(idx)));
      btn.setAttribute('aria-controls', `acc-panel-${idx}`);
      btn.innerHTML =
        `<span class='acc-title'>${item.q}</span>` +
        "<span class='icon-box' aria-hidden='true'>" +
        "<svg class='icon-svg icon-plus' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='1.9' stroke-linecap='round'><path d='M7 2.6v8.8M2.6 7h8.8'/></svg>" +
        "<svg class='icon-svg icon-chevron' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'><polyline points='3.2 5.2 7 9 10.8 5.2'/></svg>" +
        '</span>';

      btn.addEventListener('click', () => {
        this._toggle(idx);
      });

      const grid = document.createElement('div');
      grid.className = 'panel-grid';
      grid.id = `acc-panel-${idx}`;
      grid.setAttribute('role', 'region');
      grid.setAttribute('aria-labelledby', `acc-btn-${idx}`);

      const inner = document.createElement('div');
      inner.className = 'panel-inner';

      const body = document.createElement('p');
      body.className = 'panel-body';
      body.textContent = item.a;

      inner.appendChild(body);
      grid.appendChild(inner);
      wrap.append(btn, grid);
      this._root.appendChild(wrap);

      return { wrap, btn };
    });
  }

  _toggle(idx) {
    const isOpen = this._openSet.has(idx);
    if (this._multiple) {
      if (isOpen) this._openSet.delete(idx);
      else this._openSet.add(idx);
    } else {
      this._openSet.clear();
      if (!isOpen) this._openSet.add(idx);
    }

    this._render();
    this.dispatchEvent(new CustomEvent('pg-accordion-toggle', {
      bubbles: true,
      composed: true,
      detail: {
        index: idx,
        open: this._openSet.has(idx),
        openIndices: [...this._openSet].sort((a, b) => a - b)
      }
    }));
  }

  _render() {
    this._root.dataset.variant = this._variant;
    this._root.dataset.icon = this._icon;

    this._itemEls.forEach(({ wrap, btn }, idx) => {
      const open = this._openSet.has(idx);
      wrap.dataset.open = String(open);
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  _applyOpenIndexAttr() {
    const raw = this.getAttribute('open-index');
    if (raw === null) return;
    this._openSet.clear();
    if (raw !== 'none') {
      const parsed = Number(raw);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < ITEMS.length) {
        this._openSet.add(parsed);
      }
    }
  }

  _syncFromAttrs(changedAttr = null) {
    const rawMult = this.getAttribute('multiple');
    if (rawMult !== null) {
      this._multiple = rawMult === '' || rawMult === 'true';
      if (!this._multiple && this._openSet.size > 1) {
        const first = [...this._openSet][0];
        this._openSet = new Set([first]);
      }
    }

    if (changedAttr === null || changedAttr === 'open-index') {
      this._applyOpenIndexAttr();
    }

    const rawVar = this.getAttribute('variant');
    if (rawVar === 'card' || rawVar === 'separated') {
      this._variant = rawVar;
    }

    const rawIcon = this.getAttribute('icon');
    if (rawIcon === 'plus' || rawIcon === 'chevron') {
      this._icon = rawIcon;
    }

    this._render();
  }

  connectedCallback() {
    this._syncFromAttrs(null);
  }

  disconnectedCallback() {}

  attributeChangedCallback(name) {
    if (this.isConnected) this._syncFromAttrs(name);
  }

  reset() {
    const rawMult = this.getAttribute('multiple');
    this._multiple = rawMult === '' || rawMult === 'true';
    const rawVar = this.getAttribute('variant');
    this._variant = rawVar === 'separated' ? 'separated' : 'card';
    const rawIcon = this.getAttribute('icon');
    this._icon = rawIcon === 'chevron' ? 'chevron' : 'plus';

    this._openSet.clear();
    const rawOpen = this.getAttribute('open-index');
    if (rawOpen === 'none') {
      // keep empty
    } else if (rawOpen !== null && !Number.isNaN(Number(rawOpen))) {
      const idx = Math.max(0, Math.min(ITEMS.length - 1, Math.round(Number(rawOpen))));
      this._openSet.add(idx);
    } else {
      this._openSet.add(0);
    }

    this._render();
  }
}

if (!customElements.get('pg-spring-accordion')) {
  customElements.define('pg-spring-accordion', PgSpringAccordion);
}
