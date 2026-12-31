const STAGE_W = 304;
const STAGE_H = 168;
const PILL_W = 280;
const PILL_H = 64;
const PILL_X = (STAGE_W - PILL_W) / 2;
const PILL_Y = Math.round((STAGE_H - PILL_H) / 2) + 4;
const PILL_PAD_X = 8;
const SLOT_W = (PILL_W - PILL_PAD_X * 2) / 4; // 66px
const SLOT_CENTERS = [0, 1, 2, 3].map((i) => PILL_X + PILL_PAD_X + SLOT_W * (i + 0.5));
const LENS_W = 72;
const LENS_H = 50;
const APERTURE_R = 38;

const HUES = {
  cyan: { rgb: [56, 189, 248], sec: [125, 211, 252], hex: '#38BDF8' },
  amber: { rgb: [251, 146, 60], sec: [253, 186, 116], hex: '#FB923C' },
  rose: { rgb: [244, 63, 142], sec: [251, 113, 175], hex: '#F43F8E' },
  violet: { rgb: [168, 85, 247], sec: [196, 140, 255], hex: '#A855F7' }
};

const ITEMS = [
  {
    id: 'home',
    label: 'Home',
    svg: `<path d='M3.5 9.8 10 4.2l6.5 5.6'/><path d='M5.4 8.6V16a1 1 0 0 0 1 1h2.4v-4.2h2.4V17h2.4a1 1 0 0 0 1-1V8.6'/>`
  },
  {
    id: 'discover',
    label: 'Discover',
    svg: `<circle cx='10' cy='10' r='6.8'/><polygon points='12.8 7.2 11.2 11.2 7.2 12.8 8.8 8.8 12.8 7.2'/>`
  },
  {
    id: 'saved',
    label: 'Saved',
    svg: `<path d='M5.5 4.2a1.2 1.2 0 0 1 1.2-1.2h6.6a1.2 1.2 0 0 1 1.2 1.2v12.6L10 13.7l-4.5 3.1V4.2Z'/>`
  },
  {
    id: 'profile',
    label: 'Profile',
    svg: `<circle cx='10' cy='7.2' r='3'/><path d='M4.6 16.4c.6-2.7 2.8-4.2 5.4-4.2s4.8 1.5 5.4 4.2'/>`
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
      width: 304px;
      height: 168px;
      border-radius: 24px;
      background: #06060A;
      border: 1px solid var(--pg-oln-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-oln-outer-shadow, 0 8px 22px rgba(6, 6, 12, 0.24), 0 24px 48px -14px rgba(6, 6, 12, 0.42));
      overflow: hidden;
      --hue-rgb: 56, 189, 248;
    }

    .stage-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 6;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -14px 24px -16px rgba(var(--hue-rgb), 0.34);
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

    .backdrop-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    .lens-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 4;
    }

    /* Subtle top status + explicit mute/unmute micro-button */
    .top-row {
      position: absolute;
      top: 10px;
      left: 14px;
      right: 12px;
      z-index: 5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }

    .active-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 560;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.56);
    }

    .active-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: rgb(var(--hue-rgb));
      box-shadow: 0 0 8px rgba(var(--hue-rgb), 0.9);
    }

    .sound-btn {
      appearance: none;
      pointer-events: auto;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(18, 19, 28, 0.56);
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
      color: rgba(255, 255, 255, 0.88);
      border-color: rgba(255, 255, 255, 0.24);
      background: rgba(28, 30, 42, 0.72);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-btn:focus-visible,
    .nav-pill:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .sound-btn[data-sound='true'] {
      color: rgba(255, 255, 255, 0.92);
      border-color: rgba(var(--hue-rgb), 0.45);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb), 0.45);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='true'] .icon-muted { display: none; }
    .sound-btn[data-sound='false'] .icon-on { display: none; }

    /* Center 64px Translucent Dark Glass Navigation Capsule */
    .nav-pill {
      position: absolute;
      left: 12px;
      top: 56px;
      width: 280px;
      height: 64px;
      padding: 0 8px;
      border-radius: 22px;
      z-index: 2;
      background: rgba(16, 17, 25, 0.58);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -1px 0 rgba(255, 255, 255, 0.04),
        0 12px 26px -10px rgba(0, 0, 0, 0.85);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
      cursor: grab;
      touch-action: none;
    }

    .nav-pill.is-dragging {
      cursor: grabbing;
    }

    .nav-pill::before {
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
        rgba(255, 255, 255, 0.2) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
      z-index: 5;
    }

    .nav-item {
      position: relative;
      z-index: 3;
      height: 52px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      color: rgba(255, 255, 255, 0.44);
      pointer-events: none;
      will-change: transform, color;
    }

    .nav-icon-wrap {
      position: relative;
      width: 20px;
      height: 20px;
      display: grid;
      place-items: center;
      will-change: transform, filter;
    }

    .nav-svg {
      width: 19px;
      height: 19px;
      display: block;
    }

    .nav-label {
      font-size: 0.59375rem;
      font-weight: 560;
      letter-spacing: 0.015em;
      line-height: 1;
      transition: opacity 180ms ease;
    }

    .obsidian[data-show-labels='false'] .nav-label {
      display: none;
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
      color: rgba(255, 255, 255, 0.34);
      pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .sound-btn,
      .nav-label {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian' data-show-labels='true'>
      <canvas class='backdrop-canvas' aria-hidden='true'></canvas>

      <div class='top-row'>
        <span class='active-pill'>
          <span class='active-dot' aria-hidden='true'></span>
          <span class='active-name'>HOME</span>
        </span>
        <button
          class='sound-btn'
          type='button'
          data-sound='false'
          aria-label='Toggle tactile sound'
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
        class='nav-pill slider-track'
        role='tablist'
        tabindex='0'
        aria-label='Optical lens navigation'
      ></div>

      <canvas class='lens-canvas' aria-hidden='true'></canvas>
      <div class='hint-caption' aria-hidden='true'>Drag lens or tap icon</div>
      <div class='stage-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgOpticalLensBottomNav extends HTMLElement {
  static observedAttributes = ['active', 'hue', 'show-labels', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._bgCanvas = this.shadowRoot.querySelector('.backdrop-canvas');
    this._bgCtx = this._bgCanvas.getContext('2d');
    this._lensCanvas = this.shadowRoot.querySelector('.lens-canvas');
    this._lensCtx = this._lensCanvas.getContext('2d');
    this._navPill = this.shadowRoot.querySelector('.nav-pill');
    this._activeName = this.shadowRoot.querySelector('.active-name');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._active = 0;
    this._hue = 'cyan';
    this._showLabels = true;
    this._sound = false;

    this._hueRgb = [...HUES.cyan.rgb];
    this._hueSec = [...HUES.cyan.sec];

    // Lens physics state (in stage X coordinates)
    this._lensX = SLOT_CENTERS[0];
    this._lensVx = 0;
    this._targetX = SLOT_CENTERS[0];
    this._press = 0;
    this._targetPress = 0;

    // Drag tracking
    this._dragging = false;
    this._pointerId = null;
    this._downStageX = 0;
    this._dragStartLensX = 0;
    this._grabOffset = 0;
    this._moved = false;
    this._lastSampleX = 0;
    this._lastSampleT = 0;
    this._dragVel = 0;
    this._lastCrossedIdx = 0;

    this._raf = null;
    this._phase = 0;
    this._audioCtx = null;

    this._itemEls = [];
    this._buildItems();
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

  _playGlassTick(index, isLock = false) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = (isLock ? 960 : 1280) + index * 115;
      osc.type = isLock ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.64, now + (isLock ? 0.032 : 0.018));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isLock ? 0.024 : 0.018, now + 0.0025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (isLock ? 0.038 : 0.022));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (isLock ? 0.044 : 0.026));
    } catch (_) {}
  }

  _buildItems() {
    this._navPill.innerHTML = '';
    this._itemEls = ITEMS.map((item, idx) => {
      const el = document.createElement('div');
      el.className = 'nav-item';
      el.setAttribute('role', 'tab');
      el.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      el.dataset.index = String(idx);
      el.innerHTML = `
        <span class='nav-icon-wrap'>
          <svg class='nav-svg' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            ${item.svg}
          </svg>
        </span>
        <span class='nav-label'>${item.label}</span>
      `;
      this._navPill.appendChild(el);
      return {
        root: el,
        iconWrap: el.querySelector('.nav-icon-wrap'),
        label: el.querySelector('.nav-label')
      };
    });
  }

  _stageXFromClientX(clientX) {
    const rect = this._navPill.getBoundingClientRect();
    if (!rect.width) return this._lensX;
    const norm = (clientX - rect.left) / rect.width;
    return PILL_X + norm * PILL_W;
  }

  _slotIndexFromStageX(stageX) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < SLOT_CENTERS.length; i++) {
      const d = Math.abs(stageX - SLOT_CENTERS[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  _applyRubberBounds(rawX) {
    const minX = SLOT_CENTERS[0];
    const maxX = SLOT_CENTERS[SLOT_CENTERS.length - 1];
    if (rawX < minX) {
      const over = minX - rawX;
      return minX - Math.min(18, over * 0.25);
    }
    if (rawX > maxX) {
      const over = rawX - maxX;
      return maxX + Math.min(18, over * 0.25);
    }
    return rawX;
  }

  _setActive(idx, emit = false, withSound = false) {
    const clamped = Math.max(0, Math.min(ITEMS.length - 1, Math.round(idx)));
    const changed = clamped !== this._active;
    this._active = clamped;
    this._targetX = SLOT_CENTERS[clamped];
    this._lastCrossedIdx = clamped;

    this._itemEls.forEach((entry, i) => {
      entry.root.setAttribute('aria-selected', i === clamped ? 'true' : 'false');
    });
    this._activeName.textContent = ITEMS[clamped].label.toUpperCase();

    if (this._isReducedMotion()) {
      this._lensX = this._targetX;
      this._lensVx = 0;
      this._updateIconOptics();
      this._drawFrames();
    }

    if (withSound && changed) {
      this._playGlassTick(clamped, true);
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-optical-nav-change', {
        bubbles: true,
        composed: true,
        detail: { active: clamped, id: ITEMS[clamped].id, label: ITEMS[clamped].label }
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
      if (this._sound) this._playGlassTick(this._active, true);
      this.dispatchEvent(new CustomEvent('pg-optical-nav-sound', {
        bubbles: true,
        composed: true,
        detail: { sound: this._sound }
      }));
    });

    this._navPill.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      this._dragging = true;
      this._pointerId = e.pointerId;
      this._moved = false;
      this._dragVel = 0;
      this._targetPress = 1;

      const stageX = this._stageXFromClientX(e.clientX);
      this._downStageX = stageX;
      this._dragStartLensX = this._lensX;
      // If grabbing near the lens, preserve gentle grab offset; otherwise center on pointer once dragged
      const distToLens = Math.abs(stageX - this._lensX);
      this._grabOffset = distToLens <= LENS_W * 0.6 ? (this._lensX - stageX) : 0;
      this._lastSampleX = stageX;
      this._lastSampleT = performance.now();
      this._lastCrossedIdx = this._slotIndexFromStageX(this._lensX);

      this._navPill.classList.add('is-dragging');
      try {
        this._navPill.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    this._navPill.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      const stageX = this._stageXFromClientX(e.clientX);
      const now = performance.now();
      const dt = Math.max(4, now - this._lastSampleT) / 1000;

      if (!this._moved && Math.abs(stageX - this._downStageX) > 4) {
        this._moved = true;
      }

      if (this._moved) {
        const rawTarget = stageX + this._grabOffset;
        const boundedX = this._applyRubberBounds(rawTarget);
        const instVel = (boundedX - this._lensX) / dt;
        this._dragVel = this._dragVel * 0.55 + instVel * 0.45;
        this._lensX = boundedX;
        this._lensVx = 0;

        // Check crossing an icon center point for crisp glass tick
        const nearestIdx = this._slotIndexFromStageX(this._lensX);
        if (nearestIdx !== this._lastCrossedIdx && Math.abs(this._lensX - SLOT_CENTERS[nearestIdx]) < 16) {
          this._lastCrossedIdx = nearestIdx;
          this._playGlassTick(nearestIdx, false);
        }
      }

      this._lastSampleX = stageX;
      this._lastSampleT = now;
    });

    const endDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._targetPress = 0;
      this._navPill.classList.remove('is-dragging');
      try {
        this._navPill.releasePointerCapture(e.pointerId);
      } catch (_) {}
      this._pointerId = null;

      if (!this._moved) {
        const tappedIdx = this._slotIndexFromStageX(this._downStageX);
        this._setActive(tappedIdx, true, true);
      } else {
        // Inertia-projected magnetic snap
        const projectedX = this._lensX + Math.max(-72, Math.min(72, this._dragVel * 0.085));
        const targetIdx = this._slotIndexFromStageX(projectedX);
        this._lensVx = Math.max(-680, Math.min(680, this._dragVel * 0.42));
        const prev = this._active;
        this._setActive(targetIdx, true, false);
        if (targetIdx !== prev || Math.abs(this._lensX - SLOT_CENTERS[targetIdx]) > 8) {
          this._playGlassTick(targetIdx, true);
        }
      }
    };

    this._navPill.addEventListener('pointerup', endDrag);
    this._navPill.addEventListener('pointercancel', endDrag);

    this._navPill.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this._setActive((this._active + 1) % ITEMS.length, true, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._setActive((this._active + ITEMS.length - 1) % ITEMS.length, true, true);
      }
    });
  }

  _updateIconOptics() {
    const rgb = this._hueRgb;
    const hueCss = `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`;
    this._obsidian.style.setProperty('--hue-rgb', hueCss);

    for (let i = 0; i < this._itemEls.length; i++) {
      const dist = Math.abs(this._lensX - SLOT_CENTERS[i]);
      const norm = Math.min(1, dist / APERTURE_R);
      // Aperture optical magnification curve (strictly 0 outside lens aperture)
      const k = norm < 1 ? Math.pow(0.5 * (1 + Math.cos(Math.PI * norm)), 1.35) : 0;

      const scale = 1 + 0.24 * k;
      const liftY = -1.4 * k;
      const alpha = 0.42 + 0.58 * k;
      const labelAlpha = 0.42 + 0.56 * k;

      const entry = this._itemEls[i];
      entry.iconWrap.style.transform = `translateY(${liftY.toFixed(2)}px) scale(${scale.toFixed(3)})`;
      entry.iconWrap.style.color = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      entry.iconWrap.style.filter = k > 0.04
        ? `drop-shadow(0 0 ${(7 * k).toFixed(1)}px rgba(${hueCss}, ${(0.78 * k).toFixed(2)})) drop-shadow(0 0 ${(2.5 * k).toFixed(1)}px rgba(255,255,255,${(0.65 * k).toFixed(2)}))`
        : 'none';
      entry.label.style.color = `rgba(255, 255, 255, ${labelAlpha.toFixed(3)})`;
      entry.label.style.transform = `scale(${(1 + 0.05 * k).toFixed(3)})`;
    }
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

  _drawFrames() {
    const rgb = this._hueRgb;
    const sec = this._hueSec;
    const lx = this._lensX;
    const ly = PILL_Y + PILL_H / 2;

    // 1. Backdrop Canvas: obsidian atmosphere, nav contact shadow & lens-following bottom edge reflection
    {
      const ctx = this._bgCtx;
      const dpr = this._syncCanvasSize(this._bgCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      // Subtle deep obsidian radial gradient
      const bgGrad = ctx.createRadialGradient(lx, ly - 10, 12, STAGE_W / 2, STAGE_H / 2, 190);
      bgGrad.addColorStop(0, rgba(rgb, 0.14));
      bgGrad.addColorStop(0.55, 'rgba(11, 12, 20, 0.5)');
      bgGrad.addColorStop(1, 'rgba(6, 6, 10, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      // Soft ambient floating aura behind the lens
      const breathe = 1 + 0.06 * Math.sin(this._phase * 1.9);
      ctx.globalCompositeOperation = 'lighter';

      const aura = ctx.createRadialGradient(lx, ly, 4, lx, ly, 76 * breathe);
      aura.addColorStop(0, rgba(rgb, 0.34 + this._press * 0.12));
      aura.addColorStop(0.45, rgba(rgb, 0.12));
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      // Nav capsule bottom edge ambient reflection cast onto obsidian floor
      const refY = PILL_Y + PILL_H + 10;
      const refGrad = ctx.createRadialGradient(lx, refY, 3, lx, refY, 64);
      refGrad.addColorStop(0, rgba(sec, 0.42 + this._press * 0.12));
      refGrad.addColorStop(0.38, rgba(rgb, 0.22));
      refGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(lx, refY);
      ctx.scale(1.45, 0.36);
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fillStyle = refGrad;
      ctx.fill();
      ctx.restore();

      // Fine reflected specular line directly underneath the pill bottom rim
      const lineGrad = ctx.createLinearGradient(lx - 48, 0, lx + 48, 0);
      lineGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lineGrad.addColorStop(0.35, rgba(rgb, 0.45));
      lineGrad.addColorStop(0.5, rgba(sec, 0.85));
      lineGrad.addColorStop(0.65, rgba(rgb, 0.45));
      lineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(lx - 48, PILL_Y + PILL_H + 1, 96, 1.5);

      ctx.globalCompositeOperation = 'source-over';
    }

    // 2. Foreground Lens Canvas: 3D convex optical frosted glass lens + specular refraction + pill edge bleed
    {
      const ctx = this._lensCtx;
      const dpr = this._syncCanvasSize(this._lensCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      const speedStretch = Math.min(0.08, Math.abs(this._lensVx) / 4200);
      const scaleX = 1 + this._press * 0.045 + speedStretch;
      const scaleY = 1 - this._press * 0.03 - speedStretch * 0.45;
      const w = LENS_W * scaleX;
      const h = LENS_H * scaleY;
      const x = lx - w / 2;
      const y = ly - h / 2;
      const r = 17;

      // Clip all lens optics cleanly inside the nav pill bounds
      ctx.save();
      drawRoundedRectPath(ctx, PILL_X + 1, PILL_Y + 1, PILL_W - 2, PILL_H - 2, 21);
      ctx.clip();

      // Nav pill inner bottom edge bleed aligned with lens
      ctx.globalCompositeOperation = 'lighter';
      const bleedGrad = ctx.createRadialGradient(lx, PILL_Y + PILL_H, 2, lx, PILL_Y + PILL_H, 54);
      bleedGrad.addColorStop(0, rgba(rgb, 0.46 + this._press * 0.14));
      bleedGrad.addColorStop(0.5, rgba(rgb, 0.14));
      bleedGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bleedGrad;
      ctx.fillRect(PILL_X, PILL_Y + PILL_H - 26, PILL_W, 28);
      ctx.globalCompositeOperation = 'source-over';

      // Grounded contact shadow beneath the floating convex lens
      ctx.save();
      drawRoundedRectPath(ctx, x, y + 3, w, h, r);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fill();
      ctx.restore();

      // Translucent optical glass body (clear center, luminous chromatic Fresnel rim)
      ctx.save();
      drawRoundedRectPath(ctx, x, y, w, h, r);
      const bodyGrad = ctx.createRadialGradient(lx - w * 0.14, ly - h * 0.18, 4, lx, ly, w * 0.62);
      bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      bodyGrad.addColorStop(0.58, rgba(rgb, 0.09 + this._press * 0.04));
      bodyGrad.addColorStop(1, rgba(sec, 0.22 + this._press * 0.06));
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Clip interior highlights to the convex lens capsule
      ctx.clip();

      // Top convex dome glass gloss reflection
      const glossGrad = ctx.createLinearGradient(x, y, x, y + h * 0.52);
      glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
      glossGrad.addColorStop(0.38, 'rgba(255, 255, 255, 0.06)');
      glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glossGrad;
      ctx.fillRect(x, y, w, h * 0.52);

      // Lower optical caustic bounce inside the lens
      ctx.globalCompositeOperation = 'lighter';
      const caustic = ctx.createRadialGradient(lx + 4, y + h + 2, 2, lx + 4, y + h, 38);
      caustic.addColorStop(0, rgba(sec, 0.42 + this._press * 0.15));
      caustic.addColorStop(0.5, rgba(rgb, 0.16));
      caustic.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = caustic;
      ctx.fillRect(x, y + h * 0.4, w, h * 0.65);

      // Upper-left crisp curved specular mirror highlight arc
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 17);
      ctx.quadraticCurveTo(x + 8, y + 4.5, x + 26, y + 4.5);
      ctx.lineTo(x + w * 0.52, y + 4.5);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
      ctx.lineWidth = 1.35;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      // 1px Directional Optical Specular Rim around the lens capsule
      drawRoundedRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r - 0.5);
      const rimGrad = ctx.createLinearGradient(x, y, x + w, y + h);
      rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      rimGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.18)');
      rimGrad.addColorStop(0.65, rgba(rgb, 0.24));
      rimGrad.addColorStop(1, rgba(sec, 0.64));
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.restore();
    }
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      this._lensX = this._targetX;
      this._lensVx = 0;
      const targetHue = HUES[this._hue] || HUES.cyan;
      this._hueRgb = [...targetHue.rgb];
      this._hueSec = [...targetHue.sec];
      this._updateIconOptics();
      this._drawFrames();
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

      // Smooth hue transition (~300ms)
      const targetHue = HUES[this._hue] || HUES.cyan;
      const hueFactor = Math.min(1, dt * 11);
      this._hueRgb = lerpRGB(this._hueRgb, targetHue.rgb, hueFactor);
      this._hueSec = lerpRGB(this._hueSec, targetHue.sec, hueFactor);

      // Smooth press deformation
      this._press += (this._targetPress - this._press) * Math.min(1, dt * 18);

      // ~280ms magnetic spring settle when not dragging
      if (!this._dragging) {
        const k = 430;
        const c = 31;
        const dx = this._targetX - this._lensX;
        const ax = k * dx - c * this._lensVx;
        this._lensVx += ax * dt;
        this._lensX += this._lensVx * dt;
        if (Math.abs(dx) < 0.06 && Math.abs(this._lensVx) < 0.4) {
          this._lensX = this._targetX;
          this._lensVx = 0;
        }
      }

      this._updateIconOptics();
      this._drawFrames();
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
      const idx = Math.max(0, Math.min(ITEMS.length - 1, Math.round(Number(rawActive) || 0)));
      this._setActive(idx, false, false);
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawLabels = this.getAttribute('show-labels');
    if (rawLabels !== null) {
      this._showLabels = rawLabels !== 'false';
      this._obsidian.dataset.showLabels = this._showLabels ? 'true' : 'false';
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    if (this._isReducedMotion()) {
      const targetHue = HUES[this._hue] || HUES.cyan;
      this._hueRgb = [...targetHue.rgb];
      this._hueSec = [...targetHue.sec];
      this._lensX = this._targetX;
      this._updateIconOptics();
      this._drawFrames();
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const targetHue = HUES[this._hue] || HUES.cyan;
    this._hueRgb = [...targetHue.rgb];
    this._hueSec = [...targetHue.sec];
    this._lensX = SLOT_CENTERS[this._active];
    this._targetX = this._lensX;
    this._syncSoundUI();
    this._updateIconOptics();
    this._drawFrames();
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
    const idx = rawActive !== null ? Math.max(0, Math.min(ITEMS.length - 1, Math.round(Number(rawActive) || 0))) : 0;
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'cyan';
    const rawLabels = this.getAttribute('show-labels');
    this._showLabels = rawLabels !== 'false';
    this._obsidian.dataset.showLabels = this._showLabels ? 'true' : 'false';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    this._syncSoundUI();

    const targetHue = HUES[this._hue];
    this._hueRgb = [...targetHue.rgb];
    this._hueSec = [...targetHue.sec];
    this._dragging = false;
    this._targetPress = 0;
    this._press = 0;
    this._lensVx = 0;
    this._setActive(idx, false, false);
    this._lensX = SLOT_CENTERS[this._active];
    this._updateIconOptics();
    this._drawFrames();
  }
}

if (!customElements.get('pg-optical-lens-bottom-nav')) {
  customElements.define('pg-optical-lens-bottom-nav', PgOpticalLensBottomNav);
}
