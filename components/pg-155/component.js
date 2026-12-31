// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: '6, 182, 212',
    brightRgb: '34, 211, 238'
  },
  violet: {
    id: 'violet',
    primary: '#8B5CF6',
    bright: '#A855F7',
    rgb: '139, 92, 246',
    brightRgb: '168, 85, 247'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  }
};

const TRACK_INSET = 14; // Keeps 3x28px handle centered safely inside 32px pill radius at 0% & 100%

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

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
      height: 176px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 26px;
      --v: 0.72;
      --jx: 0px;
      --jsx: 1;
      --jsy: 1;
    }

    .pill-wrap {
      position: relative;
      width: 276px;
      height: 64px;
    }

    /* Live pure monochrome ambient floor pool tracking slider value */
    .pill-aura {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: -20px;
      height: 44px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at calc(12% + var(--v, 0.72) * 68%) 50%,
        rgba(var(--hue-bright, 52, 211, 153), calc(0.10 + var(--v, 0.72) * 0.56)) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), calc(0.04 + var(--v, 0.72) * 0.24)) 50%,
        transparent 78%
      );
      filter: blur(18px);
      pointer-events: none;
      transition: background 180ms ease;
    }

    /* Monolithic 276x64px Smoked Frosted Glass Slider Capsule */
    .pill {
      position: relative;
      width: 276px;
      height: 64px;
      border-radius: 999px;
      background:
        linear-gradient(174deg, rgba(30, 30, 37, 0.94) 0%, rgba(13, 13, 17, 0.97) 52%, rgba(7, 7, 10, 0.99) 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.30),
        inset 0 -1px 0 rgba(var(--hue-bright, 52, 211, 153), calc(0.08 + var(--v, 0.72) * 0.36)),
        inset 0 8px 18px rgba(0, 0, 0, 0.68),
        0 22px 38px -16px rgba(0, 0, 0, 0.82),
        0 10px 28px -10px rgba(var(--hue-rgb, 16, 185, 129), calc(0.08 + var(--v, 0.72) * 0.36));
      overflow: hidden;
      cursor: ew-resize;
      touch-action: none;
      outline: none;
      transform: translate3d(var(--jx, 0px), 0, 0) scaleX(var(--jsx, 1)) scaleY(var(--jsy, 1));
      transition:
        transform 320ms cubic-bezier(0.24, 1.38, 0.36, 1),
        border-color 220ms ease,
        box-shadow 240ms ease;
      will-change: transform;
      -webkit-tap-highlight-color: transparent;
    }

    .pill.is-overpulling {
      transition: border-color 180ms ease, box-shadow 180ms ease;
    }

    .pill.jelly-low {
      animation: jelly-low 320ms cubic-bezier(0.24, 1.38, 0.36, 1);
    }

    .pill.jelly-high {
      animation: jelly-high 320ms cubic-bezier(0.24, 1.38, 0.36, 1);
    }

    @keyframes jelly-low {
      0% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
      35% { transform: translate3d(-5px, 0, 0) scaleX(1.032) scaleY(0.978); }
      72% { transform: translate3d(1.5px, 0, 0) scaleX(0.994) scaleY(1.005); }
      100% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
    }

    @keyframes jelly-high {
      0% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
      35% { transform: translate3d(5px, 0, 0) scaleX(1.032) scaleY(0.978); }
      72% { transform: translate3d(-1.5px, 0, 0) scaleX(0.994) scaleY(1.005); }
      100% { transform: translate3d(0, 0, 0) scaleX(1) scaleY(1); }
    }

    .pill:focus-visible {
      outline: 2px solid var(--hue-bright-hex, #34D399);
      outline-offset: 4px;
    }

    /* Fine smoked frosted acrylic glass top sheen */
    .pill-frost {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.085) 0%,
        rgba(255, 255, 255, 0.015) 36%,
        transparent 60%,
        rgba(255, 255, 255, 0.025) 100%
      );
      pointer-events: none;
      z-index: 4;
    }

    /* Velvety single-hue volumetric light fill from left edge up to handle */
    .fill-ribbon {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: calc(14px + var(--v, 0.72) * (100% - 28px));
      background:
        radial-gradient(
          86px 78px at 100% 50%,
          rgba(var(--hue-bright, 52, 211, 153), 0.62) 0%,
          rgba(var(--hue-rgb, 16, 185, 129), 0.24) 56%,
          transparent 100%
        ),
        linear-gradient(
          90deg,
          rgba(var(--hue-rgb, 16, 185, 129), 0.20) 0%,
          rgba(var(--hue-rgb, 16, 185, 129), 0.34) 68%,
          rgba(var(--hue-bright, 52, 211, 153), 0.46) 100%
        );
      opacity: calc(0.18 + var(--v, 0.72) * 0.82);
      pointer-events: none;
      z-index: 1;
    }

    /* Subtle bottom-wall subsurface reflection under filled area */
    .fill-floor {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 22px;
      width: calc(20px + var(--v, 0.72) * (100% - 20px));
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(var(--hue-bright, 52, 211, 153), 0.32) 100%
      );
      opacity: var(--v, 0.72);
      pointer-events: none;
      z-index: 1;
    }

    /* 3px x 28px Incandescent Luminous Vertical Handle Bar */
    .handle-bar {
      position: absolute;
      top: 50%;
      left: calc(14px + var(--v, 0.72) * (100% - 28px));
      width: 3px;
      height: 28px;
      transform: translate(-50%, -50%);
      border-radius: 999px;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.96) 0%,
        #FFFFFF 48%,
        rgba(var(--hue-bright, 52, 211, 153), 0.95) 100%
      );
      box-shadow:
        0 0 8px 1px rgba(255, 255, 255, 0.68),
        0 0 16px 3px rgba(var(--hue-bright, 52, 211, 153), 0.92),
        0 0 32px 6px rgba(var(--hue-rgb, 16, 185, 129), 0.54);
      pointer-events: none;
      z-index: 3;
      transition: height 180ms cubic-bezier(0.32, 1.38, 0.36, 1), box-shadow 180ms ease;
    }

    .pill.is-active .handle-bar {
      height: 34px;
      box-shadow:
        0 0 10px 1.5px rgba(255, 255, 255, 0.85),
        0 0 22px 4px rgba(var(--hue-bright, 52, 211, 153), 1),
        0 0 38px 8px rgba(var(--hue-rgb, 16, 185, 129), 0.66);
    }

    /* Minimal Left Icon & Right Tabular Percentage Readout */
    .hud {
      position: relative;
      z-index: 5;
      width: 100%;
      height: 100%;
      padding: 0 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }

    .hud-icon {
      width: 18px;
      height: 18px;
      color: rgba(244, 244, 245, 0.86);
      filter: drop-shadow(0 1px 6px rgba(0, 0, 0, 0.52));
      flex-shrink: 0;
    }

    .hud-value {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 13.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: #FFFFFF;
      text-shadow:
        0 1px 6px rgba(0, 0, 0, 0.65),
        0 0 12px rgba(var(--hue-bright, 52, 211, 153), 0.36);
      flex-shrink: 0;
    }

    /* Bottom 4 Pure Monochrome Dots (zero extra text) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lfps-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lfps-dots-border, rgba(23, 23, 23, 0.085));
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
        0 0 0 2px var(--pg-lfps-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #10B981),
        0 0 10px var(--dot-c, #10B981);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #10B981);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .pill,
      .handle-bar,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .pill.jelly-low,
      .pill.jelly-high {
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
        aria-label="Precision slider (drag, scroll wheel, or double-click to reset to 50%)"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="72"
      >
        <div class="fill-ribbon" aria-hidden="true"></div>
        <div class="fill-floor" aria-hidden="true"></div>
        <div class="handle-bar" aria-hidden="true"></div>
        <div class="pill-frost" aria-hidden="true"></div>
        <div class="hud" aria-hidden="true">
          <svg class="hud-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3.5 6h7.5M14.5 6h2M3.5 14h2.5M9.5 14h7" />
            <circle cx="12.75" cy="6" r="1.75" />
            <circle cx="7.75" cy="14" r="1.75" />
          </svg>
          <span class="hud-value" id="hud-value">72%</span>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="emerald" aria-label="Emerald Laser Green" style="background:#10B981;--dot-c:#34D399"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Glacier Cyan" style="background:#06B6D4;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Electric Violet" style="background:#8B5CF6;--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#FBBF24"></button>
    </div>
  </div>
`;

export class PgLuminousFrostedPrecisionSlider extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._pill = this.shadowRoot.getElementById('pill');
    this._hudValue = this.shadowRoot.getElementById('hud-value');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._value = 72; // 0..100 integer
    this._displayV = 0.72; // 0..1 continuous visual fill
    this._hue = 'emerald';

    this._dragging = false;
    this._pointerId = null;
    this._animRaf = 0;
    this._jellyTimer = 0;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onDoubleClick = this._onDoubleClick.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyTokens();
    this._renderValue();

    this._pill.addEventListener('pointerdown', this._onPointerDown);
    this._pill.addEventListener('pointermove', this._onPointerMove);
    this._pill.addEventListener('pointerup', this._onPointerUp);
    this._pill.addEventListener('pointercancel', this._onPointerUp);
    this._pill.addEventListener('dblclick', this._onDoubleClick);
    this._pill.addEventListener('wheel', this._onWheel, { passive: false });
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
    cancelAnimationFrame(this._animRaf);
    clearTimeout(this._jellyTimer);
    this._pill.removeEventListener('pointerdown', this._onPointerDown);
    this._pill.removeEventListener('pointermove', this._onPointerMove);
    this._pill.removeEventListener('pointerup', this._onPointerUp);
    this._pill.removeEventListener('pointercancel', this._onPointerUp);
    this._pill.removeEventListener('dblclick', this._onDoubleClick);
    this._pill.removeEventListener('wheel', this._onWheel);
    this._pill.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
    this._applyTokens();
    this._renderValue();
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

    if (this.hasAttribute('value')) {
      const parsed = Number(this.getAttribute('value'));
      if (Number.isFinite(parsed)) {
        cancelAnimationFrame(this._animRaf);
        this._animRaf = 0;
        this._value = clamp(Math.round(parsed), 0, 100);
        this._displayV = this._value / 100;
      }
    }
  }

  reset() {
    cancelAnimationFrame(this._animRaf);
    clearTimeout(this._jellyTimer);
    this._animRaf = 0;
    this._dragging = false;
    this._value = 72;
    this._displayV = 0.72;
    this._hue = 'emerald';
    this._pill.classList.remove('is-active', 'is-overpulling', 'jelly-low', 'jelly-high');
    this._setOverpull(0);
    this._applyTokens();
    this._renderValue();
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
    const h = HUES[this._hue] || HUES.emerald;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _renderValue() {
    this._stage.style.setProperty('--v', clamp(this._displayV, 0, 1).toFixed(4));
    this._hudValue.textContent = `${this._value}%`;
    this._pill.setAttribute('aria-valuenow', String(this._value));
  }

  _setOverpull(overPx) {
    // Smooth rubber-band horizontal jelly stretch when pulling past 0% or 100%
    if (Math.abs(overPx) < 0.5 || this._prefersReducedMotion()) {
      this._stage.style.setProperty('--jx', '0px');
      this._stage.style.setProperty('--jsx', '1');
      this._stage.style.setProperty('--jsy', '1');
      return;
    }
    const sign = overPx < 0 ? -1 : 1;
    const damped = Math.min(7, Math.sqrt(Math.abs(overPx)) * 1.15);
    const stretch = damped * 0.0052;
    this._stage.style.setProperty('--jx', `${(sign * damped * 0.72).toFixed(2)}px`);
    this._stage.style.setProperty('--jsx', (1 + stretch).toFixed(4));
    this._stage.style.setProperty('--jsy', (1 - stretch * 0.55).toFixed(4));
  }

  _triggerBoundaryJelly(side) {
    if (this._prefersReducedMotion()) return;
    clearTimeout(this._jellyTimer);
    this._pill.classList.remove('jelly-low', 'jelly-high');
    void this._pill.offsetWidth;
    this._pill.classList.add(side < 0 ? 'jelly-low' : 'jelly-high');
    this._jellyTimer = window.setTimeout(() => {
      this._pill.classList.remove('jelly-low', 'jelly-high');
    }, 340);
  }

  _commitValue(nextVal, emit = true) {
    const clamped = clamp(Math.round(nextVal), 0, 100);
    const changed = clamped !== this._value;
    this._value = clamped;
    this._displayV = clamped / 100;
    this._renderValue();

    if (emit && changed) {
      this._emitParam('value', clamped);
      this.dispatchEvent(new CustomEvent('pg-slider-change', {
        bubbles: true,
        composed: true,
        detail: { value: clamped, hue: this._hue }
      }));
    }
  }

  _animateToValue(targetVal, emit = true) {
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    const clamped = clamp(Math.round(targetVal), 0, 100);

    if (this._prefersReducedMotion()) {
      this._commitValue(clamped, emit);
      return;
    }

    const startV = this._displayV;
    const endV = clamped / 100;
    const startTime = performance.now();
    const duration = 340;

    const step = (now) => {
      const t = clamp((now - startTime) / duration, 0, 1);
      // Cubic ease-out with ultra-gentle settle
      const eased = 1 - Math.pow(1 - t, 3);
      this._displayV = startV + (endV - startV) * eased;
      this._value = Math.round(this._displayV * 100);
      this._renderValue();

      if (t < 1) {
        this._animRaf = requestAnimationFrame(step);
      } else {
        this._animRaf = 0;
        this._value = clamped;
        this._displayV = endV;
        this._renderValue();
        if (emit) {
          this._emitParam('value', clamped);
          this.dispatchEvent(new CustomEvent('pg-slider-change', {
            bubbles: true,
            composed: true,
            detail: { value: clamped, hue: this._hue }
          }));
        }
      }
    };

    this._animRaf = requestAnimationFrame(step);
  }

  _updateFromClientX(clientX) {
    const rect = this._pill.getBoundingClientRect();
    const usable = Math.max(1, rect.width - TRACK_INSET * 2);
    const rawX = clientX - rect.left - TRACK_INSET;
    const rawRatio = rawX / usable;

    if (rawRatio < 0) {
      this._pill.classList.add('is-overpulling');
      this._setOverpull(rawX);
      this._commitValue(0, true);
    } else if (rawRatio > 1) {
      this._pill.classList.add('is-overpulling');
      this._setOverpull(rawX - usable);
      this._commitValue(100, true);
    } else {
      this._pill.classList.remove('is-overpulling');
      this._setOverpull(0);
      const nextVal = Math.round(rawRatio * 100);
      const changed = nextVal !== this._value;
      this._displayV = rawRatio;
      this._value = nextVal;
      this._renderValue();
      if (changed) {
        this._emitParam('value', nextVal);
        this.dispatchEvent(new CustomEvent('pg-slider-change', {
          bubbles: true,
          composed: true,
          detail: { value: nextVal, hue: this._hue }
        }));
      }
    }
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._pill.classList.add('is-active');
    try {
      this._pill.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    this._updateFromClientX(e.clientX);
  }

  _onPointerMove(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._updateFromClientX(e.clientX);
  }

  _onPointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    this._pill.classList.remove('is-active', 'is-overpulling');
    this._setOverpull(0);
    // Align exact visual bar with integer percentage
    this._displayV = this._value / 100;
    this._renderValue();
    try {
      if (this._pill.hasPointerCapture(e.pointerId)) {
        this._pill.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  }

  _onDoubleClick(e) {
    e.preventDefault();
    this._animateToValue(50, true);
  }

  _onWheel(e) {
    e.preventDefault();
    cancelAnimationFrame(this._animRaf);
    this._animRaf = 0;
    const step = e.shiftKey ? 1 : 2;
    const dir = (e.deltaY < 0 || e.deltaX > 0) ? 1 : -1;
    const next = this._value + dir * step;
    if (next < 0) {
      if (this._value !== 0) this._commitValue(0, true);
      this._triggerBoundaryJelly(-1);
    } else if (next > 100) {
      if (this._value !== 100) this._commitValue(100, true);
      this._triggerBoundaryJelly(1);
    } else {
      this._commitValue(next, true);
    }
  }

  _onKeyDown(e) {
    const step = e.shiftKey ? 5 : 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (this._value >= 100) {
        this._triggerBoundaryJelly(1);
      } else {
        this._commitValue(this._value + step, true);
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (this._value <= 0) {
        this._triggerBoundaryJelly(-1);
      } else {
        this._commitValue(this._value - step, true);
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      this._animateToValue(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      this._animateToValue(100, true);
    }
  }
}

if (!customElements.get('pg-luminous-frosted-precision-slider')) {
  customElements.define('pg-luminous-frosted-precision-slider', PgLuminousFrostedPrecisionSlider);
}
