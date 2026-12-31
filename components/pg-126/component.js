const CARD_W = 272;
const CARD_H = 204;

const INITIAL_FEED = [
  { id: 1, title: 'Design tokens synced', time: '2m', color: '#2563EB' },
  { id: 2, title: 'Sprint 14 shipped', time: '14m', color: '#10B981' },
  { id: 3, title: 'Canvas DPR audit', time: '1h', color: '#F59E0B' }
];

const FRESH_POOL = [
  { title: 'Build #412 passed', color: '#10B981' },
  { title: 'Motion curve updated', color: '#2563EB' },
  { title: 'PR #89 merged to main', color: '#7C3AED' },
  { title: 'Latency dropped −28ms', color: '#F43F5E' },
  { title: 'Release notes live', color: '#F59E0B' }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 272px;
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

    .card {
      position: relative;
      width: 272px;
      height: 204px;
      border-radius: 22px;
      overflow: hidden;
      background: var(--pg-ptr-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-ptr-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-ptr-spec, rgba(255, 255, 255, 0.96)),
        0 18px 34px -16px var(--pg-ptr-shadow, rgba(15, 23, 42, 0.16)),
        0 3px 10px -4px var(--pg-ptr-shadow-sm, rgba(15, 23, 42, 0.08));
      touch-action: none;
    }

    /* Top elastic jelly Bézier membrane */
    .jelly-svg {
      position: absolute;
      top: 0;
      left: 0;
      width: 272px;
      height: 112px;
      pointer-events: none;
      z-index: 2;
      overflow: visible;
    }

    .jelly-fill {
      fill: var(--pg-ptr-well, #EDF2FE);
    }

    .jelly-rim {
      fill: none;
      stroke: var(--pg-ptr-well-rim, rgba(37, 99, 235, 0.18));
      stroke-width: 1;
    }

    /* Top bar hint & demo replay button */
    .top-bar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 34px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 5;
      pointer-events: none;
    }

    .hint-text {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      color: var(--pg-ptr-hint, #9A9892);
      transition: opacity 160ms ease, color 160ms ease;
    }

    .hint-text.is-ready {
      color: #2563EB;
    }

    .hint-text.is-done {
      color: #10B981;
    }

    .demo-btn {
      pointer-events: auto;
      position: absolute;
      top: 8px;
      right: 9px;
      appearance: none;
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-ptr-btn-border, rgba(23, 23, 23, 0.10));
      background: var(--pg-ptr-btn-bg, rgba(255, 255, 255, 0.85));
      color: var(--pg-ptr-btn-fg, #525252);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      transition:
        background-color 150ms ease,
        color 150ms ease,
        border-color 150ms ease,
        transform 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .demo-btn:hover {
      background: #2563EB;
      border-color: #2563EB;
      color: #FFFFFF;
    }

    .demo-btn:active {
      transform: scale(0.9) rotate(-25deg);
    }

    .demo-btn:focus-visible {
      outline: 2px solid #2563EB;
      outline-offset: 2px;
    }

    /* Floating pull-ring / spinner / check badge inside jelly arc */
    .indicator {
      position: absolute;
      left: 50%;
      top: 8px;
      transform: translate(-50%, -28px) scale(0.75);
      height: 28px;
      min-width: 28px;
      padding: 0 7px;
      border-radius: 999px;
      background: var(--pg-ptr-pill-bg, #FFFFFF);
      border: 1px solid var(--pg-ptr-pill-border, rgba(37, 99, 235, 0.24));
      box-shadow:
        0 6px 16px -4px rgba(37, 99, 235, 0.22),
        0 1.5px 4px rgba(15, 23, 42, 0.08);
      color: #2563EB;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      opacity: 0;
      pointer-events: none;
      z-index: 4;
      will-change: transform, opacity;
      transition:
        background-color 180ms ease,
        border-color 180ms ease,
        color 180ms ease,
        box-shadow 180ms ease;
    }

    .indicator.is-armed {
      background: #2563EB;
      border-color: #2563EB;
      color: #FFFFFF;
      box-shadow:
        0 8px 20px -4px rgba(37, 99, 235, 0.48),
        0 0 0 3px rgba(37, 99, 235, 0.16);
    }

    .indicator.is-done {
      background: #10B981;
      border-color: #10B981;
      color: #FFFFFF;
      box-shadow:
        0 8px 18px -4px rgba(16, 185, 129, 0.44),
        0 0 0 3px rgba(16, 185, 129, 0.16);
    }

    .ind-icon {
      width: 14px;
      height: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }

    .ind-icon svg {
      display: block;
      width: 14px;
      height: 14px;
    }

    .ind-label {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      display: none;
    }

    .indicator.is-armed .ind-label,
    .indicator.is-done .ind-label {
      display: inline;
    }

    .svg-arrow,
    .svg-spin,
    .svg-check {
      display: none;
    }

    .indicator[data-icon="arrow"] .svg-arrow { display: block; }
    .indicator[data-icon="spin"] .svg-spin { display: block; animation: spin-loop 680ms linear infinite; }
    .indicator[data-icon="check"] .svg-check { display: block; }

    .svg-check path {
      stroke-dasharray: 24;
      stroke-dashoffset: 0;
      animation: check-draw 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes spin-loop {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes check-draw {
      from { stroke-dashoffset: 24; }
      to { stroke-dashoffset: 0; }
    }

    /* Interactive feed viewport */
    .feed-viewport {
      position: absolute;
      inset: 32px 0 0;
      padding: 2px 12px 10px;
      cursor: grab;
      z-index: 3;
      will-change: transform;
      outline: none;
    }

    .feed-viewport.is-dragging {
      cursor: grabbing;
    }

    .feed-viewport:focus-visible {
      box-shadow: inset 0 0 0 2px #2563EB;
      border-radius: 0 0 22px 22px;
    }

    .feed-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .feed-item {
      height: 48px;
      padding: 0 11px;
      border-radius: 13px;
      background: var(--pg-ptr-row-bg, #F5F4F0);
      border: 1px solid var(--pg-ptr-row-border, rgba(23, 23, 23, 0.055));
      display: flex;
      align-items: center;
      gap: 10px;
      transform-origin: top center;
    }

    .feed-item.is-entering {
      animation: row-slide-in 420ms cubic-bezier(0.22, 1.28, 0.36, 1) both;
    }

    .feed-item.is-shifting {
      animation: row-shift 380ms cubic-bezier(0.22, 1.18, 0.36, 1) both;
    }

    @keyframes row-slide-in {
      0% {
        opacity: 0;
        transform: translateY(-18px) scale(0.95);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes row-shift {
      0% {
        transform: translateY(-12px);
      }
      100% {
        transform: translateY(0);
      }
    }

    .avatar-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex: 0 0 auto;
      box-shadow: 0 0 0 3.5px var(--dot-halo, rgba(37, 99, 235, 0.14));
    }

    .item-main {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .item-title {
      font-size: 12px;
      font-weight: 620;
      color: var(--pg-ptr-ink, #171717);
      letter-spacing: -0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-sub {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      color: var(--pg-ptr-muted, #787671);
      letter-spacing: 0.01em;
    }

    .item-time {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 600;
      color: var(--pg-ptr-muted, #8A8780);
      font-variant-numeric: tabular-nums;
      flex: 0 0 auto;
    }

    .item-time.is-fresh {
      color: #10B981;
      font-weight: 700;
    }

    @media (prefers-reduced-motion: reduce) {
      .svg-spin,
      .svg-check path,
      .feed-item.is-entering,
      .feed-item.is-shifting {
        animation: none !important;
      }
    }
  </style>

  <div class="card" id="card">
    <svg class="jelly-svg" viewBox="0 0 272 112" preserveAspectRatio="none" aria-hidden="true">
      <path class="jelly-fill" id="jelly-fill" d="M 0 0 L 272 0 L 272 0 Q 136 0 0 0 Z"/>
      <path class="jelly-rim" id="jelly-rim" d="M 0 0 Q 136 0 272 0"/>
    </svg>

    <div class="top-bar">
      <span class="hint-text" id="hint-text">Pull down to refresh</span>
      <button type="button" class="demo-btn" id="demo-btn" aria-label="Simulate pull to refresh">
        <svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-2.64-6.36"/>
          <polyline points="21 3 21 9 15 9"/>
        </svg>
      </button>
    </div>

    <div class="indicator" id="indicator" data-icon="arrow" aria-live="polite">
      <span class="ind-icon">
        <svg class="svg-arrow" id="arrow-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <polyline points="18 13 12 19 6 13"/>
        </svg>
        <svg class="svg-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="8.5" stroke-opacity="0.22"/>
          <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"/>
        </svg>
        <svg class="svg-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 13l4.2 4.2L19 7.5"/>
        </svg>
      </span>
      <span class="ind-label" id="ind-label">Release</span>
    </div>

    <div class="feed-viewport drag-handle" id="feed-viewport" tabindex="0" role="region" aria-label="Pull down to refresh feed">
      <div class="feed-list" id="feed-list"></div>
    </div>
  </div>
`;

export class PgElasticPullToRefresh extends HTMLElement {
  static get observedAttributes() {
    return ['threshold', 'elasticity'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.getElementById('card');
    this._jellyFill = this.shadowRoot.getElementById('jelly-fill');
    this._jellyRim = this.shadowRoot.getElementById('jelly-rim');
    this._hintText = this.shadowRoot.getElementById('hint-text');
    this._demoBtn = this.shadowRoot.getElementById('demo-btn');
    this._indicator = this.shadowRoot.getElementById('indicator');
    this._arrowSvg = this.shadowRoot.getElementById('arrow-svg');
    this._indLabel = this.shadowRoot.getElementById('ind-label');
    this._viewport = this.shadowRoot.getElementById('feed-viewport');
    this._feedList = this.shadowRoot.getElementById('feed-list');

    this._items = INITIAL_FEED.map((it) => ({ ...it }));
    this._freshCursor = 0;

    // Physics state
    this._phase = 'idle'; // 'idle' | 'pulling' | 'demo-pull' | 'loading' | 'done'
    this._pullY = 0;
    this._targetPullY = 0;
    this._velY = 0;
    this._jellyCurve = 0;
    this._velCurve = 0;
    this._anchorX = CARD_W * 0.5;
    this._targetAnchorX = CARD_W * 0.5;

    this._dragging = false;
    this._startClientY = 0;
    this._scaleY = 1;
    this._scaleX = 1;
    this._demoT = 0;

    this._raf = 0;
    this._lastTs = 0;
    this._timers = [];

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onDemoClick = this._onDemoClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._renderFeed(false);
    this._applyVisuals();
    this._viewport.addEventListener('pointerdown', this._onPointerDown);
    this._viewport.addEventListener('keydown', this._onKeyDown);
    this._demoBtn.addEventListener('click', this._onDemoClick);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._clearTimers();
    this._viewport.removeEventListener('pointerdown', this._onPointerDown);
    this._viewport.removeEventListener('keydown', this._onKeyDown);
    this._demoBtn.removeEventListener('click', this._onDemoClick);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback() {
    // Attributes read live during pull physics
  }

  get _threshold() {
    const raw = parseFloat(this.getAttribute('threshold'));
    return Number.isFinite(raw) ? clamp(raw, 44, 78) : 58;
  }

  get _springConfig() {
    const mode = this.getAttribute('elasticity');
    if (mode === 'soft') return { k: 220, c: 15.5, jk: 270, jc: 12.5 };
    if (mode === 'crisp') return { k: 380, c: 23.5, jk: 420, jc: 19 };
    return { k: 310, c: 17.5, jk: 350, jc: 13.5 };
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
  }

  _schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    this._timers.push(id);
    return id;
  }

  reset() {
    this._clearTimers();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._dragging = false;
    this._viewport.classList.remove('is-dragging');
    this._phase = 'idle';
    this._pullY = 0;
    this._targetPullY = 0;
    this._velY = 0;
    this._jellyCurve = 0;
    this._velCurve = 0;
    this._anchorX = CARD_W * 0.5;
    this._targetAnchorX = CARD_W * 0.5;
    this._items = INITIAL_FEED.map((it) => ({ ...it }));
    this._freshCursor = 0;
    this._renderFeed(false);
    this._applyVisuals();
  }

  playDemo() {
    if (this._phase === 'loading' || this._phase === 'demo-pull') return;
    this._clearTimers();
    this._dragging = false;
    this._viewport.classList.remove('is-dragging');

    if (this._prefersReducedMotion()) {
      this._beginRefresh();
      return;
    }

    this._phase = 'demo-pull';
    this._demoT = 0;
    this._anchorX = CARD_W * 0.5;
    this._targetAnchorX = CARD_W * 0.52;
    this._startLoop();
  }

  _onDemoClick(event) {
    event.stopPropagation();
    this.playDemo();
  }

  _onKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.playDemo();
    }
  }

  _onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (this._phase === 'loading' || this._phase === 'done') return;

    event.stopPropagation();
    this._clearTimers();

    const rect = this._card.getBoundingClientRect();
    this._scaleX = rect.width ? CARD_W / rect.width : 1;
    this._scaleY = rect.height ? CARD_H / rect.height : 1;

    this._dragging = true;
    this._phase = 'pulling';
    this._startClientY = event.clientY;
    this._velY = 0;
    this._velCurve = 0;
    this._targetAnchorX = clamp((event.clientX - rect.left) * this._scaleX, 52, CARD_W - 52);
    this._viewport.classList.add('is-dragging');

    try {
      this._viewport.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this._startLoop();
  }

  _onPointerMove(event) {
    if (!this._dragging) return;
    const rect = this._card.getBoundingClientRect();
    const rawDy = Math.max(0, (event.clientY - this._startClientY) * this._scaleY);
    const thresh = this._threshold;

    // Tactile rubber-band resistance past threshold
    const damped = rawDy <= thresh
      ? rawDy * 0.82
      : thresh * 0.82 + Math.log1p((rawDy - thresh) * 0.045) * 34;

    this._targetPullY = clamp(damped, 0, 96);
    this._targetAnchorX = clamp((event.clientX - rect.left) * this._scaleX, 48, CARD_W - 48);

    if (this._prefersReducedMotion()) {
      this._pullY = this._targetPullY;
      this._jellyCurve = this._targetPullY * 0.55;
      this._anchorX = this._targetAnchorX;
      this._applyVisuals();
    }
  }

  _onPointerUp(event) {
    if (!this._dragging) return;
    event.stopPropagation();
    this._dragging = false;
    this._viewport.classList.remove('is-dragging');

    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    if (this._pullY >= this._threshold * 0.78) {
      this._beginRefresh();
    } else {
      this._phase = 'idle';
      this._targetPullY = 0;
      this._targetAnchorX = CARD_W * 0.5;
      this._startLoop();
    }
  }

  _beginRefresh() {
    this._phase = 'loading';
    this._targetPullY = 42;
    this._targetAnchorX = CARD_W * 0.5;
    // Inject crisp elastic rebound impulse on jelly arc ("boing!")
    this._velCurve = -420;
    this._startLoop();

    this.dispatchEvent(new CustomEvent('pg-refresh-start', {
      bubbles: true,
      composed: true,
      detail: { phase: 'loading' }
    }));

    this._schedule(() => {
      this._phase = 'done';
      this._insertFreshItem();
      this._applyVisuals();

      this.dispatchEvent(new CustomEvent('pg-refresh-complete', {
        bubbles: true,
        composed: true,
        detail: {
          latestTitle: this._items[0].title,
          count: this._freshCursor
        }
      }));

      this._schedule(() => {
        this._phase = 'idle';
        this._targetPullY = 0;
        this._startLoop();
      }, 680);
    }, 850);
  }

  _insertFreshItem() {
    const nextDef = FRESH_POOL[this._freshCursor % FRESH_POOL.length];
    this._freshCursor += 1;

    // Age previous items slightly
    const updated = this._items.map((item, idx) => ({
      ...item,
      fresh: false,
      time: idx === 0 ? '1m' : idx === 1 ? '8m' : '22m'
    }));

    updated.unshift({
      id: Date.now() + this._freshCursor,
      title: nextDef.title,
      time: 'Just now',
      color: nextDef.color,
      fresh: true
    });

    this._items = updated.slice(0, 3);
    this._renderFeed(true);
  }

  _renderFeed(animateNew) {
    this._feedList.textContent = '';

    this._items.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'feed-item';
      if (animateNew) {
        row.classList.add(idx === 0 ? 'is-entering' : 'is-shifting');
        row.style.animationDelay = `${idx * 45}ms`;
      }

      const dot = document.createElement('span');
      dot.className = 'avatar-dot';
      dot.style.backgroundColor = item.color;
      dot.style.setProperty('--dot-halo', `${item.color}26`);

      const main = document.createElement('div');
      main.className = 'item-main';

      const title = document.createElement('div');
      title.className = 'item-title';
      title.textContent = item.title;

      const sub = document.createElement('div');
      sub.className = 'item-sub';
      sub.textContent = idx === 0 && item.fresh ? 'NEW ACTIVITY' : 'SYSTEM FEED';

      main.append(title, sub);

      const time = document.createElement('span');
      time.className = `item-time${item.fresh ? ' is-fresh' : ''}`;
      time.textContent = item.time;

      row.append(dot, main, time);
      this._feedList.append(row);
    });
  }

  _applyVisuals() {
    const y = Math.max(0, this._pullY);
    const thresh = this._threshold;
    const progress = clamp(y / (thresh * 0.78), 0, 1.35);
    const armed = (this._phase === 'pulling' || this._phase === 'demo-pull') && y >= thresh * 0.78;

    // 1. Update SVG quadratic Bézier jelly curve
    const edgeY = Math.max(0, y * 0.62);
    const ctrlY = Math.max(0, y + this._jellyCurve);
    const ax = this._anchorX;

    this._jellyFill.setAttribute('d', `M 0 0 L ${CARD_W} 0 L ${CARD_W} ${edgeY.toFixed(1)} Q ${ax.toFixed(1)} ${ctrlY.toFixed(1)} 0 ${edgeY.toFixed(1)} Z`);
    this._jellyRim.setAttribute('d', `M 0 ${edgeY.toFixed(1)} Q ${ax.toFixed(1)} ${ctrlY.toFixed(1)} ${CARD_W} ${edgeY.toFixed(1)}`);

    // 2. Shift feed list smoothly below the jelly pocket
    const listOffset = y * 0.92;
    this._viewport.style.transform = `translate3d(0, ${listOffset.toFixed(2)}px, 0)`;

    // 3. Position & morph indicator pill inside jelly arc
    const indOpacity = this._phase === 'idle' && y < 4 ? 0 : clamp((y - 4) / 22, 0, 1);
    const indY = Math.max(4, y * 0.56 - 10);
    const stretchY = this._phase === 'pulling' || this._phase === 'demo-pull'
      ? 1 + clamp((y - 24) * 0.0028, 0, 0.14)
      : 1;
    const indScale = 0.78 + clamp(progress, 0, 1) * 0.22;

    this._indicator.style.opacity = indOpacity.toFixed(3);
    this._indicator.style.transform = `translate3d(-50%, ${indY.toFixed(2)}px, 0) scale(${indScale.toFixed(3)}, ${(indScale * stretchY).toFixed(3)})`;

    if (this._phase === 'loading') {
      this._indicator.dataset.icon = 'spin';
      this._indicator.classList.remove('is-armed', 'is-done');
      this._hintText.textContent = 'Refreshing…';
      this._hintText.className = 'hint-text is-ready';
      this._hintText.style.opacity = '0';
    } else if (this._phase === 'done') {
      this._indicator.dataset.icon = 'check';
      this._indicator.classList.remove('is-armed');
      this._indicator.classList.add('is-done');
      this._indLabel.textContent = 'Updated';
      this._hintText.textContent = 'Updated';
      this._hintText.className = 'hint-text is-done';
      this._hintText.style.opacity = '0';
    } else {
      this._indicator.dataset.icon = 'arrow';
      this._indicator.classList.toggle('is-armed', armed);
      this._indicator.classList.remove('is-done');
      this._indLabel.textContent = 'Release';

      const rot = armed ? 180 : clamp(progress * 170, 0, 175);
      this._arrowSvg.style.transform = `rotate(${rot.toFixed(1)}deg)`;

      this._hintText.textContent = armed ? 'Release to refresh' : 'Pull down to refresh';
      this._hintText.className = armed ? 'hint-text is-ready' : 'hint-text';
      this._hintText.style.opacity = String(clamp(1 - y / 22, 0, 1));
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

    const cfg = this._springConfig;

    // Automated demo pull trajectory (0 -> 480ms pull to 72px, brief hold, then release into refresh)
    if (this._phase === 'demo-pull') {
      this._demoT += dt;
      const p = clamp(this._demoT / 0.44, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      this._targetPullY = eased * (this._threshold * 1.18);
      if (this._demoT >= 0.56) {
        this._beginRefresh();
      }
    }

    if (this._dragging || this._phase === 'demo-pull') {
      const follow = 1 - Math.exp(-26 * dt);
      this._pullY += (this._targetPullY - this._pullY) * follow;
      this._anchorX += (this._targetAnchorX - this._anchorX) * (1 - Math.exp(-16 * dt));
      const targetCurve = this._pullY * 0.58;
      this._jellyCurve += (targetCurve - this._jellyCurve) * (1 - Math.exp(-22 * dt));
    } else {
      // Damped elastic spring return for both feed offset & jelly arc membrane
      const ay = (this._targetPullY - this._pullY) * cfg.k - this._velY * cfg.c;
      this._velY += ay * dt;
      this._pullY += this._velY * dt;

      const targetCurve = this._phase === 'loading' || this._phase === 'done' ? 8 : 0;
      const ac = (targetCurve - this._jellyCurve) * cfg.jk - this._velCurve * cfg.jc;
      this._velCurve += ac * dt;
      this._jellyCurve += this._velCurve * dt;

      this._anchorX += (this._targetAnchorX - this._anchorX) * (1 - Math.exp(-14 * dt));
    }

    this._applyVisuals();

    const settled = !this._dragging
      && this._phase !== 'demo-pull'
      && Math.abs(this._targetPullY - this._pullY) < 0.08
      && Math.abs(this._velY) < 0.25
      && Math.abs((this._phase === 'loading' || this._phase === 'done' ? 8 : 0) - this._jellyCurve) < 0.1
      && Math.abs(this._velCurve) < 0.35;

    if (settled) {
      this._pullY = this._targetPullY;
      this._velY = 0;
      this._jellyCurve = this._phase === 'loading' || this._phase === 'done' ? 8 : 0;
      this._velCurve = 0;
      this._applyVisuals();
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }
}

if (!customElements.get('pg-elastic-pull-to-refresh')) {
  customElements.define('pg-elastic-pull-to-refresh', PgElasticPullToRefresh);
}
