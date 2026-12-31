const HUES = {
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: '6, 182, 212',
    brightRgb: '34, 211, 238'
  },
  cobalt: {
    id: 'cobalt',
    primary: '#2563EB',
    bright: '#3B82F6',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246'
  },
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
  }
};

const STATE_OVERRIDES = {
  verified: {
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  error: {
    primary: '#EF4444',
    bright: '#FF2E2E',
    rgb: '239, 68, 68',
    brightRgb: '255, 46, 46'
  }
};

const DEFAULT_DIGITS = ['4', '8', '2', '', '', ''];
const AUTO_FILL_TAIL = ['9', '1', '6'];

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
      height: 206px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-wrap {
      position: relative;
      width: 296px;
      height: 180px;
    }

    /* Pure monochrome ambient glow directly beneath obsidian chassis */
    .card-aura {
      position: absolute;
      left: 22px;
      right: 22px;
      bottom: -13px;
      height: 34px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--active-bright, 34, 211, 238), 0.50) 0%,
        rgba(var(--active-rgb, 6, 182, 212), 0.20) 56%,
        transparent 78%
      );
      filter: blur(16px);
      pointer-events: none;
      transition: background 260ms ease;
    }

    /* 296x180px Matte Neutral Obsidian Verification Card (r=24px) */
    .card {
      position: relative;
      width: 296px;
      height: 180px;
      padding: 15px 15px 14px;
      border-radius: 24px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.007) 0px,
          rgba(255, 255, 255, 0.007) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(162deg, #18181C 0%, #0E0E11 54%, #08080A 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.21),
        inset 0 -1px 0 rgba(var(--active-bright, 34, 211, 238), 0.34),
        0 20px 36px -16px rgba(0, 0, 0, 0.80),
        0 8px 26px -10px rgba(var(--active-rgb, 6, 182, 212), 0.34);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F4F4F5;
      transition: box-shadow 260ms ease, border-color 240ms ease;
    }

    .stage[data-state="verified"] .card {
      border-color: rgba(52, 211, 153, 0.44);
    }

    .stage[data-state="error"] .card {
      border-color: rgba(255, 46, 46, 0.56);
    }

    /* Restrained pure monochrome bottom subsurface bleed */
    .subsurface {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        86% 68% at 50% 105%,
        rgba(var(--active-bright, 34, 211, 238), 0.34) 0%,
        rgba(var(--active-rgb, 6, 182, 212), 0.12) 44%,
        transparent 76%
      );
      transition: background 260ms ease;
    }

    /* Visually hidden real numeric input for native keyboard & paste */
    .hidden-input {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
      border: 0;
      padding: 0;
    }

    /* Top Header */
    .header {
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
    }

    .shield-icon {
      width: 18px;
      height: 18px;
      border-radius: 6px;
      background: rgba(var(--active-rgb, 6, 182, 212), 0.16);
      border: 1px solid rgba(var(--active-bright, 34, 211, 238), 0.38);
      color: var(--active-bright-hex, #22D3EE);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 10px -2px rgba(var(--active-bright, 34, 211, 238), 0.55);
      transition: background-color 220ms ease, border-color 220ms ease, color 220ms ease;
    }

    .title {
      font-size: 12px;
      font-weight: 640;
      letter-spacing: -0.01em;
      color: #F4F4F5;
    }

    .status-pill {
      height: 20px;
      padding: 0 8px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.03em;
      background: rgba(var(--active-rgb, 6, 182, 212), 0.16);
      border: 1px solid rgba(var(--active-bright, 34, 211, 238), 0.42);
      color: #FFFFFF;
      box-shadow: 0 0 12px -4px rgba(var(--active-bright, 34, 211, 238), 0.65);
      transition: background-color 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
    }

    .status-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--active-bright-hex, #22D3EE);
      box-shadow: 0 0 6px var(--active-bright-hex, #22D3EE);
    }

    /* Core 3 + 3 Optical Glass Digit Cells */
    .otp-row {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .otp-row.is-shaking {
      animation: otp-shake 360ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }

    @keyframes otp-shake {
      0%, 100% { transform: translateX(0); }
      18% { transform: translateX(-7px); }
      38% { transform: translateX(6px); }
      58% { transform: translateX(-4px); }
      78% { transform: translateX(3px); }
    }

    .otp-dash {
      width: 8px;
      height: 1.5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.22);
      flex-shrink: 0;
      margin: 0 1px;
    }

    .cell {
      position: relative;
      appearance: none;
      width: 37px;
      height: 46px;
      padding: 0;
      border-radius: 11px;
      background: linear-gradient(180deg, #0A0A0D 0%, #121216 100%);
      border: 1px solid rgba(255, 255, 255, 0.10);
      box-shadow:
        inset 0 2px 6px rgba(0, 0, 0, 0.85),
        inset 0 1px 0 rgba(255, 255, 255, 0.06);
      color: #FFFFFF;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 19px;
      font-weight: 720;
      font-variant-numeric: tabular-nums;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: text;
      outline: none;
      transition:
        border-color 180ms ease,
        box-shadow 200ms ease,
        background-color 200ms ease,
        transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .cell.is-filled {
      border-color: rgba(255, 255, 255, 0.20);
      background: linear-gradient(180deg, #16161B 0%, #0E0E12 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 4px 10px -4px rgba(0, 0, 0, 0.72);
    }

    .cell.is-focused {
      border-color: var(--active-bright-hex, #22D3EE);
      background: linear-gradient(180deg, rgba(var(--active-rgb, 6, 182, 212), 0.16) 0%, #0E0E12 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 0 0 1px rgba(var(--active-bright, 34, 211, 238), 0.45),
        0 0 16px -2px rgba(var(--active-bright, 34, 211, 238), 0.72);
    }

    .cell.is-pop {
      animation: digit-pop 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes digit-pop {
      0% { transform: scale(0.86); }
      60% { transform: scale(1.08); }
      100% { transform: scale(1); }
    }

    .cell.is-wave {
      border-color: #34D399;
      background: linear-gradient(180deg, rgba(16, 185, 129, 0.28) 0%, rgba(16, 185, 129, 0.08) 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        0 0 18px -2px rgba(52, 211, 153, 0.82);
      transform: translateY(-2px);
    }

    .stage[data-state="verified"] .cell {
      border-color: rgba(52, 211, 153, 0.52);
      color: #ECFDF5;
      text-shadow: 0 0 10px rgba(52, 211, 153, 0.65);
    }

    .stage[data-state="error"] .cell {
      border-color: rgba(255, 46, 46, 0.76);
      background: linear-gradient(180deg, rgba(239, 68, 68, 0.20) 0%, #100B0C 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.14),
        0 0 14px -3px rgba(255, 46, 46, 0.72);
      color: #FEE2E2;
    }

    .caret {
      position: absolute;
      width: 2px;
      height: 20px;
      border-radius: 999px;
      background: var(--active-bright-hex, #22D3EE);
      box-shadow:
        0 0 6px #FFFFFF,
        0 0 12px var(--active-bright-hex, #22D3EE);
      opacity: 0;
      pointer-events: none;
    }

    .cell.is-focused:not(.is-filled) .caret {
      opacity: 1;
      animation: caret-blink 1.05s ease-in-out infinite;
    }

    @keyframes caret-blink {
      0%, 100% { opacity: 0.22; transform: scaleY(0.86); }
      50% { opacity: 1; transform: scaleY(1); }
    }

    /* Bottom Minimal Dark-Glass Action Bar */
    .actions {
      position: relative;
      z-index: 3;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .demo-btn {
      appearance: none;
      height: 30px;
      padding: 0 10px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.11);
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
      color: rgba(244, 244, 245, 0.88);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 650;
      letter-spacing: 0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      cursor: pointer;
      outline: none;
      transition: background-color 180ms ease, border-color 180ms ease, transform 140ms ease, color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .demo-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.22);
      color: #FFFFFF;
    }

    .demo-btn:active {
      transform: scale(0.95);
    }

    .demo-btn:focus-visible {
      border-color: var(--active-bright-hex, #22D3EE);
    }

    .demo-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .cell.is-focused:not(.is-filled) .caret,
      .otp-row.is-shaking,
      .cell.is-pop {
        animation: none !important;
      }
      .cell,
      .card,
      .demo-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-state="typing">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="subsurface" aria-hidden="true"></div>
        <input type="text" class="hidden-input" id="hidden-input" inputmode="numeric" autocomplete="one-time-code" aria-label="6-digit verification code" maxlength="6">

        <div class="header">
          <div class="title-group">
            <span class="shield-icon" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5L13.2 3.6V7.8C13.2 11.1 10.9 13.7 8 14.7C5.1 13.7 2.8 11.1 2.8 7.8V3.6L8 1.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M6.2 8.1L7.5 9.4L10 6.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="title">Verification Code</span>
          </div>
          <span class="status-pill" id="status-pill" aria-live="polite">
            <span class="status-dot" aria-hidden="true"></span>
            <span id="status-text">Awaiting</span>
          </span>
        </div>

        <div class="otp-row" id="otp-row" role="group" aria-label="Verification code digits">
          <button type="button" class="cell" data-idx="0"><span class="digit">4</span><span class="caret" aria-hidden="true"></span></button>
          <button type="button" class="cell" data-idx="1"><span class="digit">8</span><span class="caret" aria-hidden="true"></span></button>
          <button type="button" class="cell" data-idx="2"><span class="digit">2</span><span class="caret" aria-hidden="true"></span></button>
          <span class="otp-dash" aria-hidden="true"></span>
          <button type="button" class="cell" data-idx="3"><span class="digit"></span><span class="caret" aria-hidden="true"></span></button>
          <button type="button" class="cell" data-idx="4"><span class="digit"></span><span class="caret" aria-hidden="true"></span></button>
          <button type="button" class="cell" data-idx="5"><span class="digit"></span><span class="caret" aria-hidden="true"></span></button>
        </div>

        <div class="actions">
          <button type="button" class="demo-btn" id="btn-autofill">
            <span class="demo-dot" style="background:#10B981;box-shadow:0 0 7px #10B981" aria-hidden="true"></span>
            <span>Auto-Fill</span>
          </button>
          <button type="button" class="demo-btn" id="btn-wrong">
            <span class="demo-dot" style="background:#EF4444;box-shadow:0 0 7px #EF4444" aria-hidden="true"></span>
            <span>Wrong Code</span>
          </button>
        </div>
      </div>
    </div>
  </div>
`;

export class PgOpticalSixDigitOtp extends HTMLElement {
  static get observedAttributes() {
    return ['hue', 'state'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._otpRow = this.shadowRoot.getElementById('otp-row');
    this._statusText = this.shadowRoot.getElementById('status-text');
    this._hiddenInput = this.shadowRoot.getElementById('hidden-input');
    this._cells = [...this.shadowRoot.querySelectorAll('.cell')];
    this._btnAuto = this.shadowRoot.getElementById('btn-autofill');
    this._btnWrong = this.shadowRoot.getElementById('btn-wrong');

    this._hue = 'cyan';
    this._state = 'typing';
    this._digits = [...DEFAULT_DIGITS];
    this._focusIdx = 3;
    this._timers = [];

    this._onHiddenKeyDown = this._onHiddenKeyDown.bind(this);
    this._onHiddenInput = this._onHiddenInput.bind(this);
    this._onHiddenPaste = this._onHiddenPaste.bind(this);
    this._onAutoFill = this._onAutoFill.bind(this);
    this._onWrongCode = this._onWrongCode.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyVisuals();

    this._cells.forEach((cell, idx) => {
      cell.addEventListener('click', () => {
        this._clearTimers();
        if (this._state !== 'typing') {
          this._state = 'typing';
          this._digits = [...DEFAULT_DIGITS];
          this._emitParam('state', 'typing');
        }
        this._focusIdx = idx;
        this._applyVisuals();
        this._hiddenInput.value = '';
        this._hiddenInput.focus({ preventScroll: true });
      });
    });

    this._hiddenInput.addEventListener('keydown', this._onHiddenKeyDown);
    this._hiddenInput.addEventListener('input', this._onHiddenInput);
    this._hiddenInput.addEventListener('paste', this._onHiddenPaste);
    this._btnAuto.addEventListener('click', this._onAutoFill);
    this._btnWrong.addEventListener('click', this._onWrongCode);
  }

  disconnectedCallback() {
    this._clearTimers();
    this._hiddenInput.removeEventListener('keydown', this._onHiddenKeyDown);
    this._hiddenInput.removeEventListener('input', this._onHiddenInput);
    this._hiddenInput.removeEventListener('paste', this._onHiddenPaste);
    this._btnAuto.removeEventListener('click', this._onAutoFill);
    this._btnWrong.removeEventListener('click', this._onWrongCode);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
    this._cells.forEach((c) => c.classList.remove('is-wave', 'is-pop'));
    this._otpRow.classList.remove('is-shaking');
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

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawState = String(this.getAttribute('state') || '').trim().toLowerCase();
    if (rawState === 'typing' || rawState === 'verified' || rawState === 'error') {
      if (rawState !== this._state) {
        this._clearTimers();
        if (rawState === 'typing') {
          this._state = 'typing';
          this._digits = [...DEFAULT_DIGITS];
          this._focusIdx = 3;
        } else if (rawState === 'verified') {
          this._digits = ['4', '8', '2', '9', '1', '6'];
          this._focusIdx = -1;
          this._triggerVerified(false);
          return;
        } else if (rawState === 'error') {
          this._digits = ['4', '8', '2', '0', '0', '7'];
          this._focusIdx = -1;
          this._triggerError(false);
          return;
        }
      }
    }

    this._applyVisuals();
  }

  reset() {
    this._clearTimers();
    this._hue = 'cyan';
    this._state = 'typing';
    this._digits = [...DEFAULT_DIGITS];
    this._focusIdx = 3;
    this._applyVisuals();
  }

  _enterDigit(d) {
    if (this._state !== 'typing') {
      this._state = 'typing';
      this._digits = ['', '', '', '', '', ''];
      this._focusIdx = 0;
    }
    const idx = Math.max(0, Math.min(5, this._focusIdx));
    this._digits[idx] = d;
    this._pulseCell(idx);

    const nextEmpty = this._digits.indexOf('');
    if (nextEmpty === -1) {
      this._focusIdx = -1;
      this._triggerVerified(true);
    } else {
      this._focusIdx = Math.min(5, idx + 1);
      if (this._digits[this._focusIdx] !== '') {
        this._focusIdx = nextEmpty;
      }
      this._applyVisuals();
    }
  }

  _onHiddenKeyDown(e) {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (this._state !== 'typing') {
        this._state = 'typing';
        this._emitParam('state', 'typing');
      }
      if (this._focusIdx >= 0 && this._digits[this._focusIdx]) {
        this._digits[this._focusIdx] = '';
      } else if (this._focusIdx > 0) {
        this._focusIdx -= 1;
        this._digits[this._focusIdx] = '';
      }
      this._applyVisuals();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this._focusIdx = Math.max(0, this._focusIdx - 1);
      this._applyVisuals();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this._focusIdx = Math.min(5, this._focusIdx + 1);
      this._applyVisuals();
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      this._enterDigit(e.key);
    }
  }

  _onHiddenInput() {
    const cleaned = this._hiddenInput.value.replace(/\D/g, '');
    this._hiddenInput.value = '';
    if (!cleaned) return;
    if (cleaned.length >= 6) {
      this._pasteDigits(cleaned.slice(0, 6));
    } else {
      for (const ch of cleaned) {
        this._enterDigit(ch);
      }
    }
  }

  _onHiddenPaste(e) {
    const raw = (e.clipboardData || window.clipboardData)?.getData('text') || '';
    const cleaned = raw.replace(/\D/g, '').slice(0, 6);
    if (!cleaned) return;
    e.preventDefault();
    this._pasteDigits(cleaned);
  }

  _pasteDigits(str) {
    this._clearTimers();
    this._state = 'typing';
    for (let i = 0; i < 6; i++) {
      this._digits[i] = str[i] || '';
      if (str[i]) this._pulseCell(i);
    }
    if (str.length >= 6) {
      this._focusIdx = -1;
      this._triggerVerified(true);
    } else {
      this._focusIdx = str.length;
      this._applyVisuals();
    }
  }

  _pulseCell(idx) {
    const cell = this._cells[idx];
    if (!cell || this._prefersReducedMotion()) return;
    cell.classList.remove('is-pop');
    void cell.offsetWidth;
    cell.classList.add('is-pop');
  }

  _onAutoFill() {
    this._clearTimers();
    this._state = 'typing';
    this._digits = [...DEFAULT_DIGITS];
    this._focusIdx = 3;
    this._applyVisuals();

    if (this._prefersReducedMotion()) {
      this._digits = ['4', '8', '2', ...AUTO_FILL_TAIL];
      this._focusIdx = -1;
      this._triggerVerified(true);
      return;
    }

    AUTO_FILL_TAIL.forEach((digit, i) => {
      const tid = setTimeout(() => {
        const slot = 3 + i;
        this._digits[slot] = digit;
        this._focusIdx = slot < 5 ? slot + 1 : -1;
        this._applyVisuals();
        this._pulseCell(slot);
        if (slot === 5) {
          const vTid = setTimeout(() => this._triggerVerified(true), 140);
          this._timers.push(vTid);
        }
      }, 110 * (i + 1));
      this._timers.push(tid);
    });
  }

  _triggerVerified(emit = true) {
    this._state = 'verified';
    this._focusIdx = -1;
    this._applyVisuals();

    if (!this._prefersReducedMotion()) {
      this._cells.forEach((cell, idx) => {
        const t1 = setTimeout(() => {
          cell.classList.add('is-wave');
          const t2 = setTimeout(() => cell.classList.remove('is-wave'), 300);
          this._timers.push(t2);
        }, idx * 55);
        this._timers.push(t1);
      });
    }

    if (emit) {
      this._emitParam('state', 'verified');
      this.dispatchEvent(new CustomEvent('pg-otp-complete', {
        bubbles: true,
        composed: true,
        detail: { code: this._digits.join(''), verified: true }
      }));
    }
  }

  _onWrongCode() {
    this._clearTimers();
    this._digits = ['4', '8', '2', '0', '0', '7'];
    this._triggerError(true);
  }

  _triggerError(emit = true) {
    this._state = 'error';
    this._focusIdx = -1;
    this._applyVisuals();

    if (!this._prefersReducedMotion()) {
      this._otpRow.classList.remove('is-shaking');
      void this._otpRow.offsetWidth;
      this._otpRow.classList.add('is-shaking');
    }

    if (emit) {
      this._emitParam('state', 'error');
      this.dispatchEvent(new CustomEvent('pg-otp-error', {
        bubbles: true,
        composed: true,
        detail: { code: this._digits.join('') }
      }));
    }

    const recoverTid = setTimeout(() => {
      this._otpRow.classList.remove('is-shaking');
      this._state = 'typing';
      this._digits = [...DEFAULT_DIGITS];
      this._focusIdx = 3;
      this._applyVisuals();
      this._emitParam('state', 'typing');
    }, 1200);
    this._timers.push(recoverTid);
  }

  _applyVisuals() {
    const baseHue = HUES[this._hue] || HUES.cyan;
    const active = STATE_OVERRIDES[this._state] || baseHue;

    this._stage.dataset.state = this._state;
    this._stage.style.setProperty('--active-rgb', active.rgb);
    this._stage.style.setProperty('--active-bright', active.brightRgb);
    this._stage.style.setProperty('--active-bright-hex', active.bright);

    if (this._state === 'verified') {
      this._statusText.textContent = '✓ Verified';
    } else if (this._state === 'error') {
      this._statusText.textContent = 'Invalid';
    } else {
      this._statusText.textContent = 'Awaiting';
    }

    this._cells.forEach((cell, idx) => {
      const digit = this._digits[idx] || '';
      const span = cell.querySelector('.digit');
      if (span) span.textContent = digit;
      cell.classList.toggle('is-filled', Boolean(digit));
      cell.classList.toggle('is-focused', this._state === 'typing' && idx === this._focusIdx);
    });
  }
}

if (!customElements.get('pg-optical-six-digit-otp')) {
  customElements.define('pg-optical-six-digit-otp', PgOpticalSixDigitOtp);
}
