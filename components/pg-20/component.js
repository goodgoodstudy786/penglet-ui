const VALID_CODES = {
  4: '4829',
  6: '482915'
};

const ERROR_CODES = {
  4: '0000',
  6: '000000'
};

const PREVIEW_PARTIAL = {
  4: '48',
  6: '482'
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 344px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);

      /* Light Matte Ceramic Keycap Defaults */
      --key-bg: var(--pg-otp-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F4F3EE 100%));
      --key-filled: var(--pg-otp-key-filled, linear-gradient(180deg, #FFFFFF 0%, #F8F7F4 100%));
      --key-border: var(--pg-otp-key-border, rgba(23, 23, 23, 0.11));
      --key-border-filled: var(--pg-otp-key-border-filled, rgba(23, 23, 23, 0.18));
      --key-spec: var(--pg-otp-key-spec, rgba(255, 255, 255, 0.98));
      --key-bevel: var(--pg-otp-key-bevel, rgba(23, 23, 23, 0.045));
      --key-shadow: var(--pg-otp-key-shadow, 0 1px 2px rgba(23, 23, 23, 0.06), 0 6px 14px -4px rgba(23, 23, 23, 0.1));
      --sep-color: var(--pg-otp-sep, rgba(23, 23, 23, 0.22));
      --sheen: var(--pg-otp-sheen, rgba(255, 255, 255, 0.85));

      /* Control Dock Tokens */
      --dock-bg: var(--pg-toast-dock-bg, rgba(23, 23, 23, 0.055));
      --dock-border: var(--pg-toast-dock-border, rgba(23, 23, 23, 0.075));
      --dock-shadow: var(--pg-toast-dock-shadow, inset 0 1px 2px rgba(23, 23, 23, 0.07), 0 1px 0 rgba(255, 255, 255, 0.85));
      --btn-bg: var(--pg-comp-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F2F0EC 100%));
      --btn-border: var(--pg-toast-thumb-border, rgba(23, 23, 23, 0.09));
      --btn-shadow: var(--pg-comp-key-shadow, 0 1px 2px rgba(23, 23, 23, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.94));
      --btn-pressed: var(--pg-comp-key-pressed, inset 0 1.5px 3px rgba(23, 23, 23, 0.2));

      /* Semantic Tokens */
      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
      --accent: #FF6B4A;
      --accent-ring: rgba(255, 107, 74, 0.22);
      --amber: var(--pg-c-amber, #D97706);
      --emerald: var(--pg-c-emerald, #059669);
      --emerald-bg: var(--pg-c-emerald-bg, rgba(16, 185, 129, 0.12));
      --emerald-ring: var(--pg-toast-emerald-ring, rgba(5, 150, 105, 0.34));
      --emerald-wash: var(--pg-otp-emerald-wash, rgba(16, 185, 129, 0.07));
      --rose: var(--pg-c-rose, #DC2626);
      --rose-bg: var(--pg-c-rose-bg, rgba(239, 68, 68, 0.11));
      --rose-ring: var(--pg-toast-rose-ring, rgba(220, 38, 38, 0.36));
      --rose-wash: var(--pg-otp-rose-wash, rgba(239, 68, 68, 0.07));
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 11px;
      padding: 4px 0;
      background: transparent;
      user-select: none;
    }

    /* ---------- Accessible Header Above Input ---------- */
    .top-meta {
      width: 100%;
      max-width: 306px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px;
      transition: max-width 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-len="4"] .top-meta {
      max-width: 230px;
    }

    .field-label {
      font-size: 11.5px;
      font-weight: 550;
      letter-spacing: 0.01em;
      color: var(--muted);
      cursor: pointer;
    }

    .digit-counter {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 500;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      opacity: 0.85;
    }

    /* ---------- Keycap Rail + Single Overlaid Semantic Input ---------- */
    .otp-shell {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .otp-shell[data-shake="true"] {
      animation: otp-shake 380ms cubic-bezier(0.36, 0.07, 0.19, 0.97) 1;
    }

    /* Single accessible input for native one-time-code autofill, paste & backspace */
    .otp-input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      z-index: 5;
      margin: 0;
      padding: 0;
      border: 0;
      font-size: 16px;
      caret-color: transparent;
      cursor: text;
      -webkit-tap-highlight-color: transparent;
    }

    .slot-rail {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      pointer-events: none;
    }

    .stage[data-len="4"] .slot-rail {
      gap: 9px;
    }

    .group-sep {
      width: 10px;
      height: 2px;
      border-radius: 999px;
      background: var(--sep-color);
      margin: 0 2px;
      flex-shrink: 0;
      transition:
        width 220ms cubic-bezier(0.22, 1, 0.36, 1),
        margin 220ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 180ms ease;
    }

    .stage[data-separator="false"] .group-sep {
      width: 0;
      margin: 0 -3px;
      opacity: 0;
    }

    /* ---------- Individual Hardware Keycap Slot ---------- */
    .slot {
      position: relative;
      width: 42px;
      height: 48px;
      border-radius: 12px;
      background: var(--key-bg);
      border: 1px solid var(--key-border);
      box-shadow:
        inset 0 1px 0 var(--key-spec),
        inset 0 -1.5px 2px var(--key-bevel),
        var(--key-shadow);
      display: grid;
      place-items: center;
      overflow: hidden;
      transition:
        transform 240ms cubic-bezier(0.34, 1.48, 0.64, 1),
        border-color 220ms ease,
        box-shadow 240ms ease,
        background 220ms ease;
    }

    .stage[data-len="4"] .slot {
      width: 46px;
      height: 50px;
      border-radius: 13px;
    }

    /* Inner recessed subtle keycap bevel */
    .slot::before {
      content: "";
      position: absolute;
      inset: 2px;
      border-radius: 10px;
      border: 1px solid transparent;
      pointer-events: none;
      transition: background-color 260ms ease, border-color 260ms ease;
    }

    /* Diagonal shimmer sweep layer during verification wave */
    .slot::after {
      content: "";
      position: absolute;
      inset: -12px;
      background: linear-gradient(
        112deg,
        transparent 32%,
        var(--sheen) 50%,
        transparent 68%
      );
      transform: translateX(-140%);
      opacity: 0;
      pointer-events: none;
    }

    .slot[data-filled="true"] {
      background: var(--key-filled);
      border-color: var(--key-border-filled);
    }

    /* Active slot warm coral breathing ring */
    .slot[data-active="true"] {
      border-color: var(--accent);
      box-shadow:
        inset 0 1px 0 var(--key-spec),
        inset 0 -1px 2px var(--key-bevel),
        0 0 0 3px var(--accent-ring),
        var(--key-shadow);
      animation: slot-breathe 2.1s ease-in-out infinite;
    }

    /* Pop spring when a digit enters */
    .slot[data-pop="true"] {
      animation: key-pop 240ms cubic-bezier(0.34, 1.56, 0.64, 1) 1;
    }

    /* Verification wave across all slots */
    .stage[data-phase="verifying"] .slot {
      animation: wave-lift 480ms cubic-bezier(0.22, 1, 0.36, 1) calc(var(--i) * 65ms) 1;
      border-color: color-mix(in srgb, var(--amber) 45%, var(--key-border));
    }

    .stage[data-phase="verifying"] .slot::after {
      animation: wave-sheen 480ms cubic-bezier(0.22, 1, 0.36, 1) calc(var(--i) * 65ms) 1;
    }

    /* Success cascade */
    .stage[data-phase="success"] .slot {
      border-color: var(--emerald);
      box-shadow:
        inset 0 1px 0 var(--key-spec),
        0 0 0 2.5px var(--emerald-ring),
        var(--key-shadow);
      transition-delay: calc(var(--i) * 45ms);
    }

    .stage[data-phase="success"] .slot::before {
      background-color: var(--emerald-wash);
      transition-delay: calc(var(--i) * 45ms);
    }

    /* Error state */
    .stage[data-phase="error"] .slot {
      border-color: var(--rose);
      box-shadow:
        inset 0 1px 0 var(--key-spec),
        0 0 0 2.5px var(--rose-ring),
        var(--key-shadow);
    }

    .stage[data-phase="error"] .slot::before {
      background-color: var(--rose-wash);
    }

    /* Digit & Masked Dot */
    .slot-glyph {
      position: relative;
      z-index: 2;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 20px;
      font-weight: 620;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: var(--ink);
      opacity: 0;
      transform: scale(0.68);
      transition:
        opacity 140ms ease,
        transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
        color 200ms ease;
    }

    .slot[data-filled="true"] .slot-glyph {
      opacity: 1;
      transform: scale(1);
    }

    .stage[data-masked="true"] .slot-glyph {
      opacity: 0 !important;
      transform: scale(0.5) !important;
    }

    .stage[data-phase="success"] .slot-glyph {
      color: var(--emerald);
    }

    .stage[data-phase="error"] .slot-glyph {
      color: var(--rose);
    }

    .slot-dot {
      position: absolute;
      z-index: 2;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--ink);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
      opacity: 0;
      transform: scale(0.4);
      pointer-events: none;
      transition:
        opacity 150ms ease,
        transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1),
        background-color 200ms ease;
    }

    .stage[data-masked="true"] .slot[data-filled="true"] .slot-dot {
      opacity: 1;
      transform: scale(1);
    }

    .stage[data-phase="success"] .slot-dot {
      background: var(--emerald);
    }

    .stage[data-phase="error"] .slot-dot {
      background: var(--rose);
    }

    /* Fine Blinking Caret */
    .slot-caret {
      position: absolute;
      z-index: 2;
      width: 1.75px;
      height: 20px;
      border-radius: 999px;
      background: var(--accent);
      opacity: 0;
      pointer-events: none;
    }

    .slot[data-active="true"][data-filled="false"] .slot-caret {
      opacity: 1;
      animation: caret-blink 1.05s steps(1, end) infinite;
    }

    /* ---------- Compact Status Line ---------- */
    .status-line {
      height: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 550;
      color: var(--muted);
      transition: color 200ms ease;
    }

    .status-line[data-phase="success"] {
      color: var(--emerald);
    }

    .status-line[data-phase="error"] {
      color: var(--rose);
    }

    .status-line[data-phase="verifying"] {
      color: var(--amber);
    }

    .status-icon {
      position: relative;
      width: 14px;
      height: 14px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .s-layer {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      opacity: 0;
      transform: scale(0.6);
      transition: opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .status-line[data-phase="typing"] .s-idle,
    .status-line[data-phase="verifying"] .s-verifying,
    .status-line[data-phase="success"] .s-success,
    .status-line[data-phase="error"] .s-error {
      opacity: 1;
      transform: scale(1);
    }

    .s-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
      opacity: 0.85;
    }

    .s-ring {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: conic-gradient(from 0deg, transparent 20deg, var(--amber) 270deg, var(--accent) 340deg, transparent 360deg);
      -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 1.8px), #000 calc(100% - 1.2px));
      mask: radial-gradient(farthest-side, transparent calc(100% - 1.8px), #000 calc(100% - 1.2px));
      animation: spin-cw 0.85s linear infinite;
    }

    /* ---------- Compact Demo Control Bar ---------- */
    .dock {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px;
      border-radius: 11px;
      background: var(--dock-bg);
      border: 1px solid var(--dock-border);
      box-shadow: var(--dock-shadow);
    }

    .dock-btn {
      appearance: none;
      height: 26px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: 11px;
      font-weight: 550;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      white-space: nowrap;
      transition:
        color 150ms ease,
        background 160ms ease,
        border-color 160ms ease,
        box-shadow 160ms ease,
        transform 110ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .dock-btn:hover {
      color: var(--ink);
      background: var(--btn-bg);
      border-color: var(--btn-border);
      box-shadow: var(--btn-shadow);
    }

    .dock-btn:active {
      transform: scale(0.94);
      box-shadow: var(--btn-pressed);
    }

    .dock-btn[data-active="true"] {
      color: var(--ink);
      background: var(--btn-bg);
      border-color: var(--btn-border);
      box-shadow: var(--btn-shadow);
    }

    .dock-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .dot-valid { background: var(--emerald); }
    .dot-wrong { background: var(--rose); }
    .dot-clear { background: var(--muted); opacity: 0.7; }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    /* ---------- Keyframes ---------- */
    @keyframes slot-breathe {
      0%, 100% {
        box-shadow:
          inset 0 1px 0 var(--key-spec),
          inset 0 -1px 2px var(--key-bevel),
          0 0 0 2.5px rgba(255, 107, 74, 0.16),
          var(--key-shadow);
      }
      50% {
        box-shadow:
          inset 0 1px 0 var(--key-spec),
          inset 0 -1px 2px var(--key-bevel),
          0 0 0 4px rgba(255, 107, 74, 0.28),
          var(--key-shadow);
      }
    }

    @keyframes caret-blink {
      0%, 52% { opacity: 1; }
      53%, 100% { opacity: 0; }
    }

    @keyframes key-pop {
      0% { transform: scale(1) translateY(0); }
      42% { transform: scale(1.09) translateY(-2px); }
      74% { transform: scale(0.97) translateY(0.5px); }
      100% { transform: scale(1) translateY(0); }
    }

    @keyframes wave-lift {
      0%, 100% { transform: translateY(0) scale(1); }
      45% { transform: translateY(-3.5px) scale(1.04); }
    }

    @keyframes wave-sheen {
      0% { opacity: 0; transform: translateX(-140%); }
      35% { opacity: 0.9; }
      100% { opacity: 0; transform: translateX(140%); }
    }

    @keyframes otp-shake {
      0%, 100% { transform: translateX(0); }
      14% { transform: translateX(-6px); }
      30% { transform: translateX(5.5px); }
      46% { transform: translateX(-4px); }
      64% { transform: translateX(2.5px); }
      82% { transform: translateX(-1px); }
    }

    @keyframes spin-cw {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      .slot,
      .slot::after,
      .slot-caret,
      .otp-shell,
      .s-ring {
        animation: none !important;
      }
      .slot,
      .slot-glyph,
      .slot-dot,
      .group-sep {
        transition: none !important;
      }
    }
  </style>

  <div class="stage" data-el="stage" data-len="6" data-masked="false" data-separator="true" data-phase="typing">
    <div class="top-meta">
      <label class="field-label" for="pg-otp-native" data-el="label">Verification code</label>
      <span class="digit-counter" data-el="counter">3 / 6</span>
    </div>

    <p class="sr-only" id="pg-otp-hint" data-el="hint">Enter the 6-digit numeric verification code. Paste is supported.</p>

    <div class="otp-shell" data-el="shell" data-shake="false">
      <input
        id="pg-otp-native"
        class="otp-input"
        data-el="input"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        pattern="[0-9]*"
        maxlength="6"
        aria-describedby="pg-otp-hint"
        spellcheck="false"
        autocorrect="off"
        autocapitalize="off"
      >
      <div class="slot-rail" data-el="rail" aria-hidden="true"></div>
    </div>

    <div class="status-line" data-el="status" data-phase="typing" role="status" aria-live="polite">
      <span class="status-icon" aria-hidden="true">
        <span class="s-layer s-idle"><span class="s-dot"></span></span>
        <span class="s-layer s-verifying"><span class="s-ring"></span></span>
        <span class="s-layer s-success">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="8" cy="8" r="6.5" fill="var(--emerald-bg)" stroke="var(--emerald)" stroke-width="1.3"/>
            <path d="M5 8.2L7.1 10.3L11.2 6"/>
          </svg>
        </span>
        <span class="s-layer s-error">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="8" cy="8" r="6.5" fill="var(--rose-bg)" stroke="var(--rose)" stroke-width="1.3"/>
            <line x1="8" y1="4.8" x2="8" y2="8.6"/>
            <circle cx="8" cy="11" r="0.7" fill="currentColor" stroke="none"/>
          </svg>
        </span>
      </span>
      <span data-el="status-text">Type digits or paste code</span>
    </div>

    <div class="dock" role="group" aria-label="OTP demo controls">
      <button type="button" class="dock-btn" data-el="btn-valid">
        <span class="dock-dot dot-valid" aria-hidden="true"></span>
        <span>Auto-fill Valid</span>
      </button>
      <button type="button" class="dock-btn" data-el="btn-wrong">
        <span class="dock-dot dot-wrong" aria-hidden="true"></span>
        <span>Wrong code</span>
      </button>
      <button type="button" class="dock-btn" data-el="btn-clear">
        <span class="dock-dot dot-clear" aria-hidden="true"></span>
        <span>Clear</span>
      </button>
    </div>
  </div>
`;

export class PgTactileOtpInput extends HTMLElement {
  static observedAttributes = ['length', 'masked', 'separator', 'preset'];

  #els = {};
  #bound = false;
  #length = 6;
  #masked = false;
  #separator = true;
  #code = PREVIEW_PARTIAL[6];
  #phase = 'typing';
  #focused = false;
  #activeSlot = 3;
  #timers = [];
  #lastPreset = 'Typing';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this.#els = {
        stage: q('[data-el="stage"]'),
        counter: q('[data-el="counter"]'),
        hint: q('[data-el="hint"]'),
        shell: q('[data-el="shell"]'),
        input: q('[data-el="input"]'),
        rail: q('[data-el="rail"]'),
        status: q('[data-el="status"]'),
        statusText: q('[data-el="status-text"]'),
        btnValid: q('[data-el="btn-valid"]'),
        btnWrong: q('[data-el="btn-wrong"]'),
        btnClear: q('[data-el="btn-clear"]'),
        slots: []
      };

      this.#wireEvents();
      this.#bound = true;
    }

    this.#syncFromAttributes(true);
  }

  disconnectedCallback() {
    this.#clearTimers();
  }

  attributeChangedCallback(name) {
    if (this.#bound) {
      this.#syncFromAttributes(name === 'preset' || name === 'length');
    }
  }

  reset() {
    this.#clearTimers();
    this.#lastPreset = 'Typing';
    this.#syncFromAttributes(true);
  }

  autoFillValid() {
    this.#runAutoSequence(VALID_CODES[this.#length], { holdError: false });
  }

  triggerWrongCode(options = {}) {
    this.#runAutoSequence(ERROR_CODES[this.#length], { holdError: Boolean(options.hold) });
  }

  clear(focusInput = false) {
    this.#clearTimers();
    this.#code = '';
    this.#phase = 'typing';
    this.#activeSlot = 0;
    this.#els.input.value = '';
    this.#els.shell.dataset.shake = 'false';
    this.#render('Enter digits or paste code');
    if (focusInput) {
      this.#els.input.focus({ preventScroll: true });
      this.#els.input.setSelectionRange(0, 0);
    }
    this.dispatchEvent(new CustomEvent('pg-otp-change', {
      detail: { code: '', length: this.#length },
      bubbles: true,
      composed: true
    }));
  }

  #wireEvents() {
    const input = this.#els.input;

    input.addEventListener('focus', () => {
      this.#focused = true;
      const pos = Math.min(this.#code.length, this.#length - 1);
      this.#activeSlot = pos;
      requestAnimationFrame(() => {
        try {
          input.setSelectionRange(this.#code.length, this.#code.length);
        } catch {
          // Ignore selection errors on unsupported inputs
        }
      });
      this.#render();
    });

    input.addEventListener('blur', () => {
      this.#focused = false;
      this.#render();
    });

    input.addEventListener('input', () => {
      this.#clearTimers();
      const prevLen = this.#code.length;
      const cleaned = input.value.replace(/\D/g, '').slice(0, this.#length);
      input.value = cleaned;

      const addedIndices = [];
      for (let i = 0; i < cleaned.length; i += 1) {
        if (i >= prevLen || cleaned[i] !== this.#code[i]) {
          addedIndices.push(i);
        }
      }

      this.#code = cleaned;
      this.#activeSlot = Math.min(cleaned.length, this.#length - 1);

      if (this.#phase !== 'typing') {
        this.#phase = 'typing';
        this.#els.shell.dataset.shake = 'false';
      }

      this.#render(cleaned.length === 0 ? 'Enter digits or paste code' : 'Type digits or paste code');
      addedIndices.forEach((idx, order) => {
        this.#schedule(() => this.#popSlot(idx), order * 35);
      });

      this.dispatchEvent(new CustomEvent('pg-otp-change', {
        detail: { code: this.#code, length: this.#length },
        bubbles: true,
        composed: true
      }));

      if (cleaned.length === this.#length) {
        this.#verifyCurrentCode({ holdError: false, refocusOnClear: true });
      }
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && this.#phase === 'success') {
        this.#phase = 'typing';
      }
    });

    input.addEventListener('paste', (event) => {
      const text = event.clipboardData?.getData('text') || '';
      const digits = text.replace(/\D/g, '').slice(0, this.#length);
      if (!digits) return;
      event.preventDefault();
      this.#clearTimers();
      this.#code = digits;
      input.value = digits;
      this.#phase = 'typing';
      this.#activeSlot = Math.min(digits.length, this.#length - 1);
      this.#render();
      for (let i = 0; i < digits.length; i += 1) {
        this.#schedule(() => this.#popSlot(i), i * 40);
      }
      if (digits.length === this.#length) {
        this.#schedule(() => this.#verifyCurrentCode({ holdError: false, refocusOnClear: true }), digits.length * 40 + 80);
      }
    });

    this.#els.btnValid.addEventListener('click', () => this.autoFillValid());
    this.#els.btnWrong.addEventListener('click', () => this.triggerWrongCode({ hold: false }));
    this.#els.btnClear.addEventListener('click', () => this.clear(true));
  }

  #buildSlots() {
    this.#els.rail.innerHTML = '';
    this.#els.slots = [];
    const splitAt = this.#length === 4 ? 2 : 3;

    for (let i = 0; i < this.#length; i += 1) {
      if (i === splitAt) {
        const sep = document.createElement('span');
        sep.className = 'group-sep';
        sep.setAttribute('aria-hidden', 'true');
        this.#els.rail.append(sep);
      }

      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.style.setProperty('--i', String(i));
      slot.dataset.filled = 'false';
      slot.dataset.active = 'false';
      slot.dataset.pop = 'false';
      slot.innerHTML = `
        <span class="slot-glyph"></span>
        <span class="slot-dot"></span>
        <span class="slot-caret"></span>
      `;
      this.#els.rail.append(slot);
      this.#els.slots.push(slot);
    }

    this.#els.input.maxLength = this.#length;
    this.#els.stage.dataset.len = String(this.#length);
    this.#els.hint.textContent = `Enter the ${this.#length}-digit numeric verification code. Paste is supported.`;
  }

  #popSlot(index) {
    const slot = this.#els.slots[index];
    if (!slot) return;
    slot.dataset.pop = 'false';
    void slot.offsetWidth;
    slot.dataset.pop = 'true';
    this.#schedule(() => {
      if (slot) slot.dataset.pop = 'false';
    }, 260);
  }

  #runAutoSequence(targetCode, { holdError = false } = {}) {
    this.#clearTimers();
    this.#code = '';
    this.#phase = 'typing';
    this.#activeSlot = 0;
    this.#els.input.value = '';
    this.#els.shell.dataset.shake = 'false';
    this.#render('Entering code...');

    const chars = targetCode.split('');
    chars.forEach((ch, idx) => {
      this.#schedule(() => {
        this.#code += ch;
        this.#els.input.value = this.#code;
        this.#activeSlot = Math.min(this.#code.length, this.#length - 1);
        this.#render('Entering code...');
        this.#popSlot(idx);

        if (idx === chars.length - 1) {
          this.#schedule(() => {
            this.#verifyCurrentCode({ holdError, refocusOnClear: !holdError });
          }, 140);
        }
      }, 60 + idx * 72);
    });
  }

  #verifyCurrentCode({ holdError = false, refocusOnClear = false } = {}) {
    const submitted = this.#code;
    const isError = submitted === ERROR_CODES[this.#length];

    this.#phase = 'verifying';
    this.#render('Verifying code...');

    const waveDuration = this.#length * 65 + 420;
    this.#schedule(() => {
      if (isError) {
        this.#enterErrorState({ hold: holdError, refocusOnClear });
      } else {
        this.#phase = 'success';
        this.#render('Code verified');
        this.dispatchEvent(new CustomEvent('pg-otp-complete', {
          detail: { code: submitted, valid: true },
          bubbles: true,
          composed: true
        }));
      }
    }, isError ? 260 : waveDuration);
  }

  #enterErrorState({ hold = false, refocusOnClear = false } = {}) {
    const submitted = this.#code;
    this.#phase = 'error';
    this.#render('Invalid code');

    this.#els.shell.dataset.shake = 'false';
    void this.#els.shell.offsetWidth;
    this.#els.shell.dataset.shake = 'true';

    this.dispatchEvent(new CustomEvent('pg-otp-complete', {
      detail: { code: submitted, valid: false },
      bubbles: true,
      composed: true
    }));

    this.#schedule(() => {
      if (this.#els.shell) this.#els.shell.dataset.shake = 'false';
    }, 420);

    if (!hold) {
      this.#schedule(() => {
        if (this.#phase !== 'error') return;
        this.#code = '';
        this.#els.input.value = '';
        this.#phase = 'typing';
        this.#activeSlot = 0;
        this.#render('Try again — enter code');
        if (refocusOnClear) {
          this.#els.input.focus({ preventScroll: true });
          try {
            this.#els.input.setSelectionRange(0, 0);
          } catch {
            // Ignore selection errors
          }
        }
      }, 1250);
    }
  }

  #syncFromAttributes(applyPresetState = false) {
    const nextLen = this.getAttribute('length') === '4' ? 4 : 6;
    const lengthChanged = nextLen !== this.#length || this.#els.slots.length !== nextLen;
    this.#length = nextLen;
    if (lengthChanged) {
      this.#buildSlots();
    }

    this.#masked = this.getAttribute('masked') === 'true';
    this.#separator = this.getAttribute('separator') !== 'false';
    this.#els.stage.dataset.masked = String(this.#masked);
    this.#els.stage.dataset.separator = String(this.#separator);

    const preset = this.getAttribute('preset') || 'Typing';
    const presetChanged = preset !== this.#lastPreset;
    this.#lastPreset = preset;

    if (applyPresetState || lengthChanged || presetChanged) {
      this.#clearTimers();
      this.#els.shell.dataset.shake = 'false';

      if (preset === 'Success') {
        this.#code = VALID_CODES[this.#length];
        this.#els.input.value = this.#code;
        this.#activeSlot = this.#length - 1;
        this.#verifyCurrentCode({ holdError: false, refocusOnClear: false });
        return;
      }

      if (preset === 'Error') {
        this.#code = ERROR_CODES[this.#length];
        this.#els.input.value = this.#code;
        this.#activeSlot = this.#length - 1;
        this.#enterErrorState({ hold: true, refocusOnClear: false });
        return;
      }

      this.#code = PREVIEW_PARTIAL[this.#length];
      this.#els.input.value = this.#code;
      this.#phase = 'typing';
      this.#activeSlot = this.#code.length;
      this.#render('Type digits or paste code');
      return;
    }

    this.#render();
  }

  #render(statusMessage) {
    this.#els.stage.dataset.phase = this.#phase;
    this.#els.status.dataset.phase = this.#phase;
    this.#els.counter.textContent = `${this.#code.length} / ${this.#length}`;

    if (typeof statusMessage === 'string') {
      this.#els.statusText.textContent = statusMessage;
    }

    const showActiveSlot = this.#phase === 'typing' && (this.#focused || this.#code.length < this.#length);
    const activeIndex = Math.min(this.#code.length, this.#length - 1);

    this.#els.slots.forEach((slot, idx) => {
      const ch = this.#code[idx] || '';
      const glyph = slot.querySelector('.slot-glyph');
      if (glyph) glyph.textContent = ch;
      slot.dataset.filled = String(Boolean(ch));
      slot.dataset.active = String(showActiveSlot && idx === activeIndex);
    });

    this.#els.btnValid.dataset.active = String(this.#phase === 'success');
    this.#els.btnWrong.dataset.active = String(this.#phase === 'error');
  }

  #schedule(fn, ms) {
    const id = setTimeout(() => {
      this.#timers = this.#timers.filter((item) => item !== id);
      fn();
    }, ms);
    this.#timers.push(id);
    return id;
  }

  #clearTimers() {
    for (const id of this.#timers) clearTimeout(id);
    this.#timers = [];
  }
}

if (!customElements.get('pg-tactile-otp-input')) {
  customElements.define('pg-tactile-otp-input', PgTactileOtpInput);
}
