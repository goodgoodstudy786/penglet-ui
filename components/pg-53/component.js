const CARDS = [
  {
    id: 0,
    theme: 'black',
    title: 'Black',
    digits: '•••• 4289',
    role: 'PRIMARY',
    exp: '08/29'
  },
  {
    id: 1,
    theme: 'studio',
    title: 'Studio',
    digits: '•••• 8810',
    role: 'DEBIT',
    exp: '11/28'
  },
  {
    id: 2,
    theme: 'amber',
    title: 'Amber',
    digits: '•••• 1024',
    role: 'MEMBER',
    exp: 'TIER 01'
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 304px;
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
      gap: 14px;
      padding: 8px 4px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* 3D Perspective Card Stack Viewport */
    .stack {
      position: relative;
      width: 266px;
      height: calc(146px + var(--peek, 26px) * 2);
      perspective: 900px;
      transition: height 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .wallet-card {
      appearance: none;
      position: absolute;
      top: 0;
      left: 0;
      width: 266px;
      height: 146px;
      padding: 13px 16px 14px;
      border-radius: calc(14px + var(--elev, 1) * 4px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: left;
      font: inherit;
      cursor: pointer;
      overflow: hidden;
      transform-origin: center top;
      will-change: transform, opacity;
      transition:
        transform 340ms cubic-bezier(0.34, 1.32, 0.64, 1),
        box-shadow 300ms ease,
        filter 260ms ease,
        border-radius 220ms ease;
    }

    .wallet-card:focus-visible,
    .dot-btn:focus-visible,
    .cycle-btn:focus-visible {
      outline: 2px solid #FF6B4A;
      outline-offset: 2px;
    }

    /* Stack Positions: 0 = front focused, 1 = middle peeking, 2 = backmost peeking */
    .wallet-card[data-pos="0"] {
      z-index: 3;
      transform: translate3d(0, calc(var(--peek, 26px) * 2), 0) scale(1);
    }

    .wallet-card[data-pos="1"] {
      z-index: 2;
      transform: translate3d(0, var(--peek, 26px), -24px) scale(0.95);
      filter: brightness(0.97);
    }

    .wallet-card[data-pos="2"] {
      z-index: 1;
      transform: translate3d(0, 0px, -48px) scale(0.9);
      filter: brightness(0.94);
    }

    .wallet-card[data-pos="1"]:hover {
      transform: translate3d(0, calc(var(--peek, 26px) - 5px), -18px) scale(0.96);
    }

    .wallet-card[data-pos="2"]:hover {
      transform: translate3d(0, -5px, -40px) scale(0.915);
    }

    .wallet-card[data-pos="0"]:active {
      transform: translate3d(0, calc(var(--peek, 26px) * 2 + 1px), 0) scale(0.985);
    }

    /* Card 0: Anodized Warm Black Metal */
    .wallet-card[data-theme="black"] {
      color: #F4F3F0;
      background: linear-gradient(148deg, #2E2D29 0%, #1B1A18 52%, #131211 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.2),
        inset 0 -1px 0 rgba(0, 0, 0, 0.45),
        0 calc(10px * var(--elev, 1)) calc(26px * var(--elev, 1)) calc(-8px * var(--elev, 1)) rgba(15, 14, 13, 0.42);
    }

    .wallet-card[data-theme="black"]::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 86% 14%, rgba(255, 168, 120, 0.14) 0%, transparent 52%);
      pointer-events: none;
    }

    /* Card 1: Matte Frosted Ceramic White */
    .wallet-card[data-theme="studio"] {
      color: #171717;
      background: var(--pg-wcs-studio-bg, linear-gradient(155deg, #FFFFFF 0%, #F5F3EE 66%, #EBE8E0 100%));
      border: 1px solid var(--pg-wcs-studio-border, rgba(23, 23, 23, 0.1));
      box-shadow:
        inset 0 1px 0 var(--pg-wcs-studio-spec, rgba(255, 255, 255, 0.98)),
        inset 0 -1px 0 rgba(23, 23, 23, 0.05),
        0 calc(10px * var(--elev, 1)) calc(24px * var(--elev, 1)) calc(-8px * var(--elev, 1)) var(--pg-wcs-studio-shadow, rgba(23, 23, 23, 0.18));
    }

    .wallet-card[data-theme="studio"]::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(130deg, rgba(255, 255, 255, 0.65) 0%, transparent 48%);
      pointer-events: none;
    }

    /* Card 2: Luminous Warm Amber Member Card */
    .wallet-card[data-theme="amber"] {
      color: #FFFDFB;
      background: linear-gradient(142deg, #FF835C 0%, #F05E3A 56%, #D74727 100%);
      border: 1px solid rgba(255, 255, 255, 0.24);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.38),
        inset 0 -1px 0 rgba(132, 32, 12, 0.3),
        0 calc(10px * var(--elev, 1)) calc(26px * var(--elev, 1)) calc(-8px * var(--elev, 1)) rgba(215, 71, 39, 0.34);
    }

    .wallet-card[data-theme="amber"]::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 84% 16%, rgba(255, 232, 200, 0.34) 0%, transparent 50%);
      pointer-events: none;
    }

    .card-head {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .card-brand {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.75rem;
      font-weight: 650;
      letter-spacing: -0.01em;
    }

    .brand-pip {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .wallet-card[data-theme="black"] .brand-pip { background: #FF6B4A; }
    .wallet-card[data-theme="studio"] .brand-pip { background: #171717; }
    .wallet-card[data-theme="amber"] .brand-pip { background: #FFF7ED; }

    .card-digits {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      font-variant-numeric: tabular-nums;
      opacity: 0.78;
    }

    .card-mid {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .emv-chip {
      width: 28px;
      height: 20px;
      border-radius: 5px;
      border: 1px solid currentColor;
      opacity: 0.34;
      position: relative;
    }

    .emv-chip::before {
      content: "";
      position: absolute;
      left: 8px;
      right: 8px;
      top: 0;
      bottom: 0;
      border-left: 1px solid currentColor;
      border-right: 1px solid currentColor;
    }

    .emv-chip::after {
      content: "";
      position: absolute;
      top: 9px;
      left: 0;
      right: 0;
      border-top: 1px solid currentColor;
    }

    .nfc-icon {
      width: 15px;
      height: 15px;
      opacity: 0.45;
    }

    .card-foot {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
    }

    .card-role {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      opacity: 0.62;
    }

    .card-exp {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      opacity: 0.8;
    }

    /* Bottom Minimal Dots + Cycle Pill */
    .pager-row {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 4px 6px 4px 10px;
      border-radius: 999px;
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.04));
      border: 1px solid var(--pg-wcs-rail-border, rgba(23, 23, 23, 0.06));
    }

    .dots {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .dot-btn {
      appearance: none;
      border: 0;
      padding: 0;
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--pg-wcs-dot, rgba(23, 23, 23, 0.2));
      cursor: pointer;
      transition: width 240ms cubic-bezier(0.34, 1.4, 0.64, 1), background 200ms ease;
    }

    .dot-btn[aria-pressed="true"] {
      width: 18px;
      background: #FF6B4A;
    }

    .cycle-btn {
      appearance: none;
      border: 0;
      height: 22px;
      padding: 0 9px;
      border-radius: 999px;
      background: var(--pg-stage-pill-active, #FFFFFF);
      color: var(--pg-stage-pill-ink, #171717);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.08);
      transition: transform 130ms ease, opacity 160ms ease;
    }

    .cycle-btn:active {
      transform: scale(0.93);
    }

    @media (prefers-reduced-motion: reduce) {
      .wallet-card,
      .dot-btn,
      .stack {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage">
    <div class="stack" role="group" aria-label="Wallet card stack">
      ${CARDS.map((c) => `
        <button type="button" class="wallet-card" data-id="${c.id}" data-theme="${c.theme}" data-pos="${c.id}" aria-label="Select ${c.title} card ending ${c.digits.slice(-4)}">
          <div class="card-head">
            <span class="card-brand"><span class="brand-pip" aria-hidden="true"></span>${c.title}</span>
            <span class="card-digits">${c.digits}</span>
          </div>
          <div class="card-mid" aria-hidden="true">
            <span class="emv-chip"></span>
            <svg class="nfc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <path d="M8.5 9.5a4 4 0 0 1 0 5"></path>
              <path d="M12 7a7.5 7.5 0 0 1 0 10"></path>
              <path d="M15.5 4.5a11 11 0 0 1 0 15"></path>
            </svg>
          </div>
          <div class="card-foot">
            <span class="card-role">${c.role}</span>
            <span class="card-exp">${c.exp}</span>
          </div>
        </button>
      `).join('')}
    </div>

    <div class="pager-row">
      <div class="dots" role="group" aria-label="Card indicators">
        ${CARDS.map((c) => `<button type="button" class="dot-btn" data-dot="${c.id}" aria-label="Show ${c.title} card" aria-pressed="${c.id === 0 ? 'true' : 'false'}"></button>`).join('')}
      </div>
      <button type="button" class="cycle-btn">Cycle</button>
    </div>
  </div>
`;

export class PgWalletCardStack extends HTMLElement {
  static observedAttributes = ['active', 'peek', 'elevation', 'auto-cycle'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._cards = [...this.shadowRoot.querySelectorAll('.wallet-card')];
    this._dots = [...this.shadowRoot.querySelectorAll('.dot-btn')];
    this._cycleBtn = this.shadowRoot.querySelector('.cycle-btn');

    this._active = 0;
    this._peek = 26;
    this._elevation = 1.0;
    this._autoCycle = false;
    this._cycleTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._bindEvents();
  }

  disconnectedCallback() {
    this._stopAutoCycle();
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
  }

  reset() {
    this.setAttribute('active', '0');
    this.setAttribute('peek', '26');
    this.setAttribute('elevation', '1');
    this.removeAttribute('auto-cycle');
    this._syncFromAttributes();
  }

  _stopAutoCycle() {
    if (this._cycleTimer) {
      clearInterval(this._cycleTimer);
      this._cycleTimer = 0;
    }
  }

  _parseBool(name) {
    if (!this.hasAttribute(name)) return false;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _syncFromAttributes() {
    const rawActive = parseInt(this.getAttribute('active'), 10);
    this._active = [0, 1, 2].includes(rawActive) ? rawActive : 0;

    const rawPeek = parseFloat(this.getAttribute('peek'));
    this._peek = Number.isFinite(rawPeek) ? Math.min(36, Math.max(18, rawPeek)) : 26;

    const rawElev = parseFloat(this.getAttribute('elevation'));
    this._elevation = Number.isFinite(rawElev) ? Math.min(1.6, Math.max(0.4, rawElev)) : 1.0;

    this._autoCycle = this._parseBool('auto-cycle');

    this._stage.style.setProperty('--peek', `${this._peek}px`);
    this._stage.style.setProperty('--elev', String(this._elevation));
    this._renderPositions();

    this._stopAutoCycle();
    if (this._autoCycle) {
      this._cycleTimer = setInterval(() => {
        if (!this.isConnected) return;
        this._selectCard((this._active + 1) % 3, true);
      }, 2400);
    }
  }

  _renderPositions() {
    // Active card gets pos 0 (front), next gets pos 1 (middle), third gets pos 2 (back)
    for (const el of this._cards) {
      const id = Number(el.dataset.id);
      const pos = (id - this._active + 3) % 3;
      el.dataset.pos = String(pos);
      el.setAttribute('aria-pressed', String(pos === 0));
    }
    for (const dot of this._dots) {
      dot.setAttribute('aria-pressed', String(Number(dot.dataset.dot) === this._active));
    }
  }

  _selectCard(id, silent = false) {
    this._active = ((id % 3) + 3) % 3;
    this.setAttribute('active', String(this._active));
    this._renderPositions();
    if (!silent) {
      const card = CARDS[this._active];
      this.dispatchEvent(new CustomEvent('pg-wallet-select', {
        bubbles: true,
        composed: true,
        detail: { index: this._active, title: card.title, digits: card.digits }
      }));
    }
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    for (const el of this._cards) {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.id);
        if (id === this._active) {
          this._selectCard((this._active + 1) % 3);
        } else {
          this._selectCard(id);
        }
      });
    }

    for (const dot of this._dots) {
      dot.addEventListener('click', () => {
        this._selectCard(Number(dot.dataset.dot));
      });
    }

    this._cycleBtn.addEventListener('click', () => {
      this._selectCard((this._active + 1) % 3);
    });
  }
}

if (!customElements.get('pg-wallet-card-stack')) {
  customElements.define('pg-wallet-card-stack', PgWalletCardStack);
}
