const CANVAS_W = 316;
const CANVAS_H = 104;
const BAR_X = 10;
const BAR_Y = 32;
const BAR_W = 296;
const BAR_H = 58;
const BAR_R = 22;
const ORB_R = 21;
const CRADLE_R = 26.5;
const FILLET_R = 13;

const ITEMS = [
  { id: 'home', label: 'Home', zh: '首页', freq: 490 },
  { id: 'explore', label: 'Explore', zh: '发现', freq: 540 },
  { id: 'messages', label: 'Messages', zh: '消息', freq: 590 },
  { id: 'saved', label: 'Saved', zh: '收藏', freq: 640 },
  { id: 'profile', label: 'Profile', zh: '我的', freq: 690 }
];

const SLOT_PAD = 18;
const SLOT_STEP = (BAR_W - SLOT_PAD * 2) / ITEMS.length;
const SLOT_X = ITEMS.map((_, i) => BAR_X + SLOT_PAD + SLOT_STEP * (i + 0.5));

const ACCENTS = {
  mint: {
    top: '#34C280',
    base: '#22A86B',
    deep: '#1B8F5A',
    shadow: 'rgba(27, 143, 90, 0.30)',
    iconLight: '#FFFFFF',
    iconDark: '#FFFFFF'
  },
  amber: {
    top: '#F08C45',
    base: '#E27428',
    deep: '#C75E18',
    shadow: 'rgba(212, 102, 29, 0.28)',
    iconLight: '#FFFFFF',
    iconDark: '#FFFFFF'
  },
  ink: {
    top: '#2C2D31',
    base: '#1B1C1F',
    deep: '#121316',
    shadow: 'rgba(18, 19, 22, 0.26)',
    darkTop: '#FAFAF8',
    darkBase: '#ECEBE6',
    darkDeep: '#DDDBD5',
    darkShadow: 'rgba(0, 0, 0, 0.36)',
    iconLight: '#FFFFFF',
    iconDark: '#16171A'
  },
  cobalt: {
    top: '#5483FF',
    base: '#3B6EF5',
    deep: '#2957D8',
    shadow: 'rgba(41, 87, 216, 0.28)',
    iconLight: '#FFFFFF',
    iconDark: '#FFFFFF'
  }
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function drawNavIcon(ctx, idx, cx, cy, size, color, strokeW, filled = false) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = strokeW / s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (idx === 0) {
    // Home
    if (filled) {
      ctx.globalAlpha *= 0.18;
      ctx.beginPath();
      ctx.moveTo(4.5, 10.6);
      ctx.lineTo(12, 4.4);
      ctx.lineTo(19.5, 10.6);
      ctx.lineTo(19.5, 18.8);
      ctx.quadraticCurveTo(19.5, 20, 18.3, 20);
      ctx.lineTo(5.7, 20);
      ctx.quadraticCurveTo(4.5, 20, 4.5, 18.8);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha /= 0.18;
    }
    ctx.beginPath();
    ctx.moveTo(3.8, 10.6);
    ctx.lineTo(12, 4.1);
    ctx.lineTo(20.2, 10.6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5.5, 9.6);
    ctx.lineTo(5.5, 18.4);
    ctx.quadraticCurveTo(5.5, 19.8, 6.9, 19.8);
    ctx.lineTo(17.1, 19.8);
    ctx.quadraticCurveTo(18.5, 19.8, 18.5, 18.4);
    ctx.lineTo(18.5, 9.6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10, 19.8);
    ctx.lineTo(10, 14.8);
    ctx.quadraticCurveTo(10, 13.8, 11, 13.8);
    ctx.lineTo(13, 13.8);
    ctx.quadraticCurveTo(14, 13.8, 14, 14.8);
    ctx.lineTo(14, 19.8);
    ctx.stroke();
  } else if (idx === 1) {
    // Explore (compass)
    if (filled) {
      ctx.globalAlpha *= 0.18;
      ctx.beginPath();
      ctx.arc(12, 12, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= 0.18;
    }
    ctx.beginPath();
    ctx.arc(12, 12, 8.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(15.5, 8.5);
    ctx.lineTo(13.6, 13.6);
    ctx.lineTo(8.5, 15.5);
    ctx.lineTo(10.4, 10.4);
    ctx.closePath();
    ctx.stroke();
  } else if (idx === 2) {
    // Messages (speech bubble)
    const drawBubble = () => {
      ctx.beginPath();
      ctx.moveTo(7.4, 18.2);
      ctx.lineTo(4.4, 19.6);
      ctx.lineTo(5.4, 16.2);
      ctx.arcTo(4.2, 14.4, 4.2, 11.4, 6.5);
      ctx.quadraticCurveTo(4.2, 5.4, 12, 5.4);
      ctx.quadraticCurveTo(19.8, 5.4, 19.8, 11.7);
      ctx.quadraticCurveTo(19.8, 18.2, 12, 18.2);
      ctx.closePath();
    };
    if (filled) {
      ctx.globalAlpha *= 0.18;
      drawBubble();
      ctx.fill();
      ctx.globalAlpha /= 0.18;
    }
    drawBubble();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(9.4, 11.8, 0.9, 0, Math.PI * 2);
    ctx.arc(12, 11.8, 0.9, 0, Math.PI * 2);
    ctx.arc(14.6, 11.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (idx === 3) {
    // Saved (bookmark)
    const drawMark = () => {
      ctx.beginPath();
      ctx.moveTo(6.6, 5.6);
      ctx.quadraticCurveTo(6.6, 4.2, 8, 4.2);
      ctx.lineTo(16, 4.2);
      ctx.quadraticCurveTo(17.4, 4.2, 17.4, 5.6);
      ctx.lineTo(17.4, 19.5);
      ctx.lineTo(12, 15.8);
      ctx.lineTo(6.6, 19.5);
      ctx.closePath();
    };
    if (filled) {
      ctx.globalAlpha *= 0.2;
      drawMark();
      ctx.fill();
      ctx.globalAlpha /= 0.2;
    }
    drawMark();
    ctx.stroke();
  } else {
    // Profile
    if (filled) {
      ctx.globalAlpha *= 0.18;
      ctx.beginPath();
      ctx.arc(12, 8.3, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= 0.18;
    }
    ctx.beginPath();
    ctx.arc(12, 8.3, 3.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5.4, 19.4);
    ctx.bezierCurveTo(6.1, 15.6, 8.7, 14.1, 12, 14.1);
    ctx.bezierCurveTo(15.3, 14.1, 17.9, 15.6, 18.6, 19.4);
    ctx.stroke();
  }
  ctx.restore();
}

// Closed-form tangent circular cradle + circular shoulder fillet offset
function notchProfileOffset(dx, maxDepth) {
  const adx = Math.abs(dx);
  const yc = maxDepth - CRADLE_R; // relative to BAR_Y
  const dy = FILLET_R - yc;
  const sumR = CRADLE_R + FILLET_R;
  const xfSq = Math.max(1, sumR * sumR - dy * dy);
  const xf = Math.sqrt(xfSq);
  if (adx >= xf) return 0;

  const xt = (xf * CRADLE_R) / sumR;
  if (adx <= xt) {
    const inner = Math.max(0, CRADLE_R * CRADLE_R - adx * adx);
    return Math.max(0, yc + Math.sqrt(inner));
  }
  const rem = xf - adx;
  const outer = Math.max(0, FILLET_R * FILLET_R - rem * rem);
  return Math.max(0, FILLET_R - Math.sqrt(outer));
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

    .nav-shell {
      position: relative;
      width: 316px;
      height: 104px;
      touch-action: none;
    }

    .nav-canvas {
      width: 316px;
      height: 104px;
      display: block;
      pointer-events: none;
    }

    .hit-layer {
      position: absolute;
      left: 28px;
      right: 28px;
      top: 10px;
      height: 82px;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: stretch;
    }

    .hit-btn {
      appearance: none;
      position: relative;
      border: 0;
      margin: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      border-radius: 16px;
    }

    .hit-btn:focus-visible {
      outline: 1.5px solid var(--pg-cni-focus, #22A86B);
      outline-offset: -3px;
    }
  </style>

  <div class='stage'>
    <div class='nav-shell'>
      <canvas class='nav-canvas' aria-hidden='true'></canvas>
      <nav class='hit-layer' role='tablist' aria-label='Concave notch bottom navigation'>
        <button class='hit-btn' type='button' role='tab' data-index='0' aria-selected='true' aria-current='page' aria-label='Home'></button>
        <button class='hit-btn' type='button' role='tab' data-index='1' aria-selected='false' aria-label='Explore'></button>
        <button class='hit-btn' type='button' role='tab' data-index='2' aria-selected='false' aria-label='Messages'></button>
        <button class='hit-btn' type='button' role='tab' data-index='3' aria-selected='false' aria-label='Saved'></button>
        <button class='hit-btn' type='button' role='tab' data-index='4' aria-selected='false' aria-label='Profile'></button>
      </nav>
    </div>
  </div>
`;

class PgConcaveNotchIslandNav extends HTMLElement {
  static observedAttributes = ['active', 'accent', 'notch-depth', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.nav-shell');
    this._canvas = this.shadowRoot.querySelector('.nav-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._hitLayer = this.shadowRoot.querySelector('.hit-layer');
    this._hitBtns = Array.from(this.shadowRoot.querySelectorAll('.hit-btn'));

    this._active = 0;
    this._accent = 'mint';
    this._notchDepth = 'deep';
    this._sound = false;

    // Continuous spring state per slot (supports seamless mid-flight interruption)
    this._notch = [1, 0, 0, 0, 0];
    this._notchVel = [0, 0, 0, 0, 0];
    this._notchDelay = [0, 0, 0, 0, 0];

    this._nudgeX = [0, 0, 0, 0, 0];
    this._nudgeVel = [0, 0, 0, 0, 0];

    this._pressScale = [1, 1, 1, 1, 1];
    this._pressVel = [0, 0, 0, 0, 0];

    // Floating island orb physics
    this._orbX = SLOT_X[0];
    this._orbVx = 0;
    this._orbY = this._getOrbRestY();
    this._orbVy = 0;
    this._orbScale = 1;
    this._orbScaleV = 0;

    // Icon cross-fade inside orb
    this._orbFromIdx = 0;
    this._orbToIdx = 0;
    this._orbBlend = 1;

    // Drag tracking
    this._dragging = false;
    this._dragMoved = false;
    this._dragStartX = 0;
    this._dragPtrX = SLOT_X[0];
    this._dragWeight = 0;
    this._dragHovered = 0;
    this._activePointerId = null;

    // Cached theme colors
    this._theme = this._readThemeTokens();
    this._themeObserver = null;
    this._raf = null;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _getMaxNotchDepth() {
    return this._notchDepth === 'subtle' ? 22 : 27;
  }

  _getOrbRestY() {
    return this._notchDepth === 'subtle' ? BAR_Y - 1 : BAR_Y + 3;
  }

  _readThemeTokens() {
    const isDark = typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';
    const cs = typeof getComputedStyle === 'function' ? getComputedStyle(this) : null;
    const getVar = (name, fallback) => {
      if (!cs) return fallback;
      const val = cs.getPropertyValue(name).trim();
      return val || fallback;
    };
    return {
      isDark,
      barTop: getVar('--pg-cni-bar-top', isDark ? '#202024' : '#FFFFFF'),
      barBot: getVar('--pg-cni-bar-bot', isDark ? '#19191C' : '#FAF9F6'),
      barBorder: getVar('--pg-cni-border', isDark ? 'rgba(255, 255, 255, 0.085)' : 'rgba(23, 23, 23, 0.075)'),
      barSpec: getVar('--pg-cni-spec', isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.96)'),
      barShadow: getVar('--pg-cni-shadow', isDark ? 'rgba(0, 0, 0, 0.48)' : 'rgba(23, 23, 23, 0.095)'),
      iconIdle: getVar('--pg-cni-icon-idle', isDark ? '#8B8A90' : '#7B7A76')
    };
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

  _playLiquidClick(idx, isRepeat = false) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const base = (ITEMS[idx] || ITEMS[0]).freq;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      if (isRepeat) {
        osc.frequency.setValueAtTime(base * 0.92, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.042);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.015, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      } else {
        osc.frequency.setValueAtTime(base * 0.78, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.16, now + 0.052);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    } catch (_) {}
  }

  _syncAria() {
    this._hitBtns.forEach((btn, i) => {
      const selected = i === this._active;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      if (selected) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  _selectSlot(index, { withAudio = true, emit = true, fromDrag = false } = {}) {
    const next = clamp(Math.round(Number(index) || 0), 0, ITEMS.length - 1);
    const prev = this._active;

    if (next === prev && !fromDrag) {
      // Tactile cushion press on re-tapping active destination
      if (!this._isReducedMotion()) {
        this._orbVy += 125;
        this._orbScaleV -= 2.8;
        this._notchVel[next] += 1.6;
      }
      if (withAudio) this._playLiquidClick(next, true);
      this.dispatchEvent(new CustomEvent('pg-notch-nav-tap', {
        bubbles: true,
        composed: true,
        detail: { index: next, id: ITEMS[next].id, repeat: true }
      }));
      return;
    }

    this._active = next;
    this._orbFromIdx = prev;
    this._orbToIdx = next;
    this._orbBlend = this._isReducedMotion() ? 1 : 0;

    if (this._isReducedMotion()) {
      for (let i = 0; i < ITEMS.length; i += 1) {
        this._notch[i] = i === next ? 1 : 0;
        this._notchVel[i] = 0;
        this._notchDelay[i] = 0;
        this._nudgeX[i] = 0;
        this._nudgeVel[i] = 0;
      }
      this._orbX = SLOT_X[next];
      this._orbVx = 0;
      this._orbY = this._getOrbRestY();
      this._orbVy = 0;
      this._orbScale = 1;
      this._orbScaleV = 0;
    } else {
      // Staggered choreography: old notch begins closing immediately; new notch carves in 42ms later
      for (let i = 0; i < ITEMS.length; i += 1) {
        if (i === next) {
          this._notchDelay[i] = fromDrag ? 0 : 0.042;
        } else {
          this._notchDelay[i] = 0;
        }
      }
      // Subtle parabolic lift impulse for orb flight
      const dist = Math.abs(SLOT_X[next] - this._orbX);
      if (!fromDrag && dist > 4) {
        this._orbVy -= Math.min(260, 125 + dist * 0.65);
        this._orbScaleV += 1.1;
      } else {
        this._orbVy -= 55;
      }
      // Adjacent unselected icons step subtly outward to make room, then spring home
      if (next > 0) this._nudgeVel[next - 1] -= 52;
      if (next < ITEMS.length - 1) this._nudgeVel[next + 1] += 52;
    }

    this._syncAria();
    if (withAudio) this._playLiquidClick(next, false);

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-notch-nav-change', {
        bubbles: true,
        composed: true,
        detail: {
          index: next,
          id: ITEMS[next].id,
          label: ITEMS[next].label,
          accent: this._accent
        }
      }));
    }
  }

  _clientXToCanvasX(clientX) {
    const rect = this._shell.getBoundingClientRect();
    if (!rect.width) return SLOT_X[this._active];
    return ((clientX - rect.left) / rect.width) * CANVAS_W;
  }

  _nearestSlot(cx) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < SLOT_X.length; i += 1) {
      const d = Math.abs(cx - SLOT_X[i]);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  _bindEvents() {
    this._hitLayer.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      this._activePointerId = e.pointerId;
      this._dragging = true;
      this._dragMoved = false;
      this._dragStartX = e.clientX;
      const cx = this._clientXToCanvasX(e.clientX);
      this._dragPtrX = clamp(cx, SLOT_X[0], SLOT_X[SLOT_X.length - 1]);
      this._dragHovered = this._nearestSlot(this._dragPtrX);
      try {
        this._hitLayer.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._hitLayer.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._activePointerId) return;
      if (Math.abs(e.clientX - this._dragStartX) > 6) {
        this._dragMoved = true;
      }
      if (!this._dragMoved) return;
      const cx = this._clientXToCanvasX(e.clientX);
      this._dragPtrX = clamp(cx, SLOT_X[0], SLOT_X[SLOT_X.length - 1]);
      const nearest = this._nearestSlot(this._dragPtrX);
      if (nearest !== this._dragHovered) {
        this._dragHovered = nearest;
        this._orbFromIdx = this._orbToIdx;
        this._orbToIdx = nearest;
        this._orbBlend = 0.2;
        if (this._sound) this._playLiquidClick(nearest, true);
      }
    });

    const endPointer = (e) => {
      if (!this._dragging || e.pointerId !== this._activePointerId) return;
      this._dragging = false;
      this._activePointerId = null;
      try {
        if (this._hitLayer.hasPointerCapture(e.pointerId)) {
          this._hitLayer.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      const cx = this._clientXToCanvasX(e.clientX);
      const target = this._nearestSlot(cx);
      this._selectSlot(target, { withAudio: !this._dragMoved || target !== this._active, emit: true, fromDrag: this._dragMoved });
      this._dragMoved = false;
    };

    this._hitLayer.addEventListener('pointerup', endPointer);
    this._hitLayer.addEventListener('pointercancel', endPointer);

    // Keyboard navigation
    this._hitLayer.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Enter' || e.key === ' ') {
        const idx = Number(e.target?.dataset?.index ?? this._active);
        this._selectSlot(idx, { withAudio: true, emit: true });
        return;
      }
      let next = this._active;
      if (e.key === 'ArrowRight') next = (this._active + 1) % ITEMS.length;
      else if (e.key === 'ArrowLeft') next = (this._active - 1 + ITEMS.length) % ITEMS.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = ITEMS.length - 1;
      this._selectSlot(next, { withAudio: true, emit: true });
      this._hitBtns[next]?.focus({ preventScroll: true });
    });
  }

  _stepPhysics(dt) {
    const reduced = this._isReducedMotion();
    const restY = this._getOrbRestY();
    const dragActive = this._dragging && this._dragMoved;

    // Smooth drag blending weight
    const targetDragW = dragActive ? 1 : 0;
    this._dragWeight += (targetDragW - this._dragWeight) * Math.min(1, dt * 16);

    if (reduced) {
      this._orbX = dragActive ? this._dragPtrX : SLOT_X[this._active];
      this._orbY = restY;
      this._orbScale = 1;
      this._orbBlend = 1;
      for (let i = 0; i < ITEMS.length; i += 1) {
        this._notch[i] = !dragActive && i === this._active ? 1 : 0;
        this._nudgeX[i] = 0;
      }
      return;
    }

    // Slot concave cutout springs (staggered)
    for (let i = 0; i < ITEMS.length; i += 1) {
      const target = !dragActive && i === this._active ? 1 : 0;
      if (this._notchDelay[i] > 0) {
        this._notchDelay[i] = Math.max(0, this._notchDelay[i] - dt);
      } else {
        const k = target > 0.5 ? 270 : 320;
        const c = target > 0.5 ? 20 : 26;
        const acc = (target - this._notch[i]) * k - this._notchVel[i] * c;
        this._notchVel[i] += acc * dt;
        this._notch[i] += this._notchVel[i] * dt;
        if (this._notch[i] < 0) {
          this._notch[i] = 0;
          if (this._notchVel[i] < 0) this._notchVel[i] = 0;
        }
      }

      // Adjacent neighbor lateral nudge spring returning smoothly to 0
      const nAcc = (0 - this._nudgeX[i]) * 220 - this._nudgeVel[i] * 17;
      this._nudgeVel[i] += nAcc * dt;
      this._nudgeX[i] += this._nudgeVel[i] * dt;
    }

    // Floating orb X spring
    const targetX = dragActive ? this._dragPtrX : SLOT_X[this._active];
    const kx = dragActive ? 420 : 250;
    const cx = dragActive ? 32 : 21;
    const ax = (targetX - this._orbX) * kx - this._orbVx * cx;
    this._orbVx += ax * dt;
    this._orbX += this._orbVx * dt;

    // Floating orb Y spring
    const targetY = dragActive ? restY - 4 : restY;
    const ay = (targetY - this._orbY) * 290 - this._orbVy * 20;
    this._orbVy += ay * dt;
    this._orbY += this._orbVy * dt;

    // Orb scale spring
    const targetScale = dragActive ? 1.04 : 1;
    const as = (targetScale - this._orbScale) * 320 - this._orbScaleV * 22;
    this._orbScaleV += as * dt;
    this._orbScale += this._orbScaleV * dt;

    // Icon cross-fade inside orb
    if (this._orbBlend < 1) {
      this._orbBlend = Math.min(1, this._orbBlend + dt * 6.8);
    }
  }

  _syncCanvasSize() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const tw = Math.round(CANVAS_W * dpr);
    const th = Math.round(CANVAS_H * dpr);
    if (this._canvas.width !== tw || this._canvas.height !== th) {
      this._canvas.width = tw;
      this._canvas.height = th;
    }
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _traceBarPath(ctx, maxDepth) {
    const left = BAR_X;
    const right = BAR_X + BAR_W;
    const top = BAR_Y;
    const bot = BAR_Y + BAR_H;
    const r = BAR_R;

    const evalTopY = (x) => {
      let drop = 0;
      for (let i = 0; i < ITEMS.length; i += 1) {
        const w = this._notch[i];
        if (w > 0.002) {
          drop += notchProfileOffset(x - SLOT_X[i], maxDepth) * w;
        }
      }
      if (this._dragWeight > 0.002) {
        drop += notchProfileOffset(x - this._orbX, maxDepth) * this._dragWeight;
      }
      return top + Math.min(maxDepth * 1.12, drop);
    };

    ctx.beginPath();
    ctx.moveTo(left + r, evalTopY(left + r));
    for (let x = left + r + 1; x <= right - r; x += 1) {
      ctx.lineTo(x, evalTopY(x));
    }
    ctx.lineTo(right - r, evalTopY(right - r));
    // Top-right corner
    ctx.arcTo(right, top, right, top + r, r);
    // Right edge + bottom-right corner
    ctx.lineTo(right, bot - r);
    ctx.arcTo(right, bot, right - r, bot, r);
    // Bottom edge + bottom-left corner
    ctx.lineTo(left + r, bot);
    ctx.arcTo(left, bot, left, bot - r, r);
    // Left edge + top-left corner
    ctx.lineTo(left, top + r);
    ctx.arcTo(left, top, left + r, top, r);
    ctx.closePath();
  }

  _drawFrame(dt) {
    this._stepPhysics(dt);
    this._syncCanvasSize();

    const ctx = this._ctx;
    const th = this._theme;
    const acc = ACCENTS[this._accent] || ACCENTS.mint;
    const maxDepth = this._getMaxNotchDepth();

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 1. Ceramic base with real-time liquid concave cutout + natural contact shadow
    ctx.save();
    this._traceBarPath(ctx, maxDepth);
    ctx.shadowColor = th.barShadow;
    ctx.shadowBlur = th.isDark ? 24 : 18;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = th.isDark ? 10 : 7;
    const barGrad = ctx.createLinearGradient(0, BAR_Y, 0, BAR_Y + BAR_H);
    barGrad.addColorStop(0, th.barTop);
    barGrad.addColorStop(1, th.barBot);
    ctx.fillStyle = barGrad;
    ctx.fill();
    ctx.restore();

    // Subtle crisp border along the morphed ceramic silhouette
    ctx.save();
    this._traceBarPath(ctx, maxDepth);
    ctx.lineWidth = 1;
    ctx.strokeStyle = th.barBorder;
    ctx.stroke();
    ctx.restore();

    // Inner top specular rim clipped to bar silhouette
    ctx.save();
    this._traceBarPath(ctx, maxDepth);
    ctx.clip();
    ctx.strokeStyle = th.barSpec;
    ctx.lineWidth = 1.2;
    ctx.translate(0, 1);
    this._traceBarPath(ctx, maxDepth);
    ctx.stroke();
    ctx.restore();

    // 2. Unselected icons resting inside bar (with subtle lateral let-through nudge)
    const iconY = BAR_Y + BAR_H * 0.52;
    for (let i = 0; i < ITEMS.length; i += 1) {
      const distToOrb = Math.abs(SLOT_X[i] - this._orbX);
      const proximity = clamp(1 - distToOrb / 36, 0, 1);
      const hideFactor = Math.max(this._notch[i], proximity * this._dragWeight);
      const alpha = clamp(1 - hideFactor * 1.35, 0, 1);
      if (alpha <= 0.02) continue;

      const x = SLOT_X[i] + this._nudgeX[i];
      const y = iconY + hideFactor * 6;
      ctx.save();
      ctx.globalAlpha = alpha;
      drawNavIcon(ctx, i, x, y, 20, th.iconIdle, 1.65, false);
      ctx.restore();
    }

    // 3. Elevated floating circular island orb nestled above concave cutout
    const orbTop = th.isDark && acc.darkTop ? acc.darkTop : acc.top;
    const orbBase = th.isDark && acc.darkBase ? acc.darkBase : acc.base;
    const orbDeep = th.isDark && acc.darkDeep ? acc.darkDeep : acc.deep;
    const orbShadow = th.isDark && acc.darkShadow ? acc.darkShadow : acc.shadow;
    const orbIconColor = th.isDark ? acc.iconDark : acc.iconLight;

    ctx.save();
    ctx.translate(this._orbX, this._orbY);
    ctx.scale(this._orbScale, this._orbScale);

    // Contact shadow beneath floating orb
    ctx.save();
    ctx.shadowColor = orbShadow;
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;
    const orbGrad = ctx.createLinearGradient(0, -ORB_R, 0, ORB_R);
    orbGrad.addColorStop(0, orbTop);
    orbGrad.addColorStop(0.55, orbBase);
    orbGrad.addColorStop(1, orbDeep);
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle upper specular highlight crescent inside orb (ceramic jewel depth, zero neon glare)
    const specGrad = ctx.createLinearGradient(0, -ORB_R, 0, 2);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = specGrad;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R - 0.75, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Active pure-white icon inside floating orb (smooth cross-fade on flight)
    if (this._orbBlend < 0.99 && this._orbFromIdx !== this._orbToIdx) {
      const outA = clamp(1 - this._orbBlend * 1.4, 0, 1);
      if (outA > 0.02) {
        ctx.save();
        ctx.globalAlpha = outA;
        ctx.scale(0.88 + outA * 0.12, 0.88 + outA * 0.12);
        drawNavIcon(ctx, this._orbFromIdx, 0, 0, 20, orbIconColor, 1.85, true);
        ctx.restore();
      }
      const inA = clamp((this._orbBlend - 0.18) / 0.82, 0, 1);
      if (inA > 0.02) {
        ctx.save();
        ctx.globalAlpha = inA;
        ctx.scale(0.86 + inA * 0.14, 0.86 + inA * 0.14);
        drawNavIcon(ctx, this._orbToIdx, 0, 0, 20, orbIconColor, 1.85, true);
        ctx.restore();
      }
    } else {
      drawNavIcon(ctx, this._orbToIdx, 0, 0, 20, orbIconColor, 1.85, true);
    }

    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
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

  _syncFromAttrs(attrName = null) {
    const rawAccent = this.getAttribute('accent');
    if (rawAccent && ACCENTS[rawAccent]) {
      this._accent = rawAccent;
    }

    const rawDepth = this.getAttribute('notch-depth');
    if (rawDepth === 'deep' || rawDepth === 'subtle') {
      this._notchDepth = rawDepth;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
    }

    const rawActive = this.getAttribute('active');
    if (rawActive !== null && rawActive !== '') {
      const num = Number(rawActive);
      if (Number.isFinite(num)) {
        const clamped = clamp(Math.round(num), 0, ITEMS.length - 1);
        if (attrName === 'active' && clamped !== this._active) {
          this._selectSlot(clamped, { withAudio: false, emit: false });
        } else if (attrName === null) {
          this._active = clamped;
          this._orbFromIdx = clamped;
          this._orbToIdx = clamped;
          this._orbBlend = 1;
          this._orbX = SLOT_X[clamped];
          this._orbY = this._getOrbRestY();
          for (let i = 0; i < ITEMS.length; i += 1) {
            this._notch[i] = i === clamped ? 1 : 0;
          }
          this._syncAria();
        }
      }
    }
  }

  connectedCallback() {
    this._theme = this._readThemeTokens();
    this._syncFromAttrs(null);
    this._drawFrame(0);
    this._startLoop();

    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this._themeObserver = new MutationObserver(() => {
        this._theme = this._readThemeTokens();
      });
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }
  }

  disconnectedCallback() {
    this._stopLoop();
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback(name) {
    if (this.isConnected) this._syncFromAttrs(name);
  }

  reset() {
    const rawAccent = this.getAttribute('accent');
    this._accent = rawAccent && ACCENTS[rawAccent] ? rawAccent : 'mint';
    const rawDepth = this.getAttribute('notch-depth');
    this._notchDepth = rawDepth === 'subtle' ? 'subtle' : 'deep';
    this._sound = this.getAttribute('sound') === 'true';
    const rawActive = this.getAttribute('active');
    const idx = rawActive !== null && rawActive !== '' && Number.isFinite(Number(rawActive))
      ? clamp(Math.round(Number(rawActive)), 0, ITEMS.length - 1)
      : 0;

    this._active = idx;
    this._orbFromIdx = idx;
    this._orbToIdx = idx;
    this._orbBlend = 1;
    this._orbX = SLOT_X[idx];
    this._orbVx = 0;
    this._orbY = this._getOrbRestY();
    this._orbVy = 0;
    this._orbScale = 1;
    this._orbScaleV = 0;
    this._dragging = false;
    this._dragMoved = false;
    this._dragWeight = 0;

    for (let i = 0; i < ITEMS.length; i += 1) {
      this._notch[i] = i === idx ? 1 : 0;
      this._notchVel[i] = 0;
      this._notchDelay[i] = 0;
      this._nudgeX[i] = 0;
      this._nudgeVel[i] = 0;
    }

    this._theme = this._readThemeTokens();
    this._syncAria();
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-concave-notch-island-nav')) {
  customElements.define('pg-concave-notch-island-nav', PgConcaveNotchIslandNav);
}
