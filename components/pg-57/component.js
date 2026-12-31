const FINISHES = [
  { id: 'terracotta', label: 'Terracotta', hex: '#FD6D20', soldOut: 'XL' },
  { id: 'obsidian', label: 'Obsidian', hex: '#1E1D1B', soldOut: 'XS' },
  { id: 'ceramic', label: 'Ceramic', hex: '#ECE9E2', soldOut: 'XL' },
  { id: 'titanium', label: 'Titanium', hex: '#8C8A85', soldOut: 'XL' }
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 312px;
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
      width: 100%;
      padding: 12px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .bar-wrap {
      width: 100%;
      max-width: 292px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: max-width 240ms ease, gap 240ms ease;
    }

    .stage[data-density="compact"] .bar-wrap {
      max-width: 266px;
      gap: 10px;
    }

    /* Upper Tier: Finish Label + Stock Pulse + 4 Tactile 26px Material Spheres */
    .finish-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 0 2px;
    }

    .status-col {
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
      min-width: 0;
    }

    .finish-roller {
      position: relative;
      width: 100%;
      flex: 1;
      min-width: 0;
      height: 18px;
      overflow: hidden;
      white-space: nowrap;
    }

    .finish-name {
      position: absolute;
      left: 0;
      top: 0;
      font-size: 0.84375rem;
      font-weight: 650;
      letter-spacing: -0.015em;
      line-height: 18px;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
    }

    .finish-name.roll-in {
      animation: name-in 170ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .finish-name.roll-out {
      animation: name-out 150ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .stock-line {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.6875rem;
      font-weight: 500;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
      transition: color 180ms ease;
    }

    .stock-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
      flex-shrink: 0;
      animation: stock-pulse 2.4s ease-in-out infinite;
      transition: background 180ms ease, box-shadow 180ms ease;
    }

    .stage[data-restock-alert="true"] .stock-line {
      color: #D9552E;
    }

    .stage[data-restock-alert="true"] .stock-dot {
      background: #FD6D20;
      box-shadow: 0 0 0 2px rgba(253, 109, 32, 0.24);
      animation: none;
    }

    .swatches {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      flex-shrink: 0;
    }

    .stage[data-density="compact"] .swatches {
      gap: 7px;
    }

    .swatch-btn {
      appearance: none;
      position: relative;
      width: 26px;
      height: 26px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      cursor: pointer;
      display: grid;
      place-items: center;
      transition: transform 160ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .stage[data-density="compact"] .swatch-btn {
      width: 24px;
      height: 24px;
    }

    .swatch-btn:hover {
      transform: scale(1.08);
    }

    .swatch-btn:active {
      transform: scale(0.92);
    }

    .swatch-btn:focus-visible,
    .size-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 3px;
    }

    /* 2px Elastic Spring Focus Ring */
    .swatch-ring {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 2px solid var(--pg-pvs-ring, #171819);
      opacity: 0;
      transform: scale(0.76);
      pointer-events: none;
      transition:
        transform 220ms cubic-bezier(0.34, 1.48, 0.64, 1),
        opacity 180ms ease;
    }

    .swatch-btn[aria-pressed="true"] .swatch-ring {
      opacity: 1;
      transform: scale(1);
    }

    /* 3D Spherical Material Orb */
    .swatch-orb {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
      border: 1px solid var(--pg-pvs-orb-border, rgba(23, 23, 23, 0.14));
      box-shadow:
        inset 0 -2px 4px rgba(0, 0, 0, 0.24),
        inset 0 1px 1.5px rgba(255, 255, 255, 0.55),
        0 2px 5px rgba(23, 23, 23, 0.14);
    }

    .swatch-orb::after {
      content: "";
      position: absolute;
      top: 12%;
      left: 16%;
      width: 44%;
      height: 28%;
      border-radius: 50%;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0) 100%);
      transform: rotate(-22deg);
    }

    .swatch-btn[data-finish="terracotta"] .swatch-orb {
      background: radial-gradient(circle at 34% 28%, #FF9664 0%, #FD6D20 56%, #CC4812 100%);
    }

    .swatch-btn[data-finish="obsidian"] .swatch-orb {
      background: radial-gradient(circle at 34% 28%, #474540 0%, #1E1D1B 58%, #10100F 100%);
    }

    .swatch-btn[data-finish="ceramic"] .swatch-orb {
      background: radial-gradient(circle at 34% 28%, #FFFFFF 0%, #ECE9E2 62%, #D4CFC5 100%);
    }

    .swatch-btn[data-finish="titanium"] .swatch-orb {
      background: radial-gradient(circle at 34% 28%, #B8B5AF 0%, #8C8A85 58%, #63615D 100%);
    }

    /* Lower Tier: Magnetic Sliding Size Selector Rail */
    .size-deck {
      position: relative;
      width: 100%;
      height: 44px;
      padding: 4px;
      border-radius: 14px;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: center;
      background: var(--pg-pvs-deck-bg, linear-gradient(180deg, #ECEAE4 0%, #F3F1EC 100%));
      border: 1px solid var(--pg-pvs-deck-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        inset 0 1px 3px var(--pg-pvs-deck-in, rgba(23, 23, 23, 0.06)),
        0 1px 0 var(--pg-pvs-deck-spec, rgba(255, 255, 255, 0.9));
      transition: height 220ms ease;
    }

    .stage[data-density="compact"] .size-deck {
      height: 38px;
      border-radius: 12px;
    }

    /* Sliding High-Contrast Magnetic Pill */
    .size-thumb {
      position: absolute;
      top: 4px;
      left: 4px;
      width: calc((100% - 8px) / 5);
      height: calc(100% - 8px);
      border-radius: 10px;
      background: var(--pg-pvs-thumb-bg, #171819);
      box-shadow:
        inset 0 1px 0 var(--pg-pvs-thumb-spec, rgba(255, 255, 255, 0.2)),
        0 2px 8px -2px rgba(23, 23, 23, 0.28);
      transform: translateX(calc(var(--size-idx, 2) * 100%));
      transition: transform 300ms cubic-bezier(0.34, 1.34, 0.64, 1);
      pointer-events: none;
      will-change: transform;
    }

    .stage[data-density="compact"] .size-thumb {
      border-radius: 8px;
    }

    .size-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      height: 100%;
      padding: 0;
      border: 0;
      border-radius: 10px;
      background: transparent;
      color: var(--pg-pvs-size-ink, #52514D);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: color 200ms ease, opacity 200ms ease, transform 130ms ease;
    }

    .size-btn:hover:not([data-sold-out="true"]) {
      color: var(--pg-c-ink, #171717);
    }

    .size-btn:active:not([data-sold-out="true"]) {
      transform: scale(0.93);
    }

    .size-btn[aria-pressed="true"] {
      color: var(--pg-pvs-thumb-fg, #FAFAF8);
    }

    /* Sold-Out Styling with Refined Diagonal Slash */
    .size-btn[data-sold-out="true"] {
      opacity: 0.42;
      color: var(--pg-c-muted, #737373);
      cursor: not-allowed;
    }

    .size-btn[data-sold-out="true"]::after {
      content: "";
      position: absolute;
      width: 24px;
      height: 1.25px;
      background: currentColor;
      transform: rotate(-28deg);
      opacity: 0.75;
      pointer-events: none;
    }

    .size-btn.is-shaking {
      animation: sold-shake 260ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }

    @keyframes name-in {
      0% { transform: translateY(10px); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }

    @keyframes name-out {
      0% { transform: translateY(0); opacity: 1; }
      100% { transform: translateY(-10px); opacity: 0; }
    }

    @keyframes stock-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.55; transform: scale(0.86); }
    }

    @keyframes sold-shake {
      0%, 100% { transform: translateX(0); }
      22% { transform: translateX(-3.5px); }
      54% { transform: translateX(3.5px); }
      80% { transform: translateX(-1.5px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .stock-dot,
      .finish-name,
      .size-btn.is-shaking {
        animation: none !important;
      }
      .swatch-ring,
      .size-thumb {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" data-density="standard" data-restock-alert="false">
    <div class="bar-wrap">
      <div class="finish-row">
        <div class="status-col">
          <div class="finish-roller" aria-live="polite">
            <span class="finish-name">Terracotta</span>
          </div>
          <div class="stock-line">
            <span class="stock-dot" aria-hidden="true"></span>
            <span class="stock-text">In stock</span>
          </div>
        </div>

        <div class="swatches" role="group" aria-label="Material finish">
          ${FINISHES.map((f) => `
            <button type="button" class="swatch-btn" data-finish="${f.id}" aria-label="${f.label}" aria-pressed="${f.id === 'terracotta' ? 'true' : 'false'}">
              <span class="swatch-ring" aria-hidden="true"></span>
              <span class="swatch-orb" aria-hidden="true"></span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="size-deck" role="group" aria-label="Size selector">
        <span class="size-thumb" aria-hidden="true"></span>
        ${SIZES.map((sz) => `
          <button type="button" class="size-btn" data-size="${sz}" aria-pressed="${sz === 'M' ? 'true' : 'false'}" data-sold-out="false">${sz}</button>
        `).join('')}
      </div>
    </div>
  </div>
`;

export class PgProductVariantSwatchBar extends HTMLElement {
  static observedAttributes = ['finish', 'size', 'sold-out-demo', 'density'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._roller = this.shadowRoot.querySelector('.finish-roller');
    this._stockText = this.shadowRoot.querySelector('.stock-text');
    this._swatches = [...this.shadowRoot.querySelectorAll('.swatch-btn')];
    this._sizeThumb = this.shadowRoot.querySelector('.size-thumb');
    this._sizeBtns = [...this.shadowRoot.querySelectorAll('.size-btn')];

    this._finish = 'terracotta';
    this._size = 'M';
    this._soldOutDemo = true;
    this._density = 'standard';
    this._restockTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes(true);
    this._bindEvents();
  }

  disconnectedCallback() {
    if (this._restockTimer) clearTimeout(this._restockTimer);
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes(false);
  }

  reset() {
    if (this._restockTimer) clearTimeout(this._restockTimer);
    this._stage.dataset.restockAlert = 'false';
    this._stockText.textContent = 'In stock';
    this.setAttribute('finish', 'terracotta');
    this.setAttribute('size', 'M');
    this.setAttribute('sold-out-demo', '');
    this.setAttribute('density', 'standard');
    this._syncFromAttributes(true);
  }

  _parseBool(name, fallback = true) {
    if (!this.hasAttribute(name)) return fallback;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _currentSoldOut() {
    if (!this._soldOutDemo) return null;
    const cfg = FINISHES.find((f) => f.id === this._finish) || FINISHES[0];
    return cfg.soldOut;
  }

  _rollFinishLabel(nextLabel, animate) {
    const existing = this._roller.querySelector('.finish-name:last-of-type');
    if (!animate || !existing || existing.textContent === nextLabel) {
      this._roller.innerHTML = `<span class="finish-name">${nextLabel}</span>`;
      return;
    }
    const nextEl = document.createElement('span');
    nextEl.className = 'finish-name roll-in';
    nextEl.textContent = nextLabel;
    existing.classList.remove('roll-in');
    existing.classList.add('roll-out');
    this._roller.append(nextEl);
    setTimeout(() => {
      if (existing.parentNode === this._roller) existing.remove();
    }, 170);
  }

  _syncFromAttributes(immediate = false) {
    const prevFinish = this._finish;
    const rawFinish = String(this.getAttribute('finish') || 'terracotta').toLowerCase();
    this._finish = FINISHES.some((f) => f.id === rawFinish) ? rawFinish : 'terracotta';

    this._soldOutDemo = this._parseBool('sold-out-demo', true);

    const rawSize = String(this.getAttribute('size') || 'M').toUpperCase();
    let targetSize = SIZES.includes(rawSize) ? rawSize : 'M';
    const soldOut = this._currentSoldOut();
    if (soldOut && targetSize === soldOut) {
      targetSize = 'M';
    }
    this._size = targetSize;

    const rawDensity = String(this.getAttribute('density') || 'standard').toLowerCase();
    this._density = rawDensity === 'compact' ? 'compact' : 'standard';

    this._render(!immediate && prevFinish !== this._finish);
  }

  _render(animateFinish = false) {
    const cfg = FINISHES.find((f) => f.id === this._finish) || FINISHES[0];
    const soldOut = this._currentSoldOut();
    const sizeIdx = Math.max(0, SIZES.indexOf(this._size));

    this._stage.dataset.density = this._density;
    this._rollFinishLabel(cfg.label, animateFinish);
    this._sizeThumb.style.setProperty('--size-idx', String(sizeIdx));

    for (const btn of this._swatches) {
      btn.setAttribute('aria-pressed', String(btn.dataset.finish === this._finish));
    }

    for (const btn of this._sizeBtns) {
      const sz = btn.dataset.size;
      const isSold = soldOut === sz;
      btn.dataset.soldOut = String(isSold);
      btn.setAttribute('aria-pressed', String(!isSold && sz === this._size));
    }
  }

  _triggerSoldOutFeedback(btn, size) {
    btn.classList.remove('is-shaking');
    void btn.offsetWidth;
    btn.classList.add('is-shaking');
    setTimeout(() => btn.classList.remove('is-shaking'), 280);

    this._stage.dataset.restockAlert = 'true';
    this._stockText.textContent = 'Restocking soon';
    if (this._restockTimer) clearTimeout(this._restockTimer);
    this._restockTimer = setTimeout(() => {
      this._stage.dataset.restockAlert = 'false';
      this._stockText.textContent = 'In stock';
      this._restockTimer = 0;
    }, 1600);

    this.dispatchEvent(new CustomEvent('pg-variant-soldout', {
      bubbles: true,
      composed: true,
      detail: { finish: this._finish, size }
    }));
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    for (const btn of this._swatches) {
      btn.addEventListener('click', () => {
        const next = btn.dataset.finish;
        if (!next || next === this._finish) return;
        this._finish = next;
        this.setAttribute('finish', next);

        const soldOut = this._currentSoldOut();
        if (soldOut && this._size === soldOut) {
          this._size = 'M';
          this.setAttribute('size', 'M');
        }

        this._stage.dataset.restockAlert = 'false';
        this._stockText.textContent = 'In stock';
        this._render(true);

        this.dispatchEvent(new CustomEvent('pg-variant-change', {
          bubbles: true,
          composed: true,
          detail: { finish: this._finish, size: this._size }
        }));
      });
    }

    for (const btn of this._sizeBtns) {
      btn.addEventListener('click', () => {
        const sz = btn.dataset.size;
        if (btn.dataset.soldOut === 'true') {
          this._triggerSoldOutFeedback(btn, sz);
          return;
        }
        if (sz === this._size) return;
        this._size = sz;
        this.setAttribute('size', sz);
        this._render(false);
        this.dispatchEvent(new CustomEvent('pg-variant-change', {
          bubbles: true,
          composed: true,
          detail: { finish: this._finish, size: this._size }
        }));
      });
    }
  }
}

if (!customElements.get('pg-product-variant-swatch-bar')) {
  customElements.define('pg-product-variant-swatch-bar', PgProductVariantSwatchBar);
}
