const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'saved', label: 'Saved' },
  { id: 'profile', label: 'Profile' }
];

const ACCENT_MAP = {
  Amber: 'amber',
  Ink: 'ink',
  Emerald: 'emerald'
};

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
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Accent Tokens */
    .stage[data-accent="amber"] {
      --tab-accent: #FF6B4A;
      --tab-lens-tint: rgba(255, 107, 74, 0.085);
      --ai-core: radial-gradient(circle, rgba(255, 118, 72, 0.34) 0%, rgba(255, 118, 72, 0) 70%);
      --ai-ring: rgba(255, 107, 74, 0.55);
    }

    .stage[data-accent="ink"] {
      --tab-accent: var(--pg-c-ink, #171717);
      --tab-lens-tint: var(--pg-lgt-ink-tint, rgba(23, 23, 23, 0.06));
      --ai-core: var(--pg-lgt-ink-core, radial-gradient(circle, rgba(23, 23, 23, 0.16) 0%, rgba(23, 23, 23, 0) 70%));
      --ai-ring: var(--pg-lgt-ink-ring, rgba(23, 23, 23, 0.32));
    }

    .stage[data-accent="emerald"] {
      --tab-accent: #10B981;
      --tab-lens-tint: rgba(16, 185, 129, 0.095);
      --ai-core: radial-gradient(circle, rgba(16, 185, 129, 0.3) 0%, rgba(16, 185, 129, 0) 70%);
      --ai-ring: rgba(16, 185, 129, 0.5);
    }

    /* Soft Environmental Glow Beneath Glass Dock for True Refraction Depth */
    .ambient-wash {
      position: absolute;
      left: 50%;
      top: 52%;
      width: 260px;
      height: 44px;
      transform: translate(-50%, -50%);
      border-radius: 999px;
      background: var(--pg-lgt-wash, radial-gradient(ellipse at 35% 50%, rgba(255, 142, 92, 0.16) 0%, rgba(23, 23, 23, 0.06) 58%, transparent 100%));
      filter: blur(16px);
      pointer-events: none;
    }

    .dock-row {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
    }

    /* 58px Liquid Glass Main Capsule */
    .glass-bar {
      position: relative;
      flex: 1 1 auto;
      max-width: 264px;
      height: 58px;
      padding: 5px;
      border-radius: 999px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
      background: rgba(var(--pg-lgt-rgb, 255, 255, 255), var(--glass-alpha, 0.72));
      border: 1px solid var(--pg-lgt-border, rgba(255, 255, 255, 0.78));
      backdrop-filter: blur(22px) saturate(165%);
      -webkit-backdrop-filter: blur(22px) saturate(165%);
      box-shadow:
        inset 0 1px 0.5px var(--pg-lgt-spec-top, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 1px var(--pg-lgt-spec-bot, rgba(23, 23, 23, 0.055)),
        0 0 0 0.5px var(--pg-lgt-outer-hair, rgba(23, 23, 23, 0.075)),
        var(--pg-lgt-shadow, 0 10px 28px -8px rgba(23, 23, 23, 0.16), 0 2px 6px rgba(23, 23, 23, 0.05));
      transition: max-width 280ms cubic-bezier(0.34, 1.32, 0.64, 1);
    }

    /* Sliding Optical Glass Refraction Lens */
    .glass-lens {
      position: absolute;
      top: 5px;
      left: 5px;
      width: calc((100% - 10px) / 4);
      height: 48px;
      border-radius: 999px;
      pointer-events: none;
      transform: translateX(calc(var(--active-idx, 0) * 100%));
      transition: transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1);
      will-change: transform;
    }

    .glass-lens-body {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 999px;
      position: relative;
      overflow: hidden;
      background: var(--pg-lgt-lens-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 245, 241, 0.78) 100%));
      box-shadow:
        inset 0 1px 1px var(--pg-lgt-lens-spec, rgba(255, 255, 255, 1)),
        inset 0 -1px 1px var(--pg-lgt-lens-bevel, rgba(23, 23, 23, 0.06)),
        0 2px 8px -2px var(--pg-lgt-lens-shadow, rgba(23, 23, 23, 0.13)),
        0 0 0 0.5px var(--pg-lgt-lens-ring, rgba(23, 23, 23, 0.06));
      transition: transform 220ms cubic-bezier(0.34, 1.45, 0.64, 1);
    }

    .glass-lens-body::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(165deg, var(--tab-lens-tint) 0%, transparent 65%);
    }

    .glass-lens-body::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 16%;
      right: 16%;
      height: 12px;
      border-radius: 999px;
      background: linear-gradient(180deg, var(--pg-lgt-glint, rgba(255, 255, 255, 0.85)) 0%, transparent 100%);
    }

    .glass-lens.is-gliding .glass-lens-body {
      animation: lens-refract 280ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    /* Tab Items */
    .tab-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      height: 48px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-lgt-muted, rgba(23, 23, 23, 0.52));
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: color 200ms ease, transform 140ms ease;
    }

    .tab-btn:hover {
      color: var(--pg-c-ink, #171717);
    }

    .tab-btn:active {
      transform: scale(0.93);
    }

    .tab-btn:focus-visible,
    .ai-fab:focus-visible {
      outline: 2px solid var(--tab-accent);
      outline-offset: 2px;
    }

    .tab-icon {
      width: 19px;
      height: 19px;
      display: block;
      transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), stroke-width 200ms ease;
    }

    .tab-label {
      font-size: 0.625rem;
      font-weight: 500;
      letter-spacing: 0.01em;
      line-height: 1;
      transition: color 200ms ease, font-weight 180ms ease;
    }

    .tab-btn[aria-selected="true"] {
      color: var(--tab-accent);
    }

    .tab-btn[aria-selected="true"] .tab-icon {
      transform: translateY(-1px) scale(1.08);
      stroke-width: 2.05;
    }

    .tab-btn[aria-selected="true"] .tab-label {
      font-weight: 600;
    }

    /* Right Independent 58px Liquid Glass AI Orb */
    .ai-slot {
      position: relative;
      display: flex;
      align-items: center;
      width: 68px;
      padding-left: 10px;
      flex-shrink: 0;
      opacity: 1;
      transform: scale(1);
      transition:
        width 260ms cubic-bezier(0.34, 1.32, 0.64, 1),
        padding-left 260ms cubic-bezier(0.34, 1.32, 0.64, 1),
        opacity 200ms ease,
        transform 240ms cubic-bezier(0.34, 1.32, 0.64, 1);
    }

    .stage[data-show-ai="false"] .ai-slot {
      width: 0;
      padding-left: 0;
      opacity: 0;
      transform: scale(0.75);
      pointer-events: none;
      overflow: hidden;
    }

    .ai-fab {
      appearance: none;
      position: relative;
      width: 58px;
      height: 58px;
      padding: 0;
      border-radius: 50%;
      background: rgba(var(--pg-lgt-rgb, 255, 255, 255), var(--glass-alpha, 0.72));
      border: 1px solid var(--pg-lgt-border, rgba(255, 255, 255, 0.78));
      backdrop-filter: blur(22px) saturate(165%);
      -webkit-backdrop-filter: blur(22px) saturate(165%);
      color: var(--tab-accent);
      display: grid;
      place-items: center;
      cursor: pointer;
      overflow: hidden;
      box-shadow:
        inset 0 1px 0.5px var(--pg-lgt-spec-top, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 1px var(--pg-lgt-spec-bot, rgba(23, 23, 23, 0.055)),
        0 0 0 0.5px var(--pg-lgt-outer-hair, rgba(23, 23, 23, 0.075)),
        var(--pg-lgt-shadow, 0 10px 28px -8px rgba(23, 23, 23, 0.16), 0 2px 6px rgba(23, 23, 23, 0.05));
      transition:
        transform 180ms cubic-bezier(0.34, 1.48, 0.64, 1),
        box-shadow 240ms ease,
        border-color 220ms ease;
    }

    .ai-fab:hover {
      transform: translateY(-1px) scale(1.03);
    }

    .ai-fab:active {
      transform: scale(0.9);
    }

    .ai-core-glow {
      position: absolute;
      inset: 6px;
      border-radius: 50%;
      background: var(--ai-core);
      filter: blur(4px);
      pointer-events: none;
      transition: transform 280ms ease, opacity 280ms ease;
    }

    .ai-fab:hover .ai-core-glow {
      transform: scale(1.14);
    }

    .ai-specular {
      position: absolute;
      top: 3px;
      left: 11px;
      right: 11px;
      height: 16px;
      border-radius: 999px;
      background: linear-gradient(180deg, var(--pg-lgt-glint, rgba(255, 255, 255, 0.82)) 0%, transparent 100%);
      pointer-events: none;
    }

    .ai-ripple {
      position: absolute;
      inset: 4px;
      border-radius: 50%;
      border: 1.5px solid var(--ai-ring);
      opacity: 0;
      transform: scale(0.65);
      pointer-events: none;
    }

    .ai-fab.is-pulsing .ai-ripple {
      animation: fab-ripple 440ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .ai-spark {
      position: relative;
      z-index: 1;
      width: 21px;
      height: 21px;
      display: block;
      transition: transform 420ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .ai-fab.is-pulsing .ai-spark {
      animation: star-twirl 420ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    @keyframes lens-refract {
      0% { transform: scale(1); }
      40% { transform: scaleX(1.09) scaleY(0.94); }
      100% { transform: scale(1); }
    }

    @keyframes star-twirl {
      0% { transform: rotate(0deg) scale(0.86); }
      55% { transform: rotate(102deg) scale(1.14); }
      100% { transform: rotate(90deg) scale(1); }
    }

    @keyframes fab-ripple {
      0% { opacity: 0.85; transform: scale(0.62); }
      100% { opacity: 0; transform: scale(1.36); }
    }

    @media (prefers-reduced-motion: reduce) {
      .glass-lens,
      .glass-lens-body,
      .tab-icon,
      .ai-fab,
      .ai-slot {
        transition-duration: 0.01ms !important;
        animation: none !important;
      }
    }
  </style>

  <div class="stage" data-accent="amber" data-show-ai="true">
    <div class="ambient-wash" aria-hidden="true"></div>
    <div class="dock-row">
      <nav class="glass-bar" role="tablist" aria-label="Primary navigation">
        <div class="glass-lens" aria-hidden="true">
          <span class="glass-lens-body"></span>
        </div>

        <button type="button" class="tab-btn" role="tab" data-tab="home" aria-selected="true">
          <svg class="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3.5 10.5 12 3.8l8.5 6.7"></path>
            <path d="M5.5 9.8V19a1.5 1.5 0 0 0 1.5 1.5h10A1.5 1.5 0 0 0 18.5 19V9.8"></path>
          </svg>
          <span class="tab-label">Home</span>
        </button>

        <button type="button" class="tab-btn" role="tab" data-tab="explore" aria-selected="false">
          <svg class="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5"></circle>
            <polygon points="15.4 8.6 13.7 13.7 8.6 15.4 10.3 10.3 15.4 8.6"></polygon>
          </svg>
          <span class="tab-label">Explore</span>
        </button>

        <button type="button" class="tab-btn" role="tab" data-tab="saved" aria-selected="false">
          <svg class="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6.5 4.5h11a1 1 0 0 1 1 1v14.8l-6.5-4.1-6.5 4.1V5.5a1 1 0 0 1 1-1z"></path>
          </svg>
          <span class="tab-label">Saved</span>
        </button>

        <button type="button" class="tab-btn" role="tab" data-tab="profile" aria-selected="false">
          <svg class="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8.5" r="3.6"></circle>
            <path d="M5.2 19.5c1.3-3.1 3.9-4.7 6.8-4.7s5.5 1.6 6.8 4.7"></path>
          </svg>
          <span class="tab-label">Profile</span>
        </button>
      </nav>

      <div class="ai-slot">
        <button type="button" class="ai-fab" aria-label="Open AI quick action">
          <span class="ai-core-glow" aria-hidden="true"></span>
          <span class="ai-specular" aria-hidden="true"></span>
          <span class="ai-ripple" aria-hidden="true"></span>
          <svg class="ai-spark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2.5c.45 4.85 4.65 9.05 9.5 9.5-4.85.45-9.05 4.65-9.5 9.5-.45-4.85-4.65-9.05-9.5-9.5 4.85-.45 9.05-4.65 9.5-9.5z"></path>
          </svg>
        </button>
      </div>
    </div>
  </div>
`;

export class PgLiquidGlassTabBar extends HTMLElement {
  static observedAttributes = ['active', 'translucency', 'show-ai', 'accent'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._lens = this.shadowRoot.querySelector('.glass-lens');
    this._tabs = [...this.shadowRoot.querySelectorAll('.tab-btn')];
    this._aiFab = this.shadowRoot.querySelector('.ai-fab');

    this._active = 'home';
    this._translucency = 0.72;
    this._showAi = true;
    this._accent = 'Amber';
    this._glideTimer = 0;
    this._pulseTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._bindEvents();
  }

  disconnectedCallback() {
    if (this._glideTimer) clearTimeout(this._glideTimer);
    if (this._pulseTimer) clearTimeout(this._pulseTimer);
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
  }

  reset() {
    this.setAttribute('active', 'home');
    this.setAttribute('translucency', '0.72');
    this.setAttribute('show-ai', '');
    this.setAttribute('accent', 'Amber');
    this._syncFromAttributes();
  }

  _parseBool(name, fallback = true) {
    if (!this.hasAttribute(name)) return fallback;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _syncFromAttributes() {
    const rawTab = String(this.getAttribute('active') || 'home').toLowerCase();
    const valid = TABS.some((t) => t.id === rawTab) ? rawTab : 'home';
    const changed = valid !== this._active;
    this._active = valid;

    const rawTrans = parseFloat(this.getAttribute('translucency'));
    this._translucency = Number.isFinite(rawTrans) ? Math.min(0.95, Math.max(0.2, rawTrans)) : 0.72;

    this._showAi = this._parseBool('show-ai', true);

    const rawAccent = this.getAttribute('accent') || 'Amber';
    this._accent = ACCENT_MAP[rawAccent] ? rawAccent : 'Amber';

    this._render(changed);
  }

  _render(animateGlide = false) {
    const idx = Math.max(0, TABS.findIndex((t) => t.id === this._active));
    this._stage.dataset.accent = ACCENT_MAP[this._accent] || 'amber';
    this._stage.dataset.showAi = String(this._showAi);
    this._stage.style.setProperty('--glass-alpha', String(this._translucency));
    this._lens.style.setProperty('--active-idx', String(idx));

    if (animateGlide) {
      this._lens.classList.remove('is-gliding');
      void this._lens.offsetWidth;
      this._lens.classList.add('is-gliding');
      if (this._glideTimer) clearTimeout(this._glideTimer);
      this._glideTimer = setTimeout(() => this._lens.classList.remove('is-gliding'), 300);
    }

    for (const btn of this._tabs) {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === this._active));
    }
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    for (const btn of this._tabs) {
      btn.addEventListener('click', () => {
        const next = btn.dataset.tab;
        if (!next || next === this._active) return;
        this._active = next;
        this.setAttribute('active', next);
        this._render(true);
        this.dispatchEvent(new CustomEvent('pg-tab-change', {
          bubbles: true,
          composed: true,
          detail: { active: next }
        }));
      });
    }

    this._aiFab.addEventListener('click', () => {
      this._aiFab.classList.remove('is-pulsing');
      void this._aiFab.offsetWidth;
      this._aiFab.classList.add('is-pulsing');
      if (this._pulseTimer) clearTimeout(this._pulseTimer);
      this._pulseTimer = setTimeout(() => this._aiFab.classList.remove('is-pulsing'), 460);

      this.dispatchEvent(new CustomEvent('pg-ai-action', {
        bubbles: true,
        composed: true,
        detail: { activeTab: this._active }
      }));
    });
  }
}

if (!customElements.get('pg-liquid-glass-tab-bar')) {
  customElements.define('pg-liquid-glass-tab-bar', PgLiquidGlassTabBar);
}
