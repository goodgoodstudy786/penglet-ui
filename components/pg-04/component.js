const STEPS = [
  { name: 'search_web', summary: 'Found 4 API reference docs for rate limits' },
  { name: 'read_file', summary: 'Loaded src/gateway/limiter.ts (184 lines)' },
  { name: 'run_tests', summary: '12 passed, 0 failed in suite limiter.spec' }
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
      color: var(--pg-c-ink, #1E293B);
      --bg: var(--pg-c-bg, #FFFFFF);
      --slate-soft: var(--pg-c-surface, #F1F5F9);
      --slate-ink: var(--pg-c-ink-soft, #334155);
      --muted: var(--pg-c-muted, #64748B);
      --border: var(--pg-c-border, rgba(30, 41, 59, 0.08));
      --green: var(--pg-c-emerald, #059669);
      --green-bg: var(--pg-c-emerald-bg, #ECFDF5);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      box-shadow: var(--pg-c-shadow, 0 10px 26px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04));
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .head-left {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .title {
      font-size: 13px;
      font-weight: 600;
      color: var(--pg-c-ink, #0F172A);
    }

    .total {
      font-size: 11.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .card[data-done="true"] .total {
      color: var(--green);
      font-weight: 500;
    }

    .btn {
      font: inherit;
      cursor: pointer;
      min-height: 28px;
      padding: 0 12px;
      border-radius: 999px;
      border: 0;
      background: var(--pg-c-btn-bg, #1E293B);
      color: var(--pg-c-btn-fg, #FFFFFF);
      font-size: 11.5px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn:hover { background: var(--pg-c-btn-hover, #334155); }
    .btn:active { transform: scale(0.97); }
    .btn:focus-visible { outline: 2px solid #0F172A; outline-offset: 2px; }

    .list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .step {
      padding: 7px 10px;
      border-radius: 11px;
      background: var(--slate-soft);
      display: flex;
      flex-direction: column;
      gap: 3px;
      transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .step[data-state="done"] {
      background: var(--green-bg);
    }

    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .left {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .ico {
      width: 15px;
      height: 15px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      border: 1.5px solid #94A3B8;
    }

    .spinner {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1.8px solid rgba(51, 65, 85, 0.2);
      border-top-color: var(--slate-ink);
      animation: spin 620ms linear infinite;
    }

    .name {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
      font-weight: 500;
      color: var(--pg-c-ink, #0F172A);
    }

    .step[data-state="waiting"] .name { color: var(--muted); }

    .ms {
      font-size: 11px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }

    .step[data-state="done"] .ms { color: var(--green); }

    .summary {
      padding-left: 22px;
      font-size: 11.5px;
      line-height: 1.35;
      color: #475569;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      animation: fade-in 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .summary[hidden] { display: none; }

    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(2px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner, .summary { animation: none; }
      .step, .btn { transition: none; }
    }
  </style>

  <article class="card" data-el="card" data-done="false" part="card">
    <div class="head">
      <div class="head-left">
        <span class="title">Tool trace</span>
        <span class="total" data-el="total" role="status" aria-live="polite">Ready</span>
      </div>
      <button type="button" class="btn" data-el="btn">Run</button>
    </div>
    <ul class="list" data-el="list"></ul>
  </article>
`;

const CHECK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

export class PgToolCallSteps extends HTMLElement {
  static observedAttributes = ['speed', 'show-summary'];

  #els = {};
  #states = STEPS.map(() => ({ status: 'waiting', ms: 0 }));
  #timers = [];
  #ticker = null;
  #runningIdx = -1;
  #stepStart = 0;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      card: shadow.querySelector('[data-el="card"]'),
      total: shadow.querySelector('[data-el="total"]'),
      btn: shadow.querySelector('[data-el="btn"]'),
      list: shadow.querySelector('[data-el="list"]')
    };
  }

  get speed() {
    const n = Number(this.getAttribute('speed'));
    return Number.isFinite(n) && n >= 200 ? Math.min(n, 2000) : 600;
  }
  set speed(v) { this.setAttribute('speed', String(v)); }

  get showSummary() {
    if (!this.hasAttribute('show-summary')) return true;
    const raw = this.getAttribute('show-summary');
    return raw !== 'false' && raw !== '0';
  }
  set showSummary(v) { this.setAttribute('show-summary', v ? 'true' : 'false'); }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.btn.addEventListener('click', () => this.run());
      this.#bound = true;
    }
    this.#render();
  }

  disconnectedCallback() {
    this.#clear();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    this.#render();
  }

  reset() {
    this.#clear();
    this.#runningIdx = -1;
    this.#states = STEPS.map(() => ({ status: 'waiting', ms: 0 }));
    this.#render();
  }

  run() {
    this.#clear();
    this.#states = STEPS.map(() => ({ status: 'waiting', ms: 0 }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reduced ? Math.min(this.speed, 160) : this.speed;

    const startStep = (idx) => {
      this.#runningIdx = idx;
      this.#stepStart = performance.now();
      this.#states[idx] = { status: 'running', ms: 0 };
      this.#render();

      clearInterval(this.#ticker);
      this.#ticker = setInterval(() => {
        if (this.#runningIdx !== idx) return;
        this.#states[idx].ms = Math.round(performance.now() - this.#stepStart);
        const msEl = this.#els.list.querySelector(`[data-ms="${idx}"]`);
        if (msEl) msEl.textContent = `${this.#states[idx].ms}ms`;
      }, 60);

      const t = setTimeout(() => {
        clearInterval(this.#ticker);
        const finalMs = Math.max(120, Math.round(dur * (0.72 + idx * 0.14)));
        this.#states[idx] = { status: 'done', ms: finalMs };
        if (idx + 1 < STEPS.length) {
          startStep(idx + 1);
        } else {
          this.#runningIdx = -1;
          this.#render();
          this.dispatchEvent(new CustomEvent('pg-tool-complete', {
            bubbles: true,
            composed: true,
            detail: { totalMs: this.#states.reduce((a, b) => a + b.ms, 0) }
          }));
        }
      }, dur);
      this.#timers.push(t);
    };

    startStep(0);
  }

  #clear() {
    for (const t of this.#timers) clearTimeout(t);
    this.#timers = [];
    clearInterval(this.#ticker);
    this.#ticker = null;
  }

  #render() {
    const doneCount = this.#states.filter((s) => s.status === 'done').length;
    const allDone = doneCount === STEPS.length;
    const isRunning = this.#runningIdx >= 0;

    this.#els.card.dataset.done = String(allDone);
    if (allDone) {
      const totalMs = this.#states.reduce((acc, s) => acc + s.ms, 0);
      this.#els.total.textContent = `Done · ${(totalMs / 1000).toFixed(2)}s`;
      this.#els.btn.textContent = 'Replay';
    } else if (isRunning) {
      this.#els.total.textContent = `Step ${this.#runningIdx + 1} / ${STEPS.length}`;
      this.#els.btn.textContent = 'Restart';
    } else {
      this.#els.total.textContent = '3 tools queued';
      this.#els.btn.textContent = 'Run';
    }

    this.#els.list.innerHTML = '';
    STEPS.forEach((step, idx) => {
      const st = this.#states[idx];
      const li = document.createElement('li');
      li.className = 'step';
      li.dataset.state = st.status;

      const row = document.createElement('div');
      row.className = 'row';

      const left = document.createElement('span');
      left.className = 'left';

      const ico = document.createElement('span');
      ico.className = 'ico';
      ico.innerHTML = st.status === 'done'
        ? CHECK_SVG
        : st.status === 'running'
          ? '<span class="spinner" aria-hidden="true"></span>'
          : '<span class="dot" aria-hidden="true"></span>';

      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = step.name;

      left.append(ico, name);

      const ms = document.createElement('span');
      ms.className = 'ms';
      ms.dataset.ms = String(idx);
      ms.textContent = st.status === 'waiting' ? 'wait' : `${st.ms}ms`;

      row.append(left, ms);
      li.append(row);

      if (st.status === 'done' && this.showSummary) {
        const sum = document.createElement('div');
        sum.className = 'summary';
        sum.textContent = step.summary;
        li.append(sum);
      }

      this.#els.list.append(li);
    });
  }
}

if (!customElements.get('pg-tool-call-steps')) {
  customElements.define('pg-tool-call-steps', PgToolCallSteps);
}
