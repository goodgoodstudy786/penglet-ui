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
      --spot-r: 150px;
      --spot-intensity: 1;

      /* Light Matte Ceramic Bento Defaults */
      --bento-border: var(--pg-spot-border, rgba(23, 23, 23, 0.1));
      --bento-bg: var(--pg-spot-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F2 100%));
      --bento-spec: var(--pg-spot-spec, rgba(255, 255, 255, 0.96));
      --bento-shadow: var(--pg-spot-shadow, 0 1px 2px rgba(23, 23, 23, 0.05), 0 10px 24px -6px rgba(23, 23, 23, 0.09));
      --well-bg: var(--pg-spot-well, #F1EFEA);
      --well-border: var(--pg-spot-well-border, rgba(23, 23, 23, 0.08));
      --dock-bg: var(--pg-toast-dock-bg, rgba(23, 23, 23, 0.055));
      --dock-border: var(--pg-toast-dock-border, rgba(23, 23, 23, 0.075));
      --dock-shadow: var(--pg-toast-dock-shadow, inset 0 1px 2px rgba(23, 23, 23, 0.07), 0 1px 0 rgba(255, 255, 255, 0.85));
      --key-bg: var(--pg-comp-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F2F0EC 100%));
      --key-shadow: var(--pg-comp-key-shadow, 0 1px 2px rgba(23, 23, 23, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.94));
      --key-pressed: var(--pg-comp-key-pressed, inset 0 1.5px 3px rgba(23, 23, 23, 0.2));

      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
      --accent: #FF6B4A;

      /* Spotlight Hue Tokens (Default Amber) */
      --spot-border-color: rgba(255, 107, 74, 0.88);
      --spot-surface-color: rgba(255, 138, 92, 0.14);
      --chart-stroke: #FF6B4A;
      --chart-fill: rgba(255, 107, 74, 0.16);
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 4px 0;
      background: transparent;
      user-select: none;
    }

    .stage[data-hue="Amber"] {
      --spot-border-color: var(--pg-spot-amber-b, rgba(255, 107, 74, 0.88));
      --spot-surface-color: var(--pg-spot-amber-s, rgba(255, 138, 92, 0.14));
      --chart-stroke: #FF6B4A;
      --chart-fill: rgba(255, 107, 74, 0.16);
    }

    .stage[data-hue="Warm White"] {
      --spot-border-color: var(--pg-spot-white-b, rgba(160, 148, 132, 0.85));
      --spot-surface-color: var(--pg-spot-white-s, rgba(214, 204, 188, 0.2));
      --chart-stroke: var(--ink);
      --chart-fill: rgba(120, 113, 108, 0.14);
    }

    .stage[data-hue="Emerald"] {
      --spot-border-color: var(--pg-spot-emerald-b, rgba(16, 185, 129, 0.85));
      --spot-surface-color: var(--pg-spot-emerald-s, rgba(16, 185, 129, 0.13));
      --chart-stroke: var(--pg-c-emerald, #059669);
      --chart-fill: rgba(16, 185, 129, 0.16);
    }

    /* ---------- Dual Bento Spotlight Grid ---------- */
    .grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .bento-card {
      position: relative;
      height: 146px;
      padding: 1px;
      border-radius: 16px;
      background: var(--bento-border);
      box-shadow: var(--bento-shadow);
      overflow: hidden;
      --mx: 50%;
      --my: 50%;
      --spot-alpha: 0.72;
    }

    /* 1px Illuminated Border Spotlight Layer */
    .border-glow {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: radial-gradient(
        var(--spot-r) circle at var(--mx) var(--my),
        var(--spot-border-color) 0%,
        transparent 72%
      );
      opacity: calc(var(--spot-alpha) * var(--spot-intensity));
      transition: opacity 220ms ease;
    }

    .card-body {
      position: relative;
      z-index: 1;
      height: 100%;
      padding: 12px 12px 11px;
      border-radius: 15px;
      background: var(--bento-bg);
      box-shadow: inset 0 1px 0 var(--bento-spec);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }

    /* Subtle Surface Gloss Layer */
    .surface-glow {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: radial-gradient(
        calc(var(--spot-r) * 1.15) circle at var(--mx) var(--my),
        var(--spot-surface-color) 0%,
        transparent 70%
      );
      opacity: calc(var(--spot-alpha) * var(--spot-intensity));
      transition: opacity 220ms ease;
    }

    .card-top {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .tag {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--muted);
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--chart-stroke);
      box-shadow: 0 0 6px var(--chart-stroke);
    }

    /* Card 1 Sparkline Well */
    .spark-well {
      position: relative;
      z-index: 2;
      height: 44px;
      border-radius: 10px;
      background: var(--well-bg);
      border: 1px solid var(--well-border);
      padding: 6px 6px 4px;
      display: flex;
      align-items: flex-end;
      overflow: hidden;
    }

    .spark-svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    /* Card 2 Modular Icon Well */
    .mod-well {
      position: relative;
      z-index: 2;
      width: 42px;
      height: 42px;
      border-radius: 11px;
      background: var(--well-bg);
      border: 1px solid var(--well-border);
      box-shadow: inset 0 1px 0 var(--bento-spec);
      color: var(--ink);
      display: grid;
      place-items: center;
    }

    .card-foot {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .metric {
      font-size: 14px;
      font-weight: 650;
      letter-spacing: -0.02em;
      color: var(--ink);
      line-height: 1.15;
      font-variant-numeric: tabular-nums;
    }

    .caption {
      font-size: 10.5px;
      color: var(--muted);
      line-height: 1.25;
    }

    /* ---------- Compact Auto Sweep Button ---------- */
    .sweep-btn {
      appearance: none;
      height: 28px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--dock-border);
      background: var(--key-bg);
      box-shadow: var(--key-shadow);
      color: var(--ink);
      font: inherit;
      font-size: 11px;
      font-weight: 560;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      transition:
        transform 120ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 160ms ease,
        color 160ms ease,
        box-shadow 160ms ease;
    }

    .sweep-btn:hover {
      border-color: color-mix(in srgb, var(--chart-stroke) 45%, var(--dock-border));
    }

    .sweep-btn:active {
      transform: scale(0.95);
      box-shadow: var(--key-pressed);
    }

    .sweep-btn[aria-pressed="true"] {
      border-color: color-mix(in srgb, var(--chart-stroke) 55%, var(--dock-border));
      color: var(--chart-stroke);
    }

    .sweep-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--muted);
      opacity: 0.55;
      transition: background-color 180ms ease, box-shadow 180ms ease, opacity 180ms ease;
    }

    .sweep-btn[aria-pressed="true"] .sweep-dot {
      background: var(--chart-stroke);
      opacity: 1;
      box-shadow: 0 0 7px var(--chart-stroke);
    }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .border-glow,
      .surface-glow,
      .sweep-btn {
        transition: none !important;
      }
    }
  </style>

  <div class="stage" data-el="stage" data-hue="Amber">
    <div class="grid" data-el="grid">
      <!-- Card 1: 12ms Latency -->
      <article class="bento-card" data-el="card-1">
        <span class="border-glow" aria-hidden="true"></span>
        <div class="card-body">
          <span class="surface-glow" aria-hidden="true"></span>
          <div class="card-top">
            <span class="tag">Edge</span>
            <span class="pulse-dot" aria-hidden="true"></span>
          </div>
          <div class="spark-well" aria-hidden="true">
            <svg class="spark-svg" viewBox="0 0 120 32" preserveAspectRatio="none">
              <path d="M0 26 L16 24 L30 25 L46 18 L60 20 L74 11 L90 15 L106 8 L120 10 L120 32 L0 32 Z" fill="var(--chart-fill)"/>
              <polyline points="0 26 16 24 30 25 46 18 60 20 74 11 90 15 106 8 120 10" fill="none" stroke="var(--chart-stroke)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="106" cy="8" r="2.6" fill="var(--chart-stroke)"/>
            </svg>
          </div>
          <div class="card-foot">
            <span class="metric">12ms Latency</span>
            <span class="caption">Global edge relay</span>
          </div>
        </div>
      </article>

      <!-- Card 2: Zero Deps -->
      <article class="bento-card" data-el="card-2">
        <span class="border-glow" aria-hidden="true"></span>
        <div class="card-body">
          <span class="surface-glow" aria-hidden="true"></span>
          <div class="card-top">
            <span class="tag">Native</span>
          </div>
          <div class="mod-well" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/>
              <path d="M12 12l8-4.5"/>
              <path d="M12 12v9"/>
              <path d="M12 12L4 7.5"/>
            </svg>
          </div>
          <div class="card-foot">
            <span class="metric">Zero Deps</span>
            <span class="caption">Pure Shadow DOM</span>
          </div>
        </div>
      </article>
    </div>

    <button type="button" class="sweep-btn" data-el="sweep-btn" aria-pressed="false">
      <span class="sweep-dot" aria-hidden="true"></span>
      <span>Auto Sweep</span>
    </button>
  </div>
`;

export class PgSpotlightFeatureGrid extends HTMLElement {
  static observedAttributes = ['radius', 'intensity', 'hue', 'auto-sweep'];

  #els = {};
  #bound = false;
  #autoSweep = false;
  #hovering = false;
  #rafId = null;
  #sweepStart = 0;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this.#els = {
        stage: q('[data-el="stage"]'),
        grid: q('[data-el="grid"]'),
        cards: [q('[data-el="card-1"]'), q('[data-el="card-2"]')],
        sweepBtn: q('[data-el="sweep-btn"]')
      };
      this.#wireEvents();
      this.#bound = true;
    }

    this.#syncFromAttributes();
    requestAnimationFrame(() => this.#placeRestingSpot());
  }

  disconnectedCallback() {
    this.#stopSweep();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#syncFromAttributes();
  }

  reset() {
    this.#stopSweep();
    this.#hovering = false;
    this.#syncFromAttributes();
    this.#placeRestingSpot();
  }

  #wireEvents() {
    const grid = this.#els.grid;

    grid.addEventListener('pointerenter', () => {
      this.#hovering = true;
    });

    grid.addEventListener('pointermove', (event) => {
      this.#hovering = true;
      this.#updateFromClientPoint(event.clientX, event.clientY, 1);
    });

    grid.addEventListener('pointerleave', () => {
      this.#hovering = false;
      if (!this.#autoSweep) {
        this.#placeRestingSpot();
      }
    });

    this.#els.sweepBtn.addEventListener('click', () => {
      this.#autoSweep = !this.#autoSweep;
      this.#els.sweepBtn.setAttribute('aria-pressed', String(this.#autoSweep));
      if (this.#autoSweep) {
        this.#startSweep();
      } else {
        this.#stopSweep();
        if (!this.#hovering) this.#placeRestingSpot();
      }
      this.dispatchEvent(new CustomEvent('pg-spotlight-sweep', {
        detail: { active: this.#autoSweep },
        bubbles: true,
        composed: true
      }));
    });
  }

  #updateFromClientPoint(clientX, clientY, alpha = 1) {
    this.#els.cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scaleX = rect.width / (card.offsetWidth || rect.width);
      const scaleY = rect.height / (card.offsetHeight || rect.height);
      const x = (clientX - rect.left) / (scaleX || 1);
      const y = (clientY - rect.top) / (scaleY || 1);
      card.style.setProperty('--mx', `${x.toFixed(1)}px`);
      card.style.setProperty('--my', `${y.toFixed(1)}px`);
      card.style.setProperty('--spot-alpha', String(alpha));
    });
  }

  #updateFromGridNormalized(nx, ny, alpha = 1) {
    const gridRect = this.#els.grid.getBoundingClientRect();
    if (!gridRect.width || !gridRect.height) return;
    const cx = gridRect.left + gridRect.width * nx;
    const cy = gridRect.top + gridRect.height * ny;
    this.#updateFromClientPoint(cx, cy, alpha);
  }

  #placeRestingSpot() {
    // Soft resting beam straddling the shared seam between both Bento cards
    this.#updateFromGridNormalized(0.5, 0.34, 0.78);
  }

  #startSweep() {
    this.#stopSweep();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.#placeRestingSpot();
      return;
    }
    this.#sweepStart = performance.now();
    const tick = (now) => {
      if (!this.#autoSweep) return;
      if (!this.#hovering) {
        const t = ((now - this.#sweepStart) / 2800) * Math.PI * 2;
        const nx = 0.5 + 0.56 * Math.sin(t);
        const ny = 0.46 + 0.28 * Math.sin(t * 2);
        this.#updateFromGridNormalized(nx, ny, 1);
      }
      this.#rafId = requestAnimationFrame(tick);
    };
    this.#rafId = requestAnimationFrame(tick);
  }

  #stopSweep() {
    if (this.#rafId) {
      cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }
  }

  #syncFromAttributes() {
    const rawR = Number(this.getAttribute('radius'));
    const radius = Number.isFinite(rawR) ? Math.max(80, Math.min(240, rawR)) : 150;
    this.style.setProperty('--spot-r', `${radius}px`);

    const rawI = Number(this.getAttribute('intensity'));
    const intensity = Number.isFinite(rawI) ? Math.max(0.3, Math.min(1.5, rawI)) : 1.0;
    this.style.setProperty('--spot-intensity', String(intensity));

    const rawHue = this.getAttribute('hue');
    const hue = ['Amber', 'Warm White', 'Emerald'].includes(rawHue) ? rawHue : 'Amber';
    this.#els.stage.dataset.hue = hue;

    this.#autoSweep = this.getAttribute('auto-sweep') === 'true';
    this.#els.sweepBtn.setAttribute('aria-pressed', String(this.#autoSweep));
    if (this.#autoSweep) {
      this.#startSweep();
    } else {
      this.#stopSweep();
    }
  }
}

if (!customElements.get('pg-spotlight-feature-grid')) {
  customElements.define('pg-spotlight-feature-grid', PgSpotlightFeatureGrid);
}
