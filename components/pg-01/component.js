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
      --card-bg: var(--pg-c-bg, #FFFFFF);
      --surface-soft: var(--pg-c-surface, #F5F5F3);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.07));
      --border-strong: var(--pg-c-border-strong, rgba(23, 23, 23, 0.14));
      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-c-muted, #737373);
      --emerald: var(--pg-c-emerald, #047857);
      --emerald-bg: var(--pg-c-emerald-bg, #ECFDF5);
      --amber: var(--pg-c-amber, #D97706);
      --rose: var(--pg-c-rose, #B91C1C);
      --rose-bg: var(--pg-c-rose-bg, #FEF2F2);
    }

    :host([hidden]) {
      display: none !important;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 15px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
      max-width: 100%;
      box-shadow: var(--pg-c-shadow, 0 10px 28px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
      transition: border-color 220ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-state="approved"] {
      border-color: rgba(4, 120, 87, 0.24);
    }

    .card[data-state="rejected"] {
      border-color: rgba(185, 28, 28, 0.22);
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .identity {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .icon-box {
      width: 30px;
      height: 30px;
      border-radius: 10px;
      background: var(--emerald-bg);
      color: var(--emerald);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: background-color 200ms cubic-bezier(0.22, 1, 0.36, 1),
        color 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-state="rejected"] .icon-box {
      background: var(--rose-bg);
      color: var(--rose);
    }

    .meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 1px;
    }

    .agent {
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .risk {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      color: var(--muted);
    }

    .risk-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--muted);
      flex-shrink: 0;
    }

    .risk[data-risk="low"] .risk-dot { background: var(--emerald); }
    .risk[data-risk="medium"] .risk-dot { background: var(--amber); }
    .risk[data-risk="high"] .risk-dot { background: var(--rose); }

    .state-label {
      font-size: 11.5px;
      font-weight: 500;
      color: var(--muted);
      white-space: nowrap;
      flex-shrink: 0;
    }

    .card[data-state="approved"] .state-label { color: var(--emerald); }
    .card[data-state="rejected"] .state-label { color: var(--rose); }

    .action-title {
      margin: 0;
      font-size: 13.5px;
      font-weight: 500;
      line-height: 1.35;
      color: var(--ink);
    }

    .payload {
      margin: 0;
      padding: 8px 10px;
      background: var(--surface-soft);
      border-radius: 10px;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      font-size: 11px;
      line-height: 1.45;
      color: var(--pg-c-ink-soft, #404040);
      max-width: 100%;
      overflow-x: auto;
      white-space: pre;
      scrollbar-width: thin;
      scrollbar-color: rgba(23, 23, 23, 0.16) transparent;
    }

    .footer {
      display: flex;
      align-items: center;
      min-height: 36px;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
    }

    .actions[hidden],
    .outcome[hidden] {
      display: none;
    }

    button {
      font: inherit;
      cursor: pointer;
      border-radius: 999px;
      min-height: 34px;
      padding: 0 14px;
      font-size: 12.5px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    button:focus-visible {
      outline: 2px solid #171717;
      outline-offset: 2px;
    }

    button:active:not(:disabled) {
      transform: scale(0.98);
    }

    .btn-approve {
      flex: 1;
      background: var(--pg-c-btn-bg, #171717);
      color: var(--pg-c-btn-fg, #FAFAF8);
      border: 0;
      font-weight: 600;
    }

    .btn-approve:hover:not(:disabled) {
      background: var(--pg-c-btn-hover, #2C2C2A);
    }

    .btn-reject {
      background: var(--surface-soft);
      color: var(--ink);
      border: 0;
    }

    .btn-reject:hover:not(:disabled) {
      background: var(--pg-c-surface-hover, #EAEAE6);
    }

    button:disabled {
      opacity: 0.65;
      cursor: wait;
    }

    .outcome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      padding: 6px 10px;
      border-radius: 12px;
      background: var(--emerald-bg);
      animation: fade-in 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-state="rejected"] .outcome {
      background: var(--rose-bg);
    }

    .outcome-text {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--emerald);
      min-width: 0;
    }

    .card[data-state="rejected"] .outcome-text {
      color: var(--rose);
    }

    .outcome-icon {
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }

    .btn-reset {
      background: var(--card-bg);
      color: var(--ink);
      border: 1px solid var(--border);
      min-height: 26px;
      padding: 0 10px;
      font-size: 11.5px;
      flex-shrink: 0;
    }

    .btn-reset:hover {
      border-color: var(--border-strong);
    }

    .spinner {
      width: 13px;
      height: 13px;
      border-radius: 50%;
      border: 2px solid rgba(250, 250, 248, 0.3);
      border-top-color: var(--pg-c-btn-fg, #FAFAF8);
      animation: spin 640ms linear infinite;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @keyframes fade-in {
      from { opacity: 0; transform: translateY(3px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .card, .icon-box, button { transition: none; }
      .outcome, .spinner { animation: none; }
    }
  </style>

  <article class="card" data-state="pending" part="card">
    <div class="header">
      <div class="identity">
        <div class="icon-box" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        </div>
        <div class="meta">
          <span class="agent" data-el="agent">Release Bot</span>
          <span class="risk" data-el="risk" data-risk="medium">
            <span class="risk-dot" aria-hidden="true"></span>
            <span data-el="risk-text">Medium risk</span>
          </span>
        </div>
      </div>
      <span class="state-label" data-el="state-label">Awaiting review</span>
    </div>

    <p class="action-title" data-el="action">Run production migration</p>
    <pre class="payload"><code data-el="command">db.migrate("202612_usage_idx", { env: "prod" })</code></pre>

    <div class="footer">
      <div class="actions" data-el="actions">
        <button type="button" class="btn-approve" data-el="approve">
          <span data-el="approve-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
          <span data-el="approve-label">Approve &amp; Run</span>
        </button>
        <button type="button" class="btn-reject" data-el="reject">Reject</button>
      </div>

      <div class="outcome" data-el="outcome" hidden>
        <span class="outcome-text">
          <span class="outcome-icon" data-el="outcome-icon" aria-hidden="true"></span>
          <span data-el="outcome-message"></span>
        </span>
        <button type="button" class="btn-reset" data-el="reset">Reset</button>
      </div>
    </div>
    <span class="sr-only" role="status" aria-live="polite" data-el="live"></span>
  </article>
`;

const CHECK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
const CROSS_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const SPINNER_HTML = `<span class="spinner" aria-hidden="true"></span>`;

export class PgApprovalCard extends HTMLElement {
  static observedAttributes = ['agent', 'action', 'command', 'risk', 'simulate-delay'];

  #state = 'pending';
  #timer = null;
  #els = {};
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      card: shadow.querySelector('.card'),
      agent: shadow.querySelector('[data-el="agent"]'),
      risk: shadow.querySelector('[data-el="risk"]'),
      riskText: shadow.querySelector('[data-el="risk-text"]'),
      stateLabel: shadow.querySelector('[data-el="state-label"]'),
      action: shadow.querySelector('[data-el="action"]'),
      command: shadow.querySelector('[data-el="command"]'),
      actions: shadow.querySelector('[data-el="actions"]'),
      approve: shadow.querySelector('[data-el="approve"]'),
      approveIcon: shadow.querySelector('[data-el="approve-icon"]'),
      approveLabel: shadow.querySelector('[data-el="approve-label"]'),
      reject: shadow.querySelector('[data-el="reject"]'),
      outcome: shadow.querySelector('[data-el="outcome"]'),
      outcomeIcon: shadow.querySelector('[data-el="outcome-icon"]'),
      outcomeMessage: shadow.querySelector('[data-el="outcome-message"]'),
      reset: shadow.querySelector('[data-el="reset"]'),
      live: shadow.querySelector('[data-el="live"]')
    };
  }

  get agent() { return this.getAttribute('agent') || 'Release Bot'; }
  set agent(v) { this.setAttribute('agent', String(v ?? '')); }

  get action() { return this.getAttribute('action') || 'Run production migration'; }
  set action(v) { this.setAttribute('action', String(v ?? '')); }

  get command() { return this.getAttribute('command') || 'db.migrate("202612_usage_idx", { env: "prod" })'; }
  set command(v) { this.setAttribute('command', String(v ?? '')); }

  get risk() {
    const val = (this.getAttribute('risk') || 'medium').toLowerCase();
    return ['low', 'medium', 'high'].includes(val) ? val : 'medium';
  }
  set risk(v) { this.setAttribute('risk', String(v ?? 'medium')); }

  get simulateDelay() {
    if (!this.hasAttribute('simulate-delay')) return true;
    const raw = this.getAttribute('simulate-delay');
    return raw !== 'false' && raw !== '0';
  }
  set simulateDelay(v) {
    if (v) this.setAttribute('simulate-delay', 'true');
    else this.setAttribute('simulate-delay', 'false');
  }

  get status() { return this.#state; }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.approve.addEventListener('click', this.#onApprove);
      this.#els.reject.addEventListener('click', this.#onReject);
      this.#els.reset.addEventListener('click', this.#onReset);
      this.#bound = true;
    }
    this.#syncContent();
    this.#syncState();
  }

  disconnectedCallback() {
    clearTimeout(this.#timer);
    this.#timer = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this.#syncContent();
  }

  reset() {
    clearTimeout(this.#timer);
    this.#timer = null;
    this.#state = 'pending';
    this.#syncState();
    this.#announce('Approval request reset.');
    this.dispatchEvent(new CustomEvent('pg-reset', {
      bubbles: true,
      composed: true,
      detail: this.#detail()
    }));
  }

  #detail() {
    return {
      agent: this.agent,
      action: this.action,
      command: this.command,
      risk: this.risk
    };
  }

  #onApprove = () => {
    if (this.#state !== 'pending') return;
    const finish = () => {
      this.#state = 'approved';
      this.#syncState();
      this.#announce('Tool execution approved and completed.');
      this.dispatchEvent(new CustomEvent('pg-approve', {
        bubbles: true,
        composed: true,
        detail: this.#detail()
      }));
    };

    if (this.simulateDelay) {
      this.#state = 'executing';
      this.#syncState();
      this.#timer = setTimeout(finish, 420);
    } else {
      finish();
    }
  };

  #onReject = () => {
    if (this.#state !== 'pending') return;
    clearTimeout(this.#timer);
    this.#state = 'rejected';
    this.#syncState();
    this.#announce('Action declined. Agent paused.');
    this.dispatchEvent(new CustomEvent('pg-reject', {
      bubbles: true,
      composed: true,
      detail: this.#detail()
    }));
  };

  #onReset = () => {
    this.reset();
    this.#els.approve.focus();
  };

  #announce(message) {
    this.#els.live.textContent = '';
    requestAnimationFrame(() => {
      this.#els.live.textContent = message;
    });
  }

  #syncContent() {
    this.#els.agent.textContent = this.agent;
    this.#els.action.textContent = this.action;
    this.#els.command.textContent = this.command;
    const risk = this.risk;
    this.#els.risk.dataset.risk = risk;
    this.#els.riskText.textContent = risk === 'high' ? 'High risk' : risk === 'low' ? 'Low risk' : 'Medium risk';
  }

  #syncState() {
    const s = this.#state;
    this.#els.card.dataset.state = s;

    if (s === 'pending') {
      this.#els.stateLabel.textContent = 'Awaiting review';
      this.#els.actions.hidden = false;
      this.#els.outcome.hidden = true;
      this.#els.approve.disabled = false;
      this.#els.reject.disabled = false;
      this.#els.approveIcon.innerHTML = CHECK_SVG;
      this.#els.approveLabel.textContent = 'Approve & Run';
    } else if (s === 'executing') {
      this.#els.stateLabel.textContent = 'Executing...';
      this.#els.actions.hidden = false;
      this.#els.outcome.hidden = true;
      this.#els.approve.disabled = true;
      this.#els.reject.disabled = true;
      this.#els.approveIcon.innerHTML = SPINNER_HTML;
      this.#els.approveLabel.textContent = 'Running...';
    } else if (s === 'approved') {
      this.#els.stateLabel.textContent = 'Approved';
      this.#els.actions.hidden = true;
      this.#els.outcome.hidden = false;
      this.#els.outcomeIcon.innerHTML = CHECK_SVG;
      this.#els.outcomeMessage.textContent = 'Executed cleanly in 140ms';
    } else if (s === 'rejected') {
      this.#els.stateLabel.textContent = 'Declined';
      this.#els.actions.hidden = true;
      this.#els.outcome.hidden = false;
      this.#els.outcomeIcon.innerHTML = CROSS_SVG;
      this.#els.outcomeMessage.textContent = 'Action blocked, agent paused';
    }
  }
}

if (!customElements.get('pg-approval-card')) {
  customElements.define('pg-approval-card', PgApprovalCard);
}
