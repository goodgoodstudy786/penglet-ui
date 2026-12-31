const STATES = ['standby', 'listening', 'speaking'];

const PALETTE_MAP = {
  'Amber Ivory': 'ivory',
  'Warm Coral': 'coral',
  Monochrome: 'mono'
};

const CAPTIONS = {
  standby: ['Ask AI anything...'],
  listening: [
    'Listening...',
    'Summarize our Q4 launch notes...'
  ],
  speaking: [
    'Drafting your Q4 launch summary...',
    'Highlighting 3 key design milestones.'
  ]
};

const WAVE_CFG = {
  standby: { amp: 0.4, speed: 0.7, glow: 0.08 },
  listening: { amp: 4.8, speed: 2.5, glow: 0.52 },
  speaking: { amp: 7.4, speed: 3.6, glow: 0.85 }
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
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    /* Direct Stage Floating Container (No Outer White Card) */
    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 12px 4px 6px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Palette Custom Properties */
    .stage[data-palette="ivory"] {
      --orb-base: radial-gradient(circle at 38% 32%, #FFFDF9 0%, #FDE8CE 46%, #F6B283 84%, #E67E51 100%);
      --lobe-a: #FF8A5B;
      --lobe-b: #FFF7EB;
      --lobe-c: #FDBA74;
      --orb-aura: rgba(255, 138, 91, 0.28);
      --wave-a: rgba(255, 126, 82, 0.88);
      --wave-b: rgba(253, 186, 116, 0.65);
      --bloom: rgba(255, 134, 86, 0.24);
      --accent-dot: #FF6B4A;
    }

    .stage[data-palette="coral"] {
      --orb-base: radial-gradient(circle at 38% 32%, #FFF5F0 0%, #FDB49A 45%, #FF6B4A 82%, #D84B2A 100%);
      --lobe-a: #FF6B4A;
      --lobe-b: #FFE5D9;
      --lobe-c: #FB923C;
      --orb-aura: rgba(255, 107, 74, 0.34);
      --wave-a: rgba(255, 107, 74, 0.92);
      --wave-b: rgba(255, 168, 132, 0.68);
      --bloom: rgba(255, 107, 74, 0.28);
      --accent-dot: #FF6B4A;
    }

    .stage[data-palette="mono"] {
      --orb-base: radial-gradient(circle at 38% 32%, #FFFFFF 0%, #E7E5E0 48%, #B8B4AC 84%, #6E6A63 100%);
      --lobe-a: #A8A29E;
      --lobe-b: #FFFFFF;
      --lobe-c: #D6D3D1;
      --orb-aura: var(--pg-lvb-mono-aura, rgba(23, 23, 23, 0.16));
      --wave-a: var(--pg-lvb-mono-wa, rgba(23, 23, 23, 0.56));
      --wave-b: var(--pg-lvb-mono-wb, rgba(120, 113, 108, 0.36));
      --bloom: var(--pg-lvb-mono-bloom, rgba(23, 23, 23, 0.1));
      --accent-dot: var(--pg-c-ink, #171717);
    }

    /* Floating 54px Translucent Ceramic / Warm Charcoal Capsule */
    .voice-bar {
      position: relative;
      height: 54px;
      width: 326px;
      max-width: 100%;
      padding: 0 10px 0 13px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      gap: 11px;
      overflow: hidden;
      background: var(--pg-lvb-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(249, 248, 244, 0.92) 100%));
      border: 1px solid var(--pg-lvb-border, rgba(23, 23, 23, 0.085));
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow:
        inset 0 1px 0 var(--pg-lvb-spec, rgba(255, 255, 255, 0.98)),
        inset 0 -1px 0 var(--pg-lvb-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-lvb-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 16px 34px -8px rgba(23, 23, 23, 0.13));
      transition:
        width 380ms cubic-bezier(0.34, 1.32, 0.64, 1),
        box-shadow 260ms ease,
        border-color 260ms ease;
    }

    .stage[data-state="standby"] .voice-bar {
      width: 196px;
    }

    .stage[data-state="listening"] .voice-bar {
      width: 274px;
    }

    .stage[data-state="speaking"] .voice-bar {
      width: 326px;
    }

    /* Bottom-Edge Soft Luminous Acoustic Bloom */
    .edge-bloom {
      position: absolute;
      left: 24px;
      right: 24px;
      bottom: -8px;
      height: 16px;
      border-radius: 999px;
      background: var(--bloom);
      filter: blur(8px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 320ms ease;
    }

    .stage[data-state="listening"] .edge-bloom {
      opacity: calc(0.65 * var(--intensity, 1));
    }

    .stage[data-state="speaking"] .edge-bloom {
      opacity: calc(0.95 * var(--intensity, 1));
    }

    /* Ultra-Fine Luminous Silk Waveform Along Bottom Inner Rim */
    .ribbon-wrap {
      position: absolute;
      left: 18px;
      right: 18px;
      bottom: 0;
      height: 18px;
      pointer-events: none;
      overflow: hidden;
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
    }

    .ribbon-svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    .wave-b {
      fill: none;
      stroke: var(--wave-b);
      stroke-width: 1.5;
      stroke-linecap: round;
      filter: blur(1px);
    }

    .wave-a {
      fill: none;
      stroke: var(--wave-a);
      stroke-width: 1.35;
      stroke-linecap: round;
    }

    /* Left 28px Liquid Optical Orb */
    .orb-wrap {
      position: relative;
      width: 28px;
      height: 28px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }

    .orb-halo {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--orb-aura) 0%, transparent 72%);
      opacity: 0.45;
      transform: scale(0.9);
      pointer-events: none;
      transition: opacity 280ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-state="listening"] .orb-halo,
    .stage[data-state="speaking"] .orb-halo {
      opacity: 0.92;
      transform: scale(1.16);
    }

    .orb-shell {
      position: relative;
      display: block;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
      background: var(--orb-base);
      box-shadow:
        inset 0 1px 1.5px rgba(255, 255, 255, 0.82),
        inset 0 -2px 4px rgba(23, 23, 23, 0.14),
        0 2px 6px rgba(23, 23, 23, 0.12);
      animation: orb-breathe 3.8s ease-in-out infinite;
    }

    .stage[data-state="listening"] .orb-shell {
      animation: orb-breathe-live 1.7s ease-in-out infinite;
    }

    .stage[data-state="speaking"] .orb-shell {
      animation: orb-breathe-speak 1.15s ease-in-out infinite;
    }

    .orb-fluid {
      position: absolute;
      inset: -6px;
      border-radius: 50%;
      animation: orb-spin 8.5s linear infinite;
      will-change: transform;
    }

    .stage[data-state="listening"] .orb-fluid {
      animation-duration: 3.4s;
    }

    .stage[data-state="speaking"] .orb-fluid {
      animation-duration: 2.2s;
    }

    .lobe {
      position: absolute;
      border-radius: 50%;
      filter: blur(4.5px);
      opacity: 0.88;
    }

    .lobe-1 {
      width: 18px;
      height: 18px;
      left: 2px;
      top: 4px;
      background: var(--lobe-a);
    }

    .lobe-2 {
      width: 16px;
      height: 16px;
      right: 3px;
      top: 2px;
      background: var(--lobe-b);
    }

    .lobe-3 {
      width: 17px;
      height: 15px;
      left: 9px;
      bottom: 2px;
      background: var(--lobe-c);
    }

    .orb-glare {
      position: absolute;
      left: 4px;
      top: 3px;
      width: 13px;
      height: 7px;
      border-radius: 50%;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0) 100%);
      transform: rotate(-18deg);
      pointer-events: none;
    }

    @keyframes orb-spin {
      to { transform: rotate(360deg); }
    }

    @keyframes orb-breathe {
      0%, 100% { transform: scale(0.97); }
      50% { transform: scale(1.03); }
    }

    @keyframes orb-breathe-live {
      0%, 100% { transform: scale(0.96); }
      50% { transform: scale(1.06); }
    }

    @keyframes orb-breathe-speak {
      0%, 100% { transform: scale(0.95); }
      50% { transform: scale(1.09); }
    }

    /* Center Single-Line Streaming Soft-Focus Caption */
    .caption-viewport {
      position: relative;
      z-index: 2;
      flex: 1;
      min-width: 0;
      height: 24px;
      display: flex;
      align-items: center;
      overflow: hidden;
      -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 88%, transparent 100%);
      mask-image: linear-gradient(90deg, #000 0%, #000 88%, transparent 100%);
    }

    .caption-line {
      display: flex;
      align-items: baseline;
      gap: 0.28em;
      white-space: nowrap;
      font-size: 0.8125rem;
      font-weight: 500;
      letter-spacing: -0.012em;
      color: var(--pg-c-ink, #171717);
      line-height: 1.3;
    }

    .stage[data-state="standby"] .caption-line {
      color: var(--pg-c-muted, #737373);
      font-weight: 450;
    }

    .word {
      display: inline-block;
      opacity: 0;
      filter: blur(4px);
      transform: translateY(2px);
      animation: word-focus 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes word-focus {
      to {
        opacity: 1;
        filter: blur(0);
        transform: translateY(0);
      }
    }

    /* Right Minimalist Mic / Stop Hardware Micro-Key */
    .action-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      font: inherit;
      width: 34px;
      height: 34px;
      padding: 0;
      flex-shrink: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-lvb-key-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-lvb-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F3F2EE 100%));
      color: var(--pg-c-ink, #171717);
      display: grid;
      place-items: center;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 0 var(--pg-lvb-key-spec, rgba(255, 255, 255, 0.94)),
        0 1px 3px rgba(23, 23, 23, 0.08);
      transition:
        transform 140ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 200ms ease,
        border-color 200ms ease,
        color 200ms ease;
    }

    .stage[data-state="listening"] .action-btn,
    .stage[data-state="speaking"] .action-btn {
      background: var(--pg-lvb-active-key-bg, #171717);
      color: var(--pg-lvb-active-key-fg, #FAFAF8);
      border-color: transparent;
    }

    .action-btn:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .action-btn:active {
      transform: scale(0.91);
    }

    .action-btn:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.42);
    }

    .key-ico {
      position: absolute;
      width: 14px;
      height: 14px;
      display: block;
      transition: opacity 160ms ease, transform 220ms cubic-bezier(0.34, 1.42, 0.64, 1);
    }

    .ico-mic { opacity: 1; transform: scale(1); }
    .ico-stop { opacity: 0; transform: scale(0.55) rotate(-20deg); }

    .stage[data-state="listening"] .ico-mic,
    .stage[data-state="speaking"] .ico-mic {
      opacity: 0;
      transform: scale(0.55) rotate(20deg);
    }

    .stage[data-state="listening"] .ico-stop,
    .stage[data-state="speaking"] .ico-stop {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }

    /* Ultra-Light 3-State Demo Strip Below Capsule */
    .mode-dock {
      position: relative;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      padding: 2px;
      border-radius: 999px;
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.05));
      border: 1px solid var(--pg-lvb-dock-border, rgba(23, 23, 23, 0.06));
    }

    .mode-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      bottom: 2px;
      width: calc((100% - 4px) / 3);
      border-radius: 999px;
      background: var(--pg-stage-pill-active, #FFFFFF);
      box-shadow: 0 1px 3px rgba(23, 23, 23, 0.09);
      transform: translate3d(calc(var(--m-idx, 2) * 100%), 0, 0);
      transition: transform 260ms cubic-bezier(0.34, 1.38, 0.64, 1);
      pointer-events: none;
    }

    .mode-btn {
      position: relative;
      z-index: 1;
      appearance: none;
      font: inherit;
      border: 0;
      background: transparent;
      height: 22px;
      padding: 0 10px;
      border-radius: 999px;
      font-size: 0.625rem;
      font-weight: 550;
      letter-spacing: 0.01em;
      color: var(--pg-stage-muted, #737373);
      cursor: pointer;
      outline: none;
      transition: color 180ms ease;
    }

    .mode-btn[aria-selected="true"] {
      color: var(--pg-stage-pill-ink, #171717);
    }

    .mode-btn:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.36);
    }

    @media (prefers-reduced-motion: reduce) {
      .voice-bar,
      .orb-shell,
      .orb-fluid,
      .mode-thumb,
      .action-btn,
      .key-ico,
      .word {
        animation: none !important;
        transition-duration: 0.01ms !important;
      }
      .word {
        opacity: 1;
        filter: none;
        transform: none;
      }
    }
  </style>

  <div class="stage" data-state="speaking" data-palette="ivory">
    <div class="voice-bar" part="bar">
      <div class="edge-bloom" aria-hidden="true"></div>
      <div class="ribbon-wrap" aria-hidden="true">
        <svg class="ribbon-svg" viewBox="0 0 300 18" preserveAspectRatio="none">
          <path class="wave-b" d="M 0 14 L 300 14"/>
          <path class="wave-a" d="M 0 14 L 300 14"/>
        </svg>
      </div>

      <div class="orb-wrap" aria-hidden="true">
        <span class="orb-halo"></span>
        <span class="orb-shell">
          <span class="orb-fluid">
            <span class="lobe lobe-1"></span>
            <span class="lobe lobe-2"></span>
            <span class="lobe lobe-3"></span>
          </span>
          <span class="orb-glare"></span>
        </span>
      </div>

      <div class="caption-viewport" aria-live="polite">
        <div class="caption-line"></div>
      </div>

      <button type="button" class="action-btn" aria-label="Stop voice assistant" aria-pressed="true">
        <svg class="key-ico ico-mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="9" y="2.5" width="6" height="11" rx="3"/>
          <path d="M5.5 10.5a6.5 6.5 0 0 0 13 0"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
        <svg class="key-ico ico-stop" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6.5" y="6.5" width="11" height="11" rx="2.6"/>
        </svg>
      </button>
    </div>

    <div class="mode-dock" role="tablist" aria-label="Voice bar state">
      <span class="mode-thumb" aria-hidden="true"></span>
      <button type="button" class="mode-btn" role="tab" data-mode="standby" aria-selected="false">Standby</button>
      <button type="button" class="mode-btn" role="tab" data-mode="listening" aria-selected="false">Listening</button>
      <button type="button" class="mode-btn" role="tab" data-mode="speaking" aria-selected="true">Speaking</button>
    </div>
  </div>
`;

export class PgLiquidAiVoiceBar extends HTMLElement {
  static observedAttributes = ['state', 'palette', 'intensity', 'speed'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._captionEl = this.shadowRoot.querySelector('.caption-line');
    this._actionBtn = this.shadowRoot.querySelector('.action-btn');
    this._dock = this.shadowRoot.querySelector('.mode-dock');
    this._modeBtns = Array.from(this.shadowRoot.querySelectorAll('.mode-btn'));
    this._waveA = this.shadowRoot.querySelector('.wave-a');
    this._waveB = this.shadowRoot.querySelector('.wave-b');

    this._state = 'speaking';
    this._palette = 'Amber Ivory';
    this._intensity = 1.0;
    this._speed = 1.0;

    this._curAmp = 0.5;
    this._phase = 0;
    this._raf = 0;
    this._lastTs = 0;
    this._captionTimer = 0;
    this._phraseIdx = 0;
    this._reducedMotion = false;

    this._onActionClick = this._onActionClick.bind(this);
    this._onModeClick = this._onModeClick.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mql.matches;
    this._onMotionChange = (e) => {
      this._reducedMotion = e.matches;
      if (this._reducedMotion) {
        this._stopLoop();
        this._renderStaticRibbon();
      } else {
        this._startLoop();
      }
    };
    if (this._mql.addEventListener) {
      this._mql.addEventListener('change', this._onMotionChange);
    }

    this._actionBtn.addEventListener('click', this._onActionClick);
    for (const btn of this._modeBtns) {
      btn.addEventListener('click', this._onModeClick);
    }

    this._syncFromAttributes();
    if (!this._reducedMotion) {
      this._startLoop();
    } else {
      this._renderStaticRibbon();
    }
  }

  disconnectedCallback() {
    this._stopLoop();
    this._clearCaptionTimer();
    if (this._mql && this._onMotionChange && this._mql.removeEventListener) {
      this._mql.removeEventListener('change', this._onMotionChange);
    }
    this._actionBtn.removeEventListener('click', this._onActionClick);
    for (const btn of this._modeBtns) {
      btn.removeEventListener('click', this._onModeClick);
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'state') {
      this._setState(STATES.includes(newVal) ? newVal : 'speaking', false);
    } else if (name === 'palette') {
      this._palette = PALETTE_MAP[newVal] ? newVal : 'Amber Ivory';
      this._stage.dataset.palette = PALETTE_MAP[this._palette];
    } else if (name === 'intensity') {
      const v = Number.parseFloat(newVal);
      this._intensity = Number.isFinite(v) ? Math.min(1.6, Math.max(0.2, v)) : 1.0;
      this._stage.style.setProperty('--intensity', String(this._intensity));
    } else if (name === 'speed') {
      const v = Number.parseFloat(newVal);
      this._speed = Number.isFinite(v) ? Math.min(2.0, Math.max(0.5, v)) : 1.0;
    }
  }

  reset() {
    this._phraseIdx = 0;
    this._syncFromAttributes();
  }

  _syncFromAttributes() {
    const st = this.getAttribute('state');
    this._state = STATES.includes(st) ? st : 'speaking';
    const pal = this.getAttribute('palette');
    this._palette = PALETTE_MAP[pal] ? pal : 'Amber Ivory';
    const inten = Number.parseFloat(this.getAttribute('intensity'));
    this._intensity = Number.isFinite(inten) ? Math.min(1.6, Math.max(0.2, inten)) : 1.0;
    const sp = Number.parseFloat(this.getAttribute('speed'));
    this._speed = Number.isFinite(sp) ? Math.min(2.0, Math.max(0.5, sp)) : 1.0;

    this._stage.dataset.palette = PALETTE_MAP[this._palette];
    this._stage.style.setProperty('--intensity', String(this._intensity));
    this._setState(this._state, false);
  }

  _setState(nextState, emit) {
    this._state = STATES.includes(nextState) ? nextState : 'speaking';
    this._stage.dataset.state = this._state;
    const idx = STATES.indexOf(this._state);
    this._dock.style.setProperty('--m-idx', String(idx));

    for (const btn of this._modeBtns) {
      btn.setAttribute('aria-selected', String(btn.dataset.mode === this._state));
    }

    const active = this._state !== 'standby';
    this._actionBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    this._actionBtn.setAttribute('aria-label', active ? 'Stop voice assistant' : 'Start voice assistant');

    this._phraseIdx = 0;
    this._playCaptionSequence();

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-voice-bar-state', {
        bubbles: true,
        composed: true,
        detail: { state: this._state }
      }));
    }
  }

  _clearCaptionTimer() {
    if (this._captionTimer) {
      clearTimeout(this._captionTimer);
      this._captionTimer = 0;
    }
  }

  _playCaptionSequence() {
    this._clearCaptionTimer();
    const list = CAPTIONS[this._state] || CAPTIONS.standby;
    const phrase = list[this._phraseIdx % list.length];
    const words = phrase.split(' ');
    this._captionEl.textContent = '';

    if (this._reducedMotion || this._state === 'standby') {
      const span = document.createElement('span');
      span.textContent = phrase;
      this._captionEl.appendChild(span);
      return;
    }

    let wordIdx = 0;
    const stepMs = Math.max(70, Math.round(165 / this._speed));

    const appendNext = () => {
      if (wordIdx < words.length) {
        const w = document.createElement('span');
        w.className = 'word';
        w.textContent = words[wordIdx];
        this._captionEl.appendChild(w);
        wordIdx += 1;
        this._captionTimer = window.setTimeout(appendNext, stepMs);
      } else if (list.length > 1) {
        const holdMs = Math.max(1200, Math.round(2200 / this._speed));
        this._captionTimer = window.setTimeout(() => {
          this._phraseIdx = (this._phraseIdx + 1) % list.length;
          this._playCaptionSequence();
        }, holdMs);
      }
    };

    appendNext();
  }

  _onActionClick() {
    const next = this._state === 'standby' ? 'listening' : 'standby';
    this._setState(next, true);
  }

  _onModeClick(e) {
    const mode = e.currentTarget.dataset.mode;
    if (!mode || mode === this._state) return;
    this._setState(mode, true);
  }

  _buildWavePath(phase, amp, freq, baseY) {
    const pts = 32;
    let d = '';
    for (let i = 0; i <= pts; i++) {
      const t = i / pts;
      const x = t * 300;
      const env = Math.sin(t * Math.PI);
      const y = baseY - (
        Math.sin(t * Math.PI * freq + phase) * 0.62 +
        Math.sin(t * Math.PI * (freq * 1.75) - phase * 1.35) * 0.38
      ) * amp * env;
      d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(2)}` : ` L ${x.toFixed(1)} ${y.toFixed(2)}`;
    }
    return d;
  }

  _renderStaticRibbon() {
    this._waveA.setAttribute('d', 'M 0 15 L 300 15');
    this._waveB.setAttribute('d', 'M 0 15.5 L 300 15.5');
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  _tick(ts) {
    this._raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    const cfg = WAVE_CFG[this._state] || WAVE_CFG.standby;
    const targetAmp = cfg.amp * this._intensity;
    const alpha = 1 - Math.exp(-dt * 8.5);
    this._curAmp += (targetAmp - this._curAmp) * alpha;
    this._phase += dt * cfg.speed * 2.2;

    const op = Math.min(1, cfg.glow * this._intensity);
    this._waveA.style.opacity = op.toFixed(2);
    this._waveB.style.opacity = (op * 0.72).toFixed(2);

    this._waveA.setAttribute('d', this._buildWavePath(this._phase, this._curAmp, 3.2, 14.5));
    this._waveB.setAttribute('d', this._buildWavePath(this._phase * 0.8 + 1.4, this._curAmp * 0.78, 2.4, 15.2));

    if (!this._reducedMotion) {
      this._raf = requestAnimationFrame(this._tick);
    }
  }
}

if (!customElements.get('pg-liquid-ai-voice-bar')) {
  customElements.define('pg-liquid-ai-voice-bar', PgLiquidAiVoiceBar);
}
