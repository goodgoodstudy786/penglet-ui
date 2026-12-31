const CANVAS_W = 324;
const CANVAS_H = 104;
const BAR_X = 12;
const BAR_W = 300;
const BAR_Y = 25;
const BAR_H = 54;
const BAR_R = 27;
const BAR_CY = BAR_Y + BAR_H / 2;
const ORB_R = 22;

const ITEMS = [
  { id: 'home', label: 'Home', zh: '首页', freq: 470 },
  { id: 'explore', label: 'Explore', zh: '发现', freq: 525 },
  { id: 'create', label: 'Create', zh: '创作', freq: 580 },
  { id: 'messages', label: 'Messages', zh: '消息', freq: 635 },
  { id: 'profile', label: 'Profile', zh: '我的', freq: 690 }
];

const ACCENTS = {
  cobalt: {
    top: '#3B82F6',
    base: '#2563EB',
    deep: '#1D4ED8',
    shadow: 'rgba(37, 99, 235, 0.34)',
    iconLight: '#FFFFFF',
    iconDark: '#FFFFFF'
  },
  amber: {
    top: '#F08B42',
    base: '#DF6C20',
    deep: '#C25612',
    shadow: 'rgba(223, 108, 32, 0.32)',
    iconLight: '#FFFFFF',
    iconDark: '#FFFFFF'
  },
  ink: {
    top: '#2C2D33',
    base: '#17181B',
    deep: '#0E0F12',
    shadow: 'rgba(18, 19, 24, 0.28)',
    darkTop: '#FAFAF8',
    darkBase: '#ECEBE6',
    darkDeep: '#DCDBD4',
    darkShadow: 'rgba(0, 0, 0, 0.42)',
    iconLight: '#FFFFFF',
    iconDark: '#16171A'
  },
  sage: {
    top: '#4E9C79',
    base: '#3B8263',
    deep: '#2D6B50',
    shadow: 'rgba(59, 130, 99, 0.30)',
    iconLight: '#FFFFFF',
    iconDark: '#FFFFFF'
  }
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function getSlotTargets(activeIdx, gapMode) {
  const gapHalf = ORB_R + (gapMode === 'tight' ? 6.5 : 10.5);
  const barLeft = BAR_X;
  const barRight = BAR_X + BAR_W;
  const pad = 27;

  // Compute balanced orb anchor x for each index 0..4
  const usable = BAR_W - pad * 2;
  const step = usable / (ITEMS.length - 1);
  const orbX = barLeft + pad + step * activeIdx;

  // Left and right ceramic island spans
  const hasLeft = activeIdx > 0;
  const hasRight = activeIdx < ITEMS.length - 1;

  const leftStart = barLeft;
  const leftEnd = hasLeft ? Math.max(barLeft + BAR_H, orbX - gapHalf) : barLeft;
  const rightStart = hasRight ? Math.min(barRight - BAR_H, orbX + gapHalf) : barRight;
  const rightEnd = barRight;

  // Compute comfortable icon centers inside each island
  const iconX = new Array(ITEMS.length);
  for (let i = 0; i < ITEMS.length; i += 1) {
    if (i === activeIdx) {
      iconX[i] = orbX;
    } else if (i < activeIdx) {
      const count = activeIdx;
      const span = Math.max(1, leftEnd - leftStart);
      const innerPad = count === 1 ? span / 2 : Math.min(25, span * 0.24);
      const t = count === 1 ? 0 : i / (count - 1);
      iconX[i] = count === 1 ? leftStart + span / 2 : lerp(leftStart + innerPad, leftEnd - innerPad, t);
    } else {
      const count = ITEMS.length - 1 - activeIdx;
      const localIdx = i - activeIdx - 1;
      const span = Math.max(1, rightEnd - rightStart);
      const innerPad = count === 1 ? span / 2 : Math.min(25, span * 0.24);
      const t = count === 1 ? 0 : localIdx / (count - 1);
      iconX[i] = count === 1 ? rightStart + span / 2 : lerp(rightStart + innerPad, rightEnd - innerPad, t);
    }
  }

  return { orbX, hasLeft, hasRight, leftStart, leftEnd, rightStart, rightEnd, iconX };
}

function drawRoundedPill(ctx, x, y, w, h, r) {
  if (w <= 1 || h <= 1) return;
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

// Smooth Metaball tangent liquid bridge between circular island end-cap and floating orb
function drawLiquidBridge(ctx, capX, capY, capR, orbX, orbY, orbR, strength, fillStyle, borderStyle) {
  if (strength <= 0.015) return;
  const dx = orbX - capX;
  const dy = orbY - capY;
  const dist = Math.hypot(dx, dy);
  if (dist <= 1) return;

  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  // Spread angles on island cap and orb widen smoothly with bridge strength
  const spreadCap = lerp(0.18, 0.56, strength);
  const spreadOrb = lerp(0.16, 0.52, strength);

  const c1x = capX + (ux * Math.cos(spreadCap) + px * Math.sin(spreadCap)) * (capR - 0.5);
  const c1y = capY + (uy * Math.cos(spreadCap) + py * Math.sin(spreadCap)) * (capR - 0.5);
  const c2x = capX + (ux * Math.cos(spreadCap) - px * Math.sin(spreadCap)) * (capR - 0.5);
  const c2y = capY + (uy * Math.cos(spreadCap) - py * Math.sin(spreadCap)) * (capR - 0.5);

  const o1x = orbX + (-ux * Math.cos(spreadOrb) + px * Math.sin(spreadOrb)) * (orbR - 1);
  const o1y = orbY + (-uy * Math.cos(spreadOrb) + py * Math.sin(spreadOrb)) * (orbR - 1);
  const o2x = orbX + (-ux * Math.cos(spreadOrb) - px * Math.sin(spreadOrb)) * (orbR - 1);
  const o2y = orbY + (-uy * Math.cos(spreadOrb) - py * Math.sin(spreadOrb)) * (orbR - 1);

  // Pinched waist midpoint pulled inward as liquid neck stretches
  const midX = lerp(capX + ux * capR, orbX - ux * orbR, 0.48);
  const midY = lerp(capY + uy * capR, orbY - uy * orbR, 0.48);
  const neckHalf = lerp(1.2, 8.8, strength * strength);

  const ctrl1x = midX + px * neckHalf;
  const ctrl1y = midY + py * neckHalf;
  const ctrl2x = midX - px * neckHalf;
  const ctrl2y = midY - py * neckHalf;

  ctx.save();
  ctx.globalAlpha = clamp(strength * 1.15, 0, 0.96);
  ctx.beginPath();
  ctx.moveTo(c1x, c1y);
  ctx.quadraticCurveTo(ctrl1x, ctrl1y, o1x, o1y);
  ctx.lineTo(o2x, o2y);
  ctx.quadraticCurveTo(ctrl2x, ctrl2y, c2x, c2y);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();

  // Subtle rim strokes only along the top & bottom meniscus curves
  ctx.beginPath();
  ctx.moveTo(c1x, c1y);
  ctx.quadraticCurveTo(ctrl1x, ctrl1y, o1x, o1y);
  ctx.moveTo(c2x, c2y);
  ctx.quadraticCurveTo(ctrl2x, ctrl2y, o2x, o2y);
  ctx.strokeStyle = borderStyle;
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();
}

function drawNavIcon(ctx, idx, cx, cy, size, color, strokeW, active = false) {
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
    if (active) {
      ctx.globalAlpha *= 0.16;
      ctx.beginPath();
      ctx.moveTo(4.5, 10.6);
      ctx.lineTo(12, 4.4);
      ctx.lineTo(19.5, 10.6);
      ctx.lineTo(19.5, 18.6);
      ctx.quadraticCurveTo(19.5, 20, 18.1, 20);
      ctx.lineTo(5.9, 20);
      ctx.quadraticCurveTo(4.5, 20, 4.5, 18.6);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha /= 0.16;
    }
    ctx.beginPath();
    ctx.moveTo(3.8, 10.6);
    ctx.lineTo(12, 4.1);
    ctx.lineTo(20.2, 10.6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5.6, 9.7);
    ctx.lineTo(5.6, 18.4);
    ctx.quadraticCurveTo(5.6, 19.8, 7, 19.8);
    ctx.lineTo(17, 19.8);
    ctx.quadraticCurveTo(18.4, 19.8, 18.4, 18.4);
    ctx.lineTo(18.4, 9.7);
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
    // Explore (Compass)
    if (active) {
      ctx.globalAlpha *= 0.16;
      ctx.beginPath();
      ctx.arc(12, 12, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= 0.16;
    }
    ctx.beginPath();
    ctx.arc(12, 12, 8.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(15.4, 8.6);
    ctx.lineTo(13.5, 13.5);
    ctx.lineTo(8.6, 15.4);
    ctx.lineTo(10.5, 10.5);
    ctx.closePath();
    ctx.stroke();
  } else if (idx === 2) {
    // Create (Minimalist rounded plus square)
    if (active) {
      ctx.globalAlpha *= 0.16;
      ctx.beginPath();
      ctx.roundRect(4.5, 4.5, 15, 15, 4.2);
      ctx.fill();
      ctx.globalAlpha /= 0.16;
    }
    ctx.beginPath();
    ctx.roundRect(4.5, 4.5, 15, 15, 4.2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, 8.4);
    ctx.lineTo(12, 15.6);
    ctx.moveTo(8.4, 12);
    ctx.lineTo(15.6, 12);
    ctx.stroke();
  } else if (idx === 3) {
    // Messages (Minimal speech bubble)
    const drawBubble = () => {
      ctx.beginPath();
      ctx.moveTo(7.4, 18.1);
      ctx.lineTo(4.5, 19.5);
      ctx.lineTo(5.5, 16.2);
      ctx.arcTo(4.3, 14.3, 4.3, 11.4, 6.4);
      ctx.quadraticCurveTo(4.3, 5.4, 12, 5.4);
      ctx.quadraticCurveTo(19.7, 5.4, 19.7, 11.7);
      ctx.quadraticCurveTo(19.7, 18.1, 12, 18.1);
      ctx.closePath();
    };
    if (active) {
      ctx.globalAlpha *= 0.16;
      drawBubble();
      ctx.fill();
      ctx.globalAlpha /= 0.16;
    }
    drawBubble();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(9.4, 11.8, 0.9, 0, Math.PI * 2);
    ctx.arc(12, 11.8, 0.9, 0, Math.PI * 2);
    ctx.arc(14.6, 11.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Profile
    if (active) {
      ctx.globalAlpha *= 0.16;
      ctx.beginPath();
      ctx.arc(12, 8.3, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= 0.16;
    }
    ctx.beginPath();
    ctx.arc(12, 8.3, 3.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5.4, 19.3);
    ctx.bezierCurveTo(6.1, 15.6, 8.7, 14.1, 12, 14.1);
    ctx.bezierCurveTo(15.3, 14.1, 17.9, 15.6, 18.6, 19.3);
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
      max-width: 324px;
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
      width: 100%;
      padding: 6px 0 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .nav-shell {
      position: relative;
      width: 324px;
      height: 104px;
      touch-action: none;
    }

    .nav-canvas {
      width: 324px;
      height: 104px;
      display: block;
      pointer-events: none;
    }

    .hit-layer {
      position: absolute;
      left: 12px;
      right: 12px;
      top: 18px;
      height: 68px;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: stretch;
    }

    .hit-btn {
      appearance: none;
      border: 0;
      margin: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      border-radius: 20px;
    }

    .hit-btn:focus-visible {
      outline: 1.5px solid var(--pg-dlb-focus, #2563EB);
      outline-offset: -3px;
    }

    .sound-btn {
      position: absolute;
      right: 14px;
      bottom: 0;
      width: 20px;
      height: 20px;
      padding: 0;
      border: 1px solid var(--pg-dlb-border, rgba(23, 23, 23, 0.08));
      border-radius: 999px;
      background: var(--pg-dlb-bar-top, #FFFFFF);
      color: var(--pg-dlb-icon-idle, #7B7A76);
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
      color: var(--pg-dlb-focus, #2563EB);
      border-color: var(--pg-dlb-focus, #2563EB);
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
    <div class='nav-shell'>
      <canvas class='nav-canvas' aria-hidden='true'></canvas>
      <nav class='hit-layer' role='tablist' aria-label='Dual-island liquid bridge navigation'>
        <button class='hit-btn' type='button' role='tab' data-index='0' aria-selected='false' aria-label='Home'></button>
        <button class='hit-btn' type='button' role='tab' data-index='1' aria-selected='false' aria-label='Explore'></button>
        <button class='hit-btn' type='button' role='tab' data-index='2' aria-selected='true' aria-current='page' aria-label='Create'></button>
        <button class='hit-btn' type='button' role='tab' data-index='3' aria-selected='false' aria-label='Messages'></button>
        <button class='hit-btn' type='button' role='tab' data-index='4' aria-selected='false' aria-label='Profile'></button>
      </nav>
      <button class='sound-btn' type='button' aria-pressed='false' aria-label='Toggle liquid audio' title='Toggle sound'>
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

class PgDualIslandLiquidBridgeNav extends HTMLElement {
  static observedAttributes = ['active', 'accent', 'gap', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.nav-shell');
    this._canvas = this.shadowRoot.querySelector('.nav-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._hitLayer = this.shadowRoot.querySelector('.hit-layer');
    this._hitBtns = Array.from(this.shadowRoot.querySelectorAll('.hit-btn'));
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._active = 2;
    this._accent = 'cobalt';
    this._gap = 'airy';
    this._sound = false;

    const initLayout = getSlotTargets(this._active, this._gap);
    this._orbX = initLayout.orbX;
    this._orbVx = 0;
    this._orbY = BAR_CY;
    this._orbVy = 0;
    this._orbScaleX = 1;
    this._orbScaleVx = 0;
    this._orbScaleY = 1;
    this._orbScaleVy = 0;

    // Island edge springs for organic yielding & closing
    this._leftEnd = initLayout.leftEnd;
    this._leftEndV = 0;
    this._rightStart = initLayout.rightStart;
    this._rightStartV = 0;
    this._leftAlpha = initLayout.hasLeft ? 1 : 0;
    this._rightAlpha = initLayout.hasRight ? 1 : 0;

    // Per-icon spring positions and micro-bounce scales
    this._iconX = [...initLayout.iconX];
    this._iconVx = ITEMS.map(() => 0);
    this._iconScale = ITEMS.map(() => 1);
    this._iconScaleV = ITEMS.map(() => 0);

    // Active icon cross-fade inside orb
    this._orbFromIdx = this._active;
    this._orbToIdx = this._active;
    this._orbBlend = 1;

    // Liquid bridge pulse memory (keeps smooth meniscus trails when departing/joining)
    this._leftBridge = 0;
    this._rightBridge = 0;

    // Drag tracking
    this._dragging = false;
    this._dragMoved = false;
    this._dragStartX = 0;
    this._dragPtrX = initLayout.orbX;
    this._dragHovered = this._active;
    this._activePointerId = null;
    this._lastDragX = initLayout.orbX;
    this._dragVelocity = 0;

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
      barTop: getVar('--pg-dlb-bar-top', isDark ? '#222226' : '#FFFFFF'),
      barBot: getVar('--pg-dlb-bar-bot', isDark ? '#1A1A1E' : '#F8F7F4'),
      barBorder: getVar('--pg-dlb-border', isDark ? 'rgba(255, 255, 255, 0.085)' : 'rgba(23, 23, 23, 0.075)'),
      barSpec: getVar('--pg-dlb-spec', isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 255, 255, 0.96)'),
      barShadow: getVar('--pg-dlb-shadow', isDark ? 'rgba(0, 0, 0, 0.48)' : 'rgba(23, 23, 23, 0.085)'),
      iconIdle: getVar('--pg-dlb-icon-idle', isDark ? '#8E8D94' : '#767570')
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

  _playLiquidTone(idx, mode = 'select') {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const base = (ITEMS[idx] || ITEMS[0]).freq;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      if (mode === 'tick') {
        osc.frequency.setValueAtTime(base * 0.96, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.028);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.011, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
      } else if (mode === 'repeat') {
        osc.frequency.setValueAtTime(base * 0.88, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.74, now + 0.045);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.014, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);
      } else {
        // Soft ceramic split + liquid join harmonic
        osc.frequency.setValueAtTime(base * 0.76, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.058);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.019, now + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.092);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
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

  _anchorCenters() {
    const pad = 27;
    const step = (BAR_W - pad * 2) / (ITEMS.length - 1);
    return ITEMS.map((_, i) => BAR_X + pad + step * i);
  }

  _nearestSlot(cx) {
    const anchors = this._anchorCenters();
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < anchors.length; i += 1) {
      const d = Math.abs(cx - anchors[i]);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  _clientXToCanvasX(clientX) {
    const rect = this._shell.getBoundingClientRect();
    if (!rect.width) return this._orbX;
    return ((clientX - rect.left) / rect.width) * CANVAS_W;
  }

  _applyRubberBand(cx) {
    const anchors = this._anchorCenters();
    const minX = anchors[0];
    const maxX = anchors[anchors.length - 1];
    if (cx < minX) {
      const over = minX - cx;
      return minX - (over * 22) / (over + 22);
    }
    if (cx > maxX) {
      const over = cx - maxX;
      return maxX + (over * 22) / (over + 22);
    }
    return cx;
  }

  _selectSlot(index, { withAudio = true, emit = true, fromDrag = false } = {}) {
    const next = clamp(Math.round(Number(index) || 0), 0, ITEMS.length - 1);
    const prev = this._active;

    if (next === prev && !fromDrag) {
      if (!this._isReducedMotion()) {
        this._orbScaleVx += 1.9;
        this._orbScaleVy -= 2.2;
        this._orbVy += 48;
      }
      if (withAudio) this._playLiquidTone(next, 'repeat');
      this.dispatchEvent(new CustomEvent('pg-dual-island-tap', {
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

    const layout = getSlotTargets(next, this._gap);
    if (this._isReducedMotion()) {
      this._orbX = layout.orbX;
      this._orbVx = 0;
      this._orbY = BAR_CY;
      this._orbVy = 0;
      this._orbScaleX = 1;
      this._orbScaleY = 1;
      this._leftEnd = layout.leftEnd;
      this._rightStart = layout.rightStart;
      this._leftAlpha = layout.hasLeft ? 1 : 0;
      this._rightAlpha = layout.hasRight ? 1 : 0;
      this._iconX = [...layout.iconX];
      this._iconVx = ITEMS.map(() => 0);
      this._iconScale = ITEMS.map(() => 1);
      this._leftBridge = 0;
      this._rightBridge = 0;
    } else {
      // Icon reacts first with micro-bounce before islands finish parting
      this._iconScaleV[next] += 3.6;
      if (prev !== next) this._iconScaleV[prev] -= 1.6;
      const dir = Math.sign(layout.orbX - this._orbX);
      if (!fromDrag && dir !== 0) {
        this._orbScaleVx += 1.65;
        this._orbScaleVy -= 1.25;
        this._orbVy -= 36;
      }
    }

    this._syncAria();
    if (withAudio) this._playLiquidTone(next, 'select');

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-dual-island-change', {
        bubbles: true,
        composed: true,
        detail: {
          index: next,
          id: ITEMS[next].id,
          label: ITEMS[next].label,
          accent: this._accent,
          gap: this._gap
        }
      }));
    }
  }

  _bindEvents() {
    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncAria();
      if (this._sound) this._playLiquidTone(this._active, 'tick');
      this.dispatchEvent(new CustomEvent('pg-dual-island-sound', {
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
      const cx = this._clientXToCanvasX(e.clientX);
      this._dragPtrX = this._applyRubberBand(cx);
      this._lastDragX = this._dragPtrX;
      this._dragVelocity = 0;
      this._dragHovered = this._nearestSlot(this._dragPtrX);
      try {
        this._hitLayer.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._hitLayer.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._activePointerId) return;
      if (Math.abs(e.clientX - this._dragStartX) > 5) {
        this._dragMoved = true;
      }
      if (!this._dragMoved) return;
      const cx = this._clientXToCanvasX(e.clientX);
      const bounded = this._applyRubberBand(cx);
      this._dragVelocity = (bounded - this._lastDragX) * 55;
      this._lastDragX = bounded;
      this._dragPtrX = bounded;

      const nearest = this._nearestSlot(bounded);
      if (nearest !== this._dragHovered) {
        this._dragHovered = nearest;
        this._orbFromIdx = this._orbToIdx;
        this._orbToIdx = nearest;
        this._orbBlend = 0.15;
        this._iconScaleV[nearest] += 2.4;
        if (this._sound) this._playLiquidTone(nearest, 'tick');
      }
    });

    const endDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._activePointerId) return;
      this._dragging = false;
      this._activePointerId = null;
      try {
        if (this._hitLayer.hasPointerCapture(e.pointerId)) {
          this._hitLayer.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      const cx = this._clientXToCanvasX(e.clientX);
      const predictedX = this._dragMoved ? cx + clamp(this._dragVelocity * 0.055, -28, 28) : cx;
      const target = this._nearestSlot(predictedX);
      this._selectSlot(target, {
        withAudio: !this._dragMoved || target !== this._active,
        emit: true,
        fromDrag: this._dragMoved
      });
      this._dragMoved = false;
    };

    this._hitLayer.addEventListener('pointerup', endDrag);
    this._hitLayer.addEventListener('pointercancel', endDrag);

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
    const activeIndex = this._dragging && this._dragMoved ? this._dragHovered : this._active;
    const layout = getSlotTargets(activeIndex, this._gap);
    const targetOrbX = this._dragging && this._dragMoved ? this._dragPtrX : layout.orbX;

    // 1. Orb horizontal & vertical springs
    const kx = this._dragging && this._dragMoved ? 460 : 280;
    const cx = this._dragging && this._dragMoved ? 34 : 23.5;
    this._orbVx += ((targetOrbX - this._orbX) * kx - this._orbVx * cx) * dt;
    this._orbX += this._orbVx * dt;

    this._orbVy += ((BAR_CY - this._orbY) * 320 - this._orbVy * 22) * dt;
    this._orbY += this._orbVy * dt;

    // Velocity-coupled slight squash & stretch while gliding
    const speedFactor = clamp(Math.abs(this._orbVx) / 480, 0, 0.14);
    const targetSX = 1 + speedFactor;
    const targetSY = 1 - speedFactor * 0.65;
    this._orbScaleVx += ((targetSX - this._orbScaleX) * 340 - this._orbScaleVx * 21) * dt;
    this._orbScaleX += this._orbScaleVx * dt;
    this._orbScaleVy += ((targetSY - this._orbScaleY) * 340 - this._orbScaleVy * 21) * dt;
    this._orbScaleY += this._orbScaleVy * dt;

    // 2. Dual islands dynamically yield ahead of live orbX and smoothly close behind
    const gapHalf = ORB_R + (this._gap === 'tight' ? 6.5 : 10.5);
    const barLeft = BAR_X;
    const barRight = BAR_X + BAR_W;

    const liveLeftSpan = this._orbX - gapHalf - barLeft;
    const liveRightSpan = barRight - (this._orbX + gapHalf);
    const showLeft = liveLeftSpan > 32;
    const showRight = liveRightSpan > 32;

    const targetLeftEnd = showLeft ? clamp(this._orbX - gapHalf, barLeft + BAR_H, barRight - BAR_H) : barLeft + 18;
    const targetRightStart = showRight ? clamp(this._orbX + gapHalf, barLeft + BAR_H, barRight - BAR_H) : barRight - 18;

    // Slightly softer spring on island edges creates the "yield after orb responds" physical rhythm
    this._leftEndV += ((targetLeftEnd - this._leftEnd) * 230 - this._leftEndV * 22) * dt;
    this._leftEnd += this._leftEndV * dt;

    this._rightStartV += ((targetRightStart - this._rightStart) * 230 - this._rightStartV * 22) * dt;
    this._rightStart += this._rightStartV * dt;

    this._leftAlpha = lerp(this._leftAlpha, showLeft ? 1 : 0, clamp(dt * 15, 0, 1));
    this._rightAlpha = lerp(this._rightAlpha, showRight ? 1 : 0, clamp(dt * 15, 0, 1));

    // 3. Real-time liquid bridge intensity based on edge proximity + motion
    const leftEdgeDist = (this._orbX - ORB_R) - this._leftEnd;
    const rightEdgeDist = this._rightStart - (this._orbX + ORB_R);
    const motionBoost = clamp(Math.abs(this._orbVx) / 140, 0, 1);
    const bridgeWindow = this._gap === 'tight' ? 14 : 18;

    const rawLeftBridge = this._leftAlpha > 0.35
      ? clamp(1 - leftEdgeDist / bridgeWindow, 0, 1) * (0.28 + 0.72 * motionBoost)
      : 0;
    const rawRightBridge = this._rightAlpha > 0.35
      ? clamp(1 - rightEdgeDist / bridgeWindow, 0, 1) * (0.28 + 0.72 * motionBoost)
      : 0;

    this._leftBridge = lerp(this._leftBridge, rawLeftBridge, clamp(dt * 20, 0, 1));
    this._rightBridge = lerp(this._rightBridge, rawRightBridge, clamp(dt * 20, 0, 1));

    // 4. Staggered neighbor icon regrouping springs
    for (let i = 0; i < ITEMS.length; i += 1) {
      const stiffness = 220 + (i === activeIndex ? 60 : 0);
      this._iconVx[i] += ((layout.iconX[i] - this._iconX[i]) * stiffness - this._iconVx[i] * 21) * dt;
      this._iconX[i] += this._iconVx[i] * dt;

      this._iconScaleV[i] += ((1 - this._iconScale[i]) * 310 - this._iconScaleV[i] * 19) * dt;
      this._iconScale[i] += this._iconScaleV[i] * dt;
    }

    if (this._orbBlend < 1) {
      this._orbBlend = Math.min(1, this._orbBlend + dt * 7.2);
    }
  }

  _drawIsland(ctx, x, w, alpha) {
    if (alpha <= 0.02 || w < 26) return;
    const theme = this._theme;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // Natural grounded contact shadow
    ctx.save();
    ctx.shadowColor = theme.barShadow;
    ctx.shadowBlur = theme.isDark ? 18 : 14;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = theme.isDark ? 7 : 6;
    drawRoundedPill(ctx, x, BAR_Y, w, BAR_H, BAR_R);
    const bodyGrad = ctx.createLinearGradient(0, BAR_Y, 0, BAR_Y + BAR_H);
    bodyGrad.addColorStop(0, theme.barTop);
    bodyGrad.addColorStop(1, theme.barBot);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.restore();

    // Subtle top ceramic specular inner highlight
    ctx.save();
    drawRoundedPill(ctx, x + 0.5, BAR_Y + 0.5, w - 1, BAR_H - 1, BAR_R - 0.5);
    ctx.clip();
    ctx.strokeStyle = theme.barSpec;
    ctx.lineWidth = 1.4;
    drawRoundedPill(ctx, x + 1, BAR_Y + 1.2, w - 2, BAR_H - 1, BAR_R - 1);
    ctx.stroke();
    ctx.restore();

    // Crisp hairline border
    drawRoundedPill(ctx, x + 0.5, BAR_Y + 0.5, w - 1, BAR_H - 1, BAR_R - 0.5);
    ctx.strokeStyle = theme.barBorder;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  _render() {
    this._resizeCanvas();
    const ctx = this._ctx;
    const theme = this._theme;
    const acc = ACCENTS[this._accent] || ACCENTS.cobalt;
    const isInkDark = this._accent === 'ink' && theme.isDark;

    const orbTop = isInkDark ? acc.darkTop : acc.top;
    const orbBase = isInkDark ? acc.darkBase : acc.base;
    const orbDeep = isInkDark ? acc.darkDeep : acc.deep;
    const orbShadow = isInkDark ? acc.darkShadow : acc.shadow;
    const orbIconColor = theme.isDark ? acc.iconDark : acc.iconLight;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const leftW = Math.max(0, this._leftEnd - BAR_X);
    const rightW = Math.max(0, BAR_X + BAR_W - this._rightStart);

    // 1. Draw real-time Metaball liquid bridges behind the orb & islands seam
    if (this._leftBridge > 0.02 && leftW >= 32) {
      const capX = this._leftEnd - BAR_R;
      const bridgeGrad = ctx.createLinearGradient(this._leftEnd - 8, BAR_CY, this._orbX, this._orbY);
      bridgeGrad.addColorStop(0, theme.barTop);
      bridgeGrad.addColorStop(0.65, theme.barBot);
      bridgeGrad.addColorStop(1, orbBase);
      drawLiquidBridge(
        ctx,
        capX,
        BAR_CY,
        BAR_R,
        this._orbX,
        this._orbY,
        ORB_R * this._orbScaleX,
        this._leftBridge,
        bridgeGrad,
        theme.barBorder
      );
    }

    if (this._rightBridge > 0.02 && rightW >= 32) {
      const capX = this._rightStart + BAR_R;
      const bridgeGrad = ctx.createLinearGradient(this._rightStart + 8, BAR_CY, this._orbX, this._orbY);
      bridgeGrad.addColorStop(0, theme.barTop);
      bridgeGrad.addColorStop(0.65, theme.barBot);
      bridgeGrad.addColorStop(1, orbBase);
      drawLiquidBridge(
        ctx,
        capX,
        BAR_CY,
        BAR_R,
        this._orbX,
        this._orbY,
        ORB_R * this._orbScaleX,
        this._rightBridge,
        bridgeGrad,
        theme.barBorder
      );
    }

    // 2. Draw Left & Right Ceramic/Charcoal Islands
    this._drawIsland(ctx, BAR_X, leftW, this._leftAlpha);
    this._drawIsland(ctx, this._rightStart, rightW, this._rightAlpha);

    // 3. Draw unselected icons clipped softly inside their islands
    const activeIdx = this._dragging && this._dragMoved ? this._dragHovered : this._active;
    for (let i = 0; i < ITEMS.length; i += 1) {
      if (i === activeIdx) continue;
      const x = this._iconX[i];
      const distFromOrb = Math.abs(x - this._orbX);
      const visibility = clamp((distFromOrb - (ORB_R + 4)) / 14, 0, 1);
      if (visibility <= 0.02) continue;

      const scale = clamp(this._iconScale[i], 0.84, 1.16);
      ctx.save();
      ctx.globalAlpha = visibility * 0.92;
      ctx.translate(x, BAR_CY);
      ctx.scale(scale, scale);
      drawNavIcon(ctx, i, 0, 0, 19.5, theme.iconIdle, 1.72, false);
      ctx.restore();
    }

    // 4. Draw Floating Sculptural Active Orb (44px Klein Cobalt / Accent)
    ctx.save();
    ctx.translate(this._orbX, this._orbY);
    ctx.scale(this._orbScaleX, this._orbScaleY);

    // Soft color-tinted contact shadow
    ctx.save();
    ctx.shadowColor = orbShadow;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 7;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R, 0, Math.PI * 2);
    const orbGrad = ctx.createLinearGradient(0, -ORB_R, 0, ORB_R);
    orbGrad.addColorStop(0, orbTop);
    orbGrad.addColorStop(0.55, orbBase);
    orbGrad.addColorStop(1, orbDeep);
    ctx.fillStyle = orbGrad;
    ctx.fill();
    ctx.restore();

    // Subtle upper ceramic specular crescent
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R - 0.8, 0, Math.PI * 2);
    ctx.clip();
    const specGrad = ctx.createRadialGradient(-5, -13, 2, -2, -10, 22);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    specGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.fillRect(-ORB_R, -ORB_R, ORB_R * 2, ORB_R * 2);
    ctx.restore();

    // Fine rim stroke
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R - 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = isInkDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Cross-fading crisp white active icon inside orb
    if (this._orbBlend < 0.99 && this._orbFromIdx !== this._orbToIdx) {
      const outAlpha = 1 - this._orbBlend;
      const outScale = lerp(1, 0.78, this._orbBlend);
      ctx.save();
      ctx.globalAlpha = outAlpha;
      ctx.scale(outScale, outScale);
      drawNavIcon(ctx, this._orbFromIdx, 0, 0, 20.5, orbIconColor, 1.9, true);
      ctx.restore();
    }

    const inScale = lerp(0.8, 1, this._orbBlend);
    ctx.save();
    ctx.globalAlpha = this._orbBlend;
    ctx.scale(inScale, inScale);
    drawNavIcon(ctx, this._orbToIdx, 0, 0, 20.5, orbIconColor, 1.9, true);
    ctx.restore();

    ctx.restore();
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
      const parsed = clamp(Math.round(Number(newVal ?? 2)), 0, ITEMS.length - 1);
      if (parsed !== this._active) {
        this._selectSlot(parsed, { withAudio: false, emit: false });
      }
    } else if (name === 'accent') {
      const key = String(newVal || 'cobalt').trim().toLowerCase();
      this._accent = ACCENTS[key] ? key : 'cobalt';
    } else if (name === 'gap') {
      this._gap = newVal === 'tight' ? 'tight' : 'airy';
    } else if (name === 'sound') {
      this._sound = newVal !== null && newVal !== 'false';
      this._syncAria();
    }
  }

  reset() {
    this._accent = 'cobalt';
    this._gap = 'airy';
    this._sound = false;
    this._dragging = false;
    this._dragMoved = false;
    this._selectSlot(2, { withAudio: false, emit: false });
    this._syncAria();
  }
}

if (!customElements.get('pg-dual-island-liquid-bridge-nav')) {
  customElements.define('pg-dual-island-liquid-bridge-nav', PgDualIslandLiquidBridgeNav);
}
