const W = 300;
const H = 196;
const CARD_X = 20;
const CARD_Y = 14;
const CARD_W = 260;
const CARD_H = 168;
const CARD_R = 18;

const CORNER_X = CARD_X + CARD_W;
const CORNER_Y = CARD_Y + CARD_H;
const REST_X = CORNER_X - 42;
const REST_Y = CORNER_Y - 36;
const MAX_DIAG = Math.hypot(CARD_W, CARD_H);
const PEEL_THRESHOLD = 0.62;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 300px;
      max-width: 100%;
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
      position: relative;
      width: 300px;
      max-width: 100%;
      height: 196px;
      margin: 0 auto;
      touch-action: none;
    }

    canvas {
      display: block;
      width: 300px;
      height: 196px;
      cursor: grab;
      outline: none;
      border-radius: 18px;
    }

    canvas.is-dragging {
      cursor: grabbing;
    }

    canvas.is-peeled {
      cursor: default;
    }

    canvas:focus-visible {
      box-shadow: 0 0 0 2px #1D4ED8;
    }

    .restick-btn {
      position: absolute;
      right: 28px;
      bottom: 22px;
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid var(--pg-pfs-btn-border, rgba(120, 86, 26, 0.28));
      background: var(--pg-pfs-btn-bg, rgba(255, 251, 240, 0.86));
      color: var(--pg-pfs-btn-ink, #5C3D12);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 4px 12px -3px rgba(68, 45, 10, 0.22);
      font-family: inherit;
      font-size: 11px;
      font-weight: 620;
      letter-spacing: -0.01em;
      cursor: pointer;
      opacity: 0;
      transform: translateY(6px) scale(0.94);
      pointer-events: none;
      transition:
        opacity 220ms ease,
        transform 260ms cubic-bezier(0.22, 1.25, 0.36, 1),
        background-color 150ms ease,
        color 150ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .restick-btn.is-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .restick-btn:hover {
      background: #1D4ED8;
      border-color: #1D4ED8;
      color: #FFFFFF;
    }

    .restick-btn:active {
      transform: scale(0.94);
    }

    .restick-btn:focus-visible {
      outline: 2px solid #1D4ED8;
      outline-offset: 2px;
    }
  </style>

  <div class="stage">
    <canvas class="slider-track" id="peel-canvas" role="slider" tabindex="0" aria-label="Peelable 3D foil sticker" aria-valuemin="0" aria-valuemax="100" aria-valuenow="12"></canvas>
    <button type="button" class="restick-btn" id="restick-btn">
      <svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 7v6h6"/>
        <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
      </svg>
      <span>Re-stick</span>
    </button>
  </div>
`;

export class PgPeelable3dFoilSticker extends HTMLElement {
  static get observedAttributes() {
    return ['peeled', 'foil'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._canvas = this.shadowRoot.getElementById('peel-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._restickBtn = this.shadowRoot.getElementById('restick-btn');

    this._dpr = 2;
    this._px = REST_X;
    this._py = REST_Y;
    this._vx = 0;
    this._vy = 0;
    this._tx = REST_X;
    this._ty = REST_Y;
    this._dragging = false;
    this._peeled = false;
    this._peelAlpha = 1;
    this._shimmerPhase = 0;
    this._raf = 0;
    this._lastTs = 0;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onRestick = this._onRestick.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._canvas.addEventListener('pointerdown', this._onPointerDown);
    this._canvas.addEventListener('keydown', this._onKeyDown);
    this._restickBtn.addEventListener('click', this._onRestick);
    this._startLoop();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    this._restickBtn.removeEventListener('click', this._onRestick);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  get _foilStyle() {
    const raw = this.getAttribute('foil');
    return raw === 'silver' || raw === 'champagne' ? raw : 'holographic';
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(W * dpr);
    this._canvas.height = Math.round(H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const raw = this.getAttribute('peeled');
    const wantPeeled = raw === '' || raw === 'true';
    if (wantPeeled !== this._peeled) {
      if (wantPeeled) this._completePeel(false);
      else this._stickBack(false);
    }
    this._draw();
  }

  restick() {
    this._stickBack(true);
  }

  reset() {
    this._stickBack(false);
  }

  _clientToLogical(clientX, clientY) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: REST_X, y: REST_Y };
    return {
      x: (clientX - rect.left) * (W / rect.width),
      y: (clientY - rect.top) * (H / rect.height)
    };
  }

  _progressFor(x, y) {
    const dx = CORNER_X - x;
    const dy = CORNER_Y - y;
    const proj = (dx * CARD_W + dy * CARD_H) / (MAX_DIAG * MAX_DIAG);
    return clamp(proj, 0, 1.35);
  }

  _onPointerDown(event) {
    if (this._peeled) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const pt = this._clientToLogical(event.clientX, event.clientY);
    if (pt.x < CARD_X - 12 || pt.x > CORNER_X + 12 || pt.y < CARD_Y - 12 || pt.y > CORNER_Y + 12) {
      return;
    }

    this._dragging = true;
    this._canvas.classList.add('is-dragging');
    this._vx = 0;
    this._vy = 0;
    this._applyDragPoint(pt.x, pt.y);

    try {
      this._canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this._startLoop();
  }

  _applyDragPoint(x, y) {
    // Keep peeled tip on the upper-left side of bottom-right corner
    this._tx = clamp(x, CARD_X - 160, CORNER_X - 6);
    this._ty = clamp(y, CARD_Y - 130, CORNER_Y - 6);
    if (this._prefersReducedMotion()) {
      this._px = this._tx;
      this._py = this._ty;
    }
  }

  _onPointerMove(event) {
    if (!this._dragging) return;
    const pt = this._clientToLogical(event.clientX, event.clientY);
    this._applyDragPoint(pt.x, pt.y);
  }

  _onPointerUp() {
    if (!this._dragging) return;
    this._dragging = false;
    this._canvas.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    const progress = this._progressFor(this._px, this._py);
    if (progress >= PEEL_THRESHOLD) {
      this._completePeel(true);
    } else {
      this._tx = REST_X;
      this._ty = REST_Y;
    }
    this._startLoop();
  }

  _onKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this._peeled) this._stickBack(true);
      else this._completePeel(true);
    }
  }

  _onRestick(event) {
    event.stopPropagation();
    this._stickBack(true);
  }

  _completePeel(emit = true) {
    this._peeled = true;
    this._dragging = false;
    this._tx = CARD_X - 240;
    this._ty = CARD_Y - 190;
    this._canvas.classList.add('is-peeled');
    this._restickBtn.classList.add('is-visible');
    this._canvas.setAttribute('aria-valuenow', '100');
    if (this._prefersReducedMotion()) {
      this._px = this._tx;
      this._py = this._ty;
      this._peelAlpha = 0;
    }
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-sticker-peel', {
        bubbles: true,
        composed: true,
        detail: { peeled: true }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'peeled', value: true }
      }));
    }
    this._startLoop();
  }

  _stickBack(emit = true) {
    this._peeled = false;
    this._dragging = false;
    this._peelAlpha = 1;
    this._tx = REST_X;
    this._ty = REST_Y;
    this._px = CARD_X - 60;
    this._py = CARD_Y - 40;
    this._vx = 0;
    this._vy = 0;
    this._canvas.classList.remove('is-peeled');
    this._restickBtn.classList.remove('is-visible');
    this._canvas.setAttribute('aria-valuenow', '12');
    if (this._prefersReducedMotion()) {
      this._px = REST_X;
      this._py = REST_Y;
    }
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-sticker-restick', {
        bubbles: true,
        composed: true,
        detail: { peeled: false }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'peeled', value: false }
      }));
    }
    this._startLoop();
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;
    this._shimmerPhase += dt * 1.35;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    if (this._dragging) {
      const follow = 1 - Math.exp(-32 * dt);
      this._px += (this._tx - this._px) * follow;
      this._py += (this._ty - this._py) * follow;
      const pct = Math.round(clamp(this._progressFor(this._px, this._py) * 100, 0, 100));
      this._canvas.setAttribute('aria-valuenow', String(pct));
    } else if (this._peeled) {
      const fly = 1 - Math.exp(-9 * dt);
      this._px += (this._tx - this._px) * fly;
      this._py += (this._ty - this._py) * fly;
      this._peelAlpha = Math.max(0, this._peelAlpha - dt * 2.6);
    } else {
      // Damped harmonic spring back to curled resting corner ("snap")
      const k = 255;
      const c = 17.5;
      const ax = (this._tx - this._px) * k - this._vx * c;
      const ay = (this._ty - this._py) * k - this._vy * c;
      this._vx += ax * dt;
      this._vy += ay * dt;
      this._px += this._vx * dt;
      this._py += this._vy * dt;
      this._peelAlpha = Math.min(1, this._peelAlpha + dt * 4.5);
    }

    this._draw();

    const settled = !this._dragging
      && Math.abs(this._tx - this._px) < 0.25
      && Math.abs(this._ty - this._py) < 0.25
      && Math.abs(this._vx) < 0.4
      && Math.abs(this._vy) < 0.4
      && (this._peeled ? this._peelAlpha <= 0.001 : this._peelAlpha >= 0.999);

    if (settled && this._prefersReducedMotion()) {
      this._raf = 0;
      return;
    }

    // Keep subtle living shimmer running smoothly
    this._raf = requestAnimationFrame(this._tick);
  }

  _clipHalfPlane(ctx, mx, my, nx, ny, keepPositive) {
    const tx = -ny;
    const ty = nx;
    const big = 900;
    const s = keepPositive ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(mx - tx * big, my - ty * big);
    ctx.lineTo(mx + tx * big, my + ty * big);
    ctx.lineTo(mx + tx * big + s * nx * big, my + ty * big + s * ny * big);
    ctx.lineTo(mx - tx * big + s * nx * big, my - ty * big + s * ny * big);
    ctx.closePath();
    ctx.clip();
  }

  _drawCardPath(ctx) {
    ctx.beginPath();
    ctx.roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R);
  }

  _drawChampagneBase(ctx, isDark) {
    ctx.save();
    // Soft ambient card elevation shadow
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.56)' : 'rgba(15, 23, 42, 0.16)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
    this._drawCardPath(ctx);
    ctx.fillStyle = '#E6C98B';
    ctx.fill();
    ctx.restore();

    ctx.save();
    this._drawCardPath(ctx);
    ctx.clip();

    // Brushed champagne gold gradient
    const g = ctx.createLinearGradient(CARD_X, CARD_Y, CORNER_X, CORNER_Y);
    g.addColorStop(0, '#F8ECCF');
    g.addColorStop(0.32, '#E9CE91');
    g.addColorStop(0.64, '#D6B166');
    g.addColorStop(1, '#F1DCAA');
    ctx.fillStyle = g;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

    // Subtle guilloché micro-diagonal pattern
    ctx.strokeStyle = 'rgba(120, 82, 22, 0.085)';
    ctx.lineWidth = 0.75;
    for (let i = -CARD_H; i < CARD_W + CARD_H; i += 10) {
      ctx.beginPath();
      ctx.moveTo(CARD_X + i, CARD_Y);
      ctx.lineTo(CARD_X + i - CARD_H * 0.55, CORNER_Y);
      ctx.stroke();
    }

    // Traveling champagne specular band
    const sweepX = CARD_X + ((Math.sin(this._shimmerPhase * 0.7) * 0.5 + 0.5) * CARD_W * 1.4 - CARD_W * 0.2);
    const sheen = ctx.createLinearGradient(sweepX - 55, CARD_Y, sweepX + 55, CORNER_Y);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(0.5, 'rgba(255, 253, 245, 0.34)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

    // Embossed inner gold frame
    ctx.strokeStyle = 'rgba(130, 91, 24, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(CARD_X + 10, CARD_Y + 10, CARD_W - 20, CARD_H - 20, CARD_R - 7);
    ctx.stroke();

    // Top UNLOCKED pill
    ctx.fillStyle = 'rgba(105, 69, 14, 0.12)';
    ctx.beginPath();
    ctx.roundRect(CARD_X + 20, CARD_Y + 20, 74, 20, 999);
    ctx.fill();

    ctx.fillStyle = '#6B4712';
    ctx.font = '700 9.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.letterSpacing = '0.08em';
    ctx.fillText('UNLOCKED', CARD_X + 30, CARD_Y + 33.5);

    // Corner emblem mark
    ctx.strokeStyle = 'rgba(107, 71, 18, 0.35)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(CORNER_X - 28, CARD_Y + 30, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7C5214';
    ctx.beginPath();
    ctx.arc(CORNER_X - 28, CARD_Y + 30, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Main embossed VIP title
    ctx.fillStyle = 'rgba(255, 250, 236, 0.65)';
    ctx.font = '800 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PENG LET #120', CARD_X + 20, CARD_Y + 95);
    ctx.fillStyle = '#53350C';
    ctx.fillText('PENG LET #120', CARD_X + 20, CARD_Y + 94);

    // VIP ACCESS subtitle
    ctx.fillStyle = 'rgba(83, 53, 12, 0.72)';
    ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('VIP ACCESS · FOUNDERS EDITION', CARD_X + 20, CARD_Y + 116);

    // Bottom serial code
    ctx.fillStyle = 'rgba(83, 53, 12, 0.55)';
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('SERIES 01 · VERIFIED FOIL', CARD_X + 20, CORNER_Y - 22);

    ctx.restore();

    // Crisp outer rim
    ctx.save();
    this._drawCardPath(ctx);
    ctx.strokeStyle = 'rgba(138, 98, 28, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  _drawCobaltStickerFront(ctx) {
    const g = ctx.createLinearGradient(CARD_X, CARD_Y, CORNER_X, CORNER_Y);
    g.addColorStop(0, '#2563EB');
    g.addColorStop(0.55, '#1D4ED8');
    g.addColorStop(1, '#1E3A8A');
    ctx.fillStyle = g;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

    // Fine Swiss micro-dot texture
    ctx.fillStyle = 'rgba(250, 247, 240, 0.08)';
    for (let x = CARD_X + 14; x < CORNER_X - 10; x += 14) {
      for (let y = CARD_Y + 14; y < CORNER_Y - 10; y += 14) {
        ctx.fillRect(x, y, 1.3, 1.3);
      }
    }

    // Subtle top specular highlight
    const spec = ctx.createLinearGradient(CARD_X, CARD_Y, CARD_X, CARD_Y + 56);
    spec.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spec;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, 56);

    // Top row Swiss meta
    ctx.fillStyle = 'rgba(250, 247, 240, 0.78)';
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('LIMITED · NO.120', CARD_X + 20, CARD_Y + 32);

    // Precision Swiss corner reticle
    ctx.strokeStyle = 'rgba(250, 247, 240, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(CORNER_X - 34, CARD_Y + 21, 14, 14);
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(CORNER_X - 29, CARD_Y + 26, 4, 4);

    // Cream-white bold display typography
    ctx.fillStyle = '#FAF7F0';
    ctx.font = '800 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PEEL HERE ↗', CARD_X + 20, CARD_Y + 95);

    // Secondary Swiss divider + spec line
    ctx.fillStyle = 'rgba(250, 247, 240, 0.22)';
    ctx.fillRect(CARD_X + 20, CARD_Y + 110, 148, 1);

    ctx.fillStyle = 'rgba(250, 247, 240, 0.74)';
    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('DRAG CORNER TO UNLOCK', CARD_X + 20, CARD_Y + 128);

    // Inner crisp edge stroke
    this._drawCardPath(ctx);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  _drawFoilBack(ctx, mx, my, nx, ny, dist) {
    const style = this._foilStyle;
    const shift = Math.sin(this._shimmerPhase + dist * 0.015) * 0.14;

    // Metallic silver-white base perpendicular to fold ridge
    const g = ctx.createLinearGradient(
      mx - nx * 130, my - ny * 130,
      mx + nx * 18, my + ny * 18
    );

    if (style === 'champagne') {
      g.addColorStop(0, '#FFFBEB');
      g.addColorStop(clamp(0.32 + shift, 0.1, 0.55), '#E7D3A3');
      g.addColorStop(0.7, '#FFFDF7');
      g.addColorStop(0.92, '#C8AE74');
      g.addColorStop(1, '#F5E7C4');
    } else if (style === 'silver') {
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(clamp(0.35 + shift, 0.1, 0.6), '#CBD5E1');
      g.addColorStop(0.72, '#F8FAFC');
      g.addColorStop(0.92, '#94A3B8');
      g.addColorStop(1, '#E2E8F0');
    } else {
      // Iridescent silver holographic foil
      g.addColorStop(0, '#F8FAFC');
      g.addColorStop(clamp(0.24 + shift, 0.08, 0.42), '#E0F2FE');
      g.addColorStop(clamp(0.48 + shift * 0.7, 0.3, 0.68), '#EDE9FE');
      g.addColorStop(0.74, '#FFFFFF');
      g.addColorStop(0.9, '#CBD5E1');
      g.addColorStop(1, '#F1F5F9');
    }

    ctx.fillStyle = g;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

    // Dynamic iridescent diagonal rainbow streak across the curled foil
    if (style === 'holographic') {
      const tx = -ny;
      const ty = nx;
      const holo = ctx.createLinearGradient(
        mx - tx * 110 - nx * 40, my - ty * 110 - ny * 40,
        mx + tx * 110, my + ty * 110
      );
      holo.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
      holo.addColorStop(0.28, 'rgba(129, 140, 248, 0.24)');
      holo.addColorStop(0.52, 'rgba(244, 114, 182, 0.20)');
      holo.addColorStop(0.76, 'rgba(52, 211, 153, 0.22)');
      holo.addColorStop(1, 'rgba(250, 204, 21, 0.10)');
      ctx.fillStyle = holo;
      ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);
    }

    // Crisp specular ridge right next to the fold crease (cylindrical paper bend)
    const ridge = ctx.createLinearGradient(mx, my, mx - nx * 26, my - ny * 26);
    ridge.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
    ridge.addColorStop(0.28, 'rgba(255, 255, 255, 0.82)');
    ridge.addColorStop(0.65, 'rgba(255, 255, 255, 0.12)');
    ridge.addColorStop(1, 'rgba(15, 23, 42, 0.04)');
    ctx.fillStyle = ridge;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);

    // Subtle metallic border on peeled flap
    this._drawCardPath(ctx);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  _draw() {
    const ctx = this._ctx;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, W, H);

    // Pass 1: Champagne gold VIP card underneath
    this._drawChampagneBase(ctx, isDark);

    if (this._peelAlpha <= 0.002) return;

    const vx = this._px - CORNER_X;
    const vy = this._py - CORNER_Y;
    const dist = Math.hypot(vx, vy);
    if (dist < 1) {
      ctx.save();
      ctx.globalAlpha = this._peelAlpha;
      this._drawCardPath(ctx);
      ctx.clip();
      this._drawCobaltStickerFront(ctx);
      ctx.restore();
      return;
    }

    // Perpendicular bisector of (CORNER -> P)
    const nx = vx / dist;
    const ny = vy / dist;
    const mx = (CORNER_X + this._px) * 0.5;
    const my = (CORNER_Y + this._py) * 0.5;

    ctx.save();
    ctx.globalAlpha = this._peelAlpha;

    // Pass 2: Remaining unpeeled cobalt sticker (d >= 0 side of fold line)
    ctx.save();
    this._drawCardPath(ctx);
    ctx.clip();
    this._clipHalfPlane(ctx, mx, my, nx, ny, true);
    this._drawCobaltStickerFront(ctx);
    ctx.restore();

    // Pass 3: Soft cast shadow along the fold crease on the base & remaining sticker
    ctx.save();
    this._drawCardPath(ctx);
    ctx.clip();
    const shadowSpread = clamp(dist * 0.18, 12, 34);
    const shGrad = ctx.createLinearGradient(
      mx - nx * 4, my - ny * 4,
      mx + nx * shadowSpread, my + ny * shadowSpread
    );
    shGrad.addColorStop(0, 'rgba(10, 18, 42, 0.34)');
    shGrad.addColorStop(0.45, 'rgba(10, 18, 42, 0.12)');
    shGrad.addColorStop(1, 'rgba(10, 18, 42, 0)');
    this._clipHalfPlane(ctx, mx, my, nx, ny, true);
    ctx.fillStyle = shGrad;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);
    ctx.restore();

    // Also subtle shadow dropped behind the lifted flap onto exposed champagne card
    ctx.save();
    this._drawCardPath(ctx);
    ctx.clip();
    this._clipHalfPlane(ctx, mx, my, nx, ny, false);
    const underSh = ctx.createLinearGradient(
      mx, my,
      mx - nx * 14, my - ny * 14
    );
    underSh.addColorStop(0, 'rgba(72, 48, 12, 0.24)');
    underSh.addColorStop(1, 'rgba(72, 48, 12, 0)');
    ctx.fillStyle = underSh;
    ctx.fillRect(CARD_X, CARD_Y, CARD_W, CARD_H);
    ctx.restore();

    // Pass 4: Exact reflected silver holographic foil flap (d <= 0 reflected across fold line)
    ctx.save();
    const k = mx * nx + my * ny;
    const a = 1 - 2 * nx * nx;
    const b = -2 * nx * ny;
    const c = -2 * nx * ny;
    const d = 1 - 2 * ny * ny;
    const e = 2 * k * nx;
    const f = 2 * k * ny;
    ctx.transform(a, b, c, d, e, f);

    this._drawCardPath(ctx);
    ctx.clip();
    this._clipHalfPlane(ctx, mx, my, nx, ny, false);
    this._drawFoilBack(ctx, mx, my, nx, ny, dist);
    ctx.restore();

    ctx.restore();
  }
}

if (!customElements.get('pg-peelable-3d-foil-sticker')) {
  customElements.define('pg-peelable-3d-foil-sticker', PgPeelable3dFoilSticker);
}
