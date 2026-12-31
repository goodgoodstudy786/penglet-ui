const WAVE_W = 122;
const WAVE_H = 36;
const BAR_COUNT = 24;
const DEFAULT_SECONDS = 8;

const HUES = {
  crimson: {
    start: '#FF2D55',
    end: '#FF5E3A',
    shadow: 'rgba(255, 45, 85, 0.46)',
    shadow2: 'rgba(255, 94, 58, 0.3)',
    ink: '#FFFFFF',
    stopColor: '#FF2D55',
    barRGB: [255, 255, 255]
  },
  'coral-pink': {
    start: '#FF3B7F',
    end: '#FF758C',
    shadow: 'rgba(255, 59, 127, 0.44)',
    shadow2: 'rgba(255, 117, 140, 0.28)',
    ink: '#FFFFFF',
    stopColor: '#FF3B7F',
    barRGB: [255, 255, 255]
  },
  'solar-yellow': {
    start: '#F59E0B',
    end: '#FACC15',
    shadow: 'rgba(245, 158, 11, 0.42)',
    shadow2: 'rgba(250, 204, 21, 0.3)',
    ink: '#2D1903',
    stopColor: '#D97706',
    barRGB: [45, 25, 3]
  },
  emerald: {
    start: '#059669',
    end: '#34D399',
    shadow: 'rgba(16, 185, 129, 0.42)',
    shadow2: 'rgba(52, 211, 153, 0.28)',
    ink: '#FFFFFF',
    stopColor: '#059669',
    barRGB: [255, 255, 255]
  }
};

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatSavedTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 292px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      width: 100%;
      min-height: 112px;
      padding: 14px 8px 10px;
      background: transparent;
      border: 0;
      box-shadow: none;
      user-select: none;
      -webkit-user-select: none;
      --g-start: #FF2D55;
      --g-end: #FF5E3A;
      --g-shadow: rgba(255, 45, 85, 0.46);
      --g-shadow-2: rgba(255, 94, 58, 0.3);
      --g-ink: #FFFFFF;
      --stop-col: #FF2D55;
    }

    .pill-shell {
      position: relative;
      width: 248px;
      height: 60px;
      border-radius: 999px;
      background: linear-gradient(125deg, var(--g-start) 0%, var(--g-end) 100%);
      border: 1px solid var(--pg-clv-border, rgba(255, 255, 255, 0.38));
      box-shadow:
        inset 0 1.5px 0 rgba(255, 255, 255, 0.56),
        inset 0 -2px 6px rgba(0, 0, 0, 0.14),
        0 14px 32px -6px var(--g-shadow),
        0 6px 16px -4px var(--g-shadow-2),
        var(--pg-clv-shadow, 0 2px 6px rgba(0, 0, 0, 0.08));
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--g-ink);
      transition:
        width 300ms cubic-bezier(0.34, 1.38, 0.64, 1),
        height 300ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 280ms ease,
        box-shadow 280ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .pill-shell::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.06) 44%,
        rgba(255, 255, 255, 0) 56%
      );
      pointer-events: none;
    }

    .stage[data-state='idle'] .pill-shell {
      width: 64px;
      height: 64px;
    }

    .stage[data-state='saved'] .pill-shell {
      width: 206px;
      height: 60px;
    }

    .pane {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transform: scale(0.92);
      pointer-events: none;
      transition: opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.35, 0.64, 1);
    }

    .stage[data-state='idle'] .pane-idle,
    .stage[data-state='recording'] .pane-recording,
    .stage[data-state='saved'] .pane-saved {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
    }

    .mic-btn {
      appearance: none;
      width: 100%;
      height: 100%;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--g-ink);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 140ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .mic-btn:active {
      transform: scale(0.9);
    }

    .mic-svg {
      width: 24px;
      height: 24px;
      display: block;
      filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.16));
    }

    .pane-recording {
      padding: 0 16px 0 10px;
      justify-content: space-between;
      gap: 10px;
    }

    .stop-btn {
      appearance: none;
      position: relative;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 0;
      background: #FFFFFF;
      box-shadow:
        0 4px 12px rgba(0, 0, 0, 0.18),
        0 0 0 0 rgba(255, 255, 255, 0.55);
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      animation: rec-pulse 1500ms ease-out infinite;
      transition: transform 130ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .stop-btn:active {
      transform: scale(0.9);
      transition-duration: 0ms;
    }

    @keyframes rec-pulse {
      0% { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18), 0 0 0 0 rgba(255, 255, 255, 0.55); }
      70% { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18), 0 0 0 8px rgba(255, 255, 255, 0); }
      100% { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18), 0 0 0 0 rgba(255, 255, 255, 0); }
    }

    .stop-square {
      width: 13px;
      height: 13px;
      border-radius: 3.5px;
      background: var(--stop-col);
      display: block;
    }

    .wave-canvas {
      width: 122px;
      height: 36px;
      display: block;
      flex-shrink: 0;
      pointer-events: none;
    }

    .timer-val {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 640;
      letter-spacing: 0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--g-ink);
      min-width: 42px;
      text-align: right;
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.14);
    }

    .saved-btn {
      appearance: none;
      width: 100%;
      height: 100%;
      padding: 0 18px;
      border: 0;
      background: transparent;
      color: var(--g-ink);
      font: inherit;
      font-size: 0.84375rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      cursor: pointer;
    }

    .saved-btn:active {
      transform: scale(0.96);
    }

    .saved-badge {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.92);
      color: var(--stop-col);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
    }

    .saved-check {
      width: 13px;
      height: 13px;
      display: block;
    }

    .saved-copy {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125rem;
      font-weight: 620;
      white-space: nowrap;
    }

    .meta-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .hint-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--pg-stage-muted, rgba(23, 23, 23, 0.44));
    }

    .sound-btn {
      appearance: none;
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-stage-ring, rgba(23, 23, 23, 0.12));
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.05));
      color: var(--pg-stage-muted, rgba(23, 23, 23, 0.52));
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, background 150ms ease, transform 140ms ease;
    }

    .sound-btn:hover {
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.24));
    }

    .sound-btn[data-sound='true'] {
      color: var(--g-start);
      border-color: var(--g-start);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-icon {
      width: 11px;
      height: 11px;
      display: block;
    }

    .sound-btn[data-sound='false'] .icon-on { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }

    .mic-btn:focus-visible,
    .stop-btn:focus-visible,
    .saved-btn:focus-visible,
    .sound-btn:focus-visible {
      outline: 2px solid #FFFFFF;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .pill-shell,
      .pane,
      .stop-btn,
      .mic-btn,
      .sound-btn {
        transition-duration: 0.01ms !important;
      }
      .stop-btn {
        animation: none !important;
      }
    }
  </style>

  <div class='stage' data-state='recording'>
    <div class='pill-shell'>
      <div class='pane pane-idle'>
        <button class='mic-btn' type='button' aria-label='Start voice recording'>
          <svg class='mic-svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <rect x='9' y='3' width='6' height='11' rx='3'/>
            <path d='M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6'/>
          </svg>
        </button>
      </div>

      <div class='pane pane-recording'>
        <button class='stop-btn' type='button' aria-label='Stop recording and save'>
          <span class='stop-square' aria-hidden='true'></span>
        </button>
        <canvas class='wave-canvas' aria-hidden='true'></canvas>
        <span class='timer-val' aria-live='off'>00:08</span>
      </div>

      <div class='pane pane-saved'>
        <button class='saved-btn' type='button' aria-label='Recording saved, click to reset'>
          <span class='saved-badge' aria-hidden='true'>
            <svg class='saved-check' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>
              <path d='M3.4 8.4 6.5 11.4 12.6 4.8'/>
            </svg>
          </span>
          <span class='saved-copy'>Saved · 0:08</span>
        </button>
      </div>
    </div>

    <div class='meta-row'>
      <span class='hint-label'>Tap to stop · morph</span>
      <button class='sound-btn' type='button' data-sound='false' aria-label='Toggle recorder audio cue' aria-pressed='false'>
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

class PgCrimsonLiquidVoiceRecorder extends HTMLElement {
  static observedAttributes = ['state', 'hue', 'bars', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._canvas = this.shadowRoot.querySelector('.wave-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._micBtn = this.shadowRoot.querySelector('.mic-btn');
    this._stopBtn = this.shadowRoot.querySelector('.stop-btn');
    this._savedBtn = this.shadowRoot.querySelector('.saved-btn');
    this._timerEl = this.shadowRoot.querySelector('.timer-val');
    this._savedCopy = this.shadowRoot.querySelector('.saved-copy');
    this._hintEl = this.shadowRoot.querySelector('.hint-label');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._state = 'recording';
    this._hue = 'crimson';
    this._barsMode = 'lively';
    this._sound = false;
    this._seconds = DEFAULT_SECONDS;
    this._phase = 0;

    this._secTimer = null;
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

  _playCue(kind) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      if (kind === 'start') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.1);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.025, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (kind === 'saved') {
        [659.25, 987.77].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          const t0 = now + i * 0.032;
          osc.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(i === 0 ? 0.026 : 0.014, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.25);
        });
      } else {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.075);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.018, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch (_) {}
  }

  _clearTimers() {
    if (this._secTimer) {
      clearInterval(this._secTimer);
      this._secTimer = null;
    }
  }

  _applyHueCSS() {
    const pal = HUES[this._hue] || HUES.crimson;
    this._stage.style.setProperty('--g-start', pal.start);
    this._stage.style.setProperty('--g-end', pal.end);
    this._stage.style.setProperty('--g-shadow', pal.shadow);
    this._stage.style.setProperty('--g-shadow-2', pal.shadow2);
    this._stage.style.setProperty('--g-ink', pal.ink);
    this._stage.style.setProperty('--stop-col', pal.stopColor);
  }

  _syncTimerText() {
    this._timerEl.textContent = formatTimer(this._seconds);
    this._savedCopy.textContent = `Saved · ${formatSavedTimer(this._seconds)}`;
  }

  _syncTicker() {
    this._clearTimers();
    if (this._state !== 'recording') return;
    this._secTimer = setInterval(() => {
      this._seconds = (this._seconds + 1) % 3600;
      this._syncTimerText();
    }, 1000);
  }

  _setState(nextState, withAudio, emit) {
    const valid = nextState === 'idle' || nextState === 'saved' ? nextState : 'recording';
    const changed = valid !== this._state;
    this._state = valid;
    this._stage.dataset.state = valid;

    if (valid === 'recording') {
      this._hintEl.textContent = 'Tap to stop · morph';
    } else if (valid === 'saved') {
      this._hintEl.textContent = 'Tap pill to reset';
    } else {
      this._hintEl.textContent = 'Tap mic to record';
    }

    this._syncTimerText();
    this._syncTicker();

    if (withAudio) {
      this._playCue(valid === 'recording' ? 'start' : valid);
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-voice-recorder', {
        bubbles: true,
        composed: true,
        detail: { state: valid, seconds: this._seconds, hue: this._hue }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._micBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._seconds = 0;
      this._setState('recording', true, true);
    });

    this._stopBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setState('saved', true, true);
    });

    this._savedBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setState('idle', true, true);
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playCue('start');
    });
  }

  _syncCanvasSize() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const tw = Math.round(WAVE_W * dpr);
    const th = Math.round(WAVE_H * dpr);
    if (this._canvas.width !== tw || this._canvas.height !== th) {
      this._canvas.width = tw;
      this._canvas.height = th;
    }
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawWave() {
    this._syncCanvasSize();
    const ctx = this._ctx;
    ctx.clearRect(0, 0, WAVE_W, WAVE_H);

    const pal = HUES[this._hue] || HUES.crimson;
    const rgb = pal.barRGB;
    const lively = this._barsMode !== 'calm';
    const speed = lively ? 5.2 : 2.3;
    const ampScale = lively ? 1 : 0.56;
    const t = this._isReducedMotion() ? 1.2 : this._phase * speed;

    const barW = 2.6;
    const step = (WAVE_W - barW) / (BAR_COUNT - 1);

    for (let i = 0; i < BAR_COUNT; i++) {
      const u = i / (BAR_COUNT - 1);
      // Bell-curve envelope: tall in center, tapered at edges
      const env = Math.pow(Math.sin(u * Math.PI), 0.78);
      const w1 = Math.sin(t + i * 0.62) * 0.5 + 0.5;
      const w2 = Math.cos(t * 1.47 - i * 0.91) * 0.5 + 0.5;
      const w3 = Math.sin(t * 0.73 + i * 1.28) * 0.5 + 0.5;
      const energy = (w1 * 0.48 + w2 * 0.34 + w3 * 0.18) * ampScale;

      const h = Math.max(4, Math.min(WAVE_H - 4, 4 + env * (28 * (0.28 + energy * 0.78))));
      const x = i * step;
      const y = (WAVE_H - h) / 2;
      const alpha = 0.58 + env * 0.42;

      ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(2)})`;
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
      if (!this._isReducedMotion() && this._state === 'recording') {
        this._phase += dt;
      }
      this._drawWave();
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
    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
      this._applyHueCSS();
    }

    const rawBars = this.getAttribute('bars');
    if (rawBars === 'calm' || rawBars === 'lively') {
      this._barsMode = rawBars;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawState = this.getAttribute('state');
    if (rawState === 'recording' || rawState === 'idle' || rawState === 'saved') {
      if (rawState !== this._state) {
        this._setState(rawState, false, false);
      }
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    this._applyHueCSS();
    this._syncSoundUI();
    this._syncTimerText();
    this._syncTicker();
    this._drawWave();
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
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'crimson';
    const rawBars = this.getAttribute('bars');
    this._barsMode = rawBars === 'calm' ? 'calm' : 'lively';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    const rawState = this.getAttribute('state');
    const st = rawState === 'idle' || rawState === 'saved' ? rawState : 'recording';

    this._seconds = DEFAULT_SECONDS;
    this._applyHueCSS();
    this._syncSoundUI();
    this._setState(st, false, false);
    this._drawWave();
  }
}

if (!customElements.get('pg-crimson-liquid-voice-recorder')) {
  customElements.define('pg-crimson-liquid-voice-recorder', PgCrimsonLiquidVoiceRecorder);
}
