const PRESETS = {
  'Archive+Delete': {
    key: 'archive',
    primary: { id: 'archive', label: 'Archive', done: 'Archived' },
    secondary: { id: 'delete', label: 'Delete', done: 'Deleted' }
  },
  'Pin+Mute': {
    key: 'pin',
    primary: { id: 'pin', label: 'Pin', done: 'Pinned' },
    secondary: { id: 'mute', label: 'Mute', done: 'Muted' }
  }
};

const PEEK_OFFSET = 132;
const FULL_COMMIT_OFFSET = 186;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 356px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 10px 4px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .slot {
      position: relative;
      width: 100%;
      max-width: 340px;
      height: 70px;
      display: grid;
      place-items: center;
    }

    /* Swipeable Row Shell */
    .swipe-shell {
      position: relative;
      width: 100%;
      height: 70px;
      border-radius: 18px;
      overflow: hidden;
      background: var(--pg-sar-well, rgba(23, 23, 23, 0.045));
      transition:
        transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 220ms ease;
    }

    .stage[data-state="archived"] .swipe-shell {
      opacity: 0;
      transform: scale(0.94) translateY(-4px);
      pointer-events: none;
    }

    /* Revealed Right-Side Action Pills */
    .actions-tray {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      width: 132px;
      padding: 7px 7px 7px 6px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
    }

    .act-btn {
      appearance: none;
      width: 56px;
      height: 56px;
      padding: 0;
      border: 0;
      border-radius: 13px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      color: #FFFDFB;
      font: inherit;
      font-size: 0.625rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: pointer;
      transform: scale(calc(0.68 + var(--reveal, 0) * 0.32));
      opacity: calc(0.15 + var(--reveal, 0) * 0.85);
      transition: transform 200ms cubic-bezier(0.34, 1.44, 0.64, 1), filter 160ms ease;
    }

    .swipe-shell.is-dragging .act-btn {
      transition: none;
    }

    .act-btn:active {
      transform: scale(0.92);
    }

    .act-btn:focus-visible,
    .undo-btn:focus-visible,
    .peek-btn:focus-visible {
      outline: 2px solid #FF6B4A;
      outline-offset: 2px;
    }

    .act-btn[data-kind="primary"] {
      background: linear-gradient(180deg, #FF7B54 0%, #EB5A34 100%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 2px 6px rgba(235, 90, 52, 0.25);
    }

    .act-btn[data-kind="secondary"] {
      background: linear-gradient(180deg, #D95745 0%, #BE4332 100%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 2px 6px rgba(190, 67, 50, 0.25);
    }

    .stage[data-preset="pin"] .act-btn[data-kind="secondary"] {
      background: var(--pg-sar-mute-bg, linear-gradient(180deg, #4B4A46 0%, #343330 100%));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 2px 6px rgba(23, 23, 23, 0.22);
    }

    .act-btn svg {
      width: 15px;
      height: 15px;
      display: none;
    }

    .stage[data-preset="archive"] .icon-archive,
    .stage[data-preset="archive"] .icon-delete,
    .stage[data-preset="pin"] .icon-pin,
    .stage[data-preset="pin"] .icon-mute {
      display: block;
    }

    /* Foreground Draggable Message Row */
    .row-fg {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 100%;
      padding: 0 15px 0 13px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      gap: 11px;
      touch-action: pan-y;
      cursor: grab;
      background: var(--pg-sar-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F5 100%));
      border: 1px solid var(--pg-sar-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-sar-spec, rgba(255, 255, 255, 0.98)),
        inset 0 -1px 0 var(--pg-sar-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-sar-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 14px 28px -10px rgba(23, 23, 23, 0.12));
      transform: translateX(0px);
      will-change: transform;
      transition: transform 360ms cubic-bezier(0.34, 1.38, 0.64, 1), box-shadow 220ms ease;
    }

    .swipe-shell.is-dragging .row-fg {
      transition: none;
      cursor: grabbing;
    }

    .avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #D9552E;
      background: var(--pg-sar-avatar-bg, linear-gradient(180deg, #FFF2EA 0%, #FDE2D2 100%));
      border: 1px solid var(--pg-sar-avatar-border, rgba(255, 107, 74, 0.18));
    }

    .row-copy {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .row-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .row-title {
      font-size: 0.84375rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .row-time {
      flex-shrink: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      color: var(--pg-c-muted, #8A8985);
      font-variant-numeric: tabular-nums;
    }

    .row-sub {
      font-size: 0.75rem;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Sculpted Undo Pill Floating in Place When Committed */
    .undo-pill {
      position: absolute;
      z-index: 3;
      height: 44px;
      padding: 0 8px 0 15px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: var(--pg-sar-bg, linear-gradient(180deg, #FFFFFF 0%, #F8F7F3 100%));
      border: 1px solid var(--pg-sar-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-sar-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-sar-shadow, 0 2px 6px rgba(23, 23, 23, 0.05), 0 14px 28px -8px rgba(23, 23, 23, 0.14));
      opacity: 0;
      transform: scale(0.9) translateY(5px);
      pointer-events: none;
      transition:
        opacity 220ms ease 40ms,
        transform 280ms cubic-bezier(0.34, 1.42, 0.64, 1) 40ms;
    }

    .stage[data-state="archived"] .undo-pill {
      opacity: 1;
      transform: scale(1) translateY(0);
      pointer-events: auto;
    }

    .undo-status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78125rem;
      font-weight: 500;
      color: var(--pg-c-ink, #171717);
    }

    .undo-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10B981;
    }

    .undo-btn {
      appearance: none;
      height: 28px;
      padding: 0 11px;
      border-radius: 999px;
      border: 0;
      background: var(--pg-c-btn-bg, #171819);
      color: var(--pg-c-btn-fg, #FAFAF8);
      font: inherit;
      font-size: 0.725rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 130ms ease, opacity 160ms ease;
    }

    .undo-btn:active {
      transform: scale(0.93);
    }

    /* Bottom Lightweight Peek Toggle Pill */
    .peek-btn {
      appearance: none;
      height: 26px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid var(--pg-sar-peek-border, rgba(23, 23, 23, 0.075));
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.04));
      color: var(--pg-stage-muted, #6B6A66);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 500;
      cursor: pointer;
      transition:
        background 180ms ease,
        color 180ms ease,
        border-color 180ms ease,
        transform 130ms ease;
    }

    .peek-btn:hover {
      background: var(--pg-stage-pill-active, #FFFFFF);
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.14));
    }

    .peek-btn:active {
      transform: scale(0.94);
    }

    @media (prefers-reduced-motion: reduce) {
      .row-fg,
      .act-btn,
      .swipe-shell,
      .undo-pill {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" data-state="closed" data-preset="archive">
    <div class="slot">
      <div class="swipe-shell">
        <div class="actions-tray">
          <button type="button" class="act-btn" data-kind="primary" aria-label="Primary swipe action">
            <svg class="icon-archive" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="4" rx="1"></rect>
              <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"></path>
              <line x1="10" y1="13" x2="14" y2="13"></line>
            </svg>
            <svg class="icon-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 17v5"></path>
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 0-2H8a1 1 0 0 0 0 2 1 1 0 0 1 1 1z"></path>
            </svg>
            <span class="act-label-primary">Archive</span>
          </button>

          <button type="button" class="act-btn" data-kind="secondary" aria-label="Secondary swipe action">
            <svg class="icon-delete" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
            </svg>
            <svg class="icon-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              <path d="M18.63 13A17.89 17.89 0 0 1 18 8"></path>
              <path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"></path>
              <line x1="2" y1="2" x2="22" y2="22"></line>
            </svg>
            <span class="act-label-secondary">Delete</span>
          </button>
        </div>

        <div class="row-fg" role="button" tabindex="0" aria-label="Design review notes, swipe left for actions">
          <span class="avatar" aria-hidden="true">AL</span>
          <div class="row-copy">
            <div class="row-top">
              <span class="row-title">Design review notes</span>
              <span class="row-time">2m</span>
            </div>
            <span class="row-sub">Updated spacing tokens for mobile dock...</span>
          </div>
        </div>
      </div>

      <div class="undo-pill" aria-live="polite">
        <span class="undo-status"><span class="undo-dot" aria-hidden="true"></span><span class="done-word">Archived</span></span>
        <button type="button" class="undo-btn">Undo</button>
      </div>
    </div>

    <button type="button" class="peek-btn">Peek Actions</button>
  </div>
`;

export class PgSwipeToActionRow extends HTMLElement {
  static observedAttributes = ['state', 'threshold', 'preset'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._shell = this.shadowRoot.querySelector('.swipe-shell');
    this._rowFg = this.shadowRoot.querySelector('.row-fg');
    this._primaryBtn = this.shadowRoot.querySelector('[data-kind="primary"]');
    this._secondaryBtn = this.shadowRoot.querySelector('[data-kind="secondary"]');
    this._primaryLabel = this.shadowRoot.querySelector('.act-label-primary');
    this._secondaryLabel = this.shadowRoot.querySelector('.act-label-secondary');
    this._doneWord = this.shadowRoot.querySelector('.done-word');
    this._undoBtn = this.shadowRoot.querySelector('.undo-btn');
    this._peekBtn = this.shadowRoot.querySelector('.peek-btn');

    this._state = 'closed';
    this._threshold = 60;
    this._preset = 'Archive+Delete';
    this._doneText = 'Archived';

    this._offset = 0; // negative px when swiped left
    this._dragging = false;
    this._pointerId = null;
    this._startClientX = 0;
    this._startOffset = 0;
    this._scale = 1;
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._bindEvents();
  }

  disconnectedCallback() {
    this._dragging = false;
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
  }

  reset() {
    this.setAttribute('state', 'closed');
    this.setAttribute('threshold', '60');
    this.setAttribute('preset', 'Archive+Delete');
    this._syncFromAttributes();
  }

  resetRow() {
    this._setState('closed', true);
  }

  _syncFromAttributes() {
    const rawState = String(this.getAttribute('state') || 'closed').toLowerCase();
    this._state = ['closed', 'peeked', 'archived'].includes(rawState) ? rawState : 'closed';

    const rawThresh = parseFloat(this.getAttribute('threshold'));
    this._threshold = Number.isFinite(rawThresh) ? Math.min(100, Math.max(40, rawThresh)) : 60;

    const rawPreset = this.getAttribute('preset') || 'Archive+Delete';
    this._preset = PRESETS[rawPreset] ? rawPreset : 'Archive+Delete';

    const cfg = PRESETS[this._preset];
    this._stage.dataset.preset = cfg.key;
    this._primaryLabel.textContent = cfg.primary.label;
    this._secondaryLabel.textContent = cfg.secondary.label;
    if (this._state !== 'archived') {
      this._doneText = cfg.primary.done;
    }

    this._renderState();
  }

  _applyOffset(px) {
    this._offset = px;
    this._rowFg.style.transform = `translateX(${px.toFixed(1)}px)`;
    const reveal = Math.min(1, Math.max(0, -px / PEEK_OFFSET));
    this._shell.style.setProperty('--reveal', reveal.toFixed(3));
  }

  _renderState() {
    this._stage.dataset.state = this._state;
    this._doneWord.textContent = this._doneText;

    if (this._state === 'peeked') {
      this._applyOffset(-PEEK_OFFSET);
      this._peekBtn.textContent = 'Close Actions';
    } else if (this._state === 'closed') {
      this._applyOffset(0);
      this._peekBtn.textContent = 'Peek Actions';
    } else {
      this._peekBtn.textContent = 'Restore Row';
    }
  }

  _setState(next, emit = false) {
    this._state = next;
    this.setAttribute('state', next);
    this._renderState();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-swipe-state', {
        bubbles: true,
        composed: true,
        detail: { state: next }
      }));
    }
  }

  _commitAction(kind) {
    const cfg = PRESETS[this._preset];
    const meta = kind === 'secondary' ? cfg.secondary : cfg.primary;
    this._doneText = meta.done;
    this._setState('archived', false);
    this.dispatchEvent(new CustomEvent('pg-swipe-action', {
      bubbles: true,
      composed: true,
      detail: { action: meta.id, label: meta.done }
    }));
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._rowFg.addEventListener('pointerdown', (e) => {
      if (this._state === 'archived') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const clientW = this._shell.clientWidth || 340;
      const rectW = this._shell.getBoundingClientRect().width || clientW;
      this._scale = clientW > 0 ? rectW / clientW : 1;

      this._dragging = true;
      this._pointerId = e.pointerId;
      this._startClientX = e.clientX;
      this._startOffset = this._offset;
      this._shell.classList.add('is-dragging');
      try { this._rowFg.setPointerCapture(e.pointerId); } catch {}
    });

    this._rowFg.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      const dx = (e.clientX - this._startClientX) / (this._scale || 1);
      let next = this._startOffset + dx;
      // Elastic rubber-band resistance right of 0 or far left past peek
      if (next > 0) next *= 0.18;
      else if (next < -PEEK_OFFSET) {
        const extra = -next - PEEK_OFFSET;
        next = -(PEEK_OFFSET + extra * 0.55);
      }
      next = Math.max(-220, Math.min(24, next));
      this._applyOffset(next);
    });

    const finishDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._shell.classList.remove('is-dragging');
      try { this._rowFg.releasePointerCapture(e.pointerId); } catch {}

      const pulled = -this._offset;
      if (pulled >= FULL_COMMIT_OFFSET) {
        this._commitAction('primary');
      } else if (pulled >= this._threshold) {
        this._setState('peeked', true);
      } else {
        this._setState('closed', true);
      }
    };

    this._rowFg.addEventListener('pointerup', finishDrag);
    this._rowFg.addEventListener('pointercancel', finishDrag);

    this._rowFg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._setState('peeked', true);
      } else if (e.key === 'ArrowRight' || e.key === 'Escape') {
        e.preventDefault();
        this._setState('closed', true);
      }
    });

    this._primaryBtn.addEventListener('click', () => this._commitAction('primary'));
    this._secondaryBtn.addEventListener('click', () => this._commitAction('secondary'));

    this._undoBtn.addEventListener('click', () => {
      this._setState('closed', false);
      this.dispatchEvent(new CustomEvent('pg-swipe-undo', {
        bubbles: true,
        composed: true,
        detail: { restored: true }
      }));
    });

    this._peekBtn.addEventListener('click', () => {
      if (this._state === 'archived') {
        this._setState('closed', true);
      } else if (this._state === 'peeked') {
        this._setState('closed', true);
      } else {
        this._setState('peeked', true);
      }
    });
  }
}

if (!customElements.get('pg-swipe-to-action-row')) {
  customElements.define('pg-swipe-to-action-row', PgSwipeToActionRow);
}
