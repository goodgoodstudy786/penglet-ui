const STAGE_W = 324;
const STAGE_H = 232;

const CARDS = [
  {
    id: 0,
    num: '01 / 04',
    title: 'Kinetic Craft',
    subtitle: 'TACTILE PHYSICS',
    accent: '#0D9488',
    bg: 'linear-gradient(140deg, #14B8A6 0%, #0D9488 50%, #0F766E 100%)',
    motif: `
      <svg class="motif" viewBox="0 0 224 156" fill="none" aria-hidden="true">
        <circle cx="186" cy="40" r="66" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
        <circle cx="186" cy="40" r="44" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
        <circle cx="186" cy="40" r="22" fill="rgba(255,255,255,0.14)"/>
        <path d="M126 156 A60 60 0 0 1 224 96" stroke="rgba(255,255,255,0.16)" stroke-width="1.2" stroke-dasharray="3 4"/>
      </svg>
    `
  },
  {
    id: 1,
    num: '02 / 04',
    title: 'Chromatic Silk',
    subtitle: 'OPTICAL GLOSS',
    accent: '#E11D48',
    bg: 'linear-gradient(140deg, #FB7185 0%, #E11D48 50%, #BE123C 100%)',
    motif: `
      <svg class="motif" viewBox="0 0 224 156" fill="none" aria-hidden="true">
        <ellipse cx="176" cy="54" rx="54" ry="26" transform="rotate(-24 176 54)" stroke="rgba(255,255,255,0.26)" stroke-width="1.25"/>
        <ellipse cx="176" cy="54" rx="54" ry="26" transform="rotate(24 176 54)" stroke="rgba(255,255,255,0.22)" stroke-width="1.25"/>
        <circle cx="176" cy="54" r="10" fill="rgba(255,255,255,0.22)"/>
        <line x1="18" y1="78" x2="96" y2="78" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
      </svg>
    `
  },
  {
    id: 2,
    num: '03 / 04',
    title: 'Solar Meridian',
    subtitle: 'WARM CERAMIC',
    accent: '#D97706',
    bg: 'linear-gradient(140deg, #F59E0B 0%, #D97706 50%, #B45309 100%)',
    motif: `
      <svg class="motif" viewBox="0 0 224 156" fill="none" aria-hidden="true">
        <circle cx="178" cy="48" r="34" fill="rgba(255,255,255,0.16)"/>
        <circle cx="178" cy="48" r="52" stroke="rgba(255,255,255,0.22)" stroke-width="1.1" stroke-dasharray="2.5 3.5"/>
        <line x1="126" y1="48" x2="224" y2="48" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="178" y1="0" x2="178" y2="112" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <rect x="148" y="96" width="58" height="4" rx="2" fill="rgba(255,255,255,0.20)"/>
        <rect x="160" y="106" width="46" height="4" rx="2" fill="rgba(255,255,255,0.14)"/>
      </svg>
    `
  },
  {
    id: 3,
    num: '04 / 04',
    title: 'Prism Horizon',
    subtitle: 'DEEP SPECTRUM',
    accent: '#4F46E5',
    bg: 'linear-gradient(140deg, #6366F1 0%, #4F46E5 50%, #3730A3 100%)',
    motif: `
      <svg class="motif" viewBox="0 0 224 156" fill="none" aria-hidden="true">
        <rect x="138" y="18" width="58" height="58" rx="12" transform="rotate(15 167 47)" stroke="rgba(255,255,255,0.26)" stroke-width="1.25"/>
        <rect x="150" y="30" width="34" height="34" rx="7" transform="rotate(15 167 47)" fill="rgba(255,255,255,0.15)"/>
        <path d="M116 144 L172 88 L224 140" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
        <circle cx="172" cy="88" r="3" fill="rgba(255,255,255,0.65)"/>
      </svg>
    `
  }
];

const BASE_SLOTS = [
  { x: 0, y: 0, rot: 0, scale: 1.0, z: 40 },
  { x: -4, y: 6, rot: -1.5, scale: 0.96, z: 30 },
  { x: 6, y: 12, rot: 2.5, scale: 0.92, z: 20 },
  { x: -7, y: 18, rot: -4.0, scale: 0.88, z: 10 }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 324px;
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
      width: 324px;
      max-width: 100%;
      height: 232px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      perspective: 1000px;
    }

    .deck {
      position: relative;
      width: 224px;
      height: 156px;
      margin-top: -12px;
      transform-style: preserve-3d;
    }

    .deck-shadow {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 214px;
      height: 140px;
      border-radius: 24px;
      transform: translate(-50%, -32%);
      background: radial-gradient(ellipse at center, var(--pg-fd-shadow, rgba(15, 23, 42, 0.24)) 0%, rgba(15, 23, 42, 0.06) 60%, transparent 80%);
      filter: blur(14px);
      pointer-events: none;
    }

    .card {
      position: absolute;
      inset: 0;
      width: 224px;
      height: 156px;
      border-radius: 20px;
      overflow: hidden;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.24);
      box-shadow:
        0 14px 28px -12px var(--pg-fd-card-drop, rgba(15, 23, 42, 0.34)),
        0 2px 6px rgba(15, 23, 42, 0.14),
        inset 0 1.2px 0 rgba(255, 255, 255, 0.42),
        inset 0 -1px 0 rgba(0, 0, 0, 0.14);
      will-change: transform;
      touch-action: none;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      cursor: default;
      transition: box-shadow 200ms ease;
    }

    .card.is-top {
      cursor: grab;
    }

    .card.is-dragging {
      cursor: grabbing;
      box-shadow:
        0 26px 42px -14px var(--pg-fd-card-lift, rgba(15, 23, 42, 0.44)),
        0 8px 16px -4px rgba(15, 23, 42, 0.2),
        inset 0 1.2px 0 rgba(255, 255, 255, 0.55),
        inset 0 -1px 0 rgba(0, 0, 0, 0.14);
    }

    .card:focus-visible {
      box-shadow:
        0 0 0 2.5px #FFFFFF,
        0 0 0 4.5px #171717,
        0 14px 28px -12px rgba(15, 23, 42, 0.34);
    }

    /* Soft editorial satin top sheen */
    .card::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        radial-gradient(110% 85% at 14% 8%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.04) 44%, transparent 72%),
        linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(0, 0, 0, 0.12) 100%);
      pointer-events: none;
    }

    .motif {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .card-top {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .card-num {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      border: 1px solid rgba(255, 255, 255, 0.24);
      font-variant-numeric: tabular-nums;
    }

    .card-grip {
      display: inline-flex;
      gap: 3px;
      opacity: 0.72;
    }

    .card-grip i {
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: #FFFFFF;
      display: block;
    }

    .card-bottom {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .card-sub {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      opacity: 0.8;
    }

    .card-title {
      font-size: 21px;
      font-weight: 760;
      letter-spacing: -0.025em;
      line-height: 1.12;
      text-shadow: 0 1px 10px rgba(0, 0, 0, 0.14);
    }

    /* Subtle bottom pagination dots */
    .dots {
      position: absolute;
      bottom: 8px;
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
    }

    .dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--pg-fd-dot, rgba(23, 23, 23, 0.18));
      cursor: pointer;
      transition:
        width 260ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background-color 200ms ease,
        opacity 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .dot:hover {
      opacity: 0.85;
    }

    .dot.is-active {
      width: 18px;
    }

    .dot:focus-visible {
      outline: 2px solid var(--pg-fd-focus, #171717);
      outline-offset: 2px;
    }
  </style>

  <div class="stage" id="stage">
    <div class="deck-shadow" aria-hidden="true"></div>
    <div class="deck" id="deck" role="region" aria-label="Physics flick card deck"></div>
    <div class="dots" id="dots" role="tablist" aria-label="Active card indicator"></div>
  </div>
`;

export class PgPhysicsFlickCardDeck extends HTMLElement {
  static get observedAttributes() {
    return ['threshold', 'spread'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._deck = this.shadowRoot.getElementById('deck');
    this._dotsWrap = this.shadowRoot.getElementById('dots');

    this._order = [0, 1, 2, 3];
    this._states = [];
    this._dotEls = [];

    this._dragCardId = -1;
    this._dragStartClientX = 0;
    this._dragStartClientY = 0;
    this._dragStartTime = 0;
    this._dragScaleX = 1;
    this._dragScaleY = 1;
    this._dragMoved = false;
    this._dragLastX = 0;
    this._dragLastY = 0;
    this._dragLastTs = 0;
    this._dragVelX = 0;
    this._dragVelY = 0;
    this._dragProgress = 0;

    this._raf = 0;
    this._lastTs = 0;

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._tick = this._tick.bind(this);

    this._buildDom();
  }

  connectedCallback() {
    this._snapToResting();
    this._updateDots();
    this._updateCardRoles();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'spread') {
      this._startLoop();
    }
  }

  get _threshold() {
    const raw = parseFloat(this.getAttribute('threshold'));
    return Number.isFinite(raw) ? clamp(raw, 48, 120) : 74;
  }

  get _spreadFactor() {
    const raw = this.getAttribute('spread');
    if (raw === 'tight') return 0.65;
    if (raw === 'fan') return 1.45;
    return 1.0;
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _slotForDepth(depth) {
    const base = BASE_SLOTS[clamp(depth, 0, BASE_SLOTS.length - 1)];
    const f = this._spreadFactor;
    return {
      x: base.x * f,
      y: base.y * (0.85 + 0.15 * f),
      rot: base.rot * f,
      scale: base.scale,
      z: base.z
    };
  }

  _buildDom() {
    this._deck.textContent = '';
    this._dotsWrap.textContent = '';
    this._states = [];
    this._dotEls = [];

    for (const card of CARDS) {
      const el = document.createElement('div');
      el.className = 'card drag-handle';
      el.dataset.id = String(card.id);
      el.style.background = card.bg;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', card.id === 0 ? '0' : '-1');
      el.setAttribute('aria-label', `${card.title} (${card.num}) — drag or click to flick`);
      el.innerHTML = `
        ${card.motif}
        <div class="card-top">
          <span class="card-num">${card.num}</span>
          <span class="card-grip" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <div class="card-bottom">
          <span class="card-sub">${card.subtitle}</span>
          <span class="card-title">${card.title}</span>
        </div>
      `;

      el.addEventListener('pointerdown', (e) => this._onCardPointerDown(e, card.id));
      el.addEventListener('keydown', (e) => this._onCardKeyDown(e, card.id));
      this._deck.append(el);

      const slot = this._slotForDepth(card.id);
      this._states.push({
        id: card.id,
        el,
        x: slot.x,
        y: slot.y,
        rot: slot.rot,
        rotY: 0,
        scale: slot.scale,
        vx: 0,
        vy: 0,
        vrot: 0,
        vscale: 0,
        mode: 'spring',
        arcT: 0,
        arcStart: { x: 0, y: 0, rot: 0, rotY: 0, scale: 1 },
        arcPeak: { x: 160, y: -18, rot: 16, rotY: -26, scale: 0.94 }
      });

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Show card ${card.num}`);
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        this._jumpToCard(card.id);
      });
      this._dotsWrap.append(dot);
      this._dotEls.push(dot);
    }
  }

  _snapToResting() {
    for (let depth = 0; depth < this._order.length; depth += 1) {
      const id = this._order[depth];
      const st = this._states[id];
      const slot = this._slotForDepth(depth);
      st.mode = 'spring';
      st.x = slot.x;
      st.y = slot.y;
      st.rot = slot.rot;
      st.rotY = 0;
      st.scale = slot.scale;
      st.vx = 0;
      st.vy = 0;
      st.vrot = 0;
      st.vscale = 0;
      st.el.style.zIndex = String(slot.z);
      this._applyCardTransform(st);
    }
  }

  _updateCardRoles() {
    const topId = this._order[0];
    for (const st of this._states) {
      const isTop = st.id === topId;
      st.el.classList.toggle('is-top', isTop);
      st.el.setAttribute('tabindex', isTop ? '0' : '-1');
    }
  }

  _updateDots() {
    const topId = this._order[0];
    for (let i = 0; i < this._dotEls.length; i += 1) {
      const active = i === topId;
      const dot = this._dotEls[i];
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
      dot.style.backgroundColor = active ? CARDS[i].accent : '';
    }
  }

  flickNext(dirX = 1, dirY = -0.18) {
    const topId = this._order[0];
    this._launchArcToBottom(topId, dirX, dirY);
  }

  reset() {
    this._dragCardId = -1;
    this._dragProgress = 0;
    this._order = [0, 1, 2, 3];
    for (const st of this._states) {
      st.el.classList.remove('is-dragging');
    }
    this._snapToResting();
    this._updateCardRoles();
    this._updateDots();
  }

  _jumpToCard(targetId) {
    if (this._order[0] === targetId) {
      this.flickNext(1, -0.15);
      return;
    }
    const idx = this._order.indexOf(targetId);
    if (idx <= 0) return;
    const prevTop = this._order[0];
    // Rotate deck so targetId is on top, launching previous top around to bottom
    while (this._order[0] !== targetId) {
      this._order.push(this._order.shift());
    }
    this._launchArcVisualOnly(prevTop, -1, -0.16);
    this._updateCardRoles();
    this._updateDots();
    this._startLoop();
  }

  _onCardKeyDown(event, cardId) {
    if (cardId !== this._order[0]) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      this.flickNext(1, -0.16);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.flickNext(-1, -0.16);
    }
  }

  _onCardPointerDown(event, cardId) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (cardId !== this._order[0]) return;
    const st = this._states[cardId];
    if (st.mode === 'arc') return;

    event.stopPropagation();

    const stageRect = this._stage.getBoundingClientRect();
    this._dragScaleX = stageRect.width ? STAGE_W / stageRect.width : 1;
    this._dragScaleY = stageRect.height ? STAGE_H / stageRect.height : 1;

    this._dragCardId = cardId;
    this._dragStartClientX = event.clientX;
    this._dragStartClientY = event.clientY;
    this._dragStartTime = performance.now();
    this._dragMoved = false;
    this._dragLastX = st.x;
    this._dragLastY = st.y;
    this._dragLastTs = this._dragStartTime;
    this._dragVelX = 0;
    this._dragVelY = 0;
    this._dragProgress = 0;

    st.mode = 'drag';
    st.vx = 0;
    st.vy = 0;
    st.el.classList.add('is-dragging');
    st.el.style.zIndex = '55';

    try {
      st.el.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this._startLoop();
  }

  _onPointerMove(event) {
    if (this._dragCardId < 0) return;
    const st = this._states[this._dragCardId];
    const now = performance.now();

    const dx = (event.clientX - this._dragStartClientX) * this._dragScaleX;
    const dy = (event.clientY - this._dragStartClientY) * this._dragScaleY;

    if (Math.hypot(dx, dy) > 5) {
      this._dragMoved = true;
    }

    const dt = Math.max(0.004, (now - this._dragLastTs) / 1000);
    const instVx = (dx - this._dragLastX) / dt;
    const instVy = (dy - this._dragLastY) / dt;
    this._dragVelX = lerp(this._dragVelX, instVx, 0.45);
    this._dragVelY = lerp(this._dragVelY, instVy, 0.45);
    this._dragLastX = dx;
    this._dragLastY = dy;
    this._dragLastTs = now;

    st.x = dx;
    st.y = dy;
    st.rot = clamp(dx * 0.14 + dy * 0.02, -26, 26);
    st.rotY = clamp(dx * 0.08, -14, 14);
    st.scale = 1.03;

    this._dragProgress = clamp(Math.hypot(dx, dy) / (this._threshold * 1.15), 0, 1);
    this._applyCardTransform(st);
  }

  _onPointerUp(event) {
    if (this._dragCardId < 0) return;
    event.stopPropagation();

    const cardId = this._dragCardId;
    const st = this._states[cardId];
    this._dragCardId = -1;
    this._dragProgress = 0;
    st.el.classList.remove('is-dragging');

    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    const elapsed = performance.now() - this._dragStartTime;
    const dist = Math.hypot(st.x, st.y);
    const speed = Math.hypot(this._dragVelX, this._dragVelY);
    const threshold = this._threshold;

    if (!this._dragMoved && elapsed < 280) {
      // Quick click on top card -> flick away smoothly
      this._launchArcToBottom(cardId, 1, -0.18);
      return;
    }

    if (dist >= threshold || (dist >= 20 && speed >= 460)) {
      // Combine displacement & velocity vector for authentic flick direction
      let vx = st.x + this._dragVelX * 0.12;
      let vy = st.y + this._dragVelY * 0.12;
      const mag = Math.hypot(vx, vy) || 1;
      vx /= mag;
      vy /= mag;
      // Bias slightly horizontally so arc cleanly clears the deck silhouette
      if (Math.abs(vx) < 0.35 && Math.abs(vy) > 0.7) {
        vx = (st.x >= 0 ? 1 : -1) * 0.42;
      }
      this._launchArcToBottom(cardId, vx, vy);
    } else {
      // Spring back cleanly to top resting position
      st.mode = 'spring';
      st.vx = clamp(this._dragVelX * 0.14, -360, 360);
      st.vy = clamp(this._dragVelY * 0.14, -360, 360);
      this._startLoop();
    }
  }

  _launchArcToBottom(cardId, dirX, dirY) {
    // Rotate logical stack order so next card becomes top immediately
    const idx = this._order.indexOf(cardId);
    if (idx !== -1) {
      this._order.splice(idx, 1);
      this._order.push(cardId);
    }

    this._updateCardRoles();
    this._updateDots();

    const nextTopId = this._order[0];
    this.dispatchEvent(new CustomEvent('pg-deck-flick', {
      bubbles: true,
      composed: true,
      detail: {
        flickedIndex: cardId,
        activeIndex: nextTopId,
        activeTitle: CARDS[nextTopId].title
      }
    }));

    if (this._prefersReducedMotion()) {
      this._snapToResting();
      return;
    }

    this._launchArcVisualOnly(cardId, dirX, dirY);
    this._startLoop();
  }

  _launchArcVisualOnly(cardId, dirX, dirY) {
    const st = this._states[cardId];
    const mag = Math.hypot(dirX, dirY) || 1;
    const nx = dirX / mag;
    const ny = dirY / mag;

    // Ensure the outward peak clears the deck width or height so re-entry looks crisp
    const minHoriz = Math.abs(nx) >= Math.abs(ny) ? 168 : 112;
    const peakX = nx >= 0
      ? Math.max(st.x + nx * 92, nx * minHoriz)
      : Math.min(st.x + nx * 92, nx * minHoriz);
    const peakY = clamp(st.y + ny * 96 - 16, -118, 108);

    st.mode = 'arc';
    st.arcT = 0;
    st.vx = 0;
    st.vy = 0;
    st.vrot = 0;
    st.vscale = 0;
    st.arcStart = { x: st.x, y: st.y, rot: st.rot, rotY: st.rotY, scale: st.scale };
    st.arcPeak = {
      x: clamp(peakX, -186, 186),
      y: peakY,
      rot: clamp(st.rot + nx * 16, -28, 28),
      rotY: clamp(-nx * 26, -30, 30),
      scale: 0.93
    };
    st.el.style.zIndex = '60';
  }

  _applyCardTransform(st) {
    st.el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${st.rot.toFixed(2)}deg) rotateY(${st.rotY.toFixed(2)}deg) scale(${st.scale.toFixed(4)})`;
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    let anyMoving = this._dragCardId >= 0;

    for (let depth = 0; depth < this._order.length; depth += 1) {
      const id = this._order[depth];
      const st = this._states[id];
      const targetSlot = this._slotForDepth(depth);

      if (st.mode === 'drag') {
        st.el.style.zIndex = '55';
        continue;
      }

      if (st.mode === 'arc') {
        // 500ms total 2-phase 3D arc: 0..0.46 fly out on top, 0.46..1.0 tuck cleanly underneath
        st.arcT += dt / 0.50;
        const split = 0.46;

        if (st.arcT < split) {
          const p = easeOutCubic(st.arcT / split);
          st.x = lerp(st.arcStart.x, st.arcPeak.x, p);
          st.y = lerp(st.arcStart.y, st.arcPeak.y, p) - Math.sin(p * Math.PI) * 10;
          st.rot = lerp(st.arcStart.rot, st.arcPeak.rot, p);
          st.rotY = lerp(st.arcStart.rotY, st.arcPeak.rotY, p);
          st.scale = lerp(st.arcStart.scale, st.arcPeak.scale, p);
          st.el.style.zIndex = '60';
          anyMoving = true;
        } else if (st.arcT < 1) {
          const p = easeInOutCubic((st.arcT - split) / (1 - split));
          st.x = lerp(st.arcPeak.x, targetSlot.x, p);
          st.y = lerp(st.arcPeak.y, targetSlot.y, p) + Math.sin(p * Math.PI) * 12;
          st.rot = lerp(st.arcPeak.rot, targetSlot.rot, p);
          st.rotY = lerp(st.arcPeak.rotY, 0, p);
          st.scale = lerp(st.arcPeak.scale, targetSlot.scale, p);
          st.el.style.zIndex = '4';
          anyMoving = true;
        } else {
          st.mode = 'spring';
          st.x = targetSlot.x;
          st.y = targetSlot.y;
          st.rot = targetSlot.rot;
          st.rotY = 0;
          st.scale = targetSlot.scale;
          st.vx = 0;
          st.vy = 0;
          st.vrot = 0;
          st.vscale = 0;
          st.el.style.zIndex = String(targetSlot.z);
        }

        this._applyCardTransform(st);
        continue;
      }

      // Spring mode: if top card is being dragged, smoothly promote underneath cards toward depth - 1
      let tx = targetSlot.x;
      let ty = targetSlot.y;
      let trot = targetSlot.rot;
      let tscale = targetSlot.scale;

      if (this._dragCardId >= 0 && depth > 0) {
        const promo = this._slotForDepth(depth - 1);
        const p = this._dragProgress;
        tx = lerp(targetSlot.x, promo.x, p);
        ty = lerp(targetSlot.y, promo.y, p);
        trot = lerp(targetSlot.rot, promo.rot, p);
        tscale = lerp(targetSlot.scale, promo.scale, p);
      }

      st.el.style.zIndex = String(targetSlot.z);

      // Crisp underdamped spring (top promotion gets slightly bouncier spring overshoot)
      const k = depth === 0 ? 305 : 250;
      const c = depth === 0 ? 18.2 : 20.5;

      const ax = (tx - st.x) * k - st.vx * c;
      const ay = (ty - st.y) * k - st.vy * c;
      const arot = (trot - st.rot) * k - st.vrot * c;
      const ascale = (tscale - st.scale) * k - st.vscale * c;

      st.vx += ax * dt;
      st.vy += ay * dt;
      st.vrot += arot * dt;
      st.vscale += ascale * dt;

      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.rot += st.vrot * dt;
      st.scale += st.vscale * dt;
      st.rotY += (0 - st.rotY) * (1 - Math.exp(-16 * dt));

      const settled = Math.abs(tx - st.x) < 0.08
        && Math.abs(ty - st.y) < 0.08
        && Math.abs(trot - st.rot) < 0.05
        && Math.abs(tscale - st.scale) < 0.0008
        && Math.abs(st.rotY) < 0.05
        && Math.abs(st.vx) < 0.25
        && Math.abs(st.vy) < 0.25;

      if (settled) {
        st.x = tx;
        st.y = ty;
        st.rot = trot;
        st.rotY = 0;
        st.scale = tscale;
        st.vx = 0;
        st.vy = 0;
        st.vrot = 0;
        st.vscale = 0;
      } else {
        anyMoving = true;
      }

      this._applyCardTransform(st);
    }

    if (anyMoving) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }
}

if (!customElements.get('pg-physics-flick-card-deck')) {
  customElements.define('pg-physics-flick-card-deck', PgPhysicsFlickCardDeck);
}
