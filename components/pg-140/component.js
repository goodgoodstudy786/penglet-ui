const WAVE_W = 180;
const WAVE_H = 54;
const BAR_COUNT = 28;
const DURATION_SEC = 200; // 03:20

// Sculpted musical envelope for 28 bars
const BASE_BARS = [
  0.32, 0.48, 0.40, 0.64, 0.82, 0.58, 0.72, 0.94, 0.76, 0.52,
  0.68, 0.88, 0.98, 0.80, 0.62, 0.74, 0.90, 0.66, 0.50, 0.78,
  0.86, 0.60, 0.46, 0.68, 0.56, 0.42, 0.52, 0.34
];

const THEMES = {
  neon: {
    id: 'neon',
    label: 'Neon Pulse',
    barStart: '#8B5CF6',
    barMid: '#EC4899',
    barEnd: '#FB7185',
    glowColor: '#EC4899',
    rgb: '236, 72, 153',
    secRgb: '139, 92, 246',
    coverGrad: 'linear-gradient(135deg, #22D3EE 0%, #8B5CF6 48%, #EC4899 100%)',
    coverSheen: 'conic-gradient(from 0deg, rgba(255,255,255,0.42) 0deg, rgba(34,211,238,0.45) 95deg, rgba(236,72,153,0.42) 210deg, rgba(255,255,255,0.42) 360deg)'
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald Drift',
    barStart: '#06B6D4',
    barMid: '#10B981',
    barEnd: '#6EE7B7',
    glowColor: '#10B981',
    rgb: '16, 185, 129',
    secRgb: '6, 182, 212',
    coverGrad: 'linear-gradient(135deg, #06B6D4 0%, #10B981 52%, #6EE7B7 100%)',
    coverSheen: 'conic-gradient(from 0deg, rgba(255,255,255,0.42) 0deg, rgba(103,232,249,0.45) 110deg, rgba(16,185,129,0.45) 220deg, rgba(255,255,255,0.42) 360deg)'
  },
  solar: {
    id: 'solar',
    label: 'Solar Synth',
    barStart: '#FACC15',
    barMid: '#F97316',
    barEnd: '#F43F5E',
    glowColor: '#F97316',
    rgb: '249, 115, 22',
    secRgb: '244, 63, 94',
    coverGrad: 'linear-gradient(135deg, #FDE047 0%, #F97316 50%, #F43F5E 100%)',
    coverSheen: 'conic-gradient(from 0deg, rgba(255,255,255,0.45) 0deg, rgba(250,204,21,0.45) 110deg, rgba(244,63,94,0.45) 230deg, rgba(255,255,255,0.45) 360deg)'
  }
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function parseBoolAttr(val) {
  if (val === null || val === undefined) return false;
  const s = String(val).trim().toLowerCase();
  return s === '' || s === 'true' || s === '1' || s === 'yes';
}

function formatTime(sec) {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
      height: 196px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 15px;
    }

    .card-wrap {
      position: relative;
      width: 296px;
      height: 142px;
    }

    /* Colored ambient neon shadow cast beneath player */
    .card-aura {
      position: absolute;
      left: 16px;
      right: 14px;
      bottom: -14px;
      height: 38px;
      border-radius: 50%;
      background:
        radial-gradient(
          ellipse at 28% 50%,
          rgba(var(--sec-rgb, 139, 92, 246), 0.54) 0%,
          transparent 66%
        ),
        radial-gradient(
          ellipse at 72% 50%,
          rgba(var(--hue-rgb, 236, 72, 153), 0.56) 0%,
          transparent 68%
        );
      filter: blur(17px);
      pointer-events: none;
      transition: background 280ms ease;
    }

    /* 296x142px Obsidian Luminous Glass Audio Capsule (r=26px) */
    .card {
      position: relative;
      width: 296px;
      height: 142px;
      padding: 16px;
      border-radius: 26px;
      background:
        radial-gradient(88% 92% at 96% 96%, rgba(var(--hue-rgb, 236, 72, 153), 0.42) 0%, rgba(var(--sec-rgb, 139, 92, 246), 0.14) 44%, transparent 76%),
        radial-gradient(76% 80% at 8% 14%, rgba(var(--sec-rgb, 139, 92, 246), 0.30) 0%, transparent 66%),
        linear-gradient(156deg, #151322 0%, #0B0A13 56%, #07060C 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.20),
        inset -1px -1px 0 rgba(var(--hue-rgb, 236, 72, 153), 0.34),
        0 20px 36px -16px rgba(4, 3, 12, 0.76),
        0 8px 26px -10px rgba(var(--hue-rgb, 236, 72, 153), 0.36);
      display: flex;
      align-items: center;
      gap: 14px;
      overflow: hidden;
      color: #FFFFFF;
      transition: box-shadow 260ms ease;
    }

    /* Left Holographic Aurora Cover + Floating Play/Pause Key */
    .cover-wrap {
      position: relative;
      width: 76px;
      height: 76px;
      border-radius: 18px;
      flex-shrink: 0;
      overflow: hidden;
      background: var(--cover-grad);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.48),
        0 10px 22px -6px rgba(var(--hue-rgb, 236, 72, 153), 0.62);
    }

    .cover-sheen {
      position: absolute;
      inset: -35%;
      background: var(--cover-sheen);
      mix-blend-mode: screen;
      opacity: 0.72;
      animation: cover-spin 7.5s linear infinite;
      animation-play-state: paused;
      pointer-events: none;
    }

    .stage.is-playing .cover-sheen {
      animation-play-state: running;
    }

    @keyframes cover-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Subtle dark geometric rings etched over cover */
    .cover-rings {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 50% 50%, transparent 18px, rgba(0, 0, 0, 0.14) 19px, transparent 20px),
        radial-gradient(circle at 50% 50%, transparent 29px, rgba(255, 255, 255, 0.16) 30px, transparent 31px);
      pointer-events: none;
    }

    .play-btn {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      z-index: 3;
      appearance: none;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.34);
      background: rgba(10, 9, 18, 0.62);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.36),
        0 6px 16px rgba(0, 0, 0, 0.45);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .play-btn:hover {
      transform: translate(-50%, -50%) scale(1.08);
      background: rgba(10, 9, 18, 0.78);
    }

    .play-btn:active {
      transform: translate(-50%, -50%) scale(0.92);
    }

    .play-btn:focus-visible {
      box-shadow:
        0 0 0 2.5px #FFFFFF,
        0 6px 16px rgba(0, 0, 0, 0.45);
    }

    .icon-play,
    .icon-pause {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 160ms ease, transform 200ms ease;
    }

    .icon-play {
      padding-left: 2px;
      opacity: 1;
      transform: scale(1);
    }

    .icon-pause {
      opacity: 0;
      transform: scale(0.75);
    }

    .stage.is-playing .icon-play {
      opacity: 0;
      transform: scale(0.75);
    }

    .stage.is-playing .icon-pause {
      opacity: 1;
      transform: scale(1);
    }

    /* Right Track Info + 28-Bar Scrubbable Neon Waveform */
    .right-col {
      position: relative;
      z-index: 3;
      flex: 1;
      min-width: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4px 0 2px;
    }

    .meta-top {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .track-title {
      font-size: 13px;
      font-weight: 660;
      letter-spacing: -0.015em;
      color: #FFFFFF;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .live-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
      background: rgba(var(--hue-rgb, 236, 72, 153), 0.95);
      box-shadow: 0 0 9px rgba(var(--hue-rgb, 236, 72, 153), 0.9);
      opacity: 0.35;
      transition: opacity 200ms ease;
    }

    .stage.is-playing .live-dot {
      opacity: 1;
      animation: pulse-dot 1.2s ease-in-out infinite;
    }

    @keyframes pulse-dot {
      0%, 100% { transform: scale(0.88); opacity: 0.72; }
      50% { transform: scale(1.26); opacity: 1; }
    }

    .time-readout {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 620;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.01em;
      color: rgba(226, 232, 240, 0.56);
    }

    .time-readout strong {
      color: #FFFFFF;
      font-weight: 720;
    }

    /* Interactive 28-bar Canvas Waveform Scrubber */
    .wave-wrap {
      position: relative;
      width: 180px;
      height: 54px;
      touch-action: none;
    }

    .wave-canvas {
      display: block;
      width: 180px;
      height: 54px;
      cursor: pointer;
      outline: none;
    }

    .wave-canvas:focus-visible {
      outline: 1.5px solid rgba(255, 255, 255, 0.72);
      outline-offset: 2px;
      border-radius: 6px;
    }

    /* Bottom 3 High-Saturation Audio-Light Theme Capsules */
    .theme-rail {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: var(--pg-nwap-rail-bg, rgba(16, 15, 24, 0.06));
      border: 1px solid var(--pg-nwap-rail-border, rgba(23, 23, 23, 0.09));
    }

    .theme-pill {
      appearance: none;
      border: 0;
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-nwap-pill-fg, #525252);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      transition: background-color 200ms ease, color 200ms ease, box-shadow 200ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .theme-pill:hover {
      color: var(--pg-nwap-pill-hover-fg, #171717);
    }

    .theme-pill:active {
      transform: scale(0.95);
    }

    .theme-pill.is-active {
      background: var(--pg-nwap-pill-active-bg, #14131B);
      color: var(--pg-nwap-pill-active-fg, #FFFFFF);
      box-shadow:
        0 3px 10px -4px rgba(0, 0, 0, 0.45),
        0 0 0 1px rgba(255, 255, 255, 0.12) inset;
    }

    .theme-pill:focus-visible {
      outline: 2px solid var(--pill-c, #EC4899);
      outline-offset: 2px;
    }

    .pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      box-shadow: 0 0 7px var(--pill-c, #EC4899);
    }

    @media (prefers-reduced-motion: reduce) {
      .cover-sheen,
      .live-dot {
        animation: none !important;
      }
      .play-btn,
      .theme-pill {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage is-playing" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="cover-wrap">
          <div class="cover-sheen" aria-hidden="true"></div>
          <div class="cover-rings" aria-hidden="true"></div>
          <button type="button" class="play-btn" id="play-btn" aria-pressed="true" aria-label="Pause audio">
            <span class="icon-play" aria-hidden="true">
              <svg width="13" height="14" viewBox="0 0 13 14" fill="none">
                <path d="M2.2 1.8L11.5 7L2.2 12.2V1.8Z" fill="currentColor"/>
              </svg>
            </span>
            <span class="icon-pause" aria-hidden="true">
              <svg width="12" height="13" viewBox="0 0 12 13" fill="none">
                <rect x="2" y="1.6" width="2.8" height="9.8" rx="1.2" fill="currentColor"/>
                <rect x="7.2" y="1.6" width="2.8" height="9.8" rx="1.2" fill="currentColor"/>
              </svg>
            </span>
          </button>
        </div>

        <div class="right-col">
          <div class="meta-top">
            <div class="title-row">
              <span class="track-title">Aurora Synth · AI</span>
              <span class="live-dot" aria-hidden="true"></span>
            </div>
            <div class="time-readout" aria-live="off">
              <strong id="time-cur">01:18</strong> / 03:20
            </div>
          </div>

          <div class="wave-wrap">
            <canvas class="wave-canvas slider-track" id="wave-canvas" role="slider" tabindex="0" aria-label="Audio playback progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="39"></canvas>
          </div>
        </div>
      </div>
    </div>

    <div class="theme-rail" role="radiogroup" aria-label="Audio light theme">
      <button type="button" class="theme-pill is-active" role="radio" aria-checked="true" data-theme="neon" style="--pill-c:#EC4899">
        <span class="pill-dot" style="background:linear-gradient(135deg,#8B5CF6,#EC4899)"></span>
        <span>Neon Pulse</span>
      </button>
      <button type="button" class="theme-pill" role="radio" aria-checked="false" data-theme="emerald" style="--pill-c:#10B981">
        <span class="pill-dot" style="background:linear-gradient(135deg,#06B6D4,#10B981)"></span>
        <span>Emerald Drift</span>
      </button>
      <button type="button" class="theme-pill" role="radio" aria-checked="false" data-theme="solar" style="--pill-c:#F97316">
        <span class="pill-dot" style="background:linear-gradient(135deg,#FACC15,#F97316,#F43F5E)"></span>
        <span>Solar Synth</span>
      </button>
    </div>
  </div>
`;

export class PgNeonWaveformAudioPill extends HTMLElement {
  static get observedAttributes() {
    return ['playing', 'theme', 'progress'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._playBtn = this.shadowRoot.getElementById('play-btn');
    this._timeCur = this.shadowRoot.getElementById('time-cur');
    this._canvas = this.shadowRoot.getElementById('wave-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._themeBtns = [...this.shadowRoot.querySelectorAll('.theme-pill')];

    this._playing = true;
    this._theme = 'neon';
    this._progress = 39; // 39% of 200s = 78s = 01:18
    this._playMix = 1;
    this._phase = 0;
    this._scrubbing = false;
    this._lastReportedPct = 39;
    this._raf = 0;
    this._lastTs = 0;
    this._isVisible = true;
    this._observer = null;

    this._onTogglePlay = this._onTogglePlay.bind(this);
    this._onWaveDown = this._onWaveDown.bind(this);
    this._onWaveMove = this._onWaveMove.bind(this);
    this._onWaveUp = this._onWaveUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyTokens();
    this._updateReadout();
    this._drawBars();

    this._playBtn.addEventListener('click', this._onTogglePlay);
    this._canvas.addEventListener('pointerdown', this._onWaveDown);
    this._canvas.addEventListener('keydown', this._onKeyDown);

    this._themeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = btn.dataset.theme;
        if (t && THEMES[t]) {
          this._setTheme(t, true);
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
    this._playBtn.removeEventListener('click', this._onTogglePlay);
    this._canvas.removeEventListener('pointerdown', this._onWaveDown);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onWaveMove);
    window.removeEventListener('pointerup', this._onWaveUp);
    window.removeEventListener('pointercancel', this._onWaveUp);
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
    this._canvas.width = Math.round(WAVE_W * dpr);
    this._canvas.height = Math.round(WAVE_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawTheme = String(this.getAttribute('theme') || '').trim().toLowerCase();
    if (THEMES[rawTheme]) {
      this._theme = rawTheme;
    }

    if (this.hasAttribute('playing')) {
      this._playing = parseBoolAttr(this.getAttribute('playing'));
    }

    const rawProg = parseFloat(this.getAttribute('progress'));
    if (Number.isFinite(rawProg)) {
      const clamped = clamp(rawProg, 0, 100);
      if (Math.abs(clamped - this._progress) >= 0.5) {
        this._progress = clamped;
        this._lastReportedPct = Math.round(clamped);
      }
    }

    this._applyTokens();
    this._updateReadout();
    this._drawBars();
  }

  reset() {
    this._playing = true;
    this._theme = 'neon';
    this._progress = 39;
    this._lastReportedPct = 39;
    this._playMix = 1;
    this._applyTokens();
    this._updateReadout();
    this._drawBars();
  }

  _onTogglePlay() {
    this._playing = !this._playing;
    this._applyTokens();
    if (this._prefersReducedMotion()) {
      this._playMix = this._playing ? 1 : 0;
      this._drawBars();
    }
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'playing', value: this._playing }
    }));
    this._emitAudioChange();
  }

  _setTheme(themeId, emit = true) {
    if (!THEMES[themeId]) return;
    this._theme = themeId;
    this._applyTokens();
    this._drawBars();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'theme', value: themeId }
      }));
      this._emitAudioChange();
    }
  }

  _clientXToProgress(clientX) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width) return this._progress;
    return clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
  }

  _setProgress(pct, emit = true) {
    const clamped = clamp(pct, 0, 100);
    this._progress = clamped;
    this._updateReadout();
    this._drawBars();
    const rounded = Math.round(clamped);
    if (emit && rounded !== this._lastReportedPct) {
      this._lastReportedPct = rounded;
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'progress', value: rounded }
      }));
      this._emitAudioChange();
    }
  }

  _onWaveDown(e) {
    e.preventDefault();
    this._scrubbing = true;
    this._setProgress(this._clientXToProgress(e.clientX), true);
    window.addEventListener('pointermove', this._onWaveMove);
    window.addEventListener('pointerup', this._onWaveUp);
    window.addEventListener('pointercancel', this._onWaveUp);
  }

  _onWaveMove(e) {
    if (!this._scrubbing) return;
    this._setProgress(this._clientXToProgress(e.clientX), true);
  }

  _onWaveUp() {
    this._scrubbing = false;
    window.removeEventListener('pointermove', this._onWaveMove);
    window.removeEventListener('pointerup', this._onWaveUp);
    window.removeEventListener('pointercancel', this._onWaveUp);
  }

  _onKeyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this._setProgress(this._progress + 4, true);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this._setProgress(this._progress - 4, true);
    } else if (e.key === ' ') {
      e.preventDefault();
      this._onTogglePlay();
    }
  }

  _emitAudioChange() {
    this.dispatchEvent(new CustomEvent('pg-audio-change', {
      bubbles: true,
      composed: true,
      detail: {
        playing: this._playing,
        theme: this._theme,
        progress: Math.round(this._progress)
      }
    }));
  }

  _applyTokens() {
    const t = THEMES[this._theme] || THEMES.neon;
    this._stage.style.setProperty('--hue-rgb', t.rgb);
    this._stage.style.setProperty('--sec-rgb', t.secRgb);
    this._stage.style.setProperty('--cover-grad', t.coverGrad);
    this._stage.style.setProperty('--cover-sheen', t.coverSheen);
    this._stage.classList.toggle('is-playing', this._playing);
    this._playBtn.setAttribute('aria-pressed', String(this._playing));
    this._playBtn.setAttribute('aria-label', this._playing ? 'Pause audio' : 'Play audio');

    this._themeBtns.forEach((btn) => {
      const active = btn.dataset.theme === this._theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _updateReadout() {
    const sec = (this._progress / 100) * DURATION_SEC;
    this._timeCur.textContent = formatTime(sec);
    this._canvas.setAttribute('aria-valuenow', String(Math.round(this._progress)));
  }

  _tick(ts) {
    if (!this._isVisible) {
      this._raf = 0;
      return;
    }
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.05) : 0.016;
    this._lastTs = ts;

    const targetMix = this._playing ? 1 : 0;
    this._playMix += (targetMix - this._playMix) * (1 - Math.exp(-8 * dt));

    if (this._playing && !this._scrubbing) {
      this._phase += dt * 4.4;
      this._progress += (dt / DURATION_SEC) * 100;
      if (this._progress >= 100) this._progress = 0;
      this._updateReadout();
    } else if (this._playMix > 0.01) {
      this._phase += dt * 1.4 * this._playMix;
    }

    this._drawBars();
    this._raf = requestAnimationFrame(this._tick);
  }

  _drawBars() {
    const ctx = this._ctx;
    const t = THEMES[this._theme] || THEMES.neon;
    ctx.clearRect(0, 0, WAVE_W, WAVE_H);

    const step = WAVE_W / BAR_COUNT;
    const barW = 3.6;
    const maxBarH = WAVE_H - 12;
    const midY = WAVE_H * 0.5;
    const playheadF = (this._progress / 100) * BAR_COUNT;

    // Horizontal vivid neon gradient for played spectrum bars
    const activeGrad = ctx.createLinearGradient(0, 0, WAVE_W, 0);
    activeGrad.addColorStop(0, t.barStart);
    activeGrad.addColorStop(0.55, t.barMid);
    activeGrad.addColorStop(1, t.barEnd);

    for (let i = 0; i < BAR_COUNT; i++) {
      const base = BASE_BARS[i % BASE_BARS.length];
      const played = i < playheadF;
      const distToHead = Math.abs(i + 0.5 - playheadF);
      const isHead = distToHead < 0.85;

      // Rhythmic acoustic pulse while playing
      const waveA = Math.sin(this._phase * 1.35 + i * 0.52) * 0.16;
      const waveB = Math.cos(this._phase * 2.15 - i * 0.85) * 0.10;
      const headBoost = isHead ? 0.14 : 0;
      const mod = (played ? (waveA + waveB) : (waveA * 0.25)) * this._playMix;
      const level = clamp(base + mod + headBoost * this._playMix, 0.16, 1);

      const h = Math.max(6, level * maxBarH);
      const x = i * step + (step - barW) * 0.5;
      const y = midY - h * 0.5;
      const r = barW * 0.5;

      if (played) {
        ctx.save();
        ctx.fillStyle = isHead ? '#FFFFFF' : activeGrad;
        ctx.shadowColor = isHead ? '#FFFFFF' : t.glowColor;
        ctx.shadowBlur = isHead ? 12 : 8;
        this._roundRect(ctx, x, y, barW, h, r);
        ctx.fill();

        // Crisp subtle top specular core on played bars
        if (!isHead) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
          this._roundRect(ctx, x + 0.7, y + 1, barW - 1.4, Math.min(h * 0.34, 8), 1);
          ctx.fill();
        }
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        this._roundRect(ctx, x, y, barW, h, r);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
        this._roundRect(ctx, x + 0.7, y + 0.8, barW - 1.4, 3, 1);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}

if (!customElements.get('pg-neon-waveform-audio-pill')) {
  customElements.define('pg-neon-waveform-audio-pill', PgNeonWaveformAudioPill);
}
