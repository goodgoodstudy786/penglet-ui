const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 320px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      --pos: 52%;

      /* Light / Dark Inherited Studio Frame Tokens */
      --frame-border: var(--pg-split-border, rgba(23, 23, 23, 0.12));
      --frame-spec: var(--pg-split-spec, rgba(255, 255, 255, 0.85));
      --frame-shadow: var(--pg-split-shadow, 0 2px 4px rgba(23, 23, 23, 0.08), 0 14px 30px -8px rgba(23, 23, 23, 0.16));
      --before-bg: var(--pg-split-before-bg, #ECEAE3);
      --before-grid: var(--pg-split-before-grid, rgba(23, 23, 23, 0.065));
      --before-stroke: var(--pg-split-before-stroke, #6E6B64);
      --before-stroke-soft: var(--pg-split-before-stroke-soft, rgba(23, 23, 23, 0.24));
      --before-fill: var(--pg-split-before-fill, rgba(23, 23, 23, 0.04));
      --pill-bg: var(--pg-split-pill-bg, rgba(24, 23, 21, 0.62));
      --pill-border: var(--pg-split-pill-border, rgba(255, 255, 255, 0.16));
      --handle-bg: var(--pg-split-handle-bg, linear-gradient(180deg, #FFFFFF 0%, #ECEAE4 100%));
      --handle-ink: var(--pg-split-handle-ink, #171717);
      --handle-border: var(--pg-split-handle-border, rgba(23, 23, 23, 0.14));
      --handle-shadow: var(--pg-split-handle-shadow, 0 2px 8px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.96));
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .frame {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 10;
      min-height: 190px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid var(--frame-border);
      box-shadow: var(--frame-shadow);
      background: var(--before-bg);
      user-select: none;
      touch-action: none;
      cursor: ew-resize;
      isolation: isolate;
    }

    .frame[data-orientation="Vertical"] {
      cursor: ns-resize;
    }

    /* Inner specular 1px frame bevel */
    .frame::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: inset 0 1px 0 var(--frame-spec), inset 0 0 0 1px rgba(255, 255, 255, 0.06);
      pointer-events: none;
      z-index: 6;
    }

    .layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    /* After Layer (Base Full Rendered Scene) */
    .layer-after {
      z-index: 1;
    }

    /* Before Layer (Clipped Wireframe Blueprint Overlay) */
    .layer-before {
      z-index: 2;
      background-color: var(--before-bg);
      background-image:
        linear-gradient(to right, var(--before-grid) 1px, transparent 1px),
        linear-gradient(to bottom, var(--before-grid) 1px, transparent 1px);
      background-size: 16px 16px;
      clip-path: inset(0 calc(100% - var(--pos)) 0 0);
      will-change: clip-path;
    }

    .frame[data-orientation="Vertical"] .layer-before {
      clip-path: inset(0 0 calc(100% - var(--pos)) 0);
    }

    .frame[data-animate="true"] .layer-before {
      transition: clip-path 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .scene-svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    /* Toggle Amber vs Emerald After Render */
    .render-amber,
    .render-emerald {
      opacity: 0;
      transition: opacity 280ms ease;
    }

    .frame[data-accent="Amber"] .render-amber {
      opacity: 1;
    }

    .frame[data-accent="Emerald"] .render-emerald {
      opacity: 1;
    }

    /* ---------- Divider Hairline + Anodized Physical Handle ---------- */
    .divider {
      position: absolute;
      z-index: 4;
      top: 0;
      bottom: 0;
      left: var(--pos);
      width: 1.5px;
      transform: translateX(-50%);
      background: rgba(255, 255, 255, 0.88);
      box-shadow: 0 0 10px rgba(0, 0, 0, 0.32);
      pointer-events: none;
    }

    .frame[data-orientation="Vertical"] .divider {
      top: var(--pos);
      bottom: auto;
      left: 0;
      right: 0;
      width: auto;
      height: 1.5px;
      transform: translateY(-50%);
    }

    .frame[data-animate="true"] .divider {
      transition: left 260ms cubic-bezier(0.22, 1, 0.36, 1), top 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .handle {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      background: var(--handle-bg);
      border: 1px solid var(--handle-border);
      box-shadow: var(--handle-shadow);
      color: var(--handle-ink);
      display: grid;
      place-items: center;
      transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease;
    }

    .frame[data-dragging="true"] .handle {
      transform: translate(-50%, -50%) scale(1.08);
      box-shadow: 0 0 0 4px rgba(255, 107, 74, 0.24), var(--handle-shadow);
    }

    .handle-icon {
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .frame[data-orientation="Vertical"] .handle-icon {
      transform: rotate(90deg);
    }

    /* ---------- Corner Frosted Badges & Live Readout ---------- */
    .corner-badge {
      position: absolute;
      z-index: 5;
      height: 21px;
      padding: 0 8px;
      border-radius: 999px;
      background: var(--pill-bg);
      border: 1px solid var(--pill-border);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #F5F4F0;
      font-size: 10px;
      font-weight: 550;
      letter-spacing: 0.03em;
      display: inline-flex;
      align-items: center;
      pointer-events: none;
    }

    .badge-before {
      top: 10px;
      left: 10px;
    }

    .badge-after {
      top: 10px;
      right: 10px;
    }

    .frame[data-orientation="Vertical"] .badge-after {
      top: auto;
      bottom: 10px;
      right: auto;
      left: 10px;
    }

    .badge-percent {
      bottom: 10px;
      right: 10px;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0;
    }

    .frame:focus-visible {
      outline: 2px solid #FF6B4A;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .layer-before,
      .divider,
      .handle,
      .render-amber,
      .render-emerald {
        transition: none !important;
      }
    }
  </style>

  <div
    class="frame trigger"
    data-el="frame"
    data-orientation="Horizontal"
    data-accent="Amber"
    data-dragging="false"
    data-animate="false"
    role="slider"
    tabindex="0"
    aria-label="Before and after split comparison"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow="52"
  >
    <!-- AFTER LAYER: Warm Amber / Emerald Optical Architectural Render -->
    <div class="layer layer-after" aria-hidden="true">
      <svg class="scene-svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
        <defs>
          <!-- Amber Sunset Studio Palette -->
          <linearGradient id="amb-sky" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#1E1410"/>
            <stop offset="48%" stop-color="#7C2D12"/>
            <stop offset="82%" stop-color="#EA580C"/>
            <stop offset="100%" stop-color="#FDBA74"/>
          </linearGradient>
          <radialGradient id="amb-sun" cx="68%" cy="32%" r="36%">
            <stop offset="0%" stop-color="#FFF7ED" stop-opacity="1"/>
            <stop offset="28%" stop-color="#FDBA74" stop-opacity="0.9"/>
            <stop offset="65%" stop-color="#FF6B4A" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#FF6B4A" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="amb-wall-lit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE68A"/>
            <stop offset="45%" stop-color="#D97706"/>
            <stop offset="100%" stop-color="#451A03"/>
          </linearGradient>
          <linearGradient id="amb-wall-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3B1D12"/>
            <stop offset="100%" stop-color="#170E0B"/>
          </linearGradient>
          <linearGradient id="amb-floor" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#1C1410"/>
            <stop offset="55%" stop-color="#431E10"/>
            <stop offset="100%" stop-color="#9A3412"/>
          </linearGradient>

          <!-- Emerald Nordic Studio Palette -->
          <linearGradient id="em-sky" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#0C1716"/>
            <stop offset="48%" stop-color="#11423C"/>
            <stop offset="84%" stop-color="#0D9488"/>
            <stop offset="100%" stop-color="#6EE7B7"/>
          </linearGradient>
          <radialGradient id="em-sun" cx="68%" cy="32%" r="36%">
            <stop offset="0%" stop-color="#ECFDF5" stop-opacity="1"/>
            <stop offset="28%" stop-color="#6EE7B7" stop-opacity="0.88"/>
            <stop offset="65%" stop-color="#10B981" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="em-wall-lit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#A7F3D0"/>
            <stop offset="48%" stop-color="#059669"/>
            <stop offset="100%" stop-color="#064E3B"/>
          </linearGradient>
          <linearGradient id="em-wall-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#132D2A"/>
            <stop offset="100%" stop-color="#0B1615"/>
          </linearGradient>
          <linearGradient id="em-floor" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0D1918"/>
            <stop offset="55%" stop-color="#133A34"/>
            <stop offset="100%" stop-color="#0F766E"/>
          </linearGradient>
        </defs>

        <!-- Amber Render Group -->
        <g class="render-amber">
          <rect width="320" height="200" fill="url(#amb-sky)"/>
          <circle cx="218" cy="64" r="68" fill="url(#amb-sun)"/>
          <circle cx="218" cy="64" r="22" fill="#FFF7ED" opacity="0.92"/>
          <!-- Distant Pavilion Silhouette -->
          <rect x="44" y="88" width="66" height="60" rx="2" fill="#2A1610" opacity="0.72"/>
          <!-- Main Brutalist Monolith -->
          <rect x="86" y="54" width="122" height="94" rx="4" fill="url(#amb-wall-shade)"/>
          <rect x="158" y="54" width="50" height="94" rx="2" fill="url(#amb-wall-lit)" opacity="0.88"/>
          <!-- Sculpted Archway -->
          <path d="M122 148 V102 A24 24 0 0 1 170 102 V148 Z" fill="#140C09"/>
          <path d="M146 78 A24 24 0 0 1 170 102 V148 H158 V103 A14 14 0 0 0 146 89 Z" fill="#FDBA74" opacity="0.48"/>
          <!-- Floating Cantilever Canopy -->
          <rect x="64" y="48" width="164" height="8" rx="3" fill="#291710"/>
          <rect x="136" y="48" width="92" height="2" fill="#FED7AA" opacity="0.85"/>
          <!-- Reflective Terrace & Water Caustics -->
          <rect x="0" y="148" width="320" height="52" fill="url(#amb-floor)"/>
          <line x1="0" y1="148.5" x2="320" y2="148.5" stroke="#FDBA74" stroke-opacity="0.45" stroke-width="1"/>
          <ellipse cx="216" cy="164" rx="54" ry="5" fill="#FDBA74" opacity="0.32"/>
          <ellipse cx="206" cy="178" rx="34" ry="3" fill="#FF6B4A" opacity="0.28"/>
        </g>

        <!-- Emerald Render Group -->
        <g class="render-emerald">
          <rect width="320" height="200" fill="url(#em-sky)"/>
          <circle cx="218" cy="64" r="68" fill="url(#em-sun)"/>
          <circle cx="218" cy="64" r="22" fill="#ECFDF5" opacity="0.92"/>
          <rect x="44" y="88" width="66" height="60" rx="2" fill="#0F2623" opacity="0.72"/>
          <rect x="86" y="54" width="122" height="94" rx="4" fill="url(#em-wall-shade)"/>
          <rect x="158" y="54" width="50" height="94" rx="2" fill="url(#em-wall-lit)" opacity="0.88"/>
          <path d="M122 148 V102 A24 24 0 0 1 170 102 V148 Z" fill="#081312"/>
          <path d="M146 78 A24 24 0 0 1 170 102 V148 H158 V103 A14 14 0 0 0 146 89 Z" fill="#6EE7B7" opacity="0.45"/>
          <rect x="64" y="48" width="164" height="8" rx="3" fill="#102724"/>
          <rect x="136" y="48" width="92" height="2" fill="#A7F3D0" opacity="0.85"/>
          <rect x="0" y="148" width="320" height="52" fill="url(#em-floor)"/>
          <line x1="0" y1="148.5" x2="320" y2="148.5" stroke="#6EE7B7" stroke-opacity="0.42" stroke-width="1"/>
          <ellipse cx="216" cy="164" rx="54" ry="5" fill="#6EE7B7" opacity="0.28"/>
          <ellipse cx="206" cy="178" rx="34" ry="3" fill="#2DD4BF" opacity="0.24"/>
        </g>
      </svg>
    </div>

    <!-- BEFORE LAYER: Minimalist Architectural Wireframe / Technical Sketch -->
    <div class="layer layer-before" aria-hidden="true">
      <svg class="scene-svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
        <!-- Dashed Orbital Construction Guides -->
        <circle cx="218" cy="64" r="36" fill="none" stroke="var(--before-stroke-soft)" stroke-width="1" stroke-dasharray="3 3"/>
        <circle cx="218" cy="64" r="22" fill="none" stroke="var(--before-stroke)" stroke-width="1.15"/>
        <line x1="192" y1="64" x2="244" y2="64" stroke="var(--before-stroke-soft)" stroke-width="0.9"/>
        <line x1="218" y1="38" x2="218" y2="90" stroke="var(--before-stroke-soft)" stroke-width="0.9"/>

        <!-- Distant Pavilion Wireframe -->
        <rect x="44" y="88" width="66" height="60" rx="2" fill="var(--before-fill)" stroke="var(--before-stroke-soft)" stroke-width="1" stroke-dasharray="4 3"/>

        <!-- Main Monolith Wireframe Elevation -->
        <rect x="86" y="54" width="122" height="94" rx="4" fill="var(--before-fill)" stroke="var(--before-stroke)" stroke-width="1.25"/>
        <line x1="158" y1="54" x2="158" y2="148" stroke="var(--before-stroke-soft)" stroke-width="1" stroke-dasharray="3 3"/>

        <!-- Archway Technical Lines -->
        <path d="M122 148 V102 A24 24 0 0 1 170 102 V148 Z" fill="none" stroke="var(--before-stroke)" stroke-width="1.2"/>
        <line x1="146" y1="74" x2="146" y2="148" stroke="var(--before-stroke-soft)" stroke-width="0.9" stroke-dasharray="2 3"/>

        <!-- Cantilever Canopy Wireframe -->
        <rect x="64" y="48" width="164" height="8" rx="3" fill="var(--before-fill)" stroke="var(--before-stroke)" stroke-width="1.2"/>

        <!-- CAD Dimension Lines -->
        <line x1="64" y1="36" x2="228" y2="36" stroke="var(--before-stroke-soft)" stroke-width="0.9"/>
        <line x1="64" y1="32" x2="64" y2="40" stroke="var(--before-stroke)" stroke-width="1"/>
        <line x1="228" y1="32" x2="228" y2="40" stroke="var(--before-stroke)" stroke-width="1"/>

        <!-- Ground Horizon & Perspective Guides -->
        <line x1="0" y1="148.5" x2="320" y2="148.5" stroke="var(--before-stroke)" stroke-width="1.2"/>
        <line x1="40" y1="148.5" x2="12" y2="200" stroke="var(--before-stroke-soft)" stroke-width="0.9"/>
        <line x1="112" y1="148.5" x2="96" y2="200" stroke="var(--before-stroke-soft)" stroke-width="0.9"/>
        <line x1="208" y1="148.5" x2="228" y2="200" stroke="var(--before-stroke-soft)" stroke-width="0.9"/>
      </svg>
    </div>

    <!-- Split Hairline & Anodized Circular Physical Handle -->
    <div class="divider" data-el="divider" aria-hidden="true">
      <div class="handle">
        <svg class="handle-icon" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="5.5 4.5 2.5 8 5.5 11.5"/>
          <polyline points="10.5 4.5 13.5 8 10.5 11.5"/>
        </svg>
      </div>
    </div>

    <span class="corner-badge badge-before">Before</span>
    <span class="corner-badge badge-after">After</span>
    <span class="corner-badge badge-percent" data-el="percent">52%</span>
  </div>
`;

export class PgBeforeAfterSplitSlider extends HTMLElement {
  static observedAttributes = ['position', 'orientation', 'show-percent', 'accent'];

  #els = {};
  #bound = false;
  #position = 52;
  #orientation = 'Horizontal';
  #showPercent = true;
  #accent = 'Amber';
  #dragging = false;
  #animTimer = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this.#els = {
        frame: q('[data-el="frame"]'),
        percent: q('[data-el="percent"]')
      };
      this.#wireEvents();
      this.#bound = true;
    }
    this.#syncFromAttributes();
  }

  disconnectedCallback() {
    if (this.#animTimer) {
      clearTimeout(this.#animTimer);
      this.#animTimer = null;
    }
  }

  attributeChangedCallback() {
    if (this.#bound) this.#syncFromAttributes();
  }

  reset() {
    this.#syncFromAttributes();
  }

  #wireEvents() {
    const frame = this.#els.frame;

    const calcFromEvent = (event) => {
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return this.#position;
      const ratio = this.#orientation === 'Vertical'
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width;
      return Math.round(Math.max(0, Math.min(100, ratio * 100)));
    };

    frame.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.#dragging = true;
      frame.dataset.dragging = 'true';
      try {
        frame.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture error on synthetic events
      }
      const next = calcFromEvent(event);
      this.#setPosition(next, { animate: true, emit: true });
    });

    frame.addEventListener('pointermove', (event) => {
      if (!this.#dragging) return;
      const next = calcFromEvent(event);
      this.#setPosition(next, { animate: false, emit: true });
    });

    const endDrag = (event) => {
      if (!this.#dragging) return;
      this.#dragging = false;
      frame.dataset.dragging = 'false';
      try {
        frame.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if not captured
      }
    };

    frame.addEventListener('pointerup', endDrag);
    frame.addEventListener('pointercancel', endDrag);

    frame.addEventListener('keydown', (event) => {
      const step = event.shiftKey ? 10 : 2;
      let delta = 0;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') delta = -step;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') delta = step;
      if (!delta) return;
      event.preventDefault();
      this.#setPosition(Math.max(0, Math.min(100, this.#position + delta)), { animate: true, emit: true });
    });
  }

  #setPosition(value, { animate = false, emit = false } = {}) {
    this.#position = Math.max(0, Math.min(100, Math.round(value)));
    if (animate) {
      this.#els.frame.dataset.animate = 'true';
      if (this.#animTimer) clearTimeout(this.#animTimer);
      this.#animTimer = setTimeout(() => {
        if (this.#els.frame) this.#els.frame.dataset.animate = 'false';
      }, 270);
    } else {
      this.#els.frame.dataset.animate = 'false';
    }

    this.style.setProperty('--pos', `${this.#position}%`);
    this.#els.frame.setAttribute('aria-valuenow', String(this.#position));
    this.#els.percent.textContent = `${this.#position}%`;

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-split-change', {
        detail: { position: this.#position, orientation: this.#orientation },
        bubbles: true,
        composed: true
      }));
    }
  }

  #syncFromAttributes() {
    const rawPos = Number(this.getAttribute('position'));
    const nextPos = Number.isFinite(rawPos) ? Math.max(0, Math.min(100, rawPos)) : 52;
    this.#orientation = this.getAttribute('orientation') === 'Vertical' ? 'Vertical' : 'Horizontal';
    this.#showPercent = this.getAttribute('show-percent') !== 'false';
    this.#accent = this.getAttribute('accent') === 'Emerald' ? 'Emerald' : 'Amber';

    this.#els.frame.dataset.orientation = this.#orientation;
    this.#els.frame.dataset.accent = this.#accent;
    this.#els.frame.setAttribute('aria-orientation', this.#orientation.toLowerCase());
    this.#els.percent.hidden = !this.#showPercent;

    this.#setPosition(nextPos, { animate: false, emit: false });
  }
}

if (!customElements.get('pg-before-after-split-slider')) {
  customElements.define('pg-before-after-split-slider', PgBeforeAfterSplitSlider);
}
