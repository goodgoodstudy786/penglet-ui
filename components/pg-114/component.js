const ACTIONS = {
  archive: {
    title: 'Archived 3 items',
    restoredTitle: 'Restored',
    restoredSub: '3 items returned to inbox'
  },
  draft: {
    title: 'Saved Draft v4',
    restoredTitle: 'Restored',
    restoredSub: 'Reverted to Draft v3'
  }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 320px;
      max-width: 100%;
      box-sizing: border-box;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      -webkit-font-smoothing: antialiased;
      user-select: none;
    }

    :host([hidden]),
    [hidden] {
      display: none !important;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .stage {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 6px 0;
    }

    /* Minimal Swiss demo trigger strip */
    .trigger-bar {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px;
      border-radius: 999px;
      background: var(--pg-put-bar-bg, rgba(23, 23, 23, 0.045));
      border: 1px solid var(--pg-put-bar-border, rgba(23, 23, 23, 0.075));
    }

    .trigger-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--pg-put-btn-border, rgba(23, 23, 23, 0.08));
      background: var(--pg-put-btn-bg, #FFFFFF);
      color: var(--pg-put-ink, #171717);
      font-family: inherit;
      font-size: 12px;
      font-weight: 560;
      letter-spacing: -0.01em;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 1px 2px var(--pg-put-btn-shadow, rgba(23, 23, 23, 0.05));
      transition:
        background-color 150ms ease,
        border-color 150ms ease,
        color 150ms ease,
        transform 130ms cubic-bezier(0.22, 1, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .trigger-btn:hover {
      border-color: var(--pg-put-btn-hover-border, rgba(23, 23, 23, 0.2));
      background: var(--pg-put-btn-hover-bg, #FFFFFF);
    }

    .trigger-btn:active {
      transform: scale(0.96);
    }

    .trigger-btn:focus-visible {
      outline: 2px solid #FF4F17;
      outline-offset: 2px;
    }

    .trigger-btn svg {
      width: 13px;
      height: 13px;
      color: var(--pg-put-muted, #73716B);
      flex-shrink: 0;
      transition: color 150ms ease;
    }

    .trigger-btn:hover svg {
      color: #FF4F17;
    }

    /* Toast viewport lane */
    .toast-lane {
      position: relative;
      width: 100%;
      height: 62px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: visible;
    }

    .idle-hint {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11.5px;
      color: var(--pg-put-hint, #8A8780);
      letter-spacing: -0.005em;
      opacity: 0;
      pointer-events: none;
      transition: opacity 220ms ease;
    }

    .toast-lane[data-visible="false"] .idle-hint {
      opacity: 1;
    }

    /* Receipt capsule */
    .toast {
      position: relative;
      width: 100%;
      height: 54px;
      padding: 0 10px 0 14px;
      border-radius: 14px;
      background: var(--pg-put-toast-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-put-toast-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        0 2px 6px var(--pg-put-toast-shadow-sm, rgba(23, 23, 23, 0.05)),
        0 14px 30px -10px var(--pg-put-toast-shadow, rgba(23, 23, 23, 0.16)),
        inset 0 1px 0 var(--pg-put-toast-spec, rgba(255, 255, 255, 0.94));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      transform: translate3d(34px, 0, 0) scale(0.96);
      transition:
        transform 340ms cubic-bezier(0.22, 1.18, 0.36, 1),
        opacity 200ms ease,
        border-color 180ms ease,
        box-shadow 200ms ease;
      will-change: transform, opacity;
    }

    .toast[data-origin="center"] {
      transform: translate3d(0, 12px, 0) scale(0.95);
    }

    .toast-lane[data-visible="true"] .toast {
      opacity: 1;
      pointer-events: auto;
      transform: translate3d(0, 0, 0) scale(1);
    }

    .toast.is-paused {
      border-color: var(--pg-put-paused-border, rgba(255, 79, 23, 0.3));
      box-shadow:
        0 2px 6px var(--pg-put-toast-shadow-sm, rgba(23, 23, 23, 0.06)),
        0 16px 34px -10px var(--pg-put-toast-shadow, rgba(23, 23, 23, 0.2)),
        inset 0 1px 0 var(--pg-put-toast-spec, rgba(255, 255, 255, 0.95));
    }

    .toast.is-restored {
      animation: undo-bounce 360ms cubic-bezier(0.22, 1.28, 0.36, 1);
      border-color: var(--pg-put-restored-border, rgba(22, 163, 74, 0.28));
    }

    @keyframes undo-bounce {
      0% { transform: translate3d(0, 0, 0) scale(1); }
      35% { transform: translate3d(-4px, 0, 0) scale(0.98); }
      70% { transform: translate3d(2px, 0, 0) scale(1.012); }
      100% { transform: translate3d(0, 0, 0) scale(1); }
    }

    .toast-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }

    /* Status indicator dot / paused breathing dot / restored checkmark */
    .status-dot-wrap {
      position: relative;
      width: 18px;
      height: 18px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #FF4F17;
      transition: transform 200ms ease, background-color 200ms ease, opacity 180ms ease;
    }

    .status-ring {
      position: absolute;
      inset: 1px;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 79, 23, 0.45);
      opacity: 0;
      transform: scale(0.7);
      pointer-events: none;
    }

    .toast.is-paused .status-dot {
      animation: dot-breathe 1.6s ease-in-out infinite;
    }

    .toast.is-paused .status-ring {
      animation: ring-breathe 1.6s ease-in-out infinite;
    }

    @keyframes dot-breathe {
      0%, 100% { transform: scale(0.84); opacity: 0.65; }
      50% { transform: scale(1.1); opacity: 1; }
    }

    @keyframes ring-breathe {
      0%, 100% { opacity: 0.18; transform: scale(0.78); }
      50% { opacity: 0.65; transform: scale(1.08); }
    }

    .status-check {
      position: absolute;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: rgba(22, 163, 74, 0.14);
      color: #16A34A;
      display: grid;
      place-items: center;
      opacity: 0;
      transform: scale(0.5);
      transition: opacity 180ms ease, transform 240ms cubic-bezier(0.22, 1.3, 0.36, 1);
    }

    .toast.is-restored .status-dot,
    .toast.is-restored .status-ring {
      opacity: 0;
      animation: none;
    }

    .toast.is-restored .status-check {
      opacity: 1;
      transform: scale(1);
    }

    .toast-copy {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 1.5px;
    }

    .toast-title-row {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .toast-title {
      font-size: 13px;
      font-weight: 600;
      line-height: 1.2;
      color: var(--pg-put-ink, #171717);
      letter-spacing: -0.012em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .toast-sub {
      font-size: 11px;
      line-height: 1.2;
      color: var(--pg-put-muted, #76746E);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: color 160ms ease;
    }

    .toast.is-paused .toast-sub {
      color: #FF4F17;
      font-weight: 560;
    }

    .toast.is-restored .toast-sub {
      color: var(--pg-put-restored-ink, #15803D);
    }

    /* Right side: tabular countdown + Undo pill */
    .toast-right {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
    }

    .countdown {
      font-family: var(--font-mono, ui-monospace, "SFMono-Regular", Menlo, monospace);
      font-size: 11px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--pg-put-muted, #7A7872);
      min-width: 28px;
      text-align: right;
      transition: color 160ms ease;
    }

    .toast.is-paused .countdown {
      color: #FF4F17;
    }

    .undo-btn {
      appearance: none;
      height: 30px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid var(--pg-put-undo-border, rgba(23, 23, 23, 0.12));
      background: var(--pg-put-undo-bg, rgba(23, 23, 23, 0.04));
      color: var(--pg-put-ink, #171717);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition:
        background-color 150ms ease,
        border-color 150ms ease,
        color 150ms ease,
        transform 130ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .undo-btn:hover {
      background: #FF4F17;
      border-color: #FF4F17;
      color: #FFFFFF;
    }

    .undo-btn:active {
      transform: scale(0.94);
    }

    .undo-btn:focus-visible {
      outline: 2px solid #FF4F17;
      outline-offset: 2px;
    }

    /* Bottom 5s Hermès orange shrinking hairline */
    .progress-track {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2.5px;
      background: var(--pg-put-track, rgba(23, 23, 23, 0.05));
      pointer-events: none;
    }

    .progress-fill {
      width: 100%;
      height: 100%;
      background: #FF4F17;
      transform-origin: left center;
      transform: scaleX(1);
      transition: opacity 180ms ease;
      will-change: transform;
    }

    .toast.is-restored .progress-fill {
      opacity: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .toast,
      .trigger-btn,
      .undo-btn {
        transition-duration: 110ms;
      }
      .toast.is-paused .status-dot,
      .toast.is-paused .status-ring,
      .toast.is-restored {
        animation: none;
      }
    }
  </style>

  <div class="stage">
    <div class="trigger-bar" role="group" aria-label="Demo toast actions">
      <button type="button" class="trigger-btn" id="btn-archive">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="21 8 21 21 3 21 3 8"/>
          <rect x="1" y="3" width="22" height="5" rx="1"/>
          <line x1="10" y1="12" x2="14" y2="12"/>
        </svg>
        <span>Archive 3 items</span>
      </button>

      <button type="button" class="trigger-btn" id="btn-draft">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <polyline points="9 15 11 17 15 13"/>
        </svg>
        <span>Save Draft v4</span>
      </button>
    </div>

    <div class="toast-lane" id="toast-lane" data-visible="false">
      <span class="idle-hint">Click an action above · Hover receipt to pause</span>

      <div class="toast" id="toast" role="status" aria-live="polite" data-origin="right">
        <div class="toast-left">
          <span class="status-dot-wrap" aria-hidden="true">
            <span class="status-ring"></span>
            <span class="status-dot"></span>
            <span class="status-check">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </span>
          </span>

          <div class="toast-copy">
            <div class="toast-title-row">
              <span class="toast-title" id="toast-title">Archived 3 items</span>
            </div>
            <span class="toast-sub" id="toast-sub">Hover to pause</span>
          </div>
        </div>

        <div class="toast-right" id="toast-right">
          <span class="countdown" id="countdown">5.0s</span>
          <button type="button" class="undo-btn" id="undo-btn">Undo</button>
        </div>

        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" id="progress-fill"></div>
        </div>
      </div>
    </div>
  </div>
`;

export class PgPauseHoverUndoToast extends HTMLElement {
  static get observedAttributes() {
    return ['duration', 'position', 'paused'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._btnArchive = this.shadowRoot.getElementById('btn-archive');
    this._btnDraft = this.shadowRoot.getElementById('btn-draft');
    this._lane = this.shadowRoot.getElementById('toast-lane');
    this._toast = this.shadowRoot.getElementById('toast');
    this._titleEl = this.shadowRoot.getElementById('toast-title');
    this._subEl = this.shadowRoot.getElementById('toast-sub');
    this._rightEl = this.shadowRoot.getElementById('toast-right');
    this._countdownEl = this.shadowRoot.getElementById('countdown');
    this._undoBtn = this.shadowRoot.getElementById('undo-btn');
    this._progressFill = this.shadowRoot.getElementById('progress-fill');

    this._visible = false;
    this._restored = false;
    this._hoverPaused = false;
    this._focusPaused = false;
    this._activeKey = 'archive';
    this._remainingMs = 5000;
    this._totalMs = 5000;
    this._raf = 0;
    this._lastTs = 0;
    this._retractTimer = 0;
    this._reenterTimer = 0;
    this._hasInitialShown = false;
    this._observer = null;

    this._onArchive = () => this.triggerArchive();
    this._onDraft = () => this.triggerDraft();
    this._onUndo = this._onUndo.bind(this);
    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onFocusIn = this._onFocusIn.bind(this);
    this._onFocusOut = this._onFocusOut.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._btnArchive.addEventListener('click', this._onArchive);
    this._btnDraft.addEventListener('click', this._onDraft);
    this._undoBtn.addEventListener('click', this._onUndo);
    this._toast.addEventListener('pointerenter', this._onPointerEnter);
    this._toast.addEventListener('pointerleave', this._onPointerLeave);
    this._toast.addEventListener('focusin', this._onFocusIn);
    this._toast.addEventListener('focusout', this._onFocusOut);

    this._syncOrigin();

    if (!this._hasInitialShown) {
      if (typeof IntersectionObserver === 'function') {
        this._observer = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting) && !this._hasInitialShown) {
            this._hasInitialShown = true;
            this._observer?.disconnect();
            this._observer = null;
            this._showToast('archive', false);
          }
        }, { threshold: 0.25 });
        this._observer.observe(this);
      } else {
        this._hasInitialShown = true;
        this._showToast('archive', false);
      }
    }
  }

  disconnectedCallback() {
    this._btnArchive.removeEventListener('click', this._onArchive);
    this._btnDraft.removeEventListener('click', this._onDraft);
    this._undoBtn.removeEventListener('click', this._onUndo);
    this._toast.removeEventListener('pointerenter', this._onPointerEnter);
    this._toast.removeEventListener('pointerleave', this._onPointerLeave);
    this._toast.removeEventListener('focusin', this._onFocusIn);
    this._toast.removeEventListener('focusout', this._onFocusOut);
    this._observer?.disconnect();
    this._observer = null;
    this._stopTimers();
  }

  attributeChangedCallback(name) {
    if (name === 'position') {
      this._syncOrigin();
    } else if (name === 'paused') {
      this._syncPauseVisuals();
      if (this._visible && !this._restored && !this._isPaused && !this._raf) {
        this._lastTs = performance.now();
        this._raf = requestAnimationFrame(this._tick);
      }
    } else if (name === 'duration' && this._visible && !this._restored) {
      this._totalMs = this._durationMs;
      this._remainingMs = Math.min(this._remainingMs, this._totalMs);
      this._renderProgress();
    }
  }

  get _durationMs() {
    const sec = Number(this.getAttribute('duration'));
    return (Number.isFinite(sec) && sec >= 2 ? sec : 5) * 1000;
  }

  get _attrPaused() {
    const raw = this.getAttribute('paused');
    return raw === '' || raw === 'true';
  }

  get _isPaused() {
    return this._attrPaused || this._hoverPaused || this._focusPaused;
  }

  _syncOrigin() {
    const pos = this.getAttribute('position') === 'center' ? 'center' : 'right';
    this._toast.dataset.origin = pos;
  }

  _stopTimers() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearTimeout(this._retractTimer);
    this._retractTimer = 0;
    clearTimeout(this._reenterTimer);
    this._reenterTimer = 0;
  }

  triggerArchive() {
    this._hasInitialShown = true;
    this._showToast('archive', true);
  }

  triggerDraft() {
    this._hasInitialShown = true;
    this._showToast('draft', true);
  }

  reset() {
    this.triggerArchive();
  }

  _showToast(key, emit = true) {
    this._stopTimers();
    this._activeKey = ACTIONS[key] ? key : 'archive';
    const meta = ACTIONS[this._activeKey];
    const wasVisible = this._visible;

    this._restored = false;
    this._totalMs = this._durationMs;
    this._remainingMs = this._totalMs;
    this._toast.classList.remove('is-restored');
    this._rightEl.hidden = false;
    this._titleEl.textContent = meta.title;
    this._syncOrigin();
    this._renderProgress();
    this._syncPauseVisuals();

    const reveal = () => {
      this._visible = true;
      this._lane.dataset.visible = 'true';
      this._lastTs = performance.now();
      cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(this._tick);
    };

    if (wasVisible) {
      // Crisp micro-retract and spring re-entry from the right
      this._lane.dataset.visible = 'false';
      this._reenterTimer = setTimeout(reveal, 95);
    } else {
      requestAnimationFrame(reveal);
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-toast-open', {
        bubbles: true,
        composed: true,
        detail: { action: this._activeKey, title: meta.title, duration: this._totalMs }
      }));
    }
  }

  _dismiss() {
    this._stopTimers();
    this._visible = false;
    this._hoverPaused = false;
    this._focusPaused = false;
    this._lane.dataset.visible = 'false';
    this._toast.classList.remove('is-paused', 'is-restored');
  }

  _onPointerEnter() {
    if (!this._visible || this._restored) return;
    this._hoverPaused = true;
    this._syncPauseVisuals();
  }

  _onPointerLeave() {
    this._hoverPaused = false;
    this._syncPauseVisuals();
    if (this._visible && !this._restored && !this._isPaused) {
      this._lastTs = performance.now();
      if (!this._raf) {
        this._raf = requestAnimationFrame(this._tick);
      }
    }
  }

  _onFocusIn() {
    if (!this._visible || this._restored) return;
    this._focusPaused = true;
    this._syncPauseVisuals();
  }

  _onFocusOut(event) {
    if (event.relatedTarget && this._toast.contains(event.relatedTarget)) return;
    this._focusPaused = false;
    this._syncPauseVisuals();
    if (this._visible && !this._restored && !this._isPaused) {
      this._lastTs = performance.now();
      if (!this._raf) {
        this._raf = requestAnimationFrame(this._tick);
      }
    }
  }

  _syncPauseVisuals() {
    if (this._restored) {
      this._toast.classList.remove('is-paused');
      return;
    }
    const paused = this._isPaused;
    this._toast.classList.toggle('is-paused', paused);
    this._subEl.textContent = paused ? 'Paused' : 'Hover to pause';
  }

  _renderProgress() {
    const ratio = this._totalMs > 0 ? Math.max(0, Math.min(1, this._remainingMs / this._totalMs)) : 0;
    this._progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    const secs = Math.max(0, this._remainingMs / 1000);
    this._countdownEl.textContent = `${secs.toFixed(1)}s`;
  }

  _tick(now) {
    if (!this._visible || this._restored) {
      this._raf = 0;
      return;
    }

    const dt = Math.min(100, Math.max(0, now - this._lastTs));
    this._lastTs = now;

    if (!this._isPaused) {
      this._remainingMs = Math.max(0, this._remainingMs - dt);
      this._renderProgress();
      if (this._remainingMs <= 0) {
        this._dismiss();
        this.dispatchEvent(new CustomEvent('pg-toast-dismiss', {
          bubbles: true,
          composed: true,
          detail: { action: this._activeKey, reason: 'timeout' }
        }));
        return;
      }
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _onUndo(event) {
    event.stopPropagation();
    if (!this._visible || this._restored) return;

    this._stopTimers();
    this._restored = true;
    this._hoverPaused = false;
    this._focusPaused = false;

    const meta = ACTIONS[this._activeKey] || ACTIONS.archive;
    this._toast.classList.remove('is-paused');
    this._toast.classList.add('is-restored');
    this._titleEl.textContent = meta.restoredTitle;
    this._subEl.textContent = meta.restoredSub;
    this._rightEl.hidden = true;

    this.dispatchEvent(new CustomEvent('pg-toast-undo', {
      bubbles: true,
      composed: true,
      detail: { action: this._activeKey }
    }));

    this._retractTimer = setTimeout(() => {
      this._dismiss();
    }, 1150);
  }
}

if (!customElements.get('pg-pause-hover-undo-toast')) {
  customElements.define('pg-pause-hover-undo-toast', PgPauseHoverUndoToast);
}
