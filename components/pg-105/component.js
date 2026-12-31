const CANVAS_W = 316;
const CANVAS_H = 148;
const POCKET_X = 10;
const POCKET_Y = 76;
const POCKET_W = 296;
const POCKET_H = 54;
const POCKET_R = 18;

const TAB_COUNT = 4;
const TAB_W = 63;
const TAB_H = 74;
const TAB_GAP = 6;
const TAB_R = 12;
const TABS_TOTAL_W = TAB_COUNT * TAB_W + (TAB_COUNT - 1) * TAB_GAP;
const TABS_START_X = POCKET_X + (POCKET_W - TABS_TOTAL_W) / 2;
const TAB_REST_Y = POCKET_Y - 26;

const ITEMS = [
  { id: 'inbox', label: 'Inbox', zh: '收件', pitch: 1850 },
  { id: 'notes', label: 'Notes', zh: '笔记', pitch: 2050 },
  { id: 'saved', label: 'Saved', zh: '收藏', pitch: 2250 },
  { id: 'archive', label: 'Archive', zh: '归档', pitch: 1700 }
];

const PALETTES = {
  editorial: [
    { top: '#E16B50', base: '#D95D42', deep: '#C54D34', ink: '#FFFDFB', edge: 'rgba(255, 248, 242, 0.42)' },
    { top: '#E8AC4A', base: '#DF9F38', deep: '#CC8C27', ink: '#2B2012', edge: 'rgba(255, 250, 236, 0.48)' },
    { top: '#4B9B76', base: '#3D8B68', deep: '#317656', ink: '#FFFDFB', edge: 'rgba(242, 255, 248, 0.36)' },
    { top: '#5A81D2', base: '#4A72C6', deep: '#3B60B0', ink: '#FFFDFB', edge: 'rgba(242, 247, 255, 0.36)' }
  ],
  'warm-stone': [
    { top: '#484642', base: '#3D3B38', deep: '#312F2C', ink: '#F7F5F0', edge: 'rgba(255, 255, 255, 0.22)' },
    { top: '#797369', base: '#6E685F', deep: '#5F5A51', ink: '#FAF8F4', edge: 'rgba(255, 255, 255, 0.28)' },
    { top: '#A59E93', base: '#978F84', deep: '#877F74', ink: '#201E1B', edge: 'rgba(255, 255, 255, 0.38)' },
    { top: '#CDC7BC', base: '#C0B9AD', deep: '#B1AA9E', ink: '#201E1B', edge: 'rgba(255, 255, 255, 0.55)' }
  ]
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function createPaperGrainCanvas() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(64, 64);
  const data = img.data;
  let seed = 4219;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed & 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = v > 128 ? 11 : 7;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function drawTabIcon(ctx, idx, cx, cy, size, color) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.9 / s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (idx === 0) {
    // Inbox tray
    ctx.beginPath();
    ctx.moveTo(4.5, 13);
    ctx.lineTo(6.3, 6.2);
    ctx.quadraticCurveTo(6.7, 5, 8, 5);
    ctx.lineTo(16, 5);
    ctx.quadraticCurveTo(17.3, 5, 17.7, 6.2);
    ctx.lineTo(19.5, 13);
    ctx.lineTo(19.5, 17.6);
    ctx.quadraticCurveTo(19.5, 19, 18.1, 19);
    ctx.lineTo(5.9, 19);
    ctx.quadraticCurveTo(4.5, 19, 4.5, 17.6);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(4.6, 13.2);
    ctx.lineTo(9, 13.2);
    ctx.lineTo(10.3, 15.3);
    ctx.lineTo(13.7, 15.3);
    ctx.lineTo(15, 13.2);
    ctx.lineTo(19.4, 13.2);
    ctx.stroke();
  } else if (idx === 1) {
    // Notes (editorial ruled sheet)
    ctx.beginPath();
    ctx.roundRect(5.2, 4.4, 13.6, 15.2, 2.4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8.5, 9.2);
    ctx.lineTo(15.5, 9.2);
    ctx.moveTo(8.5, 12.6);
    ctx.lineTo(15.5, 12.6);
    ctx.moveTo(8.5, 16);
    ctx.lineTo(12.8, 16);
    ctx.stroke();
  } else if (idx === 2) {
    // Saved (bookmark ribbon)
    ctx.beginPath();
    ctx.moveTo(6.8, 5.8);
    ctx.quadraticCurveTo(6.8, 4.4, 8.2, 4.4);
    ctx.lineTo(15.8, 4.4);
    ctx.quadraticCurveTo(17.2, 4.4, 17.2, 5.8);
    ctx.lineTo(17.2, 19.4);
    ctx.lineTo(12, 15.7);
    ctx.lineTo(6.8, 19.4);
    ctx.closePath();
    ctx.stroke();
  } else {
    // Archive box
    ctx.beginPath();
    ctx.roundRect(4.4, 5.2, 15.2, 3.8, 1.3);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5.8, 9);
    ctx.lineTo(5.8, 17.4);
    ctx.quadraticCurveTo(5.8, 18.8, 7.2, 18.8);
    ctx.lineTo(16.8, 18.8);
    ctx.quadraticCurveTo(18.2, 18.8, 18.2, 17.4);
    ctx.lineTo(18.2, 9);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10, 12.8);
    ctx.lineTo(14, 12.8);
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
      padding: 4px 0 2px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .drawer-shell {
      position: relative;
      width: 316px;
      height: 148px;
      touch-action: none;
    }

    .drawer-canvas {
      width: 316px;
      height: 148px;
      display: block;
      pointer-events: none;
    }

    .hit-layer {
      position: absolute;
      left: 21px;
      width: 270px;
      top: 10px;
      height: 118px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      align-items: stretch;
    }

    .hit-btn {
      appearance: none;
      border: 0;
      margin: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      border-radius: 12px;
    }

    .hit-btn:focus-visible {
      outline: 1.5px solid var(--pg-ptd-focus, #D95D42);
      outline-offset: -2px;
    }

    .sound-btn {
      position: absolute;
      right: 16px;
      bottom: 24px;
      width: 20px;
      height: 20px;
      padding: 0;
      border: 1px solid var(--pg-ptd-border, rgba(23, 23, 23, 0.09));
      border-radius: 999px;
      background: var(--pg-ptd-pocket-top, #F5F3EE);
      color: var(--pg-ptd-muted, #7A7770);
      display: grid;
      place-items: center;
      cursor: pointer;
      opacity: 0.45;
      transition: opacity 160ms ease, color 160ms ease, border-color 160ms ease, transform 140ms ease;
      z-index: 2;
    }

    .sound-btn:hover,
    .sound-btn:focus-visible,
    .sound-btn[aria-pressed='true'] {
      opacity: 1;
      color: var(--pg-ptd-focus, #D95D42);
      border-color: var(--pg-ptd-focus, #D95D42);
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
    <div class='drawer-shell'>
      <canvas class='drawer-canvas' aria-hidden='true'></canvas>
      <nav class='hit-layer' role='tablist' aria-label='Tactile paper-tab drawer'>
        <button class='hit-btn' type='button' role='tab' data-index='0' aria-selected='false' aria-label='Inbox'></button>
        <button class='hit-btn' type='button' role='tab' data-index='1' aria-selected='true' aria-current='page' aria-label='Notes'></button>
        <button class='hit-btn' type='button' role='tab' data-index='2' aria-selected='false' aria-label='Saved'></button>
        <button class='hit-btn' type='button' role='tab' data-index='3' aria-selected='false' aria-label='Archive'></button>
      </nav>
      <button class='sound-btn' type='button' aria-pressed='false' aria-label='Toggle paper rustle audio' title='Toggle sound'>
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

class PgTactilePaperTabDrawer extends HTMLElement {
  static observedAttributes = ['active', 'palette', 'lift', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.drawer-shell');
    this._canvas = this.shadowRoot.querySelector('.drawer-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._hitLayer = this.shadowRoot.querySelector('.hit-layer');
    this._hitBtns = Array.from(this.shadowRoot.querySelectorAll('.hit-btn'));
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._active = 1;
    this._palette = 'editorial';
    this._liftMode = 'tall';
    this._sound = false;

    // Coupled paper tab springs: lift [0..1], rotation tilt (rad), lateral friction nudge
    this._lift = [0, 1, 0, 0];
    this._liftVel = [0, 0, 0, 0];
    this._tilt = [0, 0, 0, 0];
    this._tiltVel = [0, 0, 0, 0];
    this._shiftX = [0, 0, 0, 0];
    this._shiftVel = [0, 0, 0, 0];

    // Delayed second-beat neighbor paper-corner brush on landing
    this._settleKickTimer = 0;
    this._settleKickIdx = -1;

    // Swipe / scrub tracking
    this._dragging = false;
    this._dragMoved = false;
    this._dragStartX = 0;
    this._lastSwipeIdx = 1;
    this._activePointerId = null;

    this._grainCanvas = createPaperGrainCanvas();
    this._grainPattern = null;
    this._theme = this._readThemeTokens();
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

  _getLiftPx() {
    return this._liftMode === 'subtle' ? 28 : 38;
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
      pocketTop: getVar('--pg-ptd-pocket-top', isDark ? '#242428' : '#F6F4EF'),
      pocketBot: getVar('--pg-ptd-pocket-bot', isDark ? '#1A1A1E' : '#EAE6DE'),
      pocketLip: getVar('--pg-ptd-pocket-lip', isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(255, 255, 255, 0.94)'),
      pocketBorder: getVar('--pg-ptd-border', isDark ? 'rgba(255, 255, 255, 0.085)' : 'rgba(23, 23, 23, 0.085)'),
      pocketShadow: getVar('--pg-ptd-shadow', isDark ? 'rgba(0, 0, 0, 0.52)' : 'rgba(23, 23, 23, 0.10)'),
      slotShadow: getVar('--pg-ptd-slot-shadow', isDark ? 'rgba(0, 0, 0, 0.42)' : 'rgba(23, 23, 23, 0.12)'),
      groove: getVar('--pg-ptd-groove', isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(23, 23, 23, 0.10)'),
      muted: getVar('--pg-ptd-muted', isDark ? '#8E8B84' : '#7A7770')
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

  _playPaperSlide(idx, lightBrush = false) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = lightBrush ? 0.048 : 0.082;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const ch = buffer.getChannelData(0);

      // Soft pink-ish filtered noise for tactile stationery rustle
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < sampleCount; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.72 * b0 + white * 0.28;
        b1 = 0.52 * b1 + b0 * 0.48;
        ch[i] = b1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      const centerFreq = (ITEMS[idx] || ITEMS[0]).pitch;
      filter.frequency.setValueAtTime(centerFreq * 0.85, now);
      filter.frequency.exponentialRampToValueAtTime(centerFreq * 1.18, now + dur);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(lightBrush ? 0.022 : 0.036, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.01);

      if (!lightBrush) {
        // Whisper-soft cardstock settle tap
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(195, now + 0.015);
        osc.frequency.exponentialRampToValueAtTime(118, now + 0.052);
        og.gain.setValueAtTime(0.0001, now + 0.015);
        og.gain.linearRampToValueAtTime(0.012, now + 0.02);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.056);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(now + 0.015);
        osc.stop(now + 0.06);
      }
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
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  // Trigger authentic ±3.5deg neighbor paper-edge tilt & subtle edge rub
  _kickNeighbors(idx, intensity = 1) {
    if (this._isReducedMotion()) return;
    // Target peak ~3.5deg (0.061 rad) via spring impulse on damped tilt oscillator
    const angularImpulse = 0.88 * intensity;
    const edgeLiftKick = 0.42 * intensity;
    const lateralNudge = 14 * intensity;

    if (idx > 0) {
      this._tiltVel[idx - 1] -= angularImpulse;
      this._liftVel[idx - 1] += edgeLiftKick;
      this._shiftVel[idx - 1] -= lateralNudge;
    }
    if (idx < TAB_COUNT - 1) {
      this._tiltVel[idx + 1] += angularImpulse;
      this._liftVel[idx + 1] += edgeLiftKick;
      this._shiftVel[idx + 1] += lateralNudge;
    }
  }

  _selectTab(index, { withAudio = true, emit = true, fromSwipe = false } = {}) {
    const next = clamp(Math.round(Number(index) || 0), 0, TAB_COUNT - 1);
    const prev = this._active;

    if (next === prev && !fromSwipe) {
      if (!this._isReducedMotion()) {
        // Gentle re-tap paper bounce + micro-flutter on adjacent corners
        this._liftVel[next] -= 1.45;
        this._kickNeighbors(next, 0.45);
      }
      if (withAudio) this._playPaperSlide(next, true);
      this.dispatchEvent(new CustomEvent('pg-paper-tab-tap', {
        bubbles: true,
        composed: true,
        detail: { index: next, id: ITEMS[next].id, repeat: true }
      }));
      return;
    }

    this._active = next;
    if (this._isReducedMotion()) {
      for (let i = 0; i < TAB_COUNT; i += 1) {
        this._lift[i] = i === next ? 1 : 0;
        this._liftVel[i] = 0;
        this._tilt[i] = 0;
        this._tiltVel[i] = 0;
        this._shiftX[i] = 0;
        this._shiftVel[i] = 0;
      }
      this._settleKickTimer = 0;
      this._settleKickIdx = -1;
    } else {
      // Immediate upward pull + subtle tilt on departure + adjacent paper edge curl
      this._liftVel[next] += fromSwipe ? 1.8 : 2.35;
      this._kickNeighbors(next, fromSwipe ? 0.78 : 0.92);
      // Schedule second subtle brush impulse as the drawn tab reaches top settle
      this._settleKickTimer = 0.095;
      this._settleKickIdx = next;
    }

    this._syncAria();
    if (withAudio) this._playPaperSlide(next, fromSwipe);

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-paper-tab-change', {
        bubbles: true,
        composed: true,
        detail: {
          index: next,
          id: ITEMS[next].id,
          label: ITEMS[next].label,
          palette: this._palette
        }
      }));
    }
  }

  _clientXToTabIdx(clientX) {
    const rect = this._shell.getBoundingClientRect();
    if (!rect.width) return this._active;
    const cx = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const rel = cx - TABS_START_X;
    const idx = Math.floor(rel / (TAB_W + TAB_GAP));
    return clamp(idx, 0, TAB_COUNT - 1);
  }

  _bindEvents() {
    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncAria();
      if (this._sound) this._playPaperSlide(this._active, true);
      this.dispatchEvent(new CustomEvent('pg-paper-tab-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._hitLayer.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      this._activePointerId = e.pointerId;
      this._dragging = true;
      this._dragMoved = false;
      this._dragStartX = e.clientX;
      const idx = this._clientXToTabIdx(e.clientX);
      this._lastSwipeIdx = idx;
      try {
        this._hitLayer.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._hitLayer.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._activePointerId) return;
      const dx = e.clientX - this._dragStartX;
      if (Math.abs(dx) > 6) {
        this._dragMoved = true;
      }
      if (!this._dragMoved) return;
      const idx = this._clientXToTabIdx(e.clientX);
      if (idx !== this._lastSwipeIdx) {
        const dir = Math.sign(idx - this._lastSwipeIdx);
        this._lastSwipeIdx = idx;
        // Directional brush flutter as finger sweeps across paper tops
        if (!this._isReducedMotion()) {
          this._tiltVel[idx] += dir * 0.45;
        }
        this._selectTab(idx, { withAudio: true, emit: true, fromSwipe: true });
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

      if (!this._dragMoved) {
        const idx = this._clientXToTabIdx(e.clientX);
        this._selectTab(idx, { withAudio: true, emit: true, fromSwipe: false });
      }
      this._dragMoved = false;
    };

    this._hitLayer.addEventListener('pointerup', endPointer);
    this._hitLayer.addEventListener('pointercancel', endPointer);

    this._hitLayer.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Enter' || e.key === ' ') {
        const idx = Number(e.target?.dataset?.index ?? this._active);
        this._selectTab(idx, { withAudio: true, emit: true });
        return;
      }
      let next = this._active;
      if (e.key === 'ArrowRight') next = (this._active + 1) % TAB_COUNT;
      else if (e.key === 'ArrowLeft') next = (this._active - 1 + TAB_COUNT) % TAB_COUNT;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = TAB_COUNT - 1;
      this._selectTab(next, { withAudio: true, emit: true });
      this._hitBtns[next]?.focus();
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
    if (this._settleKickTimer > 0) {
      this._settleKickTimer -= dt;
      if (this._settleKickTimer <= 0 && this._settleKickIdx >= 0) {
        this._kickNeighbors(this._settleKickIdx, 0.56);
        this._settleKickIdx = -1;
      }
    }

    for (let i = 0; i < TAB_COUNT; i += 1) {
      const targetLift = i === this._active ? 1 : 0;
      // 300ms organic paper draw spring (rising slightly snappier than gentle slide-back)
      const kLift = targetLift > 0.5 ? 245 : 210;
      const cLift = targetLift > 0.5 ? 19.2 : 21.5;
      this._liftVel[i] += ((targetLift - this._lift[i]) * kLift - this._liftVel[i] * cLift) * dt;
      this._lift[i] += this._liftVel[i] * dt;

      // Neighboring paper-corner tilt spring (clamped cleanly within ±4.2deg for tactile realism)
      this._tiltVel[i] += ((0 - this._tilt[i]) * 215 - this._tiltVel[i] * 13.8) * dt;
      this._tilt[i] = clamp(this._tilt[i] + this._tiltVel[i] * dt, -0.075, 0.075);

      // Subtle lateral paper-slot give
      this._shiftVel[i] += ((0 - this._shiftX[i]) * 230 - this._shiftVel[i] * 16.5) * dt;
      this._shiftX[i] = clamp(this._shiftX[i] + this._shiftVel[i] * dt, -2.6, 2.6);
    }
  }

  _drawPaperTab(ctx, idx, isTopLayer) {
    const palette = PALETTES[this._palette] || PALETTES.editorial;
    const tone = palette[idx % palette.length];
    const liftAmount = this._lift[idx];
    const liftPx = this._getLiftPx();

    const baseX = TABS_START_X + idx * (TAB_W + TAB_GAP);
    const x = baseX + this._shiftX[idx];
    const y = TAB_REST_Y - liftAmount * liftPx;
    const pivotX = x + TAB_W / 2;
    const pivotY = POCKET_Y + 12;

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(this._tilt[idx]);
    ctx.translate(-pivotX, -pivotY);

    // Soft cast shadow behind active/lifted paper bookmark
    ctx.save();
    ctx.shadowColor = this._theme.isDark
      ? `rgba(0, 0, 0, ${lerp(0.24, 0.44, clamp(liftAmount, 0, 1))})`
      : `rgba(23, 21, 18, ${lerp(0.08, 0.16, clamp(liftAmount, 0, 1))})`;
    ctx.shadowBlur = lerp(5, 13, clamp(liftAmount, 0, 1));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = lerp(2, 5, clamp(liftAmount, 0, 1));

    ctx.beginPath();
    ctx.roundRect(x, y, TAB_W, TAB_H, [TAB_R, TAB_R, 4, 4]);
    const grad = ctx.createLinearGradient(0, y, 0, y + TAB_H);
    grad.addColorStop(0, tone.top);
    grad.addColorStop(0.55, tone.base);
    grad.addColorStop(1, tone.deep);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Subtle paper fiber grain clipped cleanly to the paper card
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, TAB_W, TAB_H, [TAB_R, TAB_R, 4, 4]);
    ctx.clip();
    if (!this._grainPattern && this._grainCanvas) {
      this._grainPattern = ctx.createPattern(this._grainCanvas, 'repeat');
    }
    if (this._grainPattern) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = this._grainPattern;
      ctx.fillRect(x, y, TAB_W, TAB_H);
    }

    // Crisp 1px top paper-edge specular highlight
    ctx.globalAlpha = 1;
    ctx.strokeStyle = tone.edge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x + TAB_R, y + 0.9);
    ctx.lineTo(x + TAB_W - TAB_R, y + 0.9);
    ctx.stroke();

    // Minimalist linear icon near top exposed rim
    const iconY = y + lerp(14.5, 19.5, clamp(liftAmount, 0, 1));
    const iconAlpha = lerp(0.84, 1, clamp(liftAmount, 0, 1));
    ctx.globalAlpha = iconAlpha;
    drawTabIcon(ctx, idx, x + TAB_W / 2, iconY, 16.5, tone.ink);

    // Refined label revealed cleanly as tab slides out of the stationery pocket
    const labelAlpha = clamp((liftAmount - 0.28) / 0.56, 0, 1);
    if (labelAlpha > 0.02) {
      const labelY = iconY + 18.5 + (1 - labelAlpha) * 4;
      ctx.globalAlpha = labelAlpha * 0.96;
      ctx.fillStyle = tone.ink;
      ctx.font = '600 10.5px ui-sans-serif, system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ITEMS[idx].label, x + TAB_W / 2, labelY);
    }
    ctx.restore();

    // Hairline perimeter border for tactile cardstock crispness
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, TAB_W - 1, TAB_H - 1, [TAB_R - 0.5, TAB_R - 0.5, 4, 4]);
    ctx.strokeStyle = isTopLayer ? 'rgba(23, 21, 18, 0.08)' : 'rgba(23, 21, 18, 0.06)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.restore();
  }

  _drawFrontPocket(ctx) {
    const t = this._theme;

    // 1. Subtle recessed slot shadow right above the pocket rim where tabs emerge
    ctx.save();
    const slotGrad = ctx.createLinearGradient(0, POCKET_Y - 7, 0, POCKET_Y + 2);
    slotGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    slotGrad.addColorStop(1, t.slotShadow);
    ctx.fillStyle = slotGrad;
    ctx.fillRect(POCKET_X + 10, POCKET_Y - 7, POCKET_W - 20, 9);
    ctx.restore();

    // 2. Main front matte cardstock sleeve with grounded soft shadow
    ctx.save();
    ctx.shadowColor = t.pocketShadow;
    ctx.shadowBlur = t.isDark ? 20 : 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = t.isDark ? 8 : 7;
    ctx.beginPath();
    ctx.roundRect(POCKET_X, POCKET_Y, POCKET_W, POCKET_H, [10, 10, POCKET_R, POCKET_R]);
    const pGrad = ctx.createLinearGradient(0, POCKET_Y, 0, POCKET_Y + POCKET_H);
    pGrad.addColorStop(0, t.pocketTop);
    pGrad.addColorStop(1, t.pocketBot);
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.restore();

    // 3. Paper texture & crisp 1px top paper-edge highlight clipped inside sleeve
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(POCKET_X, POCKET_Y, POCKET_W, POCKET_H, [10, 10, POCKET_R, POCKET_R]);
    ctx.clip();

    if (this._grainPattern) {
      ctx.globalAlpha = t.isDark ? 0.35 : 0.6;
      ctx.fillStyle = this._grainPattern;
      ctx.fillRect(POCKET_X, POCKET_Y, POCKET_W, POCKET_H);
    }

    // Crisp top paper lip highlight
    ctx.globalAlpha = 1;
    ctx.strokeStyle = t.pocketLip;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(POCKET_X + 10, POCKET_Y + 0.9);
    ctx.lineTo(POCKET_X + POCKET_W - 10, POCKET_Y + 0.9);
    ctx.stroke();

    // Minimal embossed index bar & active section indicator dot inside the sleeve
    const activeItem = ITEMS[this._active] || ITEMS[0];
    const palette = PALETTES[this._palette] || PALETTES.editorial;
    const activeColor = palette[this._active % palette.length].base;

    const pillCx = POCKET_X + POCKET_W / 2;
    const pillCy = POCKET_Y + POCKET_H / 2 + 1;

    // Quiet debossed stationery grip line
    ctx.fillStyle = t.groove;
    ctx.beginPath();
    ctx.roundRect(pillCx - 16, POCKET_Y + 9, 32, 2.5, 1.5);
    ctx.fill();

    // Restrained archival index caption (color dot + active tab title + index)
    ctx.beginPath();
    ctx.arc(POCKET_X + 22, pillCy + 5, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = activeColor;
    ctx.fill();

    ctx.fillStyle = t.muted;
    ctx.font = '500 11px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeItem.label, POCKET_X + 31, pillCy + 5.2);

    ctx.font = '500 10.5px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`0${this._active + 1} / 0${TAB_COUNT}`, POCKET_X + POCKET_W - 44, pillCy + 5.2);

    ctx.restore();

    // 4. Outer 1px hairline border
    ctx.beginPath();
    ctx.roundRect(POCKET_X + 0.5, POCKET_Y + 0.5, POCKET_W - 1, POCKET_H - 1, [9.5, 9.5, POCKET_R - 0.5, POCKET_R - 0.5]);
    ctx.strokeStyle = t.pocketBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  _render() {
    this._resizeCanvas();
    const ctx = this._ctx;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Draw inactive tabs first, then the active tab on top so its paper shadow falls naturally over neighbors
    for (let i = 0; i < TAB_COUNT; i += 1) {
      if (i === this._active) continue;
      this._drawPaperTab(ctx, i, false);
    }
    this._drawPaperTab(ctx, this._active, true);

    // Draw the matte stationery sleeve over the bottom half of the tabs
    this._drawFrontPocket(ctx);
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
    this._theme = this._readThemeTokens();
    this._syncAria();
    this._render();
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
    if (name === 'active') {
      const parsed = clamp(Math.round(Number(newVal ?? 1)), 0, TAB_COUNT - 1);
      if (parsed !== this._active) {
        this._selectTab(parsed, { withAudio: false, emit: false });
      }
    } else if (name === 'palette') {
      const key = String(newVal || 'editorial').trim().toLowerCase();
      this._palette = PALETTES[key] ? key : 'editorial';
    } else if (name === 'lift') {
      this._liftMode = newVal === 'subtle' ? 'subtle' : 'tall';
    } else if (name === 'sound') {
      this._sound = newVal !== null && newVal !== 'false';
      this._syncAria();
    }
  }

  reset() {
    this._palette = 'editorial';
    this._liftMode = 'tall';
    this._sound = false;
    this._dragging = false;
    this._dragMoved = false;
    this._selectTab(1, { withAudio: false, emit: false });
    this._syncAria();
  }
}

if (!customElements.get('pg-tactile-paper-tab-drawer')) {
  customElements.define('pg-tactile-paper-tab-drawer', PgTactilePaperTabDrawer);
}
