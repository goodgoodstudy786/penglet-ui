// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  sky: {
    id: 'sky',
    primary: '#0EA5E9',
    bright: '#38BDF8',
    rgb: '14, 165, 233',
    brightRgb: '56, 189, 248'
  },
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  crimson: {
    id: 'crimson',
    primary: '#EF4444',
    bright: '#FF2E2E',
    rgb: '239, 68, 68',
    brightRgb: '255, 46, 46'
  }
};

const SLOTS = ['09:30', '11:00', '14:30', '16:00'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Anchor Monday Dec 28, 2026 (UTC) -> Mon 28, Tue 29, Wed 30, Thu 31, Fri 01
const BASE_UTC_MS = Date.UTC(2026, 11, 28);
const DAY_MS = 86400000;

function getUtcDate(offsetDays) {
  const d = new Date(BASE_UTC_MS + offsetDays * DAY_MS);
  const dow = DAY_SHORT[d.getUTCDay()];
  const num = String(d.getUTCDate()).padStart(2, '0');
  const month = MONTH_LONG[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return {
    dow,
    num,
    shortLabel: `${dow} ${num}`,
    monthYear: `${month} ${year}`,
    iso: `${year}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${num}`
  };
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 312px;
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
      width: 312px;
      max-width: 100%;
      height: 242px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }

    .card-wrap {
      position: relative;
      width: 296px;
      height: 196px;
    }

    /* Restrained pure monochrome bottom cast glow */
    .card-aura {
      position: absolute;
      left: 24px;
      right: 24px;
      bottom: -12px;
      height: 32px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 56, 189, 248), 0.44) 0%,
        rgba(var(--hue-rgb, 14, 165, 233), 0.16) 56%,
        transparent 78%
      );
      filter: blur(15px);
      pointer-events: none;
      transition: background 260ms ease;
    }

    /* 296x196px Deep Neutral Obsidian Booking Card (r=24px) */
    .card {
      position: relative;
      width: 296px;
      height: 196px;
      padding: 13px 14px 12px;
      border-radius: 24px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.006) 0px,
          rgba(255, 255, 255, 0.006) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(164deg, #18181C 0%, #0E0E11 54%, #08080A 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.21),
        inset 0 -1px 0 rgba(var(--hue-bright, 56, 189, 248), 0.24),
        0 20px 36px -16px rgba(0, 0, 0, 0.80),
        0 8px 24px -10px rgba(var(--hue-rgb, 14, 165, 233), 0.28);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F4F4F5;
      transition: box-shadow 260ms ease;
    }

    /* Restrained pure monochrome corner subsurface bleed */
    .subsurface {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(
          54% 48% at 6% 4%,
          rgba(var(--hue-bright, 56, 189, 248), 0.20) 0%,
          rgba(var(--hue-rgb, 14, 165, 233), 0.06) 52%,
          transparent 80%
        ),
        radial-gradient(
          64% 52% at 94% 102%,
          rgba(var(--hue-bright, 56, 189, 248), 0.22) 0%,
          rgba(var(--hue-rgb, 14, 165, 233), 0.07) 48%,
          transparent 78%
        );
      transition: background 260ms ease;
    }

    /* Top Month Header + 5-day Week Switchers */
    .header {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 24px;
    }

    .month-wrap {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .month-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--hue-bright-hex, #38BDF8);
      box-shadow: 0 0 8px rgba(var(--hue-bright, 56, 189, 248), 0.85);
      flex-shrink: 0;
      transition: background-color 220ms ease, box-shadow 220ms ease;
    }

    .month-title {
      font-size: 13px;
      font-weight: 640;
      letter-spacing: -0.015em;
      color: #F4F4F5;
      white-space: nowrap;
    }

    .nav-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .nav-btn {
      appearance: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 8px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.065) 0%, rgba(255, 255, 255, 0.025) 100%);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: rgba(244, 244, 245, 0.72);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .nav-btn:hover {
      background: rgba(255, 255, 255, 0.11);
      border-color: rgba(var(--hue-bright, 56, 189, 248), 0.36);
      color: #FFFFFF;
    }

    .nav-btn:active {
      transform: scale(0.92);
    }

    .nav-btn:focus-visible {
      outline: 1.5px solid var(--hue-bright-hex, #38BDF8);
      outline-offset: 1px;
    }

    .nav-btn svg {
      width: 13px;
      height: 13px;
      display: block;
    }

    /* Middle 5-Column Date Strip with Spring Frosted Optical Slider */
    .date-rail {
      position: relative;
      z-index: 3;
      height: 54px;
      padding: 4px;
      border-radius: 14px;
      background: rgba(0, 0, 0, 0.42);
      border: 1px solid rgba(255, 255, 255, 0.07);
      box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.65);
      overflow: hidden;
    }

    .date-track {
      position: relative;
      width: 100%;
      height: 100%;
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 4px;
    }

    .date-track.shift-next {
      animation: shift-next 190ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .date-track.shift-prev {
      animation: shift-prev 190ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes shift-next {
      0% { opacity: 0.45; transform: translateX(8px); }
      100% { opacity: 1; transform: translateX(0); }
    }

    @keyframes shift-prev {
      0% { opacity: 0.45; transform: translateX(-8px); }
      100% { opacity: 1; transform: translateX(0); }
    }

    /* Spring-gliding frosted optical slider behind active date */
    .day-slider {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: calc((100% - 16px) / 5);
      border-radius: 10px;
      background:
        radial-gradient(
          92% 76% at 50% 100%,
          rgba(var(--hue-bright, 56, 189, 248), 0.36) 0%,
          rgba(var(--hue-rgb, 14, 165, 233), 0.14) 54%,
          transparent 84%
        ),
        linear-gradient(180deg, rgba(255, 255, 255, 0.11) 0%, rgba(255, 255, 255, 0.03) 100%);
      border: 1px solid rgba(var(--hue-bright, 56, 189, 248), 0.68);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        inset 0 -8px 14px -8px rgba(var(--hue-bright, 56, 189, 248), 0.62),
        0 4px 14px -4px rgba(var(--hue-rgb, 14, 165, 233), 0.46);
      transform: translateX(calc(var(--day-idx, 1) * (100% + 4px)));
      transition:
        transform 320ms cubic-bezier(0.32, 1.32, 0.36, 1),
        border-color 220ms ease,
        box-shadow 220ms ease,
        background 220ms ease;
      pointer-events: none;
      will-change: transform;
    }

    .day-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      border: 0;
      padding: 0;
      border-radius: 10px;
      background: transparent;
      color: rgba(212, 212, 216, 0.56);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      outline: none;
      transition: color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .day-btn:hover {
      color: rgba(244, 244, 245, 0.88);
    }

    .day-btn.is-active {
      color: #FFFFFF;
    }

    .day-btn:focus-visible {
      outline: 1.5px solid var(--hue-bright-hex, #38BDF8);
      outline-offset: -1px;
    }

    .day-dow {
      font-size: 9.5px;
      font-weight: 560;
      letter-spacing: 0.02em;
      line-height: 1;
      opacity: 0.78;
      transition: color 180ms ease, opacity 180ms ease;
    }

    .day-btn.is-active .day-dow {
      color: var(--hue-bright-hex, #38BDF8);
      opacity: 1;
    }

    .day-num {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 14px;
      font-weight: 680;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
    }

    /* 4 Equal-Width Time Slot Pills */
    .slot-grid {
      position: relative;
      z-index: 3;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }

    .slot-btn {
      position: relative;
      appearance: none;
      height: 30px;
      padding: 0;
      border-radius: 9px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.048) 0%, rgba(255, 255, 255, 0.018) 100%);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: rgba(212, 212, 216, 0.72);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 11px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      cursor: pointer;
      outline: none;
      transition:
        background-color 180ms ease,
        border-color 180ms ease,
        color 180ms ease,
        box-shadow 200ms ease,
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .slot-btn:hover {
      background: rgba(255, 255, 255, 0.085);
      border-color: rgba(255, 255, 255, 0.18);
      color: #FFFFFF;
    }

    .slot-btn:active {
      transform: scale(0.95);
    }

    .slot-btn.is-active {
      background:
        radial-gradient(
          90% 88% at 50% 100%,
          rgba(var(--hue-bright, 56, 189, 248), 0.28) 0%,
          rgba(var(--hue-rgb, 14, 165, 233), 0.10) 62%,
          transparent 100%
        ),
        rgba(var(--hue-rgb, 14, 165, 233), 0.12);
      border-color: rgba(var(--hue-bright, 56, 189, 248), 0.72);
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        0 0 14px -4px rgba(var(--hue-bright, 56, 189, 248), 0.62);
    }

    .slot-btn:focus-visible {
      outline: 1.5px solid var(--hue-bright-hex, #38BDF8);
      outline-offset: 1px;
    }

    /* Bottom Live Confirmation Strip */
    .status-bar {
      position: relative;
      z-index: 3;
      height: 26px;
      padding: 0 10px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.032);
      border: 1px solid rgba(255, 255, 255, 0.075);
      display: flex;
      align-items: center;
      justify-content: space-between;
      overflow: hidden;
      transition: border-color 240ms ease, box-shadow 240ms ease;
    }

    .status-bar.is-flash {
      border-color: rgba(var(--hue-bright, 56, 189, 248), 0.56);
      box-shadow: 0 0 14px -5px rgba(var(--hue-bright, 56, 189, 248), 0.55);
    }

    .status-sweep {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(var(--hue-bright, 56, 189, 248), 0.28) 50%,
        transparent 100%
      );
      transform: translateX(-110%);
      pointer-events: none;
    }

    .status-bar.is-flash .status-sweep {
      animation: status-sweep 520ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes status-sweep {
      0% { transform: translateX(-110%); opacity: 0.9; }
      100% { transform: translateX(115%); opacity: 0; }
    }

    .status-text {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 560;
      color: rgba(244, 244, 245, 0.86);
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .status-check {
      color: var(--hue-bright-hex, #38BDF8);
      font-weight: 700;
      text-shadow: 0 0 8px rgba(var(--hue-bright, 56, 189, 248), 0.72);
      transition: color 220ms ease;
    }

    .status-live-dot {
      position: relative;
      z-index: 2;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--hue-bright-hex, #38BDF8);
      box-shadow: 0 0 8px rgba(var(--hue-bright, 56, 189, 248), 0.9);
      flex-shrink: 0;
      transition: background-color 220ms ease, box-shadow 220ms ease;
    }

    /* Bottom 4 Pure Monochrome Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-odsp-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-odsp-dots-border, rgba(23, 23, 23, 0.085));
    }

    .hue-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.42),
        0 0 0 1px rgba(0, 0, 0, 0.16);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.18);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-odsp-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #0EA5E9),
        0 0 10px var(--dot-c, #0EA5E9);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #0EA5E9);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .day-slider,
      .slot-btn,
      .nav-btn,
      .hue-dot,
      .card,
      .status-bar {
        transition-duration: 0.01ms !important;
      }
      .date-track.shift-next,
      .date-track.shift-prev,
      .status-bar.is-flash .status-sweep {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="subsurface" aria-hidden="true"></div>

        <div class="header">
          <div class="month-wrap">
            <span class="month-dot" aria-hidden="true"></span>
            <span class="month-title" id="month-title">December 2026</span>
          </div>
          <div class="nav-group">
            <button type="button" class="nav-btn" id="btn-prev" aria-label="Previous 5 days">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10 3.5L5.5 8 10 12.5" />
              </svg>
            </button>
            <button type="button" class="nav-btn" id="btn-next" aria-label="Next 5 days">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 3.5L10.5 8 6 12.5" />
              </svg>
            </button>
          </div>
        </div>

        <div class="date-rail">
          <div class="date-track" id="date-track" role="radiogroup" aria-label="Select date">
            <div class="day-slider" id="day-slider" aria-hidden="true"></div>
            <button type="button" class="day-btn" role="radio" aria-checked="false" data-idx="0"><span class="day-dow">Mon</span><span class="day-num">28</span></button>
            <button type="button" class="day-btn is-active" role="radio" aria-checked="true" data-idx="1"><span class="day-dow">Tue</span><span class="day-num">29</span></button>
            <button type="button" class="day-btn" role="radio" aria-checked="false" data-idx="2"><span class="day-dow">Wed</span><span class="day-num">30</span></button>
            <button type="button" class="day-btn" role="radio" aria-checked="false" data-idx="3"><span class="day-dow">Thu</span><span class="day-num">31</span></button>
            <button type="button" class="day-btn" role="radio" aria-checked="false" data-idx="4"><span class="day-dow">Fri</span><span class="day-num">01</span></button>
          </div>
        </div>

        <div class="slot-grid" role="radiogroup" aria-label="Select time slot">
          <button type="button" class="slot-btn" role="radio" aria-checked="false" data-slot="09:30">09:30</button>
          <button type="button" class="slot-btn" role="radio" aria-checked="false" data-slot="11:00">11:00</button>
          <button type="button" class="slot-btn is-active" role="radio" aria-checked="true" data-slot="14:30">14:30</button>
          <button type="button" class="slot-btn" role="radio" aria-checked="false" data-slot="16:00">16:00</button>
        </div>

        <div class="status-bar" id="status-bar" aria-live="polite">
          <div class="status-sweep" aria-hidden="true"></div>
          <span class="status-text">
            <span class="status-check" aria-hidden="true">✓</span>
            <span id="status-label">Selected · Tue 29, 14:30</span>
          </span>
          <span class="status-live-dot" aria-hidden="true"></span>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="sky" aria-label="Sky Blue" style="background:#0EA5E9;--dot-c:#38BDF8"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="emerald" aria-label="Emerald" style="background:#10B981;--dot-c:#10B981"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber" style="background:#F59E0B;--dot-c:#F59E0B"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="crimson" aria-label="Leica Red" style="background:#EF4444;--dot-c:#EF4444"></button>
    </div>
  </div>
`;

export class PgOpticalDateSlotPicker extends HTMLElement {
  static get observedAttributes() {
    return ['hue', 'slot'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._monthTitle = this.shadowRoot.getElementById('month-title');
    this._btnPrev = this.shadowRoot.getElementById('btn-prev');
    this._btnNext = this.shadowRoot.getElementById('btn-next');
    this._dateTrack = this.shadowRoot.getElementById('date-track');
    this._daySlider = this.shadowRoot.getElementById('day-slider');
    this._dayBtns = [...this.shadowRoot.querySelectorAll('.day-btn')];
    this._slotBtns = [...this.shadowRoot.querySelectorAll('.slot-btn')];
    this._statusBar = this.shadowRoot.getElementById('status-bar');
    this._statusLabel = this.shadowRoot.getElementById('status-label');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._hue = 'sky';
    this._slot = '14:30';
    this._windowOffset = 0; // days from Mon 28 Dec 2026
    this._selectedIdx = 1; // Tue 29
    this._flashTimer = 0;
    this._shiftTimer = 0;

    this._onPrev = () => this._shiftWindow(-5);
    this._onNext = () => this._shiftWindow(5);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._renderAll();

    this._btnPrev.addEventListener('click', this._onPrev);
    this._btnNext.addEventListener('click', this._onNext);

    this._dayBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        if (Number.isInteger(idx) && idx >= 0 && idx < 5) {
          this._selectDay(idx, true);
        }
      });
    });

    this._slotBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSlot = btn.dataset.slot;
        if (SLOTS.includes(nextSlot)) {
          this._selectSlot(nextSlot, true);
        }
      });
    });

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextHue = btn.dataset.hue;
        if (HUES[nextHue]) {
          this._setHue(nextHue, true);
        }
      });
    });
  }

  disconnectedCallback() {
    clearTimeout(this._flashTimer);
    clearTimeout(this._shiftTimer);
    this._btnPrev.removeEventListener('click', this._onPrev);
    this._btnNext.removeEventListener('click', this._onNext);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
    this._renderAll();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _emitSelection() {
    const activeDay = getUtcDate(this._windowOffset + this._selectedIdx);
    this.dispatchEvent(new CustomEvent('pg-slot-select', {
      bubbles: true,
      composed: true,
      detail: {
        date: activeDay.iso,
        label: activeDay.shortLabel,
        slot: this._slot,
        hue: this._hue
      }
    }));
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawSlot = String(this.getAttribute('slot') || '').trim();
    if (SLOTS.includes(rawSlot)) {
      this._slot = rawSlot;
    }
  }

  reset() {
    clearTimeout(this._flashTimer);
    clearTimeout(this._shiftTimer);
    this._hue = 'sky';
    this._slot = '14:30';
    this._windowOffset = 0;
    this._selectedIdx = 1;
    this._statusBar.classList.remove('is-flash');
    this._dateTrack.classList.remove('shift-next', 'shift-prev');
    this._renderAll();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _selectDay(idx, flash = true) {
    this._selectedIdx = idx;
    this._renderDates();
    this._renderStatus();
    if (flash) {
      this._triggerStatusFlash();
      this._emitSelection();
    }
  }

  _selectSlot(slotStr, emit = true) {
    if (!SLOTS.includes(slotStr)) return;
    this._slot = slotStr;
    this._renderSlots();
    this._renderStatus();
    this._triggerStatusFlash();
    if (emit) {
      this._emitParam('slot', slotStr);
      this._emitSelection();
    }
  }

  _shiftWindow(deltaDays) {
    this._windowOffset += deltaDays;
    this._renderDates();
    this._renderStatus();

    if (!this._prefersReducedMotion()) {
      clearTimeout(this._shiftTimer);
      this._dateTrack.classList.remove('shift-next', 'shift-prev');
      void this._dateTrack.offsetWidth;
      this._dateTrack.classList.add(deltaDays > 0 ? 'shift-next' : 'shift-prev');
      this._shiftTimer = window.setTimeout(() => {
        this._dateTrack.classList.remove('shift-next', 'shift-prev');
      }, 210);
    }

    this._triggerStatusFlash();
    this._emitSelection();
  }

  _triggerStatusFlash() {
    clearTimeout(this._flashTimer);
    this._statusBar.classList.remove('is-flash');
    void this._statusBar.offsetWidth;
    this._statusBar.classList.add('is-flash');
    this._flashTimer = window.setTimeout(() => {
      this._statusBar.classList.remove('is-flash');
    }, 540);
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.sky;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _renderDates() {
    const days = [];
    for (let i = 0; i < 5; i += 1) {
      days.push(getUtcDate(this._windowOffset + i));
    }

    const activeDay = days[this._selectedIdx] || days[0];
    this._monthTitle.textContent = activeDay.monthYear;
    this._daySlider.style.setProperty('--day-idx', String(this._selectedIdx));

    this._dayBtns.forEach((btn, idx) => {
      const d = days[idx];
      const active = idx === this._selectedIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
      btn.setAttribute('aria-label', `${d.dow} ${d.num}, ${d.monthYear}`);
      const dowEl = btn.querySelector('.day-dow');
      const numEl = btn.querySelector('.day-num');
      if (dowEl) dowEl.textContent = d.dow;
      if (numEl) numEl.textContent = d.num;
    });
  }

  _renderSlots() {
    this._slotBtns.forEach((btn) => {
      const active = btn.dataset.slot === this._slot;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _renderStatus() {
    const activeDay = getUtcDate(this._windowOffset + this._selectedIdx);
    this._statusLabel.textContent = `Selected · ${activeDay.shortLabel}, ${this._slot}`;
  }

  _renderAll() {
    this._applyTokens();
    this._renderDates();
    this._renderSlots();
    this._renderStatus();
  }
}

if (!customElements.get('pg-optical-date-slot-picker')) {
  customElements.define('pg-optical-date-slot-picker', PgOpticalDateSlotPicker);
}
