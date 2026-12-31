const DIFF_LINES = [
  { num: 14, kind: 'ctx', text: 'export const rateLimit = {' },
  { num: 15, kind: 'del', text: '  maxRequests: 60,' },
  { num: 15, kind: 'add', text: '  maxRequests: 180,' },
  { num: 16, kind: 'add', text: '  burstWindowSec: 30,' }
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
      --surface: var(--pg-c-surface, #F5F5F3);
      --surface-hover: var(--pg-c-surface-hover, #EAEAE6);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.08));
      --border-strong: var(--pg-c-border-strong, rgba(23, 23, 23, 0.16));
      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-c-muted, #737373);
      --del-bg: var(--pg-c-rose-bg, #FEF2F2);
      --del-ink: var(--pg-c-rose, #B91C1C);
      --add-bg: var(--pg-c-emerald-bg, #ECFDF5);
      --add-ink: var(--pg-c-emerald, #047857);
      --btn-bg: var(--pg-c-btn-bg, #171717);
      --btn-fg: var(--pg-c-btn-fg, #FAFAF8);
      --btn-hover: var(--pg-c-btn-hover, #2C2C2A);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      box-shadow: var(--pg-c-shadow, 0 10px 26px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
      transition: border-color 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-state="applied"] { border-color: rgba(5, 150, 105, 0.28); }
    .card[data-state="rejected"] { border-color: rgba(185, 28, 28, 0.24); }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .file {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .stat {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }

    .stat-add { color: var(--add-ink); font-weight: 600; }
    .stat-del { color: var(--del-ink); font-weight: 600; }

    .diff {
      border-radius: 11px;
      border: 1px solid var(--border);
      overflow: hidden;
      background: var(--surface);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      line-height: 1.5;
    }

    .line {
      display: flex;
      align-items: baseline;
      gap: 8px;
      padding: 3px 9px;
      white-space: pre;
      overflow-x: auto;
      color: var(--muted);
    }

    .card[data-view="Compact"] .line {
      padding: 2px 8px;
      font-size: 10.5px;
    }

    .card[data-view="Compact"] .line[data-kind="ctx"] {
      display: none;
    }

    .card[data-style="tinted"] .line[data-kind="del"] {
      background: var(--del-bg);
      color: var(--del-ink);
    }

    .card[data-style="tinted"] .line[data-kind="add"] {
      background: var(--add-bg);
      color: var(--add-ink);
    }

    .card[data-style="gutter"] .line[data-kind="del"] {
      border-left: 2.5px solid var(--del-ink);
      color: var(--del-ink);
    }

    .card[data-style="gutter"] .line[data-kind="add"] {
      border-left: 2.5px solid var(--add-ink);
      color: var(--add-ink);
    }

    .ln {
      min-width: 18px;
      text-align: right;
      opacity: 0.55;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
      user-select: none;
    }

    .card[data-nums="false"] .ln { display: none; }

    .sign {
      width: 9px;
      flex-shrink: 0;
      font-weight: 600;
    }

    .footer {
      display: flex;
      align-items: center;
      min-height: 32px;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
    }

    .actions[hidden],
    .outcome[hidden] { display: none; }

    button {
      font: inherit;
      cursor: pointer;
      min-height: 31px;
      padding: 0 13px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      border: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: background-color 160ms ease, transform 160ms ease;
    }

    button:active { transform: scale(0.97); }
    button:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }

    .btn-accept {
      flex: 1;
      background: var(--btn-bg);
      color: var(--btn-fg);
      font-weight: 600;
    }

    .btn-accept:hover { background: var(--btn-hover); }

    .btn-reject {
      background: var(--surface);
      color: var(--ink);
    }

    .btn-reject:hover { background: var(--surface-hover); }

    .outcome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      padding: 5px 10px;
      border-radius: 11px;
      background: var(--add-bg);
      color: var(--add-ink);
      font-size: 12px;
      font-weight: 500;
    }

    .card[data-state="rejected"] .outcome {
      background: var(--del-bg);
      color: var(--del-ink);
    }

    .btn-reset {
      min-height: 24px;
      padding: 0 9px;
      font-size: 11px;
      background: var(--bg);
      color: var(--ink);
      border: 1px solid var(--border);
    }

    .btn-reset:hover { border-color: var(--border-strong); }

    @media (prefers-reduced-motion: reduce) {
      .card, button { transition: none; }
    }
  </style>

  <article class="card" data-el="card" data-state="pending" data-view="Unified" data-style="tinted" data-nums="true" part="card">
    <header class="head">
      <span class="file" data-el="file">config/rate-limit.ts</span>
      <span class="stat" aria-label="2 additions, 1 deletion">
        <span class="stat-add">+2</span>
        <span class="stat-del">-1</span>
      </span>
    </header>

    <div class="diff" data-el="diff" role="region" aria-label="Inline diff preview"></div>

    <div class="footer">
      <div class="actions" data-el="actions">
        <button type="button" class="btn-reject" data-el="reject">Reject</button>
        <button type="button" class="btn-accept" data-el="accept">Accept patch</button>
      </div>
      <div class="outcome" data-el="outcome" hidden role="status" aria-live="polite">
        <span data-el="outcome-text">Patch applied</span>
        <button type="button" class="btn-reset" data-el="reset">Reset</button>
      </div>
    </div>
  </article>
`;

export class PgInlineDiffApproval extends HTMLElement {
  static observedAttributes = ['filename', 'view-mode', 'line-style', 'show-line-numbers'];

  #els = {};
  #bound = false;
  #state = 'pending';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      this.#els = {
        card: this.shadowRoot.querySelector('[data-el="card"]'),
        file: this.shadowRoot.querySelector('[data-el="file"]'),
        diff: this.shadowRoot.querySelector('[data-el="diff"]'),
        actions: this.shadowRoot.querySelector('[data-el="actions"]'),
        accept: this.shadowRoot.querySelector('[data-el="accept"]'),
        reject: this.shadowRoot.querySelector('[data-el="reject"]'),
        outcome: this.shadowRoot.querySelector('[data-el="outcome"]'),
        outcomeText: this.shadowRoot.querySelector('[data-el="outcome-text"]'),
        reset: this.shadowRoot.querySelector('[data-el="reset"]')
      };

      this.#renderLines();
      this.#els.accept.addEventListener('click', () => this.#setState('applied'));
      this.#els.reject.addEventListener('click', () => this.#setState('rejected'));
      this.#els.reset.addEventListener('click', () => this.reset());
      this.#bound = true;
    }
    this.#sync();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#sync();
  }

  reset() {
    this.#setState('pending');
  }

  #setState(next) {
    this.#state = next;
    this.#els.card.dataset.state = next;
    const isPending = next === 'pending';
    this.#els.actions.hidden = !isPending;
    this.#els.outcome.hidden = isPending;
    if (next === 'applied') {
      this.#els.outcomeText.textContent = 'Patch applied to file';
    } else if (next === 'rejected') {
      this.#els.outcomeText.textContent = 'Patch discarded';
    }
    this.dispatchEvent(new CustomEvent(`pg-diff-${next}`, {
      detail: { filename: this.#els.file.textContent },
      bubbles: true,
      composed: true
    }));
  }

  #renderLines() {
    this.#els.diff.innerHTML = '';
    for (const item of DIFF_LINES) {
      const row = document.createElement('div');
      row.className = 'line';
      row.dataset.kind = item.kind;

      const ln = document.createElement('span');
      ln.className = 'ln';
      ln.textContent = String(item.num);

      const sign = document.createElement('span');
      sign.className = 'sign';
      sign.textContent = item.kind === 'add' ? '+' : item.kind === 'del' ? '-' : ' ';

      const code = document.createElement('span');
      code.textContent = item.text;

      row.append(ln, sign, code);
      this.#els.diff.append(row);
    }
  }

  #sync() {
    this.#els.file.textContent = this.getAttribute('filename') || 'config/rate-limit.ts';
    this.#els.card.dataset.view = this.getAttribute('view-mode') === 'Compact' ? 'Compact' : 'Unified';
    this.#els.card.dataset.style = this.getAttribute('line-style') === 'gutter' ? 'gutter' : 'tinted';
    this.#els.card.dataset.nums = this.getAttribute('show-line-numbers') === 'false' ? 'false' : 'true';
  }
}

if (!customElements.get('pg-inline-diff-approval')) {
  customElements.define('pg-inline-diff-approval', PgInlineDiffApproval);
}
