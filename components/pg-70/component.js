const TONE_COPY = {
  danger: {
    title: 'Delete project?',
    desc: 'All files and history will be removed.',
    confirm: 'Delete',
    done: 'Deleted'
  },
  amber: {
    title: 'Archive workspace?',
    desc: 'Members will lose write access immediately.',
    confirm: 'Archive',
    done: 'Archived'
  },
  neutral: {
    title: 'Reset layout?',
    desc: 'Panels will return to factory defaults.',
    confirm: 'Reset',
    done: 'Reset done'
  }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 300px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 8px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Sculpted Confirm Dialog Card (276px) */
    .dialog-card {
      width: 276px;
      padding: 16px;
      border-radius: 20px;
      display: flex;
      flex-direction: column;
      gap: 13px;
      background: var(--pg-tcd-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-tcd-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-tcd-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-tcd-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-tcd-shadow, 0 4px 10px rgba(23, 23, 23, 0.06), 0 22px 42px -14px rgba(23, 23, 23, 0.18));
      transform-origin: center;
      animation: tcd-enter 260ms cubic-bezier(0.34, 1.38, 0.64, 1) both;
      transition: transform 200ms cubic-bezier(0.34, 1.48, 0.64, 1), opacity 180ms ease;
    }

    @keyframes tcd-enter {
      0% { opacity: 0.4; transform: scale(0.94); }
      100% { opacity: 1; transform: scale(1); }
    }

    .dialog-card.is-cancel-nudge {
      animation: tcd-nudge 220ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    @keyframes tcd-nudge {
      0% { transform: scale(1); }
      45% { transform: scale(0.972); }
      100% { transform: scale(1); }
    }

    .root[data-state='confirmed'] .dialog-card {
      display: none;
    }

    .head {
      display: flex;
      align-items: flex-start;
      gap: 11px;
    }

    .icon-badge {
      flex: 0 0 34px;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--pg-tcd-danger-soft, rgba(217, 56, 46, 0.1));
      color: var(--pg-tcd-danger-ink, #D9382E);
      border: 1px solid var(--pg-tcd-danger-ring, rgba(217, 56, 46, 0.16));
      transition: background 180ms ease, color 180ms ease, border-color 180ms ease;
    }

    .root[data-tone='amber'] .icon-badge {
      background: var(--pg-tcd-amber-soft, rgba(253, 109, 32, 0.12));
      color: #FD6D20;
      border-color: rgba(253, 109, 32, 0.22);
    }

    .root[data-tone='neutral'] .icon-badge {
      background: var(--pg-tcd-neutral-soft, rgba(23, 23, 23, 0.065));
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-tcd-border, rgba(23, 23, 23, 0.1));
    }

    .copy {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      padding-top: 1px;
    }

    .title {
      margin: 0;
      font-size: 0.875rem;
      font-weight: 660;
      letter-spacing: -0.018em;
      line-height: 1.22;
      color: var(--pg-c-ink, #171717);
    }

    .desc {
      margin: 0;
      font-size: 0.7375rem;
      line-height: 1.42;
      color: var(--pg-tcd-muted, #6E6B64);
    }

    /* Optional Compact Confirmation Check Row */
    .check-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 9px;
      border-radius: 10px;
      background: var(--pg-tcd-check-bg, #F4F2ED);
      border: 1px solid var(--pg-tcd-check-border, rgba(23, 23, 23, 0.065));
      cursor: pointer;
      transition: border-color 160ms ease, background 160ms ease;
    }

    .check-row:hover {
      border-color: var(--pg-tcd-border-strong, rgba(23, 23, 23, 0.16));
    }

    .root[data-require-check='false'] .check-row {
      display: none;
    }

    .check-input {
      position: absolute;
      opacity: 0;
      width: 1px;
      height: 1px;
      pointer-events: none;
    }

    .check-box {
      width: 15px;
      height: 15px;
      flex: 0 0 15px;
      border-radius: 5px;
      border: 1.5px solid var(--pg-tcd-box-border, rgba(23, 23, 23, 0.24));
      background: var(--pg-tcd-box-bg, #FFFFFF);
      display: grid;
      place-items: center;
      color: #FFFFFF;
      transition:
        background 160ms ease,
        border-color 160ms ease,
        transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .check-box svg {
      width: 9px;
      height: 9px;
      opacity: 0;
      transform: scale(0.5);
      transition: opacity 140ms ease, transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .check-input:checked + .check-box {
      background: #FD6D20;
      border-color: #FD6D20;
      transform: scale(1.04);
    }

    .check-input:checked + .check-box svg {
      opacity: 1;
      transform: scale(1);
    }

    .check-input:focus-visible + .check-box {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .check-text {
      font-size: 0.6875rem;
      font-weight: 540;
      color: var(--pg-tcd-check-fg, #52504B);
    }

    /* Action Buttons */
    .actions {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .btn {
      appearance: none;
      position: relative;
      height: 36px;
      padding: 0 12px;
      border-radius: 12px;
      font-family: inherit;
      font-size: 0.78125rem;
      font-weight: 620;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      transition:
        transform 160ms cubic-bezier(0.34, 1.48, 0.64, 1),
        background 180ms ease,
        border-color 180ms ease,
        box-shadow 180ms ease,
        opacity 180ms ease;
    }

    .btn:active:not(:disabled) {
      transform: scale(0.95);
    }

    .btn:focus-visible,
    .undo-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .btn-cancel {
      background: var(--pg-tcd-cancel-bg, linear-gradient(180deg, #FFFFFF 0%, #F3F1EC 100%));
      border: 1px solid var(--pg-tcd-cancel-border, rgba(23, 23, 23, 0.1));
      color: var(--pg-tcd-cancel-fg, #3F3D39);
      box-shadow:
        inset 0 1px 0 var(--pg-tcd-spec, rgba(255, 255, 255, 0.94)),
        0 1px 3px rgba(23, 23, 23, 0.05);
    }

    .btn-cancel:hover {
      border-color: var(--pg-tcd-border-strong, rgba(23, 23, 23, 0.2));
      color: var(--pg-c-ink, #171717);
    }

    .btn-confirm {
      border: 1px solid transparent;
      background: #D9382E;
      color: #FFFDFB;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        0 4px 12px -4px rgba(217, 56, 46, 0.45);
    }

    .btn-confirm:hover:not(:disabled) {
      background: #C43027;
    }

    .root[data-tone='amber'] .btn-confirm {
      background: #FD6D20;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.26),
        0 4px 12px -4px rgba(253, 109, 32, 0.48);
    }

    .root[data-tone='amber'] .btn-confirm:hover:not(:disabled) {
      background: #EB5E14;
    }

    .root[data-tone='neutral'] .btn-confirm {
      background: var(--pg-tcd-neutral-btn-bg, #171819);
      color: var(--pg-tcd-neutral-btn-fg, #FAF9F6);
      box-shadow:
        inset 0 1px 0 var(--pg-tcd-neutral-btn-spec, rgba(255, 255, 255, 0.16)),
        0 4px 12px -4px rgba(23, 23, 23, 0.34);
    }

    .btn-confirm:disabled {
      opacity: 0.42;
      cursor: not-allowed;
      box-shadow: none;
    }

    .spinner {
      position: absolute;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 1.8px solid rgba(255, 255, 255, 0.32);
      border-top-color: currentColor;
      opacity: 0;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    .root[data-loading='true'] .confirm-text {
      opacity: 0;
    }

    .root[data-loading='true'] .spinner {
      opacity: 1;
      animation: tcd-spin 560ms linear infinite;
    }

    @keyframes tcd-spin {
      to { transform: rotate(360deg); }
    }

    /* Compact Confirmed Undo Capsule (280ms spring morph) */
    .undo-pill {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      height: 46px;
      padding: 0 8px 0 13px;
      border-radius: 999px;
      background: var(--pg-tcd-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-tcd-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-tcd-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-tcd-shadow, 0 4px 10px rgba(23, 23, 23, 0.06), 0 16px 32px -12px rgba(23, 23, 23, 0.16));
      animation: tcd-morph 280ms cubic-bezier(0.34, 1.48, 0.64, 1) both;
    }

    .root[data-state='confirmed'] .undo-pill {
      display: inline-flex;
    }

    @keyframes tcd-morph {
      0% { opacity: 0.3; transform: scale(0.84); }
      100% { opacity: 1; transform: scale(1); }
    }

    .undo-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 0.78125rem;
      font-weight: 600;
      color: var(--pg-c-ink, #171717);
    }

    .undo-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #D9382E;
    }

    .root[data-tone='amber'] .undo-dot { background: #FD6D20; }
    .root[data-tone='neutral'] .undo-dot { background: var(--pg-c-ink, #171717); }

    .undo-sep {
      width: 1px;
      height: 16px;
      background: var(--pg-tcd-border, rgba(23, 23, 23, 0.1));
    }

    .undo-btn {
      appearance: none;
      height: 30px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--pg-tcd-cancel-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-tcd-check-bg, #F4F2ED);
      color: var(--pg-c-ink, #171717);
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 620;
      cursor: pointer;
      transition:
        background 150ms ease,
        border-color 150ms ease,
        color 150ms ease,
        transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .undo-btn:hover {
      border-color: rgba(253, 109, 32, 0.45);
      color: #FD6D20;
    }

    .undo-btn:active {
      transform: scale(0.92);
    }

    @media (prefers-reduced-motion: reduce) {
      .dialog-card,
      .undo-pill,
      .btn,
      .check-box,
      .check-box svg,
      .undo-btn {
        transition-duration: 0.01ms !important;
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='root' data-tone='danger' data-state='idle' data-loading='false' data-require-check='false'>
      <div class='dialog-card' role='alertdialog' aria-labelledby='tcd-title' aria-describedby='tcd-desc'>
        <div class='head'>
          <span class='icon-badge' aria-hidden='true'>
            <svg width='16' height='16' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'>
              <path d='M3.8 5.6h12.4'/>
              <path d='M7.8 5.6V4.2c0-.66.54-1.2 1.2-1.2h2c.66 0 1.2.54 1.2 1.2v1.4'/>
              <path d='M5.5 5.6l.8 10.2c.06.78.71 1.38 1.5 1.38h4.4c.79 0 1.44-.6 1.5-1.38l.8-10.2'/>
              <path d='M8.5 9.2v4.4M11.5 9.2v4.4'/>
            </svg>
          </span>
          <div class='copy'>
            <h3 class='title' id='tcd-title'>Delete project?</h3>
            <p class='desc' id='tcd-desc'>All files and history will be removed.</p>
          </div>
        </div>

        <label class='check-row'>
          <input class='check-input' type='checkbox'/>
          <span class='check-box' aria-hidden='true'>
            <svg viewBox='0 0 12 12' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>
              <polyline points='2.4 6.2 5 8.8 9.6 3.4'/>
            </svg>
          </span>
          <span class='check-text'>I understand this cannot be undone</span>
        </label>

        <div class='actions'>
          <button class='btn btn-cancel' type='button'>Cancel</button>
          <button class='btn btn-confirm' type='button'>
            <span class='confirm-text'>Delete</span>
            <span class='spinner' aria-hidden='true'></span>
          </button>
        </div>
      </div>

      <div class='undo-pill' role='status' aria-live='polite'>
        <span class='undo-left'>
          <span class='undo-dot' aria-hidden='true'></span>
          <span class='done-label'>Deleted</span>
        </span>
        <span class='undo-sep' aria-hidden='true'></span>
        <button class='undo-btn' type='button'>Undo</button>
      </div>
    </div>
  </div>
`;

class PgTactileConfirmDialog extends HTMLElement {
  static observedAttributes = ['tone', 'state', 'require-check'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._root = this.shadowRoot.querySelector('.root');
    this._card = this.shadowRoot.querySelector('.dialog-card');
    this._titleEl = this.shadowRoot.querySelector('.title');
    this._descEl = this.shadowRoot.querySelector('.desc');
    this._checkInput = this.shadowRoot.querySelector('.check-input');
    this._cancelBtn = this.shadowRoot.querySelector('.btn-cancel');
    this._confirmBtn = this.shadowRoot.querySelector('.btn-confirm');
    this._confirmText = this.shadowRoot.querySelector('.confirm-text');
    this._doneLabel = this.shadowRoot.querySelector('.done-label');
    this._undoBtn = this.shadowRoot.querySelector('.undo-btn');

    this._tone = 'danger';
    this._state = 'idle';
    this._loading = false;
    this._requireCheck = false;
    this._timers = new Set();

    this._bindEvents();
  }

  _trackTimer(id) {
    this._timers.add(id);
    return id;
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
  }

  _bindEvents() {
    this._checkInput.addEventListener('change', () => {
      this._renderConfirmDisabled();
    });

    this._cancelBtn.addEventListener('click', () => {
      if (this._loading) return;
      this._card.classList.remove('is-cancel-nudge');
      void this._card.offsetWidth;
      this._card.classList.add('is-cancel-nudge');
      const t = this._trackTimer(setTimeout(() => {
        this._card.classList.remove('is-cancel-nudge');
        this._timers.delete(t);
      }, 240));
      this.dispatchEvent(new CustomEvent('pg-dialog-cancel', {
        bubbles: true,
        composed: true,
        detail: { tone: this._tone }
      }));
    });

    this._confirmBtn.addEventListener('click', () => {
      if (this._loading || this._confirmBtn.disabled) return;
      this._loading = true;
      this._render();
      const t = this._trackTimer(setTimeout(() => {
        this._timers.delete(t);
        this._loading = false;
        this._state = 'confirmed';
        this._render();
        this.dispatchEvent(new CustomEvent('pg-dialog-confirm', {
          bubbles: true,
          composed: true,
          detail: { tone: this._tone, state: 'confirmed' }
        }));
      }, 200));
    });

    this._undoBtn.addEventListener('click', () => {
      this._clearTimers();
      this._loading = false;
      this._state = 'idle';
      this._checkInput.checked = false;
      this._render();
      this.dispatchEvent(new CustomEvent('pg-dialog-undo', {
        bubbles: true,
        composed: true,
        detail: { tone: this._tone, state: 'idle' }
      }));
    });
  }

  _renderConfirmDisabled() {
    this._confirmBtn.disabled = this._loading || (this._requireCheck && !this._checkInput.checked);
  }

  _render() {
    const copy = TONE_COPY[this._tone] || TONE_COPY.danger;
    this._root.dataset.tone = this._tone;
    this._root.dataset.state = this._state;
    this._root.dataset.loading = String(this._loading);
    this._root.dataset.requireCheck = String(this._requireCheck);

    this._titleEl.textContent = copy.title;
    this._descEl.textContent = copy.desc;
    this._confirmText.textContent = copy.confirm;
    this._doneLabel.textContent = copy.done;
    this._renderConfirmDisabled();
  }

  _syncFromAttrs() {
    const rawTone = this.getAttribute('tone');
    if (rawTone && TONE_COPY[rawTone]) {
      this._tone = rawTone;
    }

    const rawState = this.getAttribute('state');
    if (rawState === 'idle' || rawState === 'confirmed') {
      this._clearTimers();
      this._loading = false;
      this._state = rawState;
    }

    const rawReq = this.getAttribute('require-check');
    if (rawReq !== null) {
      this._requireCheck = rawReq === '' || rawReq === 'true';
    }

    this._render();
  }

  connectedCallback() {
    this._syncFromAttrs();
  }

  disconnectedCallback() {
    this._clearTimers();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    this._clearTimers();
    this._loading = false;
    this._checkInput.checked = false;
    const rawTone = this.getAttribute('tone');
    this._tone = rawTone && TONE_COPY[rawTone] ? rawTone : 'danger';
    const rawState = this.getAttribute('state');
    this._state = rawState === 'confirmed' ? 'confirmed' : 'idle';
    const rawReq = this.getAttribute('require-check');
    this._requireCheck = rawReq === '' || rawReq === 'true';
    this._render();
  }
}

if (!customElements.get('pg-tactile-confirm-dialog')) {
  customElements.define('pg-tactile-confirm-dialog', PgTactileConfirmDialog);
}
