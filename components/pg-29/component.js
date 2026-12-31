const ROW_1 = [
  { name: 'Linear', metric: '99.9%', icon: '<circle cx="12" cy="12" r="8"/><line x1="6.5" y1="17.5" x2="17.5" y2="6.5"/>' },
  { name: 'Vercel', metric: '14ms', icon: '<polygon points="12 4 21 19 3 19"/>' },
  { name: 'Stripe', metric: 'Live', icon: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><line x1="3" y1="10.5" x2="21" y2="10.5"/>' },
  { name: 'Raycast', metric: 'v2.4', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
  { name: 'Figma', metric: 'Sync', icon: '<circle cx="9.5" cy="7.5" r="2.5"/><circle cx="14.5" cy="7.5" r="2.5"/><circle cx="9.5" cy="12.5" r="2.5"/><circle cx="14.5" cy="12.5" r="2.5"/><circle cx="9.5" cy="17.5" r="2.5"/>' }
];

const ROW_2 = [
  { name: 'GitHub', metric: 'CI OK', icon: '<circle cx="12" cy="12" r="8"/><polyline points="9.5 10 8 12 9.5 14"/><polyline points="14.5 10 16 12 14.5 14"/>' },
  { name: 'Supabase', metric: 'PG 16', icon: '<ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v11c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-11"/><path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8"/>' },
  { name: 'Cloudflare', metric: 'Edge', icon: '<path d="M18 17H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.3 8a3.8 3.8 0 0 1 .7 9z"/>' },
  { name: 'Notion', metric: 'API', icon: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/>' },
  { name: 'Slack', metric: 'Hook', icon: '<line x1="9" y1="4" x2="9" y2="20"/><line x1="15" y1="4" x2="15" y2="20"/><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/>' }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 344px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      --speed: 1;

      /* Light Matte Ceramic Marquee Card Defaults */
      --tile-bg: var(--pg-marq-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F2 100%));
      --tile-border: var(--pg-marq-border, rgba(23, 23, 23, 0.095));
      --tile-spec: var(--pg-marq-spec, rgba(255, 255, 255, 0.98));
      --tile-shadow: var(--pg-marq-shadow, 0 1px 2px rgba(23, 23, 23, 0.05), 0 6px 14px -4px rgba(23, 23, 23, 0.09));
      --well-bg: var(--pg-marq-well, #F1EFEA);
      --well-border: var(--pg-marq-well-border, rgba(23, 23, 23, 0.075));
      --pill-bg: var(--pg-marq-pill, rgba(23, 23, 23, 0.055));

      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
      --accent: #FF6B4A;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    /* True Alpha Gradient Edge Fade Mask — blends seamlessly into Light & Dark dotted stages */
    .viewport {
      position: relative;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 6px 0;
      overflow: hidden;
      background: transparent;
      user-select: none;
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 13%, #000 87%, transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0%, #000 13%, #000 87%, transparent 100%);
    }

    .row {
      width: 100%;
      overflow: hidden;
      padding: 4px 0;
    }

    .track {
      display: flex;
      width: max-content;
      will-change: transform;
      animation: scroll-left calc(22s / var(--speed)) linear infinite;
    }

    .row[data-dir="right"] .track {
      animation-name: scroll-right;
      animation-duration: calc(25s / var(--speed));
    }

    .viewport[data-reverse="true"] .row[data-dir="left"] .track {
      animation-name: scroll-right;
    }

    .viewport[data-reverse="true"] .row[data-dir="right"] .track {
      animation-name: scroll-left;
    }

    .viewport[data-pause="true"] .row:hover .track {
      animation-play-state: paused;
    }

    .group {
      display: flex;
      align-items: center;
      gap: 9px;
      padding-right: 9px;
      flex-shrink: 0;
    }

    /* ---------- Individual Ceramic / Anodized Mini Card ---------- */
    .tile {
      height: 44px;
      padding: 0 10px 0 8px;
      border-radius: 12px;
      background: var(--tile-bg);
      border: 1px solid var(--tile-border);
      box-shadow:
        inset 0 1px 0 var(--tile-spec),
        var(--tile-shadow);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      transition:
        transform 220ms cubic-bezier(0.34, 1.48, 0.64, 1),
        border-color 180ms ease,
        box-shadow 200ms ease;
    }

    .tile:hover {
      transform: translateY(-2.5px);
      border-color: var(--accent);
      box-shadow:
        inset 0 1px 0 var(--tile-spec),
        0 0 0 2px rgba(255, 107, 74, 0.14),
        var(--tile-shadow);
    }

    .tile-icon {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--well-bg);
      border: 1px solid var(--well-border);
      color: var(--ink);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: color 180ms ease;
    }

    .tile:hover .tile-icon {
      color: var(--accent);
    }

    .tile-name {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: var(--ink);
      white-space: nowrap;
    }

    .tile-metric {
      padding: 2px 6px;
      border-radius: 999px;
      background: var(--pill-bg);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    @keyframes scroll-left {
      from { transform: translate3d(0, 0, 0); }
      to { transform: translate3d(-50%, 0, 0); }
    }

    @keyframes scroll-right {
      from { transform: translate3d(-50%, 0, 0); }
      to { transform: translate3d(0, 0, 0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .track {
        animation: none !important;
      }
      .tile {
        transition: none !important;
      }
    }
  </style>

  <div class="viewport" data-el="viewport" data-pause="true" data-reverse="false" role="region" aria-label="Ecosystem integrations marquee">
    <div class="row" data-el="row-1" data-dir="left">
      <div class="track" data-el="track-1"></div>
    </div>
    <div class="row" data-el="row-2" data-dir="right">
      <div class="track" data-el="track-2"></div>
    </div>
  </div>
`;

export class PgInfiniteKineticMarquee extends HTMLElement {
  static observedAttributes = ['speed', 'pause-on-hover', 'rows', 'reverse'];

  #els = {};
  #bound = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this.#els = {
        viewport: q('[data-el="viewport"]'),
        row2: q('[data-el="row-2"]'),
        track1: q('[data-el="track-1"]'),
        track2: q('[data-el="track-2"]')
      };

      this.#populateTrack(this.#els.track1, ROW_1);
      this.#populateTrack(this.#els.track2, ROW_2);
      this.#bound = true;
    }
    this.#syncFromAttributes();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#syncFromAttributes();
  }

  reset() {
    this.#syncFromAttributes();
  }

  #populateTrack(trackEl, items) {
    const buildGroup = (isClone) => {
      const group = document.createElement('div');
      group.className = 'group';
      if (isClone) group.setAttribute('aria-hidden', 'true');
      group.innerHTML = items.map((item) => `
        <div class="tile">
          <span class="tile-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${item.icon}</svg>
          </span>
          <span class="tile-name">${item.name}</span>
          <span class="tile-metric">${item.metric}</span>
        </div>
      `).join('');
      return group;
    };

    trackEl.innerHTML = '';
    trackEl.append(buildGroup(false), buildGroup(true));
  }

  #syncFromAttributes() {
    const rawSpeed = Number(this.getAttribute('speed'));
    const speed = Number.isFinite(rawSpeed) ? Math.max(0.4, Math.min(2.4, rawSpeed)) : 1.0;
    this.style.setProperty('--speed', String(speed));

    const pauseOnHover = this.getAttribute('pause-on-hover') !== 'false';
    const singleRow = this.getAttribute('rows') === 'Single';
    const reverse = this.getAttribute('reverse') === 'true';

    this.#els.viewport.dataset.pause = String(pauseOnHover);
    this.#els.viewport.dataset.reverse = String(reverse);
    this.#els.row2.hidden = singleRow;
  }
}

if (!customElements.get('pg-infinite-kinetic-marquee')) {
  customElements.define('pg-infinite-kinetic-marquee', PgInfiniteKineticMarquee);
}
