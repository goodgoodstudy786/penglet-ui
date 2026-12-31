const ROW_H = 41;
const LIST_H = ROW_H * 4;

const OPTIONS = [
  {
    id: 'urgent',
    label: 'Urgent',
    color: '#F43F5E',
    soft: 'rgba(244, 63, 94, 0.13)',
    border: 'rgba(244, 63, 94, 0.24)'
  },
  {
    id: 'high',
    label: 'High',
    color: '#F59E0B',
    soft: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.26)'
  },
  {
    id: 'medium',
    label: 'Medium',
    color: '#2563EB',
    soft: 'rgba(37, 99, 235, 0.13)',
    border: 'rgba(37, 99, 235, 0.24)'
  },
  {
    id: 'low',
    label: 'Low',
    color: '#10B981',
    soft: 'rgba(16, 185, 129, 0.13)',
    border: 'rgba(16, 185, 129, 0.24)'
  }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 264px;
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
      width: 264px;
      max-width: 100%;
      height: 214px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      touch-action: none;
    }

    /* Resting Status Selection Capsule */
    .trigger-pill {
      position: relative;
      appearance: none;
      width: 218px;
      height: 46px;
      padding: 0 14px 0 16px;
      border-radius: 15px;
      border: 1px solid var(--pg-hsm-border, rgba(23, 23, 23, 0.095));
      background: var(--pg-hsm-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      color: var(--pg-hsm-ink, #171717);
      box-shadow:
        inset 0 1px 0 var(--pg-hsm-spec, rgba(255, 255, 255, 0.96)),
        0 12px 24px -14px var(--pg-hsm-shadow, rgba(15, 23, 42, 0.20)),
        0 2px 6px -2px var(--pg-hsm-shadow-sm, rgba(15, 23, 42, 0.08));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      overflow: hidden;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition:
        opacity 180ms ease,
        transform 240ms cubic-bezier(0.22, 1.3, 0.36, 1),
        border-color 180ms ease,
        box-shadow 180ms ease;
    }

    .trigger-pill:hover {
      border-color: var(--pg-hsm-border-hover, rgba(23, 23, 23, 0.19));
    }

    .trigger-pill:focus-visible {
      box-shadow:
        0 0 0 2.5px var(--active-color, #2563EB),
        0 12px 24px -14px var(--pg-hsm-shadow, rgba(15, 23, 42, 0.20));
    }

    .stage.is-open .trigger-pill {
      opacity: 0;
      transform: scale(0.95);
      pointer-events: none;
    }

    /* Subtle left vertical accent bar */
    .accent-bar {
      position: absolute;
      left: 5px;
      top: 50%;
      width: 3px;
      height: 18px;
      border-radius: 999px;
      transform: translateY(-50%);
      background: var(--active-color, #2563EB);
      transition: background-color 220ms ease;
      pointer-events: none;
    }

    /* Confirmation light-sheen sweep */
    .confirm-sheen {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        112deg,
        transparent 22%,
        var(--active-soft, rgba(37, 99, 235, 0.18)) 48%,
        rgba(255, 255, 255, 0.42) 52%,
        transparent 74%
      );
      transform: translateX(-110%);
      pointer-events: none;
    }

    .trigger-pill.is-flashing .confirm-sheen {
      animation: sheen-sweep 520ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .trigger-pill.is-flashing {
      animation: pill-settle 280ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    @keyframes sheen-sweep {
      from { transform: translateX(-110%); }
      to { transform: translateX(115%); }
    }

    @keyframes pill-settle {
      0% { transform: scale(0.96); }
      52% { transform: scale(1.025); }
      100% { transform: scale(1); }
    }

    .pill-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: 0 0 auto;
      background: var(--active-color, #2563EB);
      box-shadow: 0 0 0 3px var(--active-soft, rgba(37, 99, 235, 0.14));
      transition: background-color 220ms ease, box-shadow 220ms ease;
    }

    .pill-text {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 13px;
      line-height: 1;
      white-space: nowrap;
    }

    .pill-prefix {
      color: var(--pg-hsm-muted, #787671);
      font-weight: 500;
    }

    .pill-sep {
      color: var(--pg-hsm-sep, rgba(23, 23, 23, 0.25));
      font-weight: 700;
    }

    .pill-value {
      color: var(--pg-hsm-ink, #171717);
      font-weight: 650;
      letter-spacing: -0.01em;
    }

    .chevrons {
      width: 14px;
      height: 14px;
      color: var(--pg-hsm-muted, #8A8780);
      flex: 0 0 auto;
    }

    .hint {
      position: absolute;
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 550;
      letter-spacing: 0.03em;
      color: var(--pg-hsm-muted, #94918A);
      white-space: nowrap;
      pointer-events: none;
      transition: opacity 150ms ease;
    }

    .stage.is-open .hint {
      opacity: 0;
    }

    /* Expanded 4-Row Vertical Magnetic Menu Card */
    .menu-card {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 218px;
      padding: 6px;
      border-radius: 18px;
      border: 1px solid var(--pg-hsm-menu-border, rgba(23, 23, 23, 0.10));
      background: var(--pg-hsm-menu-bg, rgba(255, 255, 255, 0.96));
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      box-shadow:
        inset 0 1px 0 var(--pg-hsm-spec, rgba(255, 255, 255, 0.96)),
        0 24px 44px -16px var(--pg-hsm-menu-shadow, rgba(15, 23, 42, 0.26)),
        0 4px 12px -4px rgba(15, 23, 42, 0.10);
      transform: translate(-50%, -50%) scale(0.92, 0.56);
      opacity: 0;
      pointer-events: none;
      z-index: 10;
      will-change: transform, opacity;
      transition:
        opacity 190ms ease,
        transform 280ms cubic-bezier(0.22, 1.24, 0.36, 1);
    }

    .stage.is-open .menu-card {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1, 1);
      pointer-events: auto;
    }

    .menu-list {
      position: relative;
      height: 164px;
      display: flex;
      flex-direction: column;
    }

    /* Magnetic floating highlight slider behind rows */
    .mag-slider {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 39px;
      border-radius: 11px;
      background: var(--hover-soft, rgba(37, 99, 235, 0.13));
      border: 1px solid var(--hover-border, rgba(37, 99, 235, 0.24));
      box-shadow: 0 4px 12px -6px var(--hover-soft, rgba(37, 99, 235, 0.3));
      pointer-events: none;
      will-change: transform;
      transition:
        background-color 180ms ease,
        border-color 180ms ease;
    }

    .menu-item {
      position: relative;
      z-index: 2;
      appearance: none;
      border: 0;
      background: transparent;
      width: 100%;
      height: 41px;
      padding: 0 11px;
      border-radius: 11px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      color: var(--pg-hsm-ink, #171717);
      font-family: inherit;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    .item-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      transition: transform 200ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .menu-item.is-hovered .item-left {
      transform: translateX(4px);
    }

    .item-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: 0 0 auto;
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .menu-item.is-hovered .item-dot {
      transform: scale(1.2);
    }

    .item-label {
      font-size: 13px;
      font-weight: 520;
      letter-spacing: -0.01em;
      color: var(--pg-hsm-row-ink, #404040);
      transition: color 140ms ease, font-weight 140ms ease;
    }

    .menu-item.is-hovered .item-label,
    .menu-item.is-selected .item-label {
      color: var(--pg-hsm-ink, #171717);
      font-weight: 660;
    }

    .item-check {
      width: 14px;
      height: 14px;
      opacity: 0;
      transform: scale(0.7);
      transition:
        opacity 160ms ease,
        transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .menu-item.is-selected .item-check {
      opacity: 1;
      transform: scale(1);
    }

    .menu-item:focus-visible {
      box-shadow: inset 0 0 0 1.5px var(--active-color, #2563EB);
    }

    @media (prefers-reduced-motion: reduce) {
      .trigger-pill,
      .menu-card,
      .item-left,
      .item-dot,
      .item-check {
        transition-duration: 0.01ms !important;
      }
      .trigger-pill.is-flashing,
      .trigger-pill.is-flashing .confirm-sheen {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <button type="button" class="trigger-pill" id="trigger-pill" aria-haspopup="listbox" aria-expanded="false">
      <span class="accent-bar" aria-hidden="true"></span>
      <span class="confirm-sheen" aria-hidden="true"></span>
      <span class="pill-left">
        <span class="status-dot" aria-hidden="true"></span>
        <span class="pill-text">
          <span class="pill-prefix" id="pill-prefix">Priority</span>
          <span class="pill-sep" aria-hidden="true">·</span>
          <span class="pill-value" id="pill-value">Medium</span>
        </span>
      </span>
      <svg class="chevrons" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="7 9 12 4 17 9"/>
        <polyline points="7 15 12 20 17 15"/>
      </svg>
    </button>

    <div class="hint">Hold &amp; slide · or click</div>

    <div class="menu-card" id="menu-card" role="listbox" aria-label="Select priority">
      <div class="menu-list" id="menu-list">
        <div class="mag-slider" id="mag-slider" aria-hidden="true"></div>
      </div>
    </div>
  </div>
`;

export class PgHoldAndSlideGestureMenu extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'open', 'label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._pill = this.shadowRoot.getElementById('trigger-pill');
    this._pillPrefix = this.shadowRoot.getElementById('pill-prefix');
    this._pillValue = this.shadowRoot.getElementById('pill-value');
    this._menuCard = this.shadowRoot.getElementById('menu-card');
    this._menuList = this.shadowRoot.getElementById('menu-list');
    this._slider = this.shadowRoot.getElementById('mag-slider');

    this._selectedIdx = 2; // Medium
    this._hoverIdx = 2;
    this._isOpen = false;
    this._stickyOpen = false;
    this._gestureActive = false;

    this._downClientY = 0;
    this._downTime = 0;
    this._movedDist = 0;

    // Magnetic slider spring state
    this._sliderY = this._selectedIdx * ROW_H + 1;
    this._sliderVel = 0;
    this._microPull = 0;
    this._raf = 0;
    this._lastTs = 0;
    this._flashTimer = 0;
    this._rowEls = [];

    this._onPillPointerDown = this._onPillPointerDown.bind(this);
    this._onPillKeyDown = this._onPillKeyDown.bind(this);
    this._onGestureMove = this._onGestureMove.bind(this);
    this._onGestureUp = this._onGestureUp.bind(this);
    this._onMenuPointerMove = this._onMenuPointerMove.bind(this);
    this._onMenuKeyDown = this._onMenuKeyDown.bind(this);
    this._onOutsidePointerDown = this._onOutsidePointerDown.bind(this);
    this._tick = this._tick.bind(this);

    this._buildRows();
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyActiveTheme();
    this._applyHoverTheme();
    this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;

    this._pill.addEventListener('pointerdown', this._onPillPointerDown);
    this._pill.addEventListener('keydown', this._onPillKeyDown);
    this._menuList.addEventListener('pointermove', this._onMenuPointerMove);
    this._menuCard.addEventListener('keydown', this._onMenuKeyDown);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearTimeout(this._flashTimer);
    this._pill.removeEventListener('pointerdown', this._onPillPointerDown);
    this._pill.removeEventListener('keydown', this._onPillKeyDown);
    this._menuList.removeEventListener('pointermove', this._onMenuPointerMove);
    this._menuCard.removeEventListener('keydown', this._onMenuKeyDown);
    window.removeEventListener('pointermove', this._onGestureMove);
    window.removeEventListener('pointerup', this._onGestureUp);
    window.removeEventListener('pointercancel', this._onGestureUp);
    window.removeEventListener('pointerdown', this._onOutsidePointerDown, true);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _buildRows() {
    this._rowEls = [];
    OPTIONS.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === this._selectedIdx));
      btn.dataset.idx = String(idx);
      btn.innerHTML = `
        <span class="item-left">
          <span class="item-dot" style="background:${opt.color}"></span>
          <span class="item-label">${opt.label}</span>
        </span>
        <svg class="item-check" viewBox="0 0 24 24" fill="none" stroke="${opt.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      `;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._stickyOpen) {
          this._commitSelection(idx, true);
        }
      });

      this._menuList.append(btn);
      this._rowEls.push(btn);
    });
  }

  _syncFromAttributes() {
    const label = this.getAttribute('label');
    this._pillPrefix.textContent = label && label.trim() ? label.trim() : 'Priority';

    const rawVal = String(this.getAttribute('value') || '').trim().toLowerCase();
    const foundIdx = OPTIONS.findIndex((o) => o.id === rawVal);
    if (foundIdx >= 0 && foundIdx !== this._selectedIdx) {
      this._selectedIdx = foundIdx;
      this._hoverIdx = foundIdx;
      this._sliderY = foundIdx * ROW_H + 1;
      this._applyActiveTheme();
      this._applyHoverTheme();
      this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;
    }

    const rawOpen = this.getAttribute('open');
    const wantOpen = rawOpen === '' || rawOpen === 'true';
    if (wantOpen !== this._isOpen) {
      if (wantOpen) {
        this._openMenu(true, false);
      } else {
        this._closeMenu(false);
      }
    }
  }

  reset() {
    this._selectedIdx = 2;
    this._hoverIdx = 2;
    this._sliderY = 2 * ROW_H + 1;
    this._sliderVel = 0;
    this._microPull = 0;
    this._closeMenu(false);
    this._applyActiveTheme();
    this._applyHoverTheme();
    this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;
  }

  _applyActiveTheme() {
    const opt = OPTIONS[this._selectedIdx];
    this._stage.style.setProperty('--active-color', opt.color);
    this._stage.style.setProperty('--active-soft', opt.soft);
    this._pillValue.textContent = opt.label;
    this._rowEls.forEach((el, idx) => {
      const sel = idx === this._selectedIdx;
      el.classList.toggle('is-selected', sel);
      el.setAttribute('aria-selected', String(sel));
    });
  }

  _applyHoverTheme() {
    const opt = OPTIONS[this._hoverIdx];
    this._stage.style.setProperty('--hover-soft', opt.soft);
    this._stage.style.setProperty('--hover-border', opt.border);
    this._rowEls.forEach((el, idx) => {
      el.classList.toggle('is-hovered', idx === this._hoverIdx);
    });
  }

  _openMenu(sticky = false, emit = true) {
    this._isOpen = true;
    this._stickyOpen = sticky;
    this._hoverIdx = this._selectedIdx;
    this._microPull = 0;
    this._sliderY = this._hoverIdx * ROW_H + 1;
    this._sliderVel = 0;
    this._applyHoverTheme();
    this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;

    this._stage.classList.add('is-open');
    this._pill.setAttribute('aria-expanded', 'true');

    if (sticky) {
      window.addEventListener('pointerdown', this._onOutsidePointerDown, true);
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'open', value: true }
      }));
    }
  }

  _closeMenu(emit = true) {
    this._isOpen = false;
    this._stickyOpen = false;
    this._gestureActive = false;
    this._microPull = 0;
    this._stage.classList.remove('is-open');
    this._pill.setAttribute('aria-expanded', 'false');
    window.removeEventListener('pointerdown', this._onOutsidePointerDown, true);

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'open', value: false }
      }));
    }
  }

  _commitSelection(idx, emit = true) {
    const clamped = clamp(idx, 0, OPTIONS.length - 1);
    const opt = OPTIONS[clamped];
    this._selectedIdx = clamped;
    this._hoverIdx = clamped;
    this._applyActiveTheme();
    this._applyHoverTheme();
    this._closeMenu(emit);

    if (!this._prefersReducedMotion()) {
      this._pill.classList.remove('is-flashing');
      void this._pill.offsetWidth;
      this._pill.classList.add('is-flashing');
      clearTimeout(this._flashTimer);
      this._flashTimer = setTimeout(() => this._pill.classList.remove('is-flashing'), 540);
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-priority-change', {
        bubbles: true,
        composed: true,
        detail: { value: opt.id, label: opt.label, color: opt.color }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'value', value: opt.id }
      }));
    }
  }

  _updateHoverFromClientY(clientY) {
    const rect = this._menuList.getBoundingClientRect();
    if (!rect.height) return;
    const localY = (clientY - rect.top) * (LIST_H / rect.height);
    const idx = clamp(Math.floor(localY / ROW_H), 0, OPTIONS.length - 1);
    const rowCenter = idx * ROW_H + ROW_H * 0.5;
    this._microPull = clamp((localY - rowCenter) * 0.14, -3.2, 3.2);

    if (idx !== this._hoverIdx) {
      this._hoverIdx = idx;
      this._applyHoverTheme();
    }

    if (this._prefersReducedMotion()) {
      this._sliderY = this._hoverIdx * ROW_H + 1;
      this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;
    } else {
      this._startLoop();
    }
  }

  _onPillPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();

    this._gestureActive = true;
    this._downClientY = event.clientY;
    this._downTime = performance.now();
    this._movedDist = 0;

    this._openMenu(false, true);

    try {
      this._pill.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onGestureMove);
    window.addEventListener('pointerup', this._onGestureUp);
    window.addEventListener('pointercancel', this._onGestureUp);
  }

  _onGestureMove(event) {
    if (!this._gestureActive) return;
    this._movedDist = Math.max(this._movedDist, Math.abs(event.clientY - this._downClientY));
    this._updateHoverFromClientY(event.clientY);
  }

  _onGestureUp(event) {
    if (!this._gestureActive) return;
    event.stopPropagation();
    this._gestureActive = false;

    window.removeEventListener('pointermove', this._onGestureMove);
    window.removeEventListener('pointerup', this._onGestureUp);
    window.removeEventListener('pointercancel', this._onGestureUp);

    const elapsed = performance.now() - this._downTime;
    const isHoldOrSlide = this._movedDist >= 8 || elapsed >= 240;

    if (isHoldOrSlide) {
      this._commitSelection(this._hoverIdx, true);
    } else {
      // Brief click without dragging -> stay open for secondary click selection
      this._stickyOpen = true;
      this._microPull = 0;
      this._startLoop();
      window.addEventListener('pointerdown', this._onOutsidePointerDown, true);
    }
  }

  _onMenuPointerMove(event) {
    if (!this._stickyOpen || this._gestureActive) return;
    this._updateHoverFromClientY(event.clientY);
  }

  _onOutsidePointerDown(event) {
    if (!this._stickyOpen) return;
    const path = event.composedPath ? event.composedPath() : [];
    if (!path.includes(this._menuCard) && !path.includes(this._pill)) {
      this._closeMenu(true);
    }
  }

  _onPillKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this._openMenu(true, true);
      this._rowEls[this._selectedIdx]?.focus();
    }
  }

  _onMenuKeyDown(event) {
    if (!this._isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this._closeMenu(true);
      this._pill.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this._hoverIdx = (this._hoverIdx + 1) % OPTIONS.length;
      this._microPull = 0;
      this._applyHoverTheme();
      this._rowEls[this._hoverIdx]?.focus();
      this._startLoop();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this._hoverIdx = (this._hoverIdx - 1 + OPTIONS.length) % OPTIONS.length;
      this._microPull = 0;
      this._applyHoverTheme();
      this._rowEls[this._hoverIdx]?.focus();
      this._startLoop();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._commitSelection(this._hoverIdx, true);
      this._pill.focus();
    }
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const targetY = this._hoverIdx * ROW_H + 1 + (this._gestureActive ? this._microPull : 0);
    const k = 380;
    const c = 25;
    const acc = (targetY - this._sliderY) * k - this._sliderVel * c;
    this._sliderVel += acc * dt;
    this._sliderY += this._sliderVel * dt;

    this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;

    if (!this._gestureActive && Math.abs(targetY - this._sliderY) < 0.08 && Math.abs(this._sliderVel) < 0.2) {
      this._sliderY = targetY;
      this._sliderVel = 0;
      this._slider.style.transform = `translate3d(0, ${this._sliderY.toFixed(2)}px, 0)`;
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }
}

if (!customElements.get('pg-hold-and-slide-gesture-menu')) {
  customElements.define('pg-hold-and-slide-gesture-menu', PgHoldAndSlideGestureMenu);
}
