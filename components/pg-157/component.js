const PRESET_SECONDS = {
  '5m': 5 * 60,
  '15m': 15 * 60,
  '25m': 25 * 60
};

const MAX_SECONDS = 99 * 60 + 59;

function splitTimeDigits(totalSeconds) {
  const safe = Math.max(0, Math.min(MAX_SECONDS, Math.floor(totalSeconds)));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return [
    String(Math.floor(mins / 10)),
    String(mins % 10),
    String(Math.floor(secs / 10)),
    String(secs % 10)
  ];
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
      width: 296px;
      max-width: 100%;
      height: 180px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
    }

    /* Hardware Material Tokens (Charcoal default / Ivory porcelain) */
    .stage[data-finish="charcoal"] {
      --card-top-bg: linear-gradient(180deg, #2D2D33 0%, #1F1F24 100%);
      --card-bot-bg: linear-gradient(180deg, #19191E 0%, #24242A 100%);
      --card-border: rgba(255, 255, 255, 0.11);
      --card-top-spec: rgba(255, 255, 255, 0.18);
      --card-ink: #F8F7F4;
      --seam-bg: #08080A;
      --hinge-bg: linear-gradient(180deg, #686872 0%, #2E2E34 55%, #55555E 100%);
      --hinge-ring: rgba(0, 0, 0, 0.72);
      --card-shadow:
        0 14px 24px -10px rgba(0, 0, 0, 0.56),
        0 3px 6px rgba(0, 0, 0, 0.34),
        0 2px 0 #101013;
    }

    .stage[data-finish="ivory"] {
      --card-top-bg: linear-gradient(180deg, #FFFFFF 0%, #F4F1EA 100%);
      --card-bot-bg: linear-gradient(180deg, #ECE8DF 0%, #FAF8F3 100%);
      --card-border: rgba(24, 24, 27, 0.13);
      --card-top-spec: rgba(255, 255, 255, 0.95);
      --card-ink: #18181B;
      --seam-bg: rgba(24, 24, 27, 0.22);
      --hinge-bg: linear-gradient(180deg, #D4D0C8 0%, #9E9A92 55%, #C7C3BA 100%);
      --hinge-ring: rgba(24, 24, 27, 0.24);
      --card-shadow:
        0 14px 24px -10px rgba(15, 23, 42, 0.22),
        0 3px 6px rgba(15, 23, 42, 0.10),
        0 2px 0 #DDD8CE;
    }

    /* MM : SS Split-Flap Board */
    .board {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 11px;
    }

    .pair {
      display: flex;
      align-items: center;
      gap: 5px;
    }

    /* Breathing Coral Red Colon Pips */
    .colon {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 0 1px;
    }

    .colon-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #F43F5E;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.45),
        0 0 10px rgba(244, 63, 94, 0.52);
      transition: opacity 220ms ease, transform 220ms ease;
    }

    .stage.is-running .colon-dot {
      animation: colon-breathe 1s ease-in-out infinite;
    }

    @keyframes colon-breathe {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.34; transform: scale(0.84); }
    }

    /* Individual 3D Split-Flap Mechanical Digit Drum (54x74px) */
    .drum {
      position: relative;
      width: 54px;
      height: 74px;
      border-radius: 10px;
      perspective: 420px;
      box-shadow: var(--card-shadow);
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform 140ms ease;
    }

    .drum:active {
      transform: scale(0.97);
    }

    .drum:focus-visible {
      outline: 2px solid #F43F5E;
      outline-offset: 3px;
    }

    /* Shared half-flap geometry */
    .half {
      position: absolute;
      left: 0;
      right: 0;
      height: 37px; /* exact 50% of 74px */
      overflow: hidden;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    .half-top {
      top: 0;
      border-radius: 10px 10px 2px 2px;
      background: var(--card-top-bg);
      border: 1px solid var(--card-border);
      border-bottom: 0;
      box-shadow: inset 0 1px 0 var(--card-top-spec);
    }

    .half-bot {
      bottom: 0;
      border-radius: 2px 2px 10px 10px;
      background: var(--card-bot-bg);
      border: 1px solid var(--card-border);
      border-top: 0;
    }

    .glyph {
      position: absolute;
      left: 0;
      right: 0;
      height: 74px;
      line-height: 74px;
      text-align: center;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 44px;
      font-weight: 700;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      color: var(--card-ink);
      pointer-events: none;
    }

    .half-top .glyph {
      top: 0;
    }

    .half-bot .glyph {
      top: -37px;
    }

    /* Static base halves */
    .static-top {
      z-index: 1;
    }

    .static-bot {
      z-index: 1;
    }

    /* Animated 3D mechanical flaps */
    .flap-top {
      z-index: 3;
      transform-origin: 50% 100%;
      transform: rotateX(0deg);
      visibility: hidden;
      will-change: transform;
    }

    .flap-bot {
      z-index: 4;
      transform-origin: 50% 0%;
      transform: rotateX(90deg);
      visibility: hidden;
      will-change: transform;
    }

    /* Dynamic fold lighting shadow on flipping halves */
    .flap-shade {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0;
    }

    .flap-top .flap-shade {
      background: linear-gradient(180deg, rgba(0, 0, 0, 0.14) 0%, rgba(0, 0, 0, 0.72) 100%);
    }

    .flap-bot .flap-shade {
      background: linear-gradient(180deg, rgba(0, 0, 0, 0.64) 0%, rgba(0, 0, 0, 0.08) 100%);
    }

    .drum.is-flipping .flap-top {
      visibility: visible;
      animation: flip-top-drop 155ms cubic-bezier(0.55, 0.05, 0.68, 0.19) forwards;
    }

    .drum.is-flipping .flap-top .flap-shade {
      animation: shade-top-in 155ms ease-in forwards;
    }

    .drum.is-flipping .flap-bot {
      visibility: visible;
      animation: flip-bot-land 170ms cubic-bezier(0.22, 1.18, 0.36, 1) 148ms forwards;
    }

    .drum.is-flipping .flap-bot .flap-shade {
      animation: shade-bot-out 170ms ease-out 148ms forwards;
    }

    @keyframes flip-top-drop {
      0% { transform: rotateX(0deg); }
      100% { transform: rotateX(-90deg); }
    }

    @keyframes shade-top-in {
      0% { opacity: 0; }
      100% { opacity: 0.72; }
    }

    @keyframes flip-bot-land {
      0% { transform: rotateX(90deg); }
      100% { transform: rotateX(0deg); }
    }

    @keyframes shade-bot-out {
      0% { opacity: 0.66; }
      100% { opacity: 0; }
    }

    /* Physical 2px Center Split Seam + Side Metallic Hinge Pins */
    .seam {
      position: absolute;
      left: 0;
      right: 0;
      top: 36px;
      height: 2px;
      background: var(--seam-bg);
      z-index: 6;
      pointer-events: none;
    }

    .hinge {
      position: absolute;
      top: 32px;
      width: 4px;
      height: 10px;
      border-radius: 2px;
      background: var(--hinge-bg);
      box-shadow: 0 0 0 1px var(--hinge-ring);
      z-index: 7;
      pointer-events: none;
    }

    .hinge-l { left: -1px; }
    .hinge-r { right: -1px; }

    /* Compact Industrial Hardware Control Bar */
    .controls {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px;
      border-radius: 14px;
      background: var(--pg-tsft-tray-bg, rgba(15, 23, 42, 0.055));
      border: 1px solid var(--pg-tsft-tray-border, rgba(15, 23, 42, 0.09));
    }

    .hw-btn {
      appearance: none;
      height: 34px;
      padding: 0 13px;
      border-radius: 9px;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 12px;
      font-weight: 620;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      outline: none;
      transition: transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 160ms ease, box-shadow 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hw-btn:active {
      transform: translateY(1px) scale(0.96);
    }

    .hw-btn:focus-visible {
      outline: 2px solid #F43F5E;
      outline-offset: 2px;
    }

    /* Saturated Coral Red Primary Start / Pause Key */
    .hw-btn.is-primary {
      min-width: 84px;
      background: linear-gradient(180deg, #FB4E6C 0%, #E11D48 100%);
      border: 1px solid rgba(225, 29, 72, 0.85);
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        0 4px 12px -4px rgba(244, 63, 94, 0.56);
    }

    .hw-btn.is-primary:hover {
      background: linear-gradient(180deg, #FF5B77 0%, #EA224E 100%);
    }

    /* Tactile Secondary Keys (+10s & Reset) */
    .hw-btn.is-secondary {
      background: var(--pg-tsft-sec-bg, #FFFFFF);
      border: 1px solid var(--pg-tsft-sec-border, rgba(15, 23, 42, 0.12));
      color: var(--pg-tsft-sec-fg, #18181B);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 2px 5px -2px rgba(0, 0, 0, 0.14);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 11.5px;
      font-weight: 600;
    }

    .hw-btn.is-secondary:hover {
      background: var(--pg-tsft-sec-hover, #F4F4F5);
    }

    .hw-btn.is-reset {
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 12px;
      font-weight: 560;
    }

    @media (prefers-reduced-motion: reduce) {
      .stage.is-running .colon-dot,
      .drum.is-flipping .flap-top,
      .drum.is-flipping .flap-bot,
      .drum.is-flipping .flap-top .flap-shade,
      .drum.is-flipping .flap-bot .flap-shade {
        animation: none !important;
      }
      .drum.is-flipping .flap-top,
      .drum.is-flipping .flap-bot {
        visibility: hidden !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-finish="charcoal">
    <div class="board" role="timer" aria-live="off" aria-label="Split-flap countdown timer">
      <div class="pair">
        ${[0, 1].map((idx) => `
          <div class="drum" data-drum="${idx}" role="button" tabindex="0" aria-label="Minutes tile — click to flip">
            <div class="half half-top static-top"><span class="glyph">2</span></div>
            <div class="half half-bot static-bot"><span class="glyph">2</span></div>
            <div class="half half-top flap-top"><span class="glyph">2</span><span class="flap-shade"></span></div>
            <div class="half half-bot flap-bot"><span class="glyph">2</span><span class="flap-shade"></span></div>
            <span class="seam" aria-hidden="true"></span>
            <span class="hinge hinge-l" aria-hidden="true"></span>
            <span class="hinge hinge-r" aria-hidden="true"></span>
          </div>
        `).join('')}
      </div>

      <div class="colon" aria-hidden="true">
        <span class="colon-dot"></span>
        <span class="colon-dot"></span>
      </div>

      <div class="pair">
        ${[2, 3].map((idx) => `
          <div class="drum" data-drum="${idx}" role="button" tabindex="0" aria-label="Seconds tile — click to flip">
            <div class="half half-top static-top"><span class="glyph">0</span></div>
            <div class="half half-bot static-bot"><span class="glyph">0</span></div>
            <div class="half half-top flap-top"><span class="glyph">0</span><span class="flap-shade"></span></div>
            <div class="half half-bot flap-bot"><span class="glyph">0</span><span class="flap-shade"></span></div>
            <span class="seam" aria-hidden="true"></span>
            <span class="hinge hinge-l" aria-hidden="true"></span>
            <span class="hinge hinge-r" aria-hidden="true"></span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="controls">
      <button type="button" class="hw-btn is-primary" id="btn-toggle">Start</button>
      <button type="button" class="hw-btn is-secondary" id="btn-plus">+10s</button>
      <button type="button" class="hw-btn is-secondary is-reset" id="btn-reset">Reset</button>
    </div>
  </div>
`;

export class PgTactileSplitFlapTimer extends HTMLElement {
  static get observedAttributes() {
    return ['preset', 'finish'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._btnToggle = this.shadowRoot.getElementById('btn-toggle');
    this._btnPlus = this.shadowRoot.getElementById('btn-plus');
    this._btnReset = this.shadowRoot.getElementById('btn-reset');

    this._drums = [...this.shadowRoot.querySelectorAll('.drum')].map((el) => ({
      el,
      staticTop: el.querySelector('.static-top .glyph'),
      staticBot: el.querySelector('.static-bot .glyph'),
      flapTop: el.querySelector('.flap-top .glyph'),
      flapBot: el.querySelector('.flap-bot .glyph'),
      timer: 0,
      char: ''
    }));

    this._preset = '25m';
    this._finish = 'charcoal';
    this._seconds = PRESET_SECONDS['25m'];
    this._running = false;
    this._intervalId = 0;

    this._onToggle = this._onToggle.bind(this);
    this._onPlusTen = this._onPlusTen.bind(this);
    this._onReset = this._onReset.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes(false);
    this._applyFinish();
    this._setDigits(splitTimeDigits(this._seconds), false);
    this._updateButtons();

    this._btnToggle.addEventListener('click', this._onToggle);
    this._btnPlus.addEventListener('click', this._onPlusTen);
    this._btnReset.addEventListener('click', this._onReset);

    this._drums.forEach((drum, idx) => {
      const onManualBump = () => {
        const delta = idx < 2 ? 60 : 1;
        this._adjustSeconds(delta);
      };
      drum.el.addEventListener('click', onManualBump);
      drum.el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onManualBump();
        }
      });
    });
  }

  disconnectedCallback() {
    this._stopTicker();
    this._drums.forEach((d) => clearTimeout(d.timer));
    this._btnToggle.removeEventListener('click', this._onToggle);
    this._btnPlus.removeEventListener('click', this._onPlusTen);
    this._btnReset.removeEventListener('click', this._onReset);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes(true);
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _syncFromAttributes(animate) {
    const rawFinish = String(this.getAttribute('finish') || '').trim().toLowerCase();
    if (rawFinish === 'charcoal' || rawFinish === 'ivory') {
      this._finish = rawFinish;
    }
    this._applyFinish();

    const rawPreset = String(this.getAttribute('preset') || '').trim().toLowerCase();
    if (PRESET_SECONDS[rawPreset] && rawPreset !== this._preset) {
      this._preset = rawPreset;
      this._stopTicker();
      this._seconds = PRESET_SECONDS[rawPreset];
      this._setDigits(splitTimeDigits(this._seconds), animate);
      this._updateButtons();
    }
  }

  reset() {
    this._stopTicker();
    this._preset = '25m';
    this._finish = 'charcoal';
    this._seconds = PRESET_SECONDS['25m'];
    this._applyFinish();
    this._setDigits(splitTimeDigits(this._seconds), false);
    this._updateButtons();
  }

  _applyFinish() {
    this._stage.dataset.finish = this._finish;
  }

  _updateButtons() {
    this._stage.classList.toggle('is-running', this._running);
    this._btnToggle.textContent = this._running ? 'Pause' : 'Start';
  }

  _flipDrum(drum, nextChar, animate) {
    const prevChar = drum.char;
    if (prevChar === nextChar && prevChar !== '') return;
    drum.char = nextChar;

    clearTimeout(drum.timer);
    drum.el.classList.remove('is-flipping');

    if (!animate || prevChar === '' || this._prefersReducedMotion()) {
      drum.staticTop.textContent = nextChar;
      drum.staticBot.textContent = nextChar;
      drum.flapTop.textContent = nextChar;
      drum.flapBot.textContent = nextChar;
      return;
    }

    // Authentic 3D 2-phase split-flap:
    // Top static reveals NEXT digit immediately behind falling OLD top flap;
    // Bottom static holds OLD digit until falling NEW bottom flap lands on top.
    drum.staticTop.textContent = nextChar;
    drum.staticBot.textContent = prevChar;
    drum.flapTop.textContent = prevChar;
    drum.flapBot.textContent = nextChar;

    void drum.el.offsetWidth;
    drum.el.classList.add('is-flipping');

    drum.timer = window.setTimeout(() => {
      drum.staticBot.textContent = nextChar;
      drum.flapTop.textContent = nextChar;
      drum.el.classList.remove('is-flipping');
    }, 335);
  }

  _setDigits(chars, animate = true) {
    chars.forEach((ch, idx) => {
      this._flipDrum(this._drums[idx], ch, animate);
    });
  }

  _adjustSeconds(delta) {
    const next = Math.max(0, Math.min(MAX_SECONDS, this._seconds + delta));
    if (next === this._seconds) return;
    this._seconds = next;
    this._setDigits(splitTimeDigits(this._seconds), true);
    this.dispatchEvent(new CustomEvent('pg-timer-tick', {
      bubbles: true,
      composed: true,
      detail: { seconds: this._seconds, running: this._running }
    }));
  }

  _startTicker() {
    if (this._running) return;
    if (this._seconds <= 0) {
      this._seconds = PRESET_SECONDS[this._preset] || 1500;
      this._setDigits(splitTimeDigits(this._seconds), true);
    }
    this._running = true;
    this._updateButtons();
    this._intervalId = window.setInterval(() => {
      if (this._seconds <= 1) {
        this._seconds = 0;
        this._setDigits(splitTimeDigits(0), true);
        this._stopTicker();
        this.dispatchEvent(new CustomEvent('pg-timer-complete', {
          bubbles: true,
          composed: true,
          detail: { preset: this._preset }
        }));
        return;
      }
      this._seconds -= 1;
      this._setDigits(splitTimeDigits(this._seconds), true);
      this.dispatchEvent(new CustomEvent('pg-timer-tick', {
        bubbles: true,
        composed: true,
        detail: { seconds: this._seconds, running: true }
      }));
    }, 1000);
  }

  _stopTicker() {
    clearInterval(this._intervalId);
    this._intervalId = 0;
    this._running = false;
    this._updateButtons();
  }

  _onToggle() {
    if (this._running) {
      this._stopTicker();
    } else {
      this._startTicker();
    }
  }

  _onPlusTen() {
    this._adjustSeconds(10);
  }

  _onReset() {
    this._stopTicker();
    this._seconds = PRESET_SECONDS[this._preset] || 1500;
    this._setDigits(splitTimeDigits(this._seconds), true);
  }
}

if (!customElements.get('pg-tactile-split-flap-timer')) {
  customElements.define('pg-tactile-split-flap-timer', PgTactileSplitFlapTimer);
}
