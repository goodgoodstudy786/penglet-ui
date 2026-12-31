const CANVAS_W = 316;
const CANVAS_H = 106;
const BAR_X = 10;
const BAR_Y = 30;
const BAR_W = 296;
const BAR_H = 64;
const BAR_R = 20;
const STRING_LEFT = BAR_X + 18;
const STRING_RIGHT = BAR_X + BAR_W - 18;
const STRING_Y = BAR_Y;
const BEAD_R = 5;

const ITEMS = [
  { id: 'home', label: 'Home', aria: 'Home', note: 392.0 },
  { id: 'explore', label: 'Explore', aria: 'Explore', note: 440.0 },
  { id: 'messages', label: 'Inbox', aria: 'Messages', note: 493.88 },
  { id: 'saved', label: 'Saved', aria: 'Saved', note: 523.25 },
  { id: 'profile', label: 'Profile', aria: 'Profile', note: 587.33 }
];

const SLOT_PAD = 18;
const SLOT_STEP = (BAR_W - SLOT_PAD * 2) / ITEMS.length;
const SLOT_X = ITEMS.map((_, i) => BAR_X + SLOT_PAD + SLOT_STEP * (i + 0.5));

const ACCENTS = {
  vermilion: {
    top: '#F3694D',
    base: '#E5482B',
    deep: '#BD341B',
    tint: 'rgba(229, 72, 43, 0.24)',
    textLight: '#C93A20',
    textDark: '#F47C64'
  },
  amber: {
    top: '#F09B38',
    base: '#D97706',
    deep: '#B05B04',
    tint: 'rgba(217, 119, 6, 0.24)',
    textLight: '#B45D06',
    textDark: '#F2AE52'
  },
  cobalt: {
    top: '#5B89FF',
    base: '#3B6EF5',
    deep: '#2753CA',
    tint: 'rgba(59, 110, 245, 0.24)',
    textLight: '#2856D6',
    textDark: '#82ABFF'
  },
  ink: {
    top: '#38393E',
    base: '#1B1C20',
    deep: '#101114',
    darkTop: '#FFFFFF',
    darkBase: '#ECEBE6',
    darkDeep: '#CFCFC8',
    tint: 'rgba(27, 28, 32, 0.2)',
    darkTint: 'rgba(242, 241, 238, 0.22)',
    textLight: '#171819',
    textDark: '#F4F4F2'
  }
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function parseHexRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function mixHex(a, b, t) {
  const ca = parseHexRgb(a);
  const cb = parseHexRgb(b);
  const k = clamp(t, 0, 1);
  return `rgb(${Math.round(ca[0] + (cb[0] - ca[0]) * k)}, ${Math.round(ca[1] + (cb[1] - ca[1]) * k)}, ${Math.round(ca[2] + (cb[2] - ca[2]) * k)})`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function drawNavIcon(ctx, idx, cx, cy, size, color, strokeW, fillAlpha = 0) {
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
    if (fillAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fillAlpha;
      ctx.beginPath();
      ctx.moveTo(4.6, 10.6);
      ctx.lineTo(12, 4.4);
      ctx.lineTo(19.4, 10.6);
      ctx.lineTo(19.4, 18.8);
      ctx.quadraticCurveTo(19.4, 20, 18.2, 20);
      ctx.lineTo(5.8, 20);
      ctx.quadraticCurveTo(4.6, 20, 4.6, 18.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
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
    if (fillAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fillAlpha;
      ctx.beginPath();
      ctx.arc(12, 12, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
    const trace = () => {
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
    if (fillAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fillAlpha;
      trace();
      ctx.fill();
      ctx.restore();
    }
    trace();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(9.4, 11.8, 0.9, 0, Math.PI * 2);
    ctx.arc(12, 11.8, 0.9, 0, Math.PI * 2);
    ctx.arc(14.6, 11.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (idx === 3) {
    const trace = () => {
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
    if (fillAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fillAlpha;
      trace();
      ctx.fill();
      ctx.restore();
    }
    trace();
    ctx.stroke();
  } else {
    if (fillAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fillAlpha;
      ctx.beginPath();
      ctx.arc(12, 8.3, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
      height: 106px;
      touch-action: none;
    }

    .nav-canvas {
      width: 316px;
      height: 106px;
      display: block;
      pointer-events: none;
    }

    .hit-layer {
      position: absolute;
      left: 28px;
      right: 28px;
      top: 14px;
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
      border-radius: 14px;
    }

    .hit-btn:focus-visible {
      outline: 1.5px solid var(--pg-esb-focus, #E5482B);
      outline-offset: -3px;
    }
  </style>

  <div class='stage'>
    <div class='nav-shell'>
      <canvas class='nav-canvas' aria-hidden='true'></canvas>
      <nav class='hit-layer' role='tablist' aria-label='Elastic string bead navigation'>
        <button class='hit-btn' type='button' role='tab' data-index='0' aria-selected='true' aria-current='page' aria-label='Home'></button>
        <button class='hit-btn' type='button' role='tab' data-index='1' aria-selected='false' aria-label='Explore'></button>
        <button class='hit-btn' type='button' role='tab' data-index='2' aria-selected='false' aria-label='Messages'></button>
        <button class='hit-btn' type='button' role='tab' data-index='3' aria-selected='false' aria-label='Saved'></button>
        <button class='hit-btn' type='button' role='tab' data-index='4' aria-selected='false' aria-label='Profile'></button>
      </nav>
    </div>
  </div>
`;

class PgElasticStringBeadNav extends HTMLElement {
  static observedAttributes = ['active', 'accent', 'tension', 'sound'];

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
    this._accent = 'vermilion';
    this._tension = 'bouncy';
    this._sound = false;

    // Bead state
    this._beadX = SLOT_X[0];
    this._beadY = STRING_Y - BEAD_R - 0.5;
    this._beadScaleX = 1;
    this._beadScaleY = 1;

    // Parabolic flight state (seamless mid-flight re-target)
    this._flying = false;
    this._flightT = 1;
    this._flightDur = 0.22;
    this._flightFromX = SLOT_X[0];
    this._flightFromY = STRING_Y - BEAD_R - 0.5;
    this._flightToX = SLOT_X[0];
    this._flightArc = 14;
    this._flightPlayAudio = false;
    this._flightTargetIdx = 0;

    // Coupled elastic string wave oscillators: { x, y, vy, width }
    this._waves = [];
    // Static resting sag under bead
    this._restSag = 1.4;

    // Per-icon smooth highlight (0..1)
    this._iconGlow = [1, 0, 0, 0, 0];

    // Drag state
    this._dragging = false;
    this._dragMoved = false;
    this._dragStartX = 0;
    this._dragPtrX = SLOT_X[0];
    this._dragHovered = 0;
    this._activePointerId = null;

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

  _getTensionParams() {
    if (this._tension === 'crisp') {
      return { k: 560, c: 20.5, impactVy: 235, launchVy: -135, width: 42 };
    }
    return { k: 310, c: 10.6, impactVy: 265, launchVy: -150, width: 48 };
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
      barTop: getVar('--pg-esb-bar-top', isDark ? '#202024' : '#FFFFFF'),
      barBot: getVar('--pg-esb-bar-bot', isDark ? '#18181B' : '#FAF9F6'),
      barBorder: getVar('--pg-esb-border', isDark ? 'rgba(255, 255, 255, 0.085)' : 'rgba(23, 23, 23, 0.08)'),
      barSpec: getVar('--pg-esb-spec', isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.96)'),
      barShadow: getVar('--pg-esb-shadow', isDark ? 'rgba(0, 0, 0, 0.48)' : 'rgba(23, 23, 23, 0.09)'),
      stringColor: getVar('--pg-esb-string', isDark ? '#4F4F57' : '#CDCCC6'),
      pinColor: getVar('--pg-esb-pin', isDark ? '#666670' : '#B8B6AF'),
      iconIdleHex: isDark ? '#7E7D85' : '#858480',
      iconActiveHex: isDark ? '#F5F4F0' : '#171819'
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

  _playStringPluck(idx, soft = false) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freq = (ITEMS[idx] || ITEMS[0]).note;

      // Fundamental warm plucked string (triangle -> lowpass filter)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc1.frequency.exponentialRampToValueAtTime(freq * 0.992, now + 0.14);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(soft ? 1350 : 2100, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + 0.13);

      const peak = soft ? 0.012 : 0.022;
      const dur = this._tension === 'crisp' ? 0.11 : 0.16;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const g2 = ctx.createGain();
      g2.gain.value = 0.25;

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
    } catch (_) {}
  }

  _spawnStringImpulse(x, vy, width = 46) {
    // Merge with nearby wave if already close, otherwise push new wave
    for (const w of this._waves) {
      if (Math.abs(w.x - x) < 12) {
        w.x = x;
        w.vy += vy;
        w.width = width;
        return;
      }
    }
    this._waves.push({ x, y: 0, vy, width });
    if (this._waves.length > 4) this._waves.shift();
  }

  _evalStringY(x) {
    let dy = 0;
    for (const w of this._waves) {
      const dx = x - w.x;
      const g = Math.exp(-(dx * dx) / (2 * w.width * w.width));
      dy += w.y * g;
    }
    // Resting gravity sag when bead is touching the string (not flying)
    if (!this._flying) {
      const dx = x - this._beadX;
      const sag = this._dragging && this._dragMoved ? 4.2 : this._restSag;
      dy += sag * Math.exp(-(dx * dx) / (2 * 24 * 24));
    }
    // Pin endpoints smoothly to 0 so metal anchors stay fixed
    const leftFade = clamp((x - STRING_LEFT) / 14, 0, 1);
    const rightFade = clamp((STRING_RIGHT - x) / 14, 0, 1);
    const edgeMask = Math.min(leftFade, rightFade);
    return STRING_Y + dy * edgeMask;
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

  _launchBeadTo(index, { withAudio = true, emit = true, fromDrag = false } = {}) {
    const next = clamp(Math.round(Number(index) || 0), 0, ITEMS.length - 1);
    const prev = this._active;
    const isRepeat = next === prev && !fromDrag;

    this._active = next;
    this._syncAria();

    const targetX = SLOT_X[next];
    const tp = this._getTensionParams();

    if (this._isReducedMotion()) {
      this._flying = false;
      this._flightT = 1;
      this._beadX = targetX;
      this._beadY = STRING_Y - BEAD_R - 0.5;
      this._waves = [];
      for (let i = 0; i < ITEMS.length; i += 1) {
        this._iconGlow[i] = i === next ? 1 : 0;
      }
      if (withAudio) this._playStringPluck(next, isRepeat);
    } else if (fromDrag) {
      // Short magnetic settle directly from drag release + string bounce
      this._flying = true;
      this._flightT = 0;
      this._flightDur = 0.14;
      this._flightFromX = this._beadX;
      this._flightFromY = this._beadY;
      this._flightToX = targetX;
      this._flightArc = 5;
      this._flightPlayAudio = withAudio;
      this._flightTargetIdx = next;
    } else {
      // Takeoff upward pluck at current bead location
      if (!this._flying) {
        this._spawnStringImpulse(this._beadX, isRepeat ? tp.launchVy * 0.55 : tp.launchVy, tp.width);
      }
      const dist = Math.abs(targetX - this._beadX);
      this._flying = true;
      this._flightT = 0;
      this._flightDur = isRepeat ? 0.165 : clamp(0.185 + dist * 0.00038, 0.19, 0.27);
      this._flightFromX = this._beadX;
      this._flightFromY = this._beadY;
      this._flightToX = targetX;
      this._flightArc = isRepeat ? 8.5 : clamp(12 + dist * 0.052, 12, 21);
      this._flightPlayAudio = withAudio;
      this._flightTargetIdx = next;
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent(isRepeat ? 'pg-string-nav-tap' : 'pg-string-nav-change', {
        bubbles: true,
        composed: true,
        detail: {
          index: next,
          id: ITEMS[next].id,
          label: ITEMS[next].label,
          repeat: isRepeat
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
        this._flying = false;
      }
      if (!this._dragMoved) return;
      const cx = this._clientXToCanvasX(e.clientX);
      this._dragPtrX = clamp(cx, SLOT_X[0], SLOT_X[SLOT_X.length - 1]);
      const nearest = this._nearestSlot(this._dragPtrX);
      if (nearest !== this._dragHovered) {
        this._dragHovered = nearest;
        if (this._sound) this._playStringPluck(nearest, true);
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
      this._launchBeadTo(target, { withAudio: true, emit: true, fromDrag: this._dragMoved });
      this._dragMoved = false;
    };

    this._hitLayer.addEventListener('pointerup', endPointer);
    this._hitLayer.addEventListener('pointercancel', endPointer);

    this._hitLayer.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Enter' || e.key === ' ') {
        const idx = Number(e.target?.dataset?.index ?? this._active);
        this._launchBeadTo(idx, { withAudio: true, emit: true });
        return;
      }
      let next = this._active;
      if (e.key === 'ArrowRight') next = (this._active + 1) % ITEMS.length;
      else if (e.key === 'ArrowLeft') next = (this._active - 1 + ITEMS.length) % ITEMS.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = ITEMS.length - 1;
      this._launchBeadTo(next, { withAudio: true, emit: true });
      this._hitBtns[next]?.focus({ preventScroll: true });
    });
  }

  _stepPhysics(dt) {
    const tp = this._getTensionParams();
    const dragActive = this._dragging && this._dragMoved;

    // 1. Step string damped harmonic waves (2–3 natural decaying oscillations)
    for (let i = this._waves.length - 1; i >= 0; i -= 1) {
      const w = this._waves[i];
      const acc = -tp.k * w.y - tp.c * w.vy;
      w.vy += acc * dt;
      w.y += w.vy * dt;
      if (Math.abs(w.y) < 0.03 && Math.abs(w.vy) < 0.12) {
        this._waves.splice(i, 1);
      }
    }

    // 2. Step bead trajectory
    if (dragActive) {
      this._beadX += (this._dragPtrX - this._beadX) * Math.min(1, dt * 26);
      const sy = this._evalStringY(this._beadX);
      this._beadY = sy - BEAD_R - 0.2;
      this._beadScaleX = 1.06;
      this._beadScaleY = 0.94;
    } else if (this._flying) {
      this._flightT = Math.min(1, this._flightT + dt / Math.max(0.05, this._flightDur));
      // Smooth ease-in-out horizontal progress + crisp parabolic arc vertically
      const t = this._flightT;
      const easeX = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const baseX = this._flightFromX + (this._flightToX - this._flightFromX) * easeX;
      const restEndY = STRING_Y - BEAD_R - 0.5;
      const baseY = this._flightFromY + (restEndY - this._flightFromY) * t;
      const arc = 4 * t * (1 - t) * this._flightArc;

      this._beadX = baseX;
      this._beadY = baseY - arc;

      // Subtle squash/stretch along flight arc
      const apex = 4 * t * (1 - t);
      this._beadScaleX = 1 + apex * 0.08;
      this._beadScaleY = 1 - apex * 0.06;

      if (this._flightT >= 1) {
        this._flying = false;
        this._beadX = this._flightToX;
        const impactStrength = this._flightArc < 10 ? 0.62 : 1.0;
        this._spawnStringImpulse(this._flightToX, tp.impactVy * impactStrength, tp.width);
        this._beadY = this._evalStringY(this._beadX) - BEAD_R - 0.4;
        this._beadScaleX = 1.15;
        this._beadScaleY = 0.86;
        if (this._flightPlayAudio) {
          this._playStringPluck(this._flightTargetIdx, this._flightArc < 10);
        }
      }
    } else {
      // Ride the oscillating string smoothly!
      const sy = this._evalStringY(this._beadX);
      this._beadY = sy - BEAD_R - 0.4;
      this._beadScaleX += (1 - this._beadScaleX) * Math.min(1, dt * 18);
      this._beadScaleY += (1 - this._beadScaleY) * Math.min(1, dt * 18);
    }

    // 3. Smooth per-icon glow/label interpolation
    const focusIdx = dragActive ? this._dragHovered : this._active;
    for (let i = 0; i < ITEMS.length; i += 1) {
      const target = i === focusIdx ? 1 : 0;
      this._iconGlow[i] += (target - this._iconGlow[i]) * Math.min(1, dt * 14);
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

  _drawFrame(dt) {
    this._stepPhysics(dt);
    this._syncCanvasSize();

    const ctx = this._ctx;
    const th = this._theme;
    const acc = ACCENTS[this._accent] || ACCENTS.vermilion;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 1. Minimalist ceramic rounded base bar + natural soft contact shadow
    ctx.save();
    drawRoundedRect(ctx, BAR_X, BAR_Y, BAR_W, BAR_H, BAR_R);
    ctx.shadowColor = th.barShadow;
    ctx.shadowBlur = th.isDark ? 22 : 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = th.isDark ? 9 : 6;
    const barGrad = ctx.createLinearGradient(0, BAR_Y, 0, BAR_Y + BAR_H);
    barGrad.addColorStop(0, th.barTop);
    barGrad.addColorStop(1, th.barBot);
    ctx.fillStyle = barGrad;
    ctx.fill();
    ctx.restore();

    // Clean 1px hairline border
    ctx.save();
    drawRoundedRect(ctx, BAR_X + 0.5, BAR_Y + 0.5, BAR_W - 1, BAR_H - 1, BAR_R - 0.5);
    ctx.lineWidth = 1;
    ctx.strokeStyle = th.barBorder;
    ctx.stroke();
    ctx.restore();

    // 2. Five refined linear icons + subtle active micro-label
    const iconBaseY = BAR_Y + 29;
    const labelColor = th.isDark ? acc.textDark : acc.textLight;

    for (let i = 0; i < ITEMS.length; i += 1) {
      const g = this._iconGlow[i];
      const cx = SLOT_X[i];
      const cy = iconBaseY - g * 3.5;
      const strokeColor = mixHex(th.iconIdleHex, th.iconActiveHex, g);
      const strokeW = 1.62 + g * 0.28;

      drawNavIcon(ctx, i, cx, cy, 19, strokeColor, strokeW, g * 0.14);

      if (g > 0.04) {
        ctx.save();
        ctx.globalAlpha = clamp((g - 0.08) / 0.92, 0, 1);
        ctx.fillStyle = labelColor;
        ctx.font = '600 9.5px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ITEMS[i].label, cx, BAR_Y + 49 + (1 - g) * 3.5);
        ctx.restore();
      }
    }

    // 3. Tensioned 1.5px metallic elastic string across top edge of bar
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(STRING_LEFT, this._evalStringY(STRING_LEFT));
    for (let x = STRING_LEFT + 2; x <= STRING_RIGHT; x += 2) {
      ctx.lineTo(x, this._evalStringY(x));
    }
    ctx.lineTo(STRING_RIGHT, this._evalStringY(STRING_RIGHT));

    // Metallic string gradient with subtle warm accent glint under bead
    const sGrad = ctx.createLinearGradient(STRING_LEFT, 0, STRING_RIGHT, 0);
    const beadFrac = clamp((this._beadX - STRING_LEFT) / (STRING_RIGHT - STRING_LEFT), 0.05, 0.95);
    const beadBase = th.isDark && acc.darkBase ? acc.darkBase : acc.base;
    sGrad.addColorStop(0, th.stringColor);
    sGrad.addColorStop(Math.max(0, beadFrac - 0.14), th.stringColor);
    sGrad.addColorStop(beadFrac, beadBase);
    sGrad.addColorStop(Math.min(1, beadFrac + 0.14), th.stringColor);
    sGrad.addColorStop(1, th.stringColor);

    ctx.strokeStyle = sGrad;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Subtle precision end-anchor pins
    ctx.fillStyle = th.pinColor;
    ctx.beginPath();
    ctx.arc(STRING_LEFT, STRING_Y, 1.8, 0, Math.PI * 2);
    ctx.arc(STRING_RIGHT, STRING_Y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. 10px Cinnabar Vermilion bead with specular highlight & soft shadow
    const bTop = th.isDark && acc.darkTop ? acc.darkTop : acc.top;
    const bBase = th.isDark && acc.darkBase ? acc.darkBase : acc.base;
    const bDeep = th.isDark && acc.darkDeep ? acc.darkDeep : acc.deep;
    const bTint = th.isDark && acc.darkTint ? acc.darkTint : acc.tint;

    // Grounded shadow on string directly under bead (softens as bead jumps higher)
    const heightAbove = Math.max(0, this._evalStringY(this._beadX) - (this._beadY + BEAD_R));
    const shadowScale = clamp(1 - heightAbove / 28, 0.35, 1);
    ctx.save();
    ctx.fillStyle = bTint;
    ctx.globalAlpha = shadowScale * 0.65;
    ctx.beginPath();
    ctx.ellipse(
      this._beadX,
      this._evalStringY(this._beadX) + 1.4,
      BEAD_R * 0.95 * shadowScale,
      1.7 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(this._beadX, this._beadY);
    ctx.scale(this._beadScaleX, this._beadScaleY);

    const beadGrad = ctx.createRadialGradient(-1.6, -1.8, 0.6, 0, 0, BEAD_R + 0.5);
    beadGrad.addColorStop(0, bTop);
    beadGrad.addColorStop(0.58, bBase);
    beadGrad.addColorStop(1, bDeep);
    ctx.fillStyle = beadGrad;
    ctx.beginPath();
    ctx.arc(0, 0, BEAD_R, 0, Math.PI * 2);
    ctx.fill();

    // Subtle top specular catchlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.ellipse(-1.4, -1.9, 1.6, 1.0, -0.45, 0, Math.PI * 2);
    ctx.fill();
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

    const rawTension = this.getAttribute('tension');
    if (rawTension === 'bouncy' || rawTension === 'crisp') {
      this._tension = rawTension;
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
          this._launchBeadTo(clamped, { withAudio: false, emit: false });
        } else if (attrName === null) {
          this._active = clamped;
          this._beadX = SLOT_X[clamped];
          this._beadY = STRING_Y - BEAD_R - 0.5;
          for (let i = 0; i < ITEMS.length; i += 1) {
            this._iconGlow[i] = i === clamped ? 1 : 0;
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
    this._accent = rawAccent && ACCENTS[rawAccent] ? rawAccent : 'vermilion';
    const rawTension = this.getAttribute('tension');
    this._tension = rawTension === 'crisp' ? 'crisp' : 'bouncy';
    this._sound = this.getAttribute('sound') === 'true';
    const rawActive = this.getAttribute('active');
    const idx = rawActive !== null && rawActive !== '' && Number.isFinite(Number(rawActive))
      ? clamp(Math.round(Number(rawActive)), 0, ITEMS.length - 1)
      : 0;

    this._active = idx;
    this._flying = false;
    this._flightT = 1;
    this._beadX = SLOT_X[idx];
    this._beadY = STRING_Y - BEAD_R - 0.5;
    this._beadScaleX = 1;
    this._beadScaleY = 1;
    this._waves = [];
    this._dragging = false;
    this._dragMoved = false;

    for (let i = 0; i < ITEMS.length; i += 1) {
      this._iconGlow[i] = i === idx ? 1 : 0;
    }

    this._theme = this._readThemeTokens();
    this._syncAria();
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-elastic-string-bead-nav')) {
  customElements.define('pg-elastic-string-bead-nav', PgElasticStringBeadNav);
}
