const SOURCES = [
  {
    id: 1,
    title: 'Gateway Rate Limiting Spec',
    domain: 'docs.acme.dev/limits',
    excerpt: 'Sliding 60-second windows reset continuously with 2x burst headroom on enterprise keys.',
    score: 96
  },
  {
    id: 2,
    title: 'Edge Failover Architecture',
    domain: 'rfc.acme.dev/edge-v3',
    excerpt: 'Regional ingress pools reroute traffic automatically within 400ms on TLS errors.',
    score: 91
  },
  {
    id: 3,
    title: 'Q4 Latency Audit Report',
    domain: 'status.acme.dev/q4-audit',
    excerpt: 'P95 webhook delivery dropped from 310ms to 124ms after batching retries.',
    score: 84
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 396px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #292524);
      --paper: var(--pg-c-paper, #FCF9F2);
      --paper-deep: var(--pg-c-paper-deep, #F3ECE0);
      --ochre: var(--pg-c-ochre, #B45309);
      --ochre-soft: var(--pg-c-ochre-bg, #FEF3C7);
      --muted: var(--pg-c-muted, #78716C);
      --border: var(--pg-c-border, rgba(41, 37, 36, 0.09));
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      position: relative;
      background: var(--paper);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 15px;
      min-height: 168px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      box-shadow: var(--pg-c-shadow, 0 10px 26px rgba(41, 37, 36, 0.06), 0 1px 2px rgba(41, 37, 36, 0.04));
    }

    .prose {
      margin: 0;
      font-size: 13px;
      line-height: 1.62;
      color: var(--pg-c-ink, #292524);
    }

    .cite {
      font: inherit;
      font-size: 11px;
      font-weight: 600;
      color: var(--ochre);
      background: var(--ochre-soft);
      border: 0;
      border-radius: 6px;
      padding: 1px 5px;
      margin: 0 2px;
      vertical-align: 1px;
      cursor: pointer;
      transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1),
        color 150ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cite:hover,
    .cite[aria-expanded="true"] {
      background: var(--ochre);
      color: #FFFBEB;
    }

    .cite:focus-visible,
    .close-btn:focus-visible {
      outline: 2px solid var(--ochre);
      outline-offset: 2px;
    }

    .hint {
      font-size: 11.5px;
      color: var(--muted);
    }

    .drawer {
      position: absolute;
      background: var(--pg-c-bg, #FFFFFF);
      border-color: var(--border);
      padding: 12px 13px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      box-shadow: 0 -8px 24px rgba(41, 37, 36, 0.10);
      opacity: 0;
      pointer-events: none;
      transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-dir="bottom"] .drawer {
      inset-inline: 0;
      bottom: 0;
      border-top: 1px solid var(--border);
      border-radius: 14px 14px 0 0;
      transform: translateY(100%);
    }

    .card[data-dir="right"] .drawer {
      inset-block: 0;
      right: 0;
      width: 78%;
      border-left: 1px solid var(--border);
      border-radius: 14px 0 0 14px;
      box-shadow: -8px 0 24px rgba(41, 37, 36, 0.10);
      transform: translateX(100%);
    }

    .drawer[data-open="true"] {
      opacity: 1;
      pointer-events: auto;
      transform: translate(0, 0) !important;
    }

    .drawer-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .src-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--pg-c-ink, #1C1917);
      line-height: 1.3;
    }

    .src-domain {
      font-size: 11px;
      color: var(--ochre);
    }

    .close-btn {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 0;
      background: var(--paper-deep);
      color: var(--pg-c-ink-soft, #57534E);
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
    }

    .excerpt {
      margin: 0;
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--pg-c-ink-soft, #57534E);
    }

    .score-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .score-row[hidden] { display: none; }

    .score-track {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      background: var(--paper-deep);
      overflow: hidden;
    }

    .score-fill {
      height: 100%;
      background: var(--ochre);
      border-radius: 999px;
      transition: width 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @media (prefers-reduced-motion: reduce) {
      .drawer, .cite, .score-fill { transition: none; }
    }
  </style>

  <article class="card" data-el="card" data-dir="bottom" part="card">
    <p class="prose">
      Enterprise keys receive 2x burst headroom on sliding 60s windows
      <button type="button" class="cite" data-cite="1" aria-expanded="false">[1]</button>,
      with regional failover under 400ms
      <button type="button" class="cite" data-cite="2" aria-expanded="false">[2]</button>
      and p95 delivery at 124ms
      <button type="button" class="cite" data-cite="3" aria-expanded="false">[3]</button>.
    </p>
    <span class="hint">Hover or click any citation marker to inspect source</span>

    <div class="drawer" data-el="drawer" data-open="false" role="region" aria-label="Citation details">
      <div class="drawer-head">
        <div>
          <div class="src-title" data-el="title"></div>
          <div class="src-domain" data-el="domain"></div>
        </div>
        <button type="button" class="close-btn" data-el="close" aria-label="Close citation">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <p class="excerpt" data-el="excerpt"></p>
      <div class="score-row" data-el="score-row">
        <span>Relevance</span>
        <span class="score-track"><span class="score-fill" data-el="score-fill"></span></span>
        <span data-el="score-val">96%</span>
      </div>
    </div>
  </article>
`;

export class PgCitationDrawer extends HTMLElement {
  static observedAttributes = ['direction', 'show-score'];

  #els = {};
  #activeId = null;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      card: shadow.querySelector('[data-el="card"]'),
      drawer: shadow.querySelector('[data-el="drawer"]'),
      title: shadow.querySelector('[data-el="title"]'),
      domain: shadow.querySelector('[data-el="domain"]'),
      excerpt: shadow.querySelector('[data-el="excerpt"]'),
      scoreRow: shadow.querySelector('[data-el="score-row"]'),
      scoreFill: shadow.querySelector('[data-el="score-fill"]'),
      scoreVal: shadow.querySelector('[data-el="score-val"]'),
      close: shadow.querySelector('[data-el="close"]'),
      cites: [...shadow.querySelectorAll('.cite')]
    };
  }

  get direction() {
    return this.getAttribute('direction') === 'right' ? 'right' : 'bottom';
  }
  set direction(v) { this.setAttribute('direction', v === 'right' ? 'right' : 'bottom'); }

  get showScore() {
    if (!this.hasAttribute('show-score')) return true;
    const raw = this.getAttribute('show-score');
    return raw !== 'false' && raw !== '0';
  }
  set showScore(v) { this.setAttribute('show-score', v ? 'true' : 'false'); }

  connectedCallback() {
    if (!this.#bound) {
      for (const btn of this.#els.cites) {
        const id = Number(btn.dataset.cite);
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.#open(id);
        });
        btn.addEventListener('pointerenter', () => this.#open(id));
      }
      this.#els.close.addEventListener('click', (e) => {
        e.stopPropagation();
        this.#close();
      });
      this.#els.card.addEventListener('click', (e) => {
        if (!this.#els.drawer.contains(e.target) && !e.target.closest('.cite')) {
          this.#close();
        }
      });
      this.#els.card.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.#activeId !== null) {
          e.stopPropagation();
          this.#close();
        }
      });
      this.#bound = true;
    }
    this.#sync();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    this.#sync();
  }

  reset() {
    this.#close();
  }

  #open(id) {
    const src = SOURCES.find((s) => s.id === id) || SOURCES[0];
    this.#activeId = src.id;
    this.#els.title.textContent = `[${src.id}] ${src.title}`;
    this.#els.domain.textContent = src.domain;
    this.#els.excerpt.textContent = src.excerpt;
    this.#els.scoreFill.style.width = `${src.score}%`;
    this.#els.scoreVal.textContent = `${src.score}%`;
    this.#sync();
    this.dispatchEvent(new CustomEvent('pg-citation-open', {
      bubbles: true,
      composed: true,
      detail: src
    }));
  }

  #close() {
    this.#activeId = null;
    this.#sync();
  }

  #sync() {
    this.#els.card.dataset.dir = this.direction;
    this.#els.scoreRow.hidden = !this.showScore;
    const isOpen = this.#activeId !== null;
    this.#els.drawer.dataset.open = String(isOpen);
    for (const btn of this.#els.cites) {
      btn.setAttribute('aria-expanded', String(Number(btn.dataset.cite) === this.#activeId));
    }
  }
}

if (!customElements.get('pg-citation-drawer')) {
  customElements.define('pg-citation-drawer', PgCitationDrawer);
}
