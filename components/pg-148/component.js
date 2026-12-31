// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  cobalt: {
    id: 'cobalt',
    primary: '#2563EB',
    bright: '#3B82F6',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246'
  },
  crimson: {
    id: 'crimson',
    primary: '#EF4444',
    bright: '#FF2E2E',
    rgb: '239, 68, 68',
    brightRgb: '255, 46, 46'
  }
};

const LIMIT_OVERRIDE = {
  primary: '#EF4444',
  bright: '#FF2E2E',
  rgb: '239, 68, 68',
  brightRgb: '255, 46, 46'
};

const MIN_VAL = 0;
const MAX_VAL = 12;
const DRAG_STEP_PX = 18;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 296px;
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
      width: 296px;
      max-width: 100%;
      height: 188px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }

    .capsule-wrap {
      position: relative;
      width: 220px;
      height: 68px;
    }

    /* Restrained pure monochrome floor reflection pool */
    .capsule-aura {
      position: absolute;
      left: 26px;
      right: 26px;
      bottom: -14px;
      height: 30px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--active-bright, 251, 191, 36), 0.50) 0%,
        rgba(var(--active-rgb, 245, 158, 11), 0.18) 56%,
        transparent 78%
      );
      filter: blur(15px);
      pointer-events: none;
      transition: background 220ms ease;
    }

    /* 220x68px Matte Obsidian Brushed Titanium Capsule (r=999px) */
    .capsule {
      position: relative;
      width: 220px;
      height: 68px;
      padding: 0 10px;
      border-radius: 999px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.012) 0px,
          rgba(255, 255, 255, 0.012) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(180deg, #212126 0%, #131317 48%, #09090B 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(var(--active-bright, 251, 191, 36), 0.28),
        0 20px 34px -16px rgba(0, 0, 0, 0.84),
        0 8px 22px -10px rgba(var(--active-rgb, 245, 158, 11), 0.30);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      transform: translate3d(var(--drag-x, 0px), 0, 0);
      transition:
        transform 300ms cubic-bezier(0.24, 1.36, 0.36, 1),
        box-shadow 220ms ease,
        border-color 180ms ease;
      will-change: transform;
    }

    .capsule.is-dragging {
      transition: box-shadow 180ms ease, border-color 180ms ease;
    }

    .capsule.nudge-plus {
      animation: jelly-plus 300ms cubic-bezier(0.24, 1.38, 0.36, 1);
    }

    .capsule.nudge-minus {
      animation: jelly-minus 300ms cubic-bezier(0.24, 1.38, 0.36, 1);
    }

    .capsule.limit-shake-low {
      animation: shake-low 340ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }

    .capsule.limit-shake-high {
      animation: shake-high 340ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }

    @keyframes jelly-plus {
      0% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
      34% { transform: translate3d(5px, 0, 0) scaleX(1.028) scaleY(0.982); }
      72% { transform: translate3d(-1.4px, 0, 0) scaleX(0.994) scaleY(1.006); }
      100% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
    }

    @keyframes jelly-minus {
      0% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
      34% { transform: translate3d(-5px, 0, 0) scaleX(1.028) scaleY(0.982); }
      72% { transform: translate3d(1.4px, 0, 0) scaleX(0.994) scaleY(1.006); }
      100% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
    }

    @keyframes shake-low {
      0%, 100% { transform: translate3d(0, 0, 0); }
      18% { transform: translate3d(-6px, 0, 0); }
      38% { transform: translate3d(5px, 0, 0); }
      58% { transform: translate3d(-3.5px, 0, 0); }
      78% { transform: translate3d(2px, 0, 0); }
    }

    @keyframes shake-high {
      0%, 100% { transform: translate3d(0, 0, 0); }
      18% { transform: translate3d(6px, 0, 0); }
      38% { transform: translate3d(-5px, 0, 0); }
      58% { transform: translate3d(3.5px, 0, 0); }
      78% { transform: translate3d(-2px, 0, 0); }
    }

    /* Concave Machined Round Stepper Buttons */
    .step-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      width: 48px;
      height: 48px;
      padding: 0;
      border-radius: 50%;
      background:
        radial-gradient(circle at 50% 72%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.01) 52%, transparent 72%),
        linear-gradient(180deg, #0E0E12 0%, #1B1B21 100%);
      border: 1px solid rgba(255, 255, 255, 0.09);
      box-shadow:
        inset 0 3px 6px rgba(0, 0, 0, 0.78),
        inset 0 -1px 0 rgba(255, 255, 255, 0.14),
        0 1px 0 rgba(255, 255, 255, 0.06);
      color: rgba(244, 244, 245, 0.84);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      flex-shrink: 0;
      touch-action: none;
      transition:
        color 160ms ease,
        border-color 160ms ease,
        box-shadow 160ms ease,
        transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .step-btn:hover {
      color: #FFFFFF;
      border-color: rgba(var(--active-bright, 251, 191, 36), 0.44);
      box-shadow:
        inset 0 3px 6px rgba(0, 0, 0, 0.78),
        inset 0 -1px 0 rgba(var(--active-bright, 251, 191, 36), 0.32),
        0 0 12px -4px rgba(var(--active-bright, 251, 191, 36), 0.48);
    }

    .step-btn:active,
    .step-btn.is-pressed {
      transform: scale(0.92);
      color: var(--active-bright-hex, #FBBF24);
      border-color: rgba(var(--active-bright, 251, 191, 36), 0.68);
      box-shadow:
        inset 0 4px 8px rgba(0, 0, 0, 0.90),
        0 0 14px -4px rgba(var(--active-bright, 251, 191, 36), 0.60);
    }

    .step-btn.is-at-limit {
      color: rgba(212, 212, 216, 0.34);
    }

    .step-btn:focus-visible {
      outline: 1.5px solid var(--active-bright-hex, #FBBF24);
      outline-offset: 2px;
    }

    .step-btn svg {
      width: 17px;
      height: 17px;
      display: block;
    }

    /* Central 1px Optical Bezel Odometer Readout Window */
    .readout {
      position: relative;
      z-index: 2;
      flex: 1;
      height: 46px;
      border-radius: 14px;
      background:
        radial-gradient(
          92% 76% at 50% 106%,
          rgba(var(--active-bright, 251, 191, 36), 0.36) 0%,
          rgba(var(--active-rgb, 245, 158, 11), 0.12) 52%,
          transparent 84%
        ),
        linear-gradient(180deg, #060608 0%, #0B0B0E 50%, #070709 100%);
      border: 1px solid rgba(var(--active-bright, 251, 191, 36), 0.64);
      box-shadow:
        inset 0 3px 8px rgba(0, 0, 0, 0.86),
        inset 0 -8px 14px -8px rgba(var(--active-bright, 251, 191, 36), 0.66),
        0 0 16px -6px rgba(var(--active-bright, 251, 191, 36), 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: ew-resize;
      touch-action: none;
      outline: none;
      transition: border-color 180ms ease, box-shadow 200ms ease, background 200ms ease;
    }

    .readout:focus-visible {
      outline: 1.5px solid var(--active-bright-hex, #FBBF24);
      outline-offset: 2px;
    }

    /* Top & bottom recessed cylindrical drum shadows */
    .readout::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(4, 4, 6, 0.72) 0%,
        transparent 24%,
        transparent 76%,
        rgba(4, 4, 6, 0.64) 100%
      );
      pointer-events: none;
      z-index: 3;
    }

    /* Subtle scrub grip pips at bottom edge of readout */
    .readout::after {
      content: "";
      position: absolute;
      bottom: 3px;
      left: 50%;
      width: 18px;
      height: 2px;
      transform: translateX(-50%);
      border-radius: 999px;
      background: rgba(var(--active-bright, 251, 191, 36), 0.46);
      box-shadow: 0 0 6px rgba(var(--active-bright, 251, 191, 36), 0.7);
      pointer-events: none;
      z-index: 4;
      transition: width 180ms ease, background-color 180ms ease;
    }

    .readout.is-scrubbing::after {
      width: 28px;
      background: var(--active-bright-hex, #FBBF24);
    }

    .digits {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 1px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 24px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: #FFFFFF;
      text-shadow: 0 0 14px rgba(var(--active-bright, 251, 191, 36), 0.45);
      pointer-events: none;
    }

    .digit-slot {
      position: relative;
      width: 15px;
      height: 30px;
      overflow: hidden;
    }

    .digit-glyph {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
      will-change: transform, opacity;
    }

    .digit-glyph.roll-out-up {
      animation: roll-out-up 200ms cubic-bezier(0.4, 0, 1, 1) forwards;
    }

    .digit-glyph.roll-in-up {
      animation: roll-in-up 260ms cubic-bezier(0.24, 1.32, 0.36, 1) forwards;
    }

    .digit-glyph.roll-out-down {
      animation: roll-out-down 200ms cubic-bezier(0.4, 0, 1, 1) forwards;
    }

    .digit-glyph.roll-in-down {
      animation: roll-in-down 260ms cubic-bezier(0.24, 1.32, 0.36, 1) forwards;
    }

    @keyframes roll-out-up {
      0% { transform: translateY(0%); opacity: 1; }
      100% { transform: translateY(-108%); opacity: 0; }
    }

    @keyframes roll-in-up {
      0% { transform: translateY(108%); opacity: 0.25; }
      100% { transform: translateY(0%); opacity: 1; }
    }

    @keyframes roll-out-down {
      0% { transform: translateY(0%); opacity: 1; }
      100% { transform: translateY(108%); opacity: 0; }
    }

    @keyframes roll-in-down {
      0% { transform: translateY(-108%); opacity: 0.25; }
      100% { transform: translateY(0%); opacity: 1; }
    }

    /* Bottom Dock: 1x / 4x / 10x Quick Presets + 4 Pure Monochrome Dots */
    .bottom-dock {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }

    .preset-bar {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-trns-dock-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-trns-dock-border, rgba(23, 23, 23, 0.085));
    }

    .preset-btn {
      appearance: none;
      border: 0;
      height: 20px;
      padding: 0 8px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-trns-preset-fg, #525252);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 660;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      outline: none;
      transition: background-color 180ms ease, color 180ms ease, transform 130ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .preset-btn:hover {
      color: var(--pg-trns-preset-hover-fg, #171717);
    }

    .preset-btn:active {
      transform: scale(0.94);
    }

    .preset-btn.is-active {
      background: var(--pg-trns-preset-active-bg, #141418);
      color: var(--pg-trns-preset-active-fg, #FFFFFF);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
    }

    .preset-btn:focus-visible {
      outline: 1.5px solid var(--active-bright-hex, #FBBF24);
      outline-offset: 1px;
    }

    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 5px 10px;
      border-radius: 999px;
      background: var(--pg-trns-dock-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-trns-dock-border, rgba(23, 23, 23, 0.085));
    }

    .hue-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 12px;
      height: 12px;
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
        0 0 0 2px var(--pg-trns-dot-gap, #F3F2EF),
        0 0 0 3.5px var(--dot-c, #F59E0B),
        0 0 10px var(--dot-c, #F59E0B);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #F59E0B);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .capsule,
      .step-btn,
      .readout,
      .preset-btn,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .capsule.nudge-plus,
      .capsule.nudge-minus,
      .capsule.limit-shake-low,
      .capsule.limit-shake-high,
      .digit-glyph {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="capsule-wrap">
      <div class="capsule-aura" aria-hidden="true"></div>
      <div class="capsule" id="capsule">
        <button type="button" class="step-btn" id="btn-minus" aria-label="Decrease value">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M3.5 8h9" />
          </svg>
        </button>

        <div
          class="readout"
          id="readout"
          role="spinbutton"
          tabindex="0"
          aria-label="Quantity stepper readout (drag horizontally or use arrow keys)"
          aria-valuemin="0"
          aria-valuemax="12"
          aria-valuenow="4"
        >
          <div class="digits" aria-hidden="true">
            <span class="digit-slot" id="slot-tens"><span class="digit-glyph">0</span></span>
            <span class="digit-slot" id="slot-ones"><span class="digit-glyph">4</span></span>
          </div>
        </div>

        <button type="button" class="step-btn" id="btn-plus" aria-label="Increase value">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M8 3.5v9M3.5 8h9" />
          </svg>
        </button>
      </div>
    </div>

    <div class="bottom-dock">
      <div class="preset-bar" role="group" aria-label="Quick presets">
        <button type="button" class="preset-btn" data-preset="1">1×</button>
        <button type="button" class="preset-btn is-active" data-preset="4">4×</button>
        <button type="button" class="preset-btn" data-preset="10">10×</button>
      </div>

      <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
        <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#F59E0B"></button>
        <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="emerald" aria-label="Emerald" style="background:#10B981;--dot-c:#10B981"></button>
        <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cobalt" aria-label="Cobalt Blue" style="background:#2563EB;--dot-c:#3B82F6"></button>
        <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="crimson" aria-label="Leica Red" style="background:#EF4444;--dot-c:#EF4444"></button>
      </div>
    </div>
  </div>
`;

export class PgTactileRollingNumberStepper extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._capsule = this.shadowRoot.getElementById('capsule');
    this._btnMinus = this.shadowRoot.getElementById('btn-minus');
    this._btnPlus = this.shadowRoot.getElementById('btn-plus');
    this._readout = this.shadowRoot.getElementById('readout');
    this._slotTens = this.shadowRoot.getElementById('slot-tens');
    this._slotOnes = this.shadowRoot.getElementById('slot-ones');
    this._presetBtns = [...this.shadowRoot.querySelectorAll('.preset-btn')];
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._value = 4;
    this._hue = 'amber';
    this._limitFlash = false;

    this._holdTimer = 0;
    this._holdStep = 0;
    this._holdDir = 0;
    this._nudgeTimer = 0;
    this._limitTimer = 0;

    this._dragActive = false;
    this._dragPointerId = null;
    this._dragStartX = 0;
    this._dragStartVal = 4;
    this._dragLastLimitDir = 0;

    this._onMinusDown = (e) => this._startHold(-1, e, this._btnMinus);
    this._onPlusDown = (e) => this._startHold(1, e, this._btnPlus);
    this._onStopHold = () => this._stopHold();
    this._onMinusKey = (e) => this._onButtonKey(e, -1);
    this._onPlusKey = (e) => this._onButtonKey(e, 1);
    this._onReadoutDown = this._onReadoutDown.bind(this);
    this._onReadoutMove = this._onReadoutMove.bind(this);
    this._onReadoutUp = this._onReadoutUp.bind(this);
    this._onReadoutKey = this._onReadoutKey.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes(false);
    this._applyTokens();
    this._setDigitsImmediate(this._value);
    this._updateControlsState();

    this._btnMinus.addEventListener('pointerdown', this._onMinusDown);
    this._btnPlus.addEventListener('pointerdown', this._onPlusDown);
    this._btnMinus.addEventListener('pointerup', this._onStopHold);
    this._btnMinus.addEventListener('pointercancel', this._onStopHold);
    this._btnMinus.addEventListener('pointerleave', this._onStopHold);
    this._btnPlus.addEventListener('pointerup', this._onStopHold);
    this._btnPlus.addEventListener('pointercancel', this._onStopHold);
    this._btnPlus.addEventListener('pointerleave', this._onStopHold);
    this._btnMinus.addEventListener('keydown', this._onMinusKey);
    this._btnPlus.addEventListener('keydown', this._onPlusKey);

    this._readout.addEventListener('pointerdown', this._onReadoutDown);
    this._readout.addEventListener('pointermove', this._onReadoutMove);
    this._readout.addEventListener('pointerup', this._onReadoutUp);
    this._readout.addEventListener('pointercancel', this._onReadoutUp);
    this._readout.addEventListener('keydown', this._onReadoutKey);

    this._presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.preset);
        if (Number.isFinite(target)) {
          this._setValue(target, true, true);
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
    this._stopHold();
    clearTimeout(this._nudgeTimer);
    clearTimeout(this._limitTimer);
    this._btnMinus.removeEventListener('pointerdown', this._onMinusDown);
    this._btnPlus.removeEventListener('pointerdown', this._onPlusDown);
    this._btnMinus.removeEventListener('pointerup', this._onStopHold);
    this._btnMinus.removeEventListener('pointercancel', this._onStopHold);
    this._btnMinus.removeEventListener('pointerleave', this._onStopHold);
    this._btnPlus.removeEventListener('pointerup', this._onStopHold);
    this._btnPlus.removeEventListener('pointercancel', this._onStopHold);
    this._btnPlus.removeEventListener('pointerleave', this._onStopHold);
    this._btnMinus.removeEventListener('keydown', this._onMinusKey);
    this._btnPlus.removeEventListener('keydown', this._onPlusKey);

    this._readout.removeEventListener('pointerdown', this._onReadoutDown);
    this._readout.removeEventListener('pointermove', this._onReadoutMove);
    this._readout.removeEventListener('pointerup', this._onReadoutUp);
    this._readout.removeEventListener('pointercancel', this._onReadoutUp);
    this._readout.removeEventListener('keydown', this._onReadoutKey);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes(true);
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

  _syncFromAttributes(animate) {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    if (this.hasAttribute('value')) {
      const parsed = Number(this.getAttribute('value'));
      if (Number.isFinite(parsed)) {
        const clamped = clamp(Math.round(parsed), MIN_VAL, MAX_VAL);
        if (clamped !== this._value) {
          this._setValue(clamped, false, animate);
        }
      }
    }

    this._applyTokens();
    this._updateControlsState();
  }

  reset() {
    this._stopHold();
    clearTimeout(this._nudgeTimer);
    clearTimeout(this._limitTimer);
    this._limitFlash = false;
    this._hue = 'amber';
    this._value = 4;
    this._capsule.classList.remove('nudge-plus', 'nudge-minus', 'limit-shake-low', 'limit-shake-high', 'is-dragging');
    this._capsule.style.setProperty('--drag-x', '0px');
    this._applyTokens();
    this._setDigitsImmediate(this._value);
    this._updateControlsState();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _applyTokens() {
    const active = this._limitFlash ? LIMIT_OVERRIDE : (HUES[this._hue] || HUES.amber);
    this._stage.style.setProperty('--active-rgb', active.rgb);
    this._stage.style.setProperty('--active-bright', active.brightRgb);
    this._stage.style.setProperty('--active-bright-hex', active.bright);

    this._hueBtns.forEach((btn) => {
      const isAct = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-checked', String(isAct));
    });
  }

  _updateControlsState() {
    this._readout.setAttribute('aria-valuenow', String(this._value));
    this._btnMinus.classList.toggle('is-at-limit', this._value <= MIN_VAL);
    this._btnPlus.classList.toggle('is-at-limit', this._value >= MAX_VAL);

    this._presetBtns.forEach((btn) => {
      const match = Number(btn.dataset.preset) === this._value;
      btn.classList.toggle('is-active', match);
    });
  }

  _setDigitsImmediate(val) {
    const str = String(val).padStart(2, '0');
    this._slotTens.innerHTML = `<span class="digit-glyph">${str[0]}</span>`;
    this._slotOnes.innerHTML = `<span class="digit-glyph">${str[1]}</span>`;
  }

  _rollDigitSlot(slotEl, prevChar, nextChar, dir) {
    if (prevChar === nextChar) return;
    if (this._prefersReducedMotion()) {
      slotEl.innerHTML = `<span class="digit-glyph">${nextChar}</span>`;
      return;
    }

    // Keep only latest stable glyph as outgoing
    const existing = [...slotEl.querySelectorAll('.digit-glyph')];
    const outgoing = existing.pop();
    existing.forEach((el) => el.remove());

    if (outgoing) {
      outgoing.classList.remove('roll-in-up', 'roll-in-down', 'roll-out-up', 'roll-out-down');
      outgoing.classList.add(dir > 0 ? 'roll-out-up' : 'roll-out-down');
      outgoing.addEventListener('animationend', () => outgoing.remove(), { once: true });
      window.setTimeout(() => outgoing.remove(), 260);
    }

    const incoming = document.createElement('span');
    incoming.className = `digit-glyph ${dir > 0 ? 'roll-in-up' : 'roll-in-down'}`;
    incoming.textContent = nextChar;
    slotEl.append(incoming);
  }

  _triggerNudge(dir) {
    if (this._prefersReducedMotion() || this._dragActive) return;
    clearTimeout(this._nudgeTimer);
    this._capsule.classList.remove('nudge-plus', 'nudge-minus', 'limit-shake-low', 'limit-shake-high');
    void this._capsule.offsetWidth;
    this._capsule.classList.add(dir > 0 ? 'nudge-plus' : 'nudge-minus');
    this._nudgeTimer = window.setTimeout(() => {
      this._capsule.classList.remove('nudge-plus', 'nudge-minus');
    }, 310);
  }

  _triggerLimitCollision(dir) {
    clearTimeout(this._limitTimer);
    this._limitFlash = true;
    this._applyTokens();

    if (!this._prefersReducedMotion()) {
      this._capsule.classList.remove('nudge-plus', 'nudge-minus', 'limit-shake-low', 'limit-shake-high');
      void this._capsule.offsetWidth;
      this._capsule.classList.add(dir < 0 ? 'limit-shake-low' : 'limit-shake-high');
    }

    this._limitTimer = window.setTimeout(() => {
      this._limitFlash = false;
      this._capsule.classList.remove('limit-shake-low', 'limit-shake-high');
      this._applyTokens();
    }, 380);

    this.dispatchEvent(new CustomEvent('pg-stepper-limit', {
      bubbles: true,
      composed: true,
      detail: { value: this._value, bound: dir < 0 ? 'min' : 'max' }
    }));
  }

  _setValue(nextVal, emit = true, animate = true) {
    const clamped = clamp(Math.round(nextVal), MIN_VAL, MAX_VAL);
    const prev = this._value;
    if (clamped === prev) return;

    const dir = clamped > prev ? 1 : -1;
    const prevStr = String(prev).padStart(2, '0');
    const nextStr = String(clamped).padStart(2, '0');

    this._value = clamped;
    if (animate) {
      this._rollDigitSlot(this._slotTens, prevStr[0], nextStr[0], dir);
      this._rollDigitSlot(this._slotOnes, prevStr[1], nextStr[1], dir);
      this._triggerNudge(dir);
    } else {
      this._setDigitsImmediate(clamped);
    }

    this._updateControlsState();

    if (emit) {
      this._emitParam('value', clamped);
      this.dispatchEvent(new CustomEvent('pg-stepper-change', {
        bubbles: true,
        composed: true,
        detail: { value: clamped, previous: prev, hue: this._hue }
      }));
    }
  }

  _step(dir) {
    const candidate = this._value + dir;
    if (candidate < MIN_VAL || candidate > MAX_VAL) {
      this._triggerLimitCollision(dir);
      return false;
    }
    this._setValue(candidate, true, true);
    return true;
  }

  _startHold(dir, e, btn) {
    if (e.button !== 0) return;
    e.preventDefault();
    this._stopHold();
    this._holdDir = dir;
    this._holdStep = 0;
    btn.classList.add('is-pressed');

    const moved = this._step(dir);
    if (!moved) return;

    // Progressive press-and-hold acceleration: 360ms initial delay, then 160ms -> 75ms
    const scheduleNext = (delay) => {
      this._holdTimer = window.setTimeout(() => {
        if (this._holdDir !== dir) return;
        this._holdStep += 1;
        const ok = this._step(dir);
        if (!ok) {
          this._stopHold();
          return;
        }
        const nextDelay = Math.max(75, 160 - this._holdStep * 14);
        scheduleNext(nextDelay);
      }, delay);
    };

    scheduleNext(360);
  }

  _stopHold() {
    clearTimeout(this._holdTimer);
    this._holdTimer = 0;
    this._holdDir = 0;
    this._holdStep = 0;
    this._btnMinus.classList.remove('is-pressed');
    this._btnPlus.classList.remove('is-pressed');
  }

  _onButtonKey(e, dir) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._step(dir);
    }
  }

  _onReadoutDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    this._dragActive = true;
    this._dragPointerId = e.pointerId;
    this._dragStartX = e.clientX;
    this._dragStartVal = this._value;
    this._dragLastLimitDir = 0;
    this._capsule.classList.add('is-dragging');
    this._readout.classList.add('is-scrubbing');
    try {
      this._readout.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
  }

  _onReadoutMove(e) {
    if (!this._dragActive || e.pointerId !== this._dragPointerId) return;
    const dx = e.clientX - this._dragStartX;
    // Elastic rubber-band follow on capsule
    const visualShift = clamp(dx * 0.14, -8, 8);
    this._capsule.style.setProperty('--drag-x', `${visualShift.toFixed(1)}px`);

    const rawTarget = this._dragStartVal + Math.round(dx / DRAG_STEP_PX);
    if (rawTarget < MIN_VAL) {
      if (this._value !== MIN_VAL) {
        this._setValue(MIN_VAL, true, true);
      }
      if (this._dragLastLimitDir !== -1) {
        this._dragLastLimitDir = -1;
        this._triggerLimitCollision(-1);
      }
    } else if (rawTarget > MAX_VAL) {
      if (this._value !== MAX_VAL) {
        this._setValue(MAX_VAL, true, true);
      }
      if (this._dragLastLimitDir !== 1) {
        this._dragLastLimitDir = 1;
        this._triggerLimitCollision(1);
      }
    } else {
      this._dragLastLimitDir = 0;
      if (rawTarget !== this._value) {
        this._setValue(rawTarget, true, true);
      }
    }
  }

  _onReadoutUp(e) {
    if (!this._dragActive || e.pointerId !== this._dragPointerId) return;
    this._dragActive = false;
    this._dragPointerId = null;
    this._capsule.classList.remove('is-dragging');
    this._readout.classList.remove('is-scrubbing');
    this._capsule.style.setProperty('--drag-x', '0px');
    try {
      if (this._readout.hasPointerCapture(e.pointerId)) {
        this._readout.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  }

  _onReadoutKey(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this._step(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this._step(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      this._setValue(MIN_VAL, true, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      this._setValue(MAX_VAL, true, true);
    }
  }
}

if (!customElements.get('pg-tactile-rolling-number-stepper')) {
  customElements.define('pg-tactile-rolling-number-stepper', PgTactileRollingNumberStepper);
}
