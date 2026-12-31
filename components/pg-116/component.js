const MONTHLY_PRICE = 29;
const YEARLY_PRICE = 23;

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

    /* Outer optical rim wrapper (tracks pointer for subtle Klein-blue / emerald edge highlight) */
    .card-rim {
      position: relative;
      width: 100%;
      padding: 1.5px;
      border-radius: 20px;
      background: var(--pg-kpc-rim-base, rgba(23, 23, 23, 0.095));
      box-shadow:
        0 2px 6px var(--pg-kpc-shadow-sm, rgba(15, 23, 42, 0.05)),
        0 16px 34px -14px var(--pg-kpc-shadow, rgba(37, 99, 235, 0.14));
      transition: box-shadow 260ms ease;
    }

    .card-rim::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(
        180px circle at var(--mx, 50%) var(--my, 0%),
        rgba(37, 99, 235, 0.72) 0%,
        rgba(16, 185, 129, 0.44) 44%,
        transparent 74%
      );
      opacity: var(--glow, 0);
      transition: opacity 280ms ease;
      pointer-events: none;
    }

    .card-rim:hover {
      box-shadow:
        0 4px 10px var(--pg-kpc-shadow-sm, rgba(15, 23, 42, 0.07)),
        0 20px 40px -14px var(--pg-kpc-shadow-hover, rgba(37, 99, 235, 0.22));
    }

    .card {
      position: relative;
      z-index: 1;
      width: 100%;
      padding: 15px 16px 15px;
      border-radius: 18.5px;
      background: var(--pg-kpc-bg, linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%));
      box-shadow: inset 0 1px 0 var(--pg-kpc-spec, rgba(255, 255, 255, 0.95));
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow: hidden;
    }

    /* Soft ambient top tint */
    .card::after {
      content: "";
      position: absolute;
      top: -40px;
      right: -30px;
      width: 140px;
      height: 110px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--pg-kpc-corner-tint, rgba(37, 99, 235, 0.075)) 0%, transparent 72%);
      pointer-events: none;
    }

    /* Top billing row */
    .top-bar {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .billing-toggle {
      position: relative;
      display: inline-grid;
      grid-template-columns: 1fr 1fr;
      padding: 2.5px;
      border-radius: 999px;
      background: var(--pg-kpc-seg-bg, #F1F4F9);
      border: 1px solid var(--pg-kpc-seg-border, rgba(15, 23, 42, 0.07));
    }

    .seg-thumb {
      position: absolute;
      top: 2.5px;
      bottom: 2.5px;
      left: 2.5px;
      width: calc(50% - 2.5px);
      border-radius: 999px;
      background: var(--pg-kpc-thumb-bg, #FFFFFF);
      box-shadow:
        0 1px 3px var(--pg-kpc-thumb-shadow, rgba(15, 23, 42, 0.12)),
        0 0 0 0.5px var(--pg-kpc-seg-border, rgba(15, 23, 42, 0.06));
      transform: translateX(0);
      transition: transform 320ms cubic-bezier(0.22, 1.15, 0.36, 1);
      pointer-events: none;
    }

    .card[data-billing="yearly"] .seg-thumb {
      transform: translateX(100%);
    }

    .seg-btn {
      position: relative;
      z-index: 1;
      appearance: none;
      height: 24px;
      padding: 0 11px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-kpc-muted, #64748B);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition: color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .seg-btn[aria-pressed="true"] {
      color: var(--pg-kpc-ink, #0F172A);
    }

    .seg-btn:focus-visible {
      outline: 2px solid #2563EB;
      outline-offset: 2px;
    }

    /* Vibrant Emerald Save 20% badge */
    .save-badge {
      display: inline-flex;
      align-items: center;
      height: 22px;
      padding: 0 8.5px;
      border-radius: 999px;
      background: var(--pg-kpc-emerald-soft, rgba(16, 185, 129, 0.12));
      border: 1px solid rgba(16, 185, 129, 0.28);
      color: var(--pg-kpc-emerald-text, #059669);
      font-size: 11px;
      font-weight: 650;
      letter-spacing: -0.01em;
      white-space: nowrap;
      transition:
        background-color 240ms ease,
        color 240ms ease,
        border-color 240ms ease,
        transform 260ms cubic-bezier(0.22, 1.3, 0.36, 1),
        box-shadow 240ms ease;
    }

    .card[data-billing="yearly"] .save-badge {
      background: #10B981;
      border-color: #10B981;
      color: #FFFFFF;
      transform: scale(1.04);
      box-shadow: 0 4px 12px -3px rgba(16, 185, 129, 0.5);
    }

    /* Plan header & rolling odometer price */
    .price-block {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .plan-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .plan-name {
      font-size: 12.5px;
      font-weight: 650;
      color: #2563EB;
      letter-spacing: -0.01em;
    }

    .billing-note {
      font-size: 11px;
      font-weight: 500;
      color: var(--pg-kpc-muted, #64748B);
      font-variant-numeric: tabular-nums;
    }

    .price-row {
      display: flex;
      align-items: baseline;
      gap: 1px;
      color: var(--pg-kpc-ink, #0F172A);
      line-height: 1;
      margin-top: 2px;
    }

    .currency {
      font-size: 20px;
      font-weight: 650;
      letter-spacing: -0.02em;
      transform: translateY(-7px);
      margin-right: 1px;
      color: var(--pg-kpc-ink-soft, #334155);
    }

    .odometer {
      display: inline-flex;
      align-items: baseline;
      height: 38px;
      overflow: hidden;
      font-size: 36px;
      font-weight: 700;
      letter-spacing: -0.035em;
      font-variant-numeric: tabular-nums;
      mask-image: linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%);
      -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%);
    }

    .digit-col {
      display: flex;
      flex-direction: column;
      height: 38px;
      transform: translate3d(0, calc(var(--digit, 0) * -38px), 0);
      transition: transform 420ms cubic-bezier(0.22, 1.14, 0.36, 1);
      will-change: transform;
    }

    .digit-col.col-ones {
      transition-duration: 480ms;
      transition-delay: 35ms;
    }

    .digit-cell {
      height: 38px;
      line-height: 38px;
      text-align: center;
    }

    .period {
      font-size: 13px;
      font-weight: 550;
      color: var(--pg-kpc-muted, #64748B);
      margin-left: 4px;
    }

    /* 3 crisp perks with emerald checks */
    .perks {
      position: relative;
      z-index: 1;
      list-style: none;
      margin: 0;
      padding: 10px 0 2px;
      border-top: 1px solid var(--pg-kpc-divider, rgba(15, 23, 42, 0.07));
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .perk {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 500;
      color: var(--pg-kpc-ink-soft, #334155);
      line-height: 1.25;
      border-radius: 7px;
      padding: 1px 0;
      transition: color 200ms ease;
    }

    .perk.is-bouncing {
      animation: perk-pop 380ms cubic-bezier(0.22, 1.25, 0.36, 1) var(--perk-delay, 0ms);
    }

    @keyframes perk-pop {
      0% { transform: translateX(0); }
      38% { transform: translateX(3.5px); color: var(--pg-kpc-emerald-text, #059669); }
      100% { transform: translateX(0); }
    }

    .perk-icon {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--pg-kpc-emerald-soft, rgba(16, 185, 129, 0.13));
      color: #10B981;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: transform 240ms cubic-bezier(0.22, 1.3, 0.36, 1), background-color 220ms ease;
    }

    .perk.is-bouncing .perk-icon {
      transform: scale(1.16);
      background: rgba(16, 185, 129, 0.24);
    }

    /* Klein Blue primary CTA button with diagonal hover sheen */
    .cta-btn {
      position: relative;
      z-index: 1;
      appearance: none;
      width: 100%;
      height: 38px;
      border: 0;
      border-radius: 11px;
      background: linear-gradient(180deg, #3B82F6 0%, #2563EB 100%);
      color: #FFFFFF;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      overflow: hidden;
      box-shadow:
        0 2px 4px rgba(37, 99, 235, 0.2),
        0 10px 20px -8px rgba(37, 99, 235, 0.55),
        inset 0 1px 0 rgba(255, 255, 255, 0.28);
      transition:
        background 240ms ease,
        box-shadow 220ms ease,
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .cta-btn::after {
      content: "";
      position: absolute;
      top: -20%;
      bottom: -20%;
      left: -65%;
      width: 48%;
      background: linear-gradient(
        105deg,
        transparent 0%,
        rgba(255, 255, 255, 0.34) 50%,
        transparent 100%
      );
      transform: skewX(-18deg) translateX(0);
      transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .cta-btn:hover::after {
      transform: skewX(-18deg) translateX(420%);
    }

    .cta-btn:hover {
      box-shadow:
        0 3px 6px rgba(37, 99, 235, 0.24),
        0 14px 24px -8px rgba(37, 99, 235, 0.65),
        inset 0 1px 0 rgba(255, 255, 255, 0.36);
    }

    .cta-btn:active {
      transform: scale(0.975);
    }

    .cta-btn:focus-visible {
      outline: 2px solid #2563EB;
      outline-offset: 2px;
    }

    .cta-btn[aria-pressed="true"] {
      background: linear-gradient(180deg, #10B981 0%, #059669 100%);
      box-shadow:
        0 2px 4px rgba(16, 185, 129, 0.2),
        0 10px 20px -8px rgba(16, 185, 129, 0.5),
        inset 0 1px 0 rgba(255, 255, 255, 0.28);
    }

    .cta-check {
      display: none;
    }

    .cta-btn[aria-pressed="true"] .cta-check {
      display: inline-flex;
    }

    .cta-btn[aria-pressed="true"] .cta-arrow {
      display: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .seg-thumb,
      .digit-col,
      .cta-btn::after,
      .save-badge {
        transition-duration: 100ms;
      }
      .perk.is-bouncing {
        animation: none;
      }
    }
  </style>

  <div class="card-rim" id="card-rim">
    <div class="card" id="card" data-billing="monthly">
      <div class="top-bar">
        <div class="billing-toggle" role="group" aria-label="Billing cycle">
          <span class="seg-thumb" aria-hidden="true"></span>
          <button type="button" class="seg-btn" data-cycle="monthly" aria-pressed="true">Monthly</button>
          <button type="button" class="seg-btn" data-cycle="yearly" aria-pressed="false">Yearly</button>
        </div>
        <span class="save-badge">Save 20%</span>
      </div>

      <div class="price-block">
        <div class="plan-line">
          <span class="plan-name" id="plan-name">Pro</span>
          <span class="billing-note" id="billing-note">Billed monthly</span>
        </div>
        <div class="price-row" aria-live="polite">
          <span class="currency">$</span>
          <span class="odometer" aria-label="Price">
            <span class="digit-col col-tens" id="col-tens" style="--digit: 2"></span>
            <span class="digit-col col-ones" id="col-ones" style="--digit: 9"></span>
          </span>
          <span class="period">/mo</span>
        </div>
      </div>

      <ul class="perks" id="perks-list">
        <li class="perk" style="--perk-delay: 0ms">
          <span class="perk-icon" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
          <span>Unlimited workspaces &amp; exports</span>
        </li>
        <li class="perk" style="--perk-delay: 55ms">
          <span class="perk-icon" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
          <span>Priority AI models &amp; API access</span>
        </li>
        <li class="perk" style="--perk-delay: 110ms">
          <span class="perk-icon" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
          <span>Custom domains &amp; team SSO</span>
        </li>
      </ul>

      <button type="button" class="cta-btn" id="cta-btn" aria-pressed="false">
        <span class="cta-check" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </span>
        <span id="cta-label">Upgrade to Pro</span>
        <span class="cta-arrow" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </span>
      </button>
    </div>
  </div>
`;

export class PgKineticPricingCard extends HTMLElement {
  static get observedAttributes() {
    return ['billing', 'plan-name', 'selected'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._rim = this.shadowRoot.getElementById('card-rim');
    this._card = this.shadowRoot.getElementById('card');
    this._planNameEl = this.shadowRoot.getElementById('plan-name');
    this._billingNoteEl = this.shadowRoot.getElementById('billing-note');
    this._colTens = this.shadowRoot.getElementById('col-tens');
    this._colOnes = this.shadowRoot.getElementById('col-ones');
    this._ctaBtn = this.shadowRoot.getElementById('cta-btn');
    this._ctaLabel = this.shadowRoot.getElementById('cta-label');
    this._segBtns = [...this.shadowRoot.querySelectorAll('.seg-btn')];
    this._perks = [...this.shadowRoot.querySelectorAll('.perk')];

    this._billing = 'monthly';
    this._selected = false;
    this._bounceTimer = 0;

    this._populateReel(this._colTens);
    this._populateReel(this._colOnes);

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onCtaClick = this._onCtaClick.bind(this);
  }

  _populateReel(col) {
    const frag = document.createDocumentFragment();
    for (let d = 0; d <= 9; d += 1) {
      const span = document.createElement('span');
      span.className = 'digit-cell';
      span.textContent = String(d);
      frag.append(span);
    }
    col.append(frag);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._rim.addEventListener('pointermove', this._onPointerMove);
    this._rim.addEventListener('pointerleave', this._onPointerLeave);
    this._ctaBtn.addEventListener('click', this._onCtaClick);

    for (const btn of this._segBtns) {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const next = btn.dataset.cycle === 'yearly' ? 'yearly' : 'monthly';
        if (next !== this._billing) {
          this._setBilling(next, true);
        }
      });
    }
  }

  disconnectedCallback() {
    clearTimeout(this._bounceTimer);
    this._rim.removeEventListener('pointermove', this._onPointerMove);
    this._rim.removeEventListener('pointerleave', this._onPointerLeave);
    this._ctaBtn.removeEventListener('click', this._onCtaClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    const prevBilling = this._billing;
    this._syncFromAttributes();
    if (name === 'billing' && prevBilling !== this._billing && this.isConnected) {
      this._triggerPerkBounce();
    }
  }

  get _planName() {
    return this.getAttribute('plan-name') || 'Pro';
  }

  _syncFromAttributes() {
    this._billing = this.getAttribute('billing') === 'yearly' ? 'yearly' : 'monthly';
    const rawSel = this.getAttribute('selected');
    this._selected = rawSel === '' || rawSel === 'true';
    this._render();
  }

  reset() {
    this._billing = 'monthly';
    this._selected = false;
    this._render();
  }

  _setBilling(next, emit = true) {
    this._billing = next;
    this._render();
    this._triggerPerkBounce();

    if (emit) {
      const price = next === 'yearly' ? YEARLY_PRICE : MONTHLY_PRICE;
      this.dispatchEvent(new CustomEvent('pg-billing-change', {
        bubbles: true,
        composed: true,
        detail: { billing: next, price }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'billing', value: next }
      }));
    }
  }

  _triggerPerkBounce() {
    clearTimeout(this._bounceTimer);
    for (const p of this._perks) p.classList.remove('is-bouncing');
    void this._card.offsetWidth;
    for (const p of this._perks) p.classList.add('is-bouncing');
    this._bounceTimer = setTimeout(() => {
      for (const p of this._perks) p.classList.remove('is-bouncing');
    }, 560);
  }

  _onPointerMove(event) {
    const rect = this._rim.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    this._rim.style.setProperty('--mx', `${xPct.toFixed(1)}%`);
    this._rim.style.setProperty('--my', `${yPct.toFixed(1)}%`);
    this._rim.style.setProperty('--glow', '1');
  }

  _onPointerLeave() {
    this._rim.style.setProperty('--glow', '0');
  }

  _onCtaClick(event) {
    event.stopPropagation();
    this._selected = !this._selected;
    this._render();

    this.dispatchEvent(new CustomEvent('pg-plan-select', {
      bubbles: true,
      composed: true,
      detail: {
        plan: this._planName,
        billing: this._billing,
        price: this._billing === 'yearly' ? YEARLY_PRICE : MONTHLY_PRICE,
        selected: this._selected
      }
    }));
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'selected', value: this._selected }
    }));
  }

  _render() {
    const isYearly = this._billing === 'yearly';
    const price = isYearly ? YEARLY_PRICE : MONTHLY_PRICE;
    const tens = Math.floor(price / 10);
    const ones = price % 10;

    this._card.dataset.billing = this._billing;
    this._planNameEl.textContent = this._planName;
    this._billingNoteEl.textContent = isYearly ? 'Billed $276/yr' : 'Billed monthly';

    this._colTens.style.setProperty('--digit', String(tens));
    this._colOnes.style.setProperty('--digit', String(ones));

    for (const btn of this._segBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.cycle === this._billing));
    }

    this._ctaBtn.setAttribute('aria-pressed', String(this._selected));
    this._ctaLabel.textContent = this._selected
      ? `${this._planName} Selected`
      : `Upgrade to ${this._planName}`;
  }
}

if (!customElements.get('pg-kinetic-pricing-card')) {
  customElements.define('pg-kinetic-pricing-card', PgKineticPricingCard);
}
