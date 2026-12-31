const STAGE_W = 288;
const STAGE_H = 174;
const PILL_CX = 144;
const PILL_CY = 84;
const HOLD_DELAY_MS = 260;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function formatNumber(n) {
  return Math.max(0, Math.round(n)).toLocaleString('en-US');
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 288px;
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
      width: 288px;
      max-width: 100%;
      height: 174px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .fx-canvas {
      position: absolute;
      inset: 0;
      width: 288px;
      height: 174px;
      pointer-events: none;
      z-index: 6;
    }

    /* Floating SUPER +10 celebration badge */
    .super-badge {
      position: absolute;
      top: 22px;
      left: 50%;
      transform: translate3d(-50%, 10px, 0) scale(0.8);
      height: 22px;
      padding: 0 9px;
      border-radius: 999px;
      background: linear-gradient(105deg, #F59E0B 0%, #F43F5E 100%);
      color: #FFFFFF;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      box-shadow:
        0 8px 18px -4px rgba(244, 63, 94, 0.48),
        inset 0 1px 0 rgba(255, 255, 255, 0.42);
      display: inline-flex;
      align-items: center;
      gap: 4px;
      opacity: 0;
      pointer-events: none;
      z-index: 7;
      white-space: nowrap;
    }

    .super-badge.is-burst {
      animation: super-float 1280ms cubic-bezier(0.22, 1.25, 0.36, 1) forwards;
    }

    @keyframes super-float {
      0% { opacity: 0; transform: translate3d(-50%, 14px, 0) scale(0.72); }
      18% { opacity: 1; transform: translate3d(-50%, -4px, 0) scale(1.06); }
      32% { opacity: 1; transform: translate3d(-50%, -2px, 0) scale(1); }
      74% { opacity: 1; transform: translate3d(-50%, -8px, 0) scale(1); }
      100% { opacity: 0; transform: translate3d(-50%, -18px, 0) scale(0.94); }
    }

    /* Pill + outer charging halo assembly */
    .pill-shell {
      position: relative;
      width: 164px;
      height: 62px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: -6px;
      will-change: transform;
      z-index: 4;
    }

    .charge-aura {
      position: absolute;
      inset: 2px;
      border-radius: 999px;
      background: radial-gradient(ellipse at center, rgba(245, 158, 11, 0.36) 0%, rgba(244, 63, 94, 0.24) 55%, transparent 78%);
      filter: blur(12px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 160ms ease;
    }

    .charge-svg {
      position: absolute;
      inset: 0;
      width: 164px;
      height: 62px;
      pointer-events: none;
      overflow: visible;
      z-index: 5;
    }

    .charge-track {
      fill: none;
      stroke: var(--pg-slp-ring-track, rgba(244, 63, 94, 0.14));
      stroke-width: 2.6;
      opacity: 0;
      transition: opacity 140ms ease;
    }

    .charge-progress {
      fill: none;
      stroke: url(#pg-slp-grad);
      stroke-width: 3.1;
      stroke-linecap: round;
      opacity: 0;
      filter: drop-shadow(0 0 4px rgba(245, 158, 11, 0.55));
      transition: opacity 140ms ease;
    }

    .pill-shell.is-charging .charge-track,
    .pill-shell.is-charging .charge-progress {
      opacity: 1;
    }

    .like-btn {
      position: relative;
      appearance: none;
      width: 156px;
      height: 54px;
      padding: 0 20px;
      border-radius: 999px;
      border: 1px solid var(--pg-slp-border, rgba(23, 23, 23, 0.095));
      background: var(--pg-slp-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F2 100%));
      color: var(--pg-slp-ink, #171717);
      box-shadow:
        inset 0 1.5px 0 var(--pg-slp-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-slp-bot, rgba(23, 23, 23, 0.04)),
        0 14px 28px -14px var(--pg-slp-shadow, rgba(15, 23, 42, 0.20)),
        0 3px 8px -3px var(--pg-slp-shadow-sm, rgba(15, 23, 42, 0.09));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 11px;
      cursor: pointer;
      touch-action: none;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition:
        border-color 180ms ease,
        box-shadow 180ms ease,
        transform 150ms cubic-bezier(0.22, 1.35, 0.36, 1);
      z-index: 3;
    }

    .like-btn:hover {
      border-color: var(--pg-slp-border-hover, rgba(244, 63, 94, 0.34));
    }

    .like-btn.is-liked {
      border-color: var(--pg-slp-liked-border, rgba(244, 63, 94, 0.28));
      box-shadow:
        inset 0 1.5px 0 var(--pg-slp-spec, rgba(255, 255, 255, 0.96)),
        0 14px 28px -12px rgba(244, 63, 94, 0.24),
        0 3px 8px -3px var(--pg-slp-shadow-sm, rgba(15, 23, 42, 0.08));
    }

    .like-btn.is-pressed {
      transform: scale(0.955);
    }

    .like-btn.is-popping {
      animation: pill-pop 340ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    @keyframes pill-pop {
      0% { transform: scale(0.95); }
      42% { transform: scale(1.08); }
      72% { transform: scale(0.985); }
      100% { transform: scale(1); }
    }

    .like-btn:focus-visible {
      box-shadow:
        0 0 0 2.5px #F43F5E,
        0 14px 28px -14px var(--pg-slp-shadow, rgba(15, 23, 42, 0.20));
    }

    .heart-wrap {
      width: 23px;
      height: 23px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      will-change: transform;
      transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .heart-svg {
      width: 22px;
      height: 22px;
      overflow: visible;
      color: var(--pg-slp-heart-idle, #B8B5AE);
      transition: color 180ms ease, filter 180ms ease;
    }

    .like-btn.is-liked .heart-svg {
      color: #F43F5E;
      filter: drop-shadow(0 2px 6px rgba(244, 63, 94, 0.34));
    }

    .pill-shell.is-charging .heart-svg {
      color: #F43F5E;
      filter: drop-shadow(0 0 9px rgba(245, 158, 11, 0.56));
    }

    .heart-wrap.is-tap-pop {
      animation: heart-pop 340ms cubic-bezier(0.22, 1.55, 0.36, 1);
    }

    @keyframes heart-pop {
      0% { transform: scale(0.86); }
      45% { transform: scale(1.36); }
      75% { transform: scale(0.94); }
      100% { transform: scale(1); }
    }

    /* Vertical rolling odometer counter */
    .counter {
      display: inline-flex;
      align-items: center;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 16.5px;
      font-weight: 760;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      height: 20px;
      overflow: hidden;
      color: var(--pg-slp-ink, #171717);
    }

    .like-btn.is-liked .counter {
      color: var(--pg-slp-liked-ink, #171717);
    }

    .digit-col {
      display: inline-flex;
      flex-direction: column;
      height: 20px;
      overflow: hidden;
      position: relative;
    }

    .digit-cell {
      height: 20px;
      line-height: 20px;
      display: block;
      text-align: center;
    }

    .digit-col.is-rolling .digit-track {
      animation: roll-up 260ms cubic-bezier(0.22, 1.22, 0.36, 1) forwards;
    }

    @keyframes roll-up {
      from { transform: translateY(0); }
      to { transform: translateY(-20px); }
    }

    .hint {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 550;
      letter-spacing: 0.02em;
      color: var(--pg-slp-muted, #8A8780);
      white-space: nowrap;
      pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .like-btn.is-popping,
      .heart-wrap.is-tap-pop,
      .super-badge.is-burst,
      .digit-col.is-rolling .digit-track {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <canvas class="fx-canvas" id="fx-canvas" aria-hidden="true"></canvas>

    <div class="super-badge" id="super-badge" role="status" aria-live="polite">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z"/>
      </svg>
      <span>SUPER +10</span>
    </div>

    <div class="pill-shell" id="pill-shell">
      <div class="charge-aura" id="charge-aura" aria-hidden="true"></div>

      <svg class="charge-svg" viewBox="0 0 164 62" aria-hidden="true">
        <defs>
          <linearGradient id="pg-slp-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#F59E0B"/>
            <stop offset="55%" stop-color="#FB7185"/>
            <stop offset="100%" stop-color="#F43F5E"/>
          </linearGradient>
        </defs>
        <rect class="charge-track" x="2.5" y="2.5" width="159" height="57" rx="28.5"/>
        <rect class="charge-progress" id="charge-rect" x="2.5" y="2.5" width="159" height="57" rx="28.5"/>
      </svg>

      <button type="button" class="like-btn" id="like-btn" aria-label="Like button. Tap to like or hold to super-like">
        <span class="heart-wrap" id="heart-wrap">
          <svg class="heart-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 21.15l-1.42-1.3C5.4 15.16 2 12.08 2 8.32 2 5.26 4.42 2.9 7.45 2.9c1.74 0 3.41.81 4.55 2.09C13.14 3.71 14.81 2.9 16.55 2.9 19.58 2.9 22 5.26 22 8.32c0 3.76-3.4 6.84-8.58 11.54L12 21.15z"/>
          </svg>
        </span>
        <span class="counter" id="counter" aria-live="polite"></span>
      </button>
    </div>

    <div class="hint">Tap to like · Hold to super-like</div>
  </div>
`;

export class PgChargeableSuperLikePill extends HTMLElement {
  static get observedAttributes() {
    return ['count', 'charge-ms'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._canvas = this.shadowRoot.getElementById('fx-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._shell = this.shadowRoot.getElementById('pill-shell');
    this._aura = this.shadowRoot.getElementById('charge-aura');
    this._chargeRect = this.shadowRoot.getElementById('charge-rect');
    this._btn = this.shadowRoot.getElementById('like-btn');
    this._heartWrap = this.shadowRoot.getElementById('heart-wrap');
    this._counter = this.shadowRoot.getElementById('counter');
    this._superBadge = this.shadowRoot.getElementById('super-badge');

    this._dpr = 2;
    this._perimeter = 384;
    this._count = 1284;
    this._liked = false;

    this._holding = false;
    this._holdStart = 0;
    this._charge = 0; // 0..1
    this._superFired = false;
    this._particles = [];
    this._rings = [];

    this._raf = 0;
    this._lastTs = 0;
    this._popTimers = [];

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._initPerimeter();
    this._syncFromAttributes();
    this._renderCounter(formatNumber(this._count), null);

    this._btn.addEventListener('pointerdown', this._onPointerDown);
    this._btn.addEventListener('keydown', this._onKeyDown);
    this._btn.addEventListener('keyup', this._onKeyUp);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._clearTimers();
    this._btn.removeEventListener('pointerdown', this._onPointerDown);
    this._btn.removeEventListener('keydown', this._onKeyDown);
    this._btn.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'count') {
      const parsed = parseInt(newVal, 10);
      if (Number.isFinite(parsed) && parsed !== this._count) {
        const prev = formatNumber(this._count);
        this._count = clamp(parsed, 0, 999999);
        this._renderCounter(formatNumber(this._count), prev);
      }
    }
  }

  get _chargeDurationMs() {
    const raw = parseInt(this.getAttribute('charge-ms'), 10);
    return Number.isFinite(raw) ? clamp(raw, 500, 1800) : 920;
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _clearTimers() {
    for (const id of this._popTimers) clearTimeout(id);
    this._popTimers = [];
  }

  _syncFromAttributes() {
    const raw = parseInt(this.getAttribute('count'), 10);
    if (Number.isFinite(raw)) {
      this._count = clamp(raw, 0, 999999);
    }
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(STAGE_W * dpr);
    this._canvas.height = Math.round(STAGE_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _initPerimeter() {
    try {
      const len = this._chargeRect.getTotalLength();
      if (Number.isFinite(len) && len > 10) {
        this._perimeter = len;
      }
    } catch {
      this._perimeter = 384;
    }
    this._chargeRect.style.strokeDasharray = `${this._perimeter.toFixed(2)}`;
    this._chargeRect.style.strokeDashoffset = `${this._perimeter.toFixed(2)}`;
  }

  reset() {
    this._clearTimers();
    this._holding = false;
    this._charge = 0;
    this._superFired = false;
    this._liked = false;
    this._particles = [];
    this._rings = [];
    const base = parseInt(this.getAttribute('count'), 10);
    this._count = Number.isFinite(base) ? clamp(base, 0, 999999) : 1284;
    this._btn.classList.remove('is-liked', 'is-pressed', 'is-popping');
    this._shell.classList.remove('is-charging');
    this._shell.style.transform = '';
    this._heartWrap.style.transform = '';
    this._aura.style.opacity = '0';
    this._superBadge.classList.remove('is-burst');
    this._chargeRect.style.strokeDashoffset = `${this._perimeter.toFixed(2)}`;
    this._renderCounter(formatNumber(this._count), null);
    this._ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  }

  triggerSuperLike() {
    this._holding = false;
    this._charge = 0;
    this._superFired = false;
    this._fireSuperBurst();
  }

  _renderCounter(nextStr, prevStr) {
    this._counter.textContent = '';
    const reduced = this._prefersReducedMotion();

    for (let i = 0; i < nextStr.length; i += 1) {
      const ch = nextStr[i];
      const prevCh = prevStr && prevStr.length === nextStr.length ? prevStr[i] : null;
      const col = document.createElement('span');
      col.className = 'digit-col';

      if (prevCh !== null && prevCh !== ch && !reduced && /[0-9]/.test(ch)) {
        col.classList.add('is-rolling');
        const track = document.createElement('span');
        track.className = 'digit-track';
        const oldEl = document.createElement('span');
        oldEl.className = 'digit-cell';
        oldEl.textContent = prevCh;
        const newEl = document.createElement('span');
        newEl.className = 'digit-cell';
        newEl.textContent = ch;
        track.append(oldEl, newEl);
        col.append(track);
      } else {
        const cell = document.createElement('span');
        cell.className = 'digit-cell';
        cell.textContent = ch;
        col.append(cell);
      }

      this._counter.append(col);
    }
  }

  _incrementCount(delta) {
    const prevStr = formatNumber(this._count);
    this._count += delta;
    this._renderCounter(formatNumber(this._count), prevStr);
  }

  _onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();

    this._holding = true;
    this._superFired = false;
    this._holdStart = performance.now();
    this._btn.classList.add('is-pressed');

    try {
      this._btn.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this._startLoop();
  }

  _onPointerUp(event) {
    if (!this._holding) return;
    event.stopPropagation();
    this._holding = false;
    this._btn.classList.remove('is-pressed');

    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    if (!this._superFired) {
      this._fireTapLike();
    }

    this._shell.classList.remove('is-charging');
    this._shell.style.transform = '';
    this._heartWrap.style.transform = '';
    this._aura.style.opacity = '0';
    this._startLoop();
  }

  _onKeyDown(event) {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat && !this._holding) {
      event.preventDefault();
      this._holding = true;
      this._superFired = false;
      this._holdStart = performance.now();
      this._btn.classList.add('is-pressed');
      this._startLoop();
    }
  }

  _onKeyUp(event) {
    if ((event.key === ' ' || event.key === 'Enter') && this._holding) {
      event.preventDefault();
      this._holding = false;
      this._btn.classList.remove('is-pressed');
      if (!this._superFired) {
        this._fireTapLike();
      }
      this._shell.classList.remove('is-charging');
      this._shell.style.transform = '';
      this._heartWrap.style.transform = '';
      this._aura.style.opacity = '0';
      this._startLoop();
    }
  }

  _fireTapLike() {
    this._liked = true;
    this._btn.classList.add('is-liked');
    this._incrementCount(1);

    if (!this._prefersReducedMotion()) {
      this._heartWrap.classList.remove('is-tap-pop');
      void this._heartWrap.offsetWidth;
      this._heartWrap.classList.add('is-tap-pop');
      const id = setTimeout(() => this._heartWrap.classList.remove('is-tap-pop'), 360);
      this._popTimers.push(id);
      this._spawnParticles(10, false);
    }

    this.dispatchEvent(new CustomEvent('pg-like', {
      bubbles: true,
      composed: true,
      detail: { mode: 'tap', delta: 1, count: this._count }
    }));
  }

  _fireSuperBurst() {
    this._superFired = true;
    this._holding = false;
    this._liked = true;
    this._charge = 0;

    this._btn.classList.remove('is-pressed');
    this._btn.classList.add('is-liked');
    this._shell.classList.remove('is-charging');
    this._shell.style.transform = '';
    this._heartWrap.style.transform = '';
    this._aura.style.opacity = '0';
    this._chargeRect.style.strokeDashoffset = `${this._perimeter.toFixed(2)}`;

    this._incrementCount(10);

    if (!this._prefersReducedMotion()) {
      this._btn.classList.remove('is-popping');
      void this._btn.offsetWidth;
      this._btn.classList.add('is-popping');

      this._superBadge.classList.remove('is-burst');
      void this._superBadge.offsetWidth;
      this._superBadge.classList.add('is-burst');

      this._popTimers.push(setTimeout(() => this._btn.classList.remove('is-popping'), 360));
      this._spawnParticles(28, true);
      this._rings.push({ r: 34, maxR: 98, alpha: 0.72, color: '#F59E0B' });
      this._rings.push({ r: 28, maxR: 82, alpha: 0.56, color: '#F43F5E' });
      this._startLoop();
    } else {
      this._superBadge.style.opacity = '1';
      this._popTimers.push(setTimeout(() => { this._superBadge.style.opacity = '0'; }, 1000));
    }

    this.dispatchEvent(new CustomEvent('pg-super-like', {
      bubbles: true,
      composed: true,
      detail: { mode: 'super', delta: 10, count: this._count }
    }));
  }

  _spawnParticles(count, isSuper) {
    const palette = isSuper
      ? ['#F59E0B', '#FBBF24', '#F43F5E', '#FB7185', '#FDE68A']
      : ['#F43F5E', '#FB7185', '#FDA4AF', '#F59E0B'];

    for (let i = 0; i < count; i += 1) {
      const baseAngle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.34;
      // Distribute origin slightly along the pill perimeter so particles frame the pill naturally
      const ox = PILL_CX + Math.cos(baseAngle) * (isSuper ? 56 : 44);
      const oy = PILL_CY + Math.sin(baseAngle) * (isSuper ? 22 : 18);
      const speed = isSuper ? 95 + Math.random() * 115 : 58 + Math.random() * 52;
      const shapes = isSuper ? ['star', 'diamond', 'dot', 'dash'] : ['dot', 'diamond', 'dash'];

      this._particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed - (isSuper ? 14 : 6),
        size: isSuper ? 2.8 + Math.random() * 2.8 : 2.0 + Math.random() * 1.6,
        rot: baseAngle,
        vrot: (Math.random() - 0.5) * 7,
        color: palette[i % palette.length],
        shape: shapes[i % shapes.length],
        life: 0,
        maxLife: isSuper ? 0.62 + Math.random() * 0.28 : 0.42 + Math.random() * 0.16
      });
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

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    let needMore = false;

    // 1. Update charging halo, trembling intensity & swelling heart
    if (this._holding && !this._superFired) {
      const elapsed = now - this._holdStart;
      if (elapsed >= HOLD_DELAY_MS) {
        const dur = this._chargeDurationMs;
        this._charge = clamp((elapsed - HOLD_DELAY_MS) / dur, 0, 1);
        this._shell.classList.add('is-charging');

        const offset = this._perimeter * (1 - this._charge);
        this._chargeRect.style.strokeDashoffset = `${offset.toFixed(2)}`;
        this._aura.style.opacity = `${(0.18 + this._charge * 0.72).toFixed(3)}`;

        // Accelerating physical tremor + expanding heart energy
        if (!this._prefersReducedMotion()) {
          const amp = 0.45 + this._charge * this._charge * 2.35;
          const tx = Math.sin(now * 0.068) * amp;
          const ty = Math.cos(now * 0.082) * amp * 0.7;
          this._shell.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
          const heartScale = 1 + this._charge * 0.36;
          this._heartWrap.style.transform = `scale(${heartScale.toFixed(3)})`;
        }

        if (this._charge >= 1) {
          this._fireSuperBurst();
        }
      }
      needMore = true;
    } else if (this._charge > 0) {
      // Smoothly retract unfinished charge halo on early release
      this._charge = Math.max(0, this._charge - dt * 4.5);
      const offset = this._perimeter * (1 - this._charge);
      this._chargeRect.style.strokeDashoffset = `${offset.toFixed(2)}`;
      if (this._charge > 0.001) {
        this._shell.classList.add('is-charging');
        needMore = true;
      } else {
        this._shell.classList.remove('is-charging');
      }
    }

    // 2. Step & render Canvas 2D geometric particles + rings
    const ctx = this._ctx;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    for (let i = this._rings.length - 1; i >= 0; i -= 1) {
      const ring = this._rings[i];
      ring.r += (ring.maxR - ring.r) * (1 - Math.exp(-8.5 * dt));
      ring.alpha -= dt * 1.45;
      if (ring.alpha <= 0.01) {
        this._rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = clamp(ring.alpha, 0, 1);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(PILL_CX, PILL_CY, ring.r * 1.25, ring.r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      needMore = true;
    }

    for (let i = this._particles.length - 1; i >= 0; i -= 1) {
      const p = this._particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this._particles.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-3.4 * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + 88 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      const t = p.life / p.maxLife;
      const alpha = t < 0.2 ? t / 0.2 : Math.pow(1 - (t - 0.2) / 0.8, 1.5);
      const s = p.size * (1 - t * 0.45);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        ctx.beginPath();
        for (let k = 0; k < 8; k += 1) {
          const rad = k % 2 === 0 ? s * 1.45 : s * 0.45;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.2);
        ctx.lineTo(s * 0.85, 0);
        ctx.lineTo(0, s * 1.2);
        ctx.lineTo(-s * 0.85, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'dash') {
        ctx.beginPath();
        ctx.roundRect(-s * 1.3, -s * 0.34, s * 2.6, s * 0.68, s * 0.34);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.82, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      needMore = true;
    }

    if (needMore) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }
}

if (!customElements.get('pg-chargeable-super-like-pill')) {
  customElements.define('pg-chargeable-super-like-pill', PgChargeableSuperLikePill);
}
