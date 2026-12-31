const CANVAS_W = 280;
const CANVAS_H = 74;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: inline-block;
      width: 280px;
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
      position: relative;
      width: 280px;
      max-width: 100%;
      height: 176px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    /* Upper paper-feed chamber (clips document cleanly into the top slot) */
    .feed-chamber {
      position: absolute;
      top: 8px;
      left: 50%;
      width: 132px;
      height: 58px;
      transform: translateX(-50%);
      overflow: hidden;
      pointer-events: none;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      z-index: 1;
    }

    .paper-slip {
      position: relative;
      width: 66px;
      height: 46px;
      margin-bottom: -2px;
      border-radius: 6px 6px 2px 2px;
      background: var(--pg-sdb-paper-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F5F0 100%));
      border: 1px solid var(--pg-sdb-paper-border, rgba(23, 23, 23, 0.12));
      border-bottom: 0;
      box-shadow:
        0 6px 14px -4px var(--pg-sdb-paper-shadow, rgba(23, 23, 23, 0.12)),
        inset 0 1px 0 rgba(255, 255, 255, 0.85);
      padding: 8px 9px 6px;
      display: flex;
      flex-direction: column;
      gap: 4.5px;
      transform: translateY(52px) scale(0.94);
      opacity: 0;
      transition:
        transform 320ms cubic-bezier(0.22, 1.24, 0.36, 1),
        opacity 180ms ease;
      will-change: transform, opacity;
    }

    .paper-slip::after {
      content: "";
      position: absolute;
      top: -1px;
      right: -1px;
      width: 11px;
      height: 11px;
      border-bottom-left-radius: 3px;
      background: var(--pg-sdb-paper-fold, #EAE7DF);
      border-left: 1px solid var(--pg-sdb-paper-border, rgba(23, 23, 23, 0.10));
      border-bottom: 1px solid var(--pg-sdb-paper-border, rgba(23, 23, 23, 0.10));
    }

    .paper-bar {
      height: 2.5px;
      border-radius: 99px;
      background: var(--pg-sdb-paper-line, rgba(23, 23, 23, 0.18));
    }

    .paper-bar.accent {
      width: 44%;
      height: 3px;
      background: #FF4F17;
      opacity: 0.88;
    }

    .paper-bar.l1 { width: 82%; }
    .paper-bar.l2 { width: 96%; }
    .paper-bar.l3 { width: 64%; }

    .stage[data-state="confirm"] .paper-slip {
      transform: translateY(0px) scale(1);
      opacity: 1;
    }

    .stage[data-state="shredding"] .paper-slip {
      transform: translateY(50px) scale(0.98);
      opacity: 1;
      transition:
        transform 420ms cubic-bezier(0.32, 0.04, 0.58, 1),
        opacity 120ms ease 320ms;
    }

    /* Main row: shredder capsule + contextual cancel/undo pill */
    .control-row {
      position: relative;
      z-index: 3;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: -14px;
    }

    .chassis {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .stage[data-state="shredding"] .chassis {
      animation: shred-vibrate 440ms linear;
    }

    @keyframes shred-vibrate {
      0%, 100% { transform: translate3d(0, 0, 0); }
      10% { transform: translate3d(-1.1px, 0.6px, 0); }
      20% { transform: translate3d(1.2px, -0.5px, 0); }
      30% { transform: translate3d(-1.0px, -0.6px, 0); }
      40% { transform: translate3d(1.1px, 0.5px, 0); }
      50% { transform: translate3d(-0.9px, 0.4px, 0); }
      60% { transform: translate3d(0.9px, -0.4px, 0); }
      70% { transform: translate3d(-0.7px, 0.3px, 0); }
      82% { transform: translate3d(0.5px, -0.2px, 0); }
      92% { transform: translate3d(-0.3px, 0.1px, 0); }
    }

    /* Top & bottom precision shredder slots */
    .slot {
      position: absolute;
      left: 50%;
      width: 78px;
      height: 3.5px;
      transform: translateX(-50%) scaleX(0.45);
      border-radius: 99px;
      background: var(--pg-sdb-slot, rgba(23, 23, 23, 0.55));
      opacity: 0;
      pointer-events: none;
      transition:
        opacity 200ms ease,
        transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 4;
    }

    .slot-top {
      top: -1.5px;
      box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.45);
    }

    .slot-bottom {
      bottom: -1.5px;
      box-shadow: inset 0 -1px 1px rgba(0, 0, 0, 0.4);
    }

    .stage[data-state="confirm"] .slot-top,
    .stage[data-state="shredding"] .slot-top {
      opacity: 0.92;
      transform: translateX(-50%) scaleX(1);
    }

    .stage[data-state="shredding"] .slot-bottom {
      opacity: 0.92;
      transform: translateX(-50%) scaleX(1);
    }

    .main-btn {
      position: relative;
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 44px;
      min-width: 144px;
      padding: 0 20px;
      border-radius: 999px;
      border: 1px solid var(--pg-sdb-border, rgba(23, 23, 23, 0.11));
      background: var(--pg-sdb-bg, linear-gradient(180deg, #FFFFFF 0%, #F5F4F0 100%));
      color: var(--pg-sdb-ink, #171717);
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 560;
      letter-spacing: -0.012em;
      cursor: pointer;
      overflow: hidden;
      box-shadow:
        0 1px 2px var(--pg-sdb-shadow-sm, rgba(23, 23, 23, 0.05)),
        0 8px 20px -8px var(--pg-sdb-shadow, rgba(23, 23, 23, 0.14)),
        inset 0 1px 0 var(--pg-sdb-spec, rgba(255, 255, 255, 0.92));
      transition:
        background 240ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 220ms ease,
        color 200ms ease,
        box-shadow 240ms ease,
        padding 240ms cubic-bezier(0.22, 1, 0.36, 1),
        min-width 240ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .main-btn:hover {
      border-color: var(--pg-sdb-border-hover, rgba(23, 23, 23, 0.22));
      box-shadow:
        0 2px 4px var(--pg-sdb-shadow-sm, rgba(23, 23, 23, 0.07)),
        0 12px 24px -8px var(--pg-sdb-shadow, rgba(23, 23, 23, 0.18)),
        inset 0 1px 0 var(--pg-sdb-spec, rgba(255, 255, 255, 0.96));
    }

    .main-btn:active {
      transform: scale(0.965);
    }

    .main-btn:focus-visible {
      outline: 2px solid #FF4F17;
      outline-offset: 3px;
    }

    /* Confirm / Shredding vermilion alert state */
    .stage[data-state="confirm"] .main-btn,
    .stage[data-state="shredding"] .main-btn {
      background: linear-gradient(180deg, #FF5520 0%, #DF3414 100%);
      border-color: rgba(180, 32, 8, 0.32);
      color: #FFFFFF;
      min-width: 158px;
      box-shadow:
        0 2px 4px rgba(223, 52, 20, 0.18),
        0 12px 26px -6px rgba(223, 52, 20, 0.38),
        inset 0 1px 0 rgba(255, 255, 255, 0.28);
    }

    .stage[data-state="shredding"] .main-btn {
      cursor: default;
      pointer-events: none;
    }

    /* Auto-cancel hairline timer along bottom rim of confirm button */
    .confirm-timer {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 2px;
      height: 2px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.52);
      transform-origin: left center;
      transform: scaleX(0);
      opacity: 0;
      pointer-events: none;
    }

    .stage[data-state="confirm"] .confirm-timer {
      opacity: 1;
    }

    /* Deleted calm muted pill state */
    .stage[data-state="deleted"] .main-btn {
      background: var(--pg-sdb-done-bg, #EFECE6);
      border-color: var(--pg-sdb-done-border, rgba(23, 23, 23, 0.08));
      color: var(--pg-sdb-done-ink, #68665F);
      min-width: 112px;
      padding: 0 16px;
      box-shadow: none;
      cursor: default;
      pointer-events: none;
    }

    .icon-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      flex-shrink: 0;
    }

    .icon-wrap svg {
      width: 15px;
      height: 15px;
      display: block;
    }

    .label-text {
      white-space: nowrap;
      line-height: 1;
    }

    /* Contextual secondary pill: Cancel × or Undo */
    .aux-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      height: 36px;
      border-radius: 999px;
      border: 1px solid var(--pg-sdb-aux-border, rgba(23, 23, 23, 0.11));
      background: var(--pg-sdb-aux-bg, rgba(255, 255, 255, 0.88));
      color: var(--pg-sdb-aux-ink, #575652);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 560;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow: 0 4px 12px -4px var(--pg-sdb-shadow-sm, rgba(23, 23, 23, 0.08));
      transition:
        opacity 200ms ease,
        transform 240ms cubic-bezier(0.22, 1.2, 0.36, 1),
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .aux-btn:hover {
      color: var(--pg-sdb-ink, #171717);
      border-color: var(--pg-sdb-border-hover, rgba(23, 23, 23, 0.24));
      background: var(--pg-sdb-aux-hover, #FFFFFF);
    }

    .aux-btn:active {
      transform: scale(0.93);
    }

    .aux-btn:focus-visible {
      outline: 2px solid #FF4F17;
      outline-offset: 2px;
    }

    .cancel-btn {
      width: 36px;
      padding: 0;
    }

    .undo-btn {
      padding: 0 14px;
      color: #FF4F17;
      border-color: var(--pg-sdb-undo-border, rgba(255, 79, 23, 0.28));
      background: var(--pg-sdb-undo-bg, rgba(255, 79, 23, 0.06));
    }

    .undo-btn:hover {
      color: #FFFFFF;
      background: #FF4F17;
      border-color: #FF4F17;
    }

    /* Lower shredded strips high-DPR canvas */
    .shred-canvas {
      position: absolute;
      top: 98px;
      left: 50%;
      width: 280px;
      height: 74px;
      transform: translateX(-50%);
      pointer-events: none;
      z-index: 2;
    }

    @media (prefers-reduced-motion: reduce) {
      .stage[data-state="shredding"] .chassis {
        animation: none;
      }
      .paper-slip,
      .main-btn,
      .aux-btn,
      .slot {
        transition-duration: 120ms;
      }
    }
  </style>

  <div class="stage" data-state="idle">
    <div class="feed-chamber" aria-hidden="true">
      <div class="paper-slip">
        <span class="paper-bar accent"></span>
        <span class="paper-bar l1"></span>
        <span class="paper-bar l2"></span>
        <span class="paper-bar l3"></span>
      </div>
    </div>

    <div class="control-row">
      <div class="chassis">
        <span class="slot slot-top" aria-hidden="true"></span>
        <button type="button" class="main-btn" id="main-btn">
          <span class="icon-wrap" id="main-icon" aria-hidden="true"></span>
          <span class="label-text" id="main-label">Delete File</span>
          <span class="confirm-timer" id="confirm-timer" aria-hidden="true"></span>
        </button>
        <span class="slot slot-bottom" aria-hidden="true"></span>
      </div>

      <button type="button" class="aux-btn cancel-btn" id="cancel-btn" aria-label="Cancel deletion" hidden>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>

      <button type="button" class="aux-btn undo-btn" id="undo-btn" hidden>
        <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 7v6h6"/>
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
        </svg>
        <span>Undo</span>
      </button>
    </div>

    <canvas class="shred-canvas" id="shred-canvas" aria-hidden="true"></canvas>
  </div>
`;

const ICON_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;
const ICON_SHRED = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10V5a2 2 0 0 1 2-2h7l5 5v2"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="6" y1="16" x2="6" y2="20"/><line x1="10" y1="16" x2="10" y2="21"/><line x1="14" y1="16" x2="14" y2="20"/><line x1="18" y1="16" x2="18" y2="19"/></svg>`;
const ICON_DONE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

export class PgShredderDeleteButton extends HTMLElement {
  static get observedAttributes() {
    return ['label', 'confirm-label', 'timeout', 'strips'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._mainBtn = this.shadowRoot.getElementById('main-btn');
    this._mainIcon = this.shadowRoot.getElementById('main-icon');
    this._mainLabel = this.shadowRoot.getElementById('main-label');
    this._timerBar = this.shadowRoot.getElementById('confirm-timer');
    this._cancelBtn = this.shadowRoot.getElementById('cancel-btn');
    this._undoBtn = this.shadowRoot.getElementById('undo-btn');
    this._canvas = this.shadowRoot.getElementById('shred-canvas');
    this._ctx = this._canvas.getContext('2d');

    this._state = 'idle';
    this._confirmRaf = 0;
    this._confirmStart = 0;
    this._shredTimer = 0;
    this._canvasRaf = 0;
    this._lastFrame = 0;
    this._strips = [];
    this._dpr = 2;

    this._onMainClick = this._onMainClick.bind(this);
    this._onCancelClick = this._onCancelClick.bind(this);
    this._onUndoClick = this._onUndoClick.bind(this);
    this._tickConfirm = this._tickConfirm.bind(this);
    this._tickCanvas = this._tickCanvas.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._mainBtn.addEventListener('click', this._onMainClick);
    this._cancelBtn.addEventListener('click', this._onCancelClick);
    this._undoBtn.addEventListener('click', this._onUndoClick);
    this._syncUI();
  }

  disconnectedCallback() {
    this._mainBtn.removeEventListener('click', this._onMainClick);
    this._cancelBtn.removeEventListener('click', this._onCancelClick);
    this._undoBtn.removeEventListener('click', this._onUndoClick);
    this._clearTimers();
  }

  attributeChangedCallback() {
    this._syncUI();
  }

  get _idleLabel() {
    return this.getAttribute('label') || 'Delete File';
  }

  get _confirmLabel() {
    return this.getAttribute('confirm-label') || 'Confirm Shred';
  }

  get _timeoutMs() {
    const sec = Number(this.getAttribute('timeout'));
    return (Number.isFinite(sec) && sec >= 1.5 ? sec : 3) * 1000;
  }

  get _stripCount() {
    const n = Number(this.getAttribute('strips'));
    return Number.isFinite(n) ? Math.max(6, Math.min(10, Math.round(n))) : 8;
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(CANVAS_W * dpr);
    this._canvas.height = Math.round(CANVAS_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _clearTimers() {
    cancelAnimationFrame(this._confirmRaf);
    this._confirmRaf = 0;
    clearTimeout(this._shredTimer);
    this._shredTimer = 0;
    cancelAnimationFrame(this._canvasRaf);
    this._canvasRaf = 0;
  }

  reset() {
    this._clearTimers();
    this._strips = [];
    this._ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    this._state = 'idle';
    this._syncUI();
  }

  _setState(next) {
    this._state = next;
    this._syncUI();
  }

  _syncUI() {
    this._stage.dataset.state = this._state;
    if (this._state === 'idle') {
      this._mainIcon.innerHTML = ICON_TRASH;
      this._mainLabel.textContent = this._idleLabel;
      this._cancelBtn.hidden = true;
      this._undoBtn.hidden = true;
      this._timerBar.style.transform = 'scaleX(0)';
    } else if (this._state === 'confirm') {
      this._mainIcon.innerHTML = ICON_SHRED;
      this._mainLabel.textContent = this._confirmLabel;
      this._cancelBtn.hidden = false;
      this._undoBtn.hidden = true;
    } else if (this._state === 'shredding') {
      this._mainIcon.innerHTML = ICON_SHRED;
      this._mainLabel.textContent = 'Shredding…';
      this._cancelBtn.hidden = true;
      this._undoBtn.hidden = true;
      this._timerBar.style.transform = 'scaleX(0)';
    } else if (this._state === 'deleted') {
      this._mainIcon.innerHTML = ICON_DONE;
      this._mainLabel.textContent = 'Deleted';
      this._cancelBtn.hidden = true;
      this._undoBtn.hidden = false;
      this._timerBar.style.transform = 'scaleX(0)';
    }
  }

  _onMainClick() {
    if (this._state === 'idle') {
      this._enterConfirm();
    } else if (this._state === 'confirm') {
      this._triggerShred();
    }
  }

  _onCancelClick(event) {
    event.stopPropagation();
    if (this._state !== 'confirm') return;
    cancelAnimationFrame(this._confirmRaf);
    this._confirmRaf = 0;
    this._setState('idle');
    this.dispatchEvent(new CustomEvent('pg-shred-cancel', { bubbles: true, composed: true }));
  }

  _onUndoClick(event) {
    event.stopPropagation();
    if (this._state !== 'deleted') return;
    this.reset();
    this.dispatchEvent(new CustomEvent('pg-shred-undo', { bubbles: true, composed: true }));
  }

  _enterConfirm() {
    cancelAnimationFrame(this._confirmRaf);
    this._setState('confirm');
    this._confirmStart = performance.now();
    this._timerBar.style.transform = 'scaleX(1)';
    this._confirmRaf = requestAnimationFrame(this._tickConfirm);
  }

  _tickConfirm(now) {
    if (this._state !== 'confirm') return;
    const elapsed = now - this._confirmStart;
    const ratio = Math.max(0, 1 - elapsed / this._timeoutMs);
    this._timerBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (ratio <= 0) {
      this._confirmRaf = 0;
      this._setState('idle');
      return;
    }
    this._confirmRaf = requestAnimationFrame(this._tickConfirm);
  }

  _triggerShred() {
    cancelAnimationFrame(this._confirmRaf);
    this._confirmRaf = 0;
    this._setState('shredding');

    this.dispatchEvent(new CustomEvent('pg-shred-confirm', { bubbles: true, composed: true }));

    if (!this._prefersReducedMotion()) {
      this._spawnStrips();
    }

    const doneDelay = this._prefersReducedMotion() ? 220 : 600;
    this._shredTimer = setTimeout(() => {
      if (this._state === 'shredding') {
        this._setState('deleted');
      }
    }, doneDelay);
  }

  _spawnStrips() {
    this._setupCanvas();
    const count = this._stripCount;
    const slotW = 64;
    const startX = (CANVAS_W - slotW) / 2;
    const gap = slotW / count;

    this._strips = Array.from({ length: count }, (_, i) => {
      const centerOffset = (i - (count - 1) / 2) / Math.max(1, (count - 1) / 2);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      return {
        x: startX + gap * (i + 0.5),
        y: -6 - (i % 3) * 3,
        vx: centerOffset * (16 + Math.random() * 14) + (Math.random() - 0.5) * 8,
        vy: 34 + Math.random() * 24,
        gravity: 130 + Math.random() * 55,
        w: Math.max(3.6, gap - 2.6),
        h: 16 + Math.random() * 11,
        angle: centerOffset * 0.08,
        swayAmp: 0.14 + Math.random() * 0.18,
        swayFreq: 5.5 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        delay: 0.04 + Math.abs(centerOffset) * 0.05 + Math.random() * 0.06,
        age: 0,
        life: 0.78 + Math.random() * 0.28,
        hasOrangeInk: i === 1 || i === 2,
        isDark
      };
    });

    this._lastFrame = performance.now();
    cancelAnimationFrame(this._canvasRaf);
    this._canvasRaf = requestAnimationFrame(this._tickCanvas);
  }

  _tickCanvas(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastFrame) / 1000));
    this._lastFrame = now;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    const ctx = this._ctx;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    let alive = 0;
    for (const s of this._strips) {
      s.age += dt;
      if (s.age < s.delay) {
        alive += 1;
        continue;
      }
      const t = s.age - s.delay;
      if (t >= s.life) continue;
      alive += 1;

      s.vy += s.gravity * dt;
      s.vx *= 0.985;
      s.x += (s.vx + Math.sin(t * s.swayFreq + s.phase) * 18) * dt;
      s.y += s.vy * dt;

      const progress = t / s.life;
      const fadeIn = Math.min(1, t / 0.08);
      const fadeOut = progress > 0.55 ? Math.max(0, 1 - (progress - 0.55) / 0.45) : 1;
      const alpha = fadeIn * fadeOut;
      const rot = s.angle + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      ctx.rotate(rot);

      // Paper strip body
      ctx.fillStyle = s.isDark ? '#ECEAE4' : '#FFFFFF';
      ctx.strokeStyle = s.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(23, 23, 23, 0.12)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.roundRect(-s.w / 2, 0, s.w, s.h, 1.4);
      ctx.fill();
      ctx.stroke();

      // Subtle printed micro-markings carried over from the shredded slip
      if (s.hasOrangeInk) {
        ctx.fillStyle = 'rgba(255, 79, 23, 0.78)';
        ctx.fillRect(-s.w / 2 + 0.8, 3.5, Math.max(1.5, s.w - 1.6), 2);
      }
      ctx.fillStyle = s.isDark ? 'rgba(23, 23, 23, 0.28)' : 'rgba(23, 23, 23, 0.16)';
      ctx.fillRect(-s.w / 2 + 0.8, 8.5, Math.max(1.5, s.w - 1.6), 1.4);
      if (s.h > 18) {
        ctx.fillRect(-s.w / 2 + 0.8, 13, Math.max(1.2, s.w - 1.8), 1.4);
      }

      ctx.restore();
    }

    if (alive > 0) {
      this._canvasRaf = requestAnimationFrame(this._tickCanvas);
    } else {
      this._canvasRaf = 0;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }
}

if (!customElements.get('pg-shredder-delete-button')) {
  customElements.define('pg-shredder-delete-button', PgShredderDeleteButton);
}
