const CARD_W = 264;
const CARD_H = 178;
const CARD_R = 20;
const STAGE_W = 316;
const STAGE_H = 224;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(v) {
  const t = clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 316px;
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
      width: 316px;
      max-width: 100%;
      height: 224px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      perspective: 920px;
      touch-action: none;
    }

    .floor-shadow {
      position: absolute;
      width: 242px;
      height: 152px;
      border-radius: 26px;
      background: radial-gradient(ellipse at center, var(--pg-lc-shadow, rgba(15, 23, 42, 0.28)) 0%, rgba(15, 23, 42, 0.08) 56%, transparent 78%);
      filter: blur(15px);
      transform: translate3d(0, 16px, 0);
      pointer-events: none;
      will-change: transform, opacity;
    }

    .card-shell {
      position: relative;
      width: 264px;
      height: 178px;
      border-radius: 20px;
      transform-style: preserve-3d;
      will-change: transform;
      cursor: ew-resize;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      box-shadow:
        0 18px 34px -14px var(--pg-lc-drop, rgba(15, 23, 42, 0.34)),
        0 3px 10px -2px rgba(15, 23, 42, 0.16),
        0 0 0 1px var(--pg-lc-rim, rgba(255, 255, 255, 0.32));
    }

    .card-shell:focus-visible {
      box-shadow:
        0 0 0 2.5px #06B6D4,
        0 18px 34px -14px var(--pg-lc-drop, rgba(15, 23, 42, 0.34));
    }

    canvas {
      display: block;
      width: 264px;
      height: 178px;
      border-radius: 20px;
    }

    /* Subtle edge thickness rim for realistic lenticular acrylic feel */
    .acrylic-rim {
      position: absolute;
      inset: 0;
      border-radius: 20px;
      pointer-events: none;
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.56),
        inset 0 -1.2px 0 rgba(15, 23, 42, 0.28),
        inset 1px 0 0 rgba(255, 255, 255, 0.24),
        inset -1px 0 0 rgba(255, 255, 255, 0.24);
    }
  </style>

  <div class="stage" id="stage">
    <div class="floor-shadow" id="floor-shadow" aria-hidden="true"></div>
    <div class="card-shell slider-track" id="card-shell" role="slider" tabindex="0" aria-label="3D Lenticular Card" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0">
      <canvas id="lenticular-canvas"></canvas>
      <div class="acrylic-rim" aria-hidden="true"></div>
    </div>
  </div>
`;

export class Pg3dLenticularCard extends HTMLElement {
  static get observedAttributes() {
    return ['lenses', 'auto-sway', 'glare'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._shell = this.shadowRoot.getElementById('card-shell');
    this._shadow = this.shadowRoot.getElementById('floor-shadow');
    this._canvas = this.shadowRoot.getElementById('lenticular-canvas');
    this._ctx = this._canvas.getContext('2d');

    this._bufA = document.createElement('canvas');
    this._bufB = document.createElement('canvas');
    this._ribCanvas = document.createElement('canvas');

    this._dpr = 2;
    this._angle = -0.34;
    this._targetAngle = -0.34;
    this._tiltX = 0.08;
    this._targetTiltX = 0.08;
    this._hovering = false;
    this._dragging = false;
    this._idlePhase = -0.52;
    this._lastEmitBucket = 0;

    this._raf = 0;
    this._lastTs = 0;

    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvases();
    this._stage.addEventListener('pointerenter', this._onPointerEnter);
    this._stage.addEventListener('pointermove', this._onPointerMove);
    this._stage.addEventListener('pointerleave', this._onPointerLeave);
    this._shell.addEventListener('pointerdown', this._onPointerDown);
    this._shell.addEventListener('keydown', this._onKeyDown);
    this._draw();
    this._startLoop();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._stage.removeEventListener('pointerenter', this._onPointerEnter);
    this._stage.removeEventListener('pointermove', this._onPointerMove);
    this._stage.removeEventListener('pointerleave', this._onPointerLeave);
    this._shell.removeEventListener('pointerdown', this._onPointerDown);
    this._shell.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'lenses') {
      this._draw();
    }
    this._startLoop();
  }

  get _lensCount() {
    const raw = parseInt(this.getAttribute('lenses'), 10);
    return Number.isFinite(raw) ? clamp(raw, 36, 72) : 54;
  }

  get _autoSway() {
    const raw = this.getAttribute('auto-sway');
    if (raw === null) return true;
    return raw !== 'false';
  }

  get _glareMode() {
    const raw = this.getAttribute('glare');
    return raw === 'crisp' || raw === 'subtle' ? raw : 'prism';
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  reset() {
    this._hovering = false;
    this._dragging = false;
    this._idlePhase = -0.52;
    this._angle = -0.34;
    this._targetAngle = -0.34;
    this._tiltX = 0.08;
    this._targetTiltX = 0.08;
    this._draw();
    this._startLoop();
  }

  _setupCanvases() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    const pw = Math.round(CARD_W * dpr);
    const ph = Math.round(CARD_H * dpr);

    this._canvas.width = pw;
    this._canvas.height = ph;
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this._bufA.width = pw;
    this._bufA.height = ph;
    this._bufB.width = pw;
    this._bufB.height = ph;

    this._renderPosterA(this._bufA.getContext('2d'), dpr);
    this._renderPosterB(this._bufB.getContext('2d'), dpr);
  }

  _renderPosterA(ctx, dpr) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Warm morning sun gradient (#FEF3C7 -> #F59E0B)
    const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    bg.addColorStop(0, '#FFFBEB');
    bg.addColorStop(0.28, '#FEF3C7');
    bg.addColorStop(0.68, '#FBBF24');
    bg.addColorStop(1, '#F59E0B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Warm radiant solar bloom
    const glow = ctx.createRadialGradient(188, 76, 8, 188, 76, 134);
    glow.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
    glow.addColorStop(0.42, 'rgba(251, 191, 36, 0.36)');
    glow.addColorStop(1, 'rgba(234, 88, 12, 0.12)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle Swiss architectural grid lines
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.11)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(20, 40);
    ctx.lineTo(CARD_W - 20, 40);
    ctx.moveTo(20, 124);
    ctx.lineTo(CARD_W - 20, 124);
    ctx.moveTo(132, 16);
    ctx.lineTo(132, 124);
    ctx.stroke();

    // Outer concentric solar orbit rings
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(192, 74, 62, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([2.5, 3.5]);
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.26)';
    ctx.beginPath();
    ctx.arc(192, 74, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sculptural Swiss geometric sun disc with warm horizon slices
    const sunGrad = ctx.createLinearGradient(156, 36, 224, 114);
    sunGrad.addColorStop(0, '#FFFBEB');
    sunGrad.addColorStop(0.45, '#FDE68A');
    sunGrad.addColorStop(0.82, '#F59E0B');
    sunGrad.addColorStop(1, '#EA580C');

    ctx.save();
    ctx.beginPath();
    ctx.arc(192, 74, 38, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sunGrad;
    ctx.fillRect(150, 32, 84, 84);

    // Crisp horizontal Bauhaus horizon bands cutting lower half of sun
    ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
    const slices = [
      [84, 2.2],
      [91, 3.0],
      [99, 3.8],
      [107.5, 4.8]
    ];
    for (const [sy, sh] of slices) {
      ctx.fillRect(150, sy, 84, sh);
    }
    ctx.restore();

    // Crisp warm rim on sun disc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(192, 74, 38, -Math.PI * 0.85, Math.PI * 0.1);
    ctx.stroke();

    // Top-left Swiss pill tag
    ctx.fillStyle = 'rgba(120, 53, 15, 0.12)';
    roundRectPath(ctx, 20, 16, 78, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#78350F';
    ctx.font = '700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('01 · SOLAR', 30, 25.5);

    // Top-right registration mark
    ctx.fillStyle = 'rgba(120, 53, 15, 0.65)';
    ctx.font = '700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('A // AM', CARD_W - 20, 25.5);
    ctx.textAlign = 'left';

    // Mid-left geometric solar bar accent
    ctx.fillStyle = '#D97706';
    roundRectPath(ctx, 20, 54, 28, 4, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 53, 15, 0.56)';
    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('MORNING LIGHT', 20, 70);
    ctx.fillText('35.6°N · 139.7°E', 20, 84);

    // Bold Swiss display typography
    ctx.fillStyle = '#451A03';
    ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('DAY · 08:00', 19, 158);

    ctx.restore();
  }

  _renderPosterB(ctx, dpr) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep midnight indigo -> glacial cyan aurora base (#1E1B4B -> #06B6D4)
    const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    bg.addColorStop(0, '#0F0D2E');
    bg.addColorStop(0.38, '#1E1B4B');
    bg.addColorStop(0.78, '#164E63');
    bg.addColorStop(1, '#0891B2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Atmospheric aurora light blooms
    const bloom1 = ctx.createRadialGradient(196, 56, 6, 196, 56, 128);
    bloom1.addColorStop(0, 'rgba(34, 211, 238, 0.52)');
    bloom1.addColorStop(0.45, 'rgba(6, 182, 212, 0.22)');
    bloom1.addColorStop(1, 'rgba(30, 27, 75, 0)');
    ctx.fillStyle = bloom1;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    const bloom2 = ctx.createRadialGradient(84, 108, 4, 84, 108, 96);
    bloom2.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
    bloom2.addColorStop(0.6, 'rgba(99, 102, 241, 0.14)');
    bloom2.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = bloom2;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle Swiss celestial grid lines
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.12)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(20, 40);
    ctx.lineTo(CARD_W - 20, 40);
    ctx.moveTo(20, 124);
    ctx.lineTo(CARD_W - 20, 124);
    ctx.moveTo(132, 16);
    ctx.lineTo(132, 124);
    ctx.stroke();

    // Sculptural layered aurora ribbons sweeping across sky
    const arcs = [
      { y1: 112, cy: 26, y2: 64, w: 22, c0: 'rgba(6, 182, 212, 0.08)', c1: 'rgba(34, 211, 238, 0.56)', c2: 'rgba(52, 211, 153, 0.22)' },
      { y1: 120, cy: 42, y2: 78, w: 12, c0: 'rgba(56, 189, 248, 0.05)', c1: 'rgba(165, 243, 252, 0.78)', c2: 'rgba(6, 182, 212, 0.12)' },
      { y1: 98, cy: 14, y2: 52, w: 6, c0: 'rgba(129, 140, 248, 0.05)', c1: 'rgba(103, 232, 249, 0.65)', c2: 'rgba(167, 243, 208, 0.18)' }
    ];
    for (const a of arcs) {
      const grad = ctx.createLinearGradient(44, a.y1, CARD_W - 14, a.y2);
      grad.addColorStop(0, a.c0);
      grad.addColorStop(0.54, a.c1);
      grad.addColorStop(1, a.c2);
      ctx.strokeStyle = grad;
      ctx.lineWidth = a.w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(38, a.y1);
      ctx.quadraticCurveTo(154, a.cy, CARD_W + 6, a.y2);
      ctx.stroke();
    }

    // Crisp crescent / polar ring emblem at right
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(198, 74, 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(198, 74, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#192252';
    ctx.beginPath();
    ctx.arc(204, 70, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Precision star specks
    const stars = [
      [152, 49, 1.3], [174, 34, 1.0], [228, 42, 1.5], [240, 88, 1.1],
      [162, 102, 1.2], [218, 108, 0.9], [108, 52, 1.0]
    ];
    ctx.fillStyle = '#ECFEFF';
    for (const [sx, sy, sr] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top-left Swiss pill tag
    ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
    roundRectPath(ctx, 20, 16, 84, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#A5F3FC';
    ctx.font = '700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('02 · AURORA', 30, 25.5);

    // Top-right registration mark
    ctx.fillStyle = 'rgba(165, 243, 252, 0.72)';
    ctx.font = '700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('B // PM', CARD_W - 20, 25.5);
    ctx.textAlign = 'left';

    // Mid-left geometric cyan bar accent
    ctx.fillStyle = '#22D3EE';
    roundRectPath(ctx, 20, 54, 28, 4, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(207, 250, 254, 0.72)';
    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('POLAR MIDNIGHT', 20, 70);
    ctx.fillText('64.1°N · 21.9°W', 20, 84);

    // Bold Swiss display typography
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('NIGHT · 23:00', 19, 158);

    ctx.restore();
  }

  _updatePointer(clientX, clientY) {
    const rect = this._stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    this._targetAngle = nx;
    this._targetTiltX = ny;
    if (this._prefersReducedMotion()) {
      this._angle = nx;
      this._tiltX = ny;
      this._draw();
    }
    this._startLoop();
  }

  _onPointerEnter(event) {
    this._hovering = true;
    this._updatePointer(event.clientX, event.clientY);
  }

  _onPointerMove(event) {
    if (!this._hovering && !this._dragging) return;
    this._updatePointer(event.clientX, event.clientY);
  }

  _onPointerLeave() {
    if (this._dragging) return;
    this._hovering = false;
    this._targetTiltX = 0;
    this._startLoop();
  }

  _onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();
    this._dragging = true;
    this._hovering = true;
    this._updatePointer(event.clientX, event.clientY);
    try {
      this._shell.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerUp() {
    if (!this._dragging) return;
    this._dragging = false;
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  _onKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      this._hovering = true;
      this._targetAngle = clamp(this._targetAngle - 0.25, -1, 1);
      this._startLoop();
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      this._hovering = true;
      this._targetAngle = clamp(this._targetAngle + 0.25, -1, 1);
      this._startLoop();
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this._hovering = true;
      this._targetAngle = this._targetAngle < 0 ? 0.85 : -0.85;
      this._startLoop();
    }
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) {
      this._setupCanvases();
    }

    const reduced = this._prefersReducedMotion();

    if (!this._hovering && !this._dragging) {
      if (this._autoSway && !reduced) {
        this._idlePhase += dt * 0.92;
        this._targetAngle = Math.sin(this._idlePhase) * 0.72;
        this._targetTiltX = Math.cos(this._idlePhase * 0.7) * 0.22;
      } else {
        this._targetAngle = -0.34;
        this._targetTiltX = 0.08;
      }
    }

    const ease = reduced ? 1 : 1 - Math.exp(-13 * dt);
    this._angle += (this._targetAngle - this._angle) * ease;
    this._tiltX += (this._targetTiltX - this._tiltX) * ease;

    this._draw();

    // Update ARIA and dispatch subtle change event on side crossing
    const pct = Math.round(this._angle * 100);
    this._shell.setAttribute('aria-valuenow', String(pct));
    const bucket = this._angle > 0.22 ? 1 : this._angle < -0.22 ? -1 : 0;
    if (bucket !== 0 && bucket !== this._lastEmitBucket && (this._hovering || this._dragging)) {
      this._lastEmitBucket = bucket;
      this.dispatchEvent(new CustomEvent('pg-lenticular-shift', {
        bubbles: true,
        composed: true,
        detail: {
          scene: bucket < 0 ? 'day' : 'night',
          angle: Number((this._angle * 14).toFixed(1))
        }
      }));
    }

    const settled = !this._autoSway
      && !this._hovering
      && !this._dragging
      && Math.abs(this._targetAngle - this._angle) < 0.002
      && Math.abs(this._targetTiltX - this._tiltX) < 0.002;

    if (settled || (reduced && !this._hovering && !this._dragging)) {
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _draw() {
    const ctx = this._ctx;
    const dpr = this._dpr;
    const n = this._lensCount;
    const angle = this._angle;
    const tiltX = this._tiltX;
    const glareMode = this._glareMode;

    // 3D perspective card tilt (-14deg ~ +14deg Y, -5deg ~ +5deg X)
    const rotY = angle * 14;
    const rotX = -tiltX * 5.2;
    this._shell.style.transform = `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
    this._shadow.style.transform = `translate3d(${(-angle * 12).toFixed(2)}px, ${(16 + tiltX * 4).toFixed(2)}px, 0) scale(${(1 - Math.abs(angle) * 0.04).toFixed(3)})`;

    ctx.clearRect(0, 0, CARD_W, CARD_H);
    ctx.save();
    roundRectPath(ctx, 0, 0, CARD_W, CARD_H, CARD_R);
    ctx.clip();

    const pw = CARD_W * dpr;
    const ph = CARD_H * dpr;
    const lensW = CARD_W / n;

    // 1. Per-lenticule prism refraction & interlaced Day/Night splitting
    for (let i = 0; i < n; i += 1) {
      const x0 = i * lensW;
      const w = lensW;
      const u = ((i + 0.5) / n) * 2 - 1; // [-1, 1] across card

      // Progressive parallax ripple across the vertical cylindrical lenslets
      const localView = angle * 1.22 + u * 0.36;
      const mix = smoothstep((localView + 0.62) / 1.24);

      // Subtle cylindrical horizontal refraction parallax shift
      const shiftA = clamp(x0 - angle * 2.4, 0, CARD_W - w);
      const shiftB = clamp(x0 + angle * 2.4, 0, CARD_W - w);

      const srcX_A = clamp(shiftA * dpr, 0, pw - 1);
      const srcX_B = clamp(shiftB * dpr, 0, pw - 1);
      const srcW = Math.min(w * dpr, pw - Math.max(srcX_A, srcX_B));

      if (mix <= 0.01) {
        ctx.drawImage(this._bufA, srcX_A, 0, srcW, ph, x0, 0, w + 0.35, CARD_H);
      } else if (mix >= 0.99) {
        ctx.drawImage(this._bufB, srcX_B, 0, srcW, ph, x0, 0, w + 0.35, CARD_H);
      } else {
        // Draw base poster A for full rib, then refract poster B across the split proportion
        ctx.drawImage(this._bufA, srcX_A, 0, srcW, ph, x0, 0, w + 0.35, CARD_H);

        const splitW = w * mix;
        // Refracted slice of Poster B entering from the left side of the cylindrical lenslet
        ctx.drawImage(
          this._bufB,
          srcX_B,
          0,
          Math.max(1, srcW * mix),
          ph,
          x0,
          0,
          splitW + 0.25,
          CARD_H
        );

        // Subtle optical crossover blend inside the prism rib so transition sparkles naturally
        const crossAlpha = Math.sin(mix * Math.PI) * 0.28;
        if (crossAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = crossAlpha;
          ctx.drawImage(this._bufB, srcX_B, 0, srcW, ph, x0, 0, w + 0.3, CARD_H);
          ctx.restore();
        }
      }
    }

    // 2. Cylindrical micro-lenslet surface ribs (tiled 1-rib procedural acrylic lens texture)
    const ribPxW = Math.max(4, Math.round(lensW * dpr));
    if (this._ribCanvas.width !== ribPxW || this._ribCanvas.height !== 2) {
      this._ribCanvas.width = ribPxW;
      this._ribCanvas.height = 2;
    }
    const rctx = this._ribCanvas.getContext('2d');
    rctx.clearRect(0, 0, ribPxW, 2);

    const ridgePos = clamp(0.5 + angle * 0.26, 0.18, 0.82);
    const ribGrad = rctx.createLinearGradient(0, 0, ribPxW, 0);
    ribGrad.addColorStop(0, 'rgba(8, 12, 24, 0.20)');
    ribGrad.addColorStop(0.12, 'rgba(255, 255, 255, 0.03)');
    ribGrad.addColorStop(clamp(ridgePos - 0.14, 0.14, 0.78), 'rgba(255, 255, 255, 0.04)');
    ribGrad.addColorStop(ridgePos, 'rgba(255, 255, 255, 0.26)');
    ribGrad.addColorStop(clamp(ridgePos + 0.14, 0.22, 0.88), 'rgba(255, 255, 255, 0.03)');
    ribGrad.addColorStop(1, 'rgba(8, 12, 24, 0.17)');
    rctx.fillStyle = ribGrad;
    rctx.fillRect(0, 0, ribPxW, 2);

    ctx.save();
    ctx.scale(lensW / ribPxW, 1);
    const pat = ctx.createPattern(this._ribCanvas, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, n * ribPxW, CARD_H);
    }
    ctx.restore();

    // 3. Sweeping diagonal specular plastic reflection + chromatic prism edge sheen
    const bandCx = CARD_W * 0.5 + angle * 146;
    const bandCy = CARD_H * 0.5 + tiltX * 42;
    const glareIntensity = glareMode === 'subtle' ? 0.45 : glareMode === 'crisp' ? 0.85 : 1.0;

    ctx.save();
    ctx.translate(bandCx, bandCy);
    ctx.rotate(-0.42);

    // Main diagonal glossy plastic specular band
    const spec = ctx.createLinearGradient(-74, 0, 74, 0);
    spec.addColorStop(0, 'rgba(255, 255, 255, 0)');
    spec.addColorStop(0.32, `rgba(255, 255, 255, ${(0.07 * glareIntensity).toFixed(3)})`);
    spec.addColorStop(0.49, `rgba(255, 255, 255, ${(0.34 * glareIntensity).toFixed(3)})`);
    spec.addColorStop(0.55, `rgba(255, 255, 255, ${(0.12 * glareIntensity).toFixed(3)})`);
    spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spec;
    ctx.fillRect(-90, -240, 180, 480);

    // Secondary chromatic prism diffraction fringe
    if (glareMode === 'prism') {
      const prism = ctx.createLinearGradient(-110, 0, 110, 0);
      prism.addColorStop(0, 'rgba(245, 158, 11, 0)');
      prism.addColorStop(0.28, 'rgba(251, 191, 36, 0.14)');
      prism.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
      prism.addColorStop(0.72, 'rgba(34, 211, 238, 0.16)');
      prism.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = prism;
      ctx.fillRect(-120, -240, 240, 480);
    }
    ctx.restore();

    // 4. Subtle top edge gloss lip
    const topLip = ctx.createLinearGradient(0, 0, 0, 28);
    topLip.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    topLip.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topLip;
    ctx.fillRect(0, 0, CARD_W, 28);

    ctx.restore();
  }
}

if (!customElements.get('pg-3d-lenticular-card')) {
  customElements.define('pg-3d-lenticular-card', Pg3dLenticularCard);
}
