const MAX_CREDITS = 10000;

const HUES = {
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FB923C',
    core: '#FEF3C7',
    rgb: '251, 146, 60',
    deepRgb: '245, 158, 11',
    barGrad: 'linear-gradient(90deg, #B45309 0%, #F59E0B 48%, #FB923C 84%, #FEF3C7 100%)'
  },
  violet: {
    id: 'violet',
    primary: '#9333EA',
    bright: '#A855F7',
    core: '#F3E8FF',
    rgb: '168, 85, 247',
    deepRgb: '147, 51, 234',
    barGrad: 'linear-gradient(90deg, #6B21A8 0%, #9333EA 48%, #A855F7 84%, #F3E8FF 100%)'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    core: '#ECFEFF',
    rgb: '34, 211, 238',
    deepRgb: '6, 182, 212',
    barGrad: 'linear-gradient(90deg, #0E7490 0%, #06B6D4 48%, #22D3EE 84%, #ECFEFF 100%)'
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F43F5E',
    core: '#FFE4E6',
    rgb: '244, 63, 94',
    deepRgb: '236, 72, 153',
    barGrad: 'linear-gradient(90deg, #BE185D 0%, #EC4899 48%, #F43F5E 84%, #FFE4E6 100%)'
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 306px;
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
      width: 306px;
      max-width: 100%;
      height: 212px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-wrap {
      position: relative;
      width: 290px;
      height: 184px;
    }

    /* Colored ambient cast shadow beneath obsidian card */
    .card-aura {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: -14px;
      height: 36px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 58% 50%,
        rgba(var(--hue-rgb, 251, 146, 60), 0.56) 0%,
        rgba(var(--hue-deep, 245, 158, 11), 0.24) 55%,
        transparent 78%
      );
      filter: blur(16px);
      pointer-events: none;
      transition: background 280ms ease;
    }

    /* Outer 1px interactive light-tracking refraction bezel */
    .bezel {
      position: relative;
      width: 290px;
      height: 184px;
      padding: 1.25px;
      border-radius: 24px;
      background:
        radial-gradient(
          160px circle at var(--mx, 82%) var(--my, 16%),
          rgba(255, 255, 255, 0.52) 0%,
          rgba(var(--hue-rgb, 251, 146, 60), 0.62) 32%,
          rgba(255, 255, 255, 0.12) 68%,
          rgba(var(--hue-deep, 245, 158, 11), 0.28) 100%
        );
      box-shadow:
        0 20px 38px -16px rgba(4, 3, 10, 0.68),
        0 6px 24px -10px rgba(var(--hue-deep, 245, 158, 11), 0.36);
      transition: box-shadow 260ms ease;
    }

    /* Obsidian Glass Interior (290x184px) */
    .card {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 22.8px;
      padding: 16px 17px 14px;
      background:
        radial-gradient(88% 82% at 96% 96%, rgba(var(--hue-rgb, 251, 146, 60), 0.44) 0%, rgba(var(--hue-deep, 245, 158, 11), 0.14) 44%, transparent 74%),
        radial-gradient(72% 68% at 6% 4%, rgba(var(--hue-deep, 245, 158, 11), 0.24) 0%, transparent 66%),
        repeating-radial-gradient(circle at 0 0, rgba(255, 255, 255, 0.015) 0 1px, transparent 1px 3.5px),
        linear-gradient(155deg, #13111C 0%, #0C0B12 56%, #09080E 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        inset 0 -1px 0 rgba(var(--hue-rgb, 251, 146, 60), 0.28);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F8FAFC;
    }

    /* Cursor-following internal frosted glass specular bloom */
    .pointer-bloom {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        140px circle at var(--mx, 78%) var(--my, 24%),
        rgba(var(--hue-rgb, 251, 146, 60), 0.24) 0%,
        rgba(255, 255, 255, 0.05) 36%,
        transparent 72%
      );
      opacity: 0.72;
      transition: opacity 220ms ease;
    }

    .card.is-high-load {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.26),
        inset 0 0 24px -8px rgba(var(--hue-rgb, 251, 146, 60), 0.55);
    }

    /* Top Header Row */
    .top-row {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .title-group {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .title {
      font-size: 13px;
      font-weight: 660;
      letter-spacing: -0.01em;
      color: #FFFFFF;
      white-space: nowrap;
    }

    .live-badge {
      display: inline-flex;
      align-items: center;
      gap: 4.5px;
      height: 19px;
      padding: 0 7px;
      border-radius: 999px;
      background: rgba(var(--hue-rgb, 251, 146, 60), 0.16);
      border: 1px solid rgba(var(--hue-rgb, 251, 146, 60), 0.36);
      color: var(--hue-core, #FEF3C7);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      transition: background-color 220ms ease, border-color 220ms ease;
    }

    .live-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--hue-bright, #FB923C);
      box-shadow: 0 0 8px var(--hue-bright, #FB923C);
      animation: live-pulse 1.5s ease-in-out infinite;
    }

    .card.is-high-load .live-dot {
      animation-duration: 0.62s;
    }

    @keyframes live-pulse {
      0%, 100% { transform: scale(0.9); opacity: 0.72; }
      50% { transform: scale(1.25); opacity: 1; }
    }

    .credits-readout {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 11px;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      white-space: nowrap;
      color: rgba(248, 250, 252, 0.56);
    }

    .credits-readout strong {
      color: #FFFFFF;
      font-weight: 760;
      text-shadow: 0 0 12px rgba(var(--hue-rgb, 251, 146, 60), 0.45);
    }

    /* Middle Molten Luminous Progress Trench */
    .meter-block {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .meter-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: rgba(241, 245, 249, 0.52);
    }

    .pct-readout {
      color: var(--hue-core, #FEF3C7);
      font-weight: 750;
      font-variant-numeric: tabular-nums;
    }

    .groove {
      position: relative;
      width: 100%;
      height: 18px;
      padding: 3px;
      border-radius: 999px;
      background: linear-gradient(180deg, #06060A 0%, #0E0D16 100%);
      border: 1px solid rgba(255, 255, 255, 0.09);
      box-shadow:
        inset 0 2px 6px rgba(0, 0, 0, 0.85),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08);
      overflow: hidden;
    }

    /* Subtle etched 25% subdivision ticks */
    .groove-ticks {
      position: absolute;
      inset: 3px 12px;
      background: repeating-linear-gradient(
        90deg,
        transparent 0,
        transparent calc(25% - 1px),
        rgba(255, 255, 255, 0.08) calc(25% - 1px),
        rgba(255, 255, 255, 0.08) 25%
      );
      pointer-events: none;
      z-index: 1;
    }

    .beam {
      position: relative;
      z-index: 2;
      height: 100%;
      width: 74%;
      min-width: 14px;
      border-radius: 999px;
      background: var(--bar-grad, linear-gradient(90deg, #B45309 0%, #F59E0B 48%, #FB923C 84%, #FEF3C7 100%));
      box-shadow:
        0 0 18px rgba(var(--hue-rgb, 251, 146, 60), 0.72),
        0 0 6px rgba(var(--hue-deep, 245, 158, 11), 0.9),
        inset 0 1px 0 rgba(255, 255, 255, 0.55);
      overflow: hidden;
      will-change: width;
      transition: background 260ms ease, box-shadow 260ms ease;
    }

    /* Diagonal glossy sheen flowing continuously across molten beam */
    .beam::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        112deg,
        transparent 22%,
        rgba(255, 255, 255, 0.34) 48%,
        transparent 72%
      );
      background-size: 200% 100%;
      animation: beam-flow 2.4s linear infinite;
    }

    @keyframes beam-flow {
      0% { background-position: 180% 0; }
      100% { background-position: -120% 0; }
    }

    /* High-energy surge packet on +1K Boost click */
    .surge-wave {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -34%;
      width: 34%;
      border-radius: 999px;
      background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.95) 65%, transparent 100%);
      opacity: 0;
      pointer-events: none;
    }

    .beam.is-surging .surge-wave {
      animation: surge-rush 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes surge-rush {
      0% { left: -34%; opacity: 0.95; }
      85% { left: 84%; opacity: 1; }
      100% { left: 105%; opacity: 0; }
    }

    /* Incandescent White-Hot Tip Core */
    .tip-core {
      position: absolute;
      right: 1px;
      top: 50%;
      width: 6px;
      height: 10px;
      border-radius: 999px;
      transform: translateY(-50%);
      background: #FFFFFF;
      box-shadow:
        0 0 8px #FFFFFF,
        0 0 16px var(--hue-bright, #FB923C),
        0 0 24px var(--hue-primary, #F59E0B);
    }

    .card.is-high-load .tip-core {
      animation: peak-flare 620ms ease-in-out infinite;
    }

    @keyframes peak-flare {
      0%, 100% { transform: translateY(-50%) scale(1); filter: brightness(1); }
      50% { transform: translateY(-50%) scale(1.24); filter: brightness(1.3); }
    }

    /* Bottom Interactive Controls Row */
    .bottom-row {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .boost-btn {
      appearance: none;
      height: 30px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid rgba(var(--hue-rgb, 251, 146, 60), 0.44);
      background: linear-gradient(
        180deg,
        rgba(var(--hue-rgb, 251, 146, 60), 0.26) 0%,
        rgba(var(--hue-deep, 245, 158, 11), 0.14) 100%
      );
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.32),
        0 6px 16px -6px rgba(var(--hue-rgb, 251, 146, 60), 0.56);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.01em;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      white-space: nowrap;
      transition:
        transform 150ms cubic-bezier(0.22, 1.4, 0.36, 1),
        background 200ms ease,
        box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .boost-btn:hover {
      background: linear-gradient(
        180deg,
        rgba(var(--hue-rgb, 251, 146, 60), 0.38) 0%,
        rgba(var(--hue-deep, 245, 158, 11), 0.22) 100%
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.44),
        0 8px 20px -5px rgba(var(--hue-rgb, 251, 146, 60), 0.72);
    }

    .boost-btn:active {
      transform: scale(0.94);
    }

    .right-tools {
      display: inline-flex;
      align-items: center;
      gap: 9px;
    }

    /* Compact glowing Auto switch */
    .auto-toggle {
      appearance: none;
      border: 0;
      padding: 0;
      background: transparent;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: rgba(241, 245, 249, 0.64);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 650;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    .auto-toggle[aria-checked="true"] {
      color: #FFFFFF;
    }

    .sw-track {
      position: relative;
      width: 26px;
      height: 15px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.14);
      transition: background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
    }

    .auto-toggle[aria-checked="true"] .sw-track {
      background: rgba(var(--hue-rgb, 251, 146, 60), 0.78);
      border-color: rgba(255, 255, 255, 0.34);
      box-shadow: 0 0 10px rgba(var(--hue-rgb, 251, 146, 60), 0.62);
    }

    .sw-knob {
      position: absolute;
      top: 1.5px;
      left: 1.5px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #FFFFFF;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
      transition: transform 220ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .auto-toggle[aria-checked="true"] .sw-knob {
      transform: translateX(11px);
    }

    /* Inline 4-Color High-Saturation Light Source Dots */
    .hue-dots {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding-left: 8px;
      border-left: 1px solid rgba(255, 255, 255, 0.10);
    }

    .hue-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      cursor: pointer;
      outline: none;
      box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.55);
      transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.22);
    }

    .hue-dot.is-active {
      transform: scale(1.18);
      box-shadow:
        0 0 0 1.5px #0D0C14,
        0 0 0 2.8px var(--dot-c, #FB923C),
        0 0 10px var(--dot-c, #FB923C);
    }

    .boost-btn:focus-visible,
    .auto-toggle:focus-visible,
    .hue-dot:focus-visible {
      outline: 2px solid #FFFFFF;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .beam::before,
      .live-dot,
      .beam.is-surging .surge-wave,
      .card.is-high-load .tip-core {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="bezel" id="bezel">
        <div class="card" id="card">
          <div class="pointer-bloom" aria-hidden="true"></div>

          <div class="top-row">
            <div class="title-group">
              <span class="title">GPU Credits</span>
              <span class="live-badge" id="live-badge">
                <i class="live-dot" aria-hidden="true"></i>
                <span id="live-text">Live</span>
              </span>
            </div>
            <div class="credits-readout">
              <strong id="credits-num">7,400</strong> / 10,000
            </div>
          </div>

          <div class="meter-block">
            <div class="meter-meta">
              <span id="cluster-label">H200 CLUSTER · ALLOCATED</span>
              <span class="pct-readout" id="pct-text">74%</span>
            </div>
            <div class="groove" role="progressbar" aria-label="GPU credit usage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="74" id="groove">
              <div class="groove-ticks" aria-hidden="true"></div>
              <div class="beam" id="beam">
                <div class="surge-wave" aria-hidden="true"></div>
                <div class="tip-core" aria-hidden="true"></div>
              </div>
            </div>
          </div>

          <div class="bottom-row">
            <button type="button" class="boost-btn" id="boost-btn">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/>
              </svg>
              <span id="boost-label">+1K Boost</span>
            </button>

            <div class="right-tools">
              <button type="button" class="auto-toggle" id="auto-btn" role="switch" aria-checked="false" aria-label="Auto boost mode">
                <span>Auto</span>
                <span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span>
              </button>

              <div class="hue-dots" role="radiogroup" aria-label="Light source hue">
                <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="amber" aria-label="Amber glow" style="background:linear-gradient(135deg,#FCD34D,#F59E0B);--dot-c:#FB923C"></button>
                <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Violet glow" style="background:linear-gradient(135deg,#C084FC,#9333EA);--dot-c:#A855F7"></button>
                <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Cyan glow" style="background:linear-gradient(135deg,#67E8F9,#06B6D4);--dot-c:#22D3EE"></button>
                <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Rose glow" style="background:linear-gradient(135deg,#FB7185,#EC4899);--dot-c:#F43F5E"></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
`;

export class PgLuminousPrismCreditCard extends HTMLElement {
  static get observedAttributes() {
    return ['percent', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._bezel = this.shadowRoot.getElementById('bezel');
    this._card = this.shadowRoot.getElementById('card');
    this._liveText = this.shadowRoot.getElementById('live-text');
    this._creditsNum = this.shadowRoot.getElementById('credits-num');
    this._pctText = this.shadowRoot.getElementById('pct-text');
    this._groove = this.shadowRoot.getElementById('groove');
    this._beam = this.shadowRoot.getElementById('beam');
    this._boostBtn = this.shadowRoot.getElementById('boost-btn');
    this._boostLabel = this.shadowRoot.getElementById('boost-label');
    this._autoBtn = this.shadowRoot.getElementById('auto-btn');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._hue = 'amber';
    this._percent = 74;
    this._targetPercent = 74;
    this._auto = false;
    this._autoTimer = 0;
    this._surgeTimer = 0;
    this._raf = 0;
    this._lastTs = 0;

    this._onBoostClick = this._onBoostClick.bind(this);
    this._onAutoClick = this._onAutoClick.bind(this);
    this._onCardMove = this._onCardMove.bind(this);
    this._onCardLeave = this._onCardLeave.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyHue();
    this._applyMeter();

    this._boostBtn.addEventListener('click', this._onBoostClick);
    this._autoBtn.addEventListener('click', this._onAutoClick);
    this._card.addEventListener('pointermove', this._onCardMove);
    this._card.addEventListener('pointerleave', this._onCardLeave);

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const h = btn.dataset.hue;
        if (h && HUES[h]) {
          this._setHue(h, true);
        }
      });
    });
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearInterval(this._autoTimer);
    clearTimeout(this._surgeTimer);
    this._boostBtn.removeEventListener('click', this._onBoostClick);
    this._autoBtn.removeEventListener('click', this._onAutoClick);
    this._card.removeEventListener('pointermove', this._onCardMove);
    this._card.removeEventListener('pointerleave', this._onCardLeave);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawPct = parseFloat(this.getAttribute('percent'));
    if (Number.isFinite(rawPct)) {
      const clamped = clamp(Math.round(rawPct), 10, 100);
      if (Math.abs(clamped - this._targetPercent) >= 1) {
        this._setTargetPercent(clamped, false, false);
      }
    }

    this._applyHue();
  }

  reset() {
    clearInterval(this._autoTimer);
    this._autoTimer = 0;
    this._auto = false;
    this._autoBtn.setAttribute('aria-checked', 'false');
    this._hue = 'amber';
    this._percent = 74;
    this._targetPercent = 74;
    this._applyHue();
    this._applyMeter();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyHue();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _applyHue() {
    const h = HUES[this._hue] || HUES.amber;
    this._stage.style.setProperty('--hue-primary', h.primary);
    this._stage.style.setProperty('--hue-bright', h.bright);
    this._stage.style.setProperty('--hue-core', h.core);
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-deep', h.deepRgb);
    this._stage.style.setProperty('--bar-grad', h.barGrad);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _setTargetPercent(nextPct, emit = true, surge = true) {
    const clamped = clamp(Math.round(nextPct), 10, 100);
    this._targetPercent = clamped;

    if (surge && !this._prefersReducedMotion()) {
      this._beam.classList.remove('is-surging');
      void this._beam.offsetWidth;
      this._beam.classList.add('is-surging');
      clearTimeout(this._surgeTimer);
      this._surgeTimer = setTimeout(() => this._beam.classList.remove('is-surging'), 440);
    }

    if (this._prefersReducedMotion()) {
      this._percent = clamped;
      this._applyMeter();
    } else {
      this._startLoop();
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-credit-change', {
        bubbles: true,
        composed: true,
        detail: {
          percent: clamped,
          credits: Math.round((clamped / 100) * MAX_CREDITS),
          hue: this._hue
        }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'percent', value: clamped }
      }));
    }
  }

  _applyMeter() {
    const pct = clamp(this._percent, 10, 100);
    const rounded = Math.round(pct);
    const credits = Math.round((pct / 100) * MAX_CREDITS);

    this._beam.style.width = `${pct.toFixed(2)}%`;
    this._creditsNum.textContent = credits.toLocaleString('en-US');
    this._pctText.textContent = `${rounded}%`;
    this._groove.setAttribute('aria-valuenow', String(rounded));

    const isHigh = rounded >= 90;
    this._card.classList.toggle('is-high-load', isHigh);
    this._liveText.textContent = isHigh ? 'Peak' : 'Live';
    this._boostLabel.textContent = this._targetPercent >= 100 ? 'Reset 35%' : '+1K Boost';
  }

  _onBoostClick(event) {
    event.stopPropagation();
    const next = this._targetPercent >= 100 ? 35 : Math.min(100, this._targetPercent + 10);
    this._setTargetPercent(next, true, next > this._targetPercent);
  }

  _onAutoClick(event) {
    event.stopPropagation();
    this._auto = !this._auto;
    this._autoBtn.setAttribute('aria-checked', String(this._auto));
    clearInterval(this._autoTimer);
    this._autoTimer = 0;

    if (this._auto) {
      const step = () => {
        const next = this._targetPercent >= 100 ? 35 : Math.min(100, this._targetPercent + 10);
        this._setTargetPercent(next, true, next > this._targetPercent);
      };
      step();
      this._autoTimer = setInterval(step, 1750);
    }
  }

  _onCardMove(event) {
    const rect = this._card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const mx = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const my = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
    this._bezel.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    this._bezel.style.setProperty('--my', `${my.toFixed(1)}%`);
  }

  _onCardLeave() {
    this._bezel.style.setProperty('--mx', '82%');
    this._bezel.style.setProperty('--my', '16%');
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const ease = 1 - Math.exp(-9.5 * dt);
    this._percent += (this._targetPercent - this._percent) * ease;

    if (Math.abs(this._targetPercent - this._percent) < 0.08) {
      this._percent = this._targetPercent;
      this._applyMeter();
      this._raf = 0;
      return;
    }

    this._applyMeter();
    this._raf = requestAnimationFrame(this._tick);
  }
}

if (!customElements.get('pg-luminous-prism-credit-card')) {
  customElements.define('pg-luminous-prism-credit-card', PgLuminousPrismCreditCard);
}
