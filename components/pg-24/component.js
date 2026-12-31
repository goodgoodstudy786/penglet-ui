const ROWS = [
  { id: 'auto-save', title: 'Auto-save', sub: 'Sync every 2s', defaultOn: true },
  { id: 'haptic', title: 'Haptic feedback', sub: 'Tactile spring', defaultOn: true },
  { id: 'edge-cache', title: 'Edge cache', sub: 'Global CDN', defaultOn: false }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 316px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);

      /* Light Ceramic Hardware Deck Defaults */
      --deck-bg: var(--pg-sw-bg, linear-gradient(180deg, #FFFFFF 0%, #F6F5F0 100%));
      --deck-border: var(--pg-sw-border, rgba(23, 23, 23, 0.095));
      --deck-spec: var(--pg-sw-spec, rgba(255, 255, 255, 0.98));
      --deck-bevel: var(--pg-sw-bevel, rgba(23, 23, 23, 0.035));
      --deck-shadow: var(--pg-sw-shadow, 0 1px 2px rgba(23, 23, 23, 0.06), 0 12px 26px -6px rgba(23, 23, 23, 0.1), 0 22px 40px -14px rgba(23, 23, 23, 0.06));
      --row-sep: var(--pg-c-border, rgba(23, 23, 23, 0.075));
      --row-hover: var(--pg-sw-row-hover, rgba(23, 23, 23, 0.028));
      --track-off: var(--pg-sw-track-off, #E3E1DA);
      --track-border: var(--pg-sw-track-border, rgba(23, 23, 23, 0.1));
      --track-inset: var(--pg-sw-track-inset, inset 0 1.5px 3px rgba(23, 23, 23, 0.14), 0 1px 0 rgba(255, 255, 255, 0.85));
      --knob-bg: var(--pg-sw-knob-bg, linear-gradient(180deg, #FFFFFF 0%, #F2F0EB 100%));
      --knob-spec: var(--pg-sw-knob-spec, rgba(255, 255, 255, 0.98));
      --knob-shadow: var(--pg-sw-knob-shadow, 0 1.5px 3px rgba(23, 23, 23, 0.22), 0 1px 1px rgba(23, 23, 23, 0.12));
      --knob-dimple: var(--pg-sw-knob-dimple, rgba(23, 23, 23, 0.08));
      --led-off: var(--pg-sw-led-off, rgba(23, 23, 23, 0.14));

      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);

      /* Accent Palette (Default Amber) */
      --on-track: #FF6B4A;
      --on-glow: rgba(255, 107, 74, 0.28);
      --on-led: #FF6B4A;
      --on-led-halo: rgba(255, 107, 74, 0.55);

      /* Standard Switch Dimensions */
      --sw-w: 44px;
      --sw-h: 24px;
      --sw-pad: 3px;
      --knob-d: 18px;
      --knob-squish: 23px;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .deck {
      border-radius: 18px;
      background: var(--deck-bg);
      border: 1px solid var(--deck-border);
      box-shadow:
        inset 0 1px 0 var(--deck-spec),
        inset 0 -1px 1px var(--deck-bevel),
        var(--deck-shadow);
      overflow: hidden;
      user-select: none;
    }

    .deck[data-accent="Amber"] {
      --on-track: linear-gradient(180deg, #FF785A 0%, #F05837 100%);
      --on-glow: rgba(255, 107, 74, 0.28);
      --on-led: #FF6B4A;
      --on-led-halo: rgba(255, 107, 74, 0.58);
    }

    .deck[data-accent="Emerald"] {
      --on-track: linear-gradient(180deg, #10B981 0%, #059669 100%);
      --on-glow: rgba(16, 185, 129, 0.28);
      --on-led: var(--pg-c-emerald, #059669);
      --on-led-halo: rgba(16, 185, 129, 0.55);
    }

    .deck[data-accent="Ink"] {
      --on-track: var(--pg-sw-ink-track, linear-gradient(180deg, #2D2C29 0%, #171717 100%));
      --on-glow: var(--pg-sw-ink-glow, rgba(23, 23, 23, 0.2));
      --on-led: var(--ink);
      --on-led-halo: var(--pg-sw-ink-halo, rgba(23, 23, 23, 0.32));
    }

    .deck[data-size="Compact"] {
      --sw-w: 36px;
      --sw-h: 20px;
      --sw-pad: 2.5px;
      --knob-d: 15px;
      --knob-squish: 19px;
    }

    /* ---------- Subtle Deck Header ---------- */
    .deck-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px 8px;
      border-bottom: 1px solid var(--row-sep);
    }

    .deck-title {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--muted);
    }

    .deck-count {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 600;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    /* ---------- Setting Rows ---------- */
    .rows {
      display: flex;
      flex-direction: column;
    }

    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      cursor: pointer;
      transition: background-color 150ms ease;
    }

    .row + .row {
      border-top: 1px solid var(--row-sep);
    }

    .row:hover {
      background: var(--row-hover);
    }

    .row-left {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    /* Recessed Micro LED Indicator */
    .led {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--led-off);
      box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.18);
      flex-shrink: 0;
      transition:
        background-color 220ms ease,
        box-shadow 260ms ease,
        transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1),
        width 200ms ease,
        margin 200ms ease,
        opacity 180ms ease;
    }

    .row[data-on="true"] .led {
      background: var(--on-led);
      box-shadow: 0 0 8px var(--on-led-halo), inset 0 1px 0 rgba(255, 255, 255, 0.45);
      transform: scale(1.08);
    }

    .deck[data-led="false"] .led {
      width: 0;
      margin-right: -9px;
      opacity: 0;
    }

    .row-copy {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }

    .row-name {
      font-size: 12.5px;
      font-weight: 560;
      letter-spacing: -0.01em;
      color: var(--ink);
      line-height: 1.25;
    }

    .row-sub {
      font-size: 10.5px;
      color: var(--muted);
      line-height: 1.2;
    }

    /* ---------- Tactile Recessed Track & Squish Knob ---------- */
    .sw-wrap {
      position: relative;
      width: var(--sw-w);
      height: var(--sw-h);
      flex-shrink: 0;
    }

    .sw-input {
      appearance: none;
      -webkit-appearance: none;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      border-radius: 999px;
      cursor: pointer;
      z-index: 2;
      background: transparent;
      border: 0;
    }

    .sw-track {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 999px;
      background: var(--track-off);
      border: 1px solid var(--track-border);
      box-shadow: var(--track-inset);
      overflow: hidden;
      transition:
        border-color 220ms ease,
        box-shadow 260ms ease;
    }

    /* Smooth luminous ON fill layer inside the recessed track */
    .sw-track::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: var(--on-track);
      box-shadow: inset 0 1.5px 3px rgba(0, 0, 0, 0.22);
      opacity: 0;
      transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sw-input:checked + .sw-track {
      border-color: transparent;
      box-shadow:
        inset 0 1.5px 3px rgba(0, 0, 0, 0.24),
        0 0 0 2.5px var(--on-glow);
    }

    .sw-input:checked + .sw-track::before {
      opacity: 1;
    }

    /* Physical Circular Hardware Knob with Active-Press Squish */
    .sw-knob {
      position: absolute;
      top: calc(var(--sw-pad) - 1px);
      left: calc(var(--sw-pad) - 1px);
      width: var(--knob-d);
      height: var(--knob-d);
      border-radius: 999px;
      background: var(--knob-bg);
      box-shadow:
        inset 0 1px 0 var(--knob-spec),
        var(--knob-shadow);
      transition:
        left 320ms cubic-bezier(0.34, 1.38, 0.64, 1),
        width 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    /* Subtle machined center dimple */
    .sw-knob::after {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      background: var(--knob-dimple);
    }

    /* Checked position */
    .sw-input:checked + .sw-track .sw-knob {
      left: calc(var(--sw-w) - var(--knob-d) - var(--sw-pad) - 1px);
    }

    /* Elastic horizontal stretch on active press (OFF stretches right, ON stretches left) */
    .row:active .sw-input:not(:checked) + .sw-track .sw-knob,
    .sw-input:active:not(:checked) + .sw-track .sw-knob {
      width: var(--knob-squish);
    }

    .row:active .sw-input:checked + .sw-track .sw-knob,
    .sw-input:active:checked + .sw-track .sw-knob {
      width: var(--knob-squish);
      left: calc(var(--sw-w) - var(--knob-squish) - var(--sw-pad) - 1px);
    }

    .sw-input:focus-visible + .sw-track {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .sw-knob,
      .sw-track,
      .sw-track::before,
      .led {
        transition: none !important;
      }
    }
  </style>

  <div class="deck" data-el="deck" data-accent="Amber" data-size="Standard" data-led="true">
    <div class="deck-head">
      <span class="deck-title">System Toggles</span>
      <span class="deck-count" data-el="count">2 / 3 ON</span>
    </div>
    <div class="rows" data-el="rows" role="group" aria-label="Tactile toggle switches"></div>
  </div>
`;

export class PgTactileSwitchDeck extends HTMLElement {
  static observedAttributes = ['accent', 'size', 'all-state', 'show-led'];

  #els = {};
  #bound = false;
  #values = ROWS.map((r) => r.defaultOn);
  #lastAllState = 'Default';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      this.#els = {
        deck: this.shadowRoot.querySelector('[data-el="deck"]'),
        count: this.shadowRoot.querySelector('[data-el="count"]'),
        rows: this.shadowRoot.querySelector('[data-el="rows"]'),
        inputs: [],
        rowEls: []
      };
      this.#buildRows();
      this.#bound = true;
    }
    this.#syncFromAttributes(true);
  }

  attributeChangedCallback(name) {
    if (this.#bound) {
      this.#syncFromAttributes(name === 'all-state');
    }
  }

  reset() {
    this.#values = ROWS.map((r) => r.defaultOn);
    this.#lastAllState = 'Default';
    this.#syncFromAttributes(false);
  }

  #buildRows() {
    this.#els.rows.innerHTML = '';
    this.#els.inputs = [];
    this.#els.rowEls = [];

    ROWS.forEach((item, idx) => {
      const label = document.createElement('label');
      label.className = 'row';
      label.dataset.on = String(this.#values[idx]);

      label.innerHTML = `
        <span class="row-left">
          <span class="led" aria-hidden="true"></span>
          <span class="row-copy">
            <span class="row-name">${item.title}</span>
            <span class="row-sub">${item.sub}</span>
          </span>
        </span>
        <span class="sw-wrap">
          <input type="checkbox" class="sw-input" role="switch" switch aria-label="${item.title}">
          <span class="sw-track" aria-hidden="true">
            <span class="sw-knob"></span>
          </span>
        </span>
      `;

      const input = label.querySelector('input');
      input.checked = this.#values[idx];
      input.addEventListener('change', () => {
        this.#values[idx] = input.checked;
        this.#renderState();
        this.dispatchEvent(new CustomEvent('pg-switch-change', {
          detail: { id: item.id, checked: input.checked, activeCount: this.#values.filter(Boolean).length },
          bubbles: true,
          composed: true
        }));
      });

      this.#els.rows.append(label);
      this.#els.inputs.push(input);
      this.#els.rowEls.push(label);
    });
  }

  #syncFromAttributes(applyAllState = false) {
    const rawAccent = this.getAttribute('accent');
    const accent = ['Amber', 'Emerald', 'Ink'].includes(rawAccent) ? rawAccent : 'Amber';
    const size = this.getAttribute('size') === 'Compact' ? 'Compact' : 'Standard';
    const showLed = this.getAttribute('show-led') !== 'false';

    this.#els.deck.dataset.accent = accent;
    this.#els.deck.dataset.size = size;
    this.#els.deck.dataset.led = String(showLed);

    const allState = this.getAttribute('all-state') || 'Default';
    if (applyAllState && allState !== this.#lastAllState) {
      this.#lastAllState = allState;
      if (allState === 'All On') {
        this.#values = ROWS.map(() => true);
      } else if (allState === 'All Off') {
        this.#values = ROWS.map(() => false);
      } else {
        this.#values = ROWS.map((r) => r.defaultOn);
      }
    }

    this.#renderState();
  }

  #renderState() {
    let activeCount = 0;
    this.#values.forEach((checked, idx) => {
      if (checked) activeCount += 1;
      if (this.#els.inputs[idx]) this.#els.inputs[idx].checked = checked;
      if (this.#els.rowEls[idx]) this.#els.rowEls[idx].dataset.on = String(checked);
    });
    this.#els.count.textContent = `${activeCount} / ${ROWS.length} ON`;
  }
}

if (!customElements.get('pg-tactile-switch-deck')) {
  customElements.define('pg-tactile-switch-deck', PgTactileSwitchDeck);
}
