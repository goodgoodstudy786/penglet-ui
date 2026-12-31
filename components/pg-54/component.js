const PRICE_MAP = {
  '$48': { symbol: '$', unit: 48 },
  '¥129': { symbol: '¥', unit: 129 },
  '€36': { symbol: '€', unit: 36 }
};

const TONES = {
  Ink: 'ink',
  Amber: 'amber'
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 320px;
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
      padding: 16px 4px 8px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Tone Variables */
    .stage[data-tone="ink"] {
      --cta-bg: var(--pg-mcs-ink-bg, linear-gradient(180deg, #252627 0%, #151617 100%));
      --cta-fg: var(--pg-mcs-ink-fg, #FAFAF8);
      --cta-spec: var(--pg-mcs-ink-spec, rgba(255, 255, 255, 0.22));
      --cta-shadow: var(--pg-mcs-ink-shadow, 0 2px 6px rgba(23, 23, 23, 0.14), 0 12px 24px -8px rgba(23, 23, 23, 0.28));
      --accent-focus: #FF6B4A;
    }

    .stage[data-tone="amber"] {
      --cta-bg: linear-gradient(180deg, #FF7954 0%, #F05A34 100%);
      --cta-fg: #FFFDFB;
      --cta-spec: rgba(255, 255, 255, 0.36);
      --cta-shadow: 0 2px 6px rgba(240, 90, 52, 0.24), 0 12px 24px -8px rgba(240, 90, 52, 0.38);
      --accent-focus: #FF6B4A;
    }

    .row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0;
      transition: gap 280ms cubic-bezier(0.34, 1.32, 0.64, 1);
    }

    .stage[data-active="true"] .row {
      gap: 10px;
    }

    /* Morphing Primary Shell */
    .capsule {
      position: relative;
      height: 48px;
      width: 196px;
      border-radius: 999px;
      overflow: hidden;
      background: var(--cta-bg);
      color: var(--cta-fg);
      border: 1px solid var(--pg-mcs-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        inset 0 1px 0 var(--cta-spec),
        var(--cta-shadow);
      transition:
        width 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
        background 260ms ease,
        color 240ms ease,
        box-shadow 260ms ease,
        border-color 240ms ease;
    }

    .stage[data-active="true"] .capsule {
      width: 146px;
      background: var(--pg-mcs-deck-bg, linear-gradient(180deg, #FFFFFF 0%, #F6F5F1 100%));
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-mcs-deck-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-mcs-deck-spec, rgba(255, 255, 255, 0.98)),
        inset 0 -1px 0 var(--pg-mcs-deck-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-mcs-deck-shadow, 0 2px 6px rgba(23, 23, 23, 0.05), 0 14px 28px -8px rgba(23, 23, 23, 0.13));
    }

    .capsule.is-shaking {
      animation: cap-shake 280ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }

    /* State A: Add to Bag Button */
    .add-btn {
      appearance: none;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      cursor: pointer;
      white-space: nowrap;
      opacity: 1;
      transform: scale(1);
      transition:
        opacity 180ms ease,
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .add-btn:active {
      transform: scale(0.96);
    }

    .stage[data-active="true"] .add-btn {
      opacity: 0;
      transform: scale(0.88);
      pointer-events: none;
    }

    .add-price {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.75rem;
      font-weight: 500;
      opacity: 0.78;
      font-variant-numeric: tabular-nums;
    }

    /* State B: Precision Mechanical Stepper [ − | 01 | + ] */
    .stepper {
      position: absolute;
      inset: 0;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      opacity: 0;
      transform: scale(0.9);
      pointer-events: none;
      transition:
        opacity 200ms ease 40ms,
        transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1) 40ms;
    }

    .stage[data-active="true"] .stepper {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
    }

    .step-btn {
      appearance: none;
      width: 38px;
      height: 38px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-mcs-key-border, rgba(23, 23, 23, 0.08));
      background: var(--pg-mcs-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F1F0EC 100%));
      color: var(--pg-c-ink, #171717);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-mcs-deck-spec, rgba(255, 255, 255, 0.96)),
        0 1px 2px rgba(23, 23, 23, 0.06);
      transition:
        transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1),
        background 180ms ease,
        color 180ms ease,
        opacity 180ms ease;
    }

    .step-btn:hover:not([data-capped="true"]) {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .step-btn:active {
      transform: scale(0.88);
    }

    .step-btn[data-role="inc"] {
      background: var(--cta-bg);
      color: var(--cta-fg);
      border-color: transparent;
      box-shadow: inset 0 1px 0 var(--cta-spec), 0 2px 6px rgba(23, 23, 23, 0.14);
    }

    .step-btn[data-capped="true"] {
      opacity: 0.42;
      cursor: not-allowed;
    }

    .add-btn:focus-visible,
    .step-btn:focus-visible {
      outline: 2px solid var(--accent-focus);
      outline-offset: -3px;
    }

    .step-btn svg {
      width: 14px;
      height: 14px;
      display: block;
    }

    /* Vertical Mechanical Roller Window */
    .drum-window {
      position: relative;
      width: 42px;
      height: 24px;
      overflow: hidden;
      display: grid;
      place-items: center;
    }

    .drum-val {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.9375rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: var(--pg-c-ink, #171717);
    }

    .drum-val.enter-up {
      animation: roll-in-up 230ms cubic-bezier(0.34, 1.42, 0.64, 1) forwards;
    }

    .drum-val.leave-up {
      animation: roll-out-up 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .drum-val.enter-down {
      animation: roll-in-down 230ms cubic-bezier(0.34, 1.42, 0.64, 1) forwards;
    }

    .drum-val.leave-down {
      animation: roll-out-down 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* Animated Subtotal Pill Sliding Out on Right */
    .subtotal-pill {
      height: 36px;
      max-width: 0;
      padding: 0;
      opacity: 0;
      overflow: hidden;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--pg-mcs-sub-bg, rgba(23, 23, 23, 0.055));
      border: 1px solid transparent;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      transform: translateX(-8px) scale(0.92);
      transition:
        max-width 300ms cubic-bezier(0.34, 1.32, 0.64, 1),
        padding 300ms cubic-bezier(0.34, 1.32, 0.64, 1),
        opacity 220ms ease,
        transform 300ms cubic-bezier(0.34, 1.32, 0.64, 1),
        border-color 220ms ease;
    }

    .stage[data-active="true"] .subtotal-pill {
      max-width: 88px;
      padding: 0 13px;
      opacity: 1;
      transform: translateX(0) scale(1);
      border-color: var(--pg-mcs-deck-border, rgba(23, 23, 23, 0.08));
    }

    .subtotal-pill.is-bump {
      animation: sub-bump 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    /* Quiet Stock Limit Notice */
    .stock-note {
      height: 16px;
      font-size: 0.6875rem;
      font-weight: 500;
      color: #D9552E;
      opacity: 0;
      transform: translateY(-3px);
      pointer-events: none;
      transition: opacity 200ms ease, transform 200ms ease;
    }

    .stage[data-at-cap="true"] .stock-note {
      opacity: 1;
      transform: translateY(0);
    }

    @keyframes roll-in-up {
      0% { transform: translateY(105%); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }

    @keyframes roll-out-up {
      0% { transform: translateY(0); opacity: 1; }
      100% { transform: translateY(-105%); opacity: 0; }
    }

    @keyframes roll-in-down {
      0% { transform: translateY(-105%); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }

    @keyframes roll-out-down {
      0% { transform: translateY(0); opacity: 1; }
      100% { transform: translateY(105%); opacity: 0; }
    }

    @keyframes sub-bump {
      0% { transform: scale(1); }
      45% { transform: scale(1.08); }
      100% { transform: scale(1); }
    }

    @keyframes cap-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-3px); }
      60% { transform: translateX(3px); }
      85% { transform: translateX(-1.5px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .capsule,
      .add-btn,
      .stepper,
      .subtotal-pill,
      .drum-val {
        transition-duration: 0.01ms !important;
        animation: none !important;
      }
    }
  </style>

  <div class="stage" data-active="false" data-tone="ink" data-at-cap="false">
    <div class="row">
      <div class="capsule">
        <button type="button" class="add-btn">
          <span>+ Add to bag</span>
          <span class="add-price">· $48</span>
        </button>

        <div class="stepper" role="group" aria-label="Quantity stepper">
          <button type="button" class="step-btn" data-role="dec" aria-label="Decrease quantity">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>

          <div class="drum-window" aria-live="polite">
            <span class="drum-val">01</span>
          </div>

          <button type="button" class="step-btn" data-role="inc" aria-label="Increase quantity">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>

      <div class="subtotal-pill" aria-live="polite">$48</div>
    </div>

    <div class="stock-note">Max 5 per order</div>
  </div>
`;

export class PgMorphingCartStepper extends HTMLElement {
  static observedAttributes = ['quantity', 'price', 'stock-cap', 'tone'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._capsule = this.shadowRoot.querySelector('.capsule');
    this._addBtn = this.shadowRoot.querySelector('.add-btn');
    this._addPrice = this.shadowRoot.querySelector('.add-price');
    this._decBtn = this.shadowRoot.querySelector('[data-role="dec"]');
    this._incBtn = this.shadowRoot.querySelector('[data-role="inc"]');
    this._drum = this.shadowRoot.querySelector('.drum-window');
    this._subtotal = this.shadowRoot.querySelector('.subtotal-pill');
    this._stockNote = this.shadowRoot.querySelector('.stock-note');

    this._qty = 0;
    this._priceKey = '$48';
    this._stockCap = true;
    this._tone = 'Ink';
    this._bumpTimer = 0;
    this._shakeTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes(true);
    this._bindEvents();
  }

  disconnectedCallback() {
    if (this._bumpTimer) clearTimeout(this._bumpTimer);
    if (this._shakeTimer) clearTimeout(this._shakeTimer);
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes(false);
  }

  reset() {
    this.setAttribute('quantity', '0');
    this.setAttribute('price', '$48');
    this.setAttribute('stock-cap', '');
    this.setAttribute('tone', 'Ink');
    this._syncFromAttributes(true);
  }

  _parseBool(name, fallback = true) {
    if (!this.hasAttribute(name)) return fallback;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _maxLimit() {
    return this._stockCap ? 5 : 9;
  }

  _formatNum(n) {
    return String(Math.max(1, n)).padStart(2, '0');
  }

  _syncFromAttributes(immediate = false) {
    const prevQty = this._qty;
    const rawPrice = this.getAttribute('price') || '$48';
    this._priceKey = PRICE_MAP[rawPrice] ? rawPrice : '$48';

    this._stockCap = this._parseBool('stock-cap', true);

    const rawTone = this.getAttribute('tone') || 'Ink';
    this._tone = TONES[rawTone] ? rawTone : 'Ink';

    const rawQty = parseInt(this.getAttribute('quantity'), 10);
    const maxQ = this._maxLimit();
    this._qty = Number.isFinite(rawQty) ? Math.min(maxQ, Math.max(0, rawQty)) : 0;

    const dir = !immediate && prevQty > 0 && this._qty > 0 && this._qty !== prevQty
      ? (this._qty > prevQty ? 'up' : 'down')
      : null;

    this._render(dir, !immediate && this._qty !== prevQty);
  }

  _rollDigit(nextQty, dir) {
    const formatted = this._formatNum(nextQty);
    const current = this._drum.querySelector('.drum-val:last-of-type');

    if (!dir || !current) {
      this._drum.innerHTML = `<span class="drum-val">${formatted}</span>`;
      return;
    }

    const oldEl = current;
    const newEl = document.createElement('span');
    newEl.className = `drum-val ${dir === 'up' ? 'enter-up' : 'enter-down'}`;
    newEl.textContent = formatted;

    oldEl.classList.remove('enter-up', 'enter-down');
    oldEl.classList.add(dir === 'up' ? 'leave-up' : 'leave-down');
    this._drum.append(newEl);

    setTimeout(() => {
      if (oldEl.parentNode === this._drum) oldEl.remove();
    }, 220);
  }

  _render(rollDir = null, bumpSubtotal = false) {
    const priceCfg = PRICE_MAP[this._priceKey] || PRICE_MAP['$48'];
    const maxQ = this._maxLimit();
    const atCap = this._stockCap && this._qty >= maxQ;

    this._stage.dataset.active = String(this._qty > 0);
    this._stage.dataset.tone = TONES[this._tone];
    this._stage.dataset.atCap = String(atCap);

    this._addPrice.textContent = `· ${priceCfg.symbol}${priceCfg.unit}`;
    this._incBtn.dataset.capped = String(atCap);
    this._stockNote.textContent = `Max ${maxQ} per order`;

    if (this._qty > 0) {
      this._rollDigit(this._qty, rollDir);
      this._subtotal.textContent = `${priceCfg.symbol}${priceCfg.unit * this._qty}`;
      if (bumpSubtotal) {
        this._subtotal.classList.remove('is-bump');
        void this._subtotal.offsetWidth;
        this._subtotal.classList.add('is-bump');
        if (this._bumpTimer) clearTimeout(this._bumpTimer);
        this._bumpTimer = setTimeout(() => this._subtotal.classList.remove('is-bump'), 250);
      }
    }
  }

  _setQuantity(nextQty) {
    const maxQ = this._maxLimit();
    if (nextQty > maxQ) {
      this._capsule.classList.remove('is-shaking');
      void this._capsule.offsetWidth;
      this._capsule.classList.add('is-shaking');
      if (this._shakeTimer) clearTimeout(this._shakeTimer);
      this._shakeTimer = setTimeout(() => this._capsule.classList.remove('is-shaking'), 300);
      return;
    }

    const clamped = Math.max(0, nextQty);
    const prev = this._qty;
    if (clamped === prev) return;
    const dir = prev > 0 && clamped > 0 ? (clamped > prev ? 'up' : 'down') : null;
    this._qty = clamped;
    this.setAttribute('quantity', String(clamped));
    this._render(dir, clamped > 0);

    const priceCfg = PRICE_MAP[this._priceKey] || PRICE_MAP['$48'];
    this.dispatchEvent(new CustomEvent('pg-cart-change', {
      bubbles: true,
      composed: true,
      detail: {
        quantity: clamped,
        subtotal: priceCfg.unit * clamped,
        formattedSubtotal: `${priceCfg.symbol}${priceCfg.unit * clamped}`
      }
    }));
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._addBtn.addEventListener('click', () => this._setQuantity(1));
    this._incBtn.addEventListener('click', () => this._setQuantity(this._qty + 1));
    this._decBtn.addEventListener('click', () => this._setQuantity(this._qty - 1));
  }
}

if (!customElements.get('pg-morphing-cart-stepper')) {
  customElements.define('pg-morphing-cart-stepper', PgMorphingCartStepper);
}
