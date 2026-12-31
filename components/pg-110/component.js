const W = 320;
const H = 192;
const CARD_R = 22;

const SHAPES = ['droplet', 'pill', 'lens'];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Smooth signed distance functions in lens-local space (px)
// Negative inside, 0 on boundary, positive outside
function evalShapeSdf(x, y, shape) {
  if (shape === 'lens') {
    const r = 48;
    return Math.hypot(x, y) - r;
  }
  if (shape === 'pill') {
    // Sleek stadium capsule: width 124, height 68 -> halfW=62, halfH=34
    const r = 34;
    const bx = 28; // half straight segment
    const qx = Math.max(Math.abs(x) - bx, 0);
    return Math.hypot(qx, y) - r;
  }
  // 'droplet': sculptural liquid drop — gently tapered upper-left crown, fuller lower-right belly
  // Smooth C2 contour via subtle harmonic modulation on a rounded squircle-oval
  const rx = 50;
  const ry = 44;
  // Subtle organic taper: narrower toward top (y < 0), fuller toward bottom (y > 0)
  const yn = clamp(y / ry, -1.5, 1.5);
  const widthMod = 1 + 0.14 * Math.tanh(yn * 1.15);
  const nx = x / (rx * widthMod);
  const ny = (y - 2) / ry;
  const rad = Math.hypot(nx, ny);
  // Approximate Euclidean distance using average scale
  return (rad - 1) * 46;
}

// Analytical/central-difference gradient of SDF (unit outward normal)
function evalSdfAndNormal(x, y, shape) {
  const d = evalShapeSdf(x, y, shape);
  const eps = 0.75;
  const gx = evalShapeSdf(x + eps, y, shape) - evalShapeSdf(x - eps, y, shape);
  const gy = evalShapeSdf(x, y + eps, shape) - evalShapeSdf(x, y - eps, shape);
  const len = Math.hypot(gx, gy) || 1;
  return { d, nx: gx / len, ny: gy / len };
}

// Fast bilinear pixel sample from Uint8ClampedArray for a single channel (0=R, 1=G, 2=B)
function sampleBilinearChannel(data, width, height, fx, fy, ch) {
  const cx = fx < 0 ? 0 : fx > width - 1.001 ? width - 1.001 : fx;
  const cy = fy < 0 ? 0 : fy > height - 1.001 ? height - 1.001 : fy;
  const x0 = cx | 0;
  const y0 = cy | 0;
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const tx = cx - x0;
  const ty = cy - y0;

  const row0 = y0 * width;
  const row1 = y1 * width;
  const i00 = ((row0 + x0) << 2) + ch;
  const i10 = ((row0 + x1) << 2) + ch;
  const i01 = ((row1 + x0) << 2) + ch;
  const i11 = ((row1 + x1) << 2) + ch;

  const top = data[i00] + (data[i10] - data[i00]) * tx;
  const bot = data[i01] + (data[i11] - data[i01]) * tx;
  return top + (bot - top) * ty;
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
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      -webkit-font-smoothing: antialiased;
      user-select: none;
    }

    :host([hidden]),
    [hidden] {
      display: none !important;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      width: 100%;
    }

    .poster-frame {
      position: relative;
      width: 320px;
      height: 192px;
      max-width: 100%;
      border-radius: 22px;
      overflow: hidden;
      background: #FAF7F2;
      border: 1px solid var(--pg-rlg-frame-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        0 14px 32px var(--pg-rlg-frame-shadow, rgba(23, 23, 23, 0.09)),
        0 2px 6px var(--pg-rlg-frame-shadow-sm, rgba(23, 23, 23, 0.04));
      cursor: grab;
      touch-action: none;
    }

    .poster-frame.is-dragging {
      cursor: grabbing;
    }

    canvas {
      display: block;
      width: 320px;
      height: 192px;
    }

    .dock {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 6px;
      border-radius: 999px;
      background: var(--pg-rlg-dock-bg, rgba(255, 255, 255, 0.86));
      border: 1px solid var(--pg-rlg-dock-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        0 6px 18px var(--pg-rlg-dock-shadow, rgba(23, 23, 23, 0.06)),
        inset 0 1px 0 var(--pg-rlg-dock-spec, rgba(255, 255, 255, 0.94));
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }

    .group {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }

    .divider {
      width: 1px;
      height: 14px;
      background: var(--pg-rlg-divider, rgba(23, 23, 23, 0.10));
      flex-shrink: 0;
    }

    .pill-btn {
      appearance: none;
      border: 0;
      margin: 0;
      padding: 4px 9px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-rlg-muted, #6E6D68);
      font-family: inherit;
      font-size: 11px;
      font-weight: 560;
      line-height: 1.1;
      letter-spacing: -0.01em;
      cursor: pointer;
      white-space: nowrap;
      transition:
        background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .pill-btn:hover:not([aria-pressed="true"]) {
      color: var(--pg-rlg-ink, #171717);
    }

    .pill-btn:active {
      transform: scale(0.95);
    }

    .pill-btn[aria-pressed="true"] {
      background: var(--pg-rlg-active-bg, #171717);
      color: var(--pg-rlg-active-fg, #FFFFFF);
    }

    .strength-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--pg-rlg-ink, #171717);
    }

    .strength-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: #FF4F17;
      transition: opacity 180ms ease, transform 180ms ease;
    }

    .strength-btn[data-strength="soft"] .strength-dot {
      opacity: 0.38;
      transform: scale(0.78);
    }

    .pill-btn:focus-visible {
      outline: 2px solid var(--pg-rlg-focus, #FF4F17);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .pill-btn,
      .strength-dot {
        transition: none;
      }
    }
  </style>

  <div class="stage">
    <div
      class="poster-frame drag-handle"
      part="poster"
      role="application"
      aria-label="Draggable true refractive liquid glass lens over Swiss optical poster"
      tabindex="0"
    >
      <canvas width="320" height="192"></canvas>
    </div>

    <div class="dock" role="toolbar" aria-label="Liquid glass lens controls">
      <div class="group" role="group" aria-label="Glass silhouette">
        <button type="button" class="pill-btn shape-btn" data-shape="droplet" aria-pressed="true">Droplet</button>
        <button type="button" class="pill-btn shape-btn" data-shape="pill" aria-pressed="false">Pill</button>
        <button type="button" class="pill-btn shape-btn" data-shape="lens" aria-pressed="false">Lens</button>
      </div>
      <span class="divider" aria-hidden="true"></span>
      <button type="button" class="pill-btn strength-btn" data-strength="high" aria-pressed="true" aria-label="Toggle refraction strength">
        <span class="strength-dot" aria-hidden="true"></span>
        <span class="strength-label">High IOR</span>
      </button>
    </div>
  </div>
`;

export class PgTrueRefractiveLiquidGlass extends HTMLElement {
  static observedAttributes = ['shape', 'strength', 'dispersion', 'cruise'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._frame = this.shadowRoot.querySelector('.poster-frame');
    this._canvas = this.shadowRoot.querySelector('canvas');
    this._ctx = this._canvas.getContext('2d');
    this._shapeBtns = Array.from(this.shadowRoot.querySelectorAll('.shape-btn'));
    this._strengthBtn = this.shadowRoot.querySelector('.strength-btn');
    this._strengthLabel = this.shadowRoot.querySelector('.strength-label');

    this._shape = 'droplet';
    this._strength = 'high';
    this._dispersion = true;
    this._cruise = true;

    this._dpr = 1;
    this._optDpr = 1;

    // Offscreen poster + pixel cache
    this._bgCanvas = document.createElement('canvas');
    this._bgCtx = this._bgCanvas.getContext('2d', { willReadFrequently: true });
    this._bgPixels = null;
    this._bgW = 0;
    this._bgH = 0;

    // Reusable scratch canvas for refracted glass patch (zero per-frame allocations)
    this._patchCanvas = document.createElement('canvas');
    this._patchCtx = this._patchCanvas.getContext('2d');
    this._patchImg = null;
    this._patchW = 0;
    this._patchH = 0;

    // Lens physics state (logical px)
    this._x = 164;
    this._y = 96;
    this._vx = 0;
    this._vy = 0;
    this._targetX = 164;
    this._targetY = 96;

    // Jelly directional stretch spring
    this._stretch = 0;
    this._stretchV = 0;
    this._stretchAngle = 0;

    // Drag interaction
    this._dragging = false;
    this._pointerId = null;
    this._dragOffX = 0;
    this._dragOffY = 0;
    this._idleResumeDelay = 0;

    this._raf = 0;
    this._lastTs = 0;
    this._time = 0.65; // Start offset so first frame sits dramatically over type & orange disc
    this._reducedMotion = false;
    this._mq = null;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onDockClick = this._onDockClick.bind(this);
    this._onMqChange = this._onMqChange.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mq.matches;
    this._mq.addEventListener?.('change', this._onMqChange);

    this._syncFromAttributes();
    this._setupCanvases();

    this._frame.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this._frame.addEventListener('keydown', this._onKeyDown);
    this.shadowRoot.querySelector('.dock').addEventListener('click', this._onDockClick);

    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  disconnectedCallback() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    this._mq?.removeEventListener?.('change', this._onMqChange);
    this._frame.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._frame.removeEventListener('keydown', this._onKeyDown);
    this.shadowRoot.querySelector('.dock').removeEventListener('click', this._onDockClick);
  }

  attributeChangedCallback() {
    this._syncFromAttributes();
  }

  reset() {
    this._shape = 'droplet';
    this._strength = 'high';
    this._dispersion = true;
    this._cruise = true;
    this.setAttribute('shape', 'droplet');
    this.setAttribute('strength', 'high');
    this.setAttribute('dispersion', 'true');
    this.setAttribute('cruise', 'true');

    this._dragging = false;
    this._idleResumeDelay = 0;
    this._time = 0.65;
    this._x = 164;
    this._y = 96;
    this._vx = 0;
    this._vy = 0;
    this._stretch = 0;
    this._stretchV = 0;
    this._updateDock();
  }

  _onMqChange(e) {
    this._reducedMotion = e.matches;
  }

  _syncFromAttributes() {
    const rawShape = (this.getAttribute('shape') || 'droplet').trim().toLowerCase();
    this._shape = SHAPES.includes(rawShape) ? rawShape : 'droplet';

    const rawStrength = (this.getAttribute('strength') || 'high').trim().toLowerCase();
    this._strength = rawStrength === 'soft' ? 'soft' : 'high';

    const rawDisp = this.getAttribute('dispersion');
    this._dispersion = rawDisp === null ? true : rawDisp !== 'false';

    const rawCruise = this.getAttribute('cruise');
    this._cruise = rawCruise === null ? true : rawCruise !== 'false';

    this._updateDock();
  }

  _updateDock() {
    for (const btn of this._shapeBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.shape === this._shape));
    }
    const isHigh = this._strength === 'high';
    this._strengthBtn.dataset.strength = this._strength;
    this._strengthBtn.setAttribute('aria-pressed', String(isHigh));
    this._strengthLabel.textContent = isHigh ? 'High IOR' : 'Soft IOR';
  }

  _setupCanvases() {
    const dpr = Math.max(Math.min(window.devicePixelRatio || 1, 2), 2);
    this._dpr = dpr;
    this._optDpr = dpr;

    this._canvas.width = Math.round(W * dpr);
    this._canvas.height = Math.round(H * dpr);

    // Build crisp Swiss editorial poster offscreen at matching optical DPR
    this._bgW = Math.round(W * this._optDpr);
    this._bgH = Math.round(H * this._optDpr);
    this._bgCanvas.width = this._bgW;
    this._bgCanvas.height = this._bgH;
    this._drawSwissPoster(this._bgCtx, this._optDpr);
    this._bgPixels = this._bgCtx.getImageData(0, 0, this._bgW, this._bgH).data;

    // Pre-allocate scratch patch canvas big enough for stretched pill/droplet
    this._patchW = Math.round(176 * this._optDpr);
    this._patchH = Math.round(140 * this._optDpr);
    this._patchCanvas.width = this._patchW;
    this._patchCanvas.height = this._patchH;
    this._patchImg = this._patchCtx.createImageData(this._patchW, this._patchH);
  }

  _drawSwissPoster(ctx, dpr) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Warm cream archival paper background
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, W, H);

    // 2. Swiss precision micro-grid
    ctx.strokeStyle = 'rgba(20, 20, 22, 0.065)';
    ctx.lineWidth = 0.75;
    for (let x = 24; x < W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 24; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Precision ruler ticks along right margin
    ctx.strokeStyle = 'rgba(20, 20, 22, 0.24)';
    ctx.lineWidth = 0.85;
    for (let y = 20; y <= H - 20; y += 6) {
      const major = (y - 20) % 24 === 0;
      ctx.beginPath();
      ctx.moveTo(W - (major ? 14 : 9), y);
      ctx.lineTo(W - 4, y);
      ctx.stroke();
    }

    // 3. Vivid Hermès orange geometric disc & signal strip (high chromatic contrast for refraction!)
    ctx.fillStyle = '#FF4F17';
    ctx.beginPath();
    ctx.arc(232, 92, 46, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Swiss orange bar under top headline
    ctx.fillStyle = '#FF4F17';
    ctx.fillRect(20, 82, 84, 9);

    // Secondary geometric registration circle + crosshair
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(232, 92, 56, -0.4, 1.35);
    ctx.stroke();

    // Top Swiss metadata header
    ctx.fillStyle = '#141416';
    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'top';
    ctx.fillText('NO.110 // IOR 1.48', 20, 14);
    ctx.textAlign = 'right';
    ctx.fillText('SWISS OPTICS · 01', W - 20, 14);
    ctx.textAlign = 'left';

    // Hairline rule under header
    ctx.fillStyle = 'rgba(20, 20, 22, 0.20)';
    ctx.fillRect(20, 28, W - 40, 0.85);

    // 4. Bold high-contrast charcoal editorial display typography
    ctx.fillStyle = '#141416';
    ctx.font = '800 37px -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('PENG LET', 18, 72);

    // Mid line: 2026 in bold charcoal + crisp white numeral accent overlapping orange disc
    ctx.font = '800 29px -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", sans-serif';
    ctx.fillText('2026', 112, 97);

    // Crisp registration cross inside orange disc
    ctx.strokeStyle = '#FAF7F2';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(224, 92);
    ctx.lineTo(240, 92);
    ctx.moveTo(232, 84);
    ctx.lineTo(232, 100);
    ctx.stroke();

    // Bottom bold display line: OPTICAL
    ctx.fillStyle = '#141416';
    ctx.font = '800 39px -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", sans-serif';
    ctx.fillText('OPTICAL', 18, 144);

    // Contrast black & orange swatch blocks right of OPTICAL
    ctx.fillStyle = '#141416';
    ctx.fillRect(208, 121, 18, 18);
    ctx.fillStyle = '#FF4F17';
    ctx.fillRect(231, 121, 56, 7);
    ctx.fillStyle = '#141416';
    ctx.fillRect(231, 132, 36, 7);

    // Bottom hairline & micro typography
    ctx.fillStyle = 'rgba(20, 20, 22, 0.20)';
    ctx.fillRect(20, 162, W - 40, 0.85);

    ctx.fillStyle = 'rgba(20, 20, 22, 0.68)';
    ctx.font = '600 8px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'top';
    ctx.fillText('REFRACTION · RGB DISPERSION', 20, 170);
    ctx.textAlign = 'right';
    ctx.fillText('DRAG LENS', W - 20, 170);

    ctx.restore();
  }

  _clientToLogical(clientX, clientY) {
    const rect = this._frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: W * 0.5, y: H * 0.5 };
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  _onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = this._clientToLogical(e.clientX, e.clientY);
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._frame.classList.add('is-dragging');
    this._frame.setPointerCapture?.(e.pointerId);

    // If user clicked directly on the lens, keep grab offset; otherwise spring straight to pointer
    const dist = Math.hypot(pt.x - this._x, pt.y - this._y);
    if (dist < 56) {
      this._dragOffX = this._x - pt.x;
      this._dragOffY = this._y - pt.y;
    } else {
      this._dragOffX = 0;
      this._dragOffY = 0;
    }
    this._targetX = clamp(pt.x + this._dragOffX, 42, W - 42);
    this._targetY = clamp(pt.y + this._dragOffY, 36, H - 36);
    this._stretchV += 2.2;
  }

  _onPointerMove(e) {
    if (!this._dragging) return;
    if (this._pointerId !== null && e.pointerId !== this._pointerId) return;
    const pt = this._clientToLogical(e.clientX, e.clientY);
    this._targetX = clamp(pt.x + this._dragOffX, 38, W - 38);
    this._targetY = clamp(pt.y + this._dragOffY, 34, H - 34);
  }

  _onPointerUp(e) {
    if (!this._dragging) return;
    if (this._pointerId !== null && e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    this._frame.classList.remove('is-dragging');
    this._idleResumeDelay = 2.4;
  }

  _onKeyDown(e) {
    const step = 18;
    let moved = false;
    if (e.key === 'ArrowRight') {
      this._targetX = clamp(this._x + step, 38, W - 38);
      moved = true;
    } else if (e.key === 'ArrowLeft') {
      this._targetX = clamp(this._x - step, 38, W - 38);
      moved = true;
    } else if (e.key === 'ArrowDown') {
      this._targetY = clamp(this._y + step, 34, H - 34);
      moved = true;
    } else if (e.key === 'ArrowUp') {
      this._targetY = clamp(this._y - step, 34, H - 34);
      moved = true;
    }
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      this._idleResumeDelay = 3.5;
    }
  }

  _onDockClick(e) {
    const shapeBtn = e.target.closest('.shape-btn');
    if (shapeBtn && shapeBtn.dataset.shape) {
      const next = shapeBtn.dataset.shape;
      if (next !== this._shape) {
        this._shape = next;
        this.setAttribute('shape', next);
        this._updateDock();
        if (!this._reducedMotion) {
          this._stretchV += 2.6;
        }
        this.dispatchEvent(new CustomEvent('pg-glass-shape', {
          bubbles: true,
          composed: true,
          detail: { shape: next }
        }));
      }
      return;
    }

    const strengthBtn = e.target.closest('.strength-btn');
    if (strengthBtn) {
      const next = this._strength === 'high' ? 'soft' : 'high';
      this._strength = next;
      this.setAttribute('strength', next);
      this._updateDock();
      if (!this._reducedMotion) {
        this._stretchV -= 1.8;
      }
      this.dispatchEvent(new CustomEvent('pg-glass-strength', {
        bubbles: true,
        composed: true,
        detail: { strength: next }
      }));
    }
  }

  _tick(ts) {
    const dt = Math.min(0.04, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    const dpr = Math.max(Math.min(window.devicePixelRatio || 1, 2), 2);
    if (dpr !== this._dpr) {
      this._setupCanvases();
    }

    this._updatePhysics(dt);
    this._render();
    this._raf = requestAnimationFrame(this._tick);
  }

  _updatePhysics(dt) {
    if (!this._reducedMotion) {
      this._time += dt;
    }

    if (this._dragging) {
      // Responsive spring tracking cursor
      const k = 260;
      const c = 24;
      const ax = (this._targetX - this._x) * k - this._vx * c;
      const ay = (this._targetY - this._y) * k - this._vy * c;
      this._vx += ax * dt;
      this._vy += ay * dt;
      this._x += this._vx * dt;
      this._y += this._vy * dt;
    } else {
      if (this._idleResumeDelay > 0) {
        this._idleResumeDelay = Math.max(0, this._idleResumeDelay - dt);
        // Free momentum glide with soft poster wall bounce
        const drag = Math.exp(-4.2 * dt);
        this._vx *= drag;
        this._vy *= drag;
        this._x += this._vx * dt;
        this._y += this._vy * dt;

        if (this._x < 46) {
          this._x = 46;
          this._vx = Math.abs(this._vx) * 0.48;
          this._stretchV += 1.4;
        } else if (this._x > W - 46) {
          this._x = W - 46;
          this._vx = -Math.abs(this._vx) * 0.48;
          this._stretchV += 1.4;
        }
        if (this._y < 40) {
          this._y = 40;
          this._vy = Math.abs(this._vy) * 0.48;
          this._stretchV += 1.4;
        } else if (this._y > H - 40) {
          this._y = H - 40;
          this._vy = -Math.abs(this._vy) * 0.48;
          this._stretchV += 1.4;
        }
      } else if (this._cruise && !this._reducedMotion) {
        // Gentle autonomous Lissajous cruise across central letters & orange circle
        const cx = 166 + Math.sin(this._time * 0.52) * 58;
        const cy = 96 + Math.sin(this._time * 0.86) * 26;
        const k = 28;
        const c = 9.5;
        const ax = (cx - this._x) * k - this._vx * c;
        const ay = (cy - this._y) * k - this._vy * c;
        this._vx += ax * dt;
        this._vy += ay * dt;
        this._x += this._vx * dt;
        this._y += this._vy * dt;
      } else {
        // Smoothly glide to center when cruise is disabled or reduced motion
        const rate = this._reducedMotion ? 1 : 1 - Math.exp(-7 * dt);
        this._x = lerp(this._x, this._targetX, rate);
        this._y = lerp(this._y, this._targetY, rate);
        this._vx *= 0.8;
        this._vy *= 0.8;
      }
    }

    // Velocity-coupled spring jelly deformation
    const speed = Math.hypot(this._vx, this._vy);
    const targetStretch = this._reducedMotion ? 0 : clamp(speed / 950, 0, 0.22);
    if (speed > 24) {
      const targetAngle = Math.atan2(this._vy, this._vx);
      // Smooth angular wrap
      let diff = targetAngle - this._stretchAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this._stretchAngle += diff * clamp(dt * 14, 0, 1);
    }

    if (this._reducedMotion) {
      this._stretch = 0;
      this._stretchV = 0;
    } else {
      const sk = 280;
      const sc = 15;
      const sacc = (targetStretch - this._stretch) * sk - this._stretchV * sc;
      this._stretchV += sacc * dt;
      this._stretch += this._stretchV * dt;
      this._stretch = clamp(this._stretch, -0.14, 0.24);
    }
  }

  _render() {
    const ctx = this._ctx;
    const dpr = this._dpr;

    // 1. Blit pre-rendered Swiss editorial poster
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this._bgCanvas, 0, 0);
    ctx.restore();

    // Compute jelly stretch matrix along stretchAngle
    const scaleMajor = 1 + this._stretch;
    const scaleMinor = 1 / (1 + this._stretch * 0.82);
    const cosA = Math.cos(this._stretchAngle);
    const sinA = Math.sin(this._stretchAngle);

    // 2. Soft grounded shadow + warm transmitted caustic glow under lens
    this._drawCausticShadow(ctx, dpr, scaleMajor, scaleMinor);

    // 3. Real per-pixel optical refraction + RGB chromatic dispersion into scratch patch
    const patchInfo = this._renderRefractedPatch(scaleMajor, scaleMinor, cosA, sinA);

    if (patchInfo) {
      this._patchCtx.putImageData(this._patchImg, 0, 0);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(
        this._patchCanvas,
        0,
        0,
        patchInfo.pw,
        patchInfo.ph,
        patchInfo.ox,
        patchInfo.oy,
        patchInfo.pw,
        patchInfo.ph
      );
      ctx.restore();
    }

    // 4. Crisp optical surface highlights (pure-white specular arc, Fresnel rim, subtle inner bounce)
    this._drawOpticalHighlights(ctx, dpr, scaleMajor, scaleMinor);
  }

  _traceLensPath(ctx, shape) {
    ctx.beginPath();
    if (shape === 'lens') {
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      return;
    }
    if (shape === 'pill') {
      ctx.roundRect(-62, -34, 124, 68, 34);
      return;
    }
    // Droplet contour matching evalShapeSdf('droplet')
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const yn = Math.sin(a);
      const widthMod = 1 + 0.14 * Math.tanh(yn * 1.15);
      const px = Math.cos(a) * 50 * widthMod;
      const py = yn * 44 + 2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  _drawCausticShadow(ctx, dpr, scaleMajor, scaleMinor) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(this._x + 3.5, this._y + 10);
    ctx.rotate(this._stretchAngle);
    ctx.scale(scaleMajor, scaleMinor);
    ctx.rotate(-this._stretchAngle);

    // Soft ambient shadow
    ctx.save();
    ctx.shadowColor = 'rgba(28, 22, 18, 0.16)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    this._traceLensPath(ctx, this._shape);
    ctx.fillStyle = 'rgba(28, 22, 18, 0.04)';
    ctx.fill();
    ctx.restore();

    // Warm refractive caustic light concentrated beneath the glass
    const cg = ctx.createRadialGradient(4, 2, 2, 4, 2, 42);
    cg.addColorStop(0, 'rgba(255, 228, 198, 0.34)');
    cg.addColorStop(0.55, 'rgba(255, 168, 114, 0.14)');
    cg.addColorStop(1, 'rgba(255, 168, 114, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(4, 2, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _renderRefractedPatch(scaleMajor, scaleMinor, cosA, sinA) {
    const dpr = this._optDpr;
    const bgData = this._bgPixels;
    const bgW = this._bgW;
    const bgH = this._bgH;
    if (!bgData) return null;

    // Bounding box in logical px around current lens position
    const padX = this._shape === 'pill' ? 76 : 66;
    const padY = 60;
    const minX = Math.max(0, Math.floor((this._x - padX) * dpr));
    const minY = Math.max(0, Math.floor((this._y - padY) * dpr));
    const maxX = Math.min(bgW, Math.ceil((this._x + padX) * dpr));
    const maxY = Math.min(bgH, Math.ceil((this._y + padY) * dpr));

    const pw = Math.min(this._patchW, maxX - minX);
    const ph = Math.min(this._patchH, maxY - minY);
    if (pw <= 0 || ph <= 0) return null;

    const dst = this._patchImg.data;
    const patchStride = this._patchW;
    const invDpr = 1 / dpr;

    const invMaj = 1 / scaleMajor;
    const invMin = 1 / scaleMinor;

    const isHigh = this._strength === 'high';
    const edgeBand = this._shape === 'pill' ? 14.5 : 16.5; // outer ~28% curved bezel
    const bendStrength = isHigh ? 21.0 : 12.5;
    const centerMag = isHigh ? 0.068 : 0.042; // ~1.06x gentle center magnification
    const dispStrength = this._dispersion ? (isHigh ? 2.7 : 1.6) : 0;

    const shape = this._shape;
    const cx = this._x;
    const cy = this._y;

    for (let py = 0; py < ph; py++) {
      const worldY = (minY + py) * invDpr;
      const dy = worldY - cy;
      const dstRow = py * patchStride;

      for (let px = 0; px < pw; px++) {
        const worldX = (minX + px) * invDpr;
        const dx = worldX - cx;

        // Inverse jelly stretch transform into un-deformed lens space
        const rx = dx * cosA + dy * sinA;
        const ry = -dx * sinA + dy * cosA;
        const ux = rx * invMaj;
        const uy = ry * invMin;
        const lx = ux * cosA - uy * sinA;
        const ly = ux * sinA + uy * cosA;

        const sdf = evalShapeSdf(lx, ly, shape);
        const idx = (dstRow + px) << 2;

        if (sdf > 1.2) {
          dst[idx + 3] = 0;
          continue;
        }

        // Smooth anti-aliased edge coverage
        const alpha = sdf < -0.6 ? 1 : clamp((1.2 - sdf) / 1.8, 0, 1);

        // Compute outward unit normal & bezel steepness
        const { nx, ny } = evalSdfAndNormal(lx, ly, shape);
        const inward = Math.max(0, -sdf);
        const t = clamp(inward / edgeBand, 0, 1);
        const rimFactor = 1 - t; // 0 in center, 1 right at outer rim

        // Steep convex bezel bend + smooth center magnification
        const bend = rimFactor * rimFactor * (0.45 + 0.55 * rimFactor) * bendStrength;
        const offX = -dx * centerMag - nx * bend;
        const offY = -dy * centerMag - ny * bend;

        // Normal-axis RGB chromatic dispersion (crystal prism fringing near rim)
        const disp = dispStrength * (0.18 + 0.82 * rimFactor * rimFactor);

        const baseSX = (worldX + offX) * dpr;
        const baseSY = (worldY + offY) * dpr;

        let rVal, gVal, bVal;
        if (disp > 0.05) {
          const dpx = nx * disp * dpr;
          const dpy = ny * disp * dpr;
          rVal = sampleBilinearChannel(bgData, bgW, bgH, baseSX - dpx, baseSY - dpy, 0);
          gVal = sampleBilinearChannel(bgData, bgW, bgH, baseSX, baseSY, 1);
          bVal = sampleBilinearChannel(bgData, bgW, bgH, baseSX + dpx, baseSY + dpy, 2);
        } else {
          rVal = sampleBilinearChannel(bgData, bgW, bgH, baseSX, baseSY, 0);
          gVal = sampleBilinearChannel(bgData, bgW, bgH, baseSX, baseSY, 1);
          bVal = sampleBilinearChannel(bgData, bgW, bgH, baseSX, baseSY, 2);
        }

        // Subtle optical crystal clarity & directional Fresnel glass lift (clean, zero gray mud!)
        const topLeftDot = clamp(-(nx * 0.72 + ny * 0.69), 0, 1);
        const botRightDot = clamp(nx * 0.65 + ny * 0.76, 0, 1);
        const fresnel = rimFactor * rimFactor * (topLeftDot * 54 + botRightDot * 28 + 8);
        const tintLift = 5;

        dst[idx] = clamp(rVal + tintLift + fresnel, 0, 255);
        dst[idx + 1] = clamp(gVal + tintLift + fresnel * 0.99, 0, 255);
        dst[idx + 2] = clamp(bVal + tintLift + 2 + fresnel * 1.03, 0, 255);
        dst[idx + 3] = (alpha * 255) | 0;
      }
    }

    return { ox: minX, oy: minY, pw, ph };
  }

  _drawOpticalHighlights(ctx, dpr, scaleMajor, scaleMinor) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(this._x, this._y);
    ctx.rotate(this._stretchAngle);
    ctx.scale(scaleMajor, scaleMinor);
    ctx.rotate(-this._stretchAngle);

    // Clip highlights strictly inside the liquid glass lens
    ctx.save();
    this._traceLensPath(ctx, this._shape);
    ctx.clip();

    // 1. Crisp pure-white top-left specular arc
    ctx.save();
    ctx.shadowColor = 'rgba(255, 255, 255, 0.78)';
    ctx.shadowBlur = 7;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineCap = 'round';

    if (this._shape === 'pill') {
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-48, -22);
      ctx.quadraticCurveTo(-24, -27, 16, -26);
      ctx.stroke();

      // Secondary crisp dot highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.beginPath();
      ctx.ellipse(-52, -11, 2.2, 4.4, 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (this._shape === 'lens') {
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38.5, -Math.PI * 0.84, -Math.PI * 0.56);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.beginPath();
      ctx.ellipse(-34.5, -9, 2.1, 4.0, -0.38, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Droplet curved upper-left highlight
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-34, -14);
      ctx.quadraticCurveTo(-24, -34, 4, -35);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.beginPath();
      ctx.ellipse(-37, -1, 2.2, 4.2, -0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Soft bottom-right internal light bounce (gives thick liquid depth)
    const bounceGrad = ctx.createRadialGradient(22, 32, 2, 18, 28, 42);
    bounceGrad.addColorStop(0, 'rgba(255, 248, 240, 0.42)');
    bounceGrad.addColorStop(0.55, 'rgba(255, 224, 198, 0.14)');
    bounceGrad.addColorStop(1, 'rgba(255, 224, 198, 0)');
    ctx.fillStyle = bounceGrad;
    ctx.fillRect(-70, -54, 140, 108);

    ctx.restore(); // end clip

    // 3. Razor-clean glass rim specular bevel
    const rimGrad = ctx.createLinearGradient(-52, -44, 52, 44);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    rimGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.22)');
    rimGrad.addColorStop(0.75, 'rgba(255, 238, 224, 0.46)');
    rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0.72)');
    this._traceLensPath(ctx, this._shape);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Ultra-delicate outer definition line so crystal edge pops on light cream paper
    this._traceLensPath(ctx, this._shape);
    ctx.strokeStyle = 'rgba(20, 20, 22, 0.085)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    ctx.restore();
  }
}

if (!customElements.get('pg-true-refractive-liquid-glass')) {
  customElements.define('pg-true-refractive-liquid-glass', PgTrueRefractiveLiquidGlass);
}
