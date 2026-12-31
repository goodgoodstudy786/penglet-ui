const BAR_W = 296;
const BAR_H = 66;

const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'create', label: 'Create' },
  { id: 'profile', label: 'Profile' }
];

const HUES = {
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    core: '#ECFEFF',
    rgb: '34, 211, 238',
    deepRgb: '6, 182, 212'
  },
  violet: {
    id: 'violet',
    primary: '#9333EA',
    bright: '#A855F7',
    core: '#F3E8FF',
    rgb: '168, 85, 247',
    deepRgb: '147, 51, 234'
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F43F5E',
    core: '#FFE4E6',
    rgb: '244, 63, 94',
    deepRgb: '236, 72, 153'
  },
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    core: '#ECFDF5',
    rgb: '52, 211, 153',
    deepRgb: '16, 185, 129'
  }
};

function tabCenterX(index) {
  const pad = 10;
  const slotW = (BAR_W - pad * 2) / TABS.length;
  return pad + slotW * (index + 0.5);
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 312px;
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
      width: 312px;
      max-width: 100%;
      height: 156px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }

    .bar-wrap {
      position: relative;
      width: 296px;
      height: 66px;
    }

    /* Colored ambient neon shadow cast beneath the active beam */
    .bar-aura {
      position: absolute;
      left: 0;
      bottom: -14px;
      width: 120px;
      height: 30px;
      border-radius: 50%;
      transform: translateX(calc(var(--beam-x, 44.5px) - 60px));
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-rgb, 34, 211, 238), 0.72) 0%,
        rgba(var(--hue-deep, 6, 182, 212), 0.30) 56%,
        transparent 80%
      );
      filter: blur(15px);
      pointer-events: none;
      will-change: transform;
    }

    /* 296x66px Obsidian Glass Floating Capsule */
    .bar {
      position: relative;
      width: 296px;
      height: 66px;
      padding: 0 10px;
      border-radius: 24px;
      background:
        linear-gradient(178deg, #161423 0%, #0C0B13 54%, #07060C 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        inset 0 -1px 0 rgba(var(--hue-rgb, 34, 211, 238), 0.22),
        0 18px 34px -14px rgba(4, 3, 12, 0.76),
        0 6px 20px -8px rgba(var(--hue-deep, 6, 182, 212), 0.32);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
      overflow: hidden;
      transition: box-shadow 260ms ease;
    }

    .spotlight-canvas {
      position: absolute;
      inset: 0;
      width: 296px;
      height: 66px;
      pointer-events: none;
      z-index: 1;
    }

    .tab-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      height: 100%;
      border: 0;
      padding: 6px 0 4px;
      background: transparent;
      color: rgba(203, 213, 225, 0.48);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: color 180ms ease;
    }

    .tab-btn:hover {
      color: rgba(248, 250, 252, 0.82);
    }

    .tab-btn:focus-visible::after {
      content: "";
      position: absolute;
      inset: 8px 6px;
      border-radius: 14px;
      border: 1.5px solid rgba(255, 255, 255, 0.72);
      pointer-events: none;
    }

    .tab-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      will-change: transform, filter;
    }

    .tab-label {
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      line-height: 1;
    }

    /* Bottom 4-Color High-Saturation Light Source Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lstb-dots-bg, rgba(16, 15, 24, 0.065));
      border: 1px solid var(--pg-lstb-dots-border, rgba(23, 23, 23, 0.08));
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
        0 0 0 2px var(--pg-lstb-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #22D3EE),
        0 0 12px var(--dot-c, #22D3EE);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #22D3EE);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .hue-dot,
      .tab-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="bar-wrap">
      <div class="bar-aura" id="bar-aura" aria-hidden="true"></div>
      <nav class="bar" id="bar" role="tablist" aria-label="Primary app navigation">
        <canvas class="spotlight-canvas" id="spotlight-canvas" aria-hidden="true"></canvas>

        <button type="button" class="tab-btn" role="tab" aria-selected="true" data-tab="home" data-idx="0">
          <span class="tab-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M4 10.6L12 4.2L20 10.6V19.2C20 19.86 19.46 20.4 18.8 20.4H14.8V14.8H9.2V20.4H5.2C4.54 20.4 4 19.86 4 19.2V10.6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="tab-label">Home</span>
        </button>

        <button type="button" class="tab-btn" role="tab" aria-selected="false" data-tab="explore" data-idx="1">
          <span class="tab-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8.2" stroke="currentColor" stroke-width="1.8"/>
              <path d="M15.3 8.7L13.5 13.5L8.7 15.3L10.5 10.5L15.3 8.7Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="tab-label">Explore</span>
        </button>

        <button type="button" class="tab-btn" role="tab" aria-selected="false" data-tab="create" data-idx="2">
          <span class="tab-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" stroke="currentColor" stroke-width="1.8"/>
              <path d="M12 8.4V15.6M8.4 12H15.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </span>
          <span class="tab-label">Create</span>
        </button>

        <button type="button" class="tab-btn" role="tab" aria-selected="false" data-tab="profile" data-idx="3">
          <span class="tab-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8.4" r="3.6" stroke="currentColor" stroke-width="1.8"/>
              <path d="M5.4 19.6C6.4 16.3 8.9 14.6 12 14.6C15.1 14.6 17.6 16.3 18.6 19.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </span>
          <span class="tab-label">Profile</span>
        </button>
      </nav>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Spotlight hue">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="cyan" aria-label="Cyan spotlight" style="background:linear-gradient(135deg,#67E8F9,#06B6D4);--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="violet" aria-label="Violet spotlight" style="background:linear-gradient(135deg,#C084FC,#9333EA);--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Rose spotlight" style="background:linear-gradient(135deg,#FB7185,#EC4899);--dot-c:#F43F5E"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="emerald" aria-label="Emerald spotlight" style="background:linear-gradient(135deg,#6EE7B7,#10B981);--dot-c:#34D399"></button>
    </div>
  </div>
`;

export class PgLuminousSpotlightTabBar extends HTMLElement {
  static get observedAttributes() {
    return ['active', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._bar = this.shadowRoot.getElementById('bar');
    this._canvas = this.shadowRoot.getElementById('spotlight-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._tabBtns = [...this.shadowRoot.querySelectorAll('.tab-btn')];
    this._tabIcons = this._tabBtns.map((b) => b.querySelector('.tab-icon'));
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._activeIdx = 0;
    this._hue = 'cyan';
    this._beamX = tabCenterX(0);
    this._targetX = tabCenterX(0);
    this._velX = 0;
    this._pulse = 0;
    this._raf = 0;
    this._lastTs = 0;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyTokens();
    this._renderBeam();

    this._tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this._selectIndex(idx, true);
      });
    });

    this._bar.addEventListener('keydown', this._onKeyDown);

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
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._bar.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._canvas.width = Math.round(BAR_W * dpr);
    this._canvas.height = Math.round(BAR_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }
    const rawActive = String(this.getAttribute('active') || '').trim().toLowerCase();
    const idx = TABS.findIndex((t) => t.id === rawActive);
    if (idx >= 0 && idx !== this._activeIdx) {
      this._activeIdx = idx;
      this._targetX = tabCenterX(idx);
      if (this._prefersReducedMotion()) {
        this._beamX = this._targetX;
        this._velX = 0;
      } else {
        this._startLoop();
      }
    }
    this._applyTokens();
    this._renderBeam();
  }

  reset() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._activeIdx = 0;
    this._hue = 'cyan';
    this._beamX = tabCenterX(0);
    this._targetX = tabCenterX(0);
    this._velX = 0;
    this._pulse = 0;
    this._applyTokens();
    this._renderBeam();
  }

  _onKeyDown(e) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (this._activeIdx + 1) % TABS.length;
      this._selectIndex(next, true);
      this._tabBtns[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = (this._activeIdx - 1 + TABS.length) % TABS.length;
      this._selectIndex(next, true);
      this._tabBtns[next]?.focus();
    }
  }

  _selectIndex(idx, emit = true) {
    if (idx < 0 || idx >= TABS.length) return;
    if (idx === this._activeIdx) {
      this._pulse = 1;
      if (!this._prefersReducedMotion()) this._startLoop();
      return;
    }
    this._activeIdx = idx;
    this._targetX = tabCenterX(idx);
    this._pulse = 0.85;
    this._applyTokens();
    if (this._prefersReducedMotion()) {
      this._beamX = this._targetX;
      this._velX = 0;
      this._pulse = 0;
      this._renderBeam();
    } else {
      this._startLoop();
    }

    if (emit) {
      const tabId = TABS[idx].id;
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'active', value: tabId }
      }));
      this.dispatchEvent(new CustomEvent('pg-tab-change', {
        bubbles: true,
        composed: true,
        detail: { active: tabId, index: idx, hue: this._hue }
      }));
    }
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    this._renderBeam();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
      this.dispatchEvent(new CustomEvent('pg-tab-change', {
        bubbles: true,
        composed: true,
        detail: { active: TABS[this._activeIdx].id, index: this._activeIdx, hue: hueId }
      }));
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.cyan;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-deep', h.deepRgb);

    this._tabBtns.forEach((btn, i) => {
      btn.setAttribute('aria-selected', String(i === this._activeIdx));
    });

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = 0;
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(ts) {
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.04) : 0.016;
    this._lastTs = ts;

    // Damped harmonic spring for silky spotlight glide
    const k = 260;
    const c = 23;
    const disp = this._targetX - this._beamX;
    const acc = k * disp - c * this._velX;
    this._velX += acc * dt;
    this._beamX += this._velX * dt;
    this._pulse *= Math.exp(-6.5 * dt);

    this._renderBeam();

    const settled = Math.abs(disp) < 0.08 && Math.abs(this._velX) < 0.15 && this._pulse < 0.01;
    if (settled) {
      this._beamX = this._targetX;
      this._velX = 0;
      this._pulse = 0;
      this._renderBeam();
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _renderBeam() {
    const ctx = this._ctx;
    const h = HUES[this._hue] || HUES.cyan;
    const cx = this._beamX;
    const boost = 1 + this._pulse * 0.22;

    this._stage.style.setProperty('--beam-x', `${cx.toFixed(1)}px`);
    ctx.clearRect(0, 0, BAR_W, BAR_H);

    // 1. Soft trapezoidal volumetric spotlight cone descending from 22px top light bar
    const topHalf = 11.5;
    const botHalf = 37;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - topHalf, 2);
    ctx.lineTo(cx + topHalf, 2);
    ctx.lineTo(cx + botHalf, BAR_H);
    ctx.lineTo(cx - botHalf, BAR_H);
    ctx.closePath();

    const coneGrad = ctx.createLinearGradient(cx, 2, cx, BAR_H);
    coneGrad.addColorStop(0, `rgba(${h.rgb}, ${Math.min(0.68 * boost, 0.85)})`);
    coneGrad.addColorStop(0.24, `rgba(${h.rgb}, ${Math.min(0.32 * boost, 0.45)})`);
    coneGrad.addColorStop(0.66, `rgba(${h.deepRgb}, ${Math.min(0.14 * boost, 0.22)})`);
    coneGrad.addColorStop(1, `rgba(${h.deepRgb}, 0.04)`);
    ctx.fillStyle = coneGrad;
    ctx.fill();
    ctx.restore();

    // 2. Inner high-clarity optical beam core (narrower soft feather)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 8, 2);
    ctx.lineTo(cx + 8, 2);
    ctx.lineTo(cx + 22, BAR_H - 4);
    ctx.lineTo(cx - 22, BAR_H - 4);
    ctx.closePath();

    const innerGrad = ctx.createLinearGradient(cx, 2, cx, BAR_H - 4);
    innerGrad.addColorStop(0, `rgba(255, 255, 255, ${0.34 * boost})`);
    innerGrad.addColorStop(0.32, `rgba(${h.rgb}, ${0.22 * boost})`);
    innerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.restore();

    // 3. Bottom-edge colored reflection puddle along the lower glass rim
    const floorGlow = ctx.createRadialGradient(cx, BAR_H + 1, 2, cx, BAR_H + 1, 40);
    floorGlow.addColorStop(0, `rgba(${h.rgb}, ${Math.min(0.72 * boost, 0.9)})`);
    floorGlow.addColorStop(0.45, `rgba(${h.deepRgb}, ${0.28 * boost})`);
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(cx - 44, BAR_H - 22, 88, 24);

    // Bottom crisp chromatic rim reflection line
    const rimGrad = ctx.createLinearGradient(cx - 32, 0, cx + 32, 0);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    rimGrad.addColorStop(0.5, `rgba(${h.rgb}, ${Math.min(0.92 * boost, 1)})`);
    rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(cx - 32, BAR_H - 1.5, 64, 1.5);

    // 4. Top 22px incandescent glowing light bar
    ctx.save();
    ctx.shadowColor = h.bright;
    ctx.shadowBlur = 14 * boost;
    ctx.fillStyle = h.bright;
    this._roundRect(ctx, cx - 11, 1.2, 22, 3.2, 1.6);
    ctx.fill();

    // Pure white incandescent core inside the 22px lamp
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    this._roundRect(ctx, cx - 8.5, 1.6, 17, 1.8, 0.9);
    ctx.fill();
    ctx.restore();

    // 5. Dynamically illuminate each tab icon by Gaussian proximity to live spotlight beam
    for (let i = 0; i < this._tabBtns.length; i++) {
      const tx = tabCenterX(i);
      const dist = Math.abs(tx - cx);
      const prox = Math.exp(-(dist * dist) / (2 * 24 * 24));
      const btn = this._tabBtns[i];
      const icon = this._tabIcons[i];
      const alpha = 0.44 + prox * 0.56;
      btn.style.color = prox > 0.5
        ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
        : `rgba(203, 213, 225, ${alpha.toFixed(3)})`;
      if (icon) {
        const lift = -2.0 * prox;
        icon.style.transform = `translateY(${lift.toFixed(2)}px) scale(${(1 + prox * 0.08).toFixed(3)})`;
        icon.style.filter = prox > 0.12
          ? `drop-shadow(0 0 ${(10 * prox).toFixed(1)}px rgba(${h.rgb}, ${(0.88 * prox).toFixed(2)}))`
          : 'none';
      }
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

if (!customElements.get('pg-luminous-spotlight-tab-bar')) {
  customElements.define('pg-luminous-spotlight-tab-bar', PgLuminousSpotlightTabBar);
}
