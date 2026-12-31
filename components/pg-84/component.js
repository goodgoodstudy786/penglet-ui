const STAGE_W = 292;
const STAGE_H = 168;
const BTN_W = 186;
const BTN_H = 54;
const BTN_CX = STAGE_W / 2;
const BTN_CY = STAGE_H / 2 + 2;
const BTN_R = BTN_H / 2;
const LOAD_MS = 750;
const DONE_HOLD_MS = 1800;
const BURST_MS = 380;

const HUES = {
  amber: { primary: [255, 138, 52], sec: [255, 214, 134], deep: [194, 72, 16] },
  rose: { primary: [244, 63, 142], sec: [255, 152, 206], deep: [164, 24, 96] },
  cyan: { primary: [56, 189, 248], sec: [164, 238, 255], deep: [14, 108, 196] },
  violet: { primary: [168, 85, 247], sec: [220, 174, 255], deep: [104, 38, 196] }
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

// Sample a point along the rounded pill capsule perimeter (t in [0, 1))
function pointOnPill(t, cx, cy, w, h) {
  const r = h / 2;
  const straight = Math.max(0, w - h);
  const arcLen = Math.PI * r;
  const perim = straight * 2 + arcLen * 2;
  let d = (((t % 1) + 1) % 1) * perim;

  // Top straight (left -> right)
  if (d < straight) {
    return { x: cx - straight / 2 + d, y: cy - r };
  }
  d -= straight;
  // Right semicircle (-PI/2 -> +PI/2)
  if (d < arcLen) {
    const a = -Math.PI / 2 + (d / arcLen) * Math.PI;
    return { x: cx + straight / 2 + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  }
  d -= arcLen;
  // Bottom straight (right -> left)
  if (d < straight) {
    return { x: cx + straight / 2 - d, y: cy + r };
  }
  d -= straight;
  // Left semicircle (+PI/2 -> +3PI/2)
  const a = Math.PI / 2 + (d / arcLen) * Math.PI;
  return { x: cx - straight / 2 + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 312px;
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
      width: 292px;
      height: 168px;
      border-radius: 24px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lcb-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lcb-outer-shadow, 0 8px 22px rgba(6, 6, 12, 0.24), 0 24px 48px -14px rgba(6, 6, 12, 0.42));
      display: flex;
      align-items: center;
      justify-content: center;
      --hue-rgb: 255, 138, 52;
      --sec-rgb: 255, 214, 134;
    }

    .bg-canvas,
    .fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
    }

    .bg-canvas { z-index: 0; }
    .fx-canvas { z-index: 4; }

    .obsidian-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 6;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -16px 26px -18px rgba(var(--hue-rgb), 0.36);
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
      top: 11px;
      right: 11px;
      z-index: 5;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(16, 17, 25, 0.56);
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
      color: rgba(255, 255, 255, 0.9);
      border-color: rgba(255, 255, 255, 0.26);
      background: rgba(28, 30, 42, 0.72);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn:focus-visible,
    .cta-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 3px;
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

    /* 54px Tall Sculptural Dark Glass Primary CTA Pill */
    .cta-btn {
      appearance: none;
      position: relative;
      z-index: 2;
      margin-top: 4px;
      width: 186px;
      height: 54px;
      padding: 0 22px;
      border: 0;
      border-radius: 999px;
      background: rgba(18, 19, 28, 0.68);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      color: rgba(255, 255, 255, 0.95);
      font-family: inherit;
      font-size: 0.875rem;
      font-weight: 590;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      cursor: pointer;
      overflow: hidden;
      --mx: 50%;
      --my: 50%;
      --spot: 0;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.2),
        inset 0 -10px 18px -12px rgba(var(--hue-rgb), 0.34),
        0 10px 26px -8px rgba(0, 0, 0, 0.85),
        0 0 22px -8px rgba(var(--hue-rgb), 0.35);
      transition:
        transform 180ms cubic-bezier(0.34, 1.48, 0.64, 1),
        background 240ms ease,
        box-shadow 240ms ease;
    }

    /* 0ms instant physical micro-compression on press */
    .cta-btn.is-pressed,
    .cta-btn:active {
      transform: scale(0.96);
      transition-duration: 0ms;
    }

    .cta-btn[data-state='done'] {
      background: linear-gradient(135deg, rgba(var(--hue-rgb), 0.26) 0%, rgba(22, 24, 34, 0.78) 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        inset 0 0 20px -4px rgba(var(--hue-rgb), 0.42),
        0 10px 28px -6px rgba(0, 0, 0, 0.82),
        0 0 32px -4px rgba(var(--hue-rgb), 0.62);
    }

    /* Interactive Specular Spotlight across glass surface */
    .cta-spotlight {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      opacity: var(--spot);
      background: radial-gradient(
        92px circle at var(--mx) var(--my),
        rgba(255, 255, 255, 0.22) 0%,
        rgba(var(--sec-rgb), 0.16) 34%,
        transparent 72%
      );
      transition: opacity 200ms ease;
    }

    /* Directional 1px specular border + hover pointer catch-light */
    .cta-btn::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background:
        radial-gradient(
          96px circle at var(--mx) var(--my),
          rgba(255, 255, 255, calc(var(--spot) * 0.85)) 0%,
          rgba(var(--sec-rgb), calc(var(--spot) * 0.45)) 36%,
          transparent 70%
        ),
        linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.36) 0%,
          rgba(255, 255, 255, 0.08) 38%,
          rgba(255, 255, 255, 0.04) 64%,
          rgba(var(--hue-rgb), 0.42) 100%
        );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
      z-index: 3;
    }

    .icon-slot {
      position: relative;
      z-index: 2;
      width: 18px;
      height: 18px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .glyph {
      position: absolute;
      width: 17px;
      height: 17px;
      display: block;
      transition:
        opacity 180ms ease,
        transform 220ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .glyph-idle {
      color: rgba(var(--sec-rgb), 0.96);
      filter: drop-shadow(0 0 6px rgba(var(--hue-rgb), 0.65));
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }

    .glyph-loading {
      opacity: 0;
      transform: scale(0.6);
      color: #FFFFFF;
      filter: drop-shadow(0 0 6px rgba(var(--hue-rgb), 0.9));
    }

    .glyph-done {
      opacity: 0;
      transform: scale(0.55);
      color: #FFFFFF;
      filter: drop-shadow(0 0 8px rgba(var(--sec-rgb), 0.95));
    }

    .cta-btn[data-state='loading'] .glyph-idle,
    .cta-btn[data-state='done'] .glyph-idle {
      opacity: 0;
      transform: scale(0.55) rotate(-25deg);
    }

    .cta-btn[data-state='loading'] .glyph-loading {
      opacity: 1;
      transform: scale(1);
    }

    .cta-btn[data-state='done'] .glyph-done {
      opacity: 1;
      transform: scale(1);
    }

    .spinner-arc {
      transform-origin: center;
      animation: photon-spin 720ms linear infinite;
    }

    .check-path {
      stroke-dasharray: 22;
      stroke-dashoffset: 22;
      transition: stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1) 40ms;
    }

    .cta-btn[data-state='done'] .check-path {
      stroke-dashoffset: 0;
    }

    .cta-label {
      position: relative;
      z-index: 2;
      white-space: nowrap;
      text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
    }

    .hint-line {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 14px;
      z-index: 2;
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.34);
      pointer-events: none;
    }

    @keyframes photon-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      .cta-btn,
      .sound-btn,
      .glyph,
      .check-path {
        transition-duration: 0.01ms !important;
      }
      .spinner-arc {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian'>
      <canvas class='bg-canvas' aria-hidden='true'></canvas>

      <button
        class='sound-btn'
        type='button'
        data-sound='false'
        aria-label='Toggle glass resonance sound'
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

      <button class='cta-btn' type='button' data-state='idle' aria-live='polite'>
        <span class='cta-spotlight' aria-hidden='true'></span>
        <span class='icon-slot' aria-hidden='true'>
          <svg class='glyph glyph-idle' viewBox='0 0 18 18' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round'>
            <path d='M9 2.2 10.6 6.7 15.1 8.3 10.6 9.9 9 14.4 7.4 9.9 2.9 8.3 7.4 6.7 9 2.2Z'/>
            <path d='M14.2 3.2v2.2M13.1 4.3h2.2'/>
          </svg>
          <svg class='glyph glyph-loading' viewBox='0 0 18 18' fill='none' aria-hidden='true'>
            <circle cx='9' cy='9' r='6.2' stroke='rgba(255,255,255,0.18)' stroke-width='1.7'/>
            <path class='spinner-arc' d='M9 2.8a6.2 6.2 0 0 1 6.2 6.2' stroke='currentColor' stroke-width='1.85' stroke-linecap='round'/>
          </svg>
          <svg class='glyph glyph-done' viewBox='0 0 18 18' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <path class='check-path' d='M4.2 9.4 7.5 12.6 14 5.8'/>
          </svg>
        </span>
        <span class='cta-label'>Save Preset</span>
      </button>

      <canvas class='fx-canvas' aria-hidden='true'></canvas>
      <div class='hint-line' aria-hidden='true'>Hover to track · Click to commit</div>
      <div class='obsidian-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousLiquidCtaButton extends HTMLElement {
  static observedAttributes = ['state', 'hue', 'particles', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._bgCanvas = this.shadowRoot.querySelector('.bg-canvas');
    this._bgCtx = this._bgCanvas.getContext('2d');
    this._fxCanvas = this.shadowRoot.querySelector('.fx-canvas');
    this._fxCtx = this._fxCanvas.getContext('2d');
    this._ctaBtn = this.shadowRoot.querySelector('.cta-btn');
    this._ctaLabel = this.shadowRoot.querySelector('.cta-label');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._state = 'idle';
    this._hue = 'amber';
    this._particlesEnabled = true;
    this._sound = false;

    this._curPri = [...HUES.amber.primary];
    this._curSec = [...HUES.amber.sec];
    this._curDeep = [...HUES.amber.deep];

    this._hovered = false;
    this._hoverAmt = 0;
    this._orbitPos = 0;
    this._shockwave = 0;
    this._particles = [];
    this._phase = 0;

    this._loadTimer = null;
    this._resetTimer = null;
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

  _playPressTick() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(940, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.018);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.02, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.026);
    } catch (_) {}
  }

  _playGlassResonance() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [880, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.024);
        g.gain.setValueAtTime(0.0001, now + idx * 0.024);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.03 : 0.016, now + idx * 0.024 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.024 + 0.34);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + idx * 0.024);
        osc.stop(now + idx * 0.024 + 0.36);
      });
    } catch (_) {}
  }

  _clearTimers() {
    if (this._loadTimer) {
      clearTimeout(this._loadTimer);
      this._loadTimer = null;
    }
    if (this._resetTimer) {
      clearTimeout(this._resetTimer);
      this._resetTimer = null;
    }
  }

  _spawnBurstParticles() {
    if (!this._particlesEnabled || this._isReducedMotion()) return;
    const count = 16;
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const origin = pointOnPill(t, BTN_CX, BTN_CY, BTN_W, BTN_H);
      const outAngle = Math.atan2(origin.y - BTN_CY, origin.x - BTN_CX) + (Math.random() - 0.5) * 0.28;
      const speed = 64 + (i % 4) * 22 + Math.random() * 18;
      this._particles.push({
        x: origin.x,
        y: origin.y,
        vx: Math.cos(outAngle) * speed,
        vy: Math.sin(outAngle) * speed,
        born: now,
        life: BURST_MS + (i % 3) * 35,
        size: 2.2 + (i % 3) * 1.15,
        star: i % 2 === 0
      });
    }
  }

  _applyState(nextState, triggerFX = false, emit = false) {
    const valid = nextState === 'loading' || nextState === 'done' ? nextState : 'idle';
    const changed = valid !== this._state;
    this._state = valid;
    this._ctaBtn.dataset.state = valid;

    if (valid === 'loading') {
      this._ctaLabel.textContent = 'Saving...';
    } else if (valid === 'done') {
      this._ctaLabel.textContent = 'Saved';
      if (triggerFX) {
        this._shockwave = 1;
        this._spawnBurstParticles();
        this._playGlassResonance();
      }
    } else {
      this._ctaLabel.textContent = 'Save Preset';
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-cta-state-change', {
        bubbles: true,
        composed: true,
        detail: { state: valid, hue: this._hue }
      }));
    }

    if (this._isReducedMotion()) {
      this._drawFrames(0, performance.now());
    }
  }

  _runCommitFlow() {
    this._clearTimers();
    this._playPressTick();
    this._applyState('loading', false, true);

    this._loadTimer = setTimeout(() => {
      this._loadTimer = null;
      this._applyState('done', true, true);

      this._resetTimer = setTimeout(() => {
        this._resetTimer = null;
        this._applyState('idle', false, true);
      }, DONE_HOLD_MS);
    }, LOAD_MS);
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
      if (this._sound) this._playGlassResonance();
      this.dispatchEvent(new CustomEvent('pg-cta-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    const updateSpotlight = (e) => {
      const rect = this._ctaBtn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const pctX = ((e.clientX - rect.left) / rect.width) * 100;
      const pctY = ((e.clientY - rect.top) / rect.height) * 100;
      this._ctaBtn.style.setProperty('--mx', `${pctX.toFixed(1)}%`);
      this._ctaBtn.style.setProperty('--my', `${pctY.toFixed(1)}%`);
      this._ctaBtn.style.setProperty('--spot', '1');
    };

    this._ctaBtn.addEventListener('pointerenter', (e) => {
      this._hovered = true;
      updateSpotlight(e);
    });

    this._ctaBtn.addEventListener('pointermove', (e) => {
      this._hovered = true;
      updateSpotlight(e);
    });

    this._ctaBtn.addEventListener('pointerleave', () => {
      this._hovered = false;
      this._ctaBtn.classList.remove('is-pressed');
      this._ctaBtn.style.setProperty('--spot', '0');
    });

    this._ctaBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this._ctaBtn.classList.add('is-pressed');
      updateSpotlight(e);
    });

    const clearPress = () => {
      this._ctaBtn.classList.remove('is-pressed');
    };
    this._ctaBtn.addEventListener('pointerup', clearPress);
    this._ctaBtn.addEventListener('pointercancel', clearPress);

    this._ctaBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._runCommitFlow();
    });
  }

  _syncCanvasSize(canvas) {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const cw = Math.round(STAGE_W * dpr);
    const ch = Math.round(STAGE_H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    return dpr;
  }

  _drawStarburst(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.translate(x, y);

    // Soft bloom halo
    const g = ctx.createRadialGradient(0, 0, 0.2, 0, 0, r * 3.4);
    g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.1)})`);
    g.addColorStop(0.38, rgba(color, alpha * 0.7));
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3.4, 0, Math.PI * 2);
    ctx.fill();

    // 4-point fine optical diamond star flare
    ctx.beginPath();
    const spike = r * 2.1;
    const pinch = r * 0.42;
    ctx.moveTo(0, -spike);
    ctx.quadraticCurveTo(pinch, -pinch, spike, 0);
    ctx.quadraticCurveTo(pinch, pinch, 0, spike);
    ctx.quadraticCurveTo(-pinch, pinch, -spike, 0);
    ctx.quadraticCurveTo(-pinch, -pinch, 0, -spike);
    ctx.closePath();
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fill();

    ctx.restore();
  }

  _drawFrames(dt, now) {
    const pri = this._curPri;
    const sec = this._curSec;
    const deep = this._curDeep;
    this._obsidian.style.setProperty('--hue-rgb', `${pri[0]}, ${pri[1]}, ${pri[2]}`);
    this._obsidian.style.setProperty('--sec-rgb', `${sec[0]}, ${sec[1]}, ${sec[2]}`);

    const isLoading = this._state === 'loading';
    const isDone = this._state === 'done';

    // 1. Backdrop Canvas: obsidian atmosphere, grounded button aura & confirmation shockwave
    {
      const ctx = this._bgCtx;
      const dpr = this._syncCanvasSize(this._bgCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      ctx.fillStyle = '#06060A';
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const breathe = 1 + 0.06 * Math.sin(this._phase * 2.1);
      const auraStrength = 0.22 + this._hoverAmt * 0.16 + (isLoading ? 0.18 : 0) + (isDone ? 0.24 : 0);
      const aura = ctx.createRadialGradient(BTN_CX, BTN_CY, 10, BTN_CX, BTN_CY, 118 * breathe);
      aura.addColorStop(0, rgba(pri, auraStrength));
      aura.addColorStop(0.5, rgba(deep, auraStrength * 0.44));
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      // Floor ambient light bleed directly beneath the CTA capsule
      const floor = ctx.createRadialGradient(BTN_CX, BTN_CY + 34, 4, BTN_CX, BTN_CY + 34, 78);
      floor.addColorStop(0, rgba(sec, 0.28 + this._hoverAmt * 0.14 + (isDone ? 0.18 : 0)));
      floor.addColorStop(0.55, rgba(pri, 0.12));
      floor.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(BTN_CX, BTN_CY + 34);
      ctx.scale(1.5, 0.42);
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fillStyle = floor;
      ctx.fill();
      ctx.restore();

      // Expanding luminous confirmation shockwave ring on done
      if (this._shockwave > 0.01) {
        const prog = 1 - this._shockwave;
        const swW = BTN_W + prog * 56;
        const swH = BTN_H + prog * 36;
        const swR = swH / 2;
        const sx = BTN_CX - swW / 2;
        const sy = BTN_CY - swH / 2;
        ctx.beginPath();
        ctx.moveTo(sx + swR, sy);
        ctx.arcTo(sx + swW, sy, sx + swW, sy + swH, swR);
        ctx.arcTo(sx + swW, sy + swH, sx, sy + swH, swR);
        ctx.arcTo(sx, sy + swH, sx, sy, swR);
        ctx.arcTo(sx, sy, sx + swW, sy, swR);
        ctx.closePath();
        ctx.strokeStyle = rgba(sec, this._shockwave * 0.65);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.restore();
    }

    // 2. Foreground FX Canvas: orbital luminous border stream + 16 starburst completion particles
    {
      const ctx = this._fxCtx;
      const dpr = this._syncCanvasSize(this._fxCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Flowing luminous border comet orbiting the 186x54px button rim
      const streamAlpha = Math.max(0.28, this._hoverAmt * 0.92, isLoading ? 1.0 : 0, isDone ? 0.72 : 0);
      const trailSteps = isLoading ? 26 : 20;
      const trailSpan = isLoading ? 0.24 : 0.16;

      for (let i = 0; i < trailSteps; i++) {
        const u = i / (trailSteps - 1);
        const tPos = this._orbitPos - (1 - u) * trailSpan;
        const pt = pointOnPill(tPos, BTN_CX, BTN_CY, BTN_W, BTN_H);
        const fade = Math.pow(u, 2.2) * streamAlpha;
        const col = lerpRGB(pri, [255, 255, 255], Math.pow(u, 2.4));

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.0 + u * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = rgba(col, fade * 0.88);
        ctx.fill();
      }

      // Bright leading head glint on the orbital rim
      const head = pointOnPill(this._orbitPos, BTN_CX, BTN_CY, BTN_W, BTN_H);
      const headHalo = ctx.createRadialGradient(head.x, head.y, 0.4, head.x, head.y, 10 + this._hoverAmt * 4);
      headHalo.addColorStop(0, `rgba(255, 255, 255, ${(0.9 * streamAlpha).toFixed(2)})`);
      headHalo.addColorStop(0.38, rgba(sec, 0.55 * streamAlpha));
      headHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = headHalo;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 14, 0, Math.PI * 2);
      ctx.fill();

      // Update & render 16 glowing starburst completion particles (380ms airy 360-deg fade)
      if (this._particles.length > 0) {
        const alive = [];
        for (let i = 0; i < this._particles.length; i++) {
          const p = this._particles[i];
          const age = now - p.born;
          if (age >= p.life) continue;
          const t = age / p.life;
          const drag = Math.pow(0.06, dt);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const alpha = Math.pow(1 - t, 1.55);
          const sz = p.size * (1 - t * 0.45);
          if (p.star) {
            this._drawStarburst(ctx, p.x, p.y, sz, sec, alpha);
          } else {
            const g = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, sz * 2.8);
            g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
            g.addColorStop(0.45, rgba(pri, alpha * 0.72));
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, sz * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
          alive.push(p);
        }
        this._particles = alive;
      }

      ctx.restore();
    }
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      const pal = HUES[this._hue] || HUES.amber;
      this._curPri = [...pal.primary];
      this._curSec = [...pal.sec];
      this._curDeep = [...pal.deep];
      this._drawFrames(0, performance.now());
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.04, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      this._phase += dt;

      // Smooth hue transition
      const pal = HUES[this._hue] || HUES.amber;
      const hf = Math.min(1, dt * 11);
      this._curPri = lerpRGB(this._curPri, pal.primary, hf);
      this._curSec = lerpRGB(this._curSec, pal.sec, hf);
      this._curDeep = lerpRGB(this._curDeep, pal.deep, hf);

      // Smooth hover intensity & orbital rim speed
      const targetHover = this._hovered ? 1 : 0;
      this._hoverAmt += (targetHover - this._hoverAmt) * Math.min(1, dt * 10);
      const orbitSpeed = this._state === 'loading' ? 0.92 : (this._hovered ? 0.34 : 0.14);
      this._orbitPos = (this._orbitPos + orbitSpeed * dt) % 1;

      if (this._shockwave > 0.005) {
        this._shockwave = Math.max(0, this._shockwave - dt * 2.4);
      }

      this._drawFrames(dt, now);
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

    const rawParticles = this.getAttribute('particles');
    if (rawParticles !== null) {
      this._particlesEnabled = rawParticles !== 'false';
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawState = this.getAttribute('state');
    if (rawState === 'idle' || rawState === 'loading' || rawState === 'done') {
      if (rawState !== this._state) {
        this._clearTimers();
        this._applyState(rawState, rawState === 'done', false);
      }
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = HUES[this._hue] || HUES.amber;
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curDeep = [...pal.deep];
    this._syncSoundUI();
    this._drawFrames(0, performance.now());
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
    const rawParticles = this.getAttribute('particles');
    this._particlesEnabled = rawParticles !== 'false';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    const rawState = this.getAttribute('state');
    const st = rawState === 'loading' || rawState === 'done' ? rawState : 'idle';

    const pal = HUES[this._hue];
    this._curPri = [...pal.primary];
    this._curSec = [...pal.sec];
    this._curDeep = [...pal.deep];
    this._particles = [];
    this._shockwave = 0;
    this._applyState(st, false, false);
    this._drawFrames(0, performance.now());
  }
}

if (!customElements.get('pg-luminous-liquid-cta-button')) {
  customElements.define('pg-luminous-liquid-cta-button', PgLuminousLiquidCtaButton);
}
