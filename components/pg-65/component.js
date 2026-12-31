const PRESETS = {
  weak: 'atelier',
  medium: 'Atelier26',
  strong: 'Kanso#26!9a'
};

const GENERATED_POOL = [
  'Ceramic#84!k',
  'Linear@29$mV',
  'Studio!73#qP',
  'Tactile%48&x'
];

const LEVEL_LABELS = ['Weak', 'Weak', 'Fair', 'Good', 'Strong'];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 304px;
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
      padding: 8px 0;
      background: transparent;
    }

    /* Minimal Apple / Linear Ceramic Password Card (280px) */
    .card {
      width: 280px;
      padding: 13px;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: var(--pg-psi-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-psi-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-psi-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-psi-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-psi-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 32px -12px rgba(23, 23, 23, 0.14));
      transition: background 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
    }

    /* Recessed Input Well */
    .input-row {
      display: flex;
      align-items: center;
      gap: 7px;
      height: 40px;
      padding: 0 7px 0 10px;
      border-radius: 12px;
      background: var(--pg-psi-well, #F4F2ED);
      border: 1px solid var(--pg-psi-well-border, rgba(23, 23, 23, 0.08));
      box-shadow: inset 0 1px 2px var(--pg-psi-well-in, rgba(23, 23, 23, 0.045));
      transition:
        border-color 180ms ease,
        background 180ms ease,
        box-shadow 200ms ease;
    }

    .input-row:focus-within {
      background: var(--pg-psi-well-focus, #FFFFFF);
      border-color: rgba(253, 109, 32, 0.56);
      box-shadow:
        0 0 0 3px var(--pg-psi-focus-ring, rgba(253, 109, 32, 0.14)),
        inset 0 1px 1px rgba(23, 23, 23, 0.02);
    }

    .lock-icon {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      color: var(--pg-psi-muted, #84817A);
      transition: color 200ms ease;
    }

    .card[data-score='4'] .lock-icon {
      color: #16A34A;
    }

    .input-row:focus-within .lock-icon {
      color: #FD6D20;
    }

    .card[data-score='4'] .input-row:focus-within .lock-icon {
      color: #16A34A;
    }

    .pw-input {
      appearance: none;
      flex: 1 1 auto;
      min-width: 0;
      height: 100%;
      padding: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      caret-color: #FD6D20;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 560;
      letter-spacing: 0.02em;
    }

    .pw-input::placeholder {
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: var(--pg-psi-placeholder, #9B978F);
      letter-spacing: 0;
      font-weight: 450;
    }

    .actions {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .auto-btn {
      appearance: none;
      height: 24px;
      padding: 0 8px;
      border-radius: 7px;
      border: 1px solid var(--pg-psi-btn-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-psi-btn-bg, #FFFFFF);
      color: var(--pg-c-ink, #171717);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.05);
      transition:
        background 150ms ease,
        border-color 150ms ease,
        color 150ms ease,
        transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .auto-btn:hover {
      border-color: rgba(253, 109, 32, 0.48);
      color: #FD6D20;
    }

    .auto-btn:active {
      transform: scale(0.9);
    }

    .card[data-show-generator='false'] .auto-btn {
      display: none;
    }

    .eye-btn {
      appearance: none;
      position: relative;
      width: 26px;
      height: 26px;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--pg-psi-muted, #7C7972);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        background 150ms ease,
        color 150ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .eye-btn:hover {
      background: var(--pg-psi-eye-hover, rgba(23, 23, 23, 0.06));
      color: var(--pg-c-ink, #171717);
    }

    .eye-btn:active {
      transform: scale(0.88);
    }

    .auto-btn:focus-visible,
    .eye-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .eye-glyph {
      position: absolute;
      width: 15px;
      height: 15px;
      display: block;
      transition: opacity 160ms ease, transform 200ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .eye-open {
      opacity: 1;
      transform: scale(1);
    }

    .eye-closed {
      opacity: 0;
      transform: scale(0.7);
    }

    .card[data-reveal='true'] .eye-open {
      opacity: 0;
      transform: scale(0.7);
    }

    .card[data-reveal='true'] .eye-closed {
      opacity: 1;
      transform: scale(1);
    }

    /* 4-Segment Strength Bar + Level Word */
    .meter-row {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 0 2px;
    }

    .bars {
      flex: 1 1 auto;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 5px;
    }

    .bar-track {
      height: 4px;
      border-radius: 999px;
      background: var(--pg-psi-track, rgba(23, 23, 23, 0.09));
      overflow: hidden;
    }

    .bar-fill {
      width: 100%;
      height: 100%;
      border-radius: inherit;
      background: #9E9B94;
      transform-origin: left center;
      transform: scaleX(0);
      transition:
        transform 260ms cubic-bezier(0.34, 1.38, 0.64, 1) var(--d, 0ms),
        background 240ms ease;
    }

    .bar-fill[data-lit='true'] {
      transform: scaleX(1);
    }

    .card[data-score='1'] .bar-fill[data-lit='true'] {
      background: #B8A99A;
    }

    .card[data-score='2'] .bar-fill[data-lit='true'],
    .card[data-score='3'] .bar-fill[data-lit='true'] {
      background: #FD6D20;
    }

    .card[data-score='4'] .bar-fill[data-lit='true'] {
      background: #16A34A;
    }

    .level-label {
      flex: 0 0 auto;
      min-width: 40px;
      text-align: right;
      font-size: 0.6875rem;
      font-weight: 650;
      letter-spacing: -0.005em;
      color: var(--pg-psi-muted, #84817A);
      transition: color 220ms ease;
    }

    .card[data-score='2'] .level-label,
    .card[data-score='3'] .level-label {
      color: #FD6D20;
    }

    .card[data-score='4'] .level-label {
      color: var(--pg-psi-emerald, #16A34A);
    }

    /* Bottom 3 Compact Rule Pills */
    .rules-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 5px;
      padding-top: 2px;
    }

    .card[data-show-rules='false'] .rules-row {
      display: none;
    }

    .rule-pill {
      flex: 1 1 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      height: 24px;
      padding: 0 6px;
      border-radius: 999px;
      background: var(--pg-psi-rule-bg, #F4F2ED);
      border: 1px solid var(--pg-psi-rule-border, rgba(23, 23, 23, 0.065));
      color: var(--pg-psi-muted, #84817A);
      font-size: 0.65625rem;
      font-weight: 560;
      white-space: nowrap;
      transition:
        background 200ms ease,
        border-color 200ms ease,
        color 200ms ease;
    }

    .rule-pill[data-met='true'] {
      background: var(--pg-psi-rule-met-bg, rgba(22, 163, 74, 0.1));
      border-color: var(--pg-psi-rule-met-border, rgba(22, 163, 74, 0.24));
      color: var(--pg-psi-rule-met-fg, #15803D);
    }

    .rule-badge {
      position: relative;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      background: var(--pg-psi-dot-idle, rgba(23, 23, 23, 0.12));
      transform: scale(0.75);
      transition:
        background 200ms ease,
        transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .rule-pill[data-met='true'] .rule-badge {
      background: #16A34A;
      transform: scale(1);
    }

    .rule-check {
      width: 8px;
      height: 8px;
      display: block;
      color: #FFFFFF;
      opacity: 0;
      transform: scale(0.45);
      transition:
        opacity 160ms ease,
        transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .rule-pill[data-met='true'] .rule-check {
      opacity: 1;
      transform: scale(1);
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .input-row,
      .lock-icon,
      .auto-btn,
      .eye-btn,
      .eye-glyph,
      .bar-fill,
      .level-label,
      .rule-pill,
      .rule-badge,
      .rule-check {
        transition-duration: 0.01ms !important;
        transition-delay: 0ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='card' data-score='2' data-reveal='false' data-show-rules='true' data-show-generator='true'>
      <div class='input-row trigger'>
        <svg class='lock-icon' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <rect x='3' y='7.2' width='10' height='6.6' rx='2'/>
          <path d='M5.3 7.2V5.3a2.7 2.7 0 0 1 5.4 0v1.9'/>
        </svg>

        <input
          class='pw-input'
          type='password'
          value='Atelier26'
          placeholder='Enter password'
          aria-label='Password'
          autocomplete='new-password'
          spellcheck='false'
        />

        <div class='actions'>
          <button class='auto-btn' type='button' aria-label='Generate strong password'>Auto</button>
          <button class='eye-btn' type='button' aria-label='Show password'>
            <svg class='eye-glyph eye-open' viewBox='0 0 18 18' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M1.8 9s2.7-4.7 7.2-4.7S16.2 9 16.2 9s-2.7 4.7-7.2 4.7S1.8 9 1.8 9Z'/>
              <circle cx='9' cy='9' r='2.1'/>
            </svg>
            <svg class='eye-glyph eye-closed' viewBox='0 0 18 18' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <path d='M2.4 2.4l13.2 13.2'/>
              <path d='M7.4 7.5a2.1 2.1 0 0 0 3.1 3'/>
              <path d='M4.8 5.2C3 6.5 1.8 9 1.8 9s2.7 4.7 7.2 4.7c1.4 0 2.6-.4 3.6-1'/>
              <path d='M8.1 4.4c.3-.1.6-.1.9-.1 4.5 0 7.2 4.7 7.2 4.7s-.8 1.4-2.2 2.6'/>
            </svg>
          </button>
        </div>
      </div>

      <div class='meter-row' aria-live='polite'>
        <div class='bars' aria-hidden='true'>
          <div class='bar-track'><div class='bar-fill' data-seg='0' style='--d: 0ms'></div></div>
          <div class='bar-track'><div class='bar-fill' data-seg='1' style='--d: 35ms'></div></div>
          <div class='bar-track'><div class='bar-fill' data-seg='2' style='--d: 70ms'></div></div>
          <div class='bar-track'><div class='bar-fill' data-seg='3' style='--d: 105ms'></div></div>
        </div>
        <span class='level-label'>Fair</span>
      </div>

      <div class='rules-row' role='list' aria-label='Password requirements'>
        <span class='rule-pill' role='listitem' data-rule='len' data-met='true'>
          <span class='rule-badge' aria-hidden='true'>
            <svg class='rule-check' viewBox='0 0 10 10' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>
              <polyline points='2 5.3 4.2 7.5 8.2 2.8'/>
            </svg>
          </span>
          <span>8+ chars</span>
        </span>
        <span class='rule-pill' role='listitem' data-rule='num' data-met='true'>
          <span class='rule-badge' aria-hidden='true'>
            <svg class='rule-check' viewBox='0 0 10 10' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>
              <polyline points='2 5.3 4.2 7.5 8.2 2.8'/>
            </svg>
          </span>
          <span>Number</span>
        </span>
        <span class='rule-pill' role='listitem' data-rule='sym' data-met='false'>
          <span class='rule-badge' aria-hidden='true'>
            <svg class='rule-check' viewBox='0 0 10 10' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>
              <polyline points='2 5.3 4.2 7.5 8.2 2.8'/>
            </svg>
          </span>
          <span>Symbol</span>
        </span>
      </div>
    </div>
  </div>
`;

class PgPasswordStrengthInput extends HTMLElement {
  static observedAttributes = ['preset', 'reveal', 'show-rules', 'show-generator'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._inputRow = this.shadowRoot.querySelector('.input-row');
    this._input = this.shadowRoot.querySelector('.pw-input');
    this._autoBtn = this.shadowRoot.querySelector('.auto-btn');
    this._eyeBtn = this.shadowRoot.querySelector('.eye-btn');
    this._bars = Array.from(this.shadowRoot.querySelectorAll('.bar-fill'));
    this._levelEl = this.shadowRoot.querySelector('.level-label');
    this._ruleLen = this.shadowRoot.querySelector(".rule-pill[data-rule='len']");
    this._ruleNum = this.shadowRoot.querySelector(".rule-pill[data-rule='num']");
    this._ruleSym = this.shadowRoot.querySelector(".rule-pill[data-rule='sym']");

    this._preset = 'medium';
    this._reveal = false;
    this._showRules = true;
    this._showGenerator = true;
    this._genIdx = 0;

    this._bindEvents();
  }

  _evaluate(val) {
    const str = String(val || '');
    const len = str.length >= 8;
    const num = /\d/.test(str);
    const sym = /[^A-Za-z0-9]/.test(str);
    const mixed = /[A-Z]/.test(str) && /[a-z]/.test(str);

    let score = 0;
    if (str.length > 0) {
      const metCount = Number(len) + Number(num) + Number(sym);
      if (metCount === 0) score = 1;
      else if (metCount === 1) score = len ? 2 : 1;
      else if (metCount === 2) score = 2;
      else score = (str.length >= 10 && mixed) ? 4 : 3;
    }

    return {
      score,
      level: LEVEL_LABELS[score] || 'Weak',
      rules: { len, num, sym }
    };
  }

  _bindEvents() {
    this._inputRow.addEventListener('click', (e) => {
      if (!e.target.closest('button')) {
        this._input.focus({ preventScroll: true });
      }
    });

    this._input.addEventListener('input', () => {
      const evalRes = this._renderEvaluation();
      this.dispatchEvent(new CustomEvent('pg-password-change', {
        bubbles: true,
        composed: true,
        detail: {
          length: this._input.value.length,
          score: evalRes.score,
          level: evalRes.level,
          rules: evalRes.rules
        }
      }));
    });

    this._eyeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._reveal = !this._reveal;
      this._renderReveal();
      this._input.focus({ preventScroll: true });
    });

    this._autoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = GENERATED_POOL[this._genIdx % GENERATED_POOL.length];
      this._genIdx += 1;
      this._input.value = next;
      const evalRes = this._renderEvaluation();
      this.dispatchEvent(new CustomEvent('pg-password-generate', {
        bubbles: true,
        composed: true,
        detail: {
          length: next.length,
          score: evalRes.score,
          level: evalRes.level,
          rules: evalRes.rules
        }
      }));
    });
  }

  _renderReveal() {
    this._card.dataset.reveal = String(this._reveal);
    this._input.type = this._reveal ? 'text' : 'password';
    this._eyeBtn.setAttribute('aria-label', this._reveal ? 'Hide password' : 'Show password');
  }

  _renderEvaluation() {
    const res = this._evaluate(this._input.value);
    this._card.dataset.score = String(res.score);
    this._bars.forEach((bar, i) => {
      bar.dataset.lit = String(i < res.score);
    });
    this._levelEl.textContent = res.score === 0 ? 'Empty' : res.level;
    this._ruleLen.dataset.met = String(res.rules.len);
    this._ruleNum.dataset.met = String(res.rules.num);
    this._ruleSym.dataset.met = String(res.rules.sym);
    return res;
  }

  _syncFromAttrs(applyPresetValue = true) {
    const rawPreset = this.getAttribute('preset');
    if (rawPreset && PRESETS[rawPreset]) {
      const changed = rawPreset !== this._preset;
      this._preset = rawPreset;
      if (applyPresetValue && (changed || this._input.value === '')) {
        this._input.value = PRESETS[rawPreset];
      }
    }

    const rawReveal = this.getAttribute('reveal');
    if (rawReveal !== null) {
      this._reveal = rawReveal === '' || rawReveal === 'true';
    }

    const rawRules = this.getAttribute('show-rules');
    if (rawRules !== null) {
      this._showRules = rawRules !== 'false';
    }

    const rawGen = this.getAttribute('show-generator');
    if (rawGen !== null) {
      this._showGenerator = rawGen !== 'false';
    }

    this._card.dataset.showRules = String(this._showRules);
    this._card.dataset.showGenerator = String(this._showGenerator);
    this._renderReveal();
    this._renderEvaluation();
  }

  connectedCallback() {
    const rawPreset = this.getAttribute('preset');
    this._preset = rawPreset && PRESETS[rawPreset] ? rawPreset : 'medium';
    this._input.value = PRESETS[this._preset];
    this._syncFromAttrs(false);
  }

  disconnectedCallback() {}

  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (name === 'preset') {
      const rawPreset = this.getAttribute('preset');
      if (rawPreset && PRESETS[rawPreset]) {
        this._preset = rawPreset;
        this._input.value = PRESETS[rawPreset];
      }
    }
    this._syncFromAttrs(false);
  }

  reset() {
    const rawPreset = this.getAttribute('preset');
    this._preset = rawPreset && PRESETS[rawPreset] ? rawPreset : 'medium';
    const rawReveal = this.getAttribute('reveal');
    this._reveal = rawReveal === '' || rawReveal === 'true';
    const rawRules = this.getAttribute('show-rules');
    this._showRules = rawRules !== 'false';
    const rawGen = this.getAttribute('show-generator');
    this._showGenerator = rawGen !== 'false';

    this._genIdx = 0;
    this._input.value = PRESETS[this._preset];
    this._card.dataset.showRules = String(this._showRules);
    this._card.dataset.showGenerator = String(this._showGenerator);
    this._renderReveal();
    this._renderEvaluation();
  }
}

if (!customElements.get('pg-password-strength-input')) {
  customElements.define('pg-password-strength-input', PgPasswordStrengthInput);
}
