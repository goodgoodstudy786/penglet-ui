const ERRORS = {
  'rate-limit': {
    code: '429 Rate Limit',
    initial: 'Primary key exceeded 60 req/min on /v1/responses.',
    followUp: 'Backup key still cooling down. Try once more to switch region.'
  },
  timeout: {
    code: '504 Gateway Timeout',
    initial: 'Upstream inference timed out after 15.0s.',
    followUp: 'Edge worker restarted cleanly. Retry now to resume request.'
  },
  'upstream-503': {
    code: '503 Service Unavailable',
    initial: 'Model shard us-east-2 temporarily overloaded.',
    followUp: 'Failover shard eu-west-1 is now healthy for retry.'
  }
};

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
      color: var(--pg-c-rose, #7F1D1D);
      --red-bg: var(--pg-c-rose-card, #FEF2F2);
      --red-border: var(--pg-c-rose-border, rgba(220, 38, 38, 0.16));
      --red-ink: var(--pg-c-rose, #991B1B);
      --red-accent: #DC2626;
      --green-bg: var(--pg-c-emerald-bg, #ECFDF5);
      --green-border: rgba(5, 150, 105, 0.28);
      --green-ink: var(--pg-c-emerald, #065F46);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      background: var(--red-bg);
      border: 1px solid var(--red-border);
      border-radius: 18px;
      padding: 15px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--pg-c-shadow, 0 10px 24px rgba(153, 27, 27, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
      transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card[data-state="success"] {
      background: var(--green-bg);
      border-color: var(--green-border);
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .title-row {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 13px;
      font-weight: 600;
      color: var(--red-ink);
    }

    .card[data-state="success"] .title-row {
      color: var(--green-ink);
    }

    .attempts {
      font-size: 11.5px;
      color: var(--red-ink);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .card[data-state="success"] .attempts {
      color: var(--green-ink);
    }

    .reason {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--pg-c-ink-soft, #991B1B);
    }

    .card[data-state="success"] .reason {
      color: var(--green-ink);
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    button {
      font: inherit;
      cursor: pointer;
      min-height: 32px;
      padding: 0 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    button:active:not(:disabled) { transform: scale(0.97); }
    button:focus-visible { outline: 2px solid #171717; outline-offset: 2px; }

    .btn-retry {
      border: 0;
      background: var(--red-accent);
      color: #FFFFFF;
    }

    .btn-retry:hover:not(:disabled) { background: #B91C1C; }
    .btn-retry:disabled { opacity: 0.72; cursor: wait; }
    .btn-retry[hidden] { display: none; }

    .btn-reset {
      border: 1px solid var(--pg-c-border-strong, rgba(23, 23, 23, 0.12));
      background: var(--pg-c-bg, #FFFFFF);
      color: var(--pg-c-ink, #171717);
    }

    .btn-reset:hover { background: var(--pg-c-surface-hover, #F8FAFC); }

    .spinner {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.35);
      border-top-color: #FFFFFF;
      animation: spin 620ms linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    @media (prefers-reduced-motion: reduce) {
      .spinner { animation: none; }
      .card, button { transition: none; }
    }
  </style>

  <article class="card" data-el="card" data-state="failed" part="card">
    <div class="head">
      <span class="title-row">
        <span data-el="ico" aria-hidden="true"></span>
        <span data-el="code">429 Rate Limit</span>
      </span>
      <span class="attempts" data-el="attempts">Retries: 0</span>
    </div>

    <p class="reason" data-el="reason" role="status" aria-live="polite"></p>

    <div class="actions">
      <button type="button" class="btn-retry" data-el="retry">
        <span data-el="retry-ico" aria-hidden="true"></span>
        <span data-el="retry-label">Retry</span>
      </button>
      <button type="button" class="btn-reset" data-el="reset">Reset</button>
    </div>
  </article>
`;

const ERR_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
const OK_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

export class PgRetryCard extends HTMLElement {
  static observedAttributes = ['attempts-to-succeed', 'error-type'];

  #els = {};
  #state = 'failed'; // failed | retrying | success
  #tries = 0;
  #timer = null;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      card: shadow.querySelector('[data-el="card"]'),
      ico: shadow.querySelector('[data-el="ico"]'),
      code: shadow.querySelector('[data-el="code"]'),
      attempts: shadow.querySelector('[data-el="attempts"]'),
      reason: shadow.querySelector('[data-el="reason"]'),
      retry: shadow.querySelector('[data-el="retry"]'),
      retryIco: shadow.querySelector('[data-el="retry-ico"]'),
      retryLabel: shadow.querySelector('[data-el="retry-label"]'),
      reset: shadow.querySelector('[data-el="reset"]')
    };
  }

  get attemptsToSucceed() {
    const n = Number(this.getAttribute('attempts-to-succeed'));
    return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 1), 3) : 2;
  }
  set attemptsToSucceed(v) { this.setAttribute('attempts-to-succeed', String(v)); }

  get errorType() {
    const t = this.getAttribute('error-type') || 'rate-limit';
    return t in ERRORS ? t : 'rate-limit';
  }
  set errorType(v) { this.setAttribute('error-type', String(v ?? 'rate-limit')); }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.retry.addEventListener('click', this.#onRetry);
      this.#els.reset.addEventListener('click', () => {
        this.reset();
        this.#els.retry.focus();
      });
      this.#bound = true;
    }
    this.#sync();
  }

  disconnectedCallback() {
    clearTimeout(this.#timer);
    this.#timer = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    this.reset();
  }

  reset() {
    clearTimeout(this.#timer);
    this.#timer = null;
    this.#state = 'failed';
    this.#tries = 0;
    this.#sync();
  }

  #onRetry = () => {
    if (this.#state !== 'failed') return;
    this.#state = 'retrying';
    this.#tries += 1;
    this.#sync();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.#timer = setTimeout(() => {
      if (this.#tries >= this.attemptsToSucceed) {
        this.#state = 'success';
      } else {
        this.#state = 'failed';
      }
      this.#sync();
      this.dispatchEvent(new CustomEvent('pg-retry-result', {
        bubbles: true,
        composed: true,
        detail: { attempts: this.#tries, recovered: this.#state === 'success' }
      }));
    }, reduced ? 140 : 480);
  };

  #sync() {
    const err = ERRORS[this.errorType];
    this.#els.card.dataset.state = this.#state;

    if (this.#state === 'success') {
      this.#els.ico.innerHTML = OK_SVG;
      this.#els.code.textContent = '200 OK · Recovered';
      this.#els.attempts.textContent = `Succeeded on try ${this.#tries}`;
      this.#els.reason.textContent = 'Request completed cleanly on failover pool.';
      this.#els.retry.hidden = true;
    } else if (this.#state === 'retrying') {
      this.#els.ico.innerHTML = ERR_SVG;
      this.#els.code.textContent = err.code;
      this.#els.attempts.textContent = `Retrying (${this.#tries}/${this.attemptsToSucceed})...`;
      this.#els.reason.textContent = 'Reconnecting to healthy upstream region...';
      this.#els.retry.hidden = false;
      this.#els.retry.disabled = true;
      this.#els.retryIco.innerHTML = '<span class="spinner" aria-hidden="true"></span>';
      this.#els.retryLabel.textContent = 'Retrying...';
    } else {
      this.#els.ico.innerHTML = ERR_SVG;
      this.#els.code.textContent = err.code;
      this.#els.attempts.textContent = `Retries: ${this.#tries}`;
      this.#els.reason.textContent = this.#tries > 0 ? err.followUp : err.initial;
      this.#els.retry.hidden = false;
      this.#els.retry.disabled = false;
      this.#els.retryIco.innerHTML = '';
      this.#els.retryLabel.textContent = 'Retry';
    }
  }
}

if (!customElements.get('pg-retry-card')) {
  customElements.define('pg-retry-card', PgRetryCard);
}
