const CARD_W = 268;
const CARD_H = 258;
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const HUES = {
  cobalt: { pri: [59, 130, 246], hi: [147, 197, 253], deep: [29, 78, 216] },
  platinum: { pri: [203, 213, 225], hi: [248, 250, 252], deep: [100, 116, 139] },
  emerald: { pri: [16, 185, 129], hi: [110, 231, 183], deep: [4, 120, 87] },
  amber: { pri: [245, 158, 11], hi: [252, 211, 77], deep: [180, 83, 9] }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

function dateKey(y, m, d) {
  return y * 10000 + (m + 1) * 100 + d;
}

function daysBetween(a, b) {
  const t1 = Date.UTC(a.y, a.m, a.d);
  const t2 = Date.UTC(b.y, b.m, b.d);
  return Math.round(Math.abs(t2 - t1) / 86400000) + 1;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 288px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #F4F7FC;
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
      padding: 4px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .cal-card {
      position: relative;
      width: 268px;
      height: 258px;
      border-radius: 26px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-loc-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-loc-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.28), 0 26px 52px -14px rgba(6, 6, 12, 0.46));
      display: flex;
      flex-direction: column;
      padding: 14px 14px 12px;
      --hue-rgb: 59, 130, 246;
      --hi-rgb: 147, 197, 253;
    }

    .cal-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    .glass-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 4;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 18px 26px -18px rgba(var(--hue-rgb), 0.42),
        inset 0 -14px 24px -18px rgba(var(--hue-rgb), 0.26);
    }

    .glass-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.06) 36%,
        rgba(255, 255, 255, 0.03) 64%,
        rgba(var(--hi-rgb), 0.28) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    /* Header Bar */
    .cal-header {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 8px;
    }

    .month-title {
      font-size: 0.84375rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: rgba(255, 255, 255, 0.96);
      padding-left: 4px;
      white-space: nowrap;
    }

    .header-actions {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .nav-btn,
    .sound-btn {
      appearance: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(18, 20, 30, 0.62);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: rgba(255, 255, 255, 0.72);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        color 150ms ease,
        background 150ms ease,
        border-color 150ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .nav-btn:hover,
    .sound-btn:hover {
      color: #FFFFFF;
      background: rgba(34, 38, 54, 0.82);
      border-color: rgba(255, 255, 255, 0.28);
    }

    .nav-btn:active,
    .sound-btn:active {
      transform: scale(0.88);
    }

    .nav-btn:focus-visible,
    .sound-btn:focus-visible,
    .day-cell:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 1px;
    }

    .sound-btn {
      color: rgba(255, 255, 255, 0.44);
    }

    .sound-btn[data-sound='true'] {
      color: #FFFFFF;
      border-color: rgba(var(--hue-rgb), 0.55);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.55);
    }

    .btn-svg {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='true'] .icon-muted { display: none; }
    .sound-btn[data-sound='false'] .icon-on { display: none; }

    /* Weekday Row */
    .weekdays {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      margin-bottom: 4px;
    }

    .weekday {
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.59375rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: rgba(255, 255, 255, 0.36);
      line-height: 1.4;
    }

    /* Date Grid */
    .grid-viewport {
      position: relative;
      z-index: 2;
      flex: 1 1 auto;
      display: flex;
      align-items: center;
      overflow: hidden;
    }

    .days-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      row-gap: 3px;
      transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease;
    }

    .days-grid.slide-left {
      animation: slide-from-right 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .days-grid.slide-right {
      animation: slide-from-left 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes slide-from-right {
      from { opacity: 0.25; transform: translateX(14px); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes slide-from-left {
      from { opacity: 0.25; transform: translateX(-14px); }
      to { opacity: 1; transform: translateX(0); }
    }

    .day-cell {
      appearance: none;
      position: relative;
      height: 25px;
      padding: 0;
      border: 0;
      background: transparent;
      color: rgba(255, 255, 255, 0.78);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.71875rem;
      font-weight: 520;
      font-variant-numeric: tabular-nums;
      display: grid;
      place-items: center;
      cursor: pointer;
      z-index: 1;
      transition: color 150ms ease, transform 140ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .day-cell:active {
      transform: scale(0.9);
    }

    .day-cell.is-outside {
      color: rgba(255, 255, 255, 0.2);
    }

    .day-cell:not(.is-outside):hover {
      color: #FFFFFF;
    }

    /* Translucent Cobalt Range Ribbon */
    .day-cell.is-in-range::before,
    .day-cell.is-range-start::before,
    .day-cell.is-range-end::before {
      content: '';
      position: absolute;
      top: 1px;
      bottom: 1px;
      left: 0;
      right: 0;
      background: rgba(var(--hue-rgb), 0.24);
      z-index: -2;
      animation: ribbon-pop 260ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .day-cell.is-range-start::before {
      left: 50%;
    }

    .day-cell.is-range-end::before {
      right: 50%;
    }

    .day-cell.is-single-end::before {
      display: none;
    }

    .day-cell.is-in-range {
      color: rgba(255, 255, 255, 0.94);
    }

    /* Pure-White Core Luminous Cobalt Endpoint Orb */
    .day-cell.is-endpoint {
      color: #FFFFFF;
      font-weight: 680;
    }

    .day-cell.is-endpoint::after {
      content: '';
      position: absolute;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: radial-gradient(
        circle at 32% 28%,
        rgba(255, 255, 255, 0.94) 0%,
        rgba(var(--hi-rgb), 0.94) 24%,
        rgba(var(--hue-rgb), 0.96) 68%,
        rgba(var(--hue-rgb), 0.88) 100%
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.72),
        0 0 14px rgba(var(--hue-rgb), 0.85),
        0 0 24px -2px rgba(var(--hue-rgb), 0.55);
      z-index: -1;
      animation: orb-pop 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes orb-pop {
      from { transform: scale(0.68); opacity: 0.4; }
      to { transform: scale(1); opacity: 1; }
    }

    @keyframes ribbon-pop {
      from { opacity: 0.15; transform: scaleX(0.75); }
      to { opacity: 1; transform: scaleX(1); }
    }

    /* Minimal Bottom Summary Bar */
    .cal-footer {
      position: relative;
      z-index: 2;
      margin-top: 6px;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.07);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .summary-left {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 540;
      color: rgba(255, 255, 255, 0.82);
      white-space: nowrap;
    }

    .summary-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgb(var(--hi-rgb));
      box-shadow: 0 0 8px rgba(var(--hue-rgb), 0.95);
    }

    .mode-chip {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(var(--hi-rgb), 0.85);
    }

    @media (prefers-reduced-motion: reduce) {
      .nav-btn,
      .sound-btn,
      .day-cell,
      .days-grid {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
      .day-cell.is-endpoint::after,
      .day-cell.is-in-range::before,
      .day-cell.is-range-start::before,
      .day-cell.is-range-end::before {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='cal-card'>
      <canvas class='cal-canvas' aria-hidden='true'></canvas>

      <div class='cal-header'>
        <span class='month-title'>December 2026</span>
        <div class='header-actions'>
          <button
            class='sound-btn'
            type='button'
            data-sound='false'
            aria-label='Toggle calendar glass click sound'
            aria-pressed='false'
          >
            <svg class='btn-svg icon-muted' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
              <path d='M10.8 6.2 13.8 9.8M13.8 6.2l-3 3.6'/>
            </svg>
            <svg class='btn-svg icon-on' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
              <path d='M10.6 5.9a3.1 3.1 0 0 1 0 4.2M12.5 4.2a5.4 5.4 0 0 1 0 7.6'/>
            </svg>
          </button>

          <button class='nav-btn prev-btn' type='button' aria-label='Previous month'>
            <svg class='btn-svg' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <polyline points='8.6 3.4 5 7 8.6 10.6'/>
            </svg>
          </button>

          <button class='nav-btn next-btn' type='button' aria-label='Next month'>
            <svg class='btn-svg' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <polyline points='5.4 3.4 9 7 5.4 10.6'/>
            </svg>
          </button>
        </div>
      </div>

      <div class='weekdays' aria-hidden='true'></div>

      <div class='grid-viewport'>
        <div class='days-grid' role='grid' aria-label='Calendar dates'></div>
      </div>

      <div class='cal-footer'>
        <span class='summary-left'>
          <span class='summary-dot' aria-hidden='true'></span>
          <span class='summary-text'>Dec 14 – 18 · 5 days</span>
        </span>
        <span class='mode-chip'>RANGE</span>
      </div>

      <div class='glass-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousOpticalCalendar extends HTMLElement {
  static observedAttributes = ['mode', 'hue', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.cal-card');
    this._canvas = this.shadowRoot.querySelector('.cal-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._monthTitle = this.shadowRoot.querySelector('.month-title');
    this._weekdaysEl = this.shadowRoot.querySelector('.weekdays');
    this._gridEl = this.shadowRoot.querySelector('.days-grid');
    this._summaryText = this.shadowRoot.querySelector('.summary-text');
    this._modeChip = this.shadowRoot.querySelector('.mode-chip');
    this._prevBtn = this.shadowRoot.querySelector('.prev-btn');
    this._nextBtn = this.shadowRoot.querySelector('.next-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._mode = 'range';
    this._hue = 'cobalt';
    this._sound = false;

    this._viewYear = 2026;
    this._viewMonth = 11; // December 2026
    this._startDate = { y: 2026, m: 11, d: 14 };
    this._endDate = { y: 2026, m: 11, d: 18 };
    this._pickingEnd = false;

    this._curPri = [...HUES.cobalt.pri];
    this._curHi = [...HUES.cobalt.hi];
    this._curDeep = [...HUES.cobalt.deep];

    // Canvas hover spotlight state
    this._hoverActive = false;
    this._hoverAmt = 0;
    this._spotX = CARD_W / 2;
    this._spotY = CARD_H / 2;
    this._targetSpotX = CARD_W / 2;
    this._targetSpotY = CARD_H / 2;
    this._selectPulse = 0;

    this._phase = 0;
    this._raf = null;
    this._audioCtx = null;

    this._buildWeekdays();
    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this._audioCtx) this._audioCtx = new Ctx();
    if (this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  _playGlassTap(high = false) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f0 = high ? 1320 : 980;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.68, now + 0.032);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.046);
    } catch (_) {}
  }

  _buildWeekdays() {
    this._weekdaysEl.innerHTML = '';
    for (const wd of WEEKDAYS) {
      const span = document.createElement('span');
      span.className = 'weekday';
      span.textContent = wd;
      this._weekdaysEl.appendChild(span);
    }
  }

  _stepMonth(delta) {
    this._viewMonth += delta;
    if (this._viewMonth > 11) {
      this._viewMonth = 0;
      this._viewYear += 1;
    } else if (this._viewMonth < 0) {
      this._viewMonth = 11;
      this._viewYear -= 1;
    }
    this._renderGrid(delta > 0 ? 'slide-left' : 'slide-right');
    this._playGlassTap(false);
  }

  _onSelectDay(y, m, d) {
    const clicked = { y, m, d };
    if (this._mode === 'single') {
      this._startDate = clicked;
      this._endDate = null;
      this._pickingEnd = false;
      this._selectPulse = 1;
      this._playGlassTap(true);
    } else {
      if (!this._pickingEnd || !this._startDate) {
        this._startDate = clicked;
        this._endDate = null;
        this._pickingEnd = true;
        this._playGlassTap(false);
      } else {
        const kStart = dateKey(this._startDate.y, this._startDate.m, this._startDate.d);
        const kClick = dateKey(clicked.y, clicked.m, clicked.d);
        if (kClick < kStart) {
          this._endDate = this._startDate;
          this._startDate = clicked;
        } else {
          this._endDate = clicked;
        }
        this._pickingEnd = false;
        this._selectPulse = 1;
        this._playGlassTap(true);
      }
    }

    // If user clicked a day in an adjacent month, switch view smoothly
    if (y !== this._viewYear || m !== this._viewMonth) {
      const dir = dateKey(y, m, 1) > dateKey(this._viewYear, this._viewMonth, 1) ? 'slide-left' : 'slide-right';
      this._viewYear = y;
      this._viewMonth = m;
      this._renderGrid(dir);
    } else {
      this._renderGrid('');
    }

    this.dispatchEvent(new CustomEvent('pg-optical-calendar-change', {
      bubbles: true,
      composed: true,
      detail: {
        mode: this._mode,
        start: this._startDate,
        end: this._endDate
      }
    }));
  }

  _renderSummary() {
    this._modeChip.textContent = this._mode === 'single' ? 'SINGLE' : 'RANGE';
    const s = this._startDate;
    const e = this._endDate;
    if (!s) {
      this._summaryText.textContent = 'Select a date';
      return;
    }
    if (this._mode === 'single') {
      this._summaryText.textContent = `${MONTHS_SHORT[s.m]} ${s.d}, ${s.y}`;
      return;
    }
    if (!e || this._pickingEnd) {
      this._summaryText.textContent = `${MONTHS_SHORT[s.m]} ${s.d} · Pick end`;
      return;
    }
    const count = daysBetween(s, e);
    if (s.y === e.y && s.m === e.m) {
      if (s.d === e.d) {
        this._summaryText.textContent = `${MONTHS_SHORT[s.m]} ${s.d} · 1 day`;
      } else {
        this._summaryText.textContent = `${MONTHS_SHORT[s.m]} ${s.d} – ${e.d} · ${count} days`;
      }
    } else {
      this._summaryText.textContent = `${MONTHS_SHORT[s.m]} ${s.d} – ${MONTHS_SHORT[e.m]} ${e.d} · ${count}d`;
    }
  }

  _renderGrid(slideClass = '') {
    this._monthTitle.textContent = `${MONTHS_FULL[this._viewMonth]} ${this._viewYear}`;
    this._renderSummary();

    const firstDay = new Date(this._viewYear, this._viewMonth, 1).getDay();
    const daysInMonth = new Date(this._viewYear, this._viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(this._viewYear, this._viewMonth, 0).getDate();
    const totalCells = firstDay + daysInMonth > 35 ? 42 : 35;

    const kStart = this._startDate ? dateKey(this._startDate.y, this._startDate.m, this._startDate.d) : -1;
    const kEnd = this._endDate ? dateKey(this._endDate.y, this._endDate.m, this._endDate.d) : -1;
    const hasRange = this._mode === 'range' && kStart > 0 && kEnd > 0 && kEnd > kStart;

    this._gridEl.classList.remove('slide-left', 'slide-right');
    if (slideClass && !this._isReducedMotion()) {
      void this._gridEl.offsetWidth;
      this._gridEl.classList.add(slideClass);
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < totalCells; i++) {
      let cellY = this._viewYear;
      let cellM = this._viewMonth;
      let cellD = 1;
      let outside = false;

      if (i < firstDay) {
        outside = true;
        cellM -= 1;
        if (cellM < 0) { cellM = 11; cellY -= 1; }
        cellD = prevMonthDays - firstDay + 1 + i;
      } else if (i >= firstDay + daysInMonth) {
        outside = true;
        cellM += 1;
        if (cellM > 11) { cellM = 0; cellY += 1; }
        cellD = i - (firstDay + daysInMonth) + 1;
      } else {
        cellD = i - firstDay + 1;
      }

      const key = dateKey(cellY, cellM, cellD);
      const isStart = key === kStart;
      const isEnd = this._mode === 'range' && key === kEnd;
      const isInRange = hasRange && key > kStart && key < kEnd;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-cell';
      btn.textContent = String(cellD);
      btn.setAttribute('aria-label', `${MONTHS_FULL[cellM]} ${cellD}, ${cellY}`);
      btn.setAttribute('aria-pressed', String(isStart || isEnd || isInRange));

      if (outside) btn.classList.add('is-outside');
      if (isInRange) btn.classList.add('is-in-range');
      if (isStart || isEnd) btn.classList.add('is-endpoint');
      if (hasRange && isStart) btn.classList.add('is-range-start');
      if (hasRange && isEnd) btn.classList.add('is-range-end');
      if ((isStart && !hasRange) || (isStart && isEnd)) btn.classList.add('is-single-end');

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._onSelectDay(cellY, cellM, cellD);
      });

      frag.appendChild(btn);
    }

    this._gridEl.innerHTML = '';
    this._gridEl.appendChild(frag);
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playGlassTap(true);
      this.dispatchEvent(new CustomEvent('pg-optical-calendar-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._stepMonth(-1);
    });

    this._nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._stepMonth(1);
    });

    // Pointer-tracking spotlight over the calendar dates (scale-compensated)
    const trackPointer = (e) => {
      const rect = this._card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this._targetSpotX = ((e.clientX - rect.left) / rect.width) * CARD_W;
      this._targetSpotY = ((e.clientY - rect.top) / rect.height) * CARD_H;
      this._hoverActive = true;
    };

    this._gridEl.addEventListener('pointerenter', trackPointer);
    this._gridEl.addEventListener('pointermove', trackPointer);
    this._gridEl.addEventListener('pointerleave', () => {
      this._hoverActive = false;
    });
  }

  _drawFrame() {
    const ctx = this._ctx;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const cw = Math.round(CARD_W * dpr);
    const ch = Math.round(CARD_H * dpr);
    if (this._canvas.width !== cw || this._canvas.height !== ch) {
      this._canvas.width = cw;
      this._canvas.height = ch;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CARD_W, CARD_H);

    const pri = this._curPri;
    const hi = this._curHi;
    const deep = this._curDeep;
    this._card.style.setProperty('--hue-rgb', `${pri[0]}, ${pri[1]}, ${pri[2]}`);
    this._card.style.setProperty('--hi-rgb', `${hi[0]}, ${hi[1]}, ${hi[2]}`);

    // 1. Deep Obsidian Optical Glass Base
    const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
    bg.addColorStop(0, '#090C16');
    bg.addColorStop(0.5, '#07080F');
    bg.addColorStop(1, '#050509');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 2. Top Cobalt Ambient Edge Bleed Halo
    const breathe = 1 + 0.05 * Math.sin(this._phase * 1.8);
    const topHalo = ctx.createRadialGradient(CARD_W * 0.5, -10, 6, CARD_W * 0.5, 18, 148 * breathe);
    topHalo.addColorStop(0, rgba(pri, 0.34 + this._selectPulse * 0.14));
    topHalo.addColorStop(0.5, rgba(deep, 0.14));
    topHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topHalo;
    ctx.fillRect(0, 0, CARD_W, 150);

    // Subtle lower-center cobalt depth spill behind the selected dates
    const midGlow = ctx.createRadialGradient(CARD_W * 0.5, CARD_H * 0.56, 8, CARD_W * 0.5, CARD_H * 0.56, 108);
    midGlow.addColorStop(0, rgba(pri, 0.15 + this._selectPulse * 0.12));
    midGlow.addColorStop(0.6, rgba(deep, 0.06));
    midGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = midGlow;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // 3. Real-Time Hover Tracking Spotlight on Date Grid
    if (this._hoverAmt > 0.01) {
      const spotR = 46;
      const spot = ctx.createRadialGradient(this._spotX, this._spotY, 2, this._spotX, this._spotY, spotR);
      spot.addColorStop(0, rgba(hi, 0.34 * this._hoverAmt));
      spot.addColorStop(0.45, rgba(pri, 0.18 * this._hoverAmt));
      spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.arc(this._spotX, this._spotY, spotR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      const pal = HUES[this._hue] || HUES.cobalt;
      this._curPri = [...pal.pri];
      this._curHi = [...pal.hi];
      this._curDeep = [...pal.deep];
      this._drawFrame();
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.04, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      this._phase += dt;

      const pal = HUES[this._hue] || HUES.cobalt;
      const hf = Math.min(1, dt * 11);
      this._curPri = lerpRGB(this._curPri, pal.pri, hf);
      this._curHi = lerpRGB(this._curHi, pal.hi, hf);
      this._curDeep = lerpRGB(this._curDeep, pal.deep, hf);

      const targetHover = this._hoverActive ? 1 : 0;
      this._hoverAmt += (targetHover - this._hoverAmt) * Math.min(1, dt * 12);
      this._spotX += (this._targetSpotX - this._spotX) * Math.min(1, dt * 18);
      this._spotY += (this._targetSpotY - this._spotY) * Math.min(1, dt * 18);

      if (this._selectPulse > 0.005) {
        this._selectPulse = Math.max(0, this._selectPulse - dt * 2.8);
      }

      this._drawFrame();
      this._raf = requestAnimationFrame(tick);
    };

    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  _syncFromAttrs() {
    const rawMode = this.getAttribute('mode');
    if (rawMode === 'range' || rawMode === 'single') {
      const changed = rawMode !== this._mode;
      this._mode = rawMode;
      if (changed) {
        if (rawMode === 'single') {
          this._endDate = null;
          this._pickingEnd = false;
        } else if (!this._endDate && this._startDate) {
          const daysInM = new Date(this._startDate.y, this._startDate.m + 1, 0).getDate();
          this._endDate = {
            y: this._startDate.y,
            m: this._startDate.m,
            d: Math.min(daysInM, this._startDate.d + 4)
          };
          this._pickingEnd = false;
        }
        this._renderGrid('');
      }
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    if (this._isReducedMotion()) {
      const pal = HUES[this._hue] || HUES.cobalt;
      this._curPri = [...pal.pri];
      this._curHi = [...pal.hi];
      this._curDeep = [...pal.deep];
      this._drawFrame();
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = HUES[this._hue] || HUES.cobalt;
    this._curPri = [...pal.pri];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._syncSoundUI();
    this._renderGrid('');
    this._drawFrame();
    this._startLoop();
  }

  disconnectedCallback() {
    this._stopLoop();
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    const rawMode = this.getAttribute('mode');
    this._mode = rawMode === 'single' ? 'single' : 'range';
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'cobalt';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    this._viewYear = 2026;
    this._viewMonth = 11;
    this._startDate = { y: 2026, m: 11, d: 14 };
    this._endDate = this._mode === 'range' ? { y: 2026, m: 11, d: 18 } : null;
    this._pickingEnd = false;

    const pal = HUES[this._hue];
    this._curPri = [...pal.pri];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._selectPulse = 0;
    this._renderGrid('');
    this._drawFrame();
  }
}

if (!customElements.get('pg-luminous-optical-calendar')) {
  customElements.define('pg-luminous-optical-calendar', PgLuminousOpticalCalendar);
}
