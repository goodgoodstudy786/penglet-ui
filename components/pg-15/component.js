const REASONING_POOL = [
  { text: 'Parsed schema constraints and foreign key graph', frac: 0.25 },
  { text: 'Compared 3 migration plans for zero-downtime locks', frac: 0.58 },
  { text: 'Verified rollback safety on staging snapshot', frac: 1.0 },
  { text: 'Checked query planner index selectivity', frac: 0.78 },
  { text: 'Validated output format against contract', frac: 0.9 }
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
      --bg: var(--pg-c-bg, #FFFFFF);
      --surface: var(--pg-c-surface, #F4F4F2);
      --surface-hover: var(--pg-c-surface-hover, #EAEAE6);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.08));
      --ink: var(--pg-c-ink, #171717);
      --ink-soft: var(--pg-c-ink-soft, #404040);
      --muted: var(--pg-c-muted, #737373);
      --accent: #FF6B4A;
      --emerald: var(--pg-c-emerald, #059669);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 0;
      box-shadow: var(--pg-c-shadow, 0 10px 26px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .toggle {
      appearance: none;
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      padding: 4px 2px;
      font: inherit;
      color: var(--ink);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      text-align: left;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--emerald);
      flex-shrink: 0;
      transition: background-color 180ms ease;
    }

    .card[data-running="true"] .dot {
      background: var(--accent);
      animation: breathe 950ms ease-in-out infinite;
    }

    .summary {
      font-size: 12.5px;
      font-weight: 500;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .timer {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .timer[hidden] { display: none; }

    .chev {
      color: var(--muted);
      flex-shrink: 0;
      transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-expanded="true"] .chev {
      transform: rotate(180deg);
    }

    .replay {
      appearance: none;
      height: 25px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink);
      font: inherit;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 150ms ease, transform 150ms ease;
    }

    .replay:hover { background: var(--surface-hover); }
    .replay:active { transform: scale(0.96); }

    .body {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-expanded="true"] .body {
      grid-template-rows: 1fr;
    }

    .body-inner {
      overflow: hidden;
    }

    .steps {
      list-style: none;
      margin: 8px 0 2px;
      padding: 8px 0 2px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .step {
      display: flex;
      align-items: baseline;
      gap: 9px;
      font-size: 12px;
      line-height: 1.4;
      color: var(--ink-soft);
      opacity: 1;
      transition: opacity 180ms ease;
    }

    .step[data-pending="true"] {
      opacity: 0.36;
    }

    .ts {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      min-width: 32px;
      flex-shrink: 0;
    }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
      border-radius: 8px;
    }

    @keyframes breathe {
      0%, 100% { opacity: 0.45; transform: scale(0.82); }
      50% { opacity: 1; transform: scale(1.15); }
    }

    @media (prefers-reduced-motion: reduce) {
      .dot { animation: none !important; }
      .body, .chev, .step { transition: none; }
    }
  </style>

  <section class="card" data-el="card" data-expanded="true" data-running="false" part="card">
    <div class="head">
      <button type="button" class="toggle" data-el="toggle" aria-expanded="true">
        <span class="dot" aria-hidden="true"></span>
        <span class="summary" data-el="summary">Thought for</span>
        <span class="timer" data-el="timer">2.4s</span>
        <svg class="chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
      <button type="button" class="replay" data-el="replay">Replay</button>
    </div>

    <div class="body">
      <div class="body-inner">
        <ol class="steps" data-el="steps"></ol>
      </div>
    </div>
  </section>
`;

export class PgThoughtProcessAccordion extends HTMLElement {
  static observedAttributes = ['expanded', 'duration', 'steps', 'show-timer'];

  #els = {};
  #bound = false;
  #expanded = true;
  #running = false;
  #raf = null;
  #startTime = 0;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      this.#els = {
        card: this.shadowRoot.querySelector('[data-el="card"]'),
        toggle: this.shadowRoot.querySelector('[data-el="toggle"]'),
        summary: this.shadowRoot.querySelector('[data-el="summary"]'),
        timer: this.shadowRoot.querySelector('[data-el="timer"]'),
        replay: this.shadowRoot.querySelector('[data-el="replay"]'),
        steps: this.shadowRoot.querySelector('[data-el="steps"]')
      };

      this.#els.toggle.addEventListener('click', () => {
        this.#setExpanded(!this.#expanded);
      });

      this.#els.replay.addEventListener('click', () => this.replay());
      this.#bound = true;
    }
    this.#sync();
  }

  disconnectedCallback() {
    this.#cancelRun();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#sync();
  }

  reset() {
    this.#cancelRun();
    this.#sync();
  }

  replay() {
    this.#cancelRun();
    const totalSec = this.#getDuration();
    const stepCount = this.#getStepCount();
    this.#running = true;
    this.#els.card.dataset.running = 'true';
    this.#els.summary.textContent = 'Thinking...';
    this.#setExpanded(true);
    this.#startTime = performance.now();

    const tick = (now) => {
      const elapsed = Math.min(totalSec, (now - this.#startTime) / 1000);
      this.#els.timer.textContent = `${elapsed.toFixed(1)}s`;
      const doneSteps = Math.max(1, Math.ceil((elapsed / totalSec) * stepCount));
      this.#renderSteps(stepCount, totalSec, doneSteps);

      if (elapsed < totalSec) {
        this.#raf = requestAnimationFrame(tick);
      } else {
        this.#running = false;
        this.#raf = null;
        this.#els.card.dataset.running = 'false';
        this.#els.summary.textContent = this.#showTimer() ? 'Thought for' : 'Thought process';
        this.#els.timer.textContent = `${totalSec.toFixed(1)}s`;
        this.#renderSteps(stepCount, totalSec, stepCount);
        setTimeout(() => {
          if (!this.#running) this.#setExpanded(false);
        }, 280);
      }
    };

    this.#raf = requestAnimationFrame(tick);
  }

  #cancelRun() {
    if (this.#raf) {
      cancelAnimationFrame(this.#raf);
      this.#raf = null;
    }
    this.#running = false;
  }

  #getDuration() {
    const n = Number(this.getAttribute('duration'));
    return Number.isFinite(n) && n >= 0.6 ? Math.min(10, n) : 2.4;
  }

  #getStepCount() {
    const n = Number(this.getAttribute('steps'));
    return Number.isFinite(n) ? Math.max(2, Math.min(5, Math.round(n))) : 3;
  }

  #showTimer() {
    return this.getAttribute('show-timer') !== 'false';
  }

  #setExpanded(val) {
    this.#expanded = Boolean(val);
    this.#els.card.dataset.expanded = String(this.#expanded);
    this.#els.toggle.setAttribute('aria-expanded', String(this.#expanded));
  }

  #renderSteps(count, totalSec, completedCount) {
    const items = REASONING_POOL.slice(0, count);
    this.#els.steps.innerHTML = '';
    items.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'step';
      li.dataset.pending = String(idx >= completedCount);

      const ts = document.createElement('span');
      ts.className = 'ts';
      const stamp = ((idx + 1) / count) * totalSec;
      ts.textContent = `${stamp.toFixed(1)}s`;

      const txt = document.createElement('span');
      txt.textContent = item.text;

      li.append(ts, txt);
      this.#els.steps.append(li);
    });
  }

  #sync() {
    this.#cancelRun();
    const totalSec = this.#getDuration();
    const count = this.#getStepCount();
    const showTimer = this.#showTimer();
    this.#els.card.dataset.running = 'false';
    this.#els.timer.hidden = !showTimer;
    this.#els.timer.textContent = `${totalSec.toFixed(1)}s`;
    this.#els.summary.textContent = showTimer ? 'Thought for' : 'Thought process';
    this.#setExpanded(this.getAttribute('expanded') !== 'false');
    this.#renderSteps(count, totalSec, count);
  }
}

if (!customElements.get('pg-thought-process-accordion')) {
  customElements.define('pg-thought-process-accordion', PgThoughtProcessAccordion);
}
