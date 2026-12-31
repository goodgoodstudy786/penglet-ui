const CARD_W = 264;
const CARD_H = 248;
const ANCHOR_X = CARD_W / 2;
const ANCHOR_Y = 34;
const REST_Y = 128;
const BEAD_R = 9; // 18px diameter
const MAX_STRETCH = 50;
const THRESHOLD_DY = 26;
const BLOOM_DURATION = 260;

const HUES = {
  amber: {
    core: [255, 224, 168],
    beam: [255, 168, 76],
    deep: [234, 108, 36]
  },
  cyan: {
    core: [196, 244, 255],
    beam: [56, 189, 248],
    deep: [14, 116, 204]
  },
  violet: {
    core: [236, 212, 255],
    beam: [172, 98, 255],
    deep: [118, 52, 214]
  },
  rose: {
    core: [255, 208, 232],
    beam: [248, 86, 158],
    deep: [198, 36, 112]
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

function createDustParticles(count = 16) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const seed = (i * 1.6180339) % 1;
    const seed2 = ((i * 2.7182818) + 0.37) % 1;
    list.push({
      y: 52 + seed * 164,
      nx: (seed2 - 0.5) * 1.65, // normalized horizontal offset inside cone
      speed: 8 + (i % 5) * 3.1,
      radius: 0.9 + (i % 4) * 0.42,
      phase: i * 1.35,
      driftAmp: 3.5 + (i % 3) * 2.6,
      alpha: 0.4 + (i % 5) * 0.12
    });
  }
  return list;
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

    .pull-card {
      position: relative;
      width: 264px;
      height: 248px;
      border-radius: 26px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lpc-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lpc-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.28), 0 26px 52px -14px rgba(6, 6, 12, 0.46));
      cursor: grab;
      touch-action: none;
      --beam-rgb: 255, 168, 76;
      --lit-amt: 1;
    }

    .pull-card.is-pulling {
      cursor: grabbing;
    }

    .pull-card:focus-visible,
    .sound-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .scene-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 0;
      pointer-events: none;
    }

    .glass-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 4;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.2),
        inset 0 0 24px -6px rgba(var(--beam-rgb), calc(0.06 + var(--lit-amt) * 0.34)),
        inset 0 -20px 28px -14px rgba(var(--beam-rgb), calc(0.05 + var(--lit-amt) * 0.44)),
        inset 16px 0 22px -16px rgba(var(--beam-rgb), calc(0.04 + var(--lit-amt) * 0.24)),
        inset -16px 0 22px -16px rgba(var(--beam-rgb), calc(0.04 + var(--lit-amt) * 0.24));
    }

    .glass-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.32) 0%,
        rgba(255, 255, 255, 0.06) 38%,
        rgba(255, 255, 255, 0.03) 64%,
        rgba(255, 255, 255, 0.2) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    .sound-btn {
      appearance: none;
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 5;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(16, 17, 24, 0.56);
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
      color: rgba(255, 255, 255, 0.88);
      border-color: rgba(255, 255, 255, 0.26);
      background: rgba(28, 30, 42, 0.72);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn[data-sound='true'] {
      color: rgba(255, 255, 255, 0.94);
      border-color: rgba(var(--beam-rgb), 0.48);
      box-shadow: 0 0 10px -2px rgba(var(--beam-rgb), 0.45);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='true'] .icon-muted { display: none; }
    .sound-btn[data-sound='false'] .icon-on { display: none; }

    /* Bottom status capsule / muted OFF prompt */
    .footer-hud {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 16px;
      z-index: 3;
      display: flex;
      justify-content: center;
      align-items: center;
      pointer-events: none;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 26px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(18, 18, 26, 0.56);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      font-size: 0.6875rem;
      font-weight: 560;
      letter-spacing: 0.01em;
      color: rgba(255, 255, 255, 0.92);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.14),
        0 4px 16px -4px rgba(var(--beam-rgb), 0.42);
      transition:
        opacity 220ms ease,
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 220ms ease,
        background 220ms ease;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgb(var(--beam-rgb));
      box-shadow: 0 0 8px rgba(var(--beam-rgb), 0.95);
    }

    .off-prompt {
      position: absolute;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: rgba(204, 214, 240, 0.48);
      transition: opacity 220ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pull-card[data-lit='true'] .status-pill {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    .pull-card[data-lit='true'] .off-prompt {
      opacity: 0;
      transform: translateY(4px);
    }

    .pull-card[data-lit='false'] .status-pill {
      opacity: 0;
      transform: translateY(-4px) scale(0.94);
    }

    .pull-card[data-lit='false'] .off-prompt {
      opacity: 1;
      transform: translateY(0);
    }

    @media (prefers-reduced-motion: reduce) {
      .sound-btn,
      .status-pill,
      .off-prompt {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div
      class='pull-card drag-handle'
      role='switch'
      tabindex='0'
      aria-checked='true'
      aria-label='Luminous pull-cord ambient switch'
      data-lit='true'
    >
      <canvas class='scene-canvas' aria-hidden='true'></canvas>

      <button
        class='sound-btn'
        type='button'
        data-sound='false'
        aria-label='Toggle switch click sound'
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

      <div class='footer-hud'>
        <div class='status-pill'>
          <span class='status-dot' aria-hidden='true'></span>
          <span>Ambient On</span>
        </div>
        <span class='off-prompt'>Pull cord to switch</span>
      </div>

      <div class='glass-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousPullCordSwitch extends HTMLElement {
  static observedAttributes = ['lit', 'hue', 'dust', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.pull-card');
    this._canvas = this.shadowRoot.querySelector('.scene-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._lit = true;
    this._hue = 'amber';
    this._dustEnabled = true;
    this._sound = false;

    // Interpolated lighting & hue state
    this._litAmount = 1;
    this._litFrom = 1;
    this._litTo = 1;
    this._litAnimStart = 0;
    this._coreRgb = [...HUES.amber.core];
    this._beamRgb = [...HUES.amber.beam];
    this._deepRgb = [...HUES.amber.deep];
    this._thresholdFlash = 0;

    // Cord & bead 2D spring-pendulum physics
    this._beadX = ANCHOR_X;
    this._beadY = REST_Y;
    this._vx = 0;
    this._vy = 0;
    this._midLagX = 0;

    // Drag tracking
    this._dragging = false;
    this._pointerId = null;
    this._downX = 0;
    this._downY = 0;
    this._downTime = 0;
    this._maxDragDist = 0;
    this._grabDyOffset = 0;
    this._toggledThisDrag = false;
    this._swingSideSign = 1;

    this._dust = createDustParticles(16);
    this._phase = 0;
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

  // Crisp mechanical dual-pulse switch click (two micro transients 22ms apart)
  _playSwitchClick(turningOn) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      const pulses = turningOn
        ? [
            { t: 0, f0: 2100, f1: 720, gain: 0.032, dur: 0.016, type: 'triangle' },
            { t: 0.022, f0: 1380, f1: 420, gain: 0.038, dur: 0.028, type: 'sine' }
          ]
        : [
            { t: 0, f0: 1620, f1: 580, gain: 0.028, dur: 0.015, type: 'triangle' },
            { t: 0.022, f0: 920, f1: 290, gain: 0.032, dur: 0.026, type: 'sine' }
          ];

      for (const p of pulses) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(p.f0, now + p.t);
        osc.frequency.exponentialRampToValueAtTime(p.f1, now + p.t + p.dur);
        g.gain.setValueAtTime(0.0001, now + p.t);
        g.gain.linearRampToValueAtTime(p.gain, now + p.t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.t + p.dur + 0.004);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + p.t);
        osc.stop(now + p.t + p.dur + 0.008);
      }
    } catch (_) {}
  }

  _playSoftRebound() {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.028);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.014, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.036);
    } catch (_) {}
  }

  _localCoords(e) {
    const rect = this._card.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: ANCHOR_X, y: REST_Y };
    return {
      x: ((e.clientX - rect.left) / rect.width) * CARD_W,
      y: ((e.clientY - rect.top) / rect.height) * CARD_H
    };
  }

  _setLit(nextLit, emit = false, withSound = false) {
    const val = Boolean(nextLit);
    const changed = val !== this._lit;
    this._lit = val;
    this._card.dataset.lit = val ? 'true' : 'false';
    this._card.setAttribute('aria-checked', val ? 'true' : 'false');

    if (this._isReducedMotion()) {
      this._litAmount = val ? 1 : 0;
      this._litFrom = this._litAmount;
      this._litTo = this._litAmount;
    } else {
      this._litFrom = this._litAmount;
      this._litTo = val ? 1 : 0;
      this._litAnimStart = performance.now();
    }

    if (changed) {
      this._thresholdFlash = 1;
      if (withSound) this._playSwitchClick(val);
      if (emit) {
        this.dispatchEvent(new CustomEvent('pg-pull-cord-change', {
          bubbles: true,
          composed: true,
          detail: { lit: val, hue: this._hue }
        }));
      }
    }

    if (this._isReducedMotion()) {
      this._drawFrame(0);
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._soundBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playSwitchClick(this._lit);
      this.dispatchEvent(new CustomEvent('pg-pull-cord-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.composedPath().includes(this._soundBtn)) return;
      e.preventDefault();

      const pt = this._localCoords(e);
      this._dragging = true;
      this._pointerId = e.pointerId;
      this._downX = pt.x;
      this._downY = pt.y;
      this._downTime = performance.now();
      this._maxDragDist = 0;
      this._toggledThisDrag = false;
      this._grabDyOffset = Math.max(-18, Math.min(18, pt.y - this._beadY));
      this._vx = 0;
      this._vy = 0;

      this._card.classList.add('is-pulling');
      try {
        this._card.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._card.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      const pt = this._localCoords(e);
      const moveDist = Math.hypot(pt.x - this._downX, pt.y - this._downY);
      if (moveDist > this._maxDragDist) this._maxDragDist = moveDist;

      // Progressive elastic resistance on downward pull
      const rawDown = Math.max(0, (pt.y - this._grabDyOffset) - REST_Y);
      const effDy = MAX_STRETCH * (1 - Math.exp(-rawDown / 50));
      const rawSide = pt.x - ANCHOR_X;
      const effDx = Math.max(-36, Math.min(36, rawSide * 0.56));

      this._beadX = ANCHOR_X + effDx;
      this._beadY = REST_Y + effDy;

      // Cross threshold -> immediate mechanical switch click & volumetric light transition
      if (!this._toggledThisDrag && effDy >= THRESHOLD_DY) {
        this._toggledThisDrag = true;
        this._setLit(!this._lit, true, true);
      }
    });

    const endPull = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._card.classList.remove('is-pulling');
      try {
        this._card.releasePointerCapture(e.pointerId);
      } catch (_) {}
      this._pointerId = null;

      const elapsed = performance.now() - this._downTime;
      const pullDepth = Math.max(0, this._beadY - REST_Y);

      // Direct quick click/tap on bead/card toggles immediately with tactile micro-dip
      if (this._maxDragDist < 7 && elapsed < 280) {
        this._vy = 185;
        this._vx = 48 * this._swingSideSign;
        this._swingSideSign *= -1;
        this._setLit(!this._lit, true, true);
        return;
      }

      if (this._toggledThisDrag) {
        // Released after crossing threshold: crisp vertical spring + natural lateral swing inertia
        const offsetSide = this._beadX - ANCHOR_X;
        const kickSign = Math.abs(offsetSide) > 3 ? -Math.sign(offsetSide) : this._swingSideSign;
        this._swingSideSign *= -1;
        this._vy = -120;
        this._vx = kickSign * Math.max(85, Math.abs(offsetSide) * 4.2);
      } else if (pullDepth > 3) {
        // Short pull below threshold: elastic rebound with 2 gentle damped pendulum oscillations (no toggle)
        const offsetSide = this._beadX - ANCHOR_X;
        const kickSign = Math.abs(offsetSide) > 2 ? -Math.sign(offsetSide) : this._swingSideSign;
        this._swingSideSign *= -1;
        this._vy = -Math.min(180, pullDepth * 7.5);
        this._vx = kickSign * (68 + pullDepth * 2.2);
        this._playSoftRebound();
      }
    };

    this._card.addEventListener('pointerup', endPull);
    this._card.addEventListener('pointercancel', endPull);

    this._card.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this._vy = 175;
        this._vx = 46 * this._swingSideSign;
        this._swingSideSign *= -1;
        this._setLit(!this._lit, true, true);
      }
    });
  }

  _drawFrame(dt) {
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

    const lit = this._litAmount;
    const core = this._coreRgb;
    const beam = this._beamRgb;
    const deep = this._deepRgb;
    const bx = this._beadX;
    const by = this._beadY;
    const pullDepth = Math.max(0, by - REST_Y);
    const pullProgress = Math.min(1, pullDepth / THRESHOLD_DY);

    // Sync CSS variables for ambient edge bleed
    this._card.style.setProperty('--beam-rgb', `${beam[0]}, ${beam[1]}, ${beam[2]}`);
    this._card.style.setProperty('--lit-amt', lit.toFixed(3));

    // 1. Deep obsidian / serene midnight-blue base background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_H);
    bgGrad.addColorStop(0, `rgb(${Math.round(lerp(7, 12 + deep[0] * 0.06, lit))}, ${Math.round(lerp(9, 11 + deep[1] * 0.05, lit))}, ${Math.round(lerp(18, 15 + deep[2] * 0.05, lit))})`);
    bgGrad.addColorStop(0.55, '#07080F');
    bgGrad.addColorStop(1, '#050509');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle midnight ambient haze in OFF state so it feels rich obsidian, not flat black
    if (lit < 0.98) {
      const offGlow = ctx.createRadialGradient(ANCHOR_X, REST_Y + 6, 8, ANCHOR_X, REST_Y + 12, 132);
      offGlow.addColorStop(0, `rgba(48, 72, 138, ${(0.16 * (1 - lit)).toFixed(3)})`);
      offGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = offGlow;
      ctx.fillRect(0, 0, CARD_W, CARD_H);
    }

    // 2. Volumetric Light Cone (ON state, blooms/contracts over 260ms)
    if (lit > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const coneSpreadTop = 14 + 4 * lit;
      const coneSpreadBot = 104 + 34 * lit;
      const coneHeight = 220 * (0.28 + 0.72 * lit);

      // Outer wide atmospheric volumetric scatter
      ctx.beginPath();
      ctx.moveTo(ANCHOR_X - coneSpreadTop * 1.15, ANCHOR_Y - 6);
      ctx.lineTo(ANCHOR_X + coneSpreadTop * 1.15, ANCHOR_Y - 6);
      ctx.lineTo(ANCHOR_X + coneSpreadBot * 1.24, ANCHOR_Y + coneHeight);
      ctx.lineTo(ANCHOR_X - coneSpreadBot * 1.24, ANCHOR_Y + coneHeight);
      ctx.closePath();

      const outerCone = ctx.createLinearGradient(ANCHOR_X, ANCHOR_Y - 6, ANCHOR_X, ANCHOR_Y + coneHeight);
      outerCone.addColorStop(0, rgba(beam, 0.32 * lit));
      outerCone.addColorStop(0.35, rgba(beam, 0.16 * lit));
      outerCone.addColorStop(0.78, rgba(deep, 0.08 * lit));
      outerCone.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outerCone;
      ctx.fill();

      // Inner focused volumetric light beam
      ctx.beginPath();
      ctx.moveTo(ANCHOR_X - coneSpreadTop * 0.72, ANCHOR_Y - 4);
      ctx.lineTo(ANCHOR_X + coneSpreadTop * 0.72, ANCHOR_Y - 4);
      ctx.lineTo(ANCHOR_X + coneSpreadBot * 0.76, ANCHOR_Y + coneHeight * 0.96);
      ctx.lineTo(ANCHOR_X - coneSpreadBot * 0.76, ANCHOR_Y + coneHeight * 0.96);
      ctx.closePath();

      const innerCone = ctx.createLinearGradient(ANCHOR_X, ANCHOR_Y - 4, ANCHOR_X, ANCHOR_Y + coneHeight * 0.95);
      innerCone.addColorStop(0, rgba(core, 0.44 * lit));
      innerCone.addColorStop(0.28, rgba(beam, 0.22 * lit));
      innerCone.addColorStop(0.72, rgba(beam, 0.07 * lit));
      innerCone.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = innerCone;
      ctx.fill();

      // Soft upper emitter bloom halo
      const lampHalo = ctx.createRadialGradient(ANCHOR_X, ANCHOR_Y - 2, 2, ANCHOR_X, ANCHOR_Y + 8, 92 * (0.5 + 0.5 * lit));
      lampHalo.addColorStop(0, rgba(core, 0.62 * lit));
      lampHalo.addColorStop(0.28, rgba(beam, 0.28 * lit));
      lampHalo.addColorStop(0.7, rgba(deep, 0.08 * lit));
      lampHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lampHalo;
      ctx.fillRect(0, 0, CARD_W, CARD_H);

      // Floor ambient light bounce at card bottom
      const floorGlow = ctx.createRadialGradient(ANCHOR_X, CARD_H + 14, 10, ANCHOR_X, CARD_H, 128);
      floorGlow.addColorStop(0, rgba(beam, 0.28 * lit));
      floorGlow.addColorStop(0.55, rgba(deep, 0.1 * lit));
      floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, CARD_H - 96, CARD_W, 100);

      // 3. Floating luminous dust motes slowly rising inside the cone
      if (this._dustEnabled) {
        for (let i = 0; i < this._dust.length; i++) {
          const p = this._dust[i];
          if (dt > 0) {
            p.y -= p.speed * dt;
            if (p.y < 44) {
              p.y = 216 + (i % 4) * 5;
            }
          }
          const tY = Math.max(0, Math.min(1, (p.y - ANCHOR_Y) / 186));
          const halfConeW = lerp(coneSpreadTop * 0.9, coneSpreadBot * 0.88, tY);
          const sway = Math.sin(this._phase * 0.95 + p.phase) * p.driftAmp;
          const px = ANCHOR_X + p.nx * halfConeW * 0.58 + sway;

          // Edge fade top/bottom & lateral distance from cone centerline
          const edgeFade = Math.sin(tY * Math.PI);
          const lateralDist = Math.abs(px - ANCHOR_X) / Math.max(12, halfConeW);
          const coneMask = Math.max(0, 1 - lateralDist * lateralDist);
          const twinkle = 0.62 + 0.38 * Math.sin(this._phase * 2.4 + p.phase * 1.7);
          const a = p.alpha * edgeFade * coneMask * twinkle * lit;
          if (a <= 0.02) continue;

          const glowR = p.radius * 3.8;
          const mg = ctx.createRadialGradient(px, p.y, 0.1, px, p.y, glowR);
          mg.addColorStop(0, rgba(core, Math.min(1, a * 1.35)));
          mg.addColorStop(0.42, rgba(beam, a * 0.52));
          mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(px, p.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    // 4. Top Centered Dark Metallic Micro-Convex Lamp Socket
    {
      // Subtle recess shadow behind socket
      ctx.save();
      const recess = ctx.createRadialGradient(ANCHOR_X, 18, 6, ANCHOR_X, 18, 42);
      recess.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      recess.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = recess;
      ctx.fillRect(ANCHOR_X - 44, 0, 88, 52);

      // Machined anodized metallic housing (top mount cap + micro-convex dome)
      const capGrad = ctx.createLinearGradient(ANCHOR_X - 28, 0, ANCHOR_X + 28, 28);
      capGrad.addColorStop(0, '#2C2F3A');
      capGrad.addColorStop(0.35, '#191B23');
      capGrad.addColorStop(0.7, '#101219');
      capGrad.addColorStop(1, '#262934');

      ctx.beginPath();
      ctx.moveTo(ANCHOR_X - 28, 0);
      ctx.lineTo(ANCHOR_X + 28, 0);
      ctx.lineTo(ANCHOR_X + 22, 19);
      ctx.quadraticCurveTo(ANCHOR_X, 31, ANCHOR_X - 22, 19);
      ctx.closePath();
      ctx.fillStyle = capGrad;
      ctx.fill();

      // Machined rim highlight on socket bevel
      ctx.beginPath();
      ctx.moveTo(ANCHOR_X - 21, 19);
      ctx.quadraticCurveTo(ANCHOR_X, 30, ANCHOR_X + 21, 19);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 + 0.16 * lit).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Luminous emitter lens tucked inside socket bottom
      const emitterGrad = ctx.createRadialGradient(ANCHOR_X, 24, 1, ANCHOR_X, 24, 14);
      emitterGrad.addColorStop(0, rgba(core, 0.2 + 0.8 * lit));
      emitterGrad.addColorStop(0.55, rgba(beam, 0.1 + 0.65 * lit));
      emitterGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = emitterGrad;
      ctx.beginPath();
      ctx.ellipse(ANCHOR_X, 24, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny cord exit eyelet
      ctx.beginPath();
      ctx.arc(ANCHOR_X, ANCHOR_Y - 3, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#232632';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }

    // 5. Physical Quadratic Bézier Luminous Cord
    {
      const ctrlX = lerp(ANCHOR_X, bx, 0.46) + this._midLagX;
      const ctrlY = lerp(ANCHOR_Y, by - BEAD_R, 0.52);

      // Soft cord outer glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(ANCHOR_X, ANCHOR_Y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, bx, by - BEAD_R - 1);
      ctx.strokeStyle = rgba(beam, 0.16 + 0.34 * lit + 0.25 * pullProgress);
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Crisp inner glowing filament
      const cordGrad = ctx.createLinearGradient(ANCHOR_X, ANCHOR_Y, bx, by - BEAD_R);
      cordGrad.addColorStop(0, rgba(core, 0.45 + 0.45 * lit));
      cordGrad.addColorStop(0.55, rgba(beam, 0.42 + 0.42 * lit + 0.16 * pullProgress));
      cordGrad.addColorStop(1, rgba(core, 0.72 + 0.28 * Math.max(lit, pullProgress)));

      ctx.beginPath();
      ctx.moveTo(ANCHOR_X, ANCHOR_Y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, bx, by - BEAD_R - 1);
      ctx.strokeStyle = cordGrad;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // 6. 18px 3D Glowing Optical Glass Pull Bead + Progressive Threshold Ring
    {
      const breathe = 0.5 + 0.5 * Math.sin(this._phase * 2.3);
      const glowIntensity = Math.max(0.28 + 0.22 * breathe, lit * 0.85, pullProgress);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Bead ambient halo
      const haloR = 26 + 14 * pullProgress + 8 * lit + 3 * breathe;
      const beadHalo = ctx.createRadialGradient(bx, by, 3, bx, by, haloR);
      beadHalo.addColorStop(0, rgba(core, 0.42 * glowIntensity));
      beadHalo.addColorStop(0.38, rgba(beam, 0.26 * glowIntensity));
      beadHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beadHalo;
      ctx.beginPath();
      ctx.arc(bx, by, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Progressive threshold ring while pulling
      if (pullProgress > 0.04 || this._thresholdFlash > 0.02) {
        const ringR = BEAD_R + 5 + pullProgress * 10 + (1 - this._thresholdFlash) * (this._thresholdFlash > 0.02 ? 8 : 0);
        const ringAlpha = Math.max(pullProgress * 0.75, this._thresholdFlash * 0.85);

        // Subtle full track ring
        ctx.beginPath();
        ctx.arc(bx, by, BEAD_R + 5 + pullProgress * 8, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(beam, pullProgress * 0.22);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Active threshold progress arc
        ctx.beginPath();
        ctx.arc(bx, by, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(pullProgress, this._thresholdFlash > 0.02 ? 1 : 0));
        ctx.strokeStyle = this._toggledThisDrag || this._thresholdFlash > 0.1
          ? rgba(core, ringAlpha)
          : rgba(beam, ringAlpha);
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.restore();

      // Tiny metallic ferrule cap where cord enters the bead
      ctx.fillStyle = '#2B2F3B';
      ctx.fillRect(bx - 2.6, by - BEAD_R - 2.5, 5.2, 3.2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fillRect(bx - 2.2, by - BEAD_R - 2.2, 2.2, 1.2);

      // Bead soft contact shadow
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.beginPath();
      ctx.arc(bx, by, BEAD_R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.9)';
      ctx.fill();
      ctx.restore();

      // 3D optical glass bead body
      const sphereGrad = ctx.createRadialGradient(bx - 3, by - 3.5, 1.2, bx, by, BEAD_R + 1);
      sphereGrad.addColorStop(0, rgba(core, 0.62 + 0.38 * glowIntensity));
      sphereGrad.addColorStop(0.45, rgba(beam, 0.32 + 0.56 * glowIntensity));
      sphereGrad.addColorStop(0.84, rgba(deep, 0.36 + 0.34 * glowIntensity));
      sphereGrad.addColorStop(1, 'rgba(18, 22, 36, 0.88)');
      ctx.beginPath();
      ctx.arc(bx, by, BEAD_R, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Upper-left crisp curved specular glass reflection
      ctx.beginPath();
      ctx.ellipse(bx - 3.1, by - 3.4, 3.1, 1.7, -0.65, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.fill();

      // Lower optical caustic bounce inside bead
      ctx.beginPath();
      ctx.arc(bx, by, BEAD_R - 1.5, 0.45, Math.PI - 0.45);
      ctx.strokeStyle = rgba(core, 0.3 + 0.5 * glowIntensity);
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Fine 1px glass Fresnel rim
      ctx.beginPath();
      ctx.arc(bx, by, BEAD_R - 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.28 + 0.38 * glowIntensity).toFixed(2)})`;
      ctx.lineWidth = 0.95;
      ctx.stroke();
    }
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      const targetHue = HUES[this._hue] || HUES.amber;
      this._coreRgb = [...targetHue.core];
      this._beamRgb = [...targetHue.beam];
      this._deepRgb = [...targetHue.deep];
      this._litAmount = this._lit ? 1 : 0;
      this._beadX = ANCHOR_X;
      this._beadY = REST_Y;
      this._drawFrame(0);
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      this._phase += dt;

      // Smooth 260ms volumetric bloom / contract
      if (this._litAmount !== this._litTo) {
        const rawT = Math.min(1, (now - this._litAnimStart) / BLOOM_DURATION);
        const eased = 1 - Math.pow(1 - rawT, 3);
        this._litAmount = lerp(this._litFrom, this._litTo, eased);
        if (rawT >= 1) this._litAmount = this._litTo;
      }

      // Smooth hue interpolation (~300ms)
      const targetHue = HUES[this._hue] || HUES.amber;
      const hf = Math.min(1, dt * 11);
      this._coreRgb = lerpRGB(this._coreRgb, targetHue.core, hf);
      this._beamRgb = lerpRGB(this._beamRgb, targetHue.beam, hf);
      this._deepRgb = lerpRGB(this._deepRgb, targetHue.deep, hf);

      // Decay threshold confirm flash
      if (this._thresholdFlash > 0.005) {
        this._thresholdFlash = Math.max(0, this._thresholdFlash - dt * 3.8);
      }

      // 2D spring-pendulum physics when not dragging
      if (!this._dragging) {
        // Horizontal pendulum swing (tuned for ~2 graceful damped oscillations)
        const kx = 148;
        const cx = 6.2;
        const ax = kx * (ANCHOR_X - this._beadX) - cx * this._vx;
        this._vx += ax * dt;
        this._beadX += this._vx * dt;

        // Vertical elastic cord rebound (snappy & crisp)
        const ky = 390;
        const cy = 22;
        const ay = ky * (REST_Y - this._beadY) - cy * this._vy;
        this._vy += ay * dt;
        this._beadY += this._vy * dt;

        if (
          Math.abs(this._beadX - ANCHOR_X) < 0.05 &&
          Math.abs(this._vx) < 0.25 &&
          Math.abs(this._beadY - REST_Y) < 0.05 &&
          Math.abs(this._vy) < 0.25
        ) {
          this._beadX = ANCHOR_X;
          this._beadY = REST_Y;
          this._vx = 0;
          this._vy = 0;
        }
      }

      // Midpoint lag for silky curved cord flex
      const targetLag = this._dragging
        ? (ANCHOR_X - this._beadX) * 0.14
        : -this._vx * 0.042;
      this._midLagX += (targetLag - this._midLagX) * Math.min(1, dt * 16);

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
    const rawLit = this.getAttribute('lit');
    if (rawLit !== null) {
      this._setLit(rawLit !== 'false', false, false);
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawDust = this.getAttribute('dust');
    if (rawDust !== null) {
      this._dustEnabled = rawDust !== 'false';
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    if (this._isReducedMotion()) {
      const targetHue = HUES[this._hue] || HUES.amber;
      this._coreRgb = [...targetHue.core];
      this._beamRgb = [...targetHue.beam];
      this._deepRgb = [...targetHue.deep];
      this._drawFrame(0);
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const targetHue = HUES[this._hue] || HUES.amber;
    this._coreRgb = [...targetHue.core];
    this._beamRgb = [...targetHue.beam];
    this._deepRgb = [...targetHue.deep];
    this._litAmount = this._lit ? 1 : 0;
    this._litFrom = this._litAmount;
    this._litTo = this._litAmount;
    this._syncSoundUI();
    this._drawFrame(0);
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
    const rawLit = this.getAttribute('lit');
    this._lit = rawLit !== null ? rawLit !== 'false' : true;
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'amber';
    const rawDust = this.getAttribute('dust');
    this._dustEnabled = rawDust !== 'false';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    const targetHue = HUES[this._hue];
    this._coreRgb = [...targetHue.core];
    this._beamRgb = [...targetHue.beam];
    this._deepRgb = [...targetHue.deep];
    this._litAmount = this._lit ? 1 : 0;
    this._litFrom = this._litAmount;
    this._litTo = this._litAmount;
    this._thresholdFlash = 0;
    this._card.dataset.lit = this._lit ? 'true' : 'false';
    this._card.setAttribute('aria-checked', this._lit ? 'true' : 'false');

    this._dragging = false;
    this._beadX = ANCHOR_X;
    this._beadY = REST_Y;
    this._vx = 0;
    this._vy = 0;
    this._midLagX = 0;
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-luminous-pull-cord-switch')) {
  customElements.define('pg-luminous-pull-cord-switch', PgLuminousPullCordSwitch);
}
