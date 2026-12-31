const TASKS = [
  'Connect custom domain',
  'Invite core teammates',
  'Enable billing alerts'
];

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
      padding: 6px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Ceramic 3-Row Checklist Card (276px) */
    .card {
      width: 276px;
      padding: 13px;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      background: var(--pg-tcl-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-tcl-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-tcl-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-tcl-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-tcl-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 32px -12px rgba(23, 23, 23, 0.14));
      transition: padding 180ms ease, gap 180ms ease, background 200ms ease, border-color 200ms ease;
    }

    .card[data-density='compact'] {
      padding: 10px 11px;
      gap: 6px;
    }

    /* Header: Title + Live Monospace Progress Pill */
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px;
    }

    .title {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 640;
      letter-spacing: -0.015em;
      color: var(--pg-c-ink, #171717);
    }

    .prog-pill {
      height: 22px;
      padding: 0 8px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--pg-tcl-pill-bg, #F2F0EA);
      border: 1px solid var(--pg-tcl-pill-border, rgba(23, 23, 23, 0.075));
      color: var(--pg-tcl-muted, #6E6B64);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 680;
      font-variant-numeric: tabular-nums;
      transition:
        background 220ms cubic-bezier(0.34, 1.48, 0.64, 1),
        border-color 220ms ease,
        color 200ms ease,
        transform 220ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .card[data-complete='true'] .prog-pill {
      background: var(--pg-tcl-done-bg, rgba(22, 163, 74, 0.12));
      border-color: var(--pg-tcl-done-border, rgba(22, 163, 74, 0.28));
      color: var(--pg-tcl-done-fg, #15803D);
    }

    .prog-pill.is-popping {
      animation: tcl-badge-pop 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes tcl-badge-pop {
      0% { transform: scale(0.88); }
      55% { transform: scale(1.08); }
      100% { transform: scale(1); }
    }

    .mini-track {
      width: 20px;
      height: 3px;
      border-radius: 999px;
      background: var(--pg-tcl-track, rgba(23, 23, 23, 0.12));
      overflow: hidden;
      transition: width 200ms ease, opacity 180ms ease;
    }

    .card[data-complete='true'] .mini-track {
      width: 0;
      opacity: 0;
      margin-right: -6px;
    }

    .mini-fill {
      width: 100%;
      height: 100%;
      border-radius: inherit;
      background: #FD6D20;
      transform-origin: left center;
      transform: scaleX(0.3333);
      transition: transform 260ms cubic-bezier(0.34, 1.38, 0.64, 1), background 200ms ease;
    }

    .card[data-accent='ink'] .mini-fill {
      background: var(--pg-tcl-ink-bg, #171819);
    }

    .done-check {
      width: 0;
      height: 10px;
      opacity: 0;
      overflow: hidden;
      flex-shrink: 0;
      transition: width 200ms cubic-bezier(0.34, 1.48, 0.64, 1), opacity 160ms ease;
    }

    .card[data-complete='true'] .done-check {
      width: 10px;
      opacity: 1;
    }

    /* Checklist Rows */
    .list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .row-btn {
      appearance: none;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 8px;
      border-radius: 11px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      font-family: inherit;
      font-size: 0.78125rem;
      font-weight: 540;
      letter-spacing: -0.01em;
      text-align: left;
      cursor: pointer;
      transition:
        padding 180ms ease,
        background 150ms ease,
        border-color 150ms ease;
    }

    .card[data-density='compact'] .row-btn {
      padding: 6px 7px;
      font-size: 0.75rem;
    }

    .row-btn:hover {
      background: var(--pg-tcl-row-hover, rgba(23, 23, 23, 0.035));
    }

    .row-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 1px;
    }

    /* Tactile 18px Rounded-Square Checkbox + Hand-Drawn SVG Stroke */
    .box {
      position: relative;
      flex: 0 0 18px;
      width: 18px;
      height: 18px;
      border-radius: 6px;
      border: 1.5px solid var(--pg-tcl-box-border, rgba(23, 23, 23, 0.22));
      background: var(--pg-tcl-box-bg, #FFFFFF);
      color: #FFFFFF;
      display: grid;
      place-items: center;
      box-shadow: inset 0 1px 2px var(--pg-tcl-box-in, rgba(23, 23, 23, 0.04));
      transition:
        background 180ms ease,
        border-color 180ms ease,
        box-shadow 180ms ease,
        transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .row-btn:active .box {
      transform: scale(0.88);
    }

    .row-btn[aria-checked='true'] .box {
      background: #FD6D20;
      border-color: #FD6D20;
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 2px 8px -2px rgba(253, 109, 32, 0.44);
    }

    .card[data-accent='ink'] .row-btn[aria-checked='true'] .box {
      background: var(--pg-tcl-ink-bg, #171819);
      border-color: var(--pg-tcl-ink-bg, #171819);
      color: var(--pg-tcl-ink-fg, #FAF9F6);
      box-shadow: 0 2px 7px -2px rgba(23, 23, 23, 0.3);
    }

    .box.is-spring {
      animation: tcl-box-spring 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes tcl-box-spring {
      0% { transform: scale(0.88); }
      52% { transform: scale(1.08); }
      100% { transform: scale(1); }
    }

    .check-svg {
      width: 11px;
      height: 11px;
      display: block;
    }

    .check-path {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      transition: stroke-dashoffset 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .row-btn[aria-checked='true'] .check-path {
      stroke-dashoffset: 0;
    }

    /* Animated Strikethrough Label */
    .label-wrap {
      position: relative;
      display: inline-block;
      line-height: 1.3;
      transition: opacity 220ms ease, color 220ms ease;
    }

    .label-wrap::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 52%;
      height: 1px;
      background: currentColor;
      opacity: 0.6;
      transform-origin: left center;
      transform: scaleX(0);
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .row-btn[aria-checked='true'] .label-wrap {
      opacity: 0.54;
    }

    .card[data-strikethrough='true'] .row-btn[aria-checked='true'] .label-wrap::after {
      transform: scaleX(1);
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .prog-pill,
      .mini-track,
      .mini-fill,
      .done-check,
      .row-btn,
      .box,
      .check-path,
      .label-wrap,
      .label-wrap::after {
        transition-duration: 0.01ms !important;
      }

      .prog-pill.is-popping,
      .box.is-spring {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='card' data-accent='amber' data-strikethrough='true' data-density='regular' data-complete='false'>
      <div class='header'>
        <h3 class='title'>Setup checklist</h3>
        <span class='prog-pill' aria-live='polite'>
          <span class='mini-track' aria-hidden='true'><span class='mini-fill'></span></span>
          <span class='prog-text'>1 / 3</span>
          <svg class='done-check' viewBox='0 0 12 12' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <polyline points='2.2 6.2 4.8 8.8 9.8 3.2'/>
          </svg>
        </span>
      </div>

      <div class='list' role='group' aria-label='Setup checklist items'></div>
    </div>
  </div>
`;

class PgTactileCheckboxList extends HTMLElement {
  static observedAttributes = ['checked-count', 'strikethrough', 'accent', 'density'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._list = this.shadowRoot.querySelector('.list');
    this._progPill = this.shadowRoot.querySelector('.prog-pill');
    this._miniFill = this.shadowRoot.querySelector('.mini-fill');
    this._progText = this.shadowRoot.querySelector('.prog-text');

    this._checked = [true, false, false];
    this._strikethrough = true;
    this._accent = 'amber';
    this._density = 'regular';
    this._timers = new Set();

    this._buildRows();
  }

  _trackTimer(id) {
    this._timers.add(id);
    return id;
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
  }

  _buildRows() {
    this._list.innerHTML = '';
    this._rows = TASKS.map((text, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'row-btn';
      btn.setAttribute('role', 'checkbox');
      btn.setAttribute('aria-checked', String(this._checked[idx]));
      btn.innerHTML =
        "<span class='box' aria-hidden='true'>" +
        "<svg class='check-svg' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>" +
        "<path class='check-path' pathLength='1' d='M2.8 7.3l2.9 2.9 5.6-6.2'/>" +
        '</svg></span>' +
        `<span class='label-wrap'>${text}</span>`;

      const box = btn.querySelector('.box');

      btn.addEventListener('click', () => {
        const wasComplete = this._checked.every(Boolean);
        this._checked[idx] = !this._checked[idx];
        const isComplete = this._checked.every(Boolean);

        box.classList.remove('is-spring');
        void box.offsetWidth;
        box.classList.add('is-spring');
        const t = this._trackTimer(setTimeout(() => {
          box.classList.remove('is-spring');
          this._timers.delete(t);
        }, 260));

        this._render(!wasComplete && isComplete);

        this.dispatchEvent(new CustomEvent('pg-checklist-change', {
          bubbles: true,
          composed: true,
          detail: {
            index: idx,
            checked: this._checked[idx],
            checkedCount: this._checked.filter(Boolean).length,
            completed: isComplete
          }
        }));
      });

      this._list.appendChild(btn);
      return btn;
    });
  }

  _render(popDone = false) {
    const count = this._checked.filter(Boolean).length;
    const total = TASKS.length;
    const complete = count === total;

    this._card.dataset.accent = this._accent;
    this._card.dataset.strikethrough = String(this._strikethrough);
    this._card.dataset.density = this._density;
    this._card.dataset.complete = String(complete);

    this._miniFill.style.transform = `scaleX(${(count / total).toFixed(4)})`;
    this._progText.textContent = complete ? 'Done' : `${count} / ${total}`;

    if (popDone) {
      this._progPill.classList.remove('is-popping');
      void this._progPill.offsetWidth;
      this._progPill.classList.add('is-popping');
      const t = this._trackTimer(setTimeout(() => {
        this._progPill.classList.remove('is-popping');
        this._timers.delete(t);
      }, 260));
    }

    this._rows.forEach((btn, idx) => {
      btn.setAttribute('aria-checked', String(this._checked[idx]));
    });
  }

  _syncFromAttrs(changedAttr = null) {
    if (changedAttr === null || changedAttr === 'checked-count') {
      const rawCount = this.getAttribute('checked-count');
      if (rawCount !== null) {
        const n = Math.max(0, Math.min(TASKS.length, Math.round(Number(rawCount)) || 0));
        this._checked = TASKS.map((_, i) => i < n);
      }
    }

    const rawStrike = this.getAttribute('strikethrough');
    if (rawStrike !== null) {
      this._strikethrough = rawStrike !== 'false';
    }

    const rawAccent = this.getAttribute('accent');
    if (rawAccent === 'amber' || rawAccent === 'ink') {
      this._accent = rawAccent;
    }

    const rawDensity = this.getAttribute('density');
    if (rawDensity === 'compact' || rawDensity === 'regular') {
      this._density = rawDensity;
    }

    this._render(false);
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
    const rawCount = this.getAttribute('checked-count');
    const n = rawCount !== null ? Math.max(0, Math.min(TASKS.length, Math.round(Number(rawCount)) || 0)) : 1;
    this._checked = TASKS.map((_, i) => i < n);
    const rawStrike = this.getAttribute('strikethrough');
    this._strikethrough = rawStrike !== 'false';
    const rawAccent = this.getAttribute('accent');
    this._accent = rawAccent === 'ink' ? 'ink' : 'amber';
    const rawDensity = this.getAttribute('density');
    this._density = rawDensity === 'compact' ? 'compact' : 'regular';
    this._render(false);
  }
}

if (!customElements.get('pg-tactile-checkbox-list')) {
  customElements.define('pg-tactile-checkbox-list', PgTactileCheckboxList);
}
