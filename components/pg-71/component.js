const SHARE_URL = 'penglet.design/s/k8x2';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 310px;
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

    /* Sculpted Share & Copy Card (286px) */
    .card {
      width: 286px;
      padding: 13px;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: var(--pg-scl-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-scl-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-scl-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-scl-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-scl-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 32px -12px rgba(23, 23, 23, 0.14));
      transition: padding 200ms ease, border-radius 200ms ease, background 200ms ease, border-color 200ms ease;
    }

    .card[data-variant='compact-bar'] {
      padding: 7px;
      border-radius: 15px;
      gap: 0;
    }

    /* Top Row: Globe/Lock Status + Permission Toggle Pill */
    .top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .card[data-show-access='false'] .top-row,
    .card[data-variant='compact-bar'] .top-row {
      display: none;
    }

    .head-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .icon-well {
      position: relative;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      flex: 0 0 24px;
      display: grid;
      place-items: center;
      background: var(--pg-scl-icon-bg, #F2F0EA);
      border: 1px solid var(--pg-scl-icon-border, rgba(23, 23, 23, 0.075));
      color: #FD6D20;
      transition: background 180ms ease, color 180ms ease, border-color 180ms ease;
    }

    .card[data-access='invited'] .icon-well {
      color: var(--pg-c-ink, #171717);
    }

    .perm-svg {
      position: absolute;
      width: 13px;
      height: 13px;
      display: block;
      transition:
        opacity 160ms ease,
        transform 180ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .svg-globe {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }

    .svg-lock {
      opacity: 0;
      transform: scale(0.65) rotate(-18deg);
    }

    .card[data-access='invited'] .svg-globe {
      opacity: 0;
      transform: scale(0.65) rotate(18deg);
    }

    .card[data-access='invited'] .svg-lock {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }

    .title {
      font-size: 0.8125rem;
      font-weight: 630;
      letter-spacing: -0.015em;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
    }

    .access-btn {
      appearance: none;
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--pg-scl-pill-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-scl-pill-bg, #F3F1EC);
      color: var(--pg-scl-pill-fg, #4B4944);
      font-family: inherit;
      font-size: 0.6875rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      transition:
        background 160ms ease,
        border-color 160ms ease,
        color 160ms ease,
        transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .access-btn:hover {
      border-color: rgba(253, 109, 32, 0.45);
      color: var(--pg-c-ink, #171717);
    }

    .access-btn:active {
      transform: scale(0.93);
    }

    .access-btn:focus-visible,
    .copy-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .access-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      background: #16A34A;
      transition: background 180ms ease;
    }

    .card[data-access='invited'] .access-dot {
      background: #FD6D20;
    }

    .access-label {
      display: inline-block;
    }

    .access-label.is-rolling {
      animation: scl-roll 180ms cubic-bezier(0.34, 1.48, 0.64, 1) both;
    }

    @keyframes scl-roll {
      0% { opacity: 0; transform: translateY(4px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    /* Bottom Row: Recessed URL Well + Light-Beam Sweep + Copy Pill */
    .url-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .url-well {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      height: 36px;
      padding: 0 10px;
      border-radius: 11px;
      display: flex;
      align-items: center;
      background: var(--pg-scl-well, #F3F1EC);
      border: 1px solid var(--pg-scl-well-border, rgba(23, 23, 23, 0.08));
      box-shadow: inset 0 1px 2px var(--pg-scl-well-in, rgba(23, 23, 23, 0.05));
      overflow: hidden;
      transition: border-color 200ms ease, background 200ms ease;
    }

    .card[data-copied='true'] .url-well {
      border-color: var(--pg-scl-well-copied, rgba(22, 163, 74, 0.34));
    }

    .url-text {
      position: relative;
      z-index: 1;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.71875rem;
      font-weight: 560;
      letter-spacing: -0.015em;
      color: var(--pg-scl-url-fg, #46443F);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      user-select: text;
      -webkit-user-select: text;
    }

    /* 380ms Soft Warm-Orange / White Light-Beam Sweep */
    .beam {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(
        105deg,
        transparent 18%,
        rgba(253, 109, 32, 0.2) 45%,
        rgba(255, 255, 255, 0.72) 53%,
        transparent 78%
      );
      transform: translateX(-115%);
    }

    .beam.is-sweeping {
      animation: scl-sweep 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes scl-sweep {
      0% { opacity: 1; transform: translateX(-115%); }
      100% { opacity: 0.9; transform: translateX(115%); }
    }

    .copy-btn {
      appearance: none;
      flex: 0 0 auto;
      height: 36px;
      min-width: 68px;
      padding: 0 12px;
      border-radius: 11px;
      border: 1px solid transparent;
      background: var(--pg-scl-copy-bg, #171819);
      color: var(--pg-scl-copy-fg, #FAF9F6);
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 620;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-scl-copy-spec, rgba(255, 255, 255, 0.16)),
        0 2px 8px -3px rgba(23, 23, 23, 0.32);
      transition:
        min-width 240ms cubic-bezier(0.34, 1.48, 0.64, 1),
        background 240ms cubic-bezier(0.34, 1.48, 0.64, 1),
        color 180ms ease,
        transform 180ms cubic-bezier(0.34, 1.5, 0.64, 1),
        box-shadow 220ms ease;
    }

    .copy-btn:hover {
      transform: translateY(-0.5px);
    }

    .copy-btn:active {
      transform: scale(0.93);
    }

    .card[data-copied='true'] .copy-btn {
      min-width: 82px;
      background: #16A34A;
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.25),
        0 4px 12px -3px rgba(22, 163, 74, 0.42);
    }

    .copy-btn.is-popping {
      animation: scl-pop 240ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    @keyframes scl-pop {
      0% { transform: scale(0.92); }
      55% { transform: scale(1.06); }
      100% { transform: scale(1); }
    }

    .copy-check {
      width: 0;
      height: 12px;
      opacity: 0;
      overflow: hidden;
      flex-shrink: 0;
      transition: width 220ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 180ms ease;
    }

    .card[data-copied='true'] .copy-check {
      width: 12px;
      opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .icon-well,
      .perm-svg,
      .access-btn,
      .access-dot,
      .url-well,
      .copy-btn,
      .copy-check {
        transition-duration: 0.01ms !important;
      }

      .access-label.is-rolling,
      .beam.is-sweeping,
      .copy-btn.is-popping {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='card' data-access='anyone' data-copied='false' data-show-access='true' data-variant='ceramic'>
      <div class='top-row'>
        <div class='head-left'>
          <span class='icon-well' aria-hidden='true'>
            <svg class='perm-svg svg-globe' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round'>
              <circle cx='8' cy='8' r='5.8'/>
              <path d='M2.4 8h11.2M8 2.2c1.6 1.7 2.4 3.7 2.4 5.8S9.6 12.1 8 13.8C6.4 12.1 5.6 10.1 5.6 8S6.4 3.9 8 2.2Z'/>
            </svg>
            <svg class='perm-svg svg-lock' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round'>
              <rect x='3.2' y='7.2' width='9.6' height='6.2' rx='1.8'/>
              <path d='M5.5 7.2V5.3a2.5 2.5 0 0 1 5 0v1.9'/>
            </svg>
          </span>
          <span class='title'>Share link</span>
        </div>

        <button class='access-btn' type='button' aria-label='Switch link permission'>
          <span class='access-dot' aria-hidden='true'></span>
          <span class='access-label'>Anyone</span>
        </button>
      </div>

      <div class='url-row'>
        <div class='url-well'>
          <span class='url-text'>penglet.design/s/k8x2</span>
          <span class='beam' aria-hidden='true'></span>
        </div>
        <button class='copy-btn' type='button' aria-live='polite'>
          <span class='copy-label'>Copy</span>
          <svg class='copy-check' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <polyline points='2.8 7.4 5.8 10.3 11.4 4.1'/>
          </svg>
        </button>
      </div>
    </div>
  </div>
`;

class PgShareCopyLinkCard extends HTMLElement {
  static observedAttributes = ['access', 'copied', 'show-access', 'variant'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._accessBtn = this.shadowRoot.querySelector('.access-btn');
    this._accessLabel = this.shadowRoot.querySelector('.access-label');
    this._beam = this.shadowRoot.querySelector('.beam');
    this._copyBtn = this.shadowRoot.querySelector('.copy-btn');
    this._copyLabel = this.shadowRoot.querySelector('.copy-label');

    this._access = 'anyone';
    this._copied = false;
    this._showAccess = true;
    this._variant = 'ceramic';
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

  _writeClipboard(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(() => {});
        return;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    } catch (_) {}
  }

  _triggerBeam() {
    this._beam.classList.remove('is-sweeping');
    void this._beam.offsetWidth;
    this._beam.classList.add('is-sweeping');
    const t = this._trackTimer(setTimeout(() => {
      this._beam.classList.remove('is-sweeping');
      this._timers.delete(t);
    }, 400));
  }

  _triggerCopyPop() {
    this._copyBtn.classList.remove('is-popping');
    void this._copyBtn.offsetWidth;
    this._copyBtn.classList.add('is-popping');
    const t = this._trackTimer(setTimeout(() => {
      this._copyBtn.classList.remove('is-popping');
      this._timers.delete(t);
    }, 260));
  }

  _triggerAccessRoll() {
    this._accessLabel.classList.remove('is-rolling');
    void this._accessLabel.offsetWidth;
    this._accessLabel.classList.add('is-rolling');
    const t = this._trackTimer(setTimeout(() => {
      this._accessLabel.classList.remove('is-rolling');
      this._timers.delete(t);
    }, 200));
  }

  _bindEvents() {
    this._accessBtn.addEventListener('click', () => {
      this._access = this._access === 'anyone' ? 'invited' : 'anyone';
      this._render();
      this._triggerAccessRoll();
      this.dispatchEvent(new CustomEvent('pg-share-access', {
        bubbles: true,
        composed: true,
        detail: { access: this._access }
      }));
    });

    this._copyBtn.addEventListener('click', () => {
      this._clearTimers();
      this._writeClipboard(`https://${SHARE_URL}`);
      this._copied = true;
      this._render();
      this._triggerBeam();
      this._triggerCopyPop();
      this.dispatchEvent(new CustomEvent('pg-share-copy', {
        bubbles: true,
        composed: true,
        detail: { url: `https://${SHARE_URL}`, access: this._access }
      }));

      const resetId = this._trackTimer(setTimeout(() => {
        this._timers.delete(resetId);
        this._copied = false;
        this._render();
      }, 1800));
    });
  }

  _render() {
    this._card.dataset.access = this._access;
    this._card.dataset.copied = String(this._copied);
    this._card.dataset.showAccess = String(this._showAccess);
    this._card.dataset.variant = this._variant;

    this._accessLabel.textContent = this._access === 'anyone' ? 'Anyone' : 'Invited';
    this._copyLabel.textContent = this._copied ? 'Copied' : 'Copy';
  }

  _syncFromAttrs(changedAttr = null) {
    const rawAccess = this.getAttribute('access');
    if (rawAccess === 'anyone' || rawAccess === 'invited') {
      const changed = rawAccess !== this._access;
      this._access = rawAccess;
      if (changed && changedAttr === 'access') {
        this._triggerAccessRoll();
      }
    }

    const rawCopied = this.getAttribute('copied');
    if (rawCopied !== null) {
      this._clearTimers();
      const nextCopied = rawCopied === '' || rawCopied === 'true';
      const becameCopied = nextCopied && !this._copied;
      this._copied = nextCopied;
      if (becameCopied && changedAttr === 'copied') {
        this._triggerBeam();
        this._triggerCopyPop();
      }
    }

    const rawShow = this.getAttribute('show-access');
    if (rawShow !== null) {
      this._showAccess = rawShow !== 'false';
    }

    const rawVar = this.getAttribute('variant');
    if (rawVar === 'ceramic' || rawVar === 'compact-bar') {
      this._variant = rawVar;
    }

    this._render();
  }

  connectedCallback() {
    this._syncFromAttrs(null);
  }

  disconnectedCallback() {
    this._clearTimers();
  }

  attributeChangedCallback(name) {
    if (this.isConnected) this._syncFromAttrs(name);
  }

  reset() {
    this._clearTimers();
    const rawAccess = this.getAttribute('access');
    this._access = rawAccess === 'invited' ? 'invited' : 'anyone';
    const rawCopied = this.getAttribute('copied');
    this._copied = rawCopied === '' || rawCopied === 'true';
    const rawShow = this.getAttribute('show-access');
    this._showAccess = rawShow !== 'false';
    const rawVar = this.getAttribute('variant');
    this._variant = rawVar === 'compact-bar' ? 'compact-bar' : 'ceramic';
    this._render();
  }
}

if (!customElements.get('pg-share-copy-link-card')) {
  customElements.define('pg-share-copy-link-card', PgShareCopyLinkCard);
}
