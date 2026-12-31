// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  rose: {
    id: 'rose',
    primary: '#F43F5E',
    bright: '#FB7185',
    rgb: '244, 63, 94',
    brightRgb: '251, 113, 133'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  violet: {
    id: 'violet',
    primary: '#8B5CF6',
    bright: '#A855F7',
    rgb: '139, 92, 246',
    brightRgb: '168, 85, 247'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: '6, 182, 212',
    brightRgb: '34, 211, 238'
  }
};

function clampRating(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 4;
  return v < 1 ? 1 : v > 5 ? 5 : v;
}

const STAR_PATH = 'M12 2.4l2.76 5.58 6.16.9-4.46 4.35 1.05 6.14L12 16.47l-5.51 2.9 1.05-6.14L3.08 8.88l6.16-.9L12 2.4z';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 296px;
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
      width: 296px;
      max-width: 100%;
      height: 182px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 26px;
      --fill-pct: 0.80;
    }

    .pill-wrap {
      position: relative;
      width: 264px;
      height: 74px;
    }

    /* Ambient monochrome floor glow pool scaling dynamically with star count */
    .pill-aura {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: -20px;
      height: 44px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at calc(16% + var(--fill-pct, 0.80) * 38%) 50%,
        rgba(var(--hue-bright, 251, 113, 133), calc(0.32 + var(--fill-pct, 0.80) * 0.34)) 0%,
        rgba(var(--hue-rgb, 244, 63, 94), calc(0.12 + var(--fill-pct, 0.80) * 0.18)) 50%,
        transparent 78%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: background 260ms ease;
    }

    /* 264x74px Smoked Frosted Glass Rating Pill Sculpture */
    .pill {
      position: relative;
      width: 264px;
      height: 74px;
      padding: 0 16px;
      border-radius: 999px;
      background:
        linear-gradient(174deg, rgba(30, 30, 37, 0.94) 0%, rgba(13, 13, 17, 0.97) 52%, rgba(7, 7, 10, 0.99) 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.30),
        inset 0 -1px 0 rgba(var(--hue-bright, 251, 113, 133), 0.36),
        inset 0 8px 18px rgba(0, 0, 0, 0.68),
        0 22px 38px -16px rgba(0, 0, 0, 0.82),
        0 10px 28px -10px rgba(var(--hue-rgb, 244, 63, 94), 0.36);
      display: flex;
      align-items: center;
      justify-content: space-between;
      overflow: hidden;
      cursor: pointer;
      touch-action: none;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: border-color 240ms ease, box-shadow 260ms ease;
    }

    .pill:focus-visible {
      outline: 2px solid var(--hue-bright-hex, #FB7185);
      outline-offset: 4px;
    }

    /* Smoked frosted acrylic sheen */
    .pill-frost {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.08) 0%,
        rgba(255, 255, 255, 0.015) 36%,
        transparent 60%,
        rgba(255, 255, 255, 0.025) 100%
      );
      pointer-events: none;
      z-index: 1;
    }

    /* Dynamic velvety single-hue subsurface mist stretching with star count */
    .pill-mist {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: calc(var(--fill-pct, 0.80) * 100%);
      border-radius: inherit;
      background:
        radial-gradient(
          92% 118% at 56% 78%,
          rgba(var(--hue-bright, 251, 113, 133), 0.48) 0%,
          rgba(var(--hue-rgb, 244, 63, 94), 0.22) 52%,
          transparent 84%
        ),
        linear-gradient(
          90deg,
          rgba(var(--hue-rgb, 244, 63, 94), 0.24) 0%,
          rgba(var(--hue-bright, 251, 113, 133), 0.30) 76%,
          transparent 100%
        );
      pointer-events: none;
      z-index: 1;
      transition: width 340ms cubic-bezier(0.26, 1.18, 0.36, 1), background 240ms ease;
    }

    /* Full-capsule celebratory highlight sweep on 5-star rating */
    .five-sweep {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        104deg,
        transparent 16%,
        rgba(var(--hue-bright, 251, 113, 133), 0.42) 45%,
        rgba(255, 255, 255, 0.46) 52%,
        rgba(var(--hue-rgb, 244, 63, 94), 0.24) 60%,
        transparent 84%
      );
      transform: translateX(-115%);
      opacity: 0;
      pointer-events: none;
      z-index: 4;
    }

    .pill.is-five-sweep .five-sweep {
      animation: five-sweep 580ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes five-sweep {
      0% { transform: translateX(-115%); opacity: 1; }
      100% { transform: translateX(120%); opacity: 0; }
    }

    /* Individual Crystal Star Slot */
    .star-btn {
      position: relative;
      z-index: 3;
      appearance: none;
      border: 0;
      padding: 0;
      width: 44px;
      height: 54px;
      background: transparent;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      pointer-events: none; /* Pill manages seamless continuous hover & drag scrubbing */
      -webkit-tap-highlight-color: transparent;
    }

    /* Soft localized subsurface glow halo behind each lit star */
    .star-aura {
      position: absolute;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(var(--hue-bright, 251, 113, 133), 0.56) 0%,
        rgba(var(--hue-rgb, 244, 63, 94), 0.16) 58%,
        transparent 100%
      );
      filter: blur(5px);
      opacity: 0;
      transform: scale(0.6);
      transition: opacity 240ms ease, transform 280ms cubic-bezier(0.32, 1.38, 0.36, 1);
      pointer-events: none;
    }

    .star-btn.is-lit .star-aura {
      opacity: 1;
      transform: scale(1);
    }

    /* Concentric monochrome ripple ring expanding on confirm */
    .star-ripple {
      position: absolute;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1.5px solid var(--hue-bright-hex, #FB7185);
      box-shadow: 0 0 12px rgba(var(--hue-bright, 251, 113, 133), 0.85);
      opacity: 0;
      transform: scale(0.5);
      pointer-events: none;
    }

    .star-btn.is-rippling .star-ripple {
      animation: star-ripple 520ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes star-ripple {
      0% { transform: scale(0.55); opacity: 0.95; }
      100% { transform: scale(2.15); opacity: 0; }
    }

    .star-svg {
      position: relative;
      z-index: 2;
      width: 30px;
      height: 30px;
      display: block;
      transform: scale(1) rotate(0deg);
      transition:
        transform 240ms cubic-bezier(0.32, 1.44, 0.36, 1),
        filter 220ms ease;
      will-change: transform;
    }

    .star-shape {
      fill: rgba(255, 255, 255, 0.085);
      stroke: rgba(255, 255, 255, 0.20);
      stroke-width: 1.1;
      stroke-linejoin: round;
      transition: fill 200ms ease, stroke 200ms ease;
    }

    .star-core {
      fill: rgba(255, 255, 255, 0);
      transition: fill 220ms ease, opacity 220ms ease;
    }

    .star-btn.is-lit .star-svg {
      filter:
        drop-shadow(0 0 8px rgba(var(--hue-bright, 251, 113, 133), 0.82))
        drop-shadow(0 0 16px rgba(var(--hue-rgb, 244, 63, 94), 0.44));
    }

    .star-btn.is-lit .star-shape {
      fill: var(--hue-bright-hex, #FB7185);
      stroke: rgba(255, 255, 255, 0.65);
    }

    .star-btn.is-lit .star-core {
      fill: rgba(255, 255, 255, 0.62);
    }

    /* Magnetic hover/scrub pop + directional tilt */
    .star-btn.is-magnet .star-svg {
      transform: scale(1.22) rotate(var(--tilt, -6deg));
    }

    /* Bottom 4 Pure Monochrome Dots (zero extra text) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lmsr-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lmsr-dots-border, rgba(23, 23, 23, 0.085));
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
        inset 0 1px 1px rgba(255, 255, 255, 0.44),
        0 0 0 1px rgba(0, 0, 0, 0.16);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.18);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-lmsr-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #F43F5E),
        0 0 10px var(--dot-c, #F43F5E);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #F43F5E);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .pill-mist,
      .star-svg,
      .star-aura,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .star-btn.is-rippling .star-ripple,
      .pill.is-five-sweep .five-sweep {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="pill-wrap">
      <div class="pill-aura" aria-hidden="true"></div>
      <div
        class="pill"
        id="pill"
        role="slider"
        tabindex="0"
        aria-label="Star rating"
        aria-valuemin="1"
        aria-valuemax="5"
        aria-valuenow="4"
      >
        <div class="pill-frost" aria-hidden="true"></div>
        <div class="pill-mist" aria-hidden="true"></div>
        <div class="five-sweep" aria-hidden="true"></div>

        ${[1, 2, 3, 4, 5].map((n) => `
          <div class="star-btn" data-star="${n}" aria-hidden="true">
            <span class="star-aura"></span>
            <span class="star-ripple"></span>
            <svg class="star-svg" viewBox="0 0 24 24">
              <path class="star-shape" d="${STAR_PATH}" />
              <circle class="star-core" cx="12" cy="11.8" r="2.7" />
            </svg>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="rose" aria-label="Neon Rose" style="background:#F43F5E;--dot-c:#FB7185"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#FBBF24"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Electric Violet" style="background:#8B5CF6;--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Glacier Cyan" style="background:#06B6D4;--dot-c:#22D3EE"></button>
    </div>
  </div>
`;

export class PgLuminousMagneticStarRating extends HTMLElement {
  static get observedAttributes() {
    return ['rating', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._pill = this.shadowRoot.getElementById('pill');
    this._starEls = [...this.shadowRoot.querySelectorAll('.star-btn')];
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._rating = 4;
    this._preview = null;
    this._magnetStar = null;
    this._magnetTilt = -6;
    this._hue = 'rose';

    this._dragging = false;
    this._pointerId = null;
    this._lastHoverIdx = null;
    this._rippleTimers = [];
    this._sweepTimer = 0;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyTokens();
    this._renderStars();

    this._pill.addEventListener('pointerdown', this._onPointerDown);
    this._pill.addEventListener('pointermove', this._onPointerMove);
    this._pill.addEventListener('pointerup', this._onPointerUp);
    this._pill.addEventListener('pointercancel', this._onPointerUp);
    this._pill.addEventListener('pointerleave', this._onPointerLeave);
    this._pill.addEventListener('keydown', this._onKeyDown);

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextHue = btn.dataset.hue;
        if (HUES[nextHue]) {
          this._setHue(nextHue, true);
        }
      });
    });
  }

  disconnectedCallback() {
    this._clearTimers();
    this._pill.removeEventListener('pointerdown', this._onPointerDown);
    this._pill.removeEventListener('pointermove', this._onPointerMove);
    this._pill.removeEventListener('pointerup', this._onPointerUp);
    this._pill.removeEventListener('pointercancel', this._onPointerUp);
    this._pill.removeEventListener('pointerleave', this._onPointerLeave);
    this._pill.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
    this._applyTokens();
    this._renderStars();
  }

  _clearTimers() {
    for (const id of this._rippleTimers) clearTimeout(id);
    this._rippleTimers = [];
    clearTimeout(this._sweepTimer);
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    if (this.hasAttribute('rating')) {
      this._rating = clampRating(this.getAttribute('rating'));
    }
  }

  reset() {
    this._clearTimers();
    this._dragging = false;
    this._preview = null;
    this._magnetStar = null;
    this._rating = 4;
    this._hue = 'rose';
    this._pill.classList.remove('is-five-sweep');
    this._starEls.forEach((el) => el.classList.remove('is-rippling'));
    this._applyTokens();
    this._renderStars();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.rose;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _starFromClientX(clientX) {
    const rect = this._pill.getBoundingClientRect();
    const pad = 16;
    const innerW = Math.max(1, rect.width - pad * 2);
    const ratio = (clientX - rect.left - pad) / innerW;
    return clampRating(Math.floor(ratio * 5) + 1);
  }

  _triggerConfirmFx(starNum) {
    if (this._prefersReducedMotion()) return;
    const targetEl = this._starEls[starNum - 1];
    if (targetEl) {
      targetEl.classList.remove('is-rippling');
      void targetEl.offsetWidth;
      targetEl.classList.add('is-rippling');
      const t = window.setTimeout(() => targetEl.classList.remove('is-rippling'), 540);
      this._rippleTimers.push(t);
    }

    if (starNum === 5) {
      clearTimeout(this._sweepTimer);
      this._pill.classList.remove('is-five-sweep');
      void this._pill.offsetWidth;
      this._pill.classList.add('is-five-sweep');
      this._sweepTimer = window.setTimeout(() => {
        this._pill.classList.remove('is-five-sweep');
      }, 600);
    }
  }

  _commitRating(nextRating, emit = true) {
    const clamped = clampRating(nextRating);
    this._rating = clamped;
    this._preview = null;
    this._renderStars();
    this._triggerConfirmFx(clamped);

    if (emit) {
      this._emitParam('rating', clamped);
      this.dispatchEvent(new CustomEvent('pg-rating-change', {
        bubbles: true,
        composed: true,
        detail: { rating: clamped, hue: this._hue }
      }));
    }
  }

  _updateHoverStar(starNum) {
    if (this._lastHoverIdx !== null && starNum !== this._lastHoverIdx) {
      this._magnetTilt = starNum > this._lastHoverIdx ? 7 : -7;
    }
    this._lastHoverIdx = starNum;
    this._preview = starNum;
    this._magnetStar = starNum;
    this._renderStars();
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    this._dragging = true;
    this._pointerId = e.pointerId;
    try {
      this._pill.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const star = this._starFromClientX(e.clientX);
    this._updateHoverStar(star);
  }

  _onPointerMove(e) {
    if (!this._dragging && e.pointerType === 'touch') return;
    const star = this._starFromClientX(e.clientX);
    this._updateHoverStar(star);
  }

  _onPointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    try {
      if (this._pill.hasPointerCapture(e.pointerId)) {
        this._pill.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    const star = this._starFromClientX(e.clientX);
    this._magnetStar = null;
    this._lastHoverIdx = null;
    this._commitRating(star, true);
  }

  _onPointerLeave() {
    if (this._dragging) return;
    this._preview = null;
    this._magnetStar = null;
    this._lastHoverIdx = null;
    this._renderStars();
  }

  _onKeyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this._commitRating(Math.min(5, this._rating + 1), true);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this._commitRating(Math.max(1, this._rating - 1), true);
    } else if (e.key >= '1' && e.key <= '5') {
      e.preventDefault();
      this._commitRating(Number(e.key), true);
    }
  }

  _renderStars() {
    const activeCount = this._preview !== null ? this._preview : this._rating;
    const fillMap = [0, 0.25, 0.44, 0.63, 0.82, 1.0];
    this._stage.style.setProperty('--fill-pct', String(fillMap[activeCount] || 0.82));
    this._pill.setAttribute('aria-valuenow', String(this._rating));

    this._starEls.forEach((el, idx) => {
      const n = idx + 1;
      el.classList.toggle('is-lit', n <= activeCount);
      const isMag = this._magnetStar === n;
      el.classList.toggle('is-magnet', isMag);
      if (isMag) {
        el.style.setProperty('--tilt', `${this._magnetTilt}deg`);
      }
    });
  }
}

if (!customElements.get('pg-luminous-magnetic-star-rating')) {
  customElements.define('pg-luminous-magnetic-star-rating', PgLuminousMagneticStarRating);
}
