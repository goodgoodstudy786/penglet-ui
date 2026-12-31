const STAGE_W = 296;
const STAGE_H = 216;
const CARD_W = 244;
const CARD_H = 154;
const PASS_CODE = 'PL-8824-9041';

const HUES = {
  amber: {
    primary: [255, 107, 43],
    sec: [245, 158, 11],
    hi: [254, 215, 170],
    deep: [154, 52, 18]
  },
  platinum: {
    primary: [203, 213, 225],
    sec: [241, 245, 249],
    hi: [255, 255, 255],
    deep: [100, 116, 139]
  },
  emerald: {
    primary: [16, 185, 129],
    sec: [52, 211, 153],
    hi: [167, 243, 208],
    deep: [6, 95, 70]
  },
  cobalt: {
    primary: [56, 189, 248],
    sec: [59, 130, 246],
    hi: [186, 230, 253],
    deep: [29, 78, 216]
  }
};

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

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 316px;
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

    .obsidian {
      position: relative;
      width: 296px;
      height: 216px;
      border-radius: 24px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lhp-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lhp-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.24), 0 26px 52px -14px rgba(6, 6, 12, 0.42));
      display: flex;
      align-items: center;
      justify-content: center;
      --hue-rgb: 255, 107, 43;
      --sec-rgb: 245, 158, 11;
      --hi-rgb: 254, 215, 170;
      --lx: 50%;
      --ly: 35%;
    }

    .stage-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    .obsidian-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 6;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -18px 28px -18px rgba(var(--hue-rgb), 0.32);
    }

    .obsidian-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.28) 0%,
        rgba(255, 255, 255, 0.05) 38%,
        rgba(255, 255, 255, 0.02) 64%,
        rgba(255, 255, 255, 0.16) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    .sound-btn {
      appearance: none;
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 5;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(16, 17, 25, 0.58);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: rgba(255, 255, 255, 0.46);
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
      color: rgba(255, 255, 255, 0.92);
      border-color: rgba(255, 255, 255, 0.28);
      background: rgba(28, 30, 42, 0.76);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn[data-sound='true'] {
      color: rgba(255, 255, 255, 0.95);
      border-color: rgba(var(--hue-rgb), 0.52);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.48);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='false'] .icon-on { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }

    .scene {
      position: relative;
      z-index: 3;
      width: 244px;
      height: 154px;
      margin-top: -8px;
      perspective: 900px;
      -webkit-perspective: 900px;
    }

    .card-tilt {
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      will-change: transform;
    }

    .card-flipper {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      cursor: pointer;
      border-radius: 18px;
      transition: transform 480ms cubic-bezier(0.34, 1.26, 0.64, 1);
    }

    .card-flipper[data-flipped='true'] {
      transform: rotateY(180deg);
    }

    .card-flipper:focus-visible,
    .copy-btn:focus-visible,
    .sound-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 3px;
    }

    .card-face {
      position: absolute;
      inset: 0;
      border-radius: 18px;
      overflow: hidden;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      background: linear-gradient(
        145deg,
        #19171B 0%,
        #0D0C10 52%,
        #131115 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        0 18px 34px -10px rgba(0, 0, 0, 0.85),
        0 0 24px -10px rgba(var(--hue-rgb), 0.34),
        inset 0 1px 0 rgba(255, 255, 255, 0.24);
    }

    .card-face::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1px;
      background: radial-gradient(
        140px circle at var(--lx) var(--ly),
        rgba(var(--hi-rgb), 0.88) 0%,
        rgba(var(--hue-rgb), 0.44) 38%,
        rgba(255, 255, 255, 0.08) 72%,
        rgba(255, 255, 255, 0.03) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
      z-index: 4;
    }

    .front {
      padding: 16px 18px 15px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .holo-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 2;
      mix-blend-mode: screen;
    }

    .front-top,
    .front-bottom {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .brand-lockup {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .brand-mark {
      width: 16px;
      height: 16px;
      display: block;
      filter: drop-shadow(0 0 6px rgba(var(--hue-rgb), 0.5));
    }

    .brand-title {
      font-size: 0.65625rem;
      font-weight: 660;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.92);
    }

    .brand-title .dot {
      color: rgb(var(--sec-rgb));
    }

    .metal-chip {
      position: relative;
      width: 34px;
      height: 24px;
      border-radius: 6px;
      border: 1px solid rgba(var(--hi-rgb), 0.55);
      background: linear-gradient(
        135deg,
        rgba(var(--hi-rgb), 0.88) 0%,
        rgba(var(--sec-rgb), 0.72) 45%,
        rgba(var(--hue-rgb), 0.55) 100%
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.65),
        0 2px 10px -2px rgba(var(--hue-rgb), 0.55);
      overflow: hidden;
    }

    .chip-lines {
      width: 100%;
      height: 100%;
      display: block;
      opacity: 0.52;
    }

    .member-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .member-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.42);
    }

    .member-id {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: rgba(255, 255, 255, 0.94);
    }

    .tier-badge {
      height: 20px;
      padding: 0 8px;
      border-radius: 999px;
      border: 1px solid rgba(var(--sec-rgb), 0.44);
      background: rgba(var(--hue-rgb), 0.16);
      color: rgb(var(--hi-rgb));
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-weight: 620;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 0 12px -4px rgba(var(--hue-rgb), 0.55);
    }

    .back {
      transform: rotateY(180deg);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 0 0 14px;
    }

    .mag-stripe {
      width: 100%;
      height: 30px;
      margin-top: 16px;
      background: linear-gradient(
        180deg,
        #050507 0%,
        #17161C 48%,
        #08080B 100%
      );
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      border-bottom: 1px solid rgba(var(--hue-rgb), 0.24);
      position: relative;
      overflow: hidden;
    }

    .mag-stripe::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        108deg,
        transparent 18%,
        rgba(var(--hi-rgb), 0.16) 46%,
        rgba(255, 255, 255, 0.08) 54%,
        transparent 78%
      );
    }

    .back-body {
      padding: 0 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .back-kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.42);
    }

    .code-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 8px 7px 11px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.09);
    }

    .pass-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.78125rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: #F7F7FA;
      white-space: nowrap;
    }

    .copy-btn {
      appearance: none;
      height: 24px;
      padding: 0 9px;
      border-radius: 7px;
      border: 1px solid rgba(var(--sec-rgb), 0.42);
      background: rgba(var(--hue-rgb), 0.2);
      color: rgb(var(--hi-rgb));
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      cursor: pointer;
      white-space: nowrap;
      transition:
        background 160ms ease,
        color 160ms ease,
        border-color 160ms ease,
        transform 140ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .copy-btn:hover {
      background: rgba(var(--hue-rgb), 0.36);
      border-color: rgba(var(--hi-rgb), 0.7);
      color: #FFFFFF;
    }

    .copy-btn:active {
      transform: scale(0.92);
    }

    .copy-btn[data-copied='true'] {
      background: rgba(var(--hi-rgb), 0.94);
      border-color: transparent;
      color: #14100C;
    }

    .back-footer {
      padding: 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.1em;
      color: rgba(255, 255, 255, 0.36);
    }

    .hint-line {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 10px;
      z-index: 2;
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.34);
      pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .card-flipper,
      .copy-btn,
      .sound-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian'>
      <canvas class='stage-canvas' aria-hidden='true'></canvas>

      <button
        class='sound-btn'
        type='button'
        data-sound='false'
        aria-label='Toggle card flip sound'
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

      <div class='scene'>
        <div class='card-tilt'>
          <div class='card-flipper' role='button' tabindex='0' data-flipped='false' aria-pressed='false' aria-label='Flip 3D holographic member pass card'>
            <div class='card-face front'>
              <canvas class='holo-canvas' aria-hidden='true'></canvas>
              <div class='front-top'>
                <span class='brand-lockup'>
                  <svg class='brand-mark' viewBox='0 0 20 20' fill='none' aria-hidden='true'>
                    <rect x='2' y='2' width='7' height='7' rx='2' fill='rgba(255,255,255,0.9)'/>
                    <rect x='11' y='2' width='7' height='7' rx='2' fill='rgb(var(--hue-rgb))'/>
                    <rect x='2' y='11' width='7' height='7' rx='2' fill='rgb(var(--sec-rgb))' fill-opacity='0.65'/>
                    <rect x='11' y='11' width='7' height='7' rx='2' fill='rgba(255,255,255,0.28)'/>
                  </svg>
                  <span class='brand-title'>PENG LET <span class='dot'>·</span> PRO</span>
                </span>
                <span class='metal-chip' aria-hidden='true'>
                  <svg class='chip-lines' viewBox='0 0 34 24' fill='none' stroke='#1A120A' stroke-width='0.9'>
                    <path d='M11 0v24M23 0v24M0 8h11M0 16h11M23 8h11M23 16h11M11 12h12'/>
                  </svg>
                </span>
              </div>

              <div class='front-bottom'>
                <div class='member-meta'>
                  <span class='member-label'>Optical Pass</span>
                  <span class='member-id'>MEMBER 0042</span>
                </div>
                <span class='tier-badge'>LIFETIME</span>
              </div>
            </div>

            <div class='card-face back'>
              <div class='mag-stripe' aria-hidden='true'></div>
              <div class='back-body'>
                <span class='back-kicker'>Member Pass ID</span>
                <div class='code-row'>
                  <span class='pass-code'>PL-8824-9041</span>
                  <button class='copy-btn' type='button' data-copied='false'>Copy</button>
                </div>
              </div>
              <div class='back-footer'>
                <span>VALID THRU · ∞</span>
                <span>TAP TO FLIP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class='hint-line' aria-hidden='true'>Move to tilt · Click to flip</div>
      <div class='obsidian-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminous3dHoloPassCard extends HTMLElement {
  static observedAttributes = ['flipped', 'hue', 'tilt-intensity', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._stageCanvas = this.shadowRoot.querySelector('.stage-canvas');
    this._stageCtx = this._stageCanvas.getContext('2d');
    this._holoCanvas = this.shadowRoot.querySelector('.holo-canvas');
    this._holoCtx = this._holoCanvas.getContext('2d');
    this._scene = this.shadowRoot.querySelector('.scene');
    this._cardTilt = this.shadowRoot.querySelector('.card-tilt');
    this._flipper = this.shadowRoot.querySelector('.card-flipper');
    this._copyBtn = this.shadowRoot.querySelector('.copy-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._flipped = false;
    this._hue = 'amber';
    this._tiltIntensity = 'vivid';
    this._sound = false;

    this._curPri = [...HUES.amber.primary];
    this._curSec = [...HUES.amber.sec];
    this._curHi = [...HUES.amber.hi];
    this._curDeep = [...HUES.amber.deep];

    this._targetRX = 0;
    this._targetRY = 0;
    this._curRX = 0;
    this._curRY = 0;
    this._velRX = 0;
    this._velRY = 0;
    this._hoverAmt = 0;
    this._hovered = false;
    this._phase = 0;

    this._copyTimer = null;
    this._raf = null;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _maxTiltDeg() {
    return this._tiltIntensity === 'subtle' ? 7.5 : 14;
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

  _playFlipWhoosh() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = 0.14;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.sin((i / sampleCount) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(640, now);
      filter.frequency.exponentialRampToValueAtTime(1900, now + 0.065);
      filter.frequency.exponentialRampToValueAtTime(480, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);

      // Subtle crisp card settle snap
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
      og.gain.setValueAtTime(0.0001, now + 0.055);
      og.gain.linearRampToValueAtTime(0.015, now + 0.06);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now + 0.055);
      osc.stop(now + 0.1);
    } catch (_) {}
  }

  _playCopyTick() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1046.5, now);
      osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.055);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch (_) {}
  }

  _clearTimers() {
    if (this._copyTimer) {
      clearTimeout(this._copyTimer);
      this._copyTimer = null;
    }
  }

  _setFlipped(next, withAudio, emit) {
    const val = Boolean(next);
    const changed = val !== this._flipped;
    this._flipped = val;
    this._flipper.dataset.flipped = val ? 'true' : 'false';
    this._flipper.setAttribute('aria-pressed', val ? 'true' : 'false');

    if (withAudio) this._playFlipWhoosh();

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-holo-card-flip', {
        bubbles: true,
        composed: true,
        detail: { flipped: val, hue: this._hue }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._scene.addEventListener('pointerenter', () => {
      this._hovered = true;
    });

    this._scene.addEventListener('pointermove', (e) => {
      if (this._isReducedMotion()) return;
      const rect = this._scene.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      const maxDeg = this._maxTiltDeg();
      this._targetRY = nx * maxDeg;
      this._targetRX = -ny * maxDeg;
      this._hovered = true;
    });

    this._scene.addEventListener('pointerleave', () => {
      this._hovered = false;
      this._targetRX = 0;
      this._targetRY = 0;
    });

    this._flipper.addEventListener('click', (e) => {
      const path = e.composedPath ? e.composedPath() : [e.target];
      if (path.includes(this._copyBtn)) return;
      e.stopPropagation();
      this._setFlipped(!this._flipped, true, true);
    });

    this._flipper.addEventListener('keydown', (e) => {
      if (e.target === this._copyBtn) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this._setFlipped(!this._flipped, true, true);
      }
    });

    this._copyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(PASS_CODE).catch(() => {});
      }
      this._copyBtn.dataset.copied = 'true';
      this._copyBtn.textContent = 'Copied ✓';
      this._playCopyTick();
      this.dispatchEvent(new CustomEvent('pg-holo-card-copy', {
        bubbles: true,
        composed: true,
        detail: { code: PASS_CODE }
      }));
      if (this._copyTimer) clearTimeout(this._copyTimer);
      this._copyTimer = setTimeout(() => {
        this._copyBtn.dataset.copied = 'false';
        this._copyBtn.textContent = 'Copy';
      }, 1600);
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playFlipWhoosh();
    });
  }

  _syncCanvas(canvas, ctx, w, h) {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawFrame(dt) {
    this._syncCanvas(this._stageCanvas, this._stageCtx, STAGE_W, STAGE_H);
    this._syncCanvas(this._holoCanvas, this._holoCtx, CARD_W, CARD_H);

    const pal = HUES[this._hue] || HUES.amber;
    const colorRate = dt > 0 ? Math.min(1, dt * 8) : 1;
    this._curPri = lerpRGB(this._curPri, pal.primary, colorRate);
    this._curSec = lerpRGB(this._curSec, pal.sec, colorRate);
    this._curHi = lerpRGB(this._curHi, pal.hi, colorRate);
    this._curDeep = lerpRGB(this._curDeep, pal.deep, colorRate);

    this._obsidian.style.setProperty('--hue-rgb', this._curPri.join(', '));
    this._obsidian.style.setProperty('--sec-rgb', this._curSec.join(', '));
    this._obsidian.style.setProperty('--hi-rgb', this._curHi.join(', '));

    // Damped spring tilt physics (~380ms settle on release)
    if (this._isReducedMotion()) {
      this._curRX = 0;
      this._curRY = 0;
      this._velRX = 0;
      this._velRY = 0;
    } else if (dt > 0) {
      const k = this._hovered ? 210 : 145;
      const c = this._hovered ? 24 : 18;
      const ax = (this._targetRX - this._curRX) * k - this._velRX * c;
      const ay = (this._targetRY - this._curRY) * k - this._velRY * c;
      this._velRX += ax * dt;
      this._velRY += ay * dt;
      this._curRX += this._velRX * dt;
      this._curRY += this._velRY * dt;
    }

    this._hoverAmt = lerp(this._hoverAmt, this._hovered ? 1 : 0, dt > 0 ? Math.min(1, dt * 9) : 1);

    this._cardTilt.style.transform =
      `rotateX(${this._curRX.toFixed(2)}deg) rotateY(${this._curRY.toFixed(2)}deg)`;

    const normX = this._curRY / Math.max(1, this._maxTiltDeg());
    const normY = -this._curRX / Math.max(1, this._maxTiltDeg());
    const lx = 50 + normX * 44;
    const ly = 42 + normY * 42;
    this._obsidian.style.setProperty('--lx', `${lx.toFixed(1)}%`);
    this._obsidian.style.setProperty('--ly', `${ly.toFixed(1)}%`);

    // 1. Background obsidian stage optical aura
    const sctx = this._stageCtx;
    sctx.clearRect(0, 0, STAGE_W, STAGE_H);
    const auraX = STAGE_W / 2 + normX * 26;
    const auraY = STAGE_H / 2 - 4 + normY * 18;
    const stageGrad = sctx.createRadialGradient(auraX, auraY, 10, auraX, auraY, 138);
    stageGrad.addColorStop(0, rgba(this._curPri, 0.24 + this._hoverAmt * 0.14));
    stageGrad.addColorStop(0.55, rgba(this._curDeep, 0.12));
    stageGrad.addColorStop(1, rgba(this._curDeep, 0));
    sctx.fillStyle = stageGrad;
    sctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // 2. Card surface holographic diagonal refraction beam + micro-dot glint matrix
    const hctx = this._holoCtx;
    hctx.clearRect(0, 0, CARD_W, CARD_H);

    const idleSweep = this._isReducedMotion() ? 0 : Math.sin(this._phase * 0.9) * 0.22;
    const beamPos = (0.5 + normX * 0.56 + normY * 0.26 + idleSweep * (1 - this._hoverAmt * 0.85));
    const bx = beamPos * CARD_W;
    const beamIntensity = 0.22 + this._hoverAmt * 0.42;

    // Diagonal holographic refraction beam
    hctx.save();
    const beamGrad = hctx.createLinearGradient(bx - 88, 0, bx + 88, CARD_H);
    beamGrad.addColorStop(0, rgba(this._curPri, 0));
    beamGrad.addColorStop(0.32, rgba(this._curPri, beamIntensity * 0.58));
    beamGrad.addColorStop(0.48, rgba(this._curHi, beamIntensity * 0.92));
    beamGrad.addColorStop(0.58, rgba(this._curSec, beamIntensity * 0.68));
    beamGrad.addColorStop(0.76, rgba(this._curPri, beamIntensity * 0.28));
    beamGrad.addColorStop(1, rgba(this._curPri, 0));
    hctx.fillStyle = beamGrad;
    hctx.fillRect(0, 0, CARD_W, CARD_H);

    // Secondary crisp narrow specular glass streak
    const streakGrad = hctx.createLinearGradient(bx - 34, 0, bx + 34, CARD_H);
    streakGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    streakGrad.addColorStop(0.5, rgba(this._curHi, 0.16 + this._hoverAmt * 0.28));
    streakGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    hctx.fillStyle = streakGrad;
    hctx.fillRect(0, 0, CARD_W, CARD_H);

    // Micro-dot optical reflection matrix modulated by beam distance
    const cols = 15;
    const rows = 9;
    const padX = 16;
    const padY = 16;
    const stepX = (CARD_W - padX * 2) / (cols - 1);
    const stepY = (CARD_H - padY * 2) / (rows - 1);

    for (let r = 0; r < rows; r++) {
      const y = padY + r * stepY;
      for (let c = 0; c < cols; c++) {
        const x = padX + c * stepX;
        // Signed diagonal distance from tilted refraction axis
        const diagCenter = bx + (y - CARD_H * 0.5) * 0.52;
        const dist = Math.abs(x - diagCenter);
        const falloff = Math.max(0, 1 - dist / 64);
        const glint = falloff * falloff;
        const alpha = 0.045 + glint * (0.28 + this._hoverAmt * 0.42);
        const radius = 0.72 + glint * 0.55;
        hctx.fillStyle = glint > 0.45 ? rgba(this._curHi, alpha) : rgba(this._curSec, alpha);
        hctx.beginPath();
        hctx.arc(x, y, radius, 0, Math.PI * 2);
        hctx.fill();
      }
    }

    // Subtle pointer-following corner radial bloom
    const spotX = (lx / 100) * CARD_W;
    const spotY = (ly / 100) * CARD_H;
    const spotGrad = hctx.createRadialGradient(spotX, spotY, 4, spotX, spotY, 96);
    spotGrad.addColorStop(0, rgba(this._curHi, 0.16 + this._hoverAmt * 0.24));
    spotGrad.addColorStop(0.55, rgba(this._curPri, 0.08 + this._hoverAmt * 0.12));
    spotGrad.addColorStop(1, rgba(this._curPri, 0));
    hctx.fillStyle = spotGrad;
    hctx.fillRect(0, 0, CARD_W, CARD_H);

    hctx.restore();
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
    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawTilt = this.getAttribute('tilt-intensity');
    if (rawTilt === 'subtle' || rawTilt === 'vivid') {
      this._tiltIntensity = rawTilt;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawFlipped = this.getAttribute('flipped');
    if (rawFlipped !== null) {
      const next = rawFlipped === 'true';
      if (next !== this._flipped) {
        this._setFlipped(next, false, false);
      }
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = HUES[this._hue] || HUES.amber;
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._syncSoundUI();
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

    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'amber';
    const rawTilt = this.getAttribute('tilt-intensity');
    this._tiltIntensity = rawTilt === 'subtle' || rawTilt === 'vivid' ? rawTilt : 'vivid';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    const rawFlipped = this.getAttribute('flipped');
    const flipped = rawFlipped === 'true';

    this._copyBtn.dataset.copied = 'false';
    this._copyBtn.textContent = 'Copy';

    const pal = HUES[this._hue];
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];

    this._hovered = false;
    this._hoverAmt = 0;
    this._targetRX = 0;
    this._targetRY = 0;
    this._curRX = 0;
    this._curRY = 0;
    this._velRX = 0;
    this._velRY = 0;

    this._syncSoundUI();
    this._setFlipped(flipped, false, false);
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-luminous-3d-holo-pass-card')) {
  customElements.define('pg-luminous-3d-holo-pass-card', PgLuminous3dHoloPassCard);
}
