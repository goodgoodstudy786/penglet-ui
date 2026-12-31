const HUES = {
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F43F5E',
    core: '#FFE4E6',
    rgb: '244, 63, 94',
    deepRgb: '236, 72, 153',
    trackGrad: 'linear-gradient(135deg, #EC4899 0%, #F43F5E 100%)'
  },
  violet: {
    id: 'violet',
    primary: '#9333EA',
    bright: '#A855F7',
    core: '#F3E8FF',
    rgb: '168, 85, 247',
    deepRgb: '147, 51, 234',
    trackGrad: 'linear-gradient(135deg, #9333EA 0%, #A855F7 100%)'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    core: '#ECFEFF',
    rgb: '34, 211, 238',
    deepRgb: '6, 182, 212',
    trackGrad: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FB923C',
    core: '#FEF3C7',
    rgb: '251, 146, 60',
    deepRgb: '245, 158, 11',
    trackGrad: 'linear-gradient(135deg, #F59E0B 0%, #FB923C 100%)'
  }
};

const PERMISSIONS = [
  { id: 'web-search', label: 'Web Search', defaultOn: true },
  { id: 'code-runner', label: 'Code Runner', defaultOn: true },
  { id: 'file-system', label: 'File System', defaultOn: true },
  { id: 'auto-deploy', label: 'Auto Deploy', defaultOn: false }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 284px;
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
      width: 284px;
      max-width: 100%;
      height: 270px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 13px;
    }

    .card-wrap {
      position: relative;
      width: 264px;
      height: 226px;
    }

    /* Matching color soft neon cast shadow underneath card, coupled to --power */
    .card-aura {
      position: absolute;
      left: 14px;
      right: 6px;
      bottom: -15px;
      height: 44px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 68% 50%,
        rgba(var(--hue-rgb, 244, 63, 94), calc(0.72 * var(--power, 0.63))) 0%,
        rgba(var(--hue-deep, 236, 72, 153), calc(0.32 * var(--power, 0.63))) 54%,
        transparent 78%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: opacity 320ms ease, transform 320ms ease, background 320ms ease;
    }

    /* 264x226px Obsidian Translucent Glass Card (r=26px) */
    .card {
      position: relative;
      width: 264px;
      height: 226px;
      border-radius: 26px;
      padding: 15px 15px 14px;
      background:
        repeating-radial-gradient(circle at 0 0, rgba(255, 255, 255, 0.013) 0 1px, transparent 1px 3.5px),
        linear-gradient(156deg, #151220 0%, #0C0A13 54%, #08070D 100%);
      border: 1px solid rgba(255, 255, 255, calc(0.09 + 0.12 * var(--power, 0.63)));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, calc(0.14 + 0.16 * var(--power, 0.63))),
        inset -1.5px -1.5px 0 rgba(var(--hue-rgb, 244, 63, 94), calc(0.58 * var(--power, 0.63))),
        0 20px 38px -16px rgba(4, 3, 10, 0.72),
        0 10px 30px -10px rgba(var(--hue-deep, 236, 72, 153), calc(0.46 * var(--power, 0.63)));
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F8FAFC;
      transition: box-shadow 320ms ease, border-color 320ms ease;
    }

    /* Intense Bottom-Right Diagonal Subsurface Bleed */
    .subsurface-br {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(
          98% 88% at 98% 98%,
          rgba(var(--hue-rgb, 244, 63, 94), calc(0.88 * var(--power, 0.63))) 0%,
          rgba(var(--hue-deep, 236, 72, 153), calc(0.48 * var(--power, 0.63))) 34%,
          rgba(var(--hue-deep, 236, 72, 153), calc(0.12 * var(--power, 0.63))) 62%,
          transparent 84%
        );
      transition: opacity 320ms ease, background 320ms ease;
    }

    /* Subtle Top-Left Specular Fill Light */
    .subsurface-tl {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(
          74% 64% at 4% 4%,
          rgba(255, 255, 255, calc(0.10 + 0.08 * var(--power, 0.63))) 0%,
          rgba(var(--hue-rgb, 244, 63, 94), calc(0.24 * var(--power, 0.63))) 36%,
          transparent 72%
        );
    }

    /* Crisp 1px Chromatic Corner Refraction */
    .corner-refract {
      position: absolute;
      inset: 0;
      border-radius: 26px;
      pointer-events: none;
      box-shadow:
        inset 1px 1px 0 rgba(255, 255, 255, calc(0.10 + 0.14 * var(--power, 0.63))),
        inset -1.5px -1.5px 0 rgba(var(--hue-rgb, 244, 63, 94), calc(0.74 * var(--power, 0.63)));
    }

    /* Soft Edge Sweep Pulse triggered when 4 / 4 permissions are enabled */
    .sweep-sheen {
      position: absolute;
      inset: -2px;
      border-radius: 26px;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(
        125deg,
        transparent 28%,
        rgba(255, 255, 255, 0.24) 46%,
        rgba(var(--hue-rgb, 244, 63, 94), 0.56) 52%,
        transparent 68%
      );
      background-size: 260% 260%;
      background-position: 140% 140%;
      z-index: 4;
    }

    .card.is-sweeping .sweep-sheen {
      animation: edge-sweep 780ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card.is-sweeping {
      animation: rim-pulse 780ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes edge-sweep {
      0% { opacity: 0; background-position: 140% 140%; }
      22% { opacity: 1; }
      85% { opacity: 0.72; }
      100% { opacity: 0; background-position: -50% -50%; }
    }

    @keyframes rim-pulse {
      0% { filter: brightness(1); }
      38% { filter: brightness(1.16); }
      100% { filter: brightness(1); }
    }

    /* Top Header Bar */
    .header {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 3px 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .header-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .header-badge-icon {
      width: 18px;
      height: 18px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(var(--hue-rgb, 244, 63, 94), calc(0.14 + 0.14 * var(--power, 0.63)));
      border: 1px solid rgba(var(--hue-rgb, 244, 63, 94), calc(0.18 + 0.36 * var(--power, 0.63)));
      color: var(--hue-core, #FFE4E6);
      box-shadow: 0 0 12px -2px rgba(var(--hue-rgb, 244, 63, 94), calc(0.65 * var(--power, 0.63)));
      transition: background-color 280ms ease, border-color 280ms ease, box-shadow 280ms ease;
    }

    .header-title {
      font-size: 12.5px;
      font-weight: 660;
      letter-spacing: -0.01em;
      color: #FFFFFF;
    }

    .count-pill {
      height: 20px;
      padding: 0 8px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
      color: var(--hue-core, #FFE4E6);
      background: rgba(var(--hue-rgb, 244, 63, 94), calc(0.10 + 0.16 * var(--power, 0.63)));
      border: 1px solid rgba(var(--hue-rgb, 244, 63, 94), calc(0.14 + 0.36 * var(--power, 0.63)));
      box-shadow: 0 0 12px -4px rgba(var(--hue-rgb, 244, 63, 94), calc(0.68 * var(--power, 0.63)));
      transition: color 240ms ease, background-color 260ms ease, border-color 260ms ease, box-shadow 260ms ease;
    }

    .card.is-empty .count-pill {
      color: rgba(203, 213, 225, 0.6);
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.10);
      box-shadow: none;
    }

    .card.is-empty .header-badge-icon {
      color: rgba(203, 213, 225, 0.56);
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.10);
      box-shadow: none;
    }

    /* 4 Permission Toggle Rows */
    .rows {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      gap: 3px;
      margin-top: 6px;
    }

    .perm-row {
      appearance: none;
      width: 100%;
      height: 38px;
      padding: 0 7px 0 6px;
      border-radius: 12px;
      border: 1px solid transparent;
      background: transparent;
      color: rgba(226, 232, 240, 0.52);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      outline: none;
      text-align: left;
      transition:
        background-color 180ms ease,
        border-color 180ms ease,
        color 200ms ease,
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .perm-row:hover {
      background: rgba(255, 255, 255, 0.055);
    }

    .perm-row:active {
      transform: scale(0.985);
    }

    .perm-row:focus-visible {
      border-color: rgba(255, 255, 255, 0.45);
      background: rgba(255, 255, 255, 0.08);
    }

    .perm-row[aria-checked="true"] {
      color: #FFFFFF;
    }

    .row-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .row-icon {
      width: 22px;
      height: 22px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.07);
      color: rgba(203, 213, 225, 0.55);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background-color 220ms ease, border-color 220ms ease, color 220ms ease, box-shadow 220ms ease;
    }

    .perm-row[aria-checked="true"] .row-icon {
      background: rgba(var(--hue-rgb, 244, 63, 94), 0.16);
      border-color: rgba(var(--hue-rgb, 244, 63, 94), 0.36);
      color: var(--hue-core, #FFE4E6);
      box-shadow: 0 0 10px -2px rgba(var(--hue-rgb, 244, 63, 94), 0.48);
    }

    .row-label {
      font-size: 12.5px;
      font-weight: 560;
      letter-spacing: -0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: color 200ms ease, text-shadow 220ms ease;
    }

    .perm-row[aria-checked="true"] .row-label {
      font-weight: 620;
      text-shadow: 0 0 12px rgba(var(--hue-rgb, 244, 63, 94), 0.36);
    }

    /* High-Saturation Luminous Micro-Switch */
    .sw-track {
      position: relative;
      width: 34px;
      height: 19px;
      border-radius: 999px;
      flex-shrink: 0;
      background: rgba(255, 255, 255, 0.10);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow: inset 0 1.5px 3px rgba(0, 0, 0, 0.65);
      transition: background 240ms ease, border-color 240ms ease, box-shadow 240ms ease;
    }

    .perm-row[aria-checked="true"] .sw-track {
      background: var(--track-grad, linear-gradient(135deg, #EC4899 0%, #F43F5E 100%));
      border-color: rgba(255, 255, 255, 0.36);
      box-shadow:
        inset 0 1px 2px rgba(255, 255, 255, 0.34),
        0 0 14px rgba(var(--hue-rgb, 244, 63, 94), 0.68);
    }

    .sw-knob {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      background: linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%);
      box-shadow:
        0 1.5px 4px rgba(0, 0, 0, 0.55),
        inset 0 1px 0 #FFFFFF;
      transition: transform 220ms cubic-bezier(0.34, 1.48, 0.64, 1), box-shadow 220ms ease;
    }

    .perm-row[aria-checked="true"] .sw-knob {
      transform: translateX(15px);
      box-shadow:
        0 1.5px 5px rgba(0, 0, 0, 0.42),
        0 0 8px rgba(255, 255, 255, 0.82);
    }

    /* Bottom 4-Color High-Saturation Light Source Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lsp-dots-bg, rgba(16, 15, 24, 0.065));
      border: 1px solid var(--pg-lsp-dots-border, rgba(23, 23, 23, 0.08));
    }

    .hue-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.55),
        0 0 0 1px rgba(0, 0, 0, 0.14);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.18);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-lsp-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #F43F5E),
        0 0 12px var(--dot-c, #F43F5E);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #F43F5E);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .card-aura,
      .subsurface-br,
      .sw-track,
      .sw-knob,
      .perm-row,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .card.is-sweeping,
      .card.is-sweeping .sweep-sheen {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="subsurface-br" aria-hidden="true"></div>
        <div class="subsurface-tl" aria-hidden="true"></div>
        <div class="corner-refract" aria-hidden="true"></div>
        <div class="sweep-sheen" id="sweep-sheen" aria-hidden="true"></div>

        <div class="header">
          <div class="header-left">
            <span class="header-badge-icon" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5L13.2 3.6V7.8C13.2 11.1 10.9 13.7 8 14.7C5.1 13.7 2.8 11.1 2.8 7.8V3.6L8 1.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M6.2 8.1L7.5 9.4L10 6.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="header-title">Agent Access</span>
          </div>
          <span class="count-pill" id="count-pill" aria-live="polite">3 / 4</span>
        </div>

        <div class="rows" role="group" aria-label="Agent capabilities">
          <button type="button" class="perm-row" role="switch" aria-checked="true" data-perm="web-search">
            <span class="row-left">
              <span class="row-icon" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="5.8" stroke="currentColor" stroke-width="1.45"/>
                  <ellipse cx="8" cy="8" rx="2.6" ry="5.8" stroke="currentColor" stroke-width="1.3"/>
                  <path d="M2.5 8H13.5" stroke="currentColor" stroke-width="1.3"/>
                </svg>
              </span>
              <span class="row-label">Web Search</span>
            </span>
            <span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span>
          </button>

          <button type="button" class="perm-row" role="switch" aria-checked="true" data-perm="code-runner">
            <span class="row-left">
              <span class="row-icon" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M3.2 4.8L6.6 8L3.2 11.2" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M8.4 11.2H12.8" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>
                </svg>
              </span>
              <span class="row-label">Code Runner</span>
            </span>
            <span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span>
          </button>

          <button type="button" class="perm-row" role="switch" aria-checked="true" data-perm="file-system">
            <span class="row-left">
              <span class="row-icon" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M2.4 4.4C2.4 3.6 3.0 3.0 3.8 3.0H6.3L7.6 4.4H12.2C13.0 4.4 13.6 5.0 13.6 5.8V11.6C13.6 12.4 13.0 13.0 12.2 13.0H3.8C3.0 13.0 2.4 12.4 2.4 11.6V4.4Z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="row-label">File System</span>
            </span>
            <span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span>
          </button>

          <button type="button" class="perm-row" role="switch" aria-checked="false" data-perm="auto-deploy">
            <span class="row-left">
              <span class="row-icon" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M9.1 2.2L4.2 8.7H8.1L6.9 13.8L11.8 7.3H7.9L9.1 2.2Z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="row-label">Auto Deploy</span>
            </span>
            <span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span>
          </button>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Light source hue">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="rose" aria-label="Rose glow" style="background:linear-gradient(135deg,#FB7185,#EC4899);--dot-c:#F43F5E"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Violet glow" style="background:linear-gradient(135deg,#C084FC,#9333EA);--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Cyan glow" style="background:linear-gradient(135deg,#67E8F9,#06B6D4);--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber glow" style="background:linear-gradient(135deg,#FCD34D,#F59E0B);--dot-c:#FB923C"></button>
    </div>
  </div>
`;

export class PgLuminousSubsurfacePermissions extends HTMLElement {
  static get observedAttributes() {
    return ['hue', 'intensity'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._card = this.shadowRoot.getElementById('card');
    this._countPill = this.shadowRoot.getElementById('count-pill');
    this._rowBtns = [...this.shadowRoot.querySelectorAll('.perm-row')];
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._hue = 'rose';
    this._intensity = 84;
    this._state = new Map(PERMISSIONS.map((p) => [p.id, p.defaultOn]));
    this._sweepTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyVisuals();

    this._rowBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.perm;
        if (!id || !this._state.has(id)) return;
        const prevCount = this._activeCount();
        const nextVal = !this._state.get(id);
        this._state.set(id, nextVal);
        const nextCount = this._activeCount();
        this._applyVisuals();
        if (nextCount === PERMISSIONS.length && prevCount < PERMISSIONS.length) {
          this._triggerSweep();
        }
        this._emitChange();
      });
    });

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const h = btn.dataset.hue;
        if (h && HUES[h]) {
          this._setHue(h, true);
        }
      });
    });
  }

  disconnectedCallback() {
    clearTimeout(this._sweepTimer);
    this._sweepTimer = 0;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _activeCount() {
    let count = 0;
    for (const v of this._state.values()) {
      if (v) count += 1;
    }
    return count;
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawIntensity = parseFloat(this.getAttribute('intensity'));
    if (Number.isFinite(rawIntensity)) {
      this._intensity = clamp(Math.round(rawIntensity), 40, 100);
    }

    this._applyVisuals();
  }

  reset() {
    clearTimeout(this._sweepTimer);
    this._card.classList.remove('is-sweeping');
    this._hue = 'rose';
    this._intensity = 84;
    for (const p of PERMISSIONS) {
      this._state.set(p.id, p.defaultOn);
    }
    this._applyVisuals();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyVisuals();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
      this._emitChange();
    }
  }

  _triggerSweep() {
    if (this._prefersReducedMotion()) return;
    clearTimeout(this._sweepTimer);
    this._card.classList.remove('is-sweeping');
    // Force reflow to restart perimeter sweep cleanly
    void this._card.offsetWidth;
    this._card.classList.add('is-sweeping');
    this._sweepTimer = setTimeout(() => {
      this._card.classList.remove('is-sweeping');
    }, 820);
  }

  _emitChange() {
    const permissions = {};
    for (const [k, v] of this._state.entries()) {
      permissions[k] = v;
    }
    this.dispatchEvent(new CustomEvent('pg-permissions-change', {
      bubbles: true,
      composed: true,
      detail: {
        activeCount: this._activeCount(),
        total: PERMISSIONS.length,
        hue: this._hue,
        intensity: this._intensity,
        permissions
      }
    }));
  }

  _applyVisuals() {
    const h = HUES[this._hue] || HUES.rose;
    const count = this._activeCount();
    const ratio = count / PERMISSIONS.length;
    const power = count === 0 ? 0 : (0.18 + ratio * 0.82) * (this._intensity / 100);

    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-deep', h.deepRgb);
    this._stage.style.setProperty('--hue-core', h.core);
    this._stage.style.setProperty('--track-grad', h.trackGrad);
    this._stage.style.setProperty('--power', power.toFixed(3));

    this._card.classList.toggle('is-empty', count === 0);
    this._countPill.textContent = `${count} / ${PERMISSIONS.length}`;

    for (const btn of this._rowBtns) {
      const on = Boolean(this._state.get(btn.dataset.perm));
      btn.setAttribute('aria-checked', String(on));
    }

    for (const btn of this._hueBtns) {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }
}

if (!customElements.get('pg-luminous-subsurface-permissions')) {
  customElements.define('pg-luminous-subsurface-permissions', PgLuminousSubsurfacePermissions);
}
