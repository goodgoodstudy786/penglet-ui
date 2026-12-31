const FIELD_SIZE = 184;
const FIELD_CX = FIELD_SIZE * 0.5;
const FIELD_CY = FIELD_SIZE * 0.5;

const THEMES = {
  nebula: {
    id: 'nebula',
    label: 'Nebula',
    rings: ['#EC4899', '#8B5CF6', '#22D3EE'],
    cores: ['#FCE7F3', '#EDE9FE', '#CFFAFE'],
    coronaInner: 'rgba(13, 8, 28, 0.90)',
    coronaMid: 'rgba(124, 58, 237, 0.44)',
    coronaOuter: 'rgba(236, 72, 153, 0.14)',
    rimRgb: '236, 72, 153',
    accentRgb: '139, 92, 246',
    secondaryRgb: '34, 211, 238',
    dotColor: '#EC4899',
    liveDot: '#F43F5E',
    liveGlow: 'rgba(244, 63, 94, 0.85)'
  },
  cyan: {
    id: 'cyan',
    label: 'Cyber Cyan',
    rings: ['#06B6D4', '#3B82F6', '#67E8F9'],
    cores: ['#ECFEFF', '#DBEAFE', '#FFFFFF'],
    coronaInner: 'rgba(6, 16, 30, 0.90)',
    coronaMid: 'rgba(14, 165, 233, 0.44)',
    coronaOuter: 'rgba(59, 130, 246, 0.14)',
    rimRgb: '34, 211, 238',
    accentRgb: '59, 130, 246',
    secondaryRgb: '103, 232, 249',
    dotColor: '#22D3EE',
    liveDot: '#22D3EE',
    liveGlow: 'rgba(34, 211, 238, 0.90)'
  },
  solar: {
    id: 'solar',
    label: 'Solar Flare',
    rings: ['#F97316', '#FACC15', '#F43F5E'],
    cores: ['#FFEDD5', '#FEF9C3', '#FFE4E6'],
    coronaInner: 'rgba(24, 10, 8, 0.90)',
    coronaMid: 'rgba(249, 115, 22, 0.44)',
    coronaOuter: 'rgba(244, 63, 94, 0.14)',
    rimRgb: '249, 115, 22',
    accentRgb: '250, 204, 21',
    secondaryRgb: '244, 63, 94',
    dotColor: '#F97316',
    liveDot: '#FB7185',
    liveGlow: 'rgba(251, 113, 133, 0.88)'
  }
};

const TRANSCRIPTS = [
  'Build a glass dock...',
  'Tune aurora plasma...',
  'Deploy neural agent...'
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function parseBoolAttr(val) {
  if (val === null || val === undefined) return false;
  const s = String(val).trim().toLowerCase();
  return s === '' || s === 'true' || s === '1' || s === 'yes';
}

function formatTimer(sec) {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  const whole = Math.floor(rem);
  const tenth = Math.floor((rem - whole) * 10);
  return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenth}`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 284px;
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
      width: 284px;
      max-width: 100%;
      height: 268px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }

    /* 184x184px Optical Plasma Arena */
    .orb-arena {
      position: relative;
      width: 184px;
      height: 184px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Subtle volumetric outer ambient bloom behind canvas */
    .orb-ambient {
      position: absolute;
      inset: 14px;
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(var(--accent-rgb, 139, 92, 246), 0.34) 0%,
        rgba(var(--rim-rgb, 236, 72, 153), 0.22) 48%,
        transparent 74%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease, background 300ms ease;
    }

    .stage.is-listening .orb-ambient {
      transform: scale(1.18);
      opacity: 1;
    }

    .plasma-canvas {
      position: absolute;
      inset: 0;
      width: 184px;
      height: 184px;
      pointer-events: none;
    }

    /* 84px Obsidian Mirror-Glass Core Trigger Button */
    .orb-core {
      position: relative;
      z-index: 3;
      appearance: none;
      width: 84px;
      height: 84px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background:
        radial-gradient(88% 58% at 50% 10%, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.03) 44%, transparent 66%),
        radial-gradient(86% 74% at 62% 94%, rgba(var(--rim-rgb, 236, 72, 153), 0.42) 0%, transparent 68%),
        radial-gradient(74% 66% at 24% 84%, rgba(var(--secondary-rgb, 34, 211, 238), 0.26) 0%, transparent 64%),
        linear-gradient(162deg, #1B182A 0%, #0D0B16 54%, #06050B 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.42),
        inset 0 -1.5px 4px rgba(var(--rim-rgb, 236, 72, 153), 0.35),
        0 14px 28px -8px rgba(4, 3, 12, 0.85),
        0 0 26px -6px rgba(var(--accent-rgb, 139, 92, 246), 0.56);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      transition:
        transform 220ms cubic-bezier(0.34, 1.48, 0.64, 1),
        border-color 220ms ease,
        box-shadow 260ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    /* Crisp 1px top specular crescent arc */
    .orb-core::before {
      content: "";
      position: absolute;
      inset: 2px 10px auto 10px;
      height: 22px;
      border-radius: 50%;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.26) 0%, transparent 100%);
      pointer-events: none;
    }

    .orb-core:hover {
      transform: scale(1.045);
      border-color: rgba(255, 255, 255, 0.30);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.54),
        inset 0 -1.5px 6px rgba(var(--rim-rgb, 236, 72, 153), 0.48),
        0 16px 32px -8px rgba(4, 3, 12, 0.88),
        0 0 34px -4px rgba(var(--rim-rgb, 236, 72, 153), 0.65);
    }

    .orb-core:active {
      transform: scale(0.93);
    }

    .orb-core:focus-visible {
      box-shadow:
        0 0 0 2.5px #FFFFFF,
        0 0 0 5px rgba(var(--rim-rgb, 236, 72, 153), 0.72),
        0 14px 28px -8px rgba(4, 3, 12, 0.85);
    }

    .stage.is-listening .orb-core {
      border-color: rgba(255, 255, 255, 0.32);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.56),
        inset 0 0 18px rgba(var(--rim-rgb, 236, 72, 153), 0.32),
        0 14px 30px -8px rgba(4, 3, 12, 0.88),
        0 0 38px -2px rgba(var(--rim-rgb, 236, 72, 153), 0.72);
    }

    /* Icon layers inside core */
    .icon-mic,
    .icon-eq {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 220ms ease, transform 280ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .icon-mic {
      opacity: 1;
      transform: scale(1);
      filter: drop-shadow(0 0 10px rgba(var(--rim-rgb, 236, 72, 153), 0.65));
    }

    .stage.is-listening .icon-mic {
      opacity: 0;
      transform: scale(0.72);
      pointer-events: none;
    }

    .icon-eq {
      gap: 3.5px;
      height: 28px;
      opacity: 0;
      transform: scale(0.76);
      pointer-events: none;
    }

    .stage.is-listening .icon-eq {
      opacity: 1;
      transform: scale(1);
    }

    .eq-bar {
      width: 3.2px;
      height: 10px;
      border-radius: 999px;
      background: linear-gradient(180deg, #FFFFFF 0%, rgba(var(--secondary-rgb, 34, 211, 238), 0.92) 100%);
      box-shadow: 0 0 9px rgba(var(--rim-rgb, 236, 72, 153), 0.82);
      will-change: height;
    }

    /* Obsidian Glass Status Capsule */
    .status-pill {
      position: relative;
      height: 30px;
      width: 132px;
      padding: 0 13px;
      border-radius: 999px;
      background: linear-gradient(160deg, #161422 0%, #0B0A12 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 10px 22px -10px rgba(4, 3, 10, 0.65),
        0 4px 16px -6px rgba(var(--accent-rgb, 139, 92, 246), 0.34);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: pointer;
      transition:
        width 360ms cubic-bezier(0.34, 1.32, 0.64, 1),
        border-color 240ms ease,
        box-shadow 260ms ease;
    }

    .stage.is-listening .status-pill {
      width: 256px;
      border-color: rgba(var(--rim-rgb, 236, 72, 153), 0.44);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        0 10px 24px -10px rgba(4, 3, 10, 0.72),
        0 0 22px -6px rgba(var(--rim-rgb, 236, 72, 153), 0.56);
    }

    .pill-idle,
    .pill-live {
      position: absolute;
      inset: 0 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      white-space: nowrap;
      transition: opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pill-idle {
      opacity: 1;
      transform: translateY(0);
      font-size: 11.5px;
      font-weight: 620;
      letter-spacing: 0.01em;
      color: rgba(248, 250, 252, 0.92);
    }

    .stage.is-listening .pill-idle {
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
    }

    .idle-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--dot-c, #EC4899);
      box-shadow: 0 0 8px var(--dot-c, #EC4899);
      animation: dot-breathe 2.2s ease-in-out infinite;
    }

    .pill-live {
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
      justify-content: flex-start;
      font-size: 11px;
    }

    .stage.is-listening .pill-live {
      opacity: 1;
      transform: translateY(0);
    }

    .live-dot {
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--live-dot, #F43F5E);
      box-shadow: 0 0 10px var(--live-glow, rgba(244, 63, 94, 0.85));
      animation: live-blink 0.9s ease-in-out infinite;
    }

    .live-timer {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #FFFFFF;
      flex-shrink: 0;
    }

    .live-sep {
      color: rgba(248, 250, 252, 0.38);
      flex-shrink: 0;
    }

    .live-caption {
      color: rgba(241, 245, 249, 0.86);
      font-size: 11px;
      font-weight: 520;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }

    @keyframes dot-breathe {
      0%, 100% { transform: scale(0.85); opacity: 0.68; }
      50% { transform: scale(1.2); opacity: 1; }
    }

    @keyframes live-blink {
      0%, 100% { transform: scale(0.85); opacity: 0.65; }
      50% { transform: scale(1.28); opacity: 1; }
    }

    /* Bottom 3 High-Saturation Aura Theme Switcher Dots */
    .theme-bar {
      display: inline-flex;
      align-items: center;
      gap: 11px;
      padding: 5px 12px;
      border-radius: 999px;
      background: var(--pg-ipvo-dots-bg, rgba(16, 15, 24, 0.065));
      border: 1px solid var(--pg-ipvo-dots-border, rgba(23, 23, 23, 0.08));
    }

    .theme-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.55),
        0 0 0 1px rgba(0, 0, 0, 0.14);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .theme-dot:hover {
      transform: scale(1.18);
    }

    .theme-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-ipvo-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-ring, #EC4899),
        0 0 12px var(--dot-ring, #EC4899);
    }

    .theme-dot:focus-visible {
      outline: 2px solid var(--dot-ring, #EC4899);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .idle-dot,
      .live-dot {
        animation: none;
      }
      .status-pill,
      .orb-core,
      .orb-ambient,
      .pill-idle,
      .pill-live,
      .icon-mic,
      .icon-eq {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="orb-arena">
      <div class="orb-ambient" aria-hidden="true"></div>
      <canvas class="plasma-canvas" id="plasma-canvas" aria-hidden="true"></canvas>
      <button type="button" class="orb-core" id="orb-core" aria-pressed="false" aria-label="Toggle AI voice listening">
        <span class="icon-mic" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="10.25" y="4.5" width="7.5" height="12.5" rx="3.75" stroke="currentColor" stroke-width="1.9" fill="rgba(255,255,255,0.12)"/>
            <path d="M6.75 13.25C6.75 17.25 10 20.5 14 20.5C18 20.5 21.25 17.25 21.25 13.25" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
            <path d="M14 20.5V23.75M10.75 23.75H17.25" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
            <path d="M22.2 4.2L22.85 6.05L24.7 6.7L22.85 7.35L22.2 9.2L21.55 7.35L19.7 6.7L21.55 6.05L22.2 4.2Z" fill="#FFFFFF"/>
          </svg>
        </span>
        <span class="icon-eq" id="icon-eq" aria-hidden="true">
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
        </span>
      </button>
    </div>

    <div class="status-pill" id="status-pill" role="status" aria-live="polite">
      <span class="pill-idle">
        <span class="idle-dot" aria-hidden="true"></span>
        <span>Tap to Speak</span>
      </span>
      <span class="pill-live">
        <span class="live-dot" aria-hidden="true"></span>
        <span class="live-timer" id="live-timer">00:00.0</span>
        <span class="live-sep" aria-hidden="true">·</span>
        <span class="live-caption" id="live-caption">"Build a glass dock..."</span>
      </span>
    </div>

    <div class="theme-bar" role="radiogroup" aria-label="Plasma aura theme">
      <button type="button" class="theme-dot is-active" role="radio" aria-checked="true" data-theme="nebula" aria-label="Nebula purple-rose aura" style="background:linear-gradient(135deg,#22D3EE 0%,#8B5CF6 48%,#EC4899 100%);--dot-ring:#EC4899"></button>
      <button type="button" class="theme-dot" role="radio" aria-checked="false" data-theme="cyan" aria-label="Cyber Cyan aura" style="background:linear-gradient(135deg,#67E8F9 0%,#06B6D4 50%,#3B82F6 100%);--dot-ring:#22D3EE"></button>
      <button type="button" class="theme-dot" role="radio" aria-checked="false" data-theme="solar" aria-label="Solar Flare aura" style="background:linear-gradient(135deg,#FACC15 0%,#F97316 52%,#F43F5E 100%);--dot-ring:#F97316"></button>
    </div>
  </div>
`;

export class PgIridescentPlasmaVoiceOrb extends HTMLElement {
  static get observedAttributes() {
    return ['theme', 'listening', 'energy'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._canvas = this.shadowRoot.getElementById('plasma-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._coreBtn = this.shadowRoot.getElementById('orb-core');
    this._statusPill = this.shadowRoot.getElementById('status-pill');
    this._liveTimer = this.shadowRoot.getElementById('live-timer');
    this._liveCaption = this.shadowRoot.getElementById('live-caption');
    this._eqBars = [...this.shadowRoot.querySelectorAll('.eq-bar')];
    this._themeBtns = [...this.shadowRoot.querySelectorAll('.theme-dot')];

    this._theme = 'nebula';
    this._listening = false;
    this._energy = 78;
    this._listenMix = 0;
    this._burst = 0;
    this._phase = 0;
    this._elapsed = 0;
    this._phraseIdx = 0;
    this._raf = 0;
    this._lastTs = 0;
    this._isVisible = true;
    this._observer = null;

    this._sparks = Array.from({ length: 14 }, (_, i) => ({
      angle: (i / 14) * Math.PI * 2,
      speed: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 5) * 0.14),
      radiusOffset: (i % 3) * 5.2,
      size: 1.3 + (i % 3) * 0.65,
      colorIdx: i % 3,
      phase: i * 1.3
    }));

    this._onToggle = this._onToggle.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyThemeTokens();
    this._applyStateClasses();

    this._coreBtn.addEventListener('click', this._onToggle);
    this._statusPill.addEventListener('click', this._onToggle);

    this._themeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = btn.dataset.theme;
        if (next && THEMES[next]) {
          this._setTheme(next, true);
        }
      });
    });

    if (typeof IntersectionObserver !== 'undefined') {
      this._observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          this._isVisible = visible;
          if (visible && !this._raf && !this._prefersReducedMotion()) {
            this._lastTs = 0;
            this._raf = requestAnimationFrame(this._tick);
          } else if (!visible && this._raf) {
            cancelAnimationFrame(this._raf);
            this._raf = 0;
          }
        },
        { threshold: 0.02 }
      );
      this._observer.observe(this);
    }

    this._drawFrame(0);
    if (!this._prefersReducedMotion()) {
      this._lastTs = 0;
      this._raf = requestAnimationFrame(this._tick);
    }
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
    this._coreBtn.removeEventListener('click', this._onToggle);
    this._statusPill.removeEventListener('click', this._onToggle);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._canvas.width = Math.round(FIELD_SIZE * dpr);
    this._canvas.height = Math.round(FIELD_SIZE * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawTheme = String(this.getAttribute('theme') || '').trim().toLowerCase();
    if (THEMES[rawTheme]) {
      this._theme = rawTheme;
    }

    if (this.hasAttribute('listening')) {
      const nextListening = parseBoolAttr(this.getAttribute('listening'));
      if (nextListening !== this._listening) {
        this._setListening(nextListening, false);
      }
    }

    const rawEnergy = parseFloat(this.getAttribute('energy'));
    if (Number.isFinite(rawEnergy)) {
      this._energy = clamp(Math.round(rawEnergy), 30, 100);
    }

    this._applyThemeTokens();
    this._applyStateClasses();
    if (this._prefersReducedMotion()) {
      this._listenMix = this._listening ? 1 : 0;
      this._drawFrame(0);
    }
  }

  reset() {
    this._theme = 'nebula';
    this._listening = false;
    this._energy = 78;
    this._listenMix = 0;
    this._burst = 0;
    this._elapsed = 0;
    this._phraseIdx = 0;
    this._applyThemeTokens();
    this._applyStateClasses();
    this._updateCaption(0);
    this._drawFrame(0);
  }

  _setTheme(themeId, emit = true) {
    if (!THEMES[themeId]) return;
    this._theme = themeId;
    this._applyThemeTokens();
    this._drawFrame(0);
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'theme', value: themeId }
      }));
      this.dispatchEvent(new CustomEvent('pg-voice-change', {
        bubbles: true,
        composed: true,
        detail: { listening: this._listening, theme: this._theme, energy: this._energy }
      }));
    }
  }

  _setListening(nextState, emit = true) {
    const target = Boolean(nextState);
    if (target === this._listening && !emit) return;
    this._listening = target;
    if (target) {
      this._burst = 1;
      this._elapsed = 0;
      this._updateCaption(0);
    } else {
      this._phraseIdx = (this._phraseIdx + 1) % TRANSCRIPTS.length;
    }
    this._applyStateClasses();
    if (this._prefersReducedMotion()) {
      this._listenMix = target ? 1 : 0;
      this._drawFrame(0);
    }
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'listening', value: target }
      }));
      this.dispatchEvent(new CustomEvent('pg-voice-change', {
        bubbles: true,
        composed: true,
        detail: { listening: target, theme: this._theme, energy: this._energy }
      }));
    }
  }

  _onToggle() {
    this._setListening(!this._listening, true);
  }

  _applyThemeTokens() {
    const t = THEMES[this._theme] || THEMES.nebula;
    this._stage.style.setProperty('--rim-rgb', t.rimRgb);
    this._stage.style.setProperty('--accent-rgb', t.accentRgb);
    this._stage.style.setProperty('--secondary-rgb', t.secondaryRgb);
    this._stage.style.setProperty('--dot-c', t.dotColor);
    this._stage.style.setProperty('--live-dot', t.liveDot);
    this._stage.style.setProperty('--live-glow', t.liveGlow);

    for (const btn of this._themeBtns) {
      const active = btn.dataset.theme === this._theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  _applyStateClasses() {
    this._stage.classList.toggle('is-listening', this._listening);
    this._coreBtn.setAttribute('aria-pressed', String(this._listening));
  }

  _updateCaption(elapsedSec) {
    this._liveTimer.textContent = formatTimer(elapsedSec);
    const phrase = TRANSCRIPTS[this._phraseIdx % TRANSCRIPTS.length];
    const charsVisible = Math.max(4, Math.min(phrase.length, Math.floor(4 + elapsedSec * 9.5)));
    const slice = phrase.slice(0, charsVisible);
    const suffix = charsVisible < phrase.length ? '…' : '';
    this._liveCaption.textContent = `"${slice}${suffix}"`;
  }

  _updateEqBars(t, energyFactor) {
    const heights = [0.55, 0.92, 1.0, 0.86, 0.58];
    for (let i = 0; i < this._eqBars.length; i++) {
      const wave = 0.5 + 0.5 * Math.sin(t * (7.2 + i * 1.45) + i * 1.15);
      const secondary = 0.5 + 0.5 * Math.cos(t * (4.8 + i * 0.9) - i * 0.8);
      const level = (wave * 0.65 + secondary * 0.35) * heights[i] * energyFactor;
      const px = Math.round(7 + level * 19);
      this._eqBars[i].style.height = `${px}px`;
    }
  }

  _tick(ts) {
    if (!this._isVisible) {
      this._raf = 0;
      return;
    }
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.05) : 0.016;
    this._lastTs = ts;

    const targetMix = this._listening ? 1 : 0;
    const ease = 1 - Math.exp(-8.5 * dt);
    this._listenMix += (targetMix - this._listenMix) * ease;
    this._burst *= Math.exp(-5.2 * dt);

    const energyFactor = this._energy / 100;
    const speedScale = (0.75 + energyFactor * 0.7) * (1 + this._listenMix * 1.85 + this._burst * 1.4);
    this._phase += dt * speedScale;

    if (this._listening) {
      this._elapsed += dt;
      this._updateCaption(this._elapsed);
      this._updateEqBars(this._phase, 0.55 + energyFactor * 0.55);
    }

    this._drawFrame(dt);
    this._raf = requestAnimationFrame(this._tick);
  }

  _tracePlasmaRing(ctx, baseR, t, ringIdx, energyFactor) {
    const points = 72;
    const dir = ringIdx === 1 ? -1 : 1;
    const spin = t * (0.85 + ringIdx * 0.24) * dir + ringIdx * 2.094;
    const idleAmp = (2.8 + ringIdx * 0.8) * (0.65 + energyFactor * 0.55);
    const listenAmp = (7.2 + ringIdx * 1.5) * (0.6 + energyFactor * 0.68);
    const amp = idleAmp + (listenAmp - idleAmp) * this._listenMix + this._burst * 5.5;

    const xs = new Float32Array(points);
    const ys = new Float32Array(points);

    for (let i = 0; i < points; i++) {
      const a = (i / points) * Math.PI * 2;
      const w2 = Math.sin(2 * a + spin * 1.15) * (amp * 0.58);
      const w3 = Math.sin(3 * a - spin * 1.65 + ringIdx * 1.7) * (amp * 0.44);
      const w5 = Math.cos(5 * a + spin * 2.35 - ringIdx * 0.9) * (amp * (0.14 + 0.34 * this._listenMix));
      const w7 = Math.sin(7 * a - spin * 3.1 + ringIdx * 2.1) * (amp * 0.20 * this._listenMix);
      const r = baseR + w2 + w3 + w5 + w7;
      xs[i] = FIELD_CX + Math.cos(a) * r;
      ys[i] = FIELD_CY + Math.sin(a) * r;
    }

    ctx.beginPath();
    const startX = (xs[points - 1] + xs[0]) * 0.5;
    const startY = (ys[points - 1] + ys[0]) * 0.5;
    ctx.moveTo(startX, startY);
    for (let i = 0; i < points; i++) {
      const next = (i + 1) % points;
      const midX = (xs[i] + xs[next]) * 0.5;
      const midY = (ys[i] + ys[next]) * 0.5;
      ctx.quadraticCurveTo(xs[i], ys[i], midX, midY);
    }
    ctx.closePath();
  }

  _drawFrame() {
    const ctx = this._ctx;
    const theme = THEMES[this._theme] || THEMES.nebula;
    const energyFactor = this._energy / 100;
    const t = this._phase;

    ctx.clearRect(0, 0, FIELD_SIZE, FIELD_SIZE);

    // 1. Deep contrast-locked volumetric obsidian corona so plasma glows vividly in light & dark themes
    const coronaR = 76 + this._listenMix * 11 + this._burst * 4;
    const corona = ctx.createRadialGradient(FIELD_CX, FIELD_CY, 34, FIELD_CX, FIELD_CY, coronaR);
    corona.addColorStop(0, theme.coronaInner);
    corona.addColorStop(0.56, theme.coronaMid);
    corona.addColorStop(0.80, theme.coronaOuter);
    corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(FIELD_CX, FIELD_CY, coronaR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Three interwoven high-saturation plasma light ribbons
    const baseRadii = [54.5, 58.0, 61.5];
    const expansion = this._listenMix * 10.5 + this._burst * 4.5;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (let i = 0; i < 3; i++) {
      const r = baseRadii[i] + expansion + Math.sin(t * 1.4 + i * 2.1) * (1.8 + this._listenMix * 2.2);
      const color = theme.rings[i];
      const coreColor = theme.cores[i];

      // Outer wide volumetric plasma aura
      this._tracePlasmaRing(ctx, r, t, i, energyFactor);
      ctx.save();
      ctx.globalAlpha = 0.34 + energyFactor * 0.22 + this._listenMix * 0.16;
      ctx.strokeStyle = color;
      ctx.lineWidth = 10.5 + this._listenMix * 3.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 16 + energyFactor * 8;
      ctx.stroke();
      ctx.restore();

      // Primary vivid high-saturation plasma ribbon
      this._tracePlasmaRing(ctx, r, t, i, energyFactor);
      ctx.save();
      ctx.globalAlpha = 0.88 + this._listenMix * 0.12;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5 + this._listenMix * 0.8;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();

      // Specular incandescent filament core
      this._tracePlasmaRing(ctx, r, t, i, energyFactor);
      ctx.save();
      ctx.globalAlpha = 0.72 + energyFactor * 0.22;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Orbiting ionized plasma micro-sparks
    for (let i = 0; i < this._sparks.length; i++) {
      const sp = this._sparks[i];
      const a = sp.angle + t * sp.speed * (1 + this._listenMix * 1.2);
      const radialWave = Math.sin(t * 2.6 + sp.phase) * (3 + this._listenMix * 5);
      const r = 56 + sp.radiusOffset + expansion * 0.95 + radialWave;
      const x = FIELD_CX + Math.cos(a) * r;
      const y = FIELD_CY + Math.sin(a) * r;
      const alpha = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4 + sp.phase))) * (0.62 + this._listenMix * 0.38);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme.cores[sp.colorIdx];
      ctx.shadowColor = theme.rings[sp.colorIdx];
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, sp.size * (0.9 + this._listenMix * 0.28), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}

if (!customElements.get('pg-iridescent-plasma-voice-orb')) {
  customElements.define('pg-iridescent-plasma-voice-orb', PgIridescentPlasmaVoiceOrb);
}
