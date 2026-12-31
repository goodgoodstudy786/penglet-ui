const WINDOW_K = 128;
const WEIGHTS = [
  { key: 'system', label: 'System prompt', ratio: 0.14 },
  { key: 'history', label: 'Conversation', ratio: 0.40 },
  { key: 'files', label: 'Files', ratio: 0.26 },
  { key: 'tools', label: 'Tool outputs', ratio: 0.20 }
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
      color: var(--pg-c-ink, #171717);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.08));
      --muted: var(--pg-c-muted, #737373);
      --s1: var(--pg-c-seg-1, #1E293B);
      --s2: var(--pg-c-seg-2, #475569);
      --s3: var(--pg-c-seg-3, #64748B);
      --s4: var(--pg-c-seg-4, #94A3B8);
      --danger: var(--pg-c-rose, #DC2626);
      --danger-bg: var(--pg-c-rose-card, #FEF2F2);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      background: var(--pg-c-bg, #FFFFFF);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 14px 15px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      box-shadow: var(--pg-c-shadow, 0 10px 26px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
      transition: border-color 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-warn="true"] {
      border-color: rgba(220, 38, 38, 0.28);
    }

    .head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .title {
      font-size: 13px;
      font-weight: 600;
      color: var(--pg-c-ink, #171717);
    }

    .readout {
      font-size: 12px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .card[data-warn="true"] .readout {
      color: var(--danger);
      font-weight: 600;
    }

    .bar {
      width: 100%;
      height: 14px;
      border-radius: 999px;
      background: var(--pg-c-surface, #F1F5F9);
      padding: 2px;
      display: flex;
      gap: 2px;
      overflow: hidden;
    }

    .seg {
      appearance: none;
      border: 0;
      padding: 0;
      height: 100%;
      border-radius: 999px;
      cursor: pointer;
      min-width: 0;
      transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .seg:focus-visible { outline: 2px solid #171717; outline-offset: 1px; }
    .seg:hover { opacity: 0.82; }

    .seg-0 { background: var(--s1); }
    .seg-1 { background: var(--s2); }
    .seg-2 { background: var(--s3); }
    .seg-3 { background: var(--s4); }

    .card[data-warn="true"] .seg-3 {
      background: var(--danger);
    }

    .hover-info {
      font-size: 11.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      min-height: 16px;
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 12px;
      font-size: 11px;
      color: var(--muted);
    }

    .legend[hidden] { display: none; }

    .leg {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }

    .dot-0 { background: var(--s1); }
    .dot-1 { background: var(--s2); }
    .dot-2 { background: var(--s3); }
    .dot-3 { background: var(--s4); }
    .card[data-warn="true"] .dot-3 { background: var(--danger); }

    .warn-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      border-radius: 11px;
      background: var(--danger-bg);
      font-size: 11.5px;
      color: var(--danger);
    }

    .warn-bar[hidden] { display: none; }

    .btn-compress {
      font: inherit;
      cursor: pointer;
      min-height: 26px;
      padding: 0 11px;
      border-radius: 999px;
      border: 0;
      background: var(--pg-c-btn-bg, #171717);
      color: var(--pg-c-btn-fg, #FFFFFF);
      font-size: 11px;
      font-weight: 500;
      flex-shrink: 0;
      transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn-compress:hover { background: #334155; }
    .btn-compress:active { transform: scale(0.97); }
    .btn-compress:focus-visible { outline: 2px solid #171717; outline-offset: 2px; }

    @media (prefers-reduced-motion: reduce) {
      .card, .seg, .btn-compress { transition: none; }
    }
  </style>

  <article class="card" data-el="card" data-warn="false" part="card">
    <div class="head">
      <span class="title">Context window</span>
      <span class="readout" data-el="readout">113k / 128k (88%)</span>
    </div>

    <div class="bar" data-el="bar" role="group" aria-label="Context usage segments">
      <button type="button" class="seg seg-0" data-seg="0"></button>
      <button type="button" class="seg seg-1" data-seg="1"></button>
      <button type="button" class="seg seg-2" data-seg="2"></button>
      <button type="button" class="seg seg-3" data-seg="3"></button>
    </div>

    <div class="hover-info" data-el="hover-info">Hover a segment to inspect token count</div>

    <div class="legend" data-el="legend">
      <span class="leg"><span class="dot dot-0" aria-hidden="true"></span>System</span>
      <span class="leg"><span class="dot dot-1" aria-hidden="true"></span>History</span>
      <span class="leg"><span class="dot dot-2" aria-hidden="true"></span>Files</span>
      <span class="leg"><span class="dot dot-3" aria-hidden="true"></span>Tools</span>
    </div>

    <div class="warn-bar" data-el="warn-bar" hidden role="status" aria-live="polite">
      <span>Near limit, compression recommended</span>
      <button type="button" class="btn-compress" data-el="compress">Compress</button>
    </div>
  </article>
`;

export class PgContextUsageBar extends HTMLElement {
  static observedAttributes = ['usage-percent', 'show-legend'];

  #els = {};
  #pct = 88;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      card: shadow.querySelector('[data-el="card"]'),
      readout: shadow.querySelector('[data-el="readout"]'),
      segs: [...shadow.querySelectorAll('.seg')],
      hoverInfo: shadow.querySelector('[data-el="hover-info"]'),
      legend: shadow.querySelector('[data-el="legend"]'),
      warnBar: shadow.querySelector('[data-el="warn-bar"]'),
      compress: shadow.querySelector('[data-el="compress"]')
    };
  }

  get usagePercent() {
    const n = Number(this.getAttribute('usage-percent'));
    return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 10), 100) : 88;
  }
  set usagePercent(v) { this.setAttribute('usage-percent', String(v)); }

  get showLegend() {
    if (!this.hasAttribute('show-legend')) return true;
    const raw = this.getAttribute('show-legend');
    return raw !== 'false' && raw !== '0';
  }
  set showLegend(v) { this.setAttribute('show-legend', v ? 'true' : 'false'); }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.segs.forEach((seg, idx) => {
        const inspect = () => {
          const totalK = Math.round((this.#pct / 100) * WINDOW_K);
          const partK = Math.max(1, Math.round(totalK * WEIGHTS[idx].ratio));
          this.#els.hoverInfo.textContent = `${WEIGHTS[idx].label}: ${partK}k tokens (${Math.round(WEIGHTS[idx].ratio * this.#pct)}%)`;
        };
        const clear = () => {
          this.#els.hoverInfo.textContent = 'Hover a segment to inspect token count';
        };
        seg.addEventListener('pointerenter', inspect);
        seg.addEventListener('focus', inspect);
        seg.addEventListener('pointerleave', clear);
        seg.addEventListener('blur', clear);
      });

      this.#els.compress.addEventListener('click', () => {
        this.#pct = 52;
        if (this.getAttribute('usage-percent') !== '52') {
          this.setAttribute('usage-percent', '52');
        }
        this.#render();
        this.#els.hoverInfo.textContent = 'Compressed conversation & tool outputs to safe range';
        this.dispatchEvent(new CustomEvent('pg-context-compress', {
          bubbles: true,
          composed: true,
          detail: { percent: this.#pct, param: 'usage-percent', value: this.#pct }
        }));
      });
      this.#bound = true;
    }
    this.#pct = this.usagePercent;
    this.#render();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'usage-percent') this.#pct = this.usagePercent;
    this.#render();
  }

  reset() {
    this.#pct = this.usagePercent;
    this.#els.hoverInfo.textContent = 'Hover a segment to inspect token count';
    this.#render();
  }

  #render() {
    const totalK = Math.round((this.#pct / 100) * WINDOW_K);
    const warn = this.#pct >= 85;
    this.#els.card.dataset.warn = String(warn);
    this.#els.readout.textContent = `${totalK}k / ${WINDOW_K}k (${this.#pct}%)`;
    this.#els.legend.hidden = !this.showLegend;
    this.#els.warnBar.hidden = !warn;

    this.#els.segs.forEach((seg, idx) => {
      const w = (this.#pct * WEIGHTS[idx].ratio).toFixed(1);
      const partK = Math.max(1, Math.round(totalK * WEIGHTS[idx].ratio));
      seg.style.width = `${w}%`;
      seg.setAttribute('aria-label', `${WEIGHTS[idx].label}: ${partK}k tokens`);
    });
  }
}

if (!customElements.get('pg-context-usage-bar')) {
  customElements.define('pg-context-usage-bar', PgContextUsageBar);
}
