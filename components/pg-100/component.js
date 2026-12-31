const EQ_W = 28;
const EQ_H = 22;
const EQ_COLORS = ['#FF6B4A', '#F59E0B', '#FDE68A', '#34D399', '#38BDF8'];
const CYCLE_MODES = ['music', 'timer', 'done', 'idle'];
const AUTO_CYCLE_MS = 2800;
const TIMER_TOTAL = 5 * 60;
const TIMER_INITIAL = 4 * 60 + 59;

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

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
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
      width: 100%;
      padding: 16px 6px 10px;
      background: transparent;
      border: 0;
      box-shadow: none;
      user-select: none;
      -webkit-user-select: none;
    }

    .island-slot {
      height: 70px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .island {
      position: relative;
      width: 256px;
      height: 58px;
      border-radius: 29px;
      background: #0B0B0E;
      color: #F6F7FA;
      overflow: hidden;
      box-shadow: var(
        --pg-opd-shadow,
        inset 0 1px 0 rgba(255, 255, 255, 0.14),
        0 12px 26px -6px rgba(11, 11, 14, 0.38),
        0 24px 48px -14px rgba(11, 11, 14, 0.28)
      );
      --prism-deg: 35deg;
      transition:
        width 340ms cubic-bezier(0.34, 1.36, 0.64, 1),
        height 340ms cubic-bezier(0.34, 1.36, 0.64, 1),
        border-radius 340ms cubic-bezier(0.34, 1.36, 0.64, 1);
    }

    .stage[data-mode='idle'] .island {
      width: 124px;
      height: 36px;
      border-radius: 18px;
    }

    .stage[data-mode='music'] .island {
      width: 256px;
      height: 58px;
      border-radius: 29px;
    }

    .stage[data-mode='timer'] .island {
      width: 228px;
      height: 48px;
      border-radius: 24px;
    }

    .stage[data-mode='done'] .island {
      width: 268px;
      height: 64px;
      border-radius: 32px;
    }

    .prism-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1.5px;
      pointer-events: none;
      z-index: 6;
      background: conic-gradient(
        from var(--prism-deg),
        rgba(255, 255, 255, 0.07) 0deg,
        rgba(255, 255, 255, 0.08) 210deg,
        rgba(125, 211, 252, 0.58) 248deg,
        rgba(255, 255, 255, 0.88) 272deg,
        rgba(253, 230, 138, 0.64) 296deg,
        rgba(253, 164, 175, 0.48) 320deg,
        rgba(196, 181, 253, 0.42) 340deg,
        rgba(255, 255, 255, 0.07) 360deg
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      transition: opacity 220ms ease;
    }

    .stage[data-prism='false'] .prism-rim {
      opacity: 0;
    }

    .static-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      border: 1px solid rgba(255, 255, 255, 0.11);
      pointer-events: none;
      z-index: 5;
    }

    .pane {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      opacity: 0;
      filter: blur(3px);
      transform: scale(0.95);
      pointer-events: none;
      transition:
        opacity 180ms ease,
        filter 180ms ease,
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-mode='idle'] .pane-idle,
    .stage[data-mode='music'] .pane-music,
    .stage[data-mode='timer'] .pane-timer,
    .stage[data-mode='done'] .pane-done {
      opacity: 1;
      filter: blur(0px);
      transform: scale(1);
      pointer-events: auto;
    }

    /* Idle mode */
    .pane-idle {
      padding: 0 14px;
    }

    .camera-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #2A3142 0%, #101219 65%, #07070A 100%);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .idle-pulse {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #E2E8F0;
      box-shadow: 0 0 8px rgba(186, 230, 253, 0.85);
      animation: idle-breathe 2200ms ease-in-out infinite;
    }

    @keyframes idle-breathe {
      0%, 100% { opacity: 0.92; transform: scale(1); }
      50% { opacity: 0.36; transform: scale(0.8); }
    }

    /* Music mode */
    .pane-music {
      padding: 0 16px 0 12px;
      gap: 11px;
      cursor: pointer;
    }

    .music-toggle {
      appearance: none;
      width: 100%;
      height: 100%;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 0;
      cursor: pointer;
      text-align: left;
    }

    .music-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .album-cover {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 9px;
      flex-shrink: 0;
      background: linear-gradient(135deg, #FF5E3A 0%, #FF8C42 52%, #FDE68A 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.55),
        0 4px 12px -2px rgba(255, 94, 58, 0.45);
      display: grid;
      place-items: center;
      overflow: hidden;
    }

    .album-cover::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.38) 0%, transparent 55%);
    }

    .cover-disc {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: rgba(11, 11, 14, 0.22);
      border: 1.5px solid rgba(255, 255, 255, 0.78);
    }

    .track-meta {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }

    .track-title {
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #FFFFFF;
      line-height: 1.15;
    }

    .track-artist {
      font-size: 0.6875rem;
      color: rgba(255, 255, 255, 0.52);
      line-height: 1.15;
    }

    .eq-canvas {
      width: 28px;
      height: 22px;
      display: block;
      flex-shrink: 0;
    }

    /* Timer mode */
    .pane-timer {
      padding: 0 16px 0 13px;
      gap: 10px;
    }

    .timer-left {
      display: flex;
      align-items: center;
      gap: 9px;
    }

    .timer-ring-svg {
      width: 24px;
      height: 24px;
      transform: rotate(-90deg);
      display: block;
      flex-shrink: 0;
    }

    .t-track {
      fill: none;
      stroke: rgba(250, 204, 21, 0.2);
      stroke-width: 2.2;
    }

    .t-prog {
      fill: none;
      stroke: #FACC15;
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-dasharray: 56.55;
      stroke-dashoffset: 0;
      transition: stroke-dashoffset 450ms ease;
    }

    .timer-label {
      font-size: 0.78125rem;
      font-weight: 560;
      color: rgba(255, 255, 255, 0.78);
    }

    .timer-clock {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 1.0625rem;
      font-weight: 640;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: #FDE047;
    }

    /* Done mode */
    .pane-done {
      padding: 0 12px 0 14px;
      gap: 10px;
    }

    .done-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .done-badge {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: rgba(16, 185, 129, 0.2);
      border: 1px solid rgba(52, 211, 153, 0.45);
      color: #34D399;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .done-check {
      width: 15px;
      height: 15px;
      display: block;
    }

    .done-copy {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .done-title {
      font-size: 0.78125rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #FFFFFF;
      white-space: nowrap;
    }

    .done-sub {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.46);
    }

    .open-btn {
      appearance: none;
      height: 30px;
      padding: 0 13px;
      border-radius: 999px;
      border: 0;
      background: #FFFFFF;
      color: #0B0B0E;
      font: inherit;
      font-size: 0.71875rem;
      font-weight: 640;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 140ms cubic-bezier(0.34, 1.5, 0.64, 1), background 160ms ease, color 160ms ease;
    }

    .open-btn:hover {
      background: #F1F5F9;
    }

    .open-btn:active {
      transform: scale(0.92);
    }

    .open-btn[data-opened='true'] {
      background: #34D399;
      color: #06281E;
    }

    /* Bottom minimalist stage-adaptive controls */
    .controls-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .mode-bar {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-opd-bar-bg, rgba(23, 23, 23, 0.055));
      border: 1px solid var(--pg-opd-bar-border, rgba(23, 23, 23, 0.08));
    }

    .mode-btn {
      appearance: none;
      height: 24px;
      padding: 0 10px;
      border-radius: 999px;
      border: 0;
      background: transparent;
      color: var(--pg-opd-muted, #6E6D68);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 560;
      cursor: pointer;
      transition:
        background 180ms ease,
        color 180ms ease,
        transform 130ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .mode-btn:hover {
      color: var(--pg-opd-ink, #171819);
    }

    .mode-btn[aria-pressed='true'] {
      background: var(--pg-opd-active-bg, #171819);
      color: var(--pg-opd-active-fg, #FAFAF8);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.14);
    }

    .mode-btn:active {
      transform: scale(0.93);
    }

    .sound-btn {
      appearance: none;
      width: 28px;
      height: 28px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-opd-bar-border, rgba(23, 23, 23, 0.08));
      background: var(--pg-opd-bar-bg, rgba(23, 23, 23, 0.055));
      color: var(--pg-opd-muted, #6E6D68);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, background 150ms ease, transform 130ms ease;
    }

    .sound-btn:hover {
      color: var(--pg-opd-ink, #171819);
    }

    .sound-btn[data-sound='true'] {
      background: var(--pg-opd-active-bg, #171819);
      color: var(--pg-opd-active-fg, #FAFAF8);
      border-color: transparent;
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='false'] .icon-on { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }

    .mode-btn:focus-visible,
    .sound-btn:focus-visible,
    .open-btn:focus-visible,
    .music-toggle:focus-visible {
      outline: 1.5px solid var(--pg-opd-ink, #171819);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .island,
      .pane,
      .prism-rim,
      .mode-btn,
      .open-btn,
      .sound-btn {
        transition-duration: 0.01ms !important;
      }
      .idle-pulse {
        animation: none !important;
      }
    }
  </style>

  <div class='stage' data-mode='music' data-prism='true'>
    <div class='island-slot'>
      <div class='island' role='region' aria-label='Optical Prism Dynamic Island'>
        <div class='pane pane-idle'>
          <span class='camera-dot' aria-hidden='true'></span>
          <span class='idle-pulse' aria-hidden='true'></span>
        </div>

        <div class='pane pane-music'>
          <button class='music-toggle' type='button' aria-label='Toggle music playback' aria-pressed='true'>
            <span class='music-left'>
              <span class='album-cover' aria-hidden='true'>
                <span class='cover-disc'></span>
              </span>
              <span class='track-meta'>
                <span class='track-title'>Prism</span>
                <span class='track-artist'>Peng Let</span>
              </span>
            </span>
            <canvas class='eq-canvas' aria-hidden='true'></canvas>
          </button>
        </div>

        <div class='pane pane-timer'>
          <span class='timer-left'>
            <svg class='timer-ring-svg' viewBox='0 0 24 24' aria-hidden='true'>
              <circle class='t-track' cx='12' cy='12' r='9'/>
              <circle class='t-prog' cx='12' cy='12' r='9'/>
            </svg>
            <span class='timer-label'>Focus</span>
          </span>
          <span class='timer-clock' aria-live='off'>04:59</span>
        </div>

        <div class='pane pane-done'>
          <span class='done-left'>
            <span class='done-badge' aria-hidden='true'>
              <svg class='done-check' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'>
                <path d='M3.4 8.3 6.5 11.4 12.6 4.8'/>
              </svg>
            </span>
            <span class='done-copy'>
              <span class='done-title'>100 Parts Ready</span>
              <span class='done-sub'>Milestone</span>
            </span>
          </span>
          <button class='open-btn' type='button' data-opened='false'>Open</button>
        </div>

        <div class='static-rim' aria-hidden='true'></div>
        <div class='prism-rim' aria-hidden='true'></div>
      </div>
    </div>

    <div class='controls-row'>
      <div class='mode-bar' role='group' aria-label='Dynamic island mode'>
        <button class='mode-btn' type='button' data-target='idle' aria-pressed='false'>Idle</button>
        <button class='mode-btn' type='button' data-target='music' aria-pressed='true'>Music</button>
        <button class='mode-btn' type='button' data-target='timer' aria-pressed='false'>Timer</button>
        <button class='mode-btn' type='button' data-target='done' aria-pressed='false'>Done</button>
      </div>

      <button class='sound-btn' type='button' data-sound='false' aria-label='Toggle liquid pop sound' aria-pressed='false'>
        <svg class='sound-icon icon-muted' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
          <path d='M10.8 6.2 13.8 9.8M13.8 6.2l-3 3.6'/>
        </svg>
        <svg class='sound-icon icon-on' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
          <path d='M10.6 5.9a3.1 3.1 0 0 1 0 4.2M12.5 4.2a5.4 5.4 0 0 1 0 7.6'/>
        </svg>
      </button>
    </div>
  </div>
`;

class PgOpticalPrismDynamicIsland extends HTMLElement {
  static observedAttributes = ['mode', 'prism-rim', 'auto-cycle', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._island = this.shadowRoot.querySelector('.island');
    this._eqCanvas = this.shadowRoot.querySelector('.eq-canvas');
    this._eqCtx = this._eqCanvas.getContext('2d');
    this._musicToggle = this.shadowRoot.querySelector('.music-toggle');
    this._timerClock = this.shadowRoot.querySelector('.timer-clock');
    this._timerProg = this.shadowRoot.querySelector('.t-prog');
    this._openBtn = this.shadowRoot.querySelector('.open-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');
    this._modeBtns = Array.from(this.shadowRoot.querySelectorAll('.mode-btn'));

    this._mode = 'music';
    this._prismRim = true;
    this._autoCycle = false;
    this._sound = false;
    this._playing = true;
    this._timerSec = TIMER_INITIAL;

    this._prismAngle = 35;
    this._phase = 0;
    this._eqLevels = [0.4, 0.85, 0.65, 0.9, 0.5];

    this._timerInterval = null;
    this._cycleInterval = null;
    this._openTimer = null;
    this._raf = null;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this._audioCtx) this._audioCtx = new Ctx();
    if (this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  _playLiquidPop(mode) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (mode === 'done') {
        [659.25, 880, 1318.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          const t0 = now + i * 0.032;
          osc.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(i === 0 ? 0.024 : 0.013, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.26);
        });
      } else {
        const startF = mode === 'idle' ? 620 : (mode === 'timer' ? 540 : 480);
        const endF = mode === 'idle' ? 380 : (mode === 'timer' ? 860 : 760);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startF, now);
        osc.frequency.exponentialRampToValueAtTime(endF, now + 0.075);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.024, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    } catch (_) {}
  }

  _clearTimers() {
    if (this._timerInterval) {
      clearInterval(this._timerInterval);
      this._timerInterval = null;
    }
    if (this._cycleInterval) {
      clearInterval(this._cycleInterval);
      this._cycleInterval = null;
    }
    if (this._openTimer) {
      clearTimeout(this._openTimer);
      this._openTimer = null;
    }
  }

  _syncTimerUI() {
    this._timerClock.textContent = formatTimer(this._timerSec);
    const circ = 56.55;
    const ratio = this._timerSec / TIMER_TOTAL;
    this._timerProg.style.strokeDashoffset = String((circ * (1 - ratio)).toFixed(2));
  }

  _syncTimerTicker() {
    if (this._timerInterval) {
      clearInterval(this._timerInterval);
      this._timerInterval = null;
    }
    if (this._mode !== 'timer') return;
    this._timerInterval = setInterval(() => {
      this._timerSec = this._timerSec > 0 ? this._timerSec - 1 : TIMER_INITIAL;
      this._syncTimerUI();
    }, 1000);
  }

  _syncAutoCycle() {
    if (this._cycleInterval) {
      clearInterval(this._cycleInterval);
      this._cycleInterval = null;
    }
    if (!this._autoCycle) return;
    this._cycleInterval = setInterval(() => {
      const idx = CYCLE_MODES.indexOf(this._mode);
      const next = CYCLE_MODES[(idx + 1) % CYCLE_MODES.length];
      this._setMode(next, true, true);
    }, AUTO_CYCLE_MS);
  }

  _setMode(nextMode, withAudio, emit) {
    const valid = CYCLE_MODES.includes(nextMode) ? nextMode : 'music';
    const changed = valid !== this._mode;
    this._mode = valid;
    this._stage.dataset.mode = valid;
    for (const btn of this._modeBtns) {
      btn.setAttribute('aria-pressed', btn.dataset.target === valid ? 'true' : 'false');
    }
    this._syncTimerTicker();
    if (withAudio) this._playLiquidPop(valid);

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-island-mode', {
        bubbles: true,
        composed: true,
        detail: { mode: valid, playing: this._playing, seconds: this._timerSec }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    for (const btn of this._modeBtns) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._setMode(btn.dataset.target, true, true);
        if (this._autoCycle) this._syncAutoCycle();
      });
    }

    this._musicToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      this._playing = !this._playing;
      this._musicToggle.setAttribute('aria-pressed', this._playing ? 'true' : 'false');
      this._playLiquidPop(this._playing ? 'music' : 'idle');
      this.dispatchEvent(new CustomEvent('pg-island-mode', {
        bubbles: true,
        composed: true,
        detail: { mode: this._mode, playing: this._playing, seconds: this._timerSec }
      }));
    });

    this._openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._openBtn.dataset.opened = 'true';
      this._openBtn.textContent = 'Opened ✓';
      this._playLiquidPop('done');
      this.dispatchEvent(new CustomEvent('pg-island-action', {
        bubbles: true,
        composed: true,
        detail: { action: 'open' }
      }));
      if (this._openTimer) clearTimeout(this._openTimer);
      this._openTimer = setTimeout(() => {
        this._openBtn.dataset.opened = 'false';
        this._openBtn.textContent = 'Open';
      }, 1300);
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playLiquidPop(this._mode);
    });
  }

  _syncEqCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const tw = Math.round(EQ_W * dpr);
    const th = Math.round(EQ_H * dpr);
    if (this._eqCanvas.width !== tw || this._eqCanvas.height !== th) {
      this._eqCanvas.width = tw;
      this._eqCanvas.height = th;
    }
    this._eqCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawFrame(dt) {
    this._syncEqCanvas();
    const reduced = this._isReducedMotion();

    if (!reduced && this._prismRim && dt > 0) {
      this._prismAngle = (this._prismAngle + dt * 52) % 360;
      this._island.style.setProperty('--prism-deg', `${this._prismAngle.toFixed(1)}deg`);
    }

    const ctx = this._eqCtx;
    ctx.clearRect(0, 0, EQ_W, EQ_H);

    const barW = 3;
    const gap = 3;
    const startX = (EQ_W - (5 * barW + 4 * gap)) / 2;

    for (let i = 0; i < 5; i++) {
      let target = 0.2;
      if (this._playing) {
        if (reduced) {
          target = [0.48, 0.86, 0.62, 0.92, 0.52][i];
        } else {
          const w1 = Math.sin(this._phase * 6.4 + i * 1.15) * 0.5 + 0.5;
          const w2 = Math.cos(this._phase * 4.2 - i * 1.7) * 0.5 + 0.5;
          target = 0.24 + (w1 * 0.6 + w2 * 0.4) * 0.76;
        }
      }
      const lerpRate = dt > 0 ? Math.min(1, dt * 14) : 1;
      this._eqLevels[i] += (target - this._eqLevels[i]) * lerpRate;

      const h = Math.max(3.5, this._eqLevels[i] * (EQ_H - 2));
      const x = startX + i * (barW + gap);
      const y = (EQ_H - h) / 2;

      ctx.fillStyle = EQ_COLORS[i];
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, barW / 2);
      ctx.fill();
    }
  }

  _startLoop() {
    if (this._raf) return;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!this._isReducedMotion()) {
        this._phase += dt;
      }
      this._drawFrame(dt);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  _syncFromAttrs() {
    const rawPrism = this.getAttribute('prism-rim');
    if (rawPrism !== null) {
      this._prismRim = rawPrism !== 'false';
      this._stage.dataset.prism = this._prismRim ? 'true' : 'false';
    }

    const rawAuto = this.getAttribute('auto-cycle');
    if (rawAuto !== null) {
      const nextAuto = rawAuto === 'true';
      if (nextAuto !== this._autoCycle) {
        this._autoCycle = nextAuto;
        this._syncAutoCycle();
      }
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawMode = this.getAttribute('mode');
    if (rawMode && CYCLE_MODES.includes(rawMode) && rawMode !== this._mode) {
      this._setMode(rawMode, false, false);
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    this._stage.dataset.prism = this._prismRim ? 'true' : 'false';
    this._syncTimerUI();
    this._syncSoundUI();
    this._setMode(this._mode, false, false);
    this._syncAutoCycle();
    this._drawFrame(0);
    this._startLoop();
  }

  disconnectedCallback() {
    this._clearTimers();
    this._stopLoop();
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    this._clearTimers();
    this._playing = true;
    this._musicToggle.setAttribute('aria-pressed', 'true');
    this._timerSec = TIMER_INITIAL;
    this._openBtn.dataset.opened = 'false';
    this._openBtn.textContent = 'Open';

    const rawPrism = this.getAttribute('prism-rim');
    this._prismRim = rawPrism === null ? true : rawPrism !== 'false';
    const rawAuto = this.getAttribute('auto-cycle');
    this._autoCycle = rawAuto === 'true';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    const rawMode = this.getAttribute('mode');
    const mode = rawMode && CYCLE_MODES.includes(rawMode) ? rawMode : 'music';

    this._stage.dataset.prism = this._prismRim ? 'true' : 'false';
    this._syncTimerUI();
    this._syncSoundUI();
    this._setMode(mode, false, false);
    this._syncAutoCycle();
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-optical-prism-dynamic-island')) {
  customElements.define('pg-optical-prism-dynamic-island', PgOpticalPrismDynamicIsland);
}
