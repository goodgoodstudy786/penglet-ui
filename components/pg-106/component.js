const CANVAS_W = 288;
const CANVAS_H = 112;
const CY = 52;
const CX = CANVAS_W / 2;

const CAP_W = 116;
const CAP_H = 64;
const CAP_R = 32;
const BTN_R = 21;
const MINUS_X = 42;
const PLUS_X = CANVAS_W - 42;
const MIN_COUNT = 0;
const MAX_COUNT = 20;

const TONES = {
  ink: {
    top: '#242429',
    base: '#141417',
    deep: '#0C0C0F',
    fg: '#FAFAF8',
    shadow: 'rgba(14, 14, 18, 0.28)',
    spec: 'rgba(255, 255, 255, 0.24)',
    rim: 'rgba(255, 255, 255, 0.12)',
    darkTop: '#FFFFFF',
    darkBase: '#F4F3F0',
    darkDeep: '#E4E2DB',
    darkFg: '#141417',
    darkShadow: 'rgba(0, 0, 0, 0.48)',
    darkSpec: 'rgba(255, 255, 255, 0.92)',
    darkRim: 'rgba(255, 255, 255, 0.45)'
  },
  amber: {
    top: '#F18B41',
    base: '#DF6B20',
    deep: '#C35412',
    fg: '#FFFFFF',
    shadow: 'rgba(216, 98, 24, 0.32)',
    spec: 'rgba(255, 255, 255, 0.34)',
    rim: 'rgba(255, 255, 255, 0.22)'
  },
  cobalt: {
    top: '#3B82F6',
    base: '#2563EB',
    deep: '#1D4ED8',
    fg: '#FFFFFF',
    shadow: 'rgba(37, 99, 235, 0.32)',
    spec: 'rgba(255, 255, 255, 0.34)',
    rim: 'rgba(255, 255, 255, 0.22)'
  }
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function padTwo(n) {
  return String(clamp(Math.round(n), MIN_COUNT, MAX_COUNT)).padStart(2, '0');
}

// Smooth geometric Metaball tangent bridge connecting two circular bodies
function drawMetaballBridge(ctx, ax, ay, ra, bx, by, rb, maxGap, fillStyle) {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy);
  const surfaceGap = dist - ra - rb;
  if (dist <= 0.5 || surfaceGap >= maxGap) return;

  const strength = clamp(1 - surfaceGap / maxGap, 0, 1);
  if (strength <= 0.02) return;

  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  // Tangent contact angles open smoothly as bodies near each other
  const angleA = lerp(0.18, 0.72, strength);
  const angleB = lerp(0.22, 0.82, strength);

  const a1x = ax + (ux * Math.cos(angleA) + px * Math.sin(angleA)) * (ra - 0.35);
  const a1y = ay + (uy * Math.cos(angleA) + py * Math.sin(angleA)) * (ra - 0.35);
  const a2x = ax + (ux * Math.cos(angleA) - px * Math.sin(angleA)) * (ra - 0.35);
  const a2y = ay + (uy * Math.cos(angleA) - py * Math.sin(angleA)) * (ra - 0.35);

  const b1x = bx + (-ux * Math.cos(angleB) + px * Math.sin(angleB)) * (rb - 0.35);
  const b1y = by + (-uy * Math.cos(angleB) + py * Math.sin(angleB)) * (rb - 0.35);
  const b2x = bx + (-ux * Math.cos(angleB) - px * Math.sin(angleB)) * (rb - 0.35);
  const b2y = by + (-uy * Math.cos(angleB) - py * Math.sin(angleB)) * (rb - 0.35);

  const midX = lerp(ax + ux * ra, bx - ux * rb, 0.5);
  const midY = lerp(ay + uy * ra, by - uy * rb, 0.5);
  const minR = Math.min(ra, rb);
  const waist = lerp(0.7, minR * 0.62, strength * strength);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(a1x, a1y);
  ctx.quadraticCurveTo(midX + px * waist, midY + py * waist, b1x, b1y);
  ctx.lineTo(b2x, b2y);
  ctx.quadraticCurveTo(midX - px * waist, midY - py * waist, a2x, a2y);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 288px;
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
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 6px 0 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .stepper-shell {
      position: relative;
      width: 288px;
      height: 112px;
      touch-action: none;
    }

    .stepper-canvas {
      width: 288px;
      height: 112px;
      display: block;
      pointer-events: none;
    }

    .hit-minus,
    .hit-plus {
      position: absolute;
      top: 31px;
      width: 42px;
      height: 42px;
      border: 0;
      padding: 0;
      margin: 0;
      border-radius: 999px;
      background: transparent;
      cursor: pointer;
    }

    .hit-minus { left: 21px; }
    .hit-plus { right: 21px; }

    .hit-capsule {
      position: absolute;
      left: 86px;
      top: 20px;
      width: 116px;
      height: 64px;
      border: 0;
      padding: 0;
      margin: 0;
      border-radius: 32px;
      background: transparent;
      cursor: grab;
    }

    .hit-capsule:active {
      cursor: grabbing;
    }

    .hit-minus:focus-visible,
    .hit-plus:focus-visible,
    .hit-capsule:focus-visible {
      outline: 1.5px solid var(--pg-lds-focus, #141417);
      outline-offset: 3px;
    }

    .sound-btn {
      position: absolute;
      right: 12px;
      bottom: 2px;
      width: 20px;
      height: 20px;
      padding: 0;
      border: 1px solid var(--pg-lds-sound-border, rgba(23, 23, 23, 0.1));
      border-radius: 999px;
      background: var(--pg-lds-sound-bg, #FFFFFF);
      color: var(--pg-lds-sound-ink, #737373);
      display: grid;
      place-items: center;
      cursor: pointer;
      opacity: 0.45;
      transition: opacity 160ms ease, color 160ms ease, border-color 160ms ease, transform 140ms ease;
    }

    .sound-btn:hover,
    .sound-btn:focus-visible,
    .sound-btn[aria-pressed='true'] {
      opacity: 1;
      color: var(--pg-lds-focus, #141417);
      border-color: var(--pg-lds-focus, #141417);
    }

    .sound-btn:active {
      transform: scale(0.92);
    }

    .sound-btn svg {
      width: 11px;
      height: 11px;
      display: block;
    }

    .sound-btn[aria-pressed='true'] .ico-off { display: none; }
    .sound-btn[aria-pressed='false'] .ico-on { display: none; }
  </style>

  <div class='stage'>
    <div class='stepper-shell'>
      <canvas class='stepper-canvas' aria-hidden='true'></canvas>
      <button class='hit-minus' type='button' aria-label='Decrease count'></button>
      <button class='hit-capsule' type='button' role='spinbutton' aria-label='Quantity counter' aria-valuemin='0' aria-valuemax='20' aria-valuenow='4'></button>
      <button class='hit-plus' type='button' aria-label='Increase count'></button>
      <button class='sound-btn' type='button' aria-pressed='false' aria-label='Toggle water droplet audio' title='Toggle sound'>
        <svg class='ico-off' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'/>
          <line x1='22' y1='9' x2='16' y2='15'/>
          <line x1='16' y1='9' x2='22' y2='15'/>
        </svg>
        <svg class='ico-on' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'/>
          <path d='M15.54 8.46a5 5 0 0 1 0 7.07'/>
          <path d='M19.07 4.93a10 10 0 0 1 0 14.14'/>
        </svg>
      </button>
    </div>
  </div>
`;

class PgLiquidDropletStepper extends HTMLElement {
  static observedAttributes = ['count', 'tone', 'viscosity', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.stepper-shell');
    this._canvas = this.shadowRoot.querySelector('.stepper-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._minusBtn = this.shadowRoot.querySelector('.hit-minus');
    this._plusBtn = this.shadowRoot.querySelector('.hit-plus');
    this._capsuleBtn = this.shadowRoot.querySelector('.hit-capsule');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._count = 4;
    this._tone = 'ink';
    this._viscosity = 'gooey';
    this._sound = false;

    // Displayed rolling counter state (rolls cleanly upon droplet fusion)
    this._displayValue = 4;
    this._displayVel = 0;

    // Center capsule jelly squash & stretch + drag offset springs
    this._capScaleX = 1;
    this._capScaleVx = 0;
    this._capScaleY = 1;
    this._capScaleVy = 0;
    this._capOffsetX = 0;
    this._capOffsetVx = 0;

    // Satellite button springs + boundary shake
    this._minusScale = 1;
    this._minusScaleV = 0;
    this._minusShakeX = 0;
    this._minusShakeV = 0;

    this._plusScale = 1;
    this._plusScaleV = 0;
    this._plusShakeX = 0;
    this._plusShakeV = 0;

    // Multi-droplet queue (supports rapid-fire clicks seamlessly)
    this._droplets = [];

    // Capsule drag tracking
    this._dragging = false;
    this._dragPointerId = null;
    this._dragAnchorX = 0;
    this._dragPull = 0;

    this._isDark = this._detectDark();
    this._themeObserver = null;
    this._raf = null;
    this._lastTime = 0;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _detectDark() {
    return typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';
  }

  _getPalette() {
    const t = TONES[this._tone] || TONES.ink;
    if (this._tone === 'ink' && this._isDark) {
      return {
        top: t.darkTop,
        base: t.darkBase,
        deep: t.darkDeep,
        fg: t.darkFg,
        shadow: t.darkShadow,
        spec: t.darkSpec,
        rim: t.darkRim
      };
    }
    return t;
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

  _playDropletSound(dir, nextVal, blocked = false) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      if (blocked) {
        // Low muted ceramic knock when hitting 0 or 20
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(115, now + 0.048);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.056);
      } else if (dir > 0) {
        // Crisp water droplet pitch ascending with count
        const base = 430 + nextVal * 24;
        osc.frequency.setValueAtTime(base * 0.72, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.058);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.024, now + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);
      } else {
        // Gentle descending water droplet release
        const base = 410 + nextVal * 22;
        osc.frequency.setValueAtTime(base * 1.15, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.74, now + 0.054);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.02, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    } catch (_) {}
  }

  _syncAria() {
    this._capsuleBtn.setAttribute('aria-valuenow', String(this._count));
    this._minusBtn.setAttribute('aria-disabled', this._count <= MIN_COUNT ? 'true' : 'false');
    this._plusBtn.setAttribute('aria-disabled', this._count >= MAX_COUNT ? 'true' : 'false');
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _step(delta, { withAudio = true, emit = true } = {}) {
    const next = clamp(this._count + delta, MIN_COUNT, MAX_COUNT);
    if (next === this._count) {
      if (!this._isReducedMotion()) {
        if (delta < 0) {
          this._minusShakeV -= 185;
          this._minusScaleV -= 1.8;
        } else {
          this._plusShakeV += 185;
          this._plusScaleV -= 1.8;
        }
      }
      if (withAudio) this._playDropletSound(delta, next, true);
      this.dispatchEvent(new CustomEvent('pg-droplet-limit', {
        bubbles: true,
        composed: true,
        detail: { count: this._count, limit: delta < 0 ? 'min' : 'max' }
      }));
      return;
    }

    this._count = next;
    this._syncAria();

    if (this._isReducedMotion()) {
      this._displayValue = next;
      this._displayVel = 0;
      this._droplets = [];
      if (withAudio) this._playDropletSound(delta, next, false);
    } else {
      const speed = this._viscosity === 'crisp' ? 3.7 : 2.75;
      if (delta > 0) {
        // Detach droplet from '+' and shoot into center capsule
        this._plusScaleV -= 3.2;
        this._droplets.push({
          dir: 1,
          t: 0,
          speed,
          r: 9.8,
          committed: false,
          targetVal: next,
          withAudio
        });
      } else {
        // Pull droplet out of left flank of center capsule into '-'
        this._capScaleVx += 2.2;
        this._capScaleVy -= 1.7;
        this._capOffsetVx -= 52;
        this._droplets.push({
          dir: -1,
          t: 0,
          speed,
          r: 9.4,
          committed: false,
          targetVal: next,
          withAudio
        });
        if (withAudio) this._playDropletSound(-1, next, false);
      }
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-droplet-change', {
        bubbles: true,
        composed: true,
        detail: { count: this._count, delta, tone: this._tone }
      }));
    }
  }

  _bindEvents() {
    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncAria();
      if (this._sound) this._playDropletSound(1, this._count, false);
      this.dispatchEvent(new CustomEvent('pg-droplet-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._minusBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._step(-1);
    });

    this._plusBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._step(1);
    });

    // Drag center capsule right/left to pull droplets continuously
    this._capsuleBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      this._dragging = true;
      this._dragPointerId = e.pointerId;
      this._dragAnchorX = e.clientX;
      this._dragPull = 0;
      try {
        this._capsuleBtn.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._capsuleBtn.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._dragPointerId) return;
      const dx = e.clientX - this._dragAnchorX;
      this._dragPull = clamp(dx * 0.55, -18, 18);

      const threshold = 26;
      if (dx >= threshold) {
        this._dragAnchorX += threshold;
        this._dragPull = 6;
        this._step(1);
      } else if (dx <= -threshold) {
        this._dragAnchorX -= threshold;
        this._dragPull = -6;
        this._step(-1);
      }
    });

    const endDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._dragPointerId) return;
      this._dragging = false;
      this._dragPointerId = null;
      this._dragPull = 0;
      try {
        if (this._capsuleBtn.hasPointerCapture(e.pointerId)) {
          this._capsuleBtn.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    };

    this._capsuleBtn.addEventListener('pointerup', endDrag);
    this._capsuleBtn.addEventListener('pointercancel', endDrag);

    this._capsuleBtn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        this._step(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        this._step(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        if (this._count !== MIN_COUNT) this._step(MIN_COUNT - this._count);
      } else if (e.key === 'End') {
        e.preventDefault();
        if (this._count !== MAX_COUNT) this._step(MAX_COUNT - this._count);
      }
    });
  }

  _resizeCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const targetW = Math.round(CANVAS_W * dpr);
    const targetH = Math.round(CANVAS_H * dpr);
    if (this._canvas.width !== targetW || this._canvas.height !== targetH) {
      this._canvas.width = targetW;
      this._canvas.height = targetH;
    }
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _stepPhysics(dt) {
    // 1. Advance in-flight liquid droplets
    let activeCountTarget = this._count;
    // Wait until incoming '+' droplets fuse before rolling up their final increment
    let pendingIncoming = 0;

    for (let i = this._droplets.length - 1; i >= 0; i -= 1) {
      const d = this._droplets[i];
      d.t += dt * d.speed;

      if (d.dir > 0) {
        if (!d.committed && d.t >= 0.78) {
          d.committed = true;
          // Jelly squash-and-stretch fusion impact on center capsule!
          this._capScaleVx -= 3.1;
          this._capScaleVy += 3.6;
          this._capOffsetVx -= 64;
          if (d.withAudio) this._playDropletSound(1, d.targetVal, false);
        }
        if (!d.committed) pendingIncoming += 1;
      } else {
        if (!d.committed && d.t >= 0.8) {
          d.committed = true;
          this._minusScaleV += 3.4;
        }
      }

      if (d.t >= 1) {
        this._droplets.splice(i, 1);
      }
    }

    activeCountTarget = clamp(this._count - pendingIncoming, MIN_COUNT, MAX_COUNT);

    // 2. Smooth rolling counter display spring
    this._displayVel += ((activeCountTarget - this._displayValue) * 240 - this._displayVel * 23) * dt;
    this._displayValue += this._displayVel * dt;
    if (Math.abs(activeCountTarget - this._displayValue) < 0.002 && Math.abs(this._displayVel) < 0.02) {
      this._displayValue = activeCountTarget;
      this._displayVel = 0;
    }

    // 3. Coupled jelly squash-and-stretch springs on center capsule
    const dragStretchX = 1 + Math.abs(this._dragPull) * 0.0055;
    const dragStretchY = 1 - Math.abs(this._dragPull) * 0.0038;
    this._capScaleVx += ((dragStretchX - this._capScaleX) * 290 - this._capScaleVx * 15.5) * dt;
    this._capScaleX += this._capScaleVx * dt;
    this._capScaleVy += ((dragStretchY - this._capScaleY) * 290 - this._capScaleVy * 15.5) * dt;
    this._capScaleY += this._capScaleVy * dt;

    const targetOffX = this._dragging ? this._dragPull : 0;
    const offK = this._dragging ? 380 : 270;
    const offC = this._dragging ? 28 : 19;
    this._capOffsetVx += ((targetOffX - this._capOffsetX) * offK - this._capOffsetVx * offC) * dt;
    this._capOffsetX += this._capOffsetVx * dt;

    // 4. Satellite button scales and limit shakes
    this._minusScaleV += ((1 - this._minusScale) * 320 - this._minusScaleV * 18) * dt;
    this._minusScale += this._minusScaleV * dt;
    this._minusShakeV += ((0 - this._minusShakeX) * 680 - this._minusShakeV * 24) * dt;
    this._minusShakeX += this._minusShakeV * dt;

    this._plusScaleV += ((1 - this._plusScale) * 320 - this._plusScaleV * 18) * dt;
    this._plusScale += this._plusScaleV * dt;
    this._plusShakeV += ((0 - this._plusShakeX) * 680 - this._plusShakeV * 24) * dt;
    this._plusShakeX += this._plusShakeV * dt;
  }

  _drawRollingNumber(ctx, cx, cy, w, h, color) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - w / 2 + 8, cy - h / 2 + 6, w - 16, h - 12, 22);
    ctx.clip();

    const baseInt = Math.floor(this._displayValue);
    const frac = this._displayValue - baseInt;
    const lineH = 36;

    ctx.fillStyle = color;
    ctx.font = '600 28px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawDigitRow = (val, offsetY, alpha) => {
      if (val < MIN_COUNT || val > MAX_COUNT || alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillText(padTwo(val), cx, cy + 1 + offsetY);
      ctx.restore();
    };

    if (frac <= 0.001) {
      drawDigitRow(baseInt, 0, 1);
    } else {
      // Smooth upward/downward rolling drum
      drawDigitRow(baseInt, -frac * lineH, clamp(1 - frac * 1.15, 0, 1));
      drawDigitRow(baseInt + 1, (1 - frac) * lineH, clamp(frac * 1.15, 0, 1));
    }

    ctx.restore();
  }

  _render() {
    this._resizeCanvas();
    const ctx = this._ctx;
    const pal = this._getPalette();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const capCx = CX + this._capOffsetX;
    const capW = CAP_W * this._capScaleX;
    const capH = CAP_H * this._capScaleY;
    const capR = Math.min(capW / 2, capH / 2);
    const leftCapCenterX = capCx - capW / 2 + capR;
    const rightCapCenterX = capCx + capW / 2 - capR;

    const minusCx = MINUS_X + this._minusShakeX;
    const minusR = BTN_R * this._minusScale;
    const plusCx = PLUS_X + this._plusShakeX;
    const plusR = BTN_R * this._plusScale;

    const maxBridgeGap = this._viscosity === 'crisp' ? 17 : 26;

    const bodyGrad = ctx.createLinearGradient(0, CY - capH / 2, 0, CY + capH / 2);
    bodyGrad.addColorStop(0, pal.top);
    bodyGrad.addColorStop(0.55, pal.base);
    bodyGrad.addColorStop(1, pal.deep);

    // 1. Grounded contact shadows first so Metaball liquid joins cleanly on top without shadow seams
    ctx.save();
    ctx.shadowColor = pal.shadow;
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = pal.base;

    ctx.beginPath();
    ctx.roundRect(capCx - capW / 2, CY - capH / 2, capW, capH, capR);
    ctx.fill();

    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.arc(minusCx, CY, minusR, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(plusCx, CY, plusR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Live drag pre-detachment liquid tether when pulling center capsule toward + or -
    if (Math.abs(this._capOffsetX) > 2) {
      const tetherGap = this._viscosity === 'crisp' ? 22 : 30;
      if (this._capOffsetX > 2) {
        drawMetaballBridge(ctx, rightCapCenterX, CY, capR, plusCx, CY, plusR, tetherGap, bodyGrad);
      } else {
        drawMetaballBridge(ctx, leftCapCenterX, CY, capR, minusCx, CY, minusR, tetherGap, bodyGrad);
      }
    }

    // 3. Active in-flight liquid droplets + departure & fusion Metaball bridges
    for (const d of this._droplets) {
      const p = easeInOutCubic(clamp(d.t, 0, 1));
      const startX = d.dir > 0 ? plusCx - 5 : leftCapCenterX - 4;
      const endX = d.dir > 0 ? rightCapCenterX + 4 : minusCx + 5;
      const x = lerp(startX, endX, p);

      // Droplet elongates slightly mid-flight for fluid mercury look
      const flightFactor = Math.sin(p * Math.PI);
      const rx = d.r * (1 + flightFactor * 0.24);
      const ry = d.r * (1 - flightFactor * 0.14);

      if (d.dir > 0) {
        drawMetaballBridge(ctx, plusCx, CY, plusR, x, CY, d.r, maxBridgeGap, bodyGrad);
        drawMetaballBridge(ctx, rightCapCenterX, CY, capR, x, CY, d.r, maxBridgeGap + 4, bodyGrad);
      } else {
        drawMetaballBridge(ctx, leftCapCenterX, CY, capR, x, CY, d.r, maxBridgeGap + 4, bodyGrad);
        drawMetaballBridge(ctx, minusCx, CY, minusR, x, CY, d.r, maxBridgeGap, bodyGrad);
      }

      ctx.save();
      ctx.translate(x, CY);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.restore();
    }

    // 4. Main sculptural center capsule + curved top specular arc
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(capCx - capW / 2, CY - capH / 2, capW, capH, capR);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const specGrad = ctx.createLinearGradient(0, CY - capH / 2, 0, CY - capH / 2 + 20);
    specGrad.addColorStop(0, pal.spec);
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(capCx, CY - capH / 2 + 2, capW * 0.42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.roundRect(capCx - capW / 2 + 0.5, CY - capH / 2 + 0.5, capW - 1, capH - 1, Math.max(1, capR - 0.5));
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // 5. Rolling high-contrast monospace counter inside capsule
    this._drawRollingNumber(ctx, capCx, CY, capW, capH, pal.fg);

    // 6. Left (-) and Right (+) satellite circular keys
    const drawSatellite = (cx, r, isPlus, disabled) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, CY, r, 0, Math.PI * 2);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Subtle top specular highlight
      ctx.save();
      ctx.clip();
      const g = ctx.createRadialGradient(cx - 4, CY - r + 5, 1, cx, CY - r + 8, r);
      g.addColorStop(0, pal.spec);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, CY - r, r * 2, r * 2);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, CY, r - 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Crisp '-' or '+' glyph
      ctx.globalAlpha = disabled ? 0.36 : 0.96;
      ctx.strokeStyle = pal.fg;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      const arm = 5.4;
      ctx.beginPath();
      ctx.moveTo(cx - arm, CY);
      ctx.lineTo(cx + arm, CY);
      if (isPlus) {
        ctx.moveTo(cx, CY - arm);
        ctx.lineTo(cx, CY + arm);
      }
      ctx.stroke();
      ctx.restore();
    };

    drawSatellite(minusCx, minusR, false, this._count <= MIN_COUNT);
    drawSatellite(plusCx, plusR, true, this._count >= MAX_COUNT);
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this._stepPhysics(dt);
      this._render();
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  connectedCallback() {
    this._isDark = this._detectDark();
    this._syncAria();
    this._render();
    this._startLoop();

    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this._themeObserver = new MutationObserver(() => {
        this._isDark = this._detectDark();
      });
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }
  }

  disconnectedCallback() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    if (this._audioCtx) {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'count') {
      const parsed = clamp(Math.round(Number(newVal ?? 4)), MIN_COUNT, MAX_COUNT);
      if (!Number.isNaN(parsed) && parsed !== this._count) {
        this._count = parsed;
        this._displayValue = parsed;
        this._displayVel = 0;
        this._droplets = [];
        this._syncAria();
      }
    } else if (name === 'tone') {
      const key = String(newVal || 'ink').trim().toLowerCase();
      this._tone = TONES[key] ? key : 'ink';
    } else if (name === 'viscosity') {
      this._viscosity = newVal === 'crisp' ? 'crisp' : 'gooey';
    } else if (name === 'sound') {
      this._sound = newVal !== null && newVal !== 'false';
      this._syncAria();
    }
  }

  reset() {
    this._count = 4;
    this._displayValue = 4;
    this._displayVel = 0;
    this._tone = 'ink';
    this._viscosity = 'gooey';
    this._sound = false;
    this._droplets = [];
    this._dragging = false;
    this._dragPull = 0;
    this._capScaleX = 1;
    this._capScaleVx = 0;
    this._capScaleY = 1;
    this._capScaleVy = 0;
    this._capOffsetX = 0;
    this._capOffsetVx = 0;
    this._syncAria();
  }
}

if (!customElements.get('pg-liquid-droplet-stepper')) {
  customElements.define('pg-liquid-droplet-stepper', PgLiquidDropletStepper);
}
