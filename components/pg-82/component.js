const CARD_W = 264;
const CARD_H = 268;
const BLOSSOM_CX = CARD_W / 2;
const BLOSSOM_CY = 78;
const BAR_COUNT = 32;
const MORPH_MS = 450;

const HUE_PALETTES = {
  rose: {
    primary: [244, 63, 142],
    secondary: [255, 132, 196],
    deep: [158, 22, 92],
    core: [255, 232, 244]
  },
  amber: {
    primary: [255, 107, 43],
    secondary: [255, 188, 106],
    deep: [184, 58, 14],
    core: [255, 240, 214]
  },
  cyan: {
    primary: [56, 189, 248],
    secondary: [148, 232, 255],
    deep: [14, 102, 192],
    core: [228, 250, 255]
  }
};

const TRACKS = [
  {
    title: 'Silk Bloom',
    artist: '01 · LUMINOUS',
    duration: 168,
    initialTime: 12,
    hueKey: 'rose',
    lobes: 5,
    twist: 0.42,
    spread: 1.0,
    chimeFreq: 740,
    bars: [0.28, 0.44, 0.62, 0.48, 0.82, 0.94, 0.72, 0.56, 0.88, 1.0, 0.76, 0.52, 0.68, 0.92, 0.84, 0.6, 0.44, 0.74, 0.96, 0.82, 0.58, 0.78, 0.9, 0.64, 0.48, 0.72, 0.86, 0.62, 0.46, 0.58, 0.4, 0.26]
  },
  {
    title: 'Solar Drift',
    artist: '02 · HORIZON',
    duration: 204,
    initialTime: 46,
    hueKey: 'amber',
    lobes: 6,
    twist: 0.64,
    spread: 1.06,
    chimeFreq: 830,
    bars: [0.34, 0.56, 0.74, 0.92, 0.78, 0.52, 0.64, 0.86, 0.98, 0.72, 0.58, 0.82, 0.94, 0.66, 0.48, 0.76, 0.9, 0.84, 0.62, 0.46, 0.7, 0.96, 0.88, 0.64, 0.78, 0.92, 0.68, 0.52, 0.6, 0.46, 0.36, 0.24]
  },
  {
    title: 'Nocturne Mist',
    artist: '03 · GLASS',
    duration: 176,
    initialTime: 28,
    hueKey: 'cyan',
    lobes: 4,
    twist: 0.32,
    spread: 0.96,
    chimeFreq: 660,
    bars: [0.24, 0.38, 0.54, 0.68, 0.58, 0.8, 0.92, 0.76, 0.62, 0.48, 0.72, 0.96, 0.88, 0.7, 0.54, 0.84, 1.0, 0.78, 0.6, 0.46, 0.68, 0.82, 0.74, 0.56, 0.42, 0.64, 0.78, 0.58, 0.44, 0.5, 0.34, 0.22]
  }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 284px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #F4F5FA;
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
      padding: 4px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .player-card {
      position: relative;
      width: 264px;
      height: 268px;
      border-radius: 26px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lsa-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lsa-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.28), 0 26px 52px -14px rgba(6, 6, 12, 0.46));
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      --hue-rgb: 244, 63, 142;
      --sec-rgb: 255, 132, 196;
    }

    .silk-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    .glass-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 4;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -18px 28px -16px rgba(var(--hue-rgb), 0.4),
        inset 14px 0 22px -16px rgba(var(--hue-rgb), 0.24),
        inset -14px 0 22px -16px rgba(var(--hue-rgb), 0.24);
    }

    .glass-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.06) 36%,
        rgba(255, 255, 255, 0.03) 64%,
        rgba(255, 255, 255, 0.22) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    .top-bar {
      position: absolute;
      top: 12px;
      left: 14px;
      right: 12px;
      z-index: 5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }

    .track-meta-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-weight: 560;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.5);
    }

    .sound-btn {
      appearance: none;
      pointer-events: auto;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(16, 17, 25, 0.56);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: rgba(255, 255, 255, 0.48);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        color 160ms ease,
        border-color 160ms ease,
        background 160ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .sound-btn:hover {
      color: rgba(255, 255, 255, 0.9);
      border-color: rgba(255, 255, 255, 0.26);
      background: rgba(28, 30, 42, 0.72);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn[data-sound='true'] {
      color: rgba(255, 255, 255, 0.94);
      border-color: rgba(var(--hue-rgb), 0.48);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.45);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='true'] .icon-muted { display: none; }
    .sound-btn[data-sound='false'] .icon-on { display: none; }

    /* Lower Glass Deck Overlay */
    .deck {
      position: relative;
      z-index: 3;
      padding: 10px 16px 15px;
      background: linear-gradient(180deg, rgba(8, 8, 14, 0) 0%, rgba(8, 8, 14, 0.68) 28%, rgba(8, 8, 14, 0.88) 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
    }

    .track-title {
      font-size: 0.9375rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: rgba(255, 255, 255, 0.96);
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55);
      line-height: 1.1;
    }

    /* 32-Bar Precision Waveform Scrubber + Timestamps */
    .wave-row {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .time-txt {
      flex: 0 0 28px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 540;
      font-variant-numeric: tabular-nums;
      color: rgba(255, 255, 255, 0.56);
    }

    .time-txt.end {
      text-align: right;
    }

    .wave-track {
      position: relative;
      flex: 1 1 auto;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2px;
      cursor: ew-resize;
      touch-action: none;
      padding: 2px 0;
    }

    .wave-track:focus-visible,
    .ctrl-btn:focus-visible,
    .play-btn:focus-visible,
    .sound-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .wave-bar {
      flex: 1 1 0;
      min-width: 2px;
      height: 24px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      transform-origin: center;
      pointer-events: none;
      transition: background-color 120ms ease;
    }

    /* Bottom Transport Bar */
    .transport {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 22px;
      padding-top: 2px;
    }

    .ctrl-btn {
      appearance: none;
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.78);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        color 150ms ease,
        background 150ms ease,
        border-color 150ms ease,
        transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .ctrl-btn:hover {
      color: #FFFFFF;
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.24);
    }

    .ctrl-btn:active {
      transform: scale(0.88);
    }

    .play-btn {
      appearance: none;
      width: 40px;
      height: 40px;
      padding: 0;
      border-radius: 50%;
      border: 0;
      background: #FFFFFF;
      color: #090A10;
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow:
        0 0 20px -2px rgba(var(--hue-rgb), 0.72),
        0 4px 14px rgba(0, 0, 0, 0.45);
      transition:
        transform 170ms cubic-bezier(0.34, 1.5, 0.64, 1),
        box-shadow 220ms ease;
    }

    .play-btn:hover {
      transform: scale(1.06);
      box-shadow:
        0 0 26px 0px rgba(var(--hue-rgb), 0.88),
        0 6px 16px rgba(0, 0, 0, 0.5);
    }

    .play-btn:active {
      transform: scale(0.92);
    }

    .ctrl-svg {
      width: 13px;
      height: 13px;
      display: block;
    }

    .play-svg {
      width: 15px;
      height: 15px;
      display: block;
    }

    .player-card[data-playing='true'] .icon-play { display: none; }
    .player-card[data-playing='false'] .icon-pause { display: none; }

    @media (prefers-reduced-motion: reduce) {
      .ctrl-btn,
      .play-btn,
      .sound-btn,
      .wave-bar {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='player-card' data-playing='true'>
      <canvas class='silk-canvas' aria-hidden='true'></canvas>

      <div class='top-bar'>
        <span class='track-meta-tag'>01 · LUMINOUS</span>
        <button
          class='sound-btn'
          type='button'
          data-sound='false'
          aria-label='Toggle glass chime sound'
          aria-pressed='false'
        >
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

      <div class='deck'>
        <div class='track-title'>Silk Bloom</div>

        <div class='wave-row'>
          <span class='time-txt start'>0:12</span>
          <div
            class='wave-track slider-track'
            role='slider'
            tabindex='0'
            aria-label='Audio progress scrubber'
            aria-valuemin='0'
            aria-valuemax='100'
            aria-valuenow='7'
          ></div>
          <span class='time-txt end'>2:48</span>
        </div>

        <div class='transport'>
          <button class='ctrl-btn prev-btn' type='button' aria-label='Previous track'>
            <svg class='ctrl-svg' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <rect x='2.8' y='3.6' width='1.7' height='8.8' rx='0.7'/>
              <path d='M12.6 3.7c0-.54-.6-.86-1.06-.58L5.3 7.42a.68.68 0 0 0 0 1.16l6.24 4.3c.46.28 1.06-.04 1.06-.58V3.7Z'/>
            </svg>
          </button>

          <button class='play-btn' type='button' aria-label='Play or pause audio'>
            <svg class='play-svg icon-play' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <path d='M5.2 3.1c0-.56.62-.9 1.1-.6l6.9 4.28c.46.28.46.96 0 1.24l-6.9 4.28c-.48.3-1.1-.04-1.1-.6V3.1Z'/>
            </svg>
            <svg class='play-svg icon-pause' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <rect x='4.2' y='3.2' width='2.6' height='9.6' rx='1'/>
              <rect x='9.2' y='3.2' width='2.6' height='9.6' rx='1'/>
            </svg>
          </button>

          <button class='ctrl-btn next-btn' type='button' aria-label='Next track'>
            <svg class='ctrl-svg' viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
              <rect x='11.5' y='3.6' width='1.7' height='8.8' rx='0.7'/>
              <path d='M3.4 3.7c0-.54.6-.86 1.06-.58l6.24 4.3a.68.68 0 0 1 0 1.16l-6.24 4.3c-.46.28-1.06-.04-1.06-.58V3.7Z'/>
            </svg>
          </button>
        </div>
      </div>

      <div class='glass-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousSilkAudioPlayer extends HTMLElement {
  static observedAttributes = ['track', 'playing', 'hue', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.player-card');
    this._canvas = this.shadowRoot.querySelector('.silk-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._metaTag = this.shadowRoot.querySelector('.track-meta-tag');
    this._titleEl = this.shadowRoot.querySelector('.track-title');
    this._startEl = this.shadowRoot.querySelector('.time-txt.start');
    this._endEl = this.shadowRoot.querySelector('.time-txt.end');
    this._waveTrack = this.shadowRoot.querySelector('.wave-track');
    this._prevBtn = this.shadowRoot.querySelector('.prev-btn');
    this._playBtn = this.shadowRoot.querySelector('.play-btn');
    this._nextBtn = this.shadowRoot.querySelector('.next-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._trackIdx = 0;
    this._playing = true;
    this._hueMode = 'auto';
    this._sound = false;
    this._currentTime = TRACKS[0].initialTime;

    // 450ms smooth petal geometry + palette interpolation
    const initPal = HUE_PALETTES.rose;
    this._fromState = {
      primary: [...initPal.primary],
      secondary: [...initPal.secondary],
      deep: [...initPal.deep],
      core: [...initPal.core],
      lobes: TRACKS[0].lobes,
      twist: TRACKS[0].twist,
      spread: TRACKS[0].spread
    };
    this._toState = { ...this._fromState };
    this._curState = { ...this._fromState };
    this._morphStart = 0;
    this._morphT = 1;

    // Continuous silk rotation & bloom physics
    this._angle = 0;
    this._angVel = 0.52;
    this._bloom = 1.0;
    this._phase = 0;

    // Scrubbing state
    this._scrubbing = false;
    this._pointerId = null;
    this._lastScrubBar = -1;

    this._barEls = [];
    this._raf = null;
    this._audioCtx = null;

    this._buildBars();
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

  _playGlassChime(freq) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [freq, freq * 1.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.026 : 0.012, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      });
    } catch (_) {}
  }

  _playScrubTick(ratio) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const freq = 980 + ratio * 520;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.014);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.014, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.02);
    } catch (_) {}
  }

  _buildBars() {
    this._waveTrack.innerHTML = '';
    this._barEls = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = document.createElement('span');
      bar.className = 'wave-bar';
      this._waveTrack.appendChild(bar);
      this._barEls.push(bar);
    }
  }

  _resolvePalette(trackIdx, hueMode) {
    const key = hueMode !== 'auto' && HUE_PALETTES[hueMode]
      ? hueMode
      : TRACKS[trackIdx].hueKey;
    return HUE_PALETTES[key] || HUE_PALETTES.rose;
  }

  _startVisualMorph() {
    const tr = TRACKS[this._trackIdx];
    const pal = this._resolvePalette(this._trackIdx, this._hueMode);
    this._fromState = {
      primary: [...this._curState.primary],
      secondary: [...this._curState.secondary],
      deep: [...this._curState.deep],
      core: [...this._curState.core],
      lobes: this._curState.lobes,
      twist: this._curState.twist,
      spread: this._curState.spread
    };
    this._toState = {
      primary: [...pal.primary],
      secondary: [...pal.secondary],
      deep: [...pal.deep],
      core: [...pal.core],
      lobes: tr.lobes,
      twist: tr.twist,
      spread: tr.spread
    };
    this._morphStart = performance.now();
    this._morphT = this._isReducedMotion() ? 1 : 0;

    if (this._isReducedMotion()) {
      this._curState = { ...this._toState };
      this._renderWaveform();
      this._drawSilk();
    }
  }

  _selectTrack(idx, emit = false, withSound = false) {
    const normalized = ((Math.round(idx) % TRACKS.length) + TRACKS.length) % TRACKS.length;
    const changed = normalized !== this._trackIdx;
    this._trackIdx = normalized;
    const tr = TRACKS[normalized];
    this._currentTime = tr.initialTime;
    this._titleEl.textContent = tr.title;
    this._metaTag.textContent = tr.artist;
    this._endEl.textContent = formatTime(tr.duration);
    this._startEl.textContent = formatTime(this._currentTime);
    this._startVisualMorph();
    this._renderWaveform();

    if (withSound) this._playGlassChime(tr.chimeFreq);
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-silk-player-track', {
        bubbles: true,
        composed: true,
        detail: { track: normalized, title: tr.title }
      }));
    }
  }

  _setPlaying(nextPlaying, emit = false, withSound = false) {
    const val = Boolean(nextPlaying);
    const changed = val !== this._playing;
    this._playing = val;
    this._card.dataset.playing = val ? 'true' : 'false';
    if (withSound && changed) {
      this._playGlassChime(val ? 880 : 587);
    }
    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-silk-player-state', {
        bubbles: true,
        composed: true,
        detail: { playing: val, track: this._trackIdx }
      }));
    }
  }

  _seekFromClientX(clientX, playTick = false) {
    const rect = this._waveTrack.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const tr = TRACKS[this._trackIdx];
    this._currentTime = ratio * tr.duration;
    this._startEl.textContent = formatTime(this._currentTime);
    this._waveTrack.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));

    const barIdx = Math.min(BAR_COUNT - 1, Math.floor(ratio * BAR_COUNT));
    if (playTick && barIdx !== this._lastScrubBar) {
      this._lastScrubBar = barIdx;
      this._playScrubTick(ratio);
    }
    this._renderWaveform();
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playGlassChime(TRACKS[this._trackIdx].chimeFreq);
      this.dispatchEvent(new CustomEvent('pg-silk-player-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._setPlaying(!this._playing, true, true);
    });

    this._prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._selectTrack(this._trackIdx - 1, true, true);
    });

    this._nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._selectTrack(this._trackIdx + 1, true, true);
    });

    // Scale-compensated click & continuous drag scrubbing on waveform
    this._waveTrack.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      this._scrubbing = true;
      this._pointerId = e.pointerId;
      this._lastScrubBar = -1;
      try {
        this._waveTrack.setPointerCapture(e.pointerId);
      } catch (_) {}
      this._seekFromClientX(e.clientX, true);
    });

    this._waveTrack.addEventListener('pointermove', (e) => {
      if (!this._scrubbing || e.pointerId !== this._pointerId) return;
      this._seekFromClientX(e.clientX, true);
    });

    const endScrub = (e) => {
      if (!this._scrubbing || e.pointerId !== this._pointerId) return;
      this._scrubbing = false;
      try {
        this._waveTrack.releasePointerCapture(e.pointerId);
      } catch (_) {}
      this._pointerId = null;
      this._renderWaveform();
      this.dispatchEvent(new CustomEvent('pg-silk-player-seek', {
        bubbles: true,
        composed: true,
        detail: { time: Math.round(this._currentTime), track: this._trackIdx }
      }));
    };

    this._waveTrack.addEventListener('pointerup', endScrub);
    this._waveTrack.addEventListener('pointercancel', endScrub);

    this._waveTrack.addEventListener('keydown', (e) => {
      const tr = TRACKS[this._trackIdx];
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this._currentTime = Math.min(tr.duration, this._currentTime + 5);
        this._startEl.textContent = formatTime(this._currentTime);
        this._renderWaveform();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._currentTime = Math.max(0, this._currentTime - 5);
        this._startEl.textContent = formatTime(this._currentTime);
        this._renderWaveform();
      } else if (e.key === ' ') {
        e.preventDefault();
        this._setPlaying(!this._playing, true, true);
      }
    });
  }

  _renderWaveform() {
    const tr = TRACKS[this._trackIdx];
    const ratio = Math.max(0, Math.min(1, this._currentTime / tr.duration));
    const headIdx = ratio * BAR_COUNT;
    const pri = this._curState.primary;
    const sec = this._curState.secondary;
    const priCss = `${pri[0]}, ${pri[1]}, ${pri[2]}`;
    const secCss = `${sec[0]}, ${sec[1]}, ${sec[2]}`;
    this._card.style.setProperty('--hue-rgb', priCss);
    this._card.style.setProperty('--sec-rgb', secCss);

    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = this._barEls[i];
      const baseH = tr.bars[i];
      const livePulse = this._playing && !this._isReducedMotion()
        ? 1 + 0.08 * Math.sin(this._phase * 4.4 + i * 0.55)
        : 1;
      const distHead = Math.abs(i + 0.5 - headIdx);
      const isPlayed = i < headIdx;
      const isHead = distHead < 0.85;
      const scrubLift = this._scrubbing && distHead < 2.2 ? (1 + 0.24 * Math.exp(-(distHead * distHead) / 2)) : 1;
      const scaleY = Math.max(0.18, Math.min(1.06, baseH * livePulse * scrubLift));

      bar.style.transform = `scaleY(${scaleY.toFixed(3)})`;
      if (isHead) {
        bar.style.background = '#FFFFFF';
        bar.style.boxShadow = `0 0 8px rgba(${priCss}, 0.9)`;
      } else if (isPlayed) {
        const g = Math.min(1, (i + 1) / Math.max(1, headIdx));
        const col = lerpRGB(pri, sec, g * 0.65);
        bar.style.background = `rgb(${col[0]}, ${col[1]}, ${col[2]})`;
        bar.style.boxShadow = `0 0 6px rgba(${priCss}, 0.42)`;
      } else {
        bar.style.background = 'rgba(255, 255, 255, 0.16)';
        bar.style.boxShadow = 'none';
      }
    }
  }

  _drawSilk() {
    const ctx = this._ctx;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const cw = Math.round(CARD_W * dpr);
    const ch = Math.round(CARD_H * dpr);
    if (this._canvas.width !== cw || this._canvas.height !== ch) {
      this._canvas.width = cw;
      this._canvas.height = ch;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CARD_W, CARD_H);

    const st = this._curState;
    const pri = st.primary;
    const sec = st.secondary;
    const deep = st.deep;
    const core = st.core;

    // 1. Deep Obsidian Optical Backdrop
    const bg = ctx.createRadialGradient(BLOSSOM_CX, BLOSSOM_CY, 10, BLOSSOM_CX, BLOSSOM_CY + 16, 178);
    bg.addColorStop(0, rgba(deep, 0.34));
    bg.addColorStop(0.55, '#090910');
    bg.addColorStop(1, '#050509');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 2. Soft Volumetric Ambient Aura behind the silk blossom
    const breath = 1 + 0.06 * Math.sin(this._phase * 2.1);
    const auraR = 86 * this._bloom * breath;
    const aura = ctx.createRadialGradient(BLOSSOM_CX, BLOSSOM_CY, 4, BLOSSOM_CX, BLOSSOM_CY, auraR);
    aura.addColorStop(0, rgba(sec, 0.32));
    aura.addColorStop(0.42, rgba(pri, 0.18));
    aura.addColorStop(0.8, rgba(deep, 0.06));
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // 3. 7 Interlaced Translucent Luminous Silk Petal Layers (polar sine ribbons)
    const layerCount = 7;
    const lobes = st.lobes;
    const baseRadius = 46 * st.spread * this._bloom;

    for (let l = 0; l < layerCount; l++) {
      const frac = l / (layerCount - 1);
      const dir = l % 2 === 0 ? 1 : -1;
      const rot = this._angle * (0.65 + frac * 0.65) * dir + l * st.twist;
      const layerR = baseRadius * (0.58 + 0.54 * (1 - frac * 0.45)) * (1 + 0.04 * Math.sin(this._phase * 1.9 + l));
      const amp = 0.24 + 0.14 * Math.sin(this._phase * 1.3 + l * 1.1);
      const col = lerpRGB(pri, sec, frac);

      ctx.save();
      ctx.translate(BLOSSOM_CX, BLOSSOM_CY);
      ctx.rotate(rot);

      ctx.beginPath();
      const steps = 96;
      for (let s = 0; s <= steps; s++) {
        const theta = (s / steps) * Math.PI * 2;
        const harmonic1 = Math.sin(theta * lobes + l * 0.7);
        const harmonic2 = 0.32 * Math.cos(theta * (lobes - 1) - this._phase * 0.8 + l);
        const r = layerR * (0.72 + amp * (harmonic1 + harmonic2));
        const x = Math.cos(theta) * r;
        const y = Math.sin(theta) * r * (0.86 + 0.14 * Math.sin(l + 0.6));
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      // Translucent silk petal gradient fill
      const petalGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, layerR * 1.18);
      petalGrad.addColorStop(0, rgba(core, 0.22 * (1 - frac * 0.35)));
      petalGrad.addColorStop(0.48, rgba(col, 0.17));
      petalGrad.addColorStop(0.84, rgba(pri, 0.22));
      petalGrad.addColorStop(1, rgba(sec, 0.04));
      ctx.fillStyle = petalGrad;
      ctx.fill();

      // Crisp iridescent silk rim edge
      ctx.strokeStyle = rgba(lerpRGB(col, [255, 255, 255], 0.36), 0.24 + 0.12 * (1 - frac));
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.restore();
    }

    // 4. Center Incandescent Pure-White Optical Core
    const coreR = (14 + 4 * this._bloom) * breath;
    const coreGrad = ctx.createRadialGradient(BLOSSOM_CX, BLOSSOM_CY, 0.5, BLOSSOM_CX, BLOSSOM_CY, coreR);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    coreGrad.addColorStop(0.32, rgba(core, 0.68));
    coreGrad.addColorStop(0.68, rgba(pri, 0.24));
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(BLOSSOM_CX, BLOSSOM_CY, coreR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle bottom Ambient Edge Bleed glow under transport button
    const botGlow = ctx.createRadialGradient(CARD_W / 2, CARD_H + 8, 8, CARD_W / 2, CARD_H - 12, 118);
    botGlow.addColorStop(0, rgba(pri, 0.28));
    botGlow.addColorStop(0.6, rgba(deep, 0.1));
    botGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = botGlow;
    ctx.fillRect(0, CARD_H - 100, CARD_W, 100);

    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      this._curState = { ...this._toState };
      this._bloom = this._playing ? 1.0 : 0.84;
      this._renderWaveform();
      this._drawSilk();
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      this._phase += dt;

      // 450ms smooth track shape + color interpolation
      if (this._morphT < 1) {
        const raw = Math.min(1, (now - this._morphStart) / MORPH_MS);
        const eased = 1 - Math.pow(1 - raw, 3);
        this._morphT = raw;
        this._curState = {
          primary: lerpRGB(this._fromState.primary, this._toState.primary, eased),
          secondary: lerpRGB(this._fromState.secondary, this._toState.secondary, eased),
          deep: lerpRGB(this._fromState.deep, this._toState.deep, eased),
          core: lerpRGB(this._fromState.core, this._toState.core, eased),
          lobes: lerp(this._fromState.lobes, this._toState.lobes, eased),
          twist: lerp(this._fromState.twist, this._toState.twist, eased),
          spread: lerp(this._fromState.spread, this._toState.spread, eased)
        };
      }

      // Smooth rotational deceleration when paused, lively spin when playing
      const targetVel = this._playing ? 0.56 : 0.07;
      const targetBloom = this._playing ? 1.0 : 0.82;
      this._angVel += (targetVel - this._angVel) * Math.min(1, dt * 4.5);
      this._bloom += (targetBloom - this._bloom) * Math.min(1, dt * 5.2);
      this._angle += this._angVel * dt;

      // Live playback timer
      if (this._playing && !this._scrubbing) {
        const tr = TRACKS[this._trackIdx];
        const prevFloor = Math.floor(this._currentTime);
        this._currentTime += dt;
        if (this._currentTime >= tr.duration) {
          this._selectTrack(this._trackIdx + 1, true, false);
          this._currentTime = 0;
        }
        const curFloor = Math.floor(this._currentTime);
        if (curFloor !== prevFloor) {
          this._startEl.textContent = formatTime(this._currentTime);
          this._waveTrack.setAttribute('aria-valuenow', String(Math.round((this._currentTime / tr.duration) * 100)));
        }
      }

      this._renderWaveform();
      this._drawSilk();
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
    if (rawHue && (rawHue === 'auto' || HUE_PALETTES[rawHue])) {
      const changed = rawHue !== this._hueMode;
      this._hueMode = rawHue;
      if (changed) this._startVisualMorph();
    }

    const rawTrack = this.getAttribute('track');
    if (rawTrack !== null) {
      const idx = Math.max(0, Math.min(TRACKS.length - 1, Math.round(Number(rawTrack) || 0)));
      if (idx !== this._trackIdx) {
        this._selectTrack(idx, false, false);
      }
    }

    const rawPlaying = this.getAttribute('playing');
    if (rawPlaying !== null) {
      this._setPlaying(rawPlaying !== 'false', false, false);
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const tr = TRACKS[this._trackIdx];
    const pal = this._resolvePalette(this._trackIdx, this._hueMode);
    this._curState = {
      primary: [...pal.primary],
      secondary: [...pal.secondary],
      deep: [...pal.deep],
      core: [...pal.core],
      lobes: tr.lobes,
      twist: tr.twist,
      spread: tr.spread
    };
    this._toState = { ...this._curState };
    this._morphT = 1;
    this._titleEl.textContent = tr.title;
    this._metaTag.textContent = tr.artist;
    this._endEl.textContent = formatTime(tr.duration);
    this._startEl.textContent = formatTime(this._currentTime);
    this._syncSoundUI();
    this._renderWaveform();
    this._drawSilk();
    this._startLoop();
  }

  disconnectedCallback() {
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
    const rawHue = this.getAttribute('hue');
    this._hueMode = rawHue && (rawHue === 'auto' || HUE_PALETTES[rawHue]) ? rawHue : 'auto';
    const rawTrack = this.getAttribute('track');
    const idx = rawTrack !== null ? Math.max(0, Math.min(TRACKS.length - 1, Math.round(Number(rawTrack) || 0))) : 0;
    const rawPlaying = this.getAttribute('playing');
    this._playing = rawPlaying !== null ? rawPlaying !== 'false' : true;
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    this._trackIdx = idx;
    const tr = TRACKS[idx];
    this._currentTime = tr.initialTime;
    this._card.dataset.playing = this._playing ? 'true' : 'false';
    this._titleEl.textContent = tr.title;
    this._metaTag.textContent = tr.artist;
    this._endEl.textContent = formatTime(tr.duration);
    this._startEl.textContent = formatTime(this._currentTime);

    const pal = this._resolvePalette(idx, this._hueMode);
    this._curState = {
      primary: [...pal.primary],
      secondary: [...pal.secondary],
      deep: [...pal.deep],
      core: [...pal.core],
      lobes: tr.lobes,
      twist: tr.twist,
      spread: tr.spread
    };
    this._toState = { ...this._curState };
    this._morphT = 1;
    this._angVel = this._playing ? 0.56 : 0.07;
    this._bloom = this._playing ? 1.0 : 0.82;
    this._renderWaveform();
    this._drawSilk();
  }
}

if (!customElements.get('pg-luminous-silk-audio-player')) {
  customElements.define('pg-luminous-silk-audio-player', PgLuminousSilkAudioPlayer);
}
