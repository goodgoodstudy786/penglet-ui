const TICK_COUNT = 36;

const HUES = {
  rose: { rgb: [244, 63, 142], hex: '#F43F8E', soft: 'rgba(244, 63, 142, 0.45)', faint: 'rgba(244, 63, 142, 0.16)' },
  amber: { rgb: [255, 107, 43], hex: '#FF6B2B', soft: 'rgba(255, 107, 43, 0.45)', faint: 'rgba(255, 107, 43, 0.16)' },
  cyan: { rgb: [56, 189, 248], hex: '#38BDF8', soft: 'rgba(56, 189, 248, 0.45)', faint: 'rgba(56, 189, 248, 0.16)' },
  violet: { rgb: [168, 85, 247], hex: '#A855F7', soft: 'rgba(168, 85, 247, 0.45)', faint: 'rgba(168, 85, 247, 0.16)' }
};

const PRESETS = [25, 75, 100];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 324px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #F4F5FA;
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 6px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Deep Obsidian Optical Base (304px) */
    .obsidian {
      position: relative;
      width: 304px;
      padding: 20px 12px;
      border-radius: 24px;
      background: #06060A;
      border: 1px solid var(--pg-los-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-los-outer-shadow, 0 8px 22px rgba(6, 6, 12, 0.24), 0 24px 48px -14px rgba(6, 6, 12, 0.42));
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      --hue: #F43F8E;
      --hue-soft: rgba(244, 63, 142, 0.45);
      --hue-faint: rgba(244, 63, 142, 0.16);
      --pct: 72%;
      --icon-glow: 0.72;
    }

    .outer-mist {
      position: absolute;
      width: 170px;
      height: 110px;
      left: calc(18% + var(--pct) * 0.62 - 85px);
      bottom: -36px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--hue-soft) 0%, transparent 72%);
      filter: blur(22px);
      opacity: 0.72;
      pointer-events: none;
      transition: background 260ms ease;
    }

    /* 72px Tall Translucent Dark Glass Pill */
    .glass-pill {
      position: relative;
      z-index: 1;
      width: 280px;
      height: 72px;
      padding: 0 13px 0 11px;
      border-radius: 24px;
      background: rgba(18, 18, 26, 0.58);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.15),
        0 10px 28px -10px rgba(0, 0, 0, 0.78);
      display: flex;
      align-items: center;
      gap: 11px;
      overflow: hidden;
    }

    .glass-pill::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.3) 0%,
        rgba(255, 255, 255, 0.06) 36%,
        rgba(255, 255, 255, 0.03) 64%,
        rgba(255, 255, 255, 0.2) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
      z-index: 3;
    }

    .mist-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    /* Left Dynamic Brightness / Volume Icon Button */
    .icon-btn {
      appearance: none;
      position: relative;
      z-index: 2;
      flex: 0 0 32px;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.04);
      color: #FFFFFF;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1), background 160ms ease;
    }

    .icon-btn:hover {
      background: rgba(255, 255, 255, 0.09);
    }

    .icon-btn:active {
      transform: scale(0.9);
    }

    .icon-btn:focus-visible,
    .ticks-track:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .icon-halo {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--hue-soft) 0%, transparent 72%);
      opacity: calc(0.2 + var(--icon-glow) * 0.8);
      transform: scale(calc(0.65 + var(--icon-glow) * 0.55));
      filter: blur(5px);
      pointer-events: none;
      transition: background 240ms ease;
    }

    .glyph {
      position: relative;
      z-index: 1;
      width: 17px;
      height: 17px;
      display: block;
      opacity: calc(0.5 + var(--icon-glow) * 0.5);
    }

    .glyph-volume { display: none; }
    .obsidian[data-icon='volume'] .glyph-brightness { display: none; }
    .obsidian[data-icon='volume'] .glyph-volume { display: block; }

    /* Center 36-Tick Gaussian Wave Track + Glowing Light Blade */
    .ticks-track {
      position: relative;
      z-index: 2;
      flex: 1 1 auto;
      min-width: 0;
      height: 46px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: ew-resize;
      touch-action: none;
      border-radius: 10px;
    }

    .tick {
      width: 2px;
      height: 32px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      transform: scaleY(0.32);
      transform-origin: center;
      pointer-events: none;
      will-change: transform, background-color;
    }

    .light-blade {
      position: absolute;
      top: 50%;
      left: var(--pct);
      width: 2.5px;
      height: 36px;
      border-radius: 999px;
      background: #FFFFFF;
      transform: translate(-50%, -50%);
      box-shadow:
        0 0 6px #FFFFFF,
        0 0 14px var(--hue),
        0 0 28px var(--hue-soft);
      pointer-events: none;
      z-index: 3;
      will-change: left;
    }

    /* Right Monospace Percentage Readout */
    .readout {
      position: relative;
      z-index: 2;
      flex: 0 0 36px;
      text-align: right;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.78125rem;
      font-weight: 660;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: rgba(255, 255, 255, 0.94);
      text-shadow: 0 0 12px var(--hue-soft);
    }

    @media (prefers-reduced-motion: reduce) {
      .icon-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian' data-icon='brightness'>
      <div class='outer-mist' aria-hidden='true'></div>

      <div class='glass-pill'>
        <canvas class='mist-canvas' aria-hidden='true'></canvas>

        <button class='icon-btn' type='button' aria-label='Double-click to cycle presets'>
          <span class='icon-halo' aria-hidden='true'></span>
          <svg class='glyph glyph-brightness' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' aria-hidden='true'>
            <circle cx='10' cy='10' r='3.4' fill='currentColor' fill-opacity='0.25'/>
            <path d='M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4'/>
          </svg>
          <svg class='glyph glyph-volume' viewBox='0 0 20 20' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <path d='M3.6 7.6h3l3.6-3v10.8l-3.6-3h-3a.9.9 0 0 1-.9-.9V8.5a.9.9 0 0 1 .9-.9Z' fill='currentColor' fill-opacity='0.22'/>
            <path d='M13.4 7.3a3.8 3.8 0 0 1 0 5.4M15.6 5.2a6.6 6.6 0 0 1 0 9.6'/>
          </svg>
        </button>

        <div
          class='ticks-track slider-track'
          role='slider'
          tabindex='0'
          aria-label='Optical level'
          aria-valuemin='0'
          aria-valuemax='100'
          aria-valuenow='72'
        >
          <div class='light-blade' aria-hidden='true'></div>
        </div>

        <span class='readout' aria-live='polite'>72%</span>
      </div>
    </div>
  </div>
`;

class PgLuminousOpticalSlider extends HTMLElement {
  static observedAttributes = ['value', 'hue', 'sound', 'icon'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._canvas = this.shadowRoot.querySelector('.mist-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._iconBtn = this.shadowRoot.querySelector('.icon-btn');
    this._track = this.shadowRoot.querySelector('.ticks-track');
    this._blade = this.shadowRoot.querySelector('.light-blade');
    this._readout = this.shadowRoot.querySelector('.readout');

    this._value = 72;
    this._displayValue = 72;
    this._hue = 'rose';
    this._sound = true;
    this._icon = 'brightness';
    this._dragging = false;
    this._pointerId = null;
    this._lastDetent = Math.floor(72 / 4);
    this._audioCtx = null;
    this._raf = null;
    this._phase = 0;

    this._buildTicks();
    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _playRatchet(val) {
    if (!this._sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this._audioCtx) this._audioCtx = new Ctx();
      if (this._audioCtx.state === 'suspended') this._audioCtx.resume().catch(() => {});
      const now = this._audioCtx.currentTime;
      const osc = this._audioCtx.createOscillator();
      const gain = this._audioCtx.createGain();
      const baseFreq = 1050 + (val / 100) * 680;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.62, now + 0.016);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      osc.connect(gain);
      gain.connect(this._audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    } catch (_) {}
  }

  _playPresetChime(val) {
    if (!this._sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this._audioCtx) this._audioCtx = new Ctx();
      if (this._audioCtx.state === 'suspended') this._audioCtx.resume().catch(() => {});
      const now = this._audioCtx.currentTime;
      const osc = this._audioCtx.createOscillator();
      const gain = this._audioCtx.createGain();
      const freq = val >= 95 ? 1046 : (val >= 60 ? 784 : 587);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(gain);
      gain.connect(this._audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch (_) {}
  }

  _buildTicks() {
    this._ticks = [];
    for (let i = 0; i < TICK_COUNT; i += 1) {
      const el = document.createElement('span');
      el.className = 'tick';
      this._track.insertBefore(el, this._blade);
      this._ticks.push(el);
    }
  }

  _valueFromClientX(clientX) {
    const rect = this._track.getBoundingClientRect();
    if (!rect.width) return this._value;
    const ratio = (clientX - rect.left) / rect.width;
    return Math.round(Math.max(0, Math.min(100, ratio * 100)));
  }

  _updateValue(next, fromUser = false) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(next) || 0)));
    const changed = clamped !== this._value;
    this._value = clamped;
    if (fromUser) {
      this._displayValue = clamped;
      const detent = Math.floor(clamped / 4);
      if (detent !== this._lastDetent) {
        this._lastDetent = detent;
        this._playRatchet(clamped);
      }
    }
    this._renderTicks();
    if (fromUser && changed) {
      this.dispatchEvent(new CustomEvent('pg-optical-slider-change', {
        bubbles: true,
        composed: true,
        detail: { value: this._value, hue: this._hue }
      }));
    }
  }

  _bindEvents() {
    this._track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      this._dragging = true;
      this._pointerId = e.pointerId;
      try { this._track.setPointerCapture(e.pointerId); } catch (_) {}
      this._updateValue(this._valueFromClientX(e.clientX), true);
    });

    this._track.addEventListener('pointermove', (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._updateValue(this._valueFromClientX(e.clientX), true);
    });

    const endDrag = (e) => {
      if (!this._dragging || e.pointerId !== this._pointerId) return;
      this._dragging = false;
      this._pointerId = null;
      try { this._track.releasePointerCapture(e.pointerId); } catch (_) {}
    };

    this._track.addEventListener('pointerup', endDrag);
    this._track.addEventListener('pointercancel', endDrag);

    this._track.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        this._updateValue(this._value + step, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        this._updateValue(this._value - step, true);
      }
    });

    this._iconBtn.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      const next = PRESETS.find((p) => p > this._value + 3) ?? PRESETS[0];
      this._value = next;
      this._lastDetent = Math.floor(next / 4);
      this._playPresetChime(next);
      this._renderTicks();
      this.dispatchEvent(new CustomEvent('pg-optical-slider-change', {
        bubbles: true,
        composed: true,
        detail: { value: this._value, hue: this._hue }
      }));
    });
  }

  _renderTicks() {
    const pal = HUES[this._hue] || HUES.rose;
    const [r, g, b] = pal.rgb;
    const v = this._displayValue;
    const bladePos = (v / 100) * (TICK_COUNT - 1);
    const sigma = 2.35;

    this._obsidian.dataset.icon = this._icon;
    this._obsidian.style.setProperty('--hue', pal.hex);
    this._obsidian.style.setProperty('--hue-soft', pal.soft);
    this._obsidian.style.setProperty('--hue-faint', pal.faint);
    this._obsidian.style.setProperty('--pct', `${v.toFixed(2)}%`);
    this._obsidian.style.setProperty('--icon-glow', (v / 100).toFixed(3));

    const rounded = Math.round(v);
    this._readout.textContent = `${rounded}%`;
    this._track.setAttribute('aria-valuenow', String(rounded));

    for (let i = 0; i < TICK_COUNT; i += 1) {
      const dist = Math.abs(i - bladePos);
      const gauss = Math.exp(-(dist * dist) / (2 * sigma * sigma));
      const scaleY = 0.3 + gauss * 0.72;
      const tick = this._ticks[i];
      tick.style.transform = `scaleY(${scaleY.toFixed(3)})`;

      if (gauss > 0.08) {
        const hot = Math.pow(gauss, 1.9);
        const tr = Math.round(r + (255 - r) * hot);
        const tg = Math.round(g + (255 - g) * hot);
        const tb = Math.round(b + (255 - b) * hot);
        const alpha = Math.min(1, 0.24 + gauss * 0.76);
        tick.style.backgroundColor = `rgba(${tr}, ${tg}, ${tb}, ${alpha.toFixed(3)})`;
        tick.style.boxShadow = gauss > 0.45 ? `0 0 ${Math.round(gauss * 10)}px rgba(${r}, ${g}, ${b}, ${(gauss * 0.65).toFixed(2)})` : 'none';
      } else {
        tick.style.backgroundColor = 'rgba(255, 255, 255, 0.16)';
        tick.style.boxShadow = 'none';
      }
    }
  }

  _drawMist(timeSec) {
    const canvas = this._canvas;
    const ctx = this._ctx;
    if (!ctx) return;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const w = 280;
    const h = 72;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pal = HUES[this._hue] || HUES.rose;
    const [r, g, b] = pal.rgb;
    const bladeX = 54 + (this._displayValue / 100) * 168;

    /* Ambient drifting mist plume */
    const driftX = 110 + Math.sin(timeSec * 0.7) * 44;
    const driftY = 24 + Math.cos(timeSec * 0.55) * 10;
    const mist = ctx.createRadialGradient(driftX, driftY, 4, driftX, driftY, 96);
    mist.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.16)`);
    mist.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.05)`);
    mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, w, h);

    /* Real-time colored bottom ambient edge bleed tracking the Light Blade */
    const bleed = ctx.createRadialGradient(bladeX, h + 2, 2, bladeX, h + 2, 74);
    bleed.addColorStop(0, `rgba(255, 255, 255, 0.34)`);
    bleed.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.44)`);
    bleed.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.12)`);
    bleed.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = bleed;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  _startLoop() {
    if (this._raf) return;
    const reduced = this._isReducedMotion();
    if (reduced) {
      this._displayValue = this._value;
      this._renderTicks();
      this._drawMist(0);
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      this._phase += dt;

      if (!this._dragging && Math.abs(this._value - this._displayValue) > 0.08) {
        this._displayValue += (this._value - this._displayValue) * Math.min(1, dt * 14);
        this._renderTicks();
      } else if (!this._dragging && this._displayValue !== this._value) {
        this._displayValue = this._value;
        this._renderTicks();
      }

      this._drawMist(this._phase);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  _syncFromAttrs() {
    const rawVal = this.getAttribute('value');
    if (rawVal !== null) {
      this._value = Math.max(0, Math.min(100, Math.round(Number(rawVal) || 0)));
      this._lastDetent = Math.floor(this._value / 4);
      if (this._isReducedMotion()) this._displayValue = this._value;
    }

    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound !== 'false';
    }

    const rawIcon = this.getAttribute('icon');
    if (rawIcon === 'brightness' || rawIcon === 'volume') {
      this._icon = rawIcon;
    }

    this._renderTicks();
    if (this._isReducedMotion()) this._drawMist(0);
  }

  connectedCallback() {
    this._syncFromAttrs();
    this._displayValue = this._value;
    this._renderTicks();
    this._startLoop();
  }

  disconnectedCallback() {
    this._stopLoop();
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    const rawVal = this.getAttribute('value');
    this._value = rawVal !== null ? Math.max(0, Math.min(100, Math.round(Number(rawVal) || 0))) : 72;
    this._displayValue = this._value;
    this._lastDetent = Math.floor(this._value / 4);
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'rose';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound !== 'false';
    const rawIcon = this.getAttribute('icon');
    this._icon = rawIcon === 'volume' ? 'volume' : 'brightness';
    this._renderTicks();
    this._drawMist(this._phase);
  }
}

if (!customElements.get('pg-luminous-optical-slider')) {
  customElements.define('pg-luminous-optical-slider', PgLuminousOpticalSlider);
}
