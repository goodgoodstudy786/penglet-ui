const MATERIAL_MAP = {
  'Frosted Glass': 'frosted',
  'Warm Obsidian': 'obsidian',
  'Amber Tint': 'amber'
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 272px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }

    .stage {
      position: relative;
      width: 100%;
      height: 214px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 14px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }

    .folder-wrap {
      position: relative;
      width: 204px;
      height: 136px;
      perspective: 840px;
      transform-style: preserve-3d;
      cursor: pointer;
    }

    /* Grounded ambient shadow beneath folder */
    .ground-shadow {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: -8px;
      height: 22px;
      border-radius: 999px;
      background: var(--pg-fld-ground, rgba(20, 18, 16, 0.2));
      filter: blur(14px);
      transform: scaleX(0.94);
      opacity: 0.62;
      pointer-events: none;
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease;
    }

    .folder-wrap[data-open="true"] .ground-shadow {
      transform: scaleX(1.04) translateY(2px);
      opacity: 0.82;
    }

    /* Layer 1: Back Plate with Classic Top-Left Tab Ear */
    .folder-back {
      position: absolute;
      inset: 0;
      border-radius: 0 15px 16px 16px;
      background: var(--pg-fld-back-bg, linear-gradient(180deg, #D5D2CA 0%, #BFBBB1 100%));
      border: 1px solid var(--pg-fld-back-border, rgba(23, 23, 23, 0.12));
      box-shadow:
        inset 0 1px 0 var(--pg-fld-back-spec, rgba(255, 255, 255, 0.55)),
        inset 0 -10px 18px rgba(0, 0, 0, 0.08);
      transform: translateZ(-2px);
      transition: background 240ms ease, border-color 240ms ease;
    }

    .folder-tab {
      position: absolute;
      left: -1px;
      bottom: calc(100% - 1px);
      width: 78px;
      height: 19px;
      border-radius: 10px 12px 0 0;
      background: var(--pg-fld-tab-bg, linear-gradient(180deg, #DBD8D0 0%, #D5D2CA 100%));
      border: 1px solid var(--pg-fld-back-border, rgba(23, 23, 23, 0.12));
      border-bottom: 0;
      box-shadow: inset 0 1px 0 var(--pg-fld-back-spec, rgba(255, 255, 255, 0.68));
    }

    .folder-tab::after {
      content: "";
      position: absolute;
      left: 12px;
      top: 7px;
      width: 20px;
      height: 2.5px;
      border-radius: 999px;
      background: currentColor;
      opacity: 0.18;
    }

    /* Layer 2: Middle Stack of 3 Crafted Micro Cards */
    .cards-bay {
      position: absolute;
      inset: 10px 14px 12px;
      transform-style: preserve-3d;
      pointer-events: none;
    }

    .pocket-card {
      position: absolute;
      left: 50%;
      bottom: 8px;
      width: 112px;
      height: 82px;
      margin-left: -56px;
      border-radius: 11px;
      padding: 8px;
      box-sizing: border-box;
      border: 1px solid rgba(23, 23, 23, 0.11);
      background: #FFFFFF;
      color: #171717;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.94),
        0 4px 14px rgba(23, 23, 23, 0.14);
      transform-origin: center 88%;
      transform: translate3d(var(--rest-x, 0px), var(--rest-y, 0px), var(--z, 0px)) rotate(var(--rest-r, 0deg)) scale(0.95);
      pointer-events: none;
      cursor: pointer;
      will-change: transform;
      transition:
        transform 360ms cubic-bezier(0.34, 1.42, 0.64, 1) var(--delay, 0ms),
        box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 180ms ease;
    }

    .card-1 {
      --rest-x: -10px;
      --rest-y: -4px;
      --rest-r: -3deg;
      --z: 2px;
      --delay: 0ms;
      z-index: 1;
    }

    .card-2 {
      --rest-x: 0px;
      --rest-y: -8px;
      --rest-r: 0deg;
      --z: 4px;
      --delay: 45ms;
      z-index: 2;
    }

    .card-3 {
      --rest-x: 10px;
      --rest-y: -3px;
      --rest-r: 3deg;
      --z: 6px;
      --delay: 90ms;
      z-index: 3;
    }

    .folder-wrap[data-open="true"] .pocket-card {
      pointer-events: auto;
      transform:
        translate3d(
          calc(var(--fan-x, 0px) * var(--spread, 1)),
          calc(var(--fan-y, -44px) * var(--spread, 1)),
          var(--z, 2px)
        )
        rotate(calc(var(--fan-r, 0deg) * var(--spread, 1)))
        scale(1);
    }

    .folder-wrap[data-open="true"] .card-1 { --fan-x: -38px; --fan-y: -42px; --fan-r: -12deg; }
    .folder-wrap[data-open="true"] .card-2 { --fan-x: 0px;   --fan-y: -52px; --fan-r: 0deg; }
    .folder-wrap[data-open="true"] .card-3 { --fan-x: 38px;  --fan-y: -40px; --fan-r: 12deg; }

    /* Extra lift when hovering a fanned card directly */
    .folder-wrap[data-open="true"] .pocket-card:hover {
      z-index: 8;
      border-color: rgba(255, 107, 74, 0.72);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.96),
        0 12px 24px -6px rgba(23, 23, 23, 0.28),
        0 0 0 2px rgba(255, 107, 74, 0.16);
      transform:
        translate3d(
          calc(var(--fan-x, 0px) * var(--spread, 1)),
          calc(var(--fan-y, -44px) * var(--spread, 1) - 10px),
          14px
        )
        rotate(calc(var(--fan-r, 0deg) * var(--spread, 1) * 0.85))
        scale(1.06);
      transition-delay: 0ms;
    }

    /* Card 1: Warm Orange Swatch Card */
    .swatch-fill {
      width: 100%;
      height: 46px;
      border-radius: 6px;
      background: linear-gradient(135deg, #FC3A13 0%, #FD6D20 55%, #FF9E62 100%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32);
    }

    .swatch-foot {
      margin-top: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 7.5px;
      font-weight: 600;
      color: #525252;
    }

    /* Card 2: Minimal UI Wireframe Card */
    .wire-card {
      background: linear-gradient(180deg, #FFFFFF 0%, #F5F4F0 100%);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .wire-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .wire-dots {
      display: inline-flex;
      gap: 3px;
    }

    .wire-dots span {
      width: 4px;
      height: 4px;
      border-radius: 999px;
      background: rgba(23, 23, 23, 0.18);
    }

    .wire-dots span:first-child { background: #FF6B4A; }

    .wire-pill {
      width: 24px;
      height: 6px;
      border-radius: 999px;
      background: rgba(255, 107, 74, 0.22);
    }

    .wire-bars {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .wire-line {
      height: 5px;
      border-radius: 3px;
      background: rgba(23, 23, 23, 0.12);
    }

    .wire-line.short { width: 64%; background: rgba(23, 23, 23, 0.08); }

    .wire-grid {
      margin-top: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
    }

    .wire-grid span {
      height: 18px;
      border-radius: 5px;
      background: rgba(23, 23, 23, 0.06);
      border: 1px solid rgba(23, 23, 23, 0.06);
    }

    /* Card 3: Monospace Typography Specimen Card */
    .type-card {
      background: linear-gradient(180deg, #252422 0%, #181715 100%);
      border-color: rgba(255, 255, 255, 0.14);
      color: #F4F3F0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .type-glyph {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 24px;
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.04em;
    }

    .type-glyph span { color: #FF6B4A; }

    .type-meta {
      display: flex;
      justify-content: space-between;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 7px;
      letter-spacing: 0.08em;
      opacity: 0.65;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      padding-top: 5px;
    }

    /* Layer 3: Translucent Frosted 3D Front Pocket Flap */
    .folder-front {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 112px;
      border-radius: 14px 14px 16px 16px;
      background: var(--pg-fld-front-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(242, 240, 234, 0.86) 100%));
      border: 1px solid var(--pg-fld-front-border, rgba(255, 255, 255, 0.78));
      box-shadow:
        inset 0 1px 0 var(--pg-fld-front-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 rgba(23, 23, 23, 0.08),
        var(--pg-fld-front-shadow, 0 8px 20px -6px rgba(23, 23, 23, 0.14), 0 2px 4px rgba(23, 23, 23, 0.06));
      backdrop-filter: blur(11px) saturate(1.25);
      -webkit-backdrop-filter: blur(11px) saturate(1.25);
      transform-origin: center bottom;
      transform: translateZ(18px) rotateX(0deg);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 12px 14px;
      box-sizing: border-box;
      will-change: transform;
      transition:
        transform 260ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 240ms ease,
        border-color 240ms ease,
        box-shadow 240ms ease;
    }

    .folder-front::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(128deg, rgba(255, 255, 255, 0.34) 0%, transparent 48%, rgba(255, 255, 255, 0.08) 100%);
      pointer-events: none;
    }

    .folder-wrap[data-open="true"] .folder-front {
      transform: translateZ(18px) rotateX(-22deg);
    }

    .front-foot {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .folder-label {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--pg-fld-ink, rgba(23, 23, 23, 0.78));
      text-shadow: var(--pg-fld-emboss, 0 1px 0 rgba(255, 255, 255, 0.65));
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .lock-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: currentColor;
      opacity: 0.22;
      flex-shrink: 0;
      transition: background-color 180ms ease, opacity 180ms ease, box-shadow 180ms ease;
    }

    .folder-wrap[data-locked="true"] .lock-dot {
      background: #FF6B4A;
      opacity: 1;
      box-shadow: 0 0 7px rgba(255, 107, 74, 0.85);
    }

    /* Material Preset: Warm Obsidian */
    .folder-wrap[data-material="obsidian"] .folder-back,
    .folder-wrap[data-material="obsidian"] .folder-tab {
      background: linear-gradient(180deg, #2B2A27 0%, #1B1A18 100%);
      border-color: rgba(255, 255, 255, 0.12);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
      color: #F4F3F0;
    }

    .folder-wrap[data-material="obsidian"] .folder-front {
      background: linear-gradient(180deg, rgba(44, 42, 39, 0.72) 0%, rgba(24, 23, 21, 0.86) 100%);
      border-color: rgba(255, 255, 255, 0.16);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(0, 0, 0, 0.55),
        0 10px 24px -6px rgba(0, 0, 0, 0.42);
    }

    .folder-wrap[data-material="obsidian"] .folder-label {
      color: rgba(244, 243, 240, 0.86);
      text-shadow: 0 -1px 0 rgba(0, 0, 0, 0.45);
    }

    .folder-wrap[data-material="obsidian"] .lock-dot {
      color: #F4F3F0;
    }

    /* Material Preset: Amber Tint */
    .folder-wrap[data-material="amber"] .folder-back,
    .folder-wrap[data-material="amber"] .folder-tab {
      background: linear-gradient(180deg, #3D251C 0%, #271711 100%);
      border-color: rgba(255, 134, 92, 0.28);
      box-shadow: inset 0 1px 0 rgba(255, 196, 166, 0.22);
      color: #FFE4D6;
    }

    .folder-wrap[data-material="amber"] .folder-front {
      background: linear-gradient(180deg, rgba(255, 118, 78, 0.26) 0%, rgba(44, 25, 18, 0.76) 100%);
      border-color: rgba(255, 152, 116, 0.38);
      box-shadow:
        inset 0 1px 0 rgba(255, 218, 196, 0.42),
        inset 0 -1px 0 rgba(0, 0, 0, 0.48),
        0 10px 24px -6px rgba(180, 56, 22, 0.28);
    }

    .folder-wrap[data-material="amber"] .folder-label {
      color: rgba(255, 242, 234, 0.92);
      text-shadow: 0 -1px 0 rgba(40, 14, 6, 0.45);
    }

    .folder-wrap[data-material="amber"] .lock-dot {
      color: #FFE4D6;
    }

    @media (prefers-reduced-motion: reduce) {
      .folder-front,
      .pocket-card,
      .ground-shadow {
        transition: opacity 120ms ease;
      }
    }
  </style>

  <div class="stage">
    <div class="folder-wrap folder-interactive" data-el="folder" data-open="false" data-locked="false" data-material="frosted" role="button" tabindex="0" aria-expanded="false" aria-label="Peek folder">
      <div class="ground-shadow" aria-hidden="true"></div>

      <div class="folder-back" aria-hidden="true">
        <div class="folder-tab"></div>
      </div>

      <div class="cards-bay">
        <div class="pocket-card card-1" data-card="swatch">
          <div class="swatch-fill"></div>
          <div class="swatch-foot"><span>CORAL</span><span>#FF6B4A</span></div>
        </div>

        <div class="pocket-card wire-card card-2" data-card="wireframe">
          <div class="wire-top">
            <span class="wire-dots"><span></span><span></span><span></span></span>
            <span class="wire-pill"></span>
          </div>
          <div class="wire-bars">
            <span class="wire-line"></span>
            <span class="wire-line short"></span>
          </div>
          <div class="wire-grid"><span></span><span></span></div>
        </div>

        <div class="pocket-card type-card card-3" data-card="specimen">
          <div class="type-glyph">Aa<span>.</span></div>
          <div class="type-meta"><span>01</span><span>MONO</span></div>
        </div>
      </div>

      <div class="folder-front">
        <div class="front-foot">
          <span class="folder-label" data-el="label">Design Kit · 12</span>
          <span class="lock-dot" aria-hidden="true"></span>
        </div>
      </div>
    </div>
  </div>
`;

export class PgPeekOnHoverFolder extends HTMLElement {
  static observedAttributes = ['locked', 'material', 'spread', 'label'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._folder = this.shadowRoot.querySelector('[data-el="folder"]');
    this._labelEl = this.shadowRoot.querySelector('[data-el="label"]');
    this._cards = [...this.shadowRoot.querySelectorAll('.pocket-card')];

    this._hovered = false;
    this._locked = false;

    this._onEnter = this._onEnter.bind(this);
    this._onLeave = this._onLeave.bind(this);
    this._onClick = this._onClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncAttributes();
    this._folder.addEventListener('pointerenter', this._onEnter);
    this._folder.addEventListener('pointerleave', this._onLeave);
    this._folder.addEventListener('click', this._onClick);
    this._folder.addEventListener('keydown', this._onKeyDown);

    for (const card of this._cards) {
      card.addEventListener('click', (event) => {
        event.stopPropagation();
        this.dispatchEvent(new CustomEvent('pg-folder-card', {
          bubbles: true,
          composed: true,
          detail: { card: card.dataset.card }
        }));
      });
    }
  }

  disconnectedCallback() {
    this._folder.removeEventListener('pointerenter', this._onEnter);
    this._folder.removeEventListener('pointerleave', this._onLeave);
    this._folder.removeEventListener('click', this._onClick);
    this._folder.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback() {
    this._syncAttributes();
  }

  reset() {
    this._hovered = false;
    this._locked = this.getAttribute('locked') === 'true';
    this._renderState();
  }

  _syncAttributes() {
    const matRaw = this.getAttribute('material') || 'Frosted Glass';
    this._folder.dataset.material = MATERIAL_MAP[matRaw] || 'frosted';

    const spreadNum = Number(this.getAttribute('spread'));
    const spreadRatio = Number.isFinite(spreadNum) ? Math.max(0.4, Math.min(1.4, spreadNum / 100)) : 1;
    this._folder.style.setProperty('--spread', spreadRatio.toFixed(2));

    const label = this.getAttribute('label') || 'Design Kit · 12';
    this._labelEl.textContent = label;
    this._folder.setAttribute('aria-label', `${label} folder`);

    this._locked = this.getAttribute('locked') === 'true';
    this._renderState();
  }

  _renderState() {
    const isOpen = this._locked || this._hovered;
    this._folder.dataset.open = String(isOpen);
    this._folder.dataset.locked = String(this._locked);
    this._folder.setAttribute('aria-expanded', String(isOpen));
  }

  _onEnter() {
    this._hovered = true;
    this._renderState();
  }

  _onLeave() {
    this._hovered = false;
    this._renderState();
  }

  _onClick(event) {
    event.stopPropagation();
    this._locked = !this._locked;
    this._renderState();
    this.dispatchEvent(new CustomEvent('pg-folder-toggle', {
      bubbles: true,
      composed: true,
      detail: { locked: this._locked, open: this._locked || this._hovered }
    }));
  }

  _onKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._onClick(event);
    }
  }
}

if (!customElements.get('pg-peek-on-hover-folder')) {
  customElements.define('pg-peek-on-hover-folder', PgPeekOnHoverFolder);
}
