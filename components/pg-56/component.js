const SLIDES = [
  {
    id: 0,
    theme: 'vinyl',
    title: 'Obsidian Vinyl',
    tag: 'Analog',
    code: '01'
  },
  {
    id: 1,
    theme: 'terracotta',
    title: 'Kiln Arch',
    tag: 'Ceramic',
    code: '02'
  },
  {
    id: 2,
    theme: 'silver',
    title: 'Mist Prism',
    tag: 'Optical',
    code: '03'
  },
  {
    id: 3,
    theme: 'espresso',
    title: 'Acoustic Grid',
    tag: 'Hardware',
    code: '04'
  },
  {
    id: 4,
    theme: 'porcelain',
    title: 'Contour Study',
    tag: 'Stone',
    code: '05'
  }
];

function buildArtSvg(theme) {
  if (theme === 'vinyl') {
    return `
      <svg class="art-svg" viewBox="0 0 144 104" aria-hidden="true">
        <circle cx="72" cy="52" r="40" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"></circle>
        <circle cx="72" cy="52" r="32" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="1"></circle>
        <circle cx="72" cy="52" r="24" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"></circle>
        <circle cx="72" cy="52" r="14" fill="#FD6D20"></circle>
        <circle cx="72" cy="52" r="3.5" fill="#181715"></circle>
      </svg>`;
  }
  if (theme === 'terracotta') {
    return `
      <svg class="art-svg" viewBox="0 0 144 104" aria-hidden="true">
        <path d="M36 92 V50 A36 36 0 0 1 108 50 V92" fill="rgba(255,250,244,0.16)" stroke="rgba(255,250,244,0.52)" stroke-width="1.2"></path>
        <circle cx="72" cy="48" r="17" fill="#FFF7ED" opacity="0.9"></circle>
        <line x1="28" y1="84" x2="116" y2="84" stroke="rgba(255,250,244,0.38)" stroke-width="1"></line>
      </svg>`;
  }
  if (theme === 'silver') {
    return `
      <svg class="art-svg" viewBox="0 0 144 104" aria-hidden="true">
        <circle cx="58" cy="52" r="28" fill="rgba(255,255,255,0.45)" stroke="rgba(23,23,23,0.14)" stroke-width="1"></circle>
        <circle cx="86" cy="52" r="28" fill="rgba(253,109,32,0.18)" stroke="rgba(23,23,23,0.14)" stroke-width="1"></circle>
        <circle cx="72" cy="52" r="11" fill="none" stroke="rgba(23,23,23,0.28)" stroke-width="1.1"></circle>
      </svg>`;
  }
  if (theme === 'espresso') {
    const dots = [];
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        const cx = 37 + col * 14;
        const cy = 26 + row * 15;
        const highlight = row === 1 && col === 4;
        dots.push(`<circle cx="${cx}" cy="${cy}" r="${highlight ? 3.2 : 2.1}" fill="${highlight ? '#FD6D20' : 'rgba(255,244,232,0.28)'}"></circle>`);
      }
    }
    return `<svg class="art-svg" viewBox="0 0 144 104" aria-hidden="true">${dots.join('')}</svg>`;
  }
  return `
    <svg class="art-svg" viewBox="0 0 144 104" aria-hidden="true">
      <path d="M12 72 Q46 34 78 58 T134 40" fill="none" stroke="rgba(23,23,23,0.16)" stroke-width="1.2"></path>
      <path d="M12 82 Q48 44 82 68 T134 52" fill="none" stroke="#FD6D20" stroke-width="1.5" opacity="0.82"></path>
      <path d="M12 62 Q44 24 74 48 T134 28" fill="none" stroke="rgba(23,23,23,0.09)" stroke-width="1"></path>
    </svg>`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 348px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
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
      gap: 12px;
      padding: 6px 4px 2px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .viewport {
      position: relative;
      width: 100%;
      height: 174px;
      perspective: 900px;
      transform-style: preserve-3d;
      display: grid;
      place-items: center;
      touch-action: pan-y;
      cursor: grab;
    }

    .viewport.is-dragging {
      cursor: grabbing;
    }

    /* Sculpted 3D Art/Product Cards */
    .slide-card {
      appearance: none;
      position: absolute;
      width: 148px;
      height: 162px;
      padding: 0;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: left;
      font: inherit;
      overflow: hidden;
      cursor: pointer;
      backface-visibility: hidden;
      will-change: transform, opacity;
      transition:
        transform 360ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 320ms ease,
        filter 320ms ease,
        box-shadow 320ms ease;
    }

    .viewport.is-dragging .slide-card {
      transition: opacity 180ms ease;
    }

    .slide-card:focus-visible,
    .nav-btn:focus-visible,
    .dot-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    /* Card Surface Themes (Pure CSS + Geometric SVG) */
    .slide-card[data-theme="vinyl"] {
      color: #F4F3F0;
      background: linear-gradient(150deg, #2C2B28 0%, #191816 58%, #121110 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        0 14px 30px -10px rgba(15, 14, 13, 0.45);
    }

    .slide-card[data-theme="terracotta"] {
      color: #FFFDFB;
      background: linear-gradient(148deg, #FF8354 0%, #FD6D20 55%, #D94B16 100%);
      border: 1px solid rgba(255, 255, 255, 0.26);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.4),
        0 14px 30px -10px rgba(217, 75, 22, 0.4);
    }

    .slide-card[data-theme="silver"] {
      color: #171717;
      background: var(--pg-p3d-silver-bg, linear-gradient(155deg, #F5F6F8 0%, #E4E6EB 58%, #D6D8DE 100%));
      border: 1px solid var(--pg-p3d-silver-border, rgba(23, 23, 23, 0.1));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.92),
        0 14px 28px -10px var(--pg-p3d-light-shadow, rgba(23, 23, 23, 0.18));
    }

    .slide-card[data-theme="espresso"] {
      color: #F5EFEA;
      background: linear-gradient(150deg, #3A2E28 0%, #241C18 60%, #191310 100%);
      border: 1px solid rgba(255, 230, 210, 0.14);
      box-shadow:
        inset 0 1px 0 rgba(255, 236, 220, 0.2),
        0 14px 30px -10px rgba(20, 14, 10, 0.46);
    }

    .slide-card[data-theme="porcelain"] {
      color: #171717;
      background: var(--pg-p3d-porcelain-bg, linear-gradient(155deg, #FFFFFF 0%, #F4F1EA 64%, #EAE5DC 100%));
      border: 1px solid var(--pg-p3d-porcelain-border, rgba(23, 23, 23, 0.1));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.98),
        0 14px 28px -10px var(--pg-p3d-light-shadow, rgba(23, 23, 23, 0.18));
    }

    .cover {
      position: relative;
      flex: 1 1 auto;
      width: 100%;
      display: grid;
      place-items: center;
      overflow: hidden;
    }

    .art-svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    .card-code {
      position: absolute;
      top: 10px;
      right: 11px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 600;
      opacity: 0.56;
      font-variant-numeric: tabular-nums;
    }

    .meta {
      padding: 0 12px 11px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .meta-title {
      font-size: 0.78125rem;
      font-weight: 650;
      letter-spacing: -0.015em;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .meta-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      letter-spacing: 0.03em;
      opacity: 0.62;
      text-transform: uppercase;
    }

    /* Bottom Compact Control Strip: ← ••• → */
    .controls {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 3px 5px;
      border-radius: 999px;
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.045));
      border: 1px solid var(--pg-p3d-rail-border, rgba(23, 23, 23, 0.065));
    }

    .nav-btn {
      appearance: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: var(--pg-stage-pill-active, #FFFFFF);
      color: var(--pg-stage-pill-ink, #171717);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.08);
      transition: transform 130ms ease, color 160ms ease;
    }

    .nav-btn:hover {
      color: #FD6D20;
    }

    .nav-btn:active {
      transform: scale(0.9);
    }

    .nav-btn svg {
      width: 12px;
      height: 12px;
      display: block;
    }

    .dots {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 0 2px;
    }

    .dot-btn {
      appearance: none;
      border: 0;
      padding: 0;
      width: 5px;
      height: 5px;
      border-radius: 999px;
      background: var(--pg-p3d-dot, rgba(23, 23, 23, 0.22));
      cursor: pointer;
      transition: width 240ms cubic-bezier(0.34, 1.4, 0.64, 1), background 200ms ease;
    }

    .dot-btn[aria-pressed="true"] {
      width: 16px;
      background: #FD6D20;
    }

    @media (prefers-reduced-motion: reduce) {
      .slide-card,
      .dot-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage">
    <div class="viewport" role="region" aria-label="3D perspective carousel">
      ${SLIDES.map((s) => `
        <button type="button" class="slide-card" data-idx="${s.id}" data-theme="${s.theme}" aria-label="${s.title}, ${s.tag}">
          <div class="cover">
            ${buildArtSvg(s.theme)}
            <span class="card-code">${s.code}</span>
          </div>
          <div class="meta">
            <span class="meta-title">${s.title}</span>
            <span class="meta-tag">${s.tag}</span>
          </div>
        </button>
      `).join('')}
    </div>

    <div class="controls" role="group" aria-label="Carousel navigation">
      <button type="button" class="nav-btn" data-dir="-1" aria-label="Previous slide">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>

      <div class="dots">
        ${SLIDES.map((s) => `<button type="button" class="dot-btn" data-dot="${s.id}" aria-label="Go to slide ${s.id + 1}" aria-pressed="${s.id === 0 ? 'true' : 'false'}"></button>`).join('')}
      </div>

      <button type="button" class="nav-btn" data-dir="1" aria-label="Next slide">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </button>
    </div>
  </div>
`;

export class Pg3dPerspectiveCarousel extends HTMLElement {
  static observedAttributes = ['active', 'tilt', 'auto-play', 'gap'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._viewport = this.shadowRoot.querySelector('.viewport');
    this._cards = [...this.shadowRoot.querySelectorAll('.slide-card')];
    this._dots = [...this.shadowRoot.querySelectorAll('.dot-btn')];
    this._navBtns = [...this.shadowRoot.querySelectorAll('.nav-btn')];

    this._active = 0;
    this._tilt = 28;
    this._autoPlay = false;
    this._gap = 'standard';

    this._dragging = false;
    this._dragMoved = false;
    this._pointerId = null;
    this._startClientX = 0;
    this._dragFraction = 0;
    this._scale = 1;
    this._autoTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._bindEvents();
  }

  disconnectedCallback() {
    this._stopAutoPlay();
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
  }

  reset() {
    this.setAttribute('active', '0');
    this.setAttribute('tilt', '28deg');
    this.removeAttribute('auto-play');
    this.setAttribute('gap', 'standard');
    this._syncFromAttributes();
  }

  _stopAutoPlay() {
    if (this._autoTimer) {
      clearInterval(this._autoTimer);
      this._autoTimer = 0;
    }
  }

  _parseBool(name) {
    if (!this.hasAttribute(name)) return false;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _syncFromAttributes() {
    const rawActive = parseInt(this.getAttribute('active'), 10);
    this._active = Number.isFinite(rawActive) ? ((rawActive % SLIDES.length) + SLIDES.length) % SLIDES.length : 0;

    const rawTilt = parseFloat(this.getAttribute('tilt'));
    this._tilt = [18, 28, 38].includes(rawTilt) ? rawTilt : 28;

    this._autoPlay = this._parseBool('auto-play');

    const rawGap = String(this.getAttribute('gap') || 'standard').toLowerCase();
    this._gap = rawGap === 'compact' ? 'compact' : 'standard';

    this._render(0);

    this._stopAutoPlay();
    if (this._autoPlay) {
      this._autoTimer = setInterval(() => {
        if (!this.isConnected || this._dragging) return;
        this._goTo((this._active + 1) % SLIDES.length, true);
      }, 2600);
    }
  }

  _signedOffset(idx) {
    const n = SLIDES.length;
    let diff = idx - this._active;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    return diff;
  }

  _render(dragFrac = 0) {
    const shiftX = this._gap === 'compact' ? 84 : 102;
    const tiltDeg = this._tilt;

    for (const card of this._cards) {
      const idx = Number(card.dataset.idx);
      const rel = this._signedOffset(idx) + dragFrac;
      const absRel = Math.abs(rel);

      const x = rel * shiftX;
      const z = -Math.min(2, absRel) * 70;
      const rotY = Math.max(-1.25, Math.min(1.25, -rel)) * tiltDeg;
      const scale = Math.max(0.68, 1 - absRel * 0.16);
      const opacity = absRel > 1.45 ? 0 : Math.max(0, 1 - Math.max(0, absRel - 1) * 2.2);
      const sat = Math.max(0.74, 1 - absRel * 0.18);
      const bright = Math.max(0.9, 1 - absRel * 0.05);
      const zIdx = Math.round(10 - absRel * 3);

      card.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.filter = `saturate(${sat.toFixed(2)}) brightness(${bright.toFixed(2)})`;
      card.style.zIndex = String(zIdx);
      card.style.pointerEvents = absRel <= 1.25 ? 'auto' : 'none';
      card.setAttribute('aria-current', absRel < 0.3 ? 'true' : 'false');
    }

    for (const dot of this._dots) {
      dot.setAttribute('aria-pressed', String(Number(dot.dataset.dot) === this._active));
    }
  }

  _goTo(nextIdx, silent = false) {
    const n = SLIDES.length;
    this._active = ((nextIdx % n) + n) % n;
    this.setAttribute('active', String(this._active));
    this._render(0);

    if (!silent) {
      const slide = SLIDES[this._active];
      this.dispatchEvent(new CustomEvent('pg-carousel-change', {
        bubbles: true,
        composed: true,
        detail: { active: this._active, title: slide.title, tag: slide.tag }
      }));
    }
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    for (const card of this._cards) {
      card.addEventListener('click', (e) => {
        if (this._dragMoved) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const idx = Number(card.dataset.idx);
        if (idx !== this._active) {
          this._goTo(idx);
        }
      });
    }

    for (const btn of this._navBtns) {
      btn.addEventListener('click', () => {
        this._goTo(this._active + Number(btn.dataset.dir));
      });
    }

    for (const dot of this._dots) {
      dot.addEventListener('click', () => {
        this._goTo(Number(dot.dataset.dot));
      });
    }

    this._viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const clientW = this._viewport.clientWidth || 340;
      const rectW = this._viewport.getBoundingClientRect().width || clientW;
      this._scale = clientW > 0 ? rectW / clientW : 1;

      this._dragging = true;
      this._dragMoved = false;
      this._pointerId = e.pointerId;
      this._startClientX = e.clientX;
      this._dragFraction = 0;
      this._viewport.classList.add('is-dragging');
      try { this._viewport.setPointerCapture(e.pointerId); } catch {}
    });

    this._viewport.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      const dx = (e.clientX - this._startClientX) / (this._scale || 1);
      if (Math.abs(dx) > 6) this._dragMoved = true;
      const shiftX = this._gap === 'compact' ? 84 : 102;
      this._dragFraction = Math.max(-0.95, Math.min(0.95, dx / shiftX));
      this._render(this._dragFraction);
    });

    const endDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._viewport.classList.remove('is-dragging');
      try { this._viewport.releasePointerCapture(e.pointerId); } catch {}

      const frac = this._dragFraction;
      this._dragFraction = 0;

      if (frac <= -0.28) {
        this._goTo(this._active + 1);
      } else if (frac >= 0.28) {
        this._goTo(this._active - 1);
      } else {
        this._render(0);
      }

      setTimeout(() => {
        this._dragMoved = false;
      }, 40);
    };

    this._viewport.addEventListener('pointerup', endDrag);
    this._viewport.addEventListener('pointercancel', endDrag);
  }
}

if (!customElements.get('pg-3d-perspective-carousel')) {
  customElements.define('pg-3d-perspective-carousel', Pg3dPerspectiveCarousel);
}
