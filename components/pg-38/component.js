const SATELLITES = [
  {
    id: 'prompt',
    label: 'Prompt',
    icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>`
  },
  {
    id: 'upload',
    label: 'Upload',
    icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`
  },
  {
    id: 'voice',
    label: 'Voice',
    icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>`
  },
  {
    id: 'share',
    label: 'Share',
    icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`
  }
];

const ARC_PRESETS = {
  '180° Arc': {
    cx: 50,
    cy: 72,
    angles: [-162, -114, -66, -18]
  },
  '270° Orbit': {
    cx: 50,
    cy: 52,
    angles: [-225, -135, -45, 45]
  },
  '90° Corner': {
    cx: 26,
    cy: 75,
    angles: [-90, -60, -30, 0]
  }
};

const ACCENT_MAP = {
  Amber: 'amber',
  Emerald: 'emerald',
  Ink: 'ink'
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 296px;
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
      width: 280px;
      height: 224px;
      margin: 0 auto;
      user-select: none;
      -webkit-user-select: none;
    }

    .stage[data-accent="amber"] {
      --acc: #FF6B4A;
      --acc-glow: rgba(255, 107, 74, 0.28);
      --acc-ring: rgba(255, 107, 74, 0.65);
    }

    .stage[data-accent="emerald"] {
      --acc: #10B981;
      --acc-glow: rgba(16, 185, 129, 0.26);
      --acc-ring: rgba(16, 185, 129, 0.65);
    }

    .stage[data-accent="ink"] {
      --acc: var(--pg-c-ink, #171717);
      --acc-glow: var(--pg-dial-ink-glow, rgba(23, 23, 23, 0.16));
      --acc-ring: var(--pg-dial-ink-ring, rgba(23, 23, 23, 0.52));
    }

    /* Anchor Origin positioned dynamically per arc preset */
    .anchor {
      position: absolute;
      left: var(--cx, 50%);
      top: var(--cy, 72%);
      width: 0;
      height: 0;
      transition: left 280ms cubic-bezier(0.22, 1, 0.36, 1), top 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Subtle Instrument Dashed Micro-Tick Ring */
    .dial-ring {
      position: absolute;
      left: 0;
      top: 0;
      width: calc(var(--r, 78px) * 2);
      height: calc(var(--r, 78px) * 2);
      margin-left: calc(var(--r, 78px) * -1);
      margin-top: calc(var(--r, 78px) * -1);
      border-radius: 999px;
      border: 1px dashed var(--pg-dial-tick, rgba(23, 23, 23, 0.13));
      pointer-events: none;
      transform: scale(0.55) rotate(-18deg);
      opacity: 0;
      transition:
        transform 340ms cubic-bezier(0.34, 1.32, 0.64, 1),
        opacity 240ms ease,
        width 220ms ease,
        height 220ms ease,
        margin 220ms ease;
    }

    .stage[data-open="true"] .dial-ring {
      transform: scale(1) rotate(0deg);
      opacity: 1;
    }

    /* Inner Subtle Instrument Compass Ring around Hub */
    .hub-halo {
      position: absolute;
      left: -37px;
      top: -37px;
      width: 74px;
      height: 74px;
      border-radius: 999px;
      border: 1px dashed var(--pg-dial-tick, rgba(23, 23, 23, 0.14));
      pointer-events: none;
      opacity: 0.72;
      transition: transform 280ms cubic-bezier(0.34, 1.32, 0.64, 1), border-color 220ms ease;
    }

    .stage[data-open="true"] .hub-halo {
      transform: scale(1.06) rotate(24deg);
      border-color: var(--acc-ring);
    }

    /* Center 54px Precision Hardware Hub Button */
    .hub-btn {
      position: absolute;
      left: -27px;
      top: -27px;
      z-index: 5;
      appearance: none;
      width: 54px;
      height: 54px;
      padding: 0;
      border-radius: 999px;
      border: 1px solid var(--pg-dial-hub-border, rgba(23, 23, 23, 0.14));
      background: var(--pg-dial-hub-bg, linear-gradient(180deg, #272624 0%, #161514 100%));
      color: var(--pg-dial-hub-fg, #F5F4F0);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-dial-hub-spec, rgba(255, 255, 255, 0.22)),
        0 0 0 3px var(--pg-dial-hub-bezel, rgba(23, 23, 23, 0.05)),
        var(--pg-dial-hub-shadow, 0 8px 22px -4px rgba(23, 23, 23, 0.28), 0 2px 6px rgba(23, 23, 23, 0.14));
      transition:
        transform 160ms cubic-bezier(0.34, 1.38, 0.64, 1),
        box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 220ms ease;
    }

    .hub-btn:hover {
      transform: scale(1.04);
    }

    .hub-btn:active {
      transform: scale(0.93);
    }

    .stage[data-open="true"] .hub-btn {
      border-color: var(--acc-ring);
      box-shadow:
        inset 0 1px 0 var(--pg-dial-hub-spec, rgba(255, 255, 255, 0.24)),
        0 0 0 4px var(--acc-glow),
        var(--pg-dial-hub-shadow, 0 10px 26px -4px rgba(23, 23, 23, 0.32), 0 2px 6px rgba(23, 23, 23, 0.16));
    }

    .hub-plus {
      width: 20px;
      height: 20px;
      display: block;
      transition: transform 300ms cubic-bezier(0.34, 1.48, 0.64, 1), color 200ms ease;
    }

    .stage[data-open="true"] .hub-plus {
      transform: rotate(45deg);
      color: var(--acc);
    }

    /* 42px Satellite Orbs */
    .sat-btn {
      position: absolute;
      left: -21px;
      top: -21px;
      z-index: 3;
      appearance: none;
      width: 42px;
      height: 42px;
      padding: 0;
      border-radius: 999px;
      border: 1px solid var(--pg-dial-sat-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-dial-sat-bg, linear-gradient(180deg, #FFFFFF 0%, #F3F1EC 100%));
      color: var(--pg-c-ink, #171717);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-dial-sat-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-dial-sat-shadow, 0 4px 12px -2px rgba(23, 23, 23, 0.14), 0 1px 3px rgba(23, 23, 23, 0.08));
      opacity: 0;
      pointer-events: none;
      transform: translate3d(0, 0, 0) scale(0.35);
      will-change: transform, opacity;
      transition:
        transform 220ms cubic-bezier(0.4, 0, 0.2, 1) var(--close-delay, 0ms),
        opacity 180ms ease var(--close-delay, 0ms),
        border-color 160ms ease,
        color 160ms ease,
        box-shadow 180ms ease;
    }

    .stage[data-open="true"] .sat-btn {
      opacity: 1;
      pointer-events: auto;
      transform: translate3d(var(--tx, 0px), var(--ty, 0px), 0) scale(1);
      transition:
        transform 360ms cubic-bezier(0.34, 1.52, 0.64, 1) var(--open-delay, 0ms),
        opacity 200ms ease var(--open-delay, 0ms),
        border-color 160ms ease,
        color 160ms ease,
        box-shadow 180ms ease;
    }

    /* Radial +4px Magnetic Pull on Hover */
    .stage[data-open="true"] .sat-btn:hover {
      z-index: 6;
      border-color: var(--acc-ring);
      color: var(--acc);
      box-shadow:
        inset 0 1px 0 var(--pg-dial-sat-spec, rgba(255, 255, 255, 0.96)),
        0 0 0 3px var(--acc-glow),
        0 8px 18px -4px rgba(23, 23, 23, 0.2);
      transform: translate3d(calc(var(--tx, 0px) + var(--px, 0px)), calc(var(--ty, 0px) + var(--py, 0px)), 0) scale(1.07);
      transition-delay: 0ms;
      transition-duration: 180ms;
    }

    .stage[data-open="true"] .sat-btn:active {
      transform: translate3d(calc(var(--tx, 0px) + var(--px, 0px)), calc(var(--ty, 0px) + var(--py, 0px)), 0) scale(0.95);
    }

    /* Floating Minimal Monospace Satellite Tooltip */
    .sat-tip {
      position: absolute;
      left: 50%;
      top: 50%;
      padding: 2px 7px;
      border-radius: 6px;
      background: var(--pg-dial-tip-bg, #171819);
      color: var(--pg-dial-tip-fg, #FAFAF8);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.18);
      opacity: 0;
      transform: translate(-50%, -50%) translate(var(--lx, 0px), var(--ly, -30px)) scale(0.9);
      transition: opacity 140ms ease, transform 160ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .sat-btn:hover .sat-tip,
    .sat-btn:focus-visible .sat-tip {
      opacity: 1;
      transform: translate(-50%, -50%) translate(var(--lx, 0px), var(--ly, -32px)) scale(1);
    }

    /* Selection Pulse Ripple */
    .pulse-ring {
      position: absolute;
      left: -27px;
      top: -27px;
      width: 54px;
      height: 54px;
      border-radius: 999px;
      border: 1.5px solid var(--acc);
      pointer-events: none;
      opacity: 0;
      transform: scale(0.8);
    }

    .pulse-ring.is-pulsing {
      animation: dial-pulse 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes dial-pulse {
      0% { opacity: 0.85; transform: scale(0.9); }
      100% { opacity: 0; transform: scale(1.95); }
    }

    /* Quiet Confirmation Readout Pill */
    .status-pill {
      position: absolute;
      left: 50%;
      bottom: 4px;
      transform: translateX(-50%) translateY(6px);
      padding: 2px 9px;
      border-radius: 999px;
      background: var(--pg-dial-sat-bg, #FFFFFF);
      border: 1px solid var(--pg-dial-sat-border, rgba(23, 23, 23, 0.1));
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      font-weight: 600;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .status-pill.is-shown {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    @media (prefers-reduced-motion: reduce) {
      .sat-btn,
      .hub-plus,
      .dial-ring,
      .pulse-ring {
        transition: opacity 100ms ease !important;
        animation: none !important;
      }
    }
  </style>

  <div class="stage" data-el="stage" data-open="true" data-accent="amber">
    <div class="anchor" data-el="anchor">
      <div class="dial-ring" aria-hidden="true"></div>
      <div class="hub-halo" aria-hidden="true"></div>
      <div class="pulse-ring" data-el="pulse" aria-hidden="true"></div>

      <button type="button" class="hub-btn" data-el="hub" aria-expanded="true" aria-label="Toggle radial menu">
        <svg class="hub-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
    </div>

    <span class="status-pill" data-el="status" aria-live="polite"></span>
  </div>
`;

export class PgRadialFanOutDial extends HTMLElement {
  static observedAttributes = ['arc', 'radius', 'default-open', 'accent'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('[data-el="stage"]');
    this._anchor = this.shadowRoot.querySelector('[data-el="anchor"]');
    this._hub = this.shadowRoot.querySelector('[data-el="hub"]');
    this._pulse = this.shadowRoot.querySelector('[data-el="pulse"]');
    this._status = this.shadowRoot.querySelector('[data-el="status"]');

    this._satButtons = [];
    this._open = true;
    this._statusTimer = 0;
    this._pulseTimer = 0;
    this._built = false;

    this._onHubClick = this._onHubClick.bind(this);
  }

  connectedCallback() {
    if (!this._built) {
      this._buildSatellites();
      this._built = true;
    }
    this._syncAttributes(true);
    this._hub.addEventListener('click', this._onHubClick);
  }

  disconnectedCallback() {
    this._hub.removeEventListener('click', this._onHubClick);
    if (this._statusTimer) clearTimeout(this._statusTimer);
    if (this._pulseTimer) clearTimeout(this._pulseTimer);
  }

  attributeChangedCallback(name) {
    if (!this._built) return;
    this._syncAttributes(name === 'default-open');
  }

  reset() {
    this._open = this.getAttribute('default-open') !== 'false';
    this._stage.dataset.open = String(this._open);
    this._hub.setAttribute('aria-expanded', String(this._open));
    this._status.classList.remove('is-shown');
  }

  _buildSatellites() {
    const count = SATELLITES.length;
    SATELLITES.forEach((sat, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sat-btn';
      btn.dataset.action = sat.id;
      btn.setAttribute('aria-label', sat.label);
      btn.style.setProperty('--open-delay', `${idx * 35}ms`);
      btn.style.setProperty('--close-delay', `${(count - 1 - idx) * 25}ms`);
      btn.innerHTML = `${sat.icon}<span class="sat-tip" aria-hidden="true">${sat.label}</span>`;

      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        this._selectSatellite(sat);
      });

      this._satButtons.push(btn);
      this._anchor.append(btn);
    });
  }

  _syncAttributes(syncOpen = false) {
    const accent = ACCENT_MAP[this.getAttribute('accent') || 'Amber'] || 'amber';
    this._stage.dataset.accent = accent;

    const arcKey = this.getAttribute('arc') || '180° Arc';
    const preset = ARC_PRESETS[arcKey] || ARC_PRESETS['180° Arc'];

    const radiusRaw = Number(this.getAttribute('radius'));
    const radius = Number.isFinite(radiusRaw) ? Math.max(58, Math.min(98, radiusRaw)) : 78;

    this._anchor.style.setProperty('--cx', `${preset.cx}%`);
    this._anchor.style.setProperty('--cy', `${preset.cy}%`);
    this._anchor.style.setProperty('--r', `${radius}px`);

    this._satButtons.forEach((btn, idx) => {
      const deg = preset.angles[idx] ?? (-160 + idx * 46);
      const rad = (deg * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      const tx = ux * radius;
      const ty = uy * radius;
      btn.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      btn.style.setProperty('--ty', `${ty.toFixed(1)}px`);
      btn.style.setProperty('--px', `${(ux * 4).toFixed(1)}px`);
      btn.style.setProperty('--py', `${(uy * 4).toFixed(1)}px`);

      // Place tooltip cleanly outward along radial vector
      const lx = Math.abs(ux) > 0.55 ? (ux > 0 ? 44 : -44) : ux * 16;
      const ly = Math.abs(ux) > 0.55 ? uy * 12 : (uy <= 0 ? -34 : 34);
      btn.style.setProperty('--lx', `${lx.toFixed(1)}px`);
      btn.style.setProperty('--ly', `${ly.toFixed(1)}px`);
    });

    if (syncOpen) {
      this._open = this.getAttribute('default-open') !== 'false';
      this._stage.dataset.open = String(this._open);
      this._hub.setAttribute('aria-expanded', String(this._open));
    }
  }

  _onHubClick(event) {
    event.stopPropagation();
    this._open = !this._open;
    this._stage.dataset.open = String(this._open);
    this._hub.setAttribute('aria-expanded', String(this._open));
    this.dispatchEvent(new CustomEvent('pg-dial-toggle', {
      bubbles: true,
      composed: true,
      detail: { open: this._open }
    }));
  }

  _selectSatellite(sat) {
    this._pulse.classList.remove('is-pulsing');
    void this._pulse.offsetWidth;
    this._pulse.classList.add('is-pulsing');
    if (this._pulseTimer) clearTimeout(this._pulseTimer);
    this._pulseTimer = setTimeout(() => {
      this._pulse.classList.remove('is-pulsing');
      this._pulseTimer = 0;
    }, 440);

    this._status.textContent = `${sat.label} · Ready`;
    this._status.classList.add('is-shown');
    if (this._statusTimer) clearTimeout(this._statusTimer);
    this._statusTimer = setTimeout(() => {
      this._status.classList.remove('is-shown');
      this._statusTimer = 0;
    }, 1250);

    this._open = false;
    this._stage.dataset.open = 'false';
    this._hub.setAttribute('aria-expanded', 'false');

    this.dispatchEvent(new CustomEvent('pg-dial-select', {
      bubbles: true,
      composed: true,
      detail: { action: sat.id, label: sat.label }
    }));
  }
}

if (!customElements.get('pg-radial-fan-out-dial')) {
  customElements.define('pg-radial-fan-out-dial', PgRadialFanOutDial);
}
