const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 340px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --ink: #171717;
      --muted: var(--pg-stage-muted, #737373);
      --coral: #FF6B4A;
      --coral-hover: #EB5A3A;
    }

    :host([hidden]) {
      display: none !important;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .field {
      position: relative;
      width: 100%;
      min-height: 162px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 18px 16px 32px;
      background: transparent;
      border: 0;
      border-radius: 0;
      overflow: visible;
      touch-action: manipulation;
      box-shadow: none;
    }

    .reticle {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .ring {
      fill: none;
      stroke: var(--pg-stage-ring, rgba(23, 23, 23, 0.11));
      stroke-dasharray: 3 4;
      transition: stroke 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .field[data-active="true"] .ring {
      stroke: rgba(232, 93, 63, 0.32);
    }

    .tether {
      stroke: var(--coral);
      stroke-width: 1.5;
      stroke-linecap: round;
      opacity: 0;
      transition: opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cursor-dot {
      fill: var(--coral);
      opacity: 0;
      transition: opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .field[data-active="true"] .tether,
    .field[data-active="true"] .cursor-dot {
      opacity: 0.85;
    }

    button {
      position: relative;
      appearance: none;
      font: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 0 22px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      will-change: transform;
      transform: translate3d(0, 0, 0);
      box-shadow: 0 6px 18px rgba(232, 93, 63, 0.22);
      transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    button[data-tracking="true"] {
      transition: transform 110ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    button:focus-visible {
      outline: 2px solid var(--coral);
      outline-offset: 3px;
    }

    button[data-variant="coral"] {
      background: var(--coral);
      color: #FFFFFF;
      border: 1px solid var(--coral);
    }

    button[data-variant="coral"]:hover {
      background: var(--coral-hover);
      border-color: var(--coral-hover);
    }

    button[data-variant="ink"] {
      background: var(--pg-c-btn-bg, #171717);
      color: var(--pg-c-btn-fg, #FAFAF8);
      border: 1px solid var(--pg-c-btn-bg, #171717);
      box-shadow: 0 6px 18px rgba(23, 23, 23, 0.16);
    }

    button[data-variant="ink"]:hover {
      background: var(--pg-c-btn-hover, #2C2C2A);
    }

    button[data-variant="outline"] {
      background: var(--pg-c-bg, #FFFFFF);
      color: var(--pg-c-ink, var(--ink));
      border: 1px solid var(--pg-c-border-strong, rgba(23, 23, 23, 0.16));
      box-shadow: 0 4px 12px rgba(23, 23, 23, 0.05);
    }

    button[data-variant="outline"]:hover {
      border-color: var(--coral);
      color: var(--coral);
    }

    .inner {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      pointer-events: none;
      transform: translate3d(0, 0, 0);
      transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    button[data-tracking="true"] .inner {
      transition: transform 110ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .icon {
      display: inline-flex;
      align-items: center;
      transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .icon[hidden] {
      display: none;
    }

    button:hover .icon {
      transform: translateX(2px);
    }

    button[data-pressed="true"] {
      transform: translate3d(var(--tx, 0px), var(--ty, 0px), 0) scale(0.96) !important;
    }

    .hint {
      position: absolute;
      inset-block-end: 9px;
      inset-inline: 12px;
      text-align: center;
      font-size: 11px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      pointer-events: none;
      transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .field[data-active="true"] .hint {
      color: var(--coral);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    @media (prefers-reduced-motion: reduce) {
      button, .inner, .icon, .field, .ring, .tether, .cursor-dot {
        transition: none;
        transform: none !important;
      }
    }
  </style>

  <div class="field" data-el="field" data-active="false">
    <svg class="reticle" viewBox="0 0 280 162" preserveAspectRatio="none" aria-hidden="true">
      <ellipse class="ring" cx="140" cy="76" rx="90" ry="50"/>
      <line class="tether" data-el="tether" x1="140" y1="76" x2="140" y2="76"/>
      <circle class="cursor-dot" data-el="dot" cx="140" cy="76" r="3"/>
    </svg>
    <button type="button" data-el="button" data-variant="coral" data-tracking="false" part="button">
      <span class="inner" data-el="inner">
        <span data-el="label">Run agent</span>
        <span class="icon" data-el="icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </span>
      </span>
    </button>
    <span class="hint" data-el="hint">Hover to pull</span>
    <span class="sr-only" role="status" aria-live="polite" data-el="live"></span>
  </div>
`;

export class PgMagneticButton extends HTMLElement {
  static observedAttributes = ['label', 'strength', 'radius', 'variant', 'show-icon'];

  #els = {};
  #bound = false;
  #pressCount = 0;
  #pressTimer = null;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      field: shadow.querySelector('[data-el="field"]'),
      button: shadow.querySelector('[data-el="button"]'),
      inner: shadow.querySelector('[data-el="inner"]'),
      label: shadow.querySelector('[data-el="label"]'),
      icon: shadow.querySelector('[data-el="icon"]'),
      tether: shadow.querySelector('[data-el="tether"]'),
      dot: shadow.querySelector('[data-el="dot"]'),
      hint: shadow.querySelector('[data-el="hint"]'),
      live: shadow.querySelector('[data-el="live"]')
    };
  }

  get label() { return this.getAttribute('label') || 'Run agent'; }
  set label(v) { this.setAttribute('label', String(v ?? '')); }

  get strength() {
    const n = Number(this.getAttribute('strength'));
    return Number.isFinite(n) ? Math.min(Math.max(n, 0.05), 0.8) : 0.32;
  }
  set strength(v) { this.setAttribute('strength', String(v)); }

  get radius() {
    const n = Number(this.getAttribute('radius'));
    return Number.isFinite(n) ? Math.min(Math.max(n, 30), 200) : 90;
  }
  set radius(v) { this.setAttribute('radius', String(v)); }

  get variant() {
    const val = (this.getAttribute('variant') || 'coral').toLowerCase();
    return ['coral', 'ink', 'outline'].includes(val) ? val : 'coral';
  }
  set variant(v) { this.setAttribute('variant', String(v ?? 'coral')); }

  get showIcon() {
    if (!this.hasAttribute('show-icon')) return true;
    const raw = this.getAttribute('show-icon');
    return raw !== 'false' && raw !== '0';
  }
  set showIcon(v) {
    this.setAttribute('show-icon', v ? 'true' : 'false');
  }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.field.addEventListener('pointermove', this.#onPointerMove);
      this.#els.field.addEventListener('pointerleave', this.#onPointerLeave);
      this.#els.button.addEventListener('pointerdown', this.#onPointerDown);
      this.#els.button.addEventListener('pointerup', this.#onPointerUp);
      this.#els.button.addEventListener('pointercancel', this.#onPointerUp);
      this.#els.button.addEventListener('click', this.#onClick);
      this.#bound = true;
    }
    this.#sync();
  }

  disconnectedCallback() {
    clearTimeout(this.#pressTimer);
    this.#pressTimer = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this.#sync();
  }

  reset() {
    this.#pressCount = 0;
    this.#resetPosition();
    this.#els.label.textContent = this.label;
  }

  #sync() {
    this.#els.label.textContent = this.label;
    this.#els.button.dataset.variant = this.variant;
    this.#els.icon.hidden = !this.showIcon;
  }

  #onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const fieldRect = this.#els.field.getBoundingClientRect();
    const rect = this.#els.button.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const maxR = this.radius + Math.max(rect.width, rect.height) * 0.5;

    if (dist > maxR) {
      this.#resetPosition();
      return;
    }

    const pull = this.strength;
    const tx = Math.max(-24, Math.min(24, dx * pull));
    const ty = Math.max(-18, Math.min(18, dy * pull));

    const sx = fieldRect.width > 0 ? ((e.clientX - fieldRect.left) / fieldRect.width) * 280 : 140;
    const sy = fieldRect.height > 0 ? ((e.clientY - fieldRect.top) / fieldRect.height) * 162 : 76;

    this.#els.field.dataset.active = 'true';
    this.#els.tether.setAttribute('x2', sx.toFixed(1));
    this.#els.tether.setAttribute('y2', sy.toFixed(1));
    this.#els.dot.setAttribute('cx', sx.toFixed(1));
    this.#els.dot.setAttribute('cy', sy.toFixed(1));
    this.#els.hint.textContent = `dx ${tx >= 0 ? '+' : ''}${Math.round(tx)} · dy ${ty >= 0 ? '+' : ''}${Math.round(ty)}`;

    this.#els.button.dataset.tracking = 'true';
    this.#els.button.style.setProperty('--tx', `${tx.toFixed(2)}px`);
    this.#els.button.style.setProperty('--ty', `${ty.toFixed(2)}px`);
    this.#els.button.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    this.#els.inner.style.transform = `translate3d(${(tx * 0.25).toFixed(2)}px, ${(ty * 0.25).toFixed(2)}px, 0)`;
  };

  #onPointerLeave = () => {
    this.#resetPosition();
  };

  #resetPosition() {
    this.#els.field.dataset.active = 'false';
    this.#els.tether.setAttribute('x2', '140');
    this.#els.tether.setAttribute('y2', '76');
    this.#els.dot.setAttribute('cx', '140');
    this.#els.dot.setAttribute('cy', '76');
    this.#els.hint.textContent = 'Hover to pull';
    this.#els.button.dataset.tracking = 'false';
    this.#els.button.style.setProperty('--tx', '0px');
    this.#els.button.style.setProperty('--ty', '0px');
    this.#els.button.style.transform = 'translate3d(0, 0, 0)';
    this.#els.inner.style.transform = 'translate3d(0, 0, 0)';
  }

  #onPointerDown = () => {
    this.#els.button.dataset.pressed = 'true';
  };

  #onPointerUp = () => {
    delete this.#els.button.dataset.pressed;
  };

  #onClick = () => {
    this.#pressCount += 1;
    clearTimeout(this.#pressTimer);
    this.#els.label.textContent = `${this.label} (${this.#pressCount})`;
    this.#els.live.textContent = `${this.label} triggered`;
    this.dispatchEvent(new CustomEvent('pg-press', {
      bubbles: true,
      composed: true,
      detail: { label: this.label, count: this.#pressCount }
    }));
    this.#pressTimer = setTimeout(() => {
      this.#els.label.textContent = this.label;
    }, 1100);
  };
}

if (!customElements.get('pg-magnetic-button')) {
  customElements.define('pg-magnetic-button', PgMagneticButton);
}
