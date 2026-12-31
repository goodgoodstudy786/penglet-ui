const RADIUS = 35;
const CIRC = 2 * Math.PI * RADIUS;
const TOTAL_K = 200;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 368px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      --bg: var(--pg-c-bg, #FFFFFF);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.07));
      --muted: var(--pg-c-muted, #737373);
      --violet: var(--pg-c-violet, #7C3AED);
      --violet-track: var(--pg-c-violet-track, #EDE9FE);
      --amber: var(--pg-c-amber, #D97706);
      --amber-track: var(--pg-c-amber-bg, #FEF3C7);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      position: relative;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 15px 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: var(--pg-c-shadow, 0 10px 26px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
    }

    .ring-btn {
      position: relative;
      appearance: none;
      border: 0;
      padding: 0;
      background: transparent;
      width: 86px;
      height: 86px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      cursor: pointer;
      border-radius: 999px;
    }

    .ring-btn:focus-visible {
      outline: 2px solid var(--violet);
      outline-offset: 3px;
    }

    svg {
      width: 86px;
      height: 86px;
      transform: rotate(-90deg);
    }

    .track {
      fill: none;
      stroke: var(--violet-track);
      transition: stroke 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .arc {
      fill: none;
      stroke: var(--violet);
      stroke-linecap: round;
      stroke-dasharray: ${CIRC.toFixed(2)};
      stroke-dashoffset: ${CIRC.toFixed(2)};
      transition: stroke 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-warn="true"] .track { stroke: var(--amber-track); }
    .card[data-warn="true"] .arc { stroke: var(--amber); }

    .pct {
      position: absolute;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--pg-c-ink, #171717);
      font-variant-numeric: tabular-nums;
    }

    .info {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      flex: 1;
    }

    .eyebrow {
      font-size: 11.5px;
      color: var(--muted);
    }

    .quota {
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--pg-c-ink, #171717);
      font-variant-numeric: tabular-nums;
    }

    .sub {
      font-size: 11.5px;
      color: var(--muted);
    }

    .card[data-warn="true"] .sub {
      color: var(--amber);
      font-weight: 500;
    }

    .popover {
      position: absolute;
      left: 16px;
      bottom: calc(100% - 8px);
      background: #171717;
      color: #FAFAF8;
      border-radius: 10px;
      padding: 7px 11px;
      font-size: 11.5px;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 8px 20px rgba(23, 23, 23, 0.18);
      opacity: 0;
      transform: translateY(4px);
      pointer-events: none;
      transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 4;
    }

    .card[data-tip="true"] .popover {
      opacity: 1;
      transform: translateY(0);
    }

    @media (prefers-reduced-motion: reduce) {
      .track, .arc, .popover { transition: none; }
    }
  </style>

  <article class="card" data-el="card" data-warn="false" data-tip="false" part="card">
    <button type="button" class="ring-btn" data-el="ring-btn" aria-label="Token usage breakdown">
      <svg viewBox="0 0 86 86" aria-hidden="true">
        <circle class="track" data-el="track" cx="43" cy="43" r="${RADIUS}" stroke-width="7"/>
        <circle class="arc" data-el="arc" cx="43" cy="43" r="${RADIUS}" stroke-width="7"/>
      </svg>
      <span class="pct" data-el="pct">64%</span>
    </button>

    <div class="info">
      <span class="eyebrow">Monthly tokens</span>
      <span class="quota" data-el="quota">128k / 200k</span>
      <span class="sub" data-el="sub">Hover ring for split</span>
    </div>

    <div class="popover" data-el="popover" role="tooltip">Input 86k · Output 42k</div>
  </article>
`;

export class PgTokenUsageRing extends HTMLElement {
  static observedAttributes = ['percent', 'stroke-width'];

  #els = {};
  #raf = null;
  #current = 0;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      card: shadow.querySelector('[data-el="card"]'),
      ringBtn: shadow.querySelector('[data-el="ring-btn"]'),
      track: shadow.querySelector('[data-el="track"]'),
      arc: shadow.querySelector('[data-el="arc"]'),
      pct: shadow.querySelector('[data-el="pct"]'),
      quota: shadow.querySelector('[data-el="quota"]'),
      sub: shadow.querySelector('[data-el="sub"]'),
      popover: shadow.querySelector('[data-el="popover"]')
    };
  }

  get percent() {
    const n = Number(this.getAttribute('percent'));
    return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 0), 100) : 64;
  }
  set percent(v) { this.setAttribute('percent', String(v)); }

  get strokeWidth() {
    const n = Number(this.getAttribute('stroke-width'));
    return Number.isFinite(n) ? Math.min(Math.max(n, 3), 14) : 7;
  }
  set strokeWidth(v) { this.setAttribute('stroke-width', String(v)); }

  connectedCallback() {
    if (!this.#bound) {
      const show = () => { this.#els.card.dataset.tip = 'true'; };
      const hide = () => { this.#els.card.dataset.tip = 'false'; };
      this.#els.ringBtn.addEventListener('pointerenter', show);
      this.#els.ringBtn.addEventListener('pointerleave', hide);
      this.#els.ringBtn.addEventListener('focus', show);
      this.#els.ringBtn.addEventListener('blur', hide);
      this.#els.ringBtn.addEventListener('click', () => {
        const next = this.#els.card.dataset.tip !== 'true';
        this.#els.card.dataset.tip = String(next);
      });
      this.#bound = true;
    }
    this.#applyStroke();
    this.#animate(0, this.percent, 620);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.#raf);
    this.#raf = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    this.#applyStroke();
    if (name === 'percent') {
      this.#animate(this.#current, this.percent, 340);
    }
  }

  reset() {
    this.#els.card.dataset.tip = 'false';
    this.#animate(0, this.percent, 620);
  }

  #applyStroke() {
    const sw = String(this.strokeWidth);
    this.#els.track.setAttribute('stroke-width', sw);
    this.#els.arc.setAttribute('stroke-width', sw);
  }

  #animate(from, to, duration) {
    cancelAnimationFrame(this.#raf);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || duration <= 0) {
      this.#draw(to);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.#draw(Math.round(from + (to - from) * eased));
      if (t < 1) this.#raf = requestAnimationFrame(tick);
    };
    this.#raf = requestAnimationFrame(tick);
  }

  #draw(pct) {
    this.#current = pct;
    const offset = CIRC * (1 - pct / 100);
    const usedK = Math.round((pct / 100) * TOTAL_K);
    const inK = Math.round(usedK * 0.67);
    const outK = Math.max(0, usedK - inK);
    const warn = pct > 80;

    this.#els.arc.style.strokeDashoffset = offset.toFixed(2);
    this.#els.pct.textContent = `${pct}%`;
    this.#els.quota.textContent = `${usedK}k / ${TOTAL_K}k`;
    this.#els.card.dataset.warn = String(warn);
    this.#els.sub.textContent = warn ? 'Above 80% monthly limit' : 'Hover ring for split';
    this.#els.popover.textContent = `Input ${inK}k · Output ${outK}k`;
  }
}

if (!customElements.get('pg-token-usage-ring')) {
  customElements.define('pg-token-usage-ring', PgTokenUsageRing);
}
