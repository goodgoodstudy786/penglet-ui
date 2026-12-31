const STAGE_W = 304;
const STAGE_H = 152;
const PILL_W = 280;
const PILL_H = 54;
const PILL_X = (STAGE_W - PILL_W) / 2;
const PILL_Y = Math.round((STAGE_H - PILL_H) / 2) + 4;
const PILL_PAD_X = 7;
const SLOT_W = (PILL_W - PILL_PAD_X * 2) / 4; // 66.5px
const SLOT_CENTERS = [0, 1, 2, 3].map((i) => PILL_X + PILL_PAD_X + SLOT_W * (i + 0.5));
const DROP_W = 64;
const DROP_H = 40;

const TABS = [
  { id: 'overview', label: 'Overview', code: '01 · OVERVIEW' },
  { id: 'analytics', label: 'Analytics', code: '02 · ANALYTICS' },
  { id: 'billing', label: 'Billing', code: '03 · BILLING' },
  { id: 'team', label: 'Team', code: '04 · TEAM' }
];

const HUES = {
  platinum: {
    pri: [226, 232, 240],
    hi: [248, 250, 252],
    deep: [100, 116, 139]
  },
  cyan: {
    pri: [56, 189, 248],
    hi: [186, 238, 255],
    deep: [14, 116, 196]
  },
  amber: {
    pri: [245, 158, 11],
    hi: [253, 230, 138],
    deep: [180, 83, 9]
  },
  emerald: {
    pri: [16, 185, 129],
    hi: [167, 243, 208],
    deep: [6, 118, 86]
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

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// Build a continuous Metaball mercury silhouette connecting two capsule centers
function traceMercuryPath(ctx, cx1, cx2, cy, hw, hh, pinchRatio) {
  const left = Math.min(cx1, cx2);
  const right = Math.max(cx1, cx2);
  const span = right - left;

  if (span < 3) {
    drawRoundedRectPath(ctx, left - hw, cy - hh, hw * 2, hh * 2, 14);
    return;
  }

  const r = Math.min(14, hh * 0.72);
  const xL = left - hw;
  const xR = right + hw;
  const midX = (left + right) / 2;
  const neckInset = Math.min(hh * 0.56, span * 0.24 * pinchRatio);
  const topY = cy - hh;
  const botY = cy + hh;
  const neckTopY = topY + neckInset;
  const neckBotY = botY - neckInset;

  // Inner edge points of each droplet where the concave liquid bridge attaches
  const leftInner = Math.min(midX - 2, left + hw * 0.42);
  const rightInner = Math.max(midX + 2, right - hw * 0.42);

  ctx.beginPath();
  // Start at top-left after corner radius
  ctx.moveTo(xL + r, topY);
  // Top edge of left droplet -> concave bridge -> top edge of right droplet
  ctx.lineTo(leftInner, topY);
  ctx.bezierCurveTo(
    lerp(leftInner, midX, 0.55), topY,
    lerp(leftInner, midX, 0.55), neckTopY,
    midX, neckTopY
  );
  ctx.bezierCurveTo(
    lerp(midX, rightInner, 0.45), neckTopY,
    lerp(midX, rightInner, 0.45), topY,
    rightInner, topY
  );
  ctx.lineTo(xR - r, topY);
  // Right rounded cap
  ctx.arcTo(xR, topY, xR, topY + r, r);
  ctx.lineTo(xR, botY - r);
  ctx.arcTo(xR, botY, xR - r, botY, r);
  // Bottom edge of right droplet -> concave bridge -> bottom edge of left droplet
  ctx.lineTo(rightInner, botY);
  ctx.bezierCurveTo(
    lerp(rightInner, midX, 0.55), botY,
    lerp(rightInner, midX, 0.55), neckBotY,
    midX, neckBotY
  );
  ctx.bezierCurveTo(
    lerp(midX, leftInner, 0.45), neckBotY,
    lerp(midX, leftInner, 0.45), botY,
    leftInner, botY
  );
  ctx.lineTo(xL + r, botY);
  // Left rounded cap
  ctx.arcTo(xL, botY, xL, botY - r, r);
  ctx.lineTo(xL, topY + r);
  ctx.arcTo(xL, topY, xL + r, topY, r);
  ctx.closePath();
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
      color: #F8FAFC;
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
      width: 304px;
      height: 152px;
      border-radius: 24px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lmt-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lmt-outer-shadow, 0 8px 22px rgba(6, 6, 12, 0.24), 0 24px 48px -14px rgba(6, 6, 12, 0.42));
      --hue-rgb: 226, 232, 240;
      --hi-rgb: 248, 250, 252;
    }

    .mercury-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 1;
    }

    .stage-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 5;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -14px 24px -18px rgba(var(--hue-rgb), 0.34);
    }

    .stage-rim::before {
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

    .top-bar {
      position: absolute;
      top: 11px;
      left: 14px;
      right: 12px;
      z-index: 4;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }

    .active-code {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.59375rem;
      font-weight: 560;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: rgba(248, 250, 252, 0.54);
    }

    .code-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: rgb(var(--hi-rgb));
      box-shadow: 0 0 8px rgba(var(--hue-rgb), 0.85);
    }

    .sound-btn {
      appearance: none;
      pointer-events: auto;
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
      color: rgba(255, 255, 255, 0.92);
      border-color: rgba(255, 255, 255, 0.26);
      background: rgba(28, 30, 42, 0.72);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn[data-sound='true'] {
      color: #FFFFFF;
      border-color: rgba(var(--hue-rgb), 0.5);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.48);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='true'] .icon-muted { display: none; }
    .sound-btn[data-sound='false'] .icon-on { display: none; }

    /* Center 54px Translucent Frosted Dark Glass Capsule */
    .tab-pill {
      position: absolute;
      left: 12px;
      top: 53px;
      width: 280px;
      height: 54px;
      padding: 0 7px;
      border-radius: 19px;
      z-index: 3;
      background: rgba(16, 17, 24, 0.44);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.14),
        0 10px 24px -10px rgba(0, 0, 0, 0.85);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
      cursor: grab;
      touch-action: none;
    }

    .tab-pill.is-dragging {
      cursor: grabbing;
    }

    .tab-pill:focus-visible,
    .sound-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .tab-pill::before {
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
      pointer-events: none;
      z-index: 4;
    }

    .tab-item {
      position: relative;
      z-index: 2;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.71875rem;
      font-weight: 560;
      letter-spacing: -0.01em;
      color: rgba(248, 250, 252, 0.48);
      pointer-events: none;
      white-space: nowrap;
      will-change: color, transform;
    }

    .hint-caption {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 13px;
      z-index: 3;
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(248, 250, 252, 0.32);
      pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .sound-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian'>
      <canvas class='mercury-canvas' aria-hidden='true'></canvas>

      <div class='top-bar'>
        <span class='active-code'>
          <span class='code-dot' aria-hidden='true'></span>
          <span class='code-text'>01 · OVERVIEW</span>
        </span>
        <button
          class='sound-btn'
          type='button'
          data-sound='false'
          aria-label='Toggle mercury droplet sound'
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

      <div
        class='tab-pill slider-track'
        role='tablist'
        tabindex='0'
        aria-label='Liquid mercury segmented navigation'
      ></div>

      <div class='hint-caption' aria-hidden='true'>Click or drag mercury capsule</div>
      <div class='stage-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousLiquidMercuryTabs extends HTMLElement {
  static observedAttributes = ['active', 'hue', 'viscosity', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._canvas = this.shadowRoot.querySelector('.mercury-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._tabPill = this.shadowRoot.querySelector('.tab-pill');
    this._codeText = this.shadowRoot.querySelector('.code-text');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._active = 0;
    this._hue = 'platinum';
    this._viscosity = 'liquid';
    this._sound = false;

    this._curPri = [...HUES.platinum.pri];
    this._curHi = [...HUES.platinum.hi];
    this._curDeep = [...HUES.platinum.deep];

    // Dual-droplet coupled mercury physics (lead shoots ahead in 0-140ms, tail stretches & snaps in 140-320ms)
    this._leadX = SLOT_CENTERS[0];
    this._leadVx = 0;
    this._tailX = SLOT_CENTERS[0];
    this._tailVx = 0;
    this._targetX = SLOT_CENTERS[0];
    this._press = 0;
    this._targetPress = 0;

    // Drag tracking
    this._dragging = false;
    this._pointerId = null;
    this._downX = 0;
    this._moved = false;
    this._lastCrossedIdx = 0;

    this._tabEls = [];
    this._phase = 0;
    this._raf = null;
    this._audioCtx = null;

    this._buildTabs();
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

  // Gentle water-drop / mercury resonance chirp
  _playDropResonance(index) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const base = 520 + index * 85;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.026, now + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch (_) {}
  }

  _buildTabs() {
    this._tabPill.innerHTML = '';
    this._tabEls = TABS.map((tab, idx) => {
      const el = document.createElement('span');
      el.className = 'tab-item';
      el.setAttribute('role', 'tab');
      el.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      el.textContent = tab.label;
      this._tabPill.appendChild(el);
      return el;
    });
  }

  _stageXFromClientX(clientX) {
    const rect = this._tabPill.getBoundingClientRect();
    if (!rect.width) return this._leadX;
    const norm = (clientX - rect.left) / rect.width;
    return PILL_X + norm * PILL_W;
  }

  _slotIndexFromX(x) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < SLOT_CENTERS.length; i++) {
      const d = Math.abs(x - SLOT_CENTERS[i]);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  _applyRubberBounds(x) {
    const minX = SLOT_CENTERS[0];
    const maxX = SLOT_CENTERS[SLOT_CENTERS.length - 1];
    if (x < minX) return minX - Math.min(14, (minX - x) * 0.25);
    if (x > maxX) return maxX + Math.min(14, (x - maxX) * 0.25);
    return x;
  }

  _setActive(idx, emit = false, withSound = false) {
    const clamped = Math.max(0, Math.min(TABS.length - 1, Math.round(idx)));
    const changed = clamped !== this._active;
    this._active = clamped;
    this._targetX = SLOT_CENTERS[clamped];
    this._lastCrossedIdx = clamped;
    this._codeText.textContent = TABS[clamped].code;

    this._tabEls.forEach((el, i) => {
      el.setAttribute('aria-selected', i === clamped ? 'true' : 'false');
    });

    if (this._isReducedMotion()) {
      this._leadX = this._targetX;
      this._tailX = this._targetX;
      this._leadVx = 0;
      this._tailVx = 0;
      this._updateLabels();
      this._drawFrame();
    }

    if (withSound && changed) {
      this._playDropResonance(clamped);
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-mercury-tabs-change', {
        bubbles: true,
        composed: true,
        detail: { active: clamped, id: TABS[clamped].id, label: TABS[clamped].label }
      }));
    }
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
      if (this._sound) this._playDropResonance(this._active);
      this.dispatchEvent(new CustomEvent('pg-mercury-tabs-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._tabPill.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      this._dragging = true;
      this._pointerId = e.pointerId;
      this._moved = false;
      this._targetPress = 1;
      this._downX = this._stageXFromClientX(e.clientX);
      this._lastCrossedIdx = this._slotIndexFromX(this._leadX);
      this._tabPill.classList.add('is-dragging');
      try {
        this._tabPill.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._tabPill.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      const sx = this._stageXFromClientX(e.clientX);
      if (!this._moved && Math.abs(sx - this._downX) > 4) {
        this._moved = true;
      }
      if (this._moved) {
        this._leadX = this._applyRubberBounds(sx);
        this._leadVx = 0;
        const nearest = this._slotIndexFromX(this._leadX);
        if (nearest !== this._lastCrossedIdx && Math.abs(this._leadX - SLOT_CENTERS[nearest]) < 15) {
          this._lastCrossedIdx = nearest;
          this._playDropResonance(nearest);
        }
      }
    });

    const endDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._targetPress = 0;
      this._tabPill.classList.remove('is-dragging');
      try {
        this._tabPill.releasePointerCapture(e.pointerId);
      } catch (_) {}
      this._pointerId = null;

      if (!this._moved) {
        const tapped = this._slotIndexFromX(this._downX);
        this._setActive(tapped, true, true);
      } else {
        const landed = this._slotIndexFromX(this._leadX);
        this._setActive(landed, true, false);
      }
    };

    this._tabPill.addEventListener('pointerup', endDrag);
    this._tabPill.addEventListener('pointercancel', endDrag);

    this._tabPill.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this._setActive((this._active + 1) % TABS.length, true, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._setActive((this._active + TABS.length - 1) % TABS.length, true, true);
      }
    });
  }

  _updateLabels() {
    const hi = this._curHi;
    const pri = this._curPri;
    this._obsidian.style.setProperty('--hue-rgb', `${pri[0]}, ${pri[1]}, ${pri[2]}`);
    this._obsidian.style.setProperty('--hi-rgb', `${hi[0]}, ${hi[1]}, ${hi[2]}`);

    const leftEdge = Math.min(this._leadX, this._tailX) - DROP_W * 0.52;
    const rightEdge = Math.max(this._leadX, this._tailX) + DROP_W * 0.52;
    const centerMid = (this._leadX + this._tailX) / 2;

    for (let i = 0; i < this._tabEls.length; i++) {
      const cx = SLOT_CENTERS[i];
      // Smooth coverage ratio based on mercury capsule overlap
      const insideDist = Math.min(cx - leftEdge, rightEdge - cx);
      const cov = Math.max(0, Math.min(1, insideDist / 24));
      const prox = Math.exp(-Math.pow((cx - centerMid) / 34, 2));
      const lit = Math.max(cov, prox * 0.85);

      const alpha = 0.44 + 0.56 * lit;
      const scale = 1 + 0.035 * lit;
      const el = this._tabEls[i];
      el.style.color = `rgba(248, 250, 252, ${alpha.toFixed(3)})`;
      el.style.transform = `scale(${scale.toFixed(3)})`;
      el.style.textShadow = lit > 0.25
        ? `0 0 ${(10 * lit).toFixed(1)}px rgba(${pri[0]}, ${pri[1]}, ${pri[2]}, ${(0.55 * lit).toFixed(2)})`
        : 'none';
    }
  }

  _drawFrame() {
    const ctx = this._ctx;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const cw = Math.round(STAGE_W * dpr);
    const ch = Math.round(STAGE_H * dpr);
    if (this._canvas.width !== cw || this._canvas.height !== ch) {
      this._canvas.width = cw;
      this._canvas.height = ch;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    const pri = this._curPri;
    const hi = this._curHi;
    const deep = this._curDeep;
    const cy = PILL_Y + PILL_H / 2;
    const midX = (this._leadX + this._tailX) / 2;
    const span = Math.abs(this._leadX - this._tailX);
    const pinchRatio = this._viscosity === 'liquid' ? 1.0 : 0.42;

    // 1. Deep Obsidian Optical Backdrop
    const bg = ctx.createRadialGradient(midX, cy, 10, STAGE_W / 2, STAGE_H / 2, 180);
    bg.addColorStop(0, rgba(deep, 0.22));
    bg.addColorStop(0.6, '#08090F');
    bg.addColorStop(1, '#050509');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // 2. Subtle silver-white / hue bottom edge ambient bleed below the 54px pill
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const floorY = PILL_Y + PILL_H + 8;
    const floorGrad = ctx.createRadialGradient(midX, floorY, 2, midX, floorY, 62 + span * 0.35);
    floorGrad.addColorStop(0, rgba(hi, 0.36 + this._press * 0.1));
    floorGrad.addColorStop(0.45, rgba(pri, 0.16));
    floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.translate(midX, floorY);
    ctx.scale(1.5, 0.32);
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fillStyle = floorGrad;
    ctx.fill();
    ctx.restore();

    // Fine luminous hairline reflection right under pill bottom edge
    const lineW = 46 + span * 0.4;
    const lineGrad = ctx.createLinearGradient(midX - lineW, 0, midX + lineW, 0);
    lineGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    lineGrad.addColorStop(0.35, rgba(pri, 0.42));
    lineGrad.addColorStop(0.5, rgba(hi, 0.85));
    lineGrad.addColorStop(0.65, rgba(pri, 0.42));
    lineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(midX - lineW, PILL_Y + PILL_H + 0.5, lineW * 2, 1.4);
    ctx.restore();

    // 3. Liquid Mercury Metaball Capsule clipped cleanly inside the 54px glass pill
    ctx.save();
    drawRoundedRectPath(ctx, PILL_X + 1, PILL_Y + 1, PILL_W - 2, PILL_H - 2, 18);
    ctx.clip();

    const hw = (DROP_W / 2) * (1 + this._press * 0.03 - Math.min(0.08, span / 900));
    const hh = (DROP_H / 2) * (1 - this._press * 0.04 - Math.min(0.07, span / 800));

    // Soft ambient bloom behind the mercury body
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glowGrad = ctx.createRadialGradient(midX, cy, 4, midX, cy, 56 + span * 0.45);
    glowGrad.addColorStop(0, rgba(pri, 0.3));
    glowGrad.addColorStop(0.55, rgba(deep, 0.14));
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(PILL_X, PILL_Y, PILL_W, PILL_H);
    ctx.restore();

    // Contact shadow beneath mercury capsule
    ctx.save();
    traceMercuryPath(ctx, this._leadX, this._tailX, cy + 2, hw, hh, pinchRatio);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fill();
    ctx.restore();

    // Liquid metallic chrome-glass mercury fill
    ctx.save();
    traceMercuryPath(ctx, this._leadX, this._tailX, cy, hw, hh, pinchRatio);
    const bodyGrad = ctx.createLinearGradient(midX, cy - hh, midX, cy + hh);
    bodyGrad.addColorStop(0, rgba(hi, 0.34));
    bodyGrad.addColorStop(0.35, rgba(pri, 0.2));
    bodyGrad.addColorStop(0.75, rgba(deep, 0.26));
    bodyGrad.addColorStop(1, rgba(hi, 0.22));
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Clip interior chrome specular reflections to the metaball shape
    ctx.clip();

    // Curved top specular mercury sheen
    const topSheen = ctx.createLinearGradient(0, cy - hh, 0, cy);
    topSheen.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
    topSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
    topSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topSheen;
    ctx.fillRect(PILL_X, cy - hh, PILL_W, hh);

    // Lower internal caustic reflection
    ctx.globalCompositeOperation = 'lighter';
    const caustic = ctx.createRadialGradient(midX, cy + hh + 2, 2, midX, cy + hh, 34 + span * 0.3);
    caustic.addColorStop(0, rgba(hi, 0.45));
    caustic.addColorStop(0.55, rgba(pri, 0.16));
    caustic.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = caustic;
    ctx.fillRect(PILL_X, cy, PILL_W, hh + 2);
    ctx.restore();

    // Crisp 1px directional specular edge rim on the metaball outline
    traceMercuryPath(ctx, this._leadX, this._tailX, cy, hw - 0.5, hh - 0.5, pinchRatio);
    const rimGrad = ctx.createLinearGradient(midX - hw - span / 2, cy - hh, midX + hw + span / 2, cy + hh);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    rimGrad.addColorStop(0.32, rgba(hi, 0.36));
    rimGrad.addColorStop(0.68, rgba(pri, 0.24));
    rimGrad.addColorStop(1, rgba(hi, 0.62));
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      const pal = HUES[this._hue] || HUES.platinum;
      this._curPri = [...pal.pri];
      this._curHi = [...pal.hi];
      this._curDeep = [...pal.deep];
      this._leadX = this._targetX;
      this._tailX = this._targetX;
      this._updateLabels();
      this._drawFrame();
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

      // Smooth hue transition
      const pal = HUES[this._hue] || HUES.platinum;
      const hf = Math.min(1, dt * 11);
      this._curPri = lerpRGB(this._curPri, pal.pri, hf);
      this._curHi = lerpRGB(this._curHi, pal.hi, hf);
      this._curDeep = lerpRGB(this._curDeep, pal.deep, hf);

      this._press += (this._targetPress - this._press) * Math.min(1, dt * 18);

      // Lead droplet (snappy 0-140ms jump)
      if (!this._dragging) {
        const kLead = 540;
        const cLead = 32;
        const aLead = kLead * (this._targetX - this._leadX) - cLead * this._leadVx;
        this._leadVx += aLead * dt;
        this._leadX += this._leadVx * dt;
        if (Math.abs(this._targetX - this._leadX) < 0.05 && Math.abs(this._leadVx) < 0.3) {
          this._leadX = this._targetX;
          this._leadVx = 0;
        }
      }

      // Trailing droplet (viscous lag creating realistic 0-140ms stretch & 140-320ms elastic snap)
      const tailTarget = this._dragging ? this._leadX : this._targetX;
      const isLiquid = this._viscosity === 'liquid';
      const kTail = this._dragging ? (isLiquid ? 170 : 320) : (isLiquid ? 235 : 370);
      const cTail = this._dragging ? (isLiquid ? 21 : 28) : (isLiquid ? 22 : 28);
      const aTail = kTail * (tailTarget - this._tailX) - cTail * this._tailVx;
      this._tailVx += aTail * dt;
      this._tailX += this._tailVx * dt;
      if (!this._dragging && Math.abs(tailTarget - this._tailX) < 0.05 && Math.abs(this._tailVx) < 0.3) {
        this._tailX = tailTarget;
        this._tailVx = 0;
      }

      this._updateLabels();
      this._drawFrame();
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
    const rawActive = this.getAttribute('active');
    if (rawActive !== null) {
      const idx = Math.max(0, Math.min(TABS.length - 1, Math.round(Number(rawActive) || 0)));
      this._setActive(idx, false, false);
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawVisc = this.getAttribute('viscosity');
    if (rawVisc === 'subtle' || rawVisc === 'liquid') {
      this._viscosity = rawVisc;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    if (this._isReducedMotion()) {
      const pal = HUES[this._hue] || HUES.platinum;
      this._curPri = [...pal.pri];
      this._curHi = [...pal.hi];
      this._curDeep = [...pal.deep];
      this._leadX = this._targetX;
      this._tailX = this._targetX;
      this._updateLabels();
      this._drawFrame();
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = HUES[this._hue] || HUES.platinum;
    this._curPri = [...pal.pri];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._leadX = SLOT_CENTERS[this._active];
    this._tailX = this._leadX;
    this._targetX = this._leadX;
    this._syncSoundUI();
    this._updateLabels();
    this._drawFrame();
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
    const rawActive = this.getAttribute('active');
    const idx = rawActive !== null ? Math.max(0, Math.min(TABS.length - 1, Math.round(Number(rawActive) || 0))) : 0;
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'platinum';
    const rawVisc = this.getAttribute('viscosity');
    this._viscosity = rawVisc === 'subtle' ? 'subtle' : 'liquid';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    const pal = HUES[this._hue];
    this._curPri = [...pal.pri];
    this._curHi = [...pal.hi];
    this._curDeep = [...pal.deep];
    this._dragging = false;
    this._targetPress = 0;
    this._press = 0;
    this._leadVx = 0;
    this._tailVx = 0;
    this._setActive(idx, false, false);
    this._leadX = SLOT_CENTERS[this._active];
    this._tailX = this._leadX;
    this._updateLabels();
    this._drawFrame();
  }
}

if (!customElements.get('pg-luminous-liquid-mercury-tabs')) {
  customElements.define('pg-luminous-liquid-mercury-tabs', PgLuminousLiquidMercuryTabs);
}
