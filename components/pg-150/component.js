// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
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
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F472B6',
    rgb: '236, 72, 153',
    brightRgb: '244, 114, 182'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  }
};

const TRACK_TRAVEL = 92; // 176px width - 2*10px pad - 64px orb

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 280px;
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
      width: 280px;
      max-width: 100%;
      height: 188px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 26px;
      --p: 1;
      --sx: 1;
      --sy: 1;
    }

    /* Frameless Smoked Frosted Glass Pill Sculpture (176x84px) */
    .pill-wrap {
      position: relative;
      width: 176px;
      height: 84px;
    }

    /* Lush matching ambient floor light pool beneath the sculpture */
    .pill-aura {
      position: absolute;
      left: 6px;
      right: 6px;
      bottom: -24px;
      height: 52px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at calc(28% + var(--p, 1) * 44%) 46%,
        rgba(var(--hue-bright, 168, 85, 247), calc(var(--p, 1) * 0.68)) 0%,
        rgba(var(--hue-rgb, 139, 92, 246), calc(var(--p, 1) * 0.30)) 46%,
        transparent 76%
      );
      filter: blur(20px);
      transform: scale(calc(0.86 + var(--p, 1) * 0.20));
      pointer-events: none;
      will-change: transform;
    }

    .track {
      position: relative;
      width: 176px;
      height: 84px;
      border-radius: 999px;
      padding: 10px;
      background:
        linear-gradient(174deg, rgba(30, 30, 37, 0.94) 0%, rgba(13, 13, 17, 0.97) 52%, rgba(7, 7, 10, 0.99) 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.30),
        inset 0 -1px 0 rgba(var(--hue-bright, 168, 85, 247), calc(0.08 + var(--p, 1) * 0.44)),
        inset 0 10px 22px rgba(0, 0, 0, 0.72),
        0 24px 40px -18px rgba(0, 0, 0, 0.80),
        0 10px 30px -10px rgba(var(--hue-rgb, 139, 92, 246), calc(var(--p, 1) * 0.46));
      cursor: pointer;
      outline: none;
      overflow: hidden;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;
    }

    .track:focus-visible {
      outline: 2px solid var(--hue-bright-hex, #A855F7);
      outline-offset: 4px;
    }

    /* Fine smoked acrylic vertical refraction sheen */
    .track-frost {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background:
        linear-gradient(
          180deg,
          rgba(255, 255, 255, 0.085) 0%,
          rgba(255, 255, 255, 0.015) 36%,
          transparent 58%,
          rgba(255, 255, 255, 0.03) 100%
        );
      pointer-events: none;
      z-index: 1;
    }

    /* Velvety pure monochrome subsurface mist inside right glass cavity (0% -> 100% live) */
    .track-mist {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background:
        radial-gradient(
          74% 112% at calc(22% + var(--p, 1) * 60%) 58%,
          rgba(var(--hue-bright, 168, 85, 247), 0.56) 0%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.24) 44%,
          transparent 76%
        ),
        radial-gradient(
          54% 72% at 88% 96%,
          rgba(var(--hue-bright, 168, 85, 247), 0.44) 0%,
          transparent 74%
        );
      opacity: var(--p, 1);
      pointer-events: none;
      z-index: 2;
      will-change: opacity;
    }

    /* Crisp 1px inner refractive light rim along bottom-right edge when ON */
    .track-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow:
        inset -1.5px -1.5px 10px -2px rgba(var(--hue-bright, 168, 85, 247), 0.58),
        inset 0 0 0 1px rgba(var(--hue-bright, 168, 85, 247), 0.34);
      opacity: var(--p, 1);
      pointer-events: none;
      z-index: 4;
    }

    /* 64x64px Translucent Frosted Crystal Orb enclosing Pure Incandescent Core */
    .orb {
      position: relative;
      z-index: 3;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      transform:
        translate3d(calc(var(--p, 1) * 92px), 0, 0)
        scaleX(var(--sx, 1))
        scaleY(var(--sy, 1));
      transform-origin: 50% 50%;
      background:
        radial-gradient(
          circle at 34% 26%,
          rgba(255, 255, 255, 0.26) 0%,
          rgba(255, 255, 255, 0.06) 36%,
          rgba(18, 18, 24, 0.78) 74%,
          rgba(8, 8, 12, 0.92) 100%
        );
      border: 1px solid rgba(255, 255, 255, calc(0.18 + var(--p, 1) * 0.20));
      box-shadow:
        inset 0 2px 3px rgba(255, 255, 255, 0.38),
        inset 0 -6px 14px rgba(var(--hue-bright, 168, 85, 247), calc(var(--p, 1) * 0.62)),
        0 8px 18px -4px rgba(0, 0, 0, 0.78),
        0 0 28px -2px rgba(var(--hue-bright, 168, 85, 247), calc(var(--p, 1) * 0.78));
      cursor: grab;
      will-change: transform;
      overflow: hidden;
    }

    .track.is-dragging,
    .track.is-dragging .orb {
      cursor: grabbing;
    }

    /* Velvety monochrome subsurface glow filling the frosted crystal sphere */
    .orb-subsurface {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      background:
        radial-gradient(
          circle at 50% 54%,
          rgba(var(--hue-bright, 168, 85, 247), 0.92) 0%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.62) 42%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.16) 72%,
          transparent 100%
        );
      opacity: var(--p, 1);
      pointer-events: none;
      will-change: opacity;
    }

    /* Dormant smoked cool-grey pearl core when OFF */
    .orb-core-off {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 20px;
      height: 20px;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: radial-gradient(
        circle at 40% 35%,
        rgba(212, 212, 218, 0.34) 0%,
        rgba(120, 120, 132, 0.16) 55%,
        transparent 100%
      );
      filter: blur(2px);
      opacity: calc(1 - var(--p, 1));
      pointer-events: none;
    }

    /* Incandescent monochrome light core sealed inside the crystal orb */
    .orb-core-on {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 28px;
      height: 28px;
      transform: translate(-50%, -50%) scale(calc(0.55 + var(--p, 1) * 0.45));
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(255, 255, 255, 0.98) 0%,
        rgba(255, 255, 255, 0.72) 24%,
        rgba(var(--hue-bright, 168, 85, 247), 0.92) 54%,
        transparent 100%
      );
      filter: blur(2.5px);
      opacity: var(--p, 1);
      pointer-events: none;
      will-change: transform, opacity;
    }

    /* Curved upper glass dome specular crescent */
    .orb-specular {
      position: absolute;
      top: 4px;
      left: 11px;
      right: 11px;
      height: 20px;
      border-radius: 50%;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.56) 0%,
        rgba(255, 255, 255, 0.08) 64%,
        transparent 100%
      );
      filter: blur(0.6px);
      pointer-events: none;
    }

    /* Bottom 4 Pure Monochrome Dots (zero extra text) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lfot-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lfot-dots-border, rgba(23, 23, 23, 0.085));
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
        0 0 0 2px var(--pg-lfot-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #8B5CF6),
        0 0 10px var(--dot-c, #8B5CF6);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #8B5CF6);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="pill-wrap">
      <div class="pill-aura" aria-hidden="true"></div>
      <div
        class="track"
        id="track"
        role="switch"
        tabindex="0"
        aria-checked="true"
        aria-label="Luminous floating orb toggle"
      >
        <div class="track-frost" aria-hidden="true"></div>
        <div class="track-mist" aria-hidden="true"></div>
        <div class="orb" id="orb" aria-hidden="true">
          <div class="orb-subsurface"></div>
          <div class="orb-core-off"></div>
          <div class="orb-core-on"></div>
          <div class="orb-specular"></div>
        </div>
        <div class="track-rim" aria-hidden="true"></div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="violet" aria-label="Electric Violet" style="background:#8B5CF6;--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Glacier Cyan" style="background:#06B6D4;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Neon Rose" style="background:#EC4899;--dot-c:#F472B6"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#FBBF24"></button>
    </div>
  </div>
`;

export class PgLuminousFloatingOrbToggle extends HTMLElement {
  static get observedAttributes() {
    return ['checked', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._track = this.shadowRoot.getElementById('track');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._checked = true;
    this._hue = 'violet';

    // Continuous optical & spring physics state
    this._p = 1;
    this._targetP = 1;
    this._velP = 0;
    this._stretch = 0;
    this._targetStretch = 0;
    this._raf = 0;
    this._lastTs = 0;

    // Pointer drag state
    this._dragging = false;
    this._pointerId = null;
    this._startX = 0;
    this._startP = 1;
    this._moved = false;
    this._lastDragX = 0;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes(false);
    this._applyHueTokens();
    this._writeCssState();

    this._track.addEventListener('pointerdown', this._onPointerDown);
    this._track.addEventListener('pointermove', this._onPointerMove);
    this._track.addEventListener('pointerup', this._onPointerUp);
    this._track.addEventListener('pointercancel', this._onPointerUp);
    this._track.addEventListener('keydown', this._onKeyDown);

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
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._track.removeEventListener('pointerdown', this._onPointerDown);
    this._track.removeEventListener('pointermove', this._onPointerMove);
    this._track.removeEventListener('pointerup', this._onPointerUp);
    this._track.removeEventListener('pointercancel', this._onPointerUp);
    this._track.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes(true);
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

  _syncFromAttributes(animate) {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    if (this.hasAttribute('checked')) {
      const raw = String(this.getAttribute('checked') || '').trim().toLowerCase();
      const nextChecked = raw !== 'false' && raw !== '0';
      if (nextChecked !== this._checked) {
        this._setChecked(nextChecked, false, animate);
      }
    }

    this._applyHueTokens();
    this._track.setAttribute('aria-checked', String(this._checked));
  }

  reset() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._dragging = false;
    this._track.classList.remove('is-dragging');
    this._checked = true;
    this._hue = 'violet';
    this._p = 1;
    this._targetP = 1;
    this._velP = 0;
    this._stretch = 0;
    this._targetStretch = 0;
    this._applyHueTokens();
    this._track.setAttribute('aria-checked', 'true');
    this._writeCssState();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyHueTokens();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _applyHueTokens() {
    const h = HUES[this._hue] || HUES.violet;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _setChecked(nextChecked, emit = true, animate = true) {
    const prev = this._checked;
    this._checked = Boolean(nextChecked);
    this._targetP = this._checked ? 1 : 0;
    this._targetStretch = 0;
    this._track.setAttribute('aria-checked', String(this._checked));

    if (!animate || this._prefersReducedMotion()) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      this._p = this._targetP;
      this._velP = 0;
      this._stretch = 0;
      this._writeCssState();
    } else {
      this._startSpring();
    }

    if (emit && prev !== this._checked) {
      this._emitParam('checked', this._checked);
      this.dispatchEvent(new CustomEvent('pg-toggle-change', {
        bubbles: true,
        composed: true,
        detail: { checked: this._checked, hue: this._hue }
      }));
    }
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._startX = e.clientX;
    this._lastDragX = e.clientX;
    this._startP = this._p;
    this._moved = false;
    this._velP = 0;
    this._targetStretch = 0.085; // tactile grab squash/stretch
    this._track.classList.add('is-dragging');
    try {
      this._track.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    this._startSpring();
  }

  _onPointerMove(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    const dx = e.clientX - this._startX;
    const stepDx = e.clientX - this._lastDragX;
    this._lastDragX = e.clientX;

    if (Math.abs(dx) > 4) {
      this._moved = true;
    }

    const nextP = clamp(this._startP + dx / TRACK_TRAVEL, 0, 1);
    this._p = nextP;
    this._targetP = nextP;

    // Subtle horizontal jelly elongation while pulling
    const velBoost = clamp(Math.abs(stepDx) * 0.008, 0, 0.075);
    this._targetStretch = 0.085 + velBoost;
    this._writeCssState();
  }

  _onPointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    this._track.classList.remove('is-dragging');
    try {
      if (this._track.hasPointerCapture(e.pointerId)) {
        this._track.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (!this._moved) {
      // Clean click toggle
      this._setChecked(!this._checked, true, true);
    } else {
      // Snap based on 50% drag threshold
      const nextChecked = this._p >= 0.5;
      const changed = nextChecked !== this._checked;
      this._checked = nextChecked;
      this._targetP = nextChecked ? 1 : 0;
      this._targetStretch = 0;
      this._track.setAttribute('aria-checked', String(this._checked));
      this._startSpring();
      if (changed) {
        this._emitParam('checked', this._checked);
        this.dispatchEvent(new CustomEvent('pg-toggle-change', {
          bubbles: true,
          composed: true,
          detail: { checked: this._checked, hue: this._hue }
        }));
      }
    }
  }

  _onKeyDown(e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this._setChecked(!this._checked, true, true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this._setChecked(true, true, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this._setChecked(false, true, true);
    }
  }

  _startSpring() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(ts) {
    const dt = Math.min(0.032, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    if (!this._dragging) {
      // Damped spring on progress p
      const stiffness = 340;
      const damping = 24;
      const force = (this._targetP - this._p) * stiffness;
      this._velP += force * dt;
      this._velP *= Math.exp(-damping * dt);
      this._p += this._velP * dt;

      // Velocity-coupled subtle horizontal jelly stretch during flight
      const velStretch = clamp(Math.abs(this._velP) * 0.022, 0, 0.13);
      this._stretch += (velStretch - this._stretch) * (1 - Math.exp(-22 * dt));
    } else {
      this._stretch += (this._targetStretch - this._stretch) * (1 - Math.exp(-20 * dt));
    }

    this._writeCssState();

    const pSettled = !this._dragging
      && Math.abs(this._targetP - this._p) < 0.0012
      && Math.abs(this._velP) < 0.004
      && this._stretch < 0.002;

    if (pSettled) {
      this._p = this._targetP;
      this._velP = 0;
      this._stretch = 0;
      this._writeCssState();
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _writeCssState() {
    const opticalP = clamp(this._p, 0, 1);
    const sx = 1 + this._stretch;
    const sy = 1 - this._stretch * 0.58;
    this._stage.style.setProperty('--p', opticalP.toFixed(4));
    this._stage.style.setProperty('--sx', sx.toFixed(4));
    this._stage.style.setProperty('--sy', sy.toFixed(4));
  }
}

if (!customElements.get('pg-luminous-floating-orb-toggle')) {
  customElements.define('pg-luminous-floating-orb-toggle', PgLuminousFloatingOrbToggle);
}
