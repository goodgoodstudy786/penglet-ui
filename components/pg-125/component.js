const PRESETS = {
  'cmd-k': [
    { label: '⌘', mod: true },
    { label: 'K', mod: false }
  ],
  'cmd-shift-p': [
    { label: '⌘', mod: true },
    { label: '⇧', mod: true },
    { label: 'P', mod: false }
  ],
  'opt-space': [
    { label: '⌥', mod: true },
    { label: 'Space', mod: false, wide: true }
  ]
};

const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta', 'AltGraph']);

function formatPrimaryKey(event) {
  const { key, code } = event;
  if (key === ' ' || code === 'Space') return { label: 'Space', wide: true };
  if (key === 'Enter') return { label: '↵', wide: false };
  if (key === 'Tab') return { label: 'Tab', wide: true };
  if (key === 'Backspace') return { label: '⌫', wide: false };
  if (key === 'Delete') return { label: 'Del', wide: false };
  if (key === 'ArrowUp') return { label: '↑', wide: false };
  if (key === 'ArrowDown') return { label: '↓', wide: false };
  if (key === 'ArrowLeft') return { label: '←', wide: false };
  if (key === 'ArrowRight') return { label: '→', wide: false };
  if (/^Key([A-Z])$/.test(code)) return { label: code.slice(3), wide: false };
  if (/^Digit([0-9])$/.test(code)) return { label: code.slice(5), wide: false };
  if (/^F([1-9]|1[0-2])$/i.test(key)) return { label: key.toUpperCase(), wide: false };
  if (key.length === 1) return { label: key.toUpperCase(), wide: false };
  return { label: key.slice(0, 4), wide: key.length > 2 };
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 318px;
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

    .card {
      position: relative;
      width: 318px;
      max-width: 100%;
      border-radius: 22px;
      padding: 15px 16px 14px;
      background: var(--pg-ksr-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-ksr-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-ksr-spec, rgba(255, 255, 255, 0.96)),
        0 18px 34px -16px var(--pg-ksr-shadow, rgba(15, 23, 42, 0.16)),
        0 3px 10px -4px var(--pg-ksr-shadow-sm, rgba(15, 23, 42, 0.08));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .header-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .title {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: var(--pg-ksr-muted, #737373);
      text-transform: uppercase;
    }

    .saved-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 20px;
      padding: 0 7px;
      border-radius: 999px;
      background: var(--pg-ksr-saved-bg, rgba(16, 185, 129, 0.13));
      color: var(--pg-ksr-saved-fg, #059669);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      opacity: 0;
      transform: translateX(-4px) scale(0.92);
      pointer-events: none;
      transition:
        opacity 180ms ease,
        transform 240ms cubic-bezier(0.34, 1.45, 0.64, 1);
    }

    .saved-pill.is-visible {
      opacity: 1;
      transform: translateX(0) scale(1);
    }

    .rec-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 26px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid var(--pg-ksr-btn-border, rgba(23, 23, 23, 0.11));
      background: var(--pg-ksr-btn-bg, #F4F3EF);
      color: var(--pg-ksr-ink, #171717);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition:
        background-color 160ms ease,
        border-color 160ms ease,
        color 160ms ease,
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .rec-btn:hover {
      border-color: var(--pg-ksr-btn-hover-border, rgba(23, 23, 23, 0.24));
      background: var(--pg-ksr-btn-hover-bg, #ECEAE4);
    }

    .rec-btn:active {
      transform: scale(0.95);
    }

    .rec-btn:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: 2px;
    }

    .rec-dot {
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      background: #F43F5E;
      flex: 0 0 auto;
    }

    .card.is-recording .rec-btn {
      background: rgba(244, 63, 94, 0.12);
      border-color: rgba(244, 63, 94, 0.42);
      color: var(--pg-ksr-rec-fg, #E11D48);
    }

    .card.is-recording .rec-dot {
      animation: rec-pulse 1.05s ease-in-out infinite;
    }

    @keyframes rec-pulse {
      0%, 100% { transform: scale(1); opacity: 1; box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.55); }
      55% { transform: scale(1.16); opacity: 0.85; box-shadow: 0 0 0 5px rgba(244, 63, 94, 0); }
    }

    /* Recessed mechanical switch-plate well */
    .keycap-well {
      position: relative;
      height: 90px;
      border-radius: 15px;
      background: var(--pg-ksr-well-bg, #EFECE6);
      border: 1px solid var(--pg-ksr-well-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        inset 0 2px 6px var(--pg-ksr-well-inset, rgba(15, 23, 42, 0.085)),
        inset 0 -1px 0 var(--pg-ksr-well-bot, rgba(255, 255, 255, 0.72));
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 14px 4px;
      cursor: pointer;
      outline: none;
      transition:
        border-color 200ms ease,
        box-shadow 220ms ease;
    }

    .card.is-recording .keycap-well {
      border-color: rgba(79, 70, 229, 0.56);
      box-shadow:
        inset 0 2px 6px var(--pg-ksr-well-inset, rgba(15, 23, 42, 0.085)),
        0 0 0 3px var(--pg-ksr-rec-ring, rgba(79, 70, 229, 0.16));
      animation: well-breathe 1.6s ease-in-out infinite;
    }

    .card[data-accent="amber"].is-recording .keycap-well {
      border-color: rgba(245, 158, 11, 0.62);
      box-shadow:
        inset 0 2px 6px var(--pg-ksr-well-inset, rgba(15, 23, 42, 0.085)),
        0 0 0 3px rgba(245, 158, 11, 0.20);
    }

    @keyframes well-breathe {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.025); }
    }

    .keycap-well:focus-visible {
      border-color: #4F46E5;
      box-shadow:
        inset 0 2px 6px var(--pg-ksr-well-inset, rgba(15, 23, 42, 0.085)),
        0 0 0 2px rgba(79, 70, 229, 0.25);
    }

    .keys-row {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      position: relative;
      z-index: 2;
    }

    .plus {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 13px;
      font-weight: 700;
      color: var(--pg-ksr-plus, rgba(23, 23, 23, 0.34));
      margin-top: 3px;
      pointer-events: none;
    }

    .listen-hint {
      position: absolute;
      bottom: 6px;
      left: 50%;
      transform: translateX(-50%);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 650;
      letter-spacing: 0.08em;
      color: var(--pg-ksr-listen-ink, #4F46E5);
      opacity: 0;
      pointer-events: none;
      white-space: nowrap;
      transition: opacity 160ms ease;
    }

    .card[data-accent="amber"] .listen-hint {
      color: var(--pg-ksr-amber-hint, #D97706);
    }

    .card.is-recording .listen-hint {
      opacity: 1;
    }

    /* 3D PBT Mechanical Keycap */
    .keycap {
      position: relative;
      appearance: none;
      border: 0;
      padding: 3.5px 4px 5.5px;
      min-width: 46px;
      height: 46px;
      border-radius: 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: stretch;
      justify-content: center;
      font-family: inherit;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transform: translateY(0);
      transition:
        transform 130ms cubic-bezier(0.22, 1.4, 0.36, 1),
        box-shadow 130ms cubic-bezier(0.22, 1.4, 0.36, 1);

      /* Default Primary PBT Keycap (Cream Ivory Light / Matte Charcoal Dark) */
      background: var(--pg-ksr-cap-shell, linear-gradient(180deg, #E8E3D8 0%, #D9D2C5 100%));
      box-shadow:
        0 5px 0 var(--pg-ksr-cap-skirt, #C4BCB0),
        0 9px 14px -3px var(--pg-ksr-cap-shadow, rgba(15, 23, 42, 0.24)),
        0 2px 4px rgba(15, 23, 42, 0.14),
        inset 0 1px 0 var(--pg-ksr-cap-rim, rgba(255, 255, 255, 0.85));
    }

    .keycap.is-wide {
      min-width: 78px;
    }

    .cap-dish {
      flex: 1 1 auto;
      border-radius: 7px;
      padding: 0 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 16px;
      font-weight: 750;
      letter-spacing: -0.02em;
      color: var(--pg-ksr-cap-ink, #1D1C1A);
      background: var(--pg-ksr-cap-dish, radial-gradient(115% 95% at 50% 24%, #F2EFE8 0%, #FAF8F3 52%, #FFFFFF 100%));
      box-shadow:
        inset 0 1.5px 3px var(--pg-ksr-dish-concave, rgba(15, 23, 42, 0.085)),
        inset 0 -1px 0 var(--pg-ksr-dish-lip, rgba(255, 255, 255, 0.92)),
        0 1px 0 rgba(0, 0, 0, 0.06);
    }

    .keycap.is-wide .cap-dish {
      font-size: 12.5px;
      letter-spacing: 0.02em;
    }

    /* Electric Indigo Modifier Keycap (#4F46E5) */
    .keycap.is-mod {
      background: linear-gradient(180deg, #5B53EE 0%, #4338CA 100%);
      box-shadow:
        0 5px 0 #312E81,
        0 9px 16px -3px rgba(49, 46, 129, 0.40),
        0 2px 4px rgba(15, 23, 42, 0.18),
        inset 0 1px 0 rgba(255, 255, 255, 0.34);
    }

    .keycap.is-mod .cap-dish {
      color: #FFFFFF;
      text-shadow: 0 1px 2px rgba(30, 27, 75, 0.34);
      background: radial-gradient(115% 95% at 50% 22%, #4338CA 0%, #4F46E5 56%, #6366F1 100%);
      box-shadow:
        inset 0 1.5px 3.5px rgba(15, 13, 48, 0.32),
        inset 0 -1px 0 rgba(255, 255, 255, 0.28);
    }

    /* Amber Gold Modifier Keycap Variant (#F59E0B) */
    .card[data-accent="amber"] .keycap.is-mod {
      background: linear-gradient(180deg, #FBBF24 0%, #D97706 100%);
      box-shadow:
        0 5px 0 #B45309,
        0 9px 16px -3px rgba(180, 83, 9, 0.36),
        0 2px 4px rgba(15, 23, 42, 0.18),
        inset 0 1px 0 rgba(255, 255, 255, 0.48);
    }

    .card[data-accent="amber"] .keycap.is-mod .cap-dish {
      color: #451A03;
      text-shadow: 0 1px 0 rgba(255, 255, 255, 0.36);
      background: radial-gradient(115% 95% at 50% 22%, #E58C08 0%, #F59E0B 56%, #FCD34D 100%);
      box-shadow:
        inset 0 1.5px 3px rgba(120, 53, 15, 0.22),
        inset 0 -1px 0 rgba(255, 251, 235, 0.56);
    }

    /* Physical 4px Mechanical Key Travel Depression */
    .keycap:active,
    .keycap.is-pressed {
      transform: translateY(4px);
      box-shadow:
        0 1px 0 var(--pg-ksr-cap-skirt, #C4BCB0),
        0 2px 5px var(--pg-ksr-cap-shadow, rgba(15, 23, 42, 0.22)),
        inset 0 1px 0 var(--pg-ksr-cap-rim, rgba(255, 255, 255, 0.72));
    }

    .keycap.is-mod:active,
    .keycap.is-mod.is-pressed {
      transform: translateY(4px);
      box-shadow:
        0 1px 0 #312E81,
        0 2px 6px rgba(49, 46, 129, 0.34),
        inset 0 1px 0 rgba(255, 255, 255, 0.24);
    }

    .card[data-accent="amber"] .keycap.is-mod:active,
    .card[data-accent="amber"] .keycap.is-mod.is-pressed {
      transform: translateY(4px);
      box-shadow:
        0 1px 0 #B45309,
        0 2px 6px rgba(180, 83, 9, 0.32),
        inset 0 1px 0 rgba(255, 255, 255, 0.35);
    }

    .keycap:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: 2px;
    }

    /* Bottom presets + reset bar */
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .presets {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-wrap: nowrap;
    }

    .preset-pill,
    .reset-pill {
      appearance: none;
      height: 24px;
      padding: 0 8.5px;
      border-radius: 999px;
      border: 1px solid var(--pg-ksr-pill-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-ksr-pill-bg, #F4F3EF);
      color: var(--pg-ksr-pill-fg, #525252);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 650;
      letter-spacing: 0.01em;
      cursor: pointer;
      white-space: nowrap;
      transition:
        background-color 140ms ease,
        border-color 140ms ease,
        color 140ms ease,
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .preset-pill:hover,
    .reset-pill:hover {
      background: var(--pg-ksr-pill-hover-bg, #EAE8E1);
      border-color: var(--pg-ksr-btn-hover-border, rgba(23, 23, 23, 0.2));
      color: var(--pg-ksr-ink, #171717);
    }

    .preset-pill.is-active {
      background: var(--pg-ksr-active-bg, #171717);
      border-color: var(--pg-ksr-active-bg, #171717);
      color: var(--pg-ksr-active-fg, #FAF9F6);
    }

    .preset-pill:active,
    .reset-pill:active {
      transform: scale(0.94);
    }

    .preset-pill:focus-visible,
    .reset-pill:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: 2px;
    }

    .reset-pill {
      background: transparent;
      border-color: transparent;
      color: var(--pg-ksr-muted, #737373);
      padding: 0 6px;
    }

    .reset-pill:hover {
      background: var(--pg-ksr-pill-bg, #F4F3EF);
      border-color: var(--pg-ksr-pill-border, rgba(23, 23, 23, 0.09));
    }

    @media (prefers-reduced-motion: reduce) {
      .keycap,
      .saved-pill,
      .rec-btn,
      .preset-pill,
      .reset-pill {
        transition-duration: 0.01ms !important;
      }
      .card.is-recording .rec-dot,
      .card.is-recording .keycap-well {
        animation: none !important;
      }
    }
  </style>

  <div class="card" id="card" data-accent="indigo">
    <div class="header">
      <div class="header-left">
        <span class="title">SHORTCUT</span>
        <span class="saved-pill" id="saved-pill" role="status" aria-live="polite">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span>Saved</span>
        </span>
      </div>
      <button type="button" class="rec-btn" id="rec-btn" aria-pressed="false">
        <span class="rec-dot" aria-hidden="true"></span>
        <span id="rec-label">Record</span>
      </button>
    </div>

    <div class="keycap-well trigger" id="well" role="button" tabindex="0" aria-label="Shortcut recorder slot. Click to record a new key combination.">
      <div class="keys-row" id="keys-row"></div>
      <span class="listen-hint" id="listen-hint">PRESS ANY KEY COMBO · ESC TO CANCEL</span>
    </div>

    <div class="footer">
      <div class="presets" role="group" aria-label="Shortcut presets">
        <button type="button" class="preset-pill is-active" data-preset="cmd-k">⌘ K</button>
        <button type="button" class="preset-pill" data-preset="cmd-shift-p">⌘ ⇧ P</button>
        <button type="button" class="preset-pill" data-preset="opt-space">⌥ Space</button>
      </div>
      <button type="button" class="reset-pill" id="reset-btn">Reset</button>
    </div>
  </div>
`;

export class PgTactileKeycapShortcutRecorder extends HTMLElement {
  static get observedAttributes() {
    return ['accent', 'recording', 'preset'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.getElementById('card');
    this._well = this.shadowRoot.getElementById('well');
    this._keysRow = this.shadowRoot.getElementById('keys-row');
    this._recBtn = this.shadowRoot.getElementById('rec-btn');
    this._recLabel = this.shadowRoot.getElementById('rec-label');
    this._savedPill = this.shadowRoot.getElementById('saved-pill');
    this._resetBtn = this.shadowRoot.getElementById('reset-btn');
    this._presetBtns = [...this.shadowRoot.querySelectorAll('.preset-pill')];

    this._recording = false;
    this._activePreset = 'cmd-k';
    this._combo = PRESETS['cmd-k'].map((k) => ({ ...k }));
    this._savedTimer = 0;
    this._pressTimers = [];

    this._onRecClick = this._onRecClick.bind(this);
    this._onWellClick = this._onWellClick.bind(this);
    this._onWellKeyDown = this._onWellKeyDown.bind(this);
    this._onResetClick = this._onResetClick.bind(this);
    this._onWindowKeyDown = this._onWindowKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._renderKeys(false);

    this._recBtn.addEventListener('click', this._onRecClick);
    this._well.addEventListener('click', this._onWellClick);
    this._well.addEventListener('keydown', this._onWellKeyDown);
    this._resetBtn.addEventListener('click', this._onResetClick);
    this._presetBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.dataset.preset;
        if (key && PRESETS[key]) {
          this._applyPreset(key, true);
        }
      });
    });
  }

  disconnectedCallback() {
    this._stopRecording(false);
    clearTimeout(this._savedTimer);
    this._clearPressTimers();
    this._recBtn.removeEventListener('click', this._onRecClick);
    this._well.removeEventListener('click', this._onWellClick);
    this._well.removeEventListener('keydown', this._onWellKeyDown);
    this._resetBtn.removeEventListener('click', this._onResetClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _clearPressTimers() {
    for (const id of this._pressTimers) clearTimeout(id);
    this._pressTimers = [];
  }

  _syncFromAttributes() {
    const accent = this.getAttribute('accent') === 'amber' ? 'amber' : 'indigo';
    this._card.dataset.accent = accent;

    const rawPreset = this.getAttribute('preset');
    if (rawPreset && PRESETS[rawPreset] && rawPreset !== this._activePreset) {
      this._applyPreset(rawPreset, false);
    }

    const rawRec = this.getAttribute('recording');
    const wantRec = rawRec === '' || rawRec === 'true';
    if (wantRec !== this._recording) {
      if (wantRec) this._startRecording(false);
      else this._stopRecording(false);
    }
  }

  reset() {
    this._stopRecording(false);
    clearTimeout(this._savedTimer);
    this._savedPill.classList.remove('is-visible');
    this._applyPreset('cmd-k', false);
    this._renderKeys(false);
  }

  _onRecClick(event) {
    event.stopPropagation();
    if (this._recording) this._stopRecording(true);
    else this._startRecording(true);
  }

  _onWellClick(event) {
    event.stopPropagation();
    // Clicking background of well toggles recording mode
    if (event.target === this._well || event.target === this._keysRow) {
      if (this._recording) this._stopRecording(true);
      else this._startRecording(true);
    }
  }

  _onWellKeyDown(event) {
    if (this._recording) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._startRecording(true);
    }
  }

  _onResetClick(event) {
    event.stopPropagation();
    this._stopRecording(true);
    this._applyPreset('cmd-k', true);
  }

  _startRecording(emit = true) {
    if (this._recording) return;
    this._recording = true;
    this._card.classList.add('is-recording');
    this._recBtn.setAttribute('aria-pressed', 'true');
    this._recLabel.textContent = 'Listening';
    this._savedPill.classList.remove('is-visible');
    window.addEventListener('keydown', this._onWindowKeyDown, true);

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'recording', value: true }
      }));
    }
  }

  _stopRecording(emit = true) {
    if (!this._recording) return;
    this._recording = false;
    this._card.classList.remove('is-recording');
    this._recBtn.setAttribute('aria-pressed', 'false');
    this._recLabel.textContent = 'Record';
    window.removeEventListener('keydown', this._onWindowKeyDown, true);

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'recording', value: false }
      }));
    }
  }

  _onWindowKeyDown(event) {
    if (!this._recording) return;
    event.preventDefault();
    event.stopPropagation();

    if (event.key === 'Escape' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
      this._stopRecording(true);
      this._renderKeys(false);
      return;
    }

    const keys = [];
    if (event.metaKey) keys.push({ label: '⌘', mod: true });
    if (event.ctrlKey) keys.push({ label: '⌃', mod: true });
    if (event.altKey) keys.push({ label: '⌥', mod: true });
    if (event.shiftKey) keys.push({ label: '⇧', mod: true });

    // If only modifiers are held right now, preview them live
    if (MODIFIER_KEYS.has(event.key)) {
      if (keys.length > 0) {
        this._combo = keys.slice(0, 3);
        this._renderKeys(true);
      }
      return;
    }

    // Cap to 2 modifiers + 1 primary key for crisp visual fit inside the 318px well
    const trimmedMods = keys.slice(0, 2);
    const primary = formatPrimaryKey(event);
    trimmedMods.push({ label: primary.label, mod: false, wide: primary.wide });

    this._combo = trimmedMods;
    this._activePreset = '';
    this._syncPresetPills();
    this._stopRecording(true);
    this._renderKeys(true);
    this._flashSaved();

    this.dispatchEvent(new CustomEvent('pg-shortcut-change', {
      bubbles: true,
      composed: true,
      detail: {
        keys: this._combo.map((k) => k.label),
        shortcut: this._combo.map((k) => k.label).join(' + ')
      }
    }));
  }

  _applyPreset(presetId, emit = true) {
    const def = PRESETS[presetId];
    if (!def) return;
    this._stopRecording(emit);
    this._activePreset = presetId;
    this._combo = def.map((k) => ({ ...k }));
    this._syncPresetPills();
    this._renderKeys(true);
    if (emit) {
      this._flashSaved();
      this.dispatchEvent(new CustomEvent('pg-shortcut-change', {
        bubbles: true,
        composed: true,
        detail: {
          preset: presetId,
          keys: this._combo.map((k) => k.label),
          shortcut: this._combo.map((k) => k.label).join(' + ')
        }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'preset', value: presetId }
      }));
    }
  }

  _syncPresetPills() {
    for (const btn of this._presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === this._activePreset);
    }
  }

  _flashSaved() {
    clearTimeout(this._savedTimer);
    this._savedPill.classList.add('is-visible');
    this._savedTimer = setTimeout(() => {
      this._savedPill.classList.remove('is-visible');
    }, 2000);
  }

  _triggerCapBounce(capEl, delayMs = 0) {
    if (this._prefersReducedMotion()) return;
    const t1 = setTimeout(() => {
      capEl.classList.add('is-pressed');
      const t2 = setTimeout(() => {
        capEl.classList.remove('is-pressed');
      }, 125);
      this._pressTimers.push(t2);
    }, delayMs);
    this._pressTimers.push(t1);
  }

  _renderKeys(animateCascade = false) {
    this._clearPressTimers();
    this._keysRow.textContent = '';

    this._combo.forEach((item, idx) => {
      if (idx > 0) {
        const plus = document.createElement('span');
        plus.className = 'plus';
        plus.textContent = '+';
        plus.setAttribute('aria-hidden', 'true');
        this._keysRow.append(plus);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `keycap${item.mod ? ' is-mod' : ''}${item.wide ? ' is-wide' : ''}`;
      btn.setAttribute('aria-label', `Key ${item.label}`);

      const dish = document.createElement('span');
      dish.className = 'cap-dish';
      dish.textContent = item.label;
      btn.append(dish);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._recording) return;
        this._triggerCapBounce(btn, 0);
      });

      this._keysRow.append(btn);

      if (animateCascade) {
        this._triggerCapBounce(btn, idx * 52);
      }
    });
  }
}

if (!customElements.get('pg-tactile-keycap-shortcut-recorder')) {
  customElements.define('pg-tactile-keycap-shortcut-recorder', PgTactileKeycapShortcutRecorder);
}
