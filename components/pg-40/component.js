const RIM_MAP = {
  'Matte Metal': 'metal',
  'Amber Rim': 'amber'
};

function buildSpecimenMarkup(magText) {
  return `
    <div class="spec-grid" aria-hidden="true"></div>
    <svg class="spec-ruler" viewBox="0 0 316 14" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="13.5" x2="316" y2="13.5" stroke="currentColor" stroke-opacity="0.1" stroke-width="0.8"/>
      <g stroke="currentColor" stroke-opacity="0.28" stroke-width="0.8">
        <line x1="16" y1="7" x2="16" y2="13.5"/><line x1="26" y1="10" x2="26" y2="13.5"/><line x1="36" y1="10" x2="36" y2="13.5"/><line x1="46" y1="10" x2="46" y2="13.5"/><line x1="56" y1="10" x2="56" y2="13.5"/>
        <line x1="66" y1="6" x2="66" y2="13.5"/><line x1="76" y1="10" x2="76" y2="13.5"/><line x1="86" y1="10" x2="86" y2="13.5"/><line x1="96" y1="10" x2="96" y2="13.5"/><line x1="106" y1="10" x2="106" y2="13.5"/>
        <line x1="116" y1="7" x2="116" y2="13.5"/><line x1="126" y1="10" x2="126" y2="13.5"/><line x1="136" y1="10" x2="136" y2="13.5"/><line x1="146" y1="10" x2="146" y2="13.5"/><line x1="156" y1="10" x2="156" y2="13.5"/>
        <line x1="166" y1="6" x2="166" y2="13.5"/><line x1="176" y1="10" x2="176" y2="13.5"/><line x1="186" y1="10" x2="186" y2="13.5"/><line x1="196" y1="10" x2="196" y2="13.5"/><line x1="206" y1="10" x2="206" y2="13.5"/>
        <line x1="216" y1="7" x2="216" y2="13.5"/><line x1="226" y1="10" x2="226" y2="13.5"/><line x1="236" y1="10" x2="236" y2="13.5"/><line x1="246" y1="10" x2="246" y2="13.5"/><line x1="256" y1="10" x2="256" y2="13.5"/>
        <line x1="266" y1="6" x2="266" y2="13.5"/><line x1="276" y1="10" x2="276" y2="13.5"/><line x1="286" y1="10" x2="286" y2="13.5"/><line x1="296" y1="10" x2="296" y2="13.5"/>
      </g>
    </svg>
    <div class="spec-body">
      <div class="spec-head">
        <span class="spec-code">SPECIMEN · NO. 40</span>
        <span class="spec-ratio">OPTICAL <span class="mag-readout">${magText}</span></span>
      </div>
      <h3 class="spec-title">Form follows<br>optical clarity<span class="spec-dot">.</span></h3>
      <p class="spec-copy">Calibrated Swiss grids and tactile optics — every hairline glyph inspected at crisp glass magnification.</p>
      <p class="spec-zh">精密网格与物理折射 · 形式追随光学清晰度</p>
      <div class="spec-foot">
        <span class="spec-calib">GRID 8PT · Δ 0.02MM</span>
      </div>
    </div>
  `;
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
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      position: relative;
      display: flex;
      justify-content: center;
      padding: 6px 4px 8px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Swiss Editorial Specimen Card */
    .specimen-card {
      position: relative;
      width: 100%;
      height: 204px;
      border-radius: 16px;
      background: var(--pg-loupe-card-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F5 100%));
      border: 1px solid var(--pg-loupe-card-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-loupe-card-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-loupe-card-bevel, rgba(23, 23, 23, 0.045)),
        var(--pg-loupe-card-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 32px -10px rgba(23, 23, 23, 0.13));
      cursor: crosshair;
      overflow: visible;
    }

    /* Clipping interior for base typography so card border stays crisp while loupe floats slightly above */
    .card-clip {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 15px;
      overflow: hidden;
    }

    /* Shared Editorial Layer (Identical in Base & Zoom) */
    .spec-layer {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      color: var(--pg-c-ink, #171717);
      pointer-events: none;
    }

    .spec-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, var(--pg-loupe-grid, rgba(23, 23, 23, 0.045)) 1px, transparent 1px),
        linear-gradient(to bottom, var(--pg-loupe-grid, rgba(23, 23, 23, 0.045)) 1px, transparent 1px);
      background-size: 32px 32px;
      background-position: 16px 14px;
    }

    .spec-ruler {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 14px;
      display: block;
      color: var(--pg-c-ink, #171717);
    }

    .spec-body {
      position: relative;
      height: 100%;
      padding: 22px 18px 14px;
      display: flex;
      flex-direction: column;
    }

    .spec-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.1em;
      color: var(--pg-c-muted, #737373);
      margin-bottom: 10px;
    }

    .spec-ratio {
      font-variant-numeric: tabular-nums;
      color: var(--pg-loupe-accent-ink, #525252);
    }

    .spec-title {
      margin: 0 0 8px;
      font-size: 1.375rem;
      font-weight: 650;
      letter-spacing: -0.034em;
      line-height: 1.08;
      color: var(--pg-c-ink, #171717);
    }

    .spec-dot {
      color: #FF6B4A;
    }

    .spec-copy {
      margin: 0 0 6px;
      font-size: 0.65625rem;
      line-height: 1.46;
      letter-spacing: -0.005em;
      color: var(--pg-c-ink-soft, #525252);
      max-width: 266px;
    }

    .spec-zh {
      margin: 0;
      font-size: 0.625rem;
      line-height: 1.4;
      letter-spacing: 0.04em;
      color: var(--pg-c-muted, #737373);
    }

    .spec-foot {
      margin-top: auto;
      padding-top: 8px;
      border-top: 1px solid var(--pg-loupe-rule, rgba(23, 23, 23, 0.07));
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .spec-calib {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.53125rem;
      letter-spacing: 0.08em;
      color: var(--pg-c-muted, #737373);
    }

    /* Floating Optical Loupe Assembly */
    .loupe {
      position: absolute;
      left: 0;
      top: 0;
      width: var(--d, 88px);
      height: var(--d, 88px);
      border-radius: 50%;
      pointer-events: none;
      z-index: 4;
      will-change: transform;
      transform: translate3d(100px, 40px, 0);
    }

    /* Grounded Environmental Shadow Beneath Lens */
    .loupe-shadow {
      position: absolute;
      inset: 1px;
      border-radius: 50%;
      box-shadow:
        var(--pg-loupe-lens-shadow,
          0 14px 28px -5px rgba(18, 16, 14, 0.28),
          0 5px 12px -2px rgba(18, 16, 14, 0.16),
          0 1px 3px rgba(18, 16, 14, 0.12));
      pointer-events: none;
      transition: box-shadow 220ms ease;
    }

    .specimen-card[data-rim="amber"] .loupe-shadow {
      box-shadow:
        var(--pg-loupe-lens-shadow,
          0 14px 28px -5px rgba(18, 16, 14, 0.3),
          0 5px 12px -2px rgba(18, 16, 14, 0.16)),
        0 0 18px -2px rgba(255, 107, 74, 0.24);
    }

    /* Clipped Optical Aperture (Strict Circle Clipping) */
    .loupe-aperture {
      position: absolute;
      inset: 2px;
      display: block;
      border-radius: 50%;
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
      background: var(--pg-loupe-card-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F5 100%));
    }

    /* Magnified Cloned Layer (No will-change so browser rasterizes crisp scaled glyphs) */
    .zoom-content {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
      filter: contrast(1.03);
    }

    /* Subtle Warm Amber Chromatic Edge Refraction Halo */
    .loupe-refraction {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      pointer-events: none;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(255, 255, 255, 0) 64%,
        rgba(255, 118, 82, 0.08) 84%,
        rgba(255, 107, 74, 0.2) 94%,
        rgba(255, 224, 196, 0.26) 98%,
        rgba(23, 23, 23, 0.12) 100%
      );
      box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.42),
        inset 0 0 12px rgba(255, 107, 74, 0.12),
        inset 0 -6px 10px rgba(20, 18, 16, 0.08);
    }

    .specimen-card[data-rim="amber"] .loupe-refraction {
      background: radial-gradient(
        circle at 50% 50%,
        rgba(255, 255, 255, 0) 60%,
        rgba(255, 107, 74, 0.14) 84%,
        rgba(255, 107, 74, 0.3) 95%,
        rgba(255, 232, 206, 0.36) 100%
      );
      box-shadow:
        inset 0 0 0 1px rgba(255, 214, 188, 0.52),
        inset 0 0 14px rgba(255, 107, 74, 0.22);
    }

    /* Convex Glass Top Crescent Glare & Lower Caustic Bounce */
    .loupe-glare {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
    }

    /* Precision Anodized Metal / Amber Rim Outer Bezel */
    .loupe-bezel {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      pointer-events: none;
      padding: 2px;
      background: var(--pg-loupe-rim-metal, conic-gradient(
        from -35deg,
        #D8D5CD 0deg,
        #FFFFFF 48deg,
        #8F8B83 122deg,
        #524F4A 188deg,
        #C7C3BA 264deg,
        #F5F3EE 318deg,
        #D8D5CD 360deg
      ));
      -webkit-mask:
        linear-gradient(#000 0 0) content-box,
        linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask:
        linear-gradient(#000 0 0) content-box,
        linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    .specimen-card[data-rim="amber"] .loupe-bezel {
      background: conic-gradient(
        from -35deg,
        #E05A37 0deg,
        #FFB89E 48deg,
        #C24322 126deg,
        #7C2812 194deg,
        #FF7854 274deg,
        #FFD1BE 322deg,
        #E05A37 360deg
      );
    }

    /* Subtle Outer Chamfer Ring & Micro Cardinal Reticle Ticks */
    .loupe-ring-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
    }

    /* Bottom-Right Auto Glide Switch Pill */
    .glide-toggle {
      position: absolute;
      right: 12px;
      bottom: 10px;
      z-index: 6;
      appearance: none;
      font: inherit;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 22px;
      padding: 0 8px 0 7px;
      border-radius: 999px;
      border: 1px solid var(--pg-loupe-pill-border, rgba(23, 23, 23, 0.11));
      background: var(--pg-loupe-pill-bg, rgba(255, 255, 255, 0.9));
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: var(--pg-c-muted, #666666);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 0 var(--pg-loupe-pill-spec, rgba(255, 255, 255, 0.92)),
        0 1px 3px rgba(23, 23, 23, 0.08);
      transition:
        transform 140ms cubic-bezier(0.34, 1.38, 0.64, 1),
        border-color 180ms ease,
        color 180ms ease,
        background 180ms ease;
    }

    .glide-toggle:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.22));
      color: var(--pg-c-ink, #171717);
    }

    .glide-toggle:active {
      transform: scale(0.94);
    }

    .glide-toggle:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.42);
    }

    .glide-toggle[aria-checked="true"] {
      color: var(--pg-c-ink, #171717);
      border-color: rgba(255, 107, 74, 0.42);
    }

    .glide-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--pg-c-muted, #A3A3A3);
      transition: background 200ms ease, box-shadow 200ms ease;
    }

    .glide-toggle[aria-checked="true"] .glide-dot {
      background: #FF6B4A;
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.22);
    }

    @media (prefers-reduced-motion: reduce) {
      .glide-toggle,
      .loupe-shadow {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage">
    <div class="specimen-card" part="card" data-rim="metal">
      <div class="card-clip">
        <div class="spec-layer base-content"></div>
      </div>

      <div class="loupe" part="loupe" aria-hidden="true">
        <div class="loupe-shadow"></div>
        <span class="loupe-aperture">
          <div class="spec-layer zoom-content"></div>
          <div class="loupe-refraction"></div>
          <svg class="loupe-glare" viewBox="0 0 100 100" fill="none">
            <defs>
              <linearGradient id="pg-loupe-crescent" x1="22%" y1="6%" x2="70%" y2="54%">
                <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.78"/>
                <stop offset="52%" stop-color="#FFFFFF" stop-opacity="0.18"/>
                <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="pg-loupe-caustic" x1="30%" y1="100%" x2="78%" y2="70%">
                <stop offset="0%" stop-color="#FF9B76" stop-opacity="0.34"/>
                <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <path d="M 16 42 C 18 19, 36 8, 60 11 C 71 12.5, 80 18, 84 26 C 72 18, 57 15, 42 19 C 28 23, 21 31, 16 42 Z" fill="url(#pg-loupe-crescent)"/>
            <path d="M 32 88 C 48 94, 68 90, 81 76 C 70 84, 52 87, 32 88 Z" fill="url(#pg-loupe-caustic)"/>
          </svg>
        </span>
        <div class="loupe-bezel"></div>
        <svg class="loupe-ring-svg" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="49.2" stroke="rgba(23,23,23,0.18)" stroke-width="0.7"/>
          <g stroke="currentColor" stroke-opacity="0.22" stroke-width="0.9" stroke-linecap="round">
            <line x1="50" y1="4.5" x2="50" y2="7.5"/>
            <line x1="50" y1="92.5" x2="50" y2="95.5"/>
            <line x1="4.5" y1="50" x2="7.5" y2="50"/>
            <line x1="92.5" y1="50" x2="95.5" y2="50"/>
          </g>
        </svg>
      </div>

      <button
        type="button"
        class="glide-toggle"
        role="switch"
        aria-checked="true"
        aria-label="Toggle auto glide"
      >
        <span class="glide-dot" aria-hidden="true"></span>
        <span>Auto Glide</span>
      </button>
    </div>
  </div>
`;

export class PgOpticalLoupeMagnifier extends HTMLElement {
  static observedAttributes = ['magnification', 'diameter', 'auto-glide', 'rim'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.specimen-card');
    this._baseLayer = this.shadowRoot.querySelector('.base-content');
    this._zoomLayer = this.shadowRoot.querySelector('.zoom-content');
    this._loupe = this.shadowRoot.querySelector('.loupe');
    this._glideBtn = this.shadowRoot.querySelector('.glide-toggle');

    this._magnification = 1.38;
    this._diameter = 88;
    this._autoGlide = true;
    this._rim = 'Matte Metal';

    this._cardW = 316;
    this._cardH = 204;
    this._lx = 166;
    this._ly = 88;
    this._tx = 166;
    this._ty = 88;
    this._hovering = false;
    this._overToggle = false;
    this._phase = 0.45;
    this._raf = 0;
    this._lastTs = 0;
    this._reducedMotion = false;

    const initialMarkup = buildSpecimenMarkup('1.38×');
    this._baseLayer.innerHTML = initialMarkup;
    this._zoomLayer.innerHTML = initialMarkup;

    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onToggleEnter = this._onToggleEnter.bind(this);
    this._onToggleLeave = this._onToggleLeave.bind(this);
    this._onGlideClick = this._onGlideClick.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mql.matches;
    this._onMotionChange = (e) => {
      this._reducedMotion = e.matches;
      if (this._reducedMotion) {
        this._stopLoop();
        this._applyLoupeTransform();
      } else {
        this._startLoop();
      }
    };
    if (this._mql.addEventListener) {
      this._mql.addEventListener('change', this._onMotionChange);
    }

    this._card.addEventListener('pointerenter', this._onPointerEnter);
    this._card.addEventListener('pointermove', this._onPointerMove);
    this._card.addEventListener('pointerleave', this._onPointerLeave);
    this._glideBtn.addEventListener('pointerenter', this._onToggleEnter);
    this._glideBtn.addEventListener('pointerleave', this._onToggleLeave);
    this._glideBtn.addEventListener('click', this._onGlideClick);

    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this._measureCard());
      this._ro.observe(this._card);
    }

    this._syncFromAttributes();
    this._measureCard();
    this._applyLoupeTransform();

    if (!this._reducedMotion && this._autoGlide) {
      this._startLoop();
    }
  }

  disconnectedCallback() {
    this._stopLoop();
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    if (this._mql && this._onMotionChange && this._mql.removeEventListener) {
      this._mql.removeEventListener('change', this._onMotionChange);
    }
    this._card.removeEventListener('pointerenter', this._onPointerEnter);
    this._card.removeEventListener('pointermove', this._onPointerMove);
    this._card.removeEventListener('pointerleave', this._onPointerLeave);
    this._glideBtn.removeEventListener('pointerenter', this._onToggleEnter);
    this._glideBtn.removeEventListener('pointerleave', this._onToggleLeave);
    this._glideBtn.removeEventListener('click', this._onGlideClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'magnification') {
      const m = Number.parseFloat(newVal);
      this._magnification = Number.isFinite(m) ? Math.min(1.8, Math.max(1.2, m)) : 1.38;
      this._updateMagReadout();
      this._applyLoupeTransform();
    } else if (name === 'diameter') {
      const d = Number.parseFloat(newVal);
      this._diameter = Number.isFinite(d) ? Math.min(116, Math.max(64, d)) : 88;
      this._loupe.style.setProperty('--d', `${this._diameter}px`);
      this._applyLoupeTransform();
    } else if (name === 'auto-glide') {
      this._autoGlide = newVal !== 'false';
      this._syncGlideVisual();
      if (!this._reducedMotion && this._autoGlide) this._startLoop();
    } else if (name === 'rim') {
      this._rim = RIM_MAP[newVal] ? newVal : 'Matte Metal';
      this._card.dataset.rim = RIM_MAP[this._rim];
    }
  }

  reset() {
    this._hovering = false;
    this._overToggle = false;
    this._phase = 0.45;
    this._autoGlide = this.getAttribute('auto-glide') !== 'false';
    this._syncGlideVisual();
    this._lx = this._cardW * 0.52;
    this._ly = this._cardH * 0.44;
    this._tx = this._lx;
    this._ty = this._ly;
    this._applyLoupeTransform();
    if (!this._reducedMotion && this._autoGlide) this._startLoop();
  }

  _syncFromAttributes() {
    const m = Number.parseFloat(this.getAttribute('magnification'));
    this._magnification = Number.isFinite(m) ? Math.min(1.8, Math.max(1.2, m)) : 1.38;
    const d = Number.parseFloat(this.getAttribute('diameter'));
    this._diameter = Number.isFinite(d) ? Math.min(116, Math.max(64, d)) : 88;
    this._autoGlide = this.getAttribute('auto-glide') !== 'false';
    const rim = this.getAttribute('rim');
    this._rim = RIM_MAP[rim] ? rim : 'Matte Metal';

    this._loupe.style.setProperty('--d', `${this._diameter}px`);
    this._card.dataset.rim = RIM_MAP[this._rim];
    this._updateMagReadout();
    this._syncGlideVisual();
  }

  _syncGlideVisual() {
    this._glideBtn.setAttribute('aria-checked', this._autoGlide ? 'true' : 'false');
  }

  _updateMagReadout() {
    const text = `${this._magnification.toFixed(2)}×`;
    this.shadowRoot.querySelectorAll('.mag-readout').forEach((el) => {
      el.textContent = text;
    });
  }

  _measureCard() {
    const w = this._card.offsetWidth || 316;
    const h = this._card.offsetHeight || 204;
    this._cardW = w;
    this._cardH = h;
    this._zoomLayer.style.width = `${w}px`;
    this._zoomLayer.style.height = `${h}px`;
    this._applyLoupeTransform();
  }

  _updateTargetFromEvent(e) {
    const rect = this._card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Compensate cleanly for any ancestor CSS scale() (e.g. gallery card fitPreviewToBox)
    const scaleX = rect.width / (this._cardW || 1);
    const scaleY = rect.height / (this._cardH || 1);
    const rawX = (e.clientX - rect.left) / scaleX;
    const rawY = (e.clientY - rect.top) / scaleY;
    const padX = Math.min(26, this._diameter * 0.28);
    const padY = Math.min(24, this._diameter * 0.26);
    this._tx = Math.min(this._cardW - padX, Math.max(padX, rawX));
    this._ty = Math.min(this._cardH - padY, Math.max(padY, rawY));
  }

  _onPointerEnter(e) {
    this._hovering = true;
    if (!this._overToggle) {
      this._updateTargetFromEvent(e);
    }
    if (this._reducedMotion) {
      this._lx = this._tx;
      this._ly = this._ty;
      this._applyLoupeTransform();
    } else {
      this._startLoop();
    }
  }

  _onPointerMove(e) {
    if (this._overToggle) return;
    this._hovering = true;
    this._updateTargetFromEvent(e);
    if (this._reducedMotion) {
      this._lx = this._tx;
      this._ly = this._ty;
      this._applyLoupeTransform();
    } else {
      this._startLoop();
    }
  }

  _onPointerLeave() {
    this._hovering = false;
    this._overToggle = false;
    if (!this._reducedMotion && this._autoGlide) {
      this._startLoop();
    }
  }

  _onToggleEnter() {
    this._overToggle = true;
  }

  _onToggleLeave() {
    this._overToggle = false;
  }

  _onGlideClick(e) {
    e.stopPropagation();
    this._autoGlide = !this._autoGlide;
    this._syncGlideVisual();
    if (!this._reducedMotion && this._autoGlide) {
      this._startLoop();
    }
    this.dispatchEvent(new CustomEvent('pg-loupe-glide', {
      bubbles: true,
      composed: true,
      detail: { autoGlide: this._autoGlide }
    }));
  }

  _applyLoupeTransform() {
    const r = this._diameter / 2;
    const innerR = r - 2; // matches .loupe-aperture inset: 2px
    const ox = this._lx - r;
    const oy = this._ly - r;
    const m = this._magnification;
    const zx = innerR - m * this._lx;
    const zy = innerR - m * this._ly;

    this._loupe.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0)`;
    this._zoomLayer.style.transform = `translate(${zx.toFixed(2)}px, ${zy.toFixed(2)}px) scale(${m.toFixed(3)})`;
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  _tick(ts) {
    this._raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    if (!this._hovering && this._autoGlide) {
      // Graceful slow Lissajous figure-8 trajectory over the editorial headline & copy
      this._phase += dt * 0.68;
      const cx = this._cardW * 0.48;
      const cy = this._cardH * 0.46;
      const rx = Math.max(40, this._cardW * 0.28);
      const ry = Math.max(24, this._cardH * 0.23);
      this._tx = cx + Math.sin(this._phase) * rx;
      this._ty = cy + Math.sin(this._phase * 2) * ry * 0.62;
    }

    // Smooth damped pointer / glide follow (exponential spring-like inertia)
    const rate = this._hovering ? 14.5 : 5.5;
    const alpha = 1 - Math.exp(-dt * rate);
    this._lx += (this._tx - this._lx) * alpha;
    this._ly += (this._ty - this._ly) * alpha;
    this._applyLoupeTransform();

    const dist = Math.hypot(this._tx - this._lx, this._ty - this._ly);
    const keepGoing = !this._reducedMotion && (this._hovering || this._autoGlide || dist > 0.25);
    if (keepGoing) {
      this._raf = requestAnimationFrame(this._tick);
    }
  }
}

if (!customElements.get('pg-optical-loupe-magnifier')) {
  customElements.define('pg-optical-loupe-magnifier', PgOpticalLoupeMagnifier);
}
