const PERMS = [
  { id: 'calendar', name: 'Calendar events', desc: 'Read & check free slots' },
  { id: 'files', name: 'Workspace files', desc: 'Read selected docs' },
  { id: 'email', name: 'Draft emails', desc: 'Create unsent drafts' },
  { id: 'contacts', name: 'Team directory', desc: 'Look up teammates' }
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
      --indigo: var(--pg-c-indigo, #4338CA);
      --indigo-soft: var(--pg-c-indigo-bg, #EEF2FF);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.08));
      --muted: var(--pg-c-muted, #737373);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .dialog {
      background: var(--pg-c-bg, #FFFFFF);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--pg-c-shadow, 0 12px 28px rgba(67, 56, 202, 0.08), 0 1px 3px rgba(23, 23, 23, 0.05));
    }

    .head {
      display: flex;
      align-items: center;
      gap: 9px;
    }

    .ico {
      width: 28px;
      height: 28px;
      border-radius: 9px;
      background: var(--indigo-soft);
      color: var(--indigo);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .title {
      font-size: 13px;
      font-weight: 600;
      color: var(--pg-c-ink, #171717);
    }

    .sub {
      font-size: 11.5px;
      color: var(--muted);
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 7px 10px;
      border-radius: 11px;
      background: var(--pg-c-surface, #F8FAFC);
    }

    .row-info {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .row-name {
      font-size: 12px;
      font-weight: 500;
      color: var(--pg-c-ink, #171717);
    }

    .row-desc {
      font-size: 11px;
      color: var(--muted);
    }

    .switch {
      position: relative;
      appearance: none;
      border: 0;
      width: 34px;
      height: 20px;
      border-radius: 999px;
      background: var(--pg-c-surface-hover, #D4D4D8);
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .switch::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #FFFFFF;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .switch[aria-checked="true"] {
      background: var(--indigo);
    }

    .switch[aria-checked="true"]::after {
      transform: translateX(14px);
    }

    .switch:focus-visible,
    .act:focus-visible,
    .btn-reset:focus-visible {
      outline: 2px solid var(--indigo);
      outline-offset: 2px;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .actions[hidden],
    .result[hidden] { display: none; }

    .act {
      font: inherit;
      cursor: pointer;
      min-height: 30px;
      padding: 0 11px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 500;
      border: 0;
      transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .act:active { transform: scale(0.97); }

    .act-primary {
      background: var(--indigo);
      color: #FFFFFF;
    }
    .act-primary:hover { background: #3730A3; }

    .act-soft {
      background: var(--indigo-soft);
      color: var(--indigo);
    }
    .act-soft:hover { background: var(--indigo-soft); opacity: 0.88; }

    .act-deny {
      background: var(--pg-c-surface, #F4F4F5);
      color: var(--pg-c-ink-soft, #52525B);
    }
    .act-deny:hover { background: var(--pg-c-surface-hover, #E4E4E7); }

    .result {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 11px;
      background: var(--indigo-soft);
      font-size: 12px;
      font-weight: 500;
      color: var(--indigo);
    }

    .result[data-denied="true"] {
      background: var(--pg-c-rose-bg, #FEF2F2);
      color: var(--pg-c-rose, #B91C1C);
    }

    .btn-reset {
      font: inherit;
      cursor: pointer;
      min-height: 25px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--pg-c-border-strong, rgba(23, 23, 23, 0.12));
      background: var(--pg-c-bg, #FFFFFF);
      color: var(--pg-c-ink, #171717);
      font-size: 11px;
    }

    @media (prefers-reduced-motion: reduce) {
      .switch, .switch::after, .act { transition: none; }
    }
  </style>

  <section class="dialog" role="dialog" aria-modal="false" aria-label="Permission confirmation" part="card">
    <div class="head">
      <span class="ico" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </span>
      <div>
        <div class="title">Agent requests access</div>
        <div class="sub">Choose permissions to grant</div>
      </div>
    </div>

    <div class="rows" data-el="rows"></div>

    <div class="actions" data-el="actions">
      <button type="button" class="act act-primary" data-choice="once">Allow once</button>
      <button type="button" class="act act-soft" data-choice="always">Always allow</button>
      <button type="button" class="act act-deny" data-choice="deny">Deny</button>
    </div>

    <div class="result" data-el="result" data-denied="false" hidden role="status" aria-live="polite">
      <span data-el="result-msg"></span>
      <button type="button" class="btn-reset" data-el="reset">Reset</button>
    </div>
  </section>
`;

export class PgPermissionDialog extends HTMLElement {
  static observedAttributes = ['permission-count', 'default-enabled'];

  #els = {};
  #toggles = new Map();
  #decision = null;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      rows: shadow.querySelector('[data-el="rows"]'),
      actions: shadow.querySelector('[data-el="actions"]'),
      result: shadow.querySelector('[data-el="result"]'),
      resultMsg: shadow.querySelector('[data-el="result-msg"]'),
      reset: shadow.querySelector('[data-el="reset"]'),
      actionBtns: [...shadow.querySelectorAll('[data-choice]')]
    };
  }

  get permissionCount() {
    const n = Number(this.getAttribute('permission-count'));
    return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 1), 4) : 2;
  }
  set permissionCount(v) { this.setAttribute('permission-count', String(v)); }

  get defaultEnabled() {
    if (!this.hasAttribute('default-enabled')) return true;
    const raw = this.getAttribute('default-enabled');
    return raw !== 'false' && raw !== '0';
  }
  set defaultEnabled(v) { this.setAttribute('default-enabled', v ? 'true' : 'false'); }

  connectedCallback() {
    if (!this.#bound) {
      for (const btn of this.#els.actionBtns) {
        btn.addEventListener('click', () => this.#choose(btn.dataset.choice));
      }
      this.#els.reset.addEventListener('click', () => this.reset());
      this.#bound = true;
    }
    this.reset();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    this.reset();
  }

  reset() {
    this.#decision = null;
    this.#toggles.clear();
    const enabled = this.defaultEnabled;
    PERMS.slice(0, this.permissionCount).forEach((p) => {
      this.#toggles.set(p.id, enabled);
    });
    this.#render();
  }

  #choose(choice) {
    const granted = [...this.#toggles.entries()].filter(([, on]) => on).map(([id]) => id);
    this.#decision = { choice, granted };
    this.#render();
    this.dispatchEvent(new CustomEvent('pg-permission-decision', {
      bubbles: true,
      composed: true,
      detail: this.#decision
    }));
  }

  #render() {
    const items = PERMS.slice(0, this.permissionCount);
    this.#els.rows.innerHTML = '';

    for (const item of items) {
      const on = Boolean(this.#toggles.get(item.id));
      const row = document.createElement('div');
      row.className = 'row';

      const info = document.createElement('div');
      info.className = 'row-info';
      info.innerHTML = `<span class="row-name">${item.name}</span><span class="row-desc">${item.desc}</span>`;

      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'switch';
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', String(on));
      sw.setAttribute('aria-label', `Toggle ${item.name}`);
      sw.disabled = this.#decision !== null;
      sw.addEventListener('click', () => {
        this.#toggles.set(item.id, !this.#toggles.get(item.id));
        this.#render();
      });

      row.append(info, sw);
      this.#els.rows.append(row);
    }

    const done = this.#decision !== null;
    this.#els.actions.hidden = done;
    this.#els.result.hidden = !done;
    if (done) {
      const { choice, granted } = this.#decision;
      const denied = choice === 'deny' || granted.length === 0;
      this.#els.result.dataset.denied = String(denied);
      this.#els.resultMsg.textContent = denied
        ? 'Permission denied'
        : choice === 'always'
          ? `Always allowed (${granted.length} scope${granted.length > 1 ? 's' : ''})`
          : `Allowed once (${granted.length} scope${granted.length > 1 ? 's' : ''})`;
    }
  }
}

if (!customElements.get('pg-permission-dialog')) {
  customElements.define('pg-permission-dialog', PgPermissionDialog);
}
