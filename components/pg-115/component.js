const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: inline-block;
      width: 196px;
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
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 13px;
      padding: 6px 0 2px;
    }

    /* Milled recessed outer housing */
    .bezel {
      position: relative;
      padding: 5px;
      border-radius: 999px;
      background: var(--pg-cdnt-bezel-bg, linear-gradient(180deg, #E8E6E0 0%, #F8F7F4 100%));
      border: 1px solid var(--pg-cdnt-bezel-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        inset 0 2px 5px var(--pg-cdnt-bezel-inset, rgba(23, 23, 23, 0.11)),
        0 10px 26px -10px var(--pg-cdnt-shadow, rgba(37, 99, 235, 0.28)),
        0 2px 5px var(--pg-cdnt-shadow-sm, rgba(23, 23, 23, 0.08));
      transition: box-shadow 480ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-night="true"] .bezel {
      box-shadow:
        inset 0 2px 6px var(--pg-cdnt-bezel-inset-night, rgba(0, 0, 0, 0.42)),
        0 12px 28px -10px var(--pg-cdnt-shadow-night, rgba(49, 46, 129, 0.5)),
        0 2px 6px var(--pg-cdnt-shadow-sm, rgba(0, 0, 0, 0.24));
    }

    .toggle-btn {
      position: relative;
      appearance: none;
      display: block;
      width: 148px;
      height: 72px;
      padding: 0;
      margin: 0;
      border: 0;
      border-radius: 999px;
      overflow: hidden;
      cursor: pointer;
      background: #2563EB;
      box-shadow:
        inset 0 3px 8px rgba(15, 23, 42, 0.24),
        inset 0 -1px 2px rgba(255, 255, 255, 0.26);
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }

    .toggle-btn:focus-visible {
      box-shadow:
        0 0 0 3px rgba(56, 189, 248, 0.48),
        inset 0 3px 8px rgba(15, 23, 42, 0.24);
    }

    .stage[data-night="true"] .toggle-btn:focus-visible {
      box-shadow:
        0 0 0 3px rgba(129, 140, 248, 0.55),
        inset 0 3px 10px rgba(0, 0, 0, 0.5);
    }

    /* Sky backdrops (crossfade seamlessly) */
    .sky {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      transition: opacity 500ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sky-day {
      background: linear-gradient(180deg, #38BDF8 0%, #2563EB 100%);
      opacity: 1;
    }

    .sky-night {
      background: linear-gradient(180deg, #0F172A 0%, #1E1B4B 52%, #312E81 100%);
      opacity: 0;
    }

    .stage[data-night="true"] .sky-day { opacity: 0; }
    .stage[data-night="true"] .sky-night { opacity: 1; }

    /* Concentric atmospheric glow rings attached to orb carriage */
    .orb-track {
      position: absolute;
      top: 8px;
      left: 8px;
      width: 56px;
      height: 56px;
      transform: translate3d(0, 0, 0);
      transition: transform 520ms cubic-bezier(0.22, 1.16, 0.36, 1);
      pointer-events: none;
      z-index: 3;
    }

    .stage[data-night="true"] .orb-track {
      transform: translate3d(76px, 0, 0);
    }

    .halo {
      position: absolute;
      top: 50%;
      left: 50%;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
      transition: background-color 480ms ease;
    }

    .halo-1 {
      width: 80px;
      height: 80px;
      background: rgba(255, 255, 255, 0.16);
    }

    .halo-2 {
      width: 108px;
      height: 108px;
      background: rgba(255, 255, 255, 0.10);
    }

    .halo-3 {
      width: 136px;
      height: 136px;
      background: rgba(255, 255, 255, 0.055);
    }

    .stage[data-night="true"] .halo-1 { background: rgba(224, 231, 255, 0.12); }
    .stage[data-night="true"] .halo-2 { background: rgba(199, 210, 254, 0.075); }
    .stage[data-night="true"] .halo-3 { background: rgba(165, 180, 252, 0.04); }

    /* Jelly-stretch celestial orb body */
    .orb {
      display: block;
      position: relative;
      width: 56px;
      height: 56px;
      border-radius: 999px;
      overflow: hidden;
      transform-origin: left center;
      transition:
        width 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 460ms ease;
      box-shadow:
        0 4px 12px rgba(217, 119, 6, 0.42),
        0 1px 3px rgba(15, 23, 42, 0.22),
        inset 0 2px 3px rgba(255, 255, 255, 0.72),
        inset 0 -3px 6px rgba(217, 119, 6, 0.48);
    }

    .stage[data-night="true"] .orb {
      transform-origin: right center;
      box-shadow:
        0 4px 14px rgba(15, 23, 42, 0.56),
        0 0 14px rgba(224, 231, 255, 0.24),
        inset 0 2px 3px rgba(255, 255, 255, 0.92),
        inset 0 -3px 6px rgba(100, 116, 139, 0.38);
    }

    /* Subtle horizontal jelly stretch while pressing */
    .toggle-btn:active .orb {
      width: 66px;
    }

    .stage[data-night="true"] .toggle-btn:active .orb {
      width: 66px;
      transform: translate3d(-10px, 0, 0);
    }

    .orb-sun,
    .orb-moon {
      display: block;
      position: absolute;
      inset: 0;
      border-radius: inherit;
      transition: opacity 420ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .orb-sun {
      background: radial-gradient(circle at 34% 28%, #FFFBEB 0%, #FDE047 42%, #F59E0B 100%);
      opacity: 1;
    }

    .orb-moon {
      background: radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E2E8F0 58%, #CBD5E1 100%);
      opacity: 0;
      transform: rotate(-35deg) scale(0.92);
    }

    .stage[data-night="true"] .orb-sun { opacity: 0; }
    .stage[data-night="true"] .orb-moon {
      opacity: 1;
      transform: rotate(0deg) scale(1);
    }

    /* Sculpted lunar craters */
    .crater {
      display: block;
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(circle at 60% 65%, rgba(148, 163, 184, 0.42) 0%, rgba(100, 116, 139, 0.28) 100%);
      box-shadow:
        inset 0 1.5px 2px rgba(71, 85, 105, 0.34),
        0 1px 0 rgba(255, 255, 255, 0.65);
    }

    .crater-1 { width: 15px; height: 15px; top: 23px; left: 13px; }
    .crater-2 { width: 9px; height: 9px; top: 12px; left: 30px; }
    .crater-3 { width: 10px; height: 10px; top: 36px; left: 32px; }

    /* Two-layer creamy 3D clouds (Daylight) */
    .clouds-wrap {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 2;
      transition:
        transform 520ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 380ms ease;
    }

    .stage[data-night="true"] .clouds-wrap {
      transform: translate3d(0, 46px, 0);
      opacity: 0;
    }

    .cloud-layer {
      position: absolute;
      inset: 0;
    }

    .cloud-back {
      opacity: 0.56;
      animation: cloud-float-back 7.5s ease-in-out infinite;
    }

    .cloud-front {
      opacity: 0.96;
      filter: drop-shadow(0 -2px 5px rgba(30, 64, 175, 0.14));
      animation: cloud-float-front 6.2s ease-in-out infinite;
    }

    .stage[data-ambient="false"] .cloud-back,
    .stage[data-ambient="false"] .cloud-front {
      animation: none;
    }

    @keyframes cloud-float-back {
      0%, 100% { transform: translate3d(0, 0, 0); }
      50% { transform: translate3d(-4px, -1.5px, 0); }
    }

    @keyframes cloud-float-front {
      0%, 100% { transform: translate3d(0, 0, 0); }
      50% { transform: translate3d(3.5px, -2px, 0); }
    }

    .puff {
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(circle at 42% 30%, #FFFFFF 0%, #F8FAFC 68%, #E2E8F0 100%);
    }

    .cloud-back .puff {
      background: #E0F2FE;
    }

    /* Back cloud puffs */
    .cb-1 { width: 32px; height: 32px; right: -4px; bottom: 16px; }
    .cb-2 { width: 26px; height: 26px; right: 20px; bottom: 8px; }
    .cb-3 { width: 24px; height: 24px; right: 42px; bottom: 2px; }
    .cb-4 { width: 28px; height: 28px; right: 58px; bottom: -10px; }

    /* Front creamy cloud puffs */
    .cf-1 { width: 34px; height: 34px; right: -6px; bottom: 4px; }
    .cf-2 { width: 30px; height: 30px; right: 16px; bottom: -4px; }
    .cf-3 { width: 26px; height: 26px; right: 38px; bottom: -8px; }
    .cf-4 { width: 28px; height: 28px; right: 56px; bottom: -14px; }
    .cf-5 { width: 22px; height: 22px; right: 76px; bottom: -13px; }

    /* 7 staggered twinkling stars (Midnight) */
    .stars-wrap {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 2;
    }

    .star {
      position: absolute;
      color: #F8FAFC;
      opacity: 0;
      transform: translate3d(0, -14px, 0) scale(0.45);
      transition:
        opacity 360ms ease,
        transform 460ms cubic-bezier(0.22, 1.2, 0.36, 1);
      transition-delay: 0ms;
    }

    .stage[data-night="true"] .star {
      opacity: var(--star-o, 0.92);
      transform: translate3d(0, 0, 0) scale(1);
      transition-delay: var(--star-delay, 80ms);
      animation: star-twinkle var(--star-dur, 2.8s) ease-in-out var(--star-phase, 0.6s) infinite;
    }

    .stage[data-ambient="false"] .star {
      animation: none !important;
    }

    @keyframes star-twinkle {
      0%, 100% { opacity: var(--star-o, 0.92); transform: scale(1); }
      50% { opacity: 0.36; transform: scale(0.76); }
    }

    .star svg {
      display: block;
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 0 3px rgba(248, 250, 252, 0.65));
    }

    .star-dot {
      border-radius: 50%;
      background: #F8FAFC;
      box-shadow: 0 0 4px rgba(224, 231, 255, 0.85);
    }

    .s1 { width: 11px; height: 11px; top: 15px; left: 24px; --star-delay: 90ms; --star-dur: 2.6s; --star-phase: 0.5s; --star-o: 0.96; }
    .s2 { width: 7px; height: 7px; top: 34px; left: 15px; --star-delay: 150ms; --star-dur: 3.1s; --star-phase: 1.1s; --star-o: 0.85; }
    .s3 { width: 9px; height: 9px; top: 24px; left: 48px; --star-delay: 120ms; --star-dur: 2.9s; --star-phase: 0.8s; --star-o: 0.94; }
    .s4 { width: 3.5px; height: 3.5px; top: 48px; left: 32px; --star-delay: 200ms; --star-dur: 2.4s; --star-phase: 1.4s; --star-o: 0.78; }
    .s5 { width: 8px; height: 8px; top: 46px; left: 56px; --star-delay: 180ms; --star-dur: 3.4s; --star-phase: 0.9s; --star-o: 0.88; }
    .s6 { width: 3px; height: 3px; top: 15px; left: 66px; --star-delay: 230ms; --star-dur: 2.7s; --star-phase: 1.7s; --star-o: 0.74; }
    .s7 { width: 4px; height: 4px; top: 55px; left: 43px; --star-delay: 260ms; --star-dur: 3.0s; --star-phase: 1.2s; --star-o: 0.80; }

    /* Minimal Daylight / Midnight caption */
    .status-caption {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 560;
      letter-spacing: 0.01em;
      color: var(--pg-cdnt-caption, #575652);
      transition: color 240ms ease;
    }

    .status-caption[hidden] {
      display: none;
    }

    .caption-dot {
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      background: #F59E0B;
      box-shadow: 0 0 8px rgba(245, 158, 11, 0.55);
      transition: background-color 360ms ease, box-shadow 360ms ease;
    }

    .stage[data-night="true"] .caption-dot {
      background: #818CF8;
      box-shadow: 0 0 9px rgba(129, 140, 248, 0.65);
    }

    .caption-slot {
      position: relative;
      display: inline-grid;
      place-items: center;
      overflow: hidden;
      height: 17px;
      min-width: 58px;
    }

    .caption-word {
      grid-area: 1 / 1;
      line-height: 17px;
      transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease;
    }

    .caption-day {
      opacity: 1;
      transform: translateY(0);
    }

    .caption-night {
      opacity: 0;
      transform: translateY(12px);
    }

    .stage[data-night="true"] .caption-day {
      opacity: 0;
      transform: translateY(-12px);
    }

    .stage[data-night="true"] .caption-night {
      opacity: 1;
      transform: translateY(0);
    }

    @media (prefers-reduced-motion: reduce) {
      .cloud-back,
      .cloud-front,
      .star {
        animation: none !important;
      }
      .orb-track,
      .sky,
      .clouds-wrap,
      .orb-sun,
      .orb-moon,
      .caption-word {
        transition-duration: 140ms;
      }
    }
  </style>

  <div class="stage" data-night="false" data-ambient="true">
    <div class="bezel">
      <button type="button" class="toggle-btn" id="toggle-btn" role="switch" aria-checked="false" aria-label="Toggle daylight and midnight mode">
        <span class="sky sky-day" aria-hidden="true"></span>
        <span class="sky sky-night" aria-hidden="true"></span>

        <span class="clouds-wrap" aria-hidden="true">
          <span class="cloud-layer cloud-back">
            <span class="puff cb-1"></span>
            <span class="puff cb-2"></span>
            <span class="puff cb-3"></span>
            <span class="puff cb-4"></span>
          </span>
          <span class="cloud-layer cloud-front">
            <span class="puff cf-1"></span>
            <span class="puff cf-2"></span>
            <span class="puff cf-3"></span>
            <span class="puff cf-4"></span>
            <span class="puff cf-5"></span>
          </span>
        </span>

        <span class="stars-wrap" aria-hidden="true">
          <span class="star s1"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z"/></svg></span>
          <span class="star s2"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z"/></svg></span>
          <span class="star s3"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z"/></svg></span>
          <span class="star star-dot s4"></span>
          <span class="star s5"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z"/></svg></span>
          <span class="star star-dot s6"></span>
          <span class="star star-dot s7"></span>
        </span>

        <span class="orb-track" aria-hidden="true">
          <span class="halo halo-3"></span>
          <span class="halo halo-2"></span>
          <span class="halo halo-1"></span>
          <span class="orb">
            <span class="orb-sun"></span>
            <span class="orb-moon">
              <span class="crater crater-1"></span>
              <span class="crater crater-2"></span>
              <span class="crater crater-3"></span>
            </span>
          </span>
        </span>
      </button>
    </div>

    <div class="status-caption" id="status-caption">
      <span class="caption-dot" aria-hidden="true"></span>
      <span class="caption-slot">
        <span class="caption-word caption-day">Daylight</span>
        <span class="caption-word caption-night">Midnight</span>
      </span>
    </div>
  </div>
`;

export class PgCelestialDayNightToggle extends HTMLElement {
  static get observedAttributes() {
    return ['night', 'label', 'clouds'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._btn = this.shadowRoot.getElementById('toggle-btn');
    this._caption = this.shadowRoot.getElementById('status-caption');
    this._night = false;

    this._onToggle = this._onToggle.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._btn.addEventListener('click', this._onToggle);
  }

  disconnectedCallback() {
    this._btn.removeEventListener('click', this._onToggle);
  }

  attributeChangedCallback() {
    this._syncFromAttributes();
  }

  _parseBool(name, fallback) {
    const raw = this.getAttribute(name);
    if (raw === null) return fallback;
    return raw !== 'false';
  }

  _syncFromAttributes() {
    this._night = this._parseBool('night', false);
    const showLabel = this._parseBool('label', true);
    const ambient = this._parseBool('clouds', true);

    this._stage.dataset.night = String(this._night);
    this._stage.dataset.ambient = String(ambient);
    this._btn.setAttribute('aria-checked', String(this._night));
    this._caption.hidden = !showLabel;
  }

  reset() {
    this._night = false;
    this.setAttribute('night', 'false');
    this._syncFromAttributes();
  }

  _onToggle() {
    this._night = !this._night;
    this._stage.dataset.night = String(this._night);
    this._btn.setAttribute('aria-checked', String(this._night));

    this.dispatchEvent(new CustomEvent('pg-celestial-change', {
      bubbles: true,
      composed: true,
      detail: { night: this._night, mode: this._night ? 'midnight' : 'daylight' }
    }));
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param: 'night', value: this._night }
    }));
  }
}

if (!customElements.get('pg-celestial-day-night-toggle')) {
  customElements.define('pg-celestial-day-night-toggle', PgCelestialDayNightToggle);
}
