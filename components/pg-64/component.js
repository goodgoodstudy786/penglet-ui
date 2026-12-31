const HOURS = [7, 8, 9, 10, 11, 12];
const MINUTES = [0, 15, 30, 45];
const MERIDIEMS = ['AM', 'PM'];

const COL_CONFIG = [
  { key: 'hour', values: HOURS, format: (v) => String(v).padStart(2, '0'), label: 'Hour' },
  { key: 'minute', values: MINUTES, format: (v) => String(v).padStart(2, '0'), label: 'Minute' },
  { key: 'meridiem', values: MERIDIEMS, format: (v) => String(v), label: 'Meridiem' }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 264px;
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

    /* Braun / iOS Tactile 3D Wheel Chassis (236x172px) */
    .chassis {
      position: relative;
      width: 236px;
      height: 172px;
      padding: 8px 10px 8px;
      border-radius: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: var(--pg-twp-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F5F0 100%));
      border: 1px solid var(--pg-twp-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-twp-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-twp-bevel, rgba(23, 23, 23, 0.045)),
        var(--pg-twp-shadow, 0 2px 6px rgba(23, 23, 23, 0.05), 0 16px 34px -12px rgba(23, 23, 23, 0.16));
      transition: background 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
    }

    /* Recessed Drum Shell (unmasked for clean focus ring) */
    .drum-shell {
      position: relative;
      height: 120px;
      border-radius: 15px;
      background: var(--pg-twp-well, linear-gradient(180deg, #EEECE6 0%, #F8F7F3 48%, #EEECE6 100%));
      border: 1px solid var(--pg-twp-well-border, rgba(23, 23, 23, 0.065));
      box-shadow: inset 0 2px 6px var(--pg-twp-well-in, rgba(23, 23, 23, 0.055));
      overflow: hidden;
    }

    .drum-shell:has(.wheel-col:focus-visible) {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    /* Central Optical Highlight Lens */
    .lens {
      position: absolute;
      left: 6px;
      right: 6px;
      top: 50%;
      height: 36px;
      transform: translateY(-50%);
      border-radius: 10px;
      background: var(--pg-twp-lens-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(250, 249, 246, 0.86) 100%));
      border: 1px solid var(--pg-twp-lens-border, rgba(23, 23, 23, 0.1));
      box-shadow:
        inset 0 1px 0 var(--pg-twp-lens-spec, rgba(255, 255, 255, 0.98)),
        0 2px 8px -3px var(--pg-twp-lens-shadow, rgba(23, 23, 23, 0.1));
      pointer-events: none;
      z-index: 1;
      transition: border-color 140ms ease, box-shadow 140ms ease;
    }

    .lens[data-tick='true'] {
      border-color: rgba(253, 109, 32, 0.42);
      box-shadow:
        inset 0 1px 0 var(--pg-twp-lens-spec, rgba(255, 255, 255, 0.98)),
        0 0 0 2px rgba(253, 109, 32, 0.14);
    }

    .lens-dot {
      position: absolute;
      top: 50%;
      width: 3.5px;
      height: 3.5px;
      border-radius: 50%;
      background: #FD6D20;
      transform: translateY(-50%) scale(1);
      opacity: 0.72;
      transition: transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 150ms ease, box-shadow 150ms ease;
    }

    .lens-dot--left { left: 6px; }
    .lens-dot--right { right: 6px; }

    .lens[data-tick='true'] .lens-dot {
      transform: translateY(-50%) scale(1.65);
      opacity: 1;
      box-shadow: 0 0 8px rgba(253, 109, 32, 0.85);
    }

    /* Masked 3D Cylindrical Drum Columns */
    .drum-mask {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr 12px 1fr 0.92fr;
      align-items: center;
      height: 100%;
      padding: 0 12px;
      -webkit-mask-image: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.25) 14%, #000 32%, #000 68%, rgba(0, 0, 0, 0.25) 86%, transparent 100%);
      mask-image: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.25) 14%, #000 32%, #000 68%, rgba(0, 0, 0, 0.25) 86%, transparent 100%);
    }

    .colon {
      display: grid;
      place-items: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--pg-twp-colon, rgba(23, 23, 23, 0.42));
      padding-bottom: 2px;
      pointer-events: none;
    }

    .wheel-col {
      position: relative;
      height: 120px;
      cursor: ns-resize;
      touch-action: none;
      outline: none;
    }

    .wheel-item {
      position: absolute;
      left: 0;
      right: 0;
      top: 50%;
      height: 34px;
      margin-top: -17px;
      display: grid;
      place-items: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 1.0625rem;
      font-weight: 620;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: var(--pg-twp-item-muted, #84817A);
      will-change: transform, opacity;
      transform-origin: center center;
      cursor: pointer;
    }

    .wheel-col[data-col='meridiem'] .wheel-item {
      font-size: 0.78125rem;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .wheel-item[data-center='true'] {
      color: var(--pg-c-ink, #171717);
      font-weight: 700;
    }

    .wheel-col[data-col='meridiem'] .wheel-item[data-center='true'] {
      color: #FD6D20;
    }

    /* Bottom Minimal Readout + Now Micro-Key */
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 28px;
      padding: 2px 3px 0;
    }

    .readout {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .status-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #FD6D20;
      flex-shrink: 0;
    }

    .readout-text {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      color: var(--pg-twp-readout, #52504B);
      white-space: nowrap;
    }

    .now-btn {
      appearance: none;
      height: 22px;
      padding: 0 9px;
      border-radius: 7px;
      border: 1px solid var(--pg-twp-btn-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-twp-btn-bg, #EFECE6);
      color: var(--pg-c-ink, #171717);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition:
        background 150ms ease,
        border-color 150ms ease,
        color 150ms ease,
        transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .now-btn:hover {
      border-color: rgba(253, 109, 32, 0.48);
      color: #FD6D20;
    }

    .now-btn:active {
      transform: scale(0.9);
    }

    .now-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .chassis,
      .lens,
      .lens-dot,
      .now-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='chassis'>
      <div class='drum-shell'>
        <div class='lens' data-tick='false' aria-hidden='true'>
          <span class='lens-dot lens-dot--left'></span>
          <span class='lens-dot lens-dot--right'></span>
        </div>

        <div class='drum-mask'>
          <div class='wheel-col slider-track' data-col='hour' role='listbox' tabindex='0' aria-label='Hour'></div>
          <span class='colon' aria-hidden='true'>:</span>
          <div class='wheel-col slider-track' data-col='minute' role='listbox' tabindex='0' aria-label='Minute'></div>
          <div class='wheel-col slider-track' data-col='meridiem' role='listbox' tabindex='0' aria-label='AM or PM'></div>
        </div>
      </div>

      <div class='footer'>
        <div class='readout' aria-live='polite'>
          <span class='status-dot' aria-hidden='true'></span>
          <span class='readout-text'>Alarm · 08:30 AM</span>
        </div>
        <button class='now-btn' type='button' aria-label='Set wheel to current time'>Now</button>
      </div>
    </div>
  </div>
`;

class PgTactileWheelPicker extends HTMLElement {
  static observedAttributes = ['hour', 'minute', 'meridiem', 'haptic-tick'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._lens = this.shadowRoot.querySelector('.lens');
    this._readout = this.shadowRoot.querySelector('.readout-text');
    this._nowBtn = this.shadowRoot.querySelector('.now-btn');

    this._hapticTick = true;
    this._tickTimer = null;
    this._cols = new Map();

    this._initColumns();
    this._bindNow();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _pulseTick() {
    if (!this._hapticTick) return;
    this._lens.dataset.tick = 'true';
    if (this._tickTimer) clearTimeout(this._tickTimer);
    this._tickTimer = setTimeout(() => {
      this._lens.dataset.tick = 'false';
      this._tickTimer = null;
    }, 150);
  }

  _initColumns() {
    const defaults = { hour: 1, minute: 2, meridiem: 0 };

    for (const cfg of COL_CONFIG) {
      const el = this.shadowRoot.querySelector(`.wheel-col[data-col='${cfg.key}']`);
      el.innerHTML = '';
      const items = cfg.values.map((val, idx) => {
        const node = document.createElement('div');
        node.className = 'wheel-item';
        node.setAttribute('role', 'option');
        node.dataset.idx = String(idx);
        node.textContent = cfg.format(val);
        el.appendChild(node);
        return node;
      });

      const colState = {
        key: cfg.key,
        values: cfg.values,
        format: cfg.format,
        el,
        items,
        pos: defaults[cfg.key],
        index: defaults[cfg.key],
        lastRounded: defaults[cfg.key],
        raf: null,
        dragging: false,
        pointerId: null,
        startY: 0,
        startPos: 0,
        lastY: 0,
        lastTime: 0,
        velocity: 0,
        moved: false,
        scaleY: 1,
        wheelAccum: 0
      };

      this._cols.set(cfg.key, colState);
      this._bindColumn(colState);
      this._renderColumn(colState);
    }

    this._renderReadout();
  }

  _bindColumn(col) {
    const maxIdx = col.values.length - 1;

    col.el.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._cancelAnim(col);
      col.wheelAccum += e.deltaY;
      const threshold = 24;
      if (Math.abs(col.wheelAccum) >= threshold) {
        const step = col.wheelAccum > 0 ? 1 : -1;
        col.wheelAccum = 0;
        const target = Math.max(0, Math.min(maxIdx, col.index + step));
        if (target !== col.index) {
          this._snapColumn(col, target, true);
        } else {
          this._snapColumn(col, target, false);
        }
      }
    }, { passive: false });

    col.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      this._cancelAnim(col);

      const rect = col.el.getBoundingClientRect();
      const baseH = col.el.offsetHeight || 120;
      col.scaleY = rect.height ? rect.height / baseH : 1;

      col.dragging = true;
      col.pointerId = e.pointerId;
      col.startY = e.clientY;
      col.lastY = e.clientY;
      col.startPos = col.pos;
      col.lastTime = performance.now();
      col.velocity = 0;
      col.moved = false;

      try { col.el.setPointerCapture(e.pointerId); } catch (_) {}
    });

    col.el.addEventListener('pointermove', (e) => {
      if (!col.dragging || e.pointerId !== col.pointerId) return;
      const dyTotal = e.clientY - col.startY;
      if (Math.abs(dyTotal) > 4) col.moved = true;

      const now = performance.now();
      const dt = Math.max(8, now - col.lastTime);
      const dyStep = (e.clientY - col.lastY) / (col.scaleY || 1);
      const instVel = -(dyStep / 31) / dt;
      col.velocity = col.velocity * 0.6 + instVel * 0.4;
      col.lastY = e.clientY;
      col.lastTime = now;

      const raw = col.startPos - (dyTotal / (col.scaleY || 1)) / 31;
      let clamped = raw;
      if (raw < 0) clamped = raw * 0.28;
      else if (raw > maxIdx) clamped = maxIdx + (raw - maxIdx) * 0.28;

      col.pos = clamped;
      const rounded = Math.max(0, Math.min(maxIdx, Math.round(col.pos)));
      if (rounded !== col.lastRounded) {
        col.lastRounded = rounded;
        col.index = rounded;
        this._pulseTick();
        this._renderReadout();
      }
      this._renderColumn(col);
    });

    const endDrag = (e, cancelled) => {
      if (!col.dragging || e.pointerId !== col.pointerId) return;
      col.dragging = false;
      col.pointerId = null;
      try { col.el.releasePointerCapture(e.pointerId); } catch (_) {}

      if (cancelled) {
        this._snapColumn(col, col.index, false);
        return;
      }

      if (!col.moved) {
        const hit = e.target.closest('.wheel-item');
        if (hit && hit.dataset.idx !== undefined) {
          const targetIdx = Number(hit.dataset.idx);
          if (!Number.isNaN(targetIdx)) {
            this._snapColumn(col, targetIdx, targetIdx !== col.index);
            return;
          }
        }
        const rect = col.el.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        const delta = e.clientY < midY - 12 ? -1 : (e.clientY > midY + 12 ? 1 : 0);
        const nextIdx = Math.max(0, Math.min(maxIdx, col.index + delta));
        this._snapColumn(col, nextIdx, nextIdx !== col.index);
        return;
      }

      const projected = col.pos + col.velocity * 95;
      const target = Math.max(0, Math.min(maxIdx, Math.round(projected)));
      this._snapColumn(col, target, true);
    };

    col.el.addEventListener('pointerup', (e) => endDrag(e, false));
    col.el.addEventListener('pointercancel', (e) => endDrag(e, true));

    col.el.addEventListener('keydown', (e) => {
      let target = col.index;
      if (e.key === 'ArrowDown') target = Math.min(maxIdx, col.index + 1);
      else if (e.key === 'ArrowUp') target = Math.max(0, col.index - 1);
      else if (e.key === 'Home') target = 0;
      else if (e.key === 'End') target = maxIdx;
      else return;
      e.preventDefault();
      if (target !== col.index) {
        this._snapColumn(col, target, true);
      }
    });
  }

  _bindNow() {
    this._nowBtn.addEventListener('click', () => {
      const now = new Date();
      const rawH = now.getHours();
      const h12 = rawH % 12 || 12;
      const clampedH = Math.max(7, Math.min(12, h12));
      const snappedMin = MINUTES[Math.round(now.getMinutes() / 15) % MINUTES.length];
      const mer = rawH >= 12 ? 'PM' : 'AM';

      const hIdx = Math.max(0, HOURS.indexOf(clampedH));
      const mIdx = Math.max(0, MINUTES.indexOf(snappedMin));
      const pIdx = Math.max(0, MERIDIEMS.indexOf(mer));

      this._snapColumn(this._cols.get('hour'), hIdx, false);
      this._snapColumn(this._cols.get('minute'), mIdx, false);
      this._snapColumn(this._cols.get('meridiem'), pIdx, true);
      this._pulseTick();
    });
  }

  _cancelAnim(col) {
    if (col.raf) {
      cancelAnimationFrame(col.raf);
      col.raf = null;
    }
  }

  _snapColumn(col, targetIdx, emit) {
    this._cancelAnim(col);
    const maxIdx = col.values.length - 1;
    const clampedTarget = Math.max(0, Math.min(maxIdx, targetIdx));
    const prevIdx = col.index;
    col.index = clampedTarget;
    col.lastRounded = clampedTarget;

    if (prevIdx !== clampedTarget) {
      this._pulseTick();
    }

    const from = col.pos;
    const delta = clampedTarget - from;
    const duration = 220;

    if (Math.abs(delta) < 0.002 || this._isReducedMotion()) {
      col.pos = clampedTarget;
      this._renderColumn(col);
      this._renderReadout();
      if (emit) this._emitChange();
      return;
    }

    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      /* 220ms damped mechanical spring detent */
      const ease = 1 - Math.exp(-6.8 * t) * Math.cos(Math.PI * 1.25 * t);
      col.pos = from + delta * ease;
      this._renderColumn(col);
      if (t < 1 && this.isConnected) {
        col.raf = requestAnimationFrame(step);
      } else {
        col.pos = clampedTarget;
        col.raf = null;
        this._renderColumn(col);
        this._renderReadout();
        if (emit) this._emitChange();
      }
    };

    this._renderReadout();
    col.raf = requestAnimationFrame(step);
  }

  _renderColumn(col) {
    col.items.forEach((node, idx) => {
      const offset = idx - col.pos;
      const absOff = Math.abs(offset);
      if (absOff > 2.25) {
        node.style.opacity = '0';
        node.style.pointerEvents = 'none';
        node.dataset.center = 'false';
        node.setAttribute('aria-selected', 'false');
        return;
      }

      const y = Math.sin(offset * 0.56) * 56;
      const rotX = -offset * 26;
      const scale = Math.max(0.74, 1 - absOff * 0.14);
      const opacity = Math.max(0, 1 - absOff * 0.5);
      const isCenter = absOff < 0.35;

      node.style.opacity = opacity.toFixed(3);
      node.style.pointerEvents = 'auto';
      node.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) perspective(240px) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      node.dataset.center = String(isCenter);
      node.setAttribute('aria-selected', String(idx === col.index));
    });
  }

  _renderReadout() {
    const h = HOURS[this._cols.get('hour').index] ?? 8;
    const m = MINUTES[this._cols.get('minute').index] ?? 30;
    const mer = MERIDIEMS[this._cols.get('meridiem').index] ?? 'AM';
    this._readout.textContent = `Alarm · ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${mer}`;
  }

  _emitChange() {
    const hour = HOURS[this._cols.get('hour').index] ?? 8;
    const minute = MINUTES[this._cols.get('minute').index] ?? 30;
    const meridiem = MERIDIEMS[this._cols.get('meridiem').index] ?? 'AM';
    this.dispatchEvent(new CustomEvent('pg-wheel-change', {
      bubbles: true,
      composed: true,
      detail: {
        hour,
        minute,
        meridiem,
        formatted: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${meridiem}`
      }
    }));
  }

  _syncFromAttrs(animate = false) {
    const rawHour = this.getAttribute('hour');
    if (rawHour !== null) {
      const hVal = Math.max(7, Math.min(12, Math.round(Number(rawHour)) || 8));
      const hIdx = Math.max(0, HOURS.indexOf(hVal));
      const col = this._cols.get('hour');
      if (animate && hIdx !== col.index) {
        this._snapColumn(col, hIdx, false);
      } else {
        this._cancelAnim(col);
        col.pos = hIdx;
        col.index = hIdx;
        col.lastRounded = hIdx;
        this._renderColumn(col);
      }
    }

    const rawMin = this.getAttribute('minute');
    if (rawMin !== null) {
      const mNum = Number(rawMin);
      const nearest = MINUTES.reduce((best, curr) =>
        Math.abs(curr - mNum) < Math.abs(best - mNum) ? curr : best, MINUTES[0]);
      const mIdx = Math.max(0, MINUTES.indexOf(nearest));
      const col = this._cols.get('minute');
      if (animate && mIdx !== col.index) {
        this._snapColumn(col, mIdx, false);
      } else {
        this._cancelAnim(col);
        col.pos = mIdx;
        col.index = mIdx;
        col.lastRounded = mIdx;
        this._renderColumn(col);
      }
    }

    const rawMer = this.getAttribute('meridiem');
    if (rawMer !== null) {
      const normalized = rawMer.toUpperCase() === 'PM' ? 'PM' : 'AM';
      const pIdx = MERIDIEMS.indexOf(normalized);
      const col = this._cols.get('meridiem');
      if (animate && pIdx !== col.index) {
        this._snapColumn(col, pIdx, false);
      } else {
        this._cancelAnim(col);
        col.pos = pIdx;
        col.index = pIdx;
        col.lastRounded = pIdx;
        this._renderColumn(col);
      }
    }

    const rawTick = this.getAttribute('haptic-tick');
    if (rawTick !== null) {
      this._hapticTick = rawTick !== 'false';
    }

    this._renderReadout();
  }

  connectedCallback() {
    this._syncFromAttrs(false);
  }

  disconnectedCallback() {
    for (const col of this._cols.values()) {
      this._cancelAnim(col);
    }
    if (this._tickTimer) {
      clearTimeout(this._tickTimer);
      this._tickTimer = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs(true);
  }

  reset() {
    if (this._tickTimer) {
      clearTimeout(this._tickTimer);
      this._tickTimer = null;
    }
    this._lens.dataset.tick = 'false';

    const rawHour = this.getAttribute('hour');
    const hVal = rawHour !== null ? Math.max(7, Math.min(12, Math.round(Number(rawHour)) || 8)) : 8;
    const rawMin = this.getAttribute('minute');
    const mNum = rawMin !== null ? Number(rawMin) : 30;
    const nearestMin = MINUTES.reduce((best, curr) =>
      Math.abs(curr - mNum) < Math.abs(best - mNum) ? curr : best, MINUTES[2]);
    const rawMer = this.getAttribute('meridiem');
    const mer = rawMer && rawMer.toUpperCase() === 'PM' ? 'PM' : 'AM';
    const rawTick = this.getAttribute('haptic-tick');
    this._hapticTick = rawTick !== 'false';

    const targets = {
      hour: Math.max(0, HOURS.indexOf(hVal)),
      minute: Math.max(0, MINUTES.indexOf(nearestMin)),
      meridiem: Math.max(0, MERIDIEMS.indexOf(mer))
    };

    for (const [key, idx] of Object.entries(targets)) {
      const col = this._cols.get(key);
      this._snapColumn(col, idx, false);
    }
    this._renderReadout();
  }
}

if (!customElements.get('pg-tactile-wheel-picker')) {
  customElements.define('pg-tactile-wheel-picker', PgTactileWheelPicker);
}
