const MODES = [
  { id: 'eco', label: 'Eco', spec: '60 Hz · 45W', power: 0.36 },
  { id: 'balanced', label: 'Balanced', spec: '120 Hz · 85W', power: 0.72 },
  { id: 'turbo', label: 'Turbo', spec: '240 Hz · 140W', power: 1.08 }
];

// Strictly pure monochrome light sources — zero multi-hue mixing
const HUES = {
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    core: '#ECFDF5',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  cobalt: {
    id: 'cobalt',
    primary: '#2563EB',
    bright: '#3B82F6',
    core: '#EFF6FF',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246'
  },
  crimson: {
    id: 'crimson',
    primary: '#EF4444',
    bright: '#FF2E2E',
    core: '#FEF2F2',
    rgb: '239, 68, 68',
    brightRgb: '255, 46, 46'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    core: '#FFFBEB',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  }
};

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
      height: 222px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }

    .card-wrap {
      position: relative;
      width: 280px;
      height: 176px;
    }

    /* Strictly monochrome soft floor cast aura */
    .card-aura {
      position: absolute;
      left: 18px;
      right: 10px;
      bottom: -13px;
      height: 36px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 68% 50%,
        rgba(var(--hue-bright, 52, 211, 153), calc(0.56 * var(--pwr, 0.72))) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), calc(0.24 * var(--pwr, 0.72))) 55%,
        transparent 78%
      );
      filter: blur(16px);
      pointer-events: none;
      transition: background 300ms ease, opacity 300ms ease;
    }

    /* 280x176px Matte Neutral Obsidian Precision Hardware Chassis (r=24px) */
    .card {
      position: relative;
      width: 280px;
      height: 176px;
      padding: 16px 16px 14px;
      border-radius: 24px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.008) 0px,
          rgba(255, 255, 255, 0.008) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(160deg, #19191C 0%, #0E0E11 54%, #08080A 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.20),
        inset -1px -1px 0 rgba(var(--hue-bright, 52, 211, 153), calc(0.42 * var(--pwr, 0.72))),
        0 20px 36px -16px rgba(0, 0, 0, 0.78),
        0 8px 26px -10px rgba(var(--hue-rgb, 16, 185, 129), calc(0.36 * var(--pwr, 0.72)));
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F4F4F5;
      transition: box-shadow 300ms ease, border-color 300ms ease;
    }

    /* Pure Single-Hue Bottom-Right Subsurface Illumination */
    .subsurface-br {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        86% 80% at 98% 98%,
        rgba(var(--hue-bright, 52, 211, 153), calc(0.56 * var(--pwr, 0.72))) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), calc(0.24 * var(--pwr, 0.72))) 38%,
        rgba(var(--hue-rgb, 16, 185, 129), calc(0.05 * var(--pwr, 0.72))) 64%,
        transparent 84%
      );
      transition: opacity 300ms ease, background 300ms ease;
    }

    /* Subtle Turbo Perimeter Edge Sweep */
    .turbo-sweep {
      position: absolute;
      inset: 0;
      border-radius: 24px;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(
        122deg,
        transparent 28%,
        rgba(255, 255, 255, 0.16) 46%,
        rgba(var(--hue-bright, 52, 211, 153), 0.34) 52%,
        transparent 68%
      );
      background-size: 250% 250%;
      background-position: 140% 140%;
      z-index: 4;
    }

    .card.is-turbo-sweep .turbo-sweep {
      animation: edge-sweep 720ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes edge-sweep {
      0% { opacity: 0; background-position: 140% 140%; }
      25% { opacity: 1; }
      85% { opacity: 0.65; }
      100% { opacity: 0; background-position: -50% -50%; }
    }

    /* Top Telemetry Header */
    .header {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .header-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .led-dot {
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      background: var(--hue-bright-hex, #34D399);
      box-shadow:
        0 0 6px var(--hue-bright-hex, #34D399),
        0 0 12px rgba(var(--hue-rgb, 16, 185, 129), 0.85);
      animation: led-breathe 2.2s ease-in-out infinite;
    }

    .stage[data-mode="turbo"] .led-dot {
      animation-duration: 0.9s;
    }

    @keyframes led-breathe {
      0%, 100% { opacity: 0.72; transform: scale(0.92); }
      50% { opacity: 1; transform: scale(1.18); }
    }

    .title {
      font-size: 12px;
      font-weight: 640;
      letter-spacing: -0.01em;
      color: #F4F4F5;
    }

    .spec-readout {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 11px;
      font-weight: 680;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      color: #FFFFFF;
      text-shadow: 0 0 12px rgba(var(--hue-bright, 52, 211, 153), calc(0.45 * var(--pwr, 0.72)));
      transition: text-shadow 260ms ease;
    }

    /* Milled Recessed 3-Detent Mechanical Slot */
    .track-block {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .track {
      position: relative;
      width: 100%;
      height: 58px;
      padding: 4px;
      border-radius: 16px;
      background: linear-gradient(180deg, #060608 0%, #0D0D10 100%);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow:
        inset 0 3px 8px rgba(0, 0, 0, 0.90),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08);
      touch-action: none;
      cursor: pointer;
      outline: none;
    }

    .track:focus-visible {
      border-color: rgba(var(--hue-bright, 52, 211, 153), 0.78);
    }

    /* Subtle etched detent markers inside groove */
    .detents {
      position: absolute;
      inset: 0 4px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      pointer-events: none;
    }

    .detent-mark {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .detent-mark::after {
      content: "";
      width: 2px;
      height: 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.10);
    }

    /* Brushed Dark Titanium Slider Block with Razor-Sharp Vertical Laser Slit */
    .slider-thumb {
      position: relative;
      z-index: 2;
      width: calc(100% / 3);
      height: 100%;
      border-radius: 12px;
      background:
        repeating-linear-gradient(
          0deg,
          rgba(255, 255, 255, 0.025) 0px,
          rgba(255, 255, 255, 0.025) 1px,
          transparent 1px,
          transparent 2.5px
        ),
        linear-gradient(180deg, #2C2C32 0%, #1C1C21 48%, #131317 100%);
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.30),
        inset 0 -1px 2px rgba(0, 0, 0, 0.75),
        0 6px 14px rgba(0, 0, 0, 0.72),
        0 0 18px -6px rgba(var(--hue-bright, 52, 211, 153), calc(0.68 * var(--pwr, 0.72)));
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translateX(100%);
      transition: transform 240ms cubic-bezier(0.28, 1.24, 0.36, 1), box-shadow 260ms ease;
      cursor: grab;
      will-change: transform;
    }

    .slider-thumb.is-dragging {
      transition: none;
      cursor: grabbing;
    }

    /* Recessed micro-grip flutes left & right of center slit */
    .grip-lines {
      position: absolute;
      inset: 14px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
    }

    .grip-pair {
      display: flex;
      gap: 3px;
    }

    .grip-bar {
      width: 1px;
      height: 16px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04));
    }

    /* Razor-sharp vertical glowing pure monochrome laser slit */
    .laser-slit {
      position: relative;
      width: 3px;
      height: 26px;
      border-radius: 999px;
      background: #FFFFFF;
      box-shadow:
        0 0 5px #FFFFFF,
        0 0 12px var(--hue-bright-hex, #34D399),
        0 0 22px rgba(var(--hue-rgb, 16, 185, 129), calc(0.92 * var(--pwr, 0.72)));
      transition: box-shadow 260ms ease;
    }

    /* Mode Labels Row */
    .mode-labels {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
    }

    .mode-btn {
      appearance: none;
      border: 0;
      padding: 2px 0;
      background: transparent;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: rgba(212, 212, 216, 0.44);
      cursor: pointer;
      outline: none;
      text-align: center;
      transition: color 200ms ease, text-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .mode-btn:hover {
      color: rgba(244, 244, 245, 0.78);
    }

    .mode-btn.is-active {
      color: #FFFFFF;
      font-weight: 720;
      text-shadow: 0 0 10px rgba(var(--hue-bright, 52, 211, 153), 0.72);
    }

    .mode-btn:focus-visible {
      text-decoration: underline;
    }

    /* Bottom 4 Pure Monochrome Light-Source Dots (Zero Multi-Hue Gradients) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-elms-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-elms-dots-border, rgba(23, 23, 23, 0.085));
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
        inset 0 1px 1px rgba(255, 255, 255, 0.42),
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
        0 0 0 2px var(--pg-elms-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #10B981),
        0 0 10px var(--dot-c, #10B981);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #10B981);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .led-dot {
        animation: none;
      }
      .card.is-turbo-sweep .turbo-sweep {
        animation: none;
      }
      .slider-thumb,
      .card,
      .card-aura,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-mode="balanced">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card">
        <div class="subsurface-br" aria-hidden="true"></div>
        <div class="turbo-sweep" aria-hidden="true"></div>

        <div class="header">
          <div class="header-left">
            <span class="led-dot" aria-hidden="true"></span>
            <span class="title">System Power</span>
          </div>
          <span class="spec-readout" id="spec-readout" aria-live="polite">120 Hz · 85W</span>
        </div>

        <div class="track-block">
          <div class="track slider-track" id="track" role="slider" tabindex="0" aria-label="Performance mode switcher" aria-valuemin="0" aria-valuemax="2" aria-valuenow="1" aria-valuetext="Balanced">
            <div class="detents" aria-hidden="true">
              <span class="detent-mark"></span>
              <span class="detent-mark"></span>
              <span class="detent-mark"></span>
            </div>
            <div class="slider-thumb" id="thumb">
              <div class="grip-lines" aria-hidden="true">
                <span class="grip-pair"><span class="grip-bar"></span><span class="grip-bar"></span></span>
                <span class="grip-pair"><span class="grip-bar"></span><span class="grip-bar"></span></span>
              </div>
              <span class="laser-slit" aria-hidden="true"></span>
            </div>
          </div>

          <div class="mode-labels" role="group" aria-label="Select performance mode">
            <button type="button" class="mode-btn" data-mode="eco">Eco</button>
            <button type="button" class="mode-btn is-active" data-mode="balanced">Balanced</button>
            <button type="button" class="mode-btn" data-mode="turbo">Turbo</button>
          </div>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Monochrome light source">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="emerald" aria-label="Emerald Laser Green" style="background:#10B981;--dot-c:#10B981"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cobalt" aria-label="Klein Blue" style="background:#2563EB;--dot-c:#3B82F6"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="crimson" aria-label="Leica Red" style="background:#EF4444;--dot-c:#EF4444"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Pure Amber" style="background:#F59E0B;--dot-c:#F59E0B"></button>
    </div>
  </div>
`;

export class PgEmeraldLaserModeSwitcher extends HTMLElement {
  static get observedAttributes() {
    return ['mode', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._card = this.shadowRoot.getElementById('card');
    this._specEl = this.shadowRoot.getElementById('spec-readout');
    this._track = this.shadowRoot.getElementById('track');
    this._thumb = this.shadowRoot.getElementById('thumb');
    this._modeBtns = [...this.shadowRoot.querySelectorAll('.mode-btn')];
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._modeIdx = 1; // balanced
    this._hue = 'emerald';
    this._dragging = false;
    this._dragMoved = false;
    this._dragStartX = 0;
    this._dragStartPct = 100;
    this._curPct = 100;
    this._sweepTimer = 0;

    this._onTrackDown = this._onTrackDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyVisuals();

    this._track.addEventListener('pointerdown', this._onTrackDown);
    this._track.addEventListener('keydown', this._onKeyDown);

    this._modeBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this._setModeIndex(idx, true);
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
    this._track.removeEventListener('pointerdown', this._onTrackDown);
    this._track.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }
    const rawMode = String(this.getAttribute('mode') || '').trim().toLowerCase();
    const idx = MODES.findIndex((m) => m.id === rawMode);
    if (idx >= 0 && idx !== this._modeIdx) {
      const prev = this._modeIdx;
      this._modeIdx = idx;
      if (idx === 2 && prev !== 2) {
        this._triggerTurboSweep();
      }
    }
    this._applyVisuals();
  }

  reset() {
    clearTimeout(this._sweepTimer);
    this._card.classList.remove('is-turbo-sweep');
    this._modeIdx = 1;
    this._hue = 'emerald';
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

  _setModeIndex(idx, emit = true) {
    const clamped = clamp(idx, 0, MODES.length - 1);
    const prev = this._modeIdx;
    this._modeIdx = clamped;
    this._curPct = clamped * 100;
    this._applyVisuals();
    if (clamped === 2 && prev !== 2) {
      this._triggerTurboSweep();
    }
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'mode', value: MODES[clamped].id }
      }));
      this._emitChange();
    }
  }

  _triggerTurboSweep() {
    if (this._prefersReducedMotion()) return;
    clearTimeout(this._sweepTimer);
    this._card.classList.remove('is-turbo-sweep');
    void this._card.offsetWidth;
    this._card.classList.add('is-turbo-sweep');
    this._sweepTimer = setTimeout(() => {
      this._card.classList.remove('is-turbo-sweep');
    }, 760);
  }

  _emitChange() {
    const m = MODES[this._modeIdx];
    this.dispatchEvent(new CustomEvent('pg-mode-change', {
      bubbles: true,
      composed: true,
      detail: { mode: m.id, spec: m.spec, hue: this._hue }
    }));
  }

  _clientXToModePos(clientX) {
    const rect = this._track.getBoundingClientRect();
    const innerW = Math.max(1, rect.width - 8);
    const slotW = innerW / 3;
    const rel = clientX - (rect.left + 4) - slotW * 0.5;
    return clamp(rel / slotW, 0, 2);
  }

  _onTrackDown(e) {
    e.preventDefault();
    this._track.focus({ preventScroll: true });
    this._dragging = true;
    this._dragMoved = false;
    this._dragStartX = e.clientX;
    this._dragStartPct = this._modeIdx * 100;
    this._thumb.classList.add('is-dragging');

    const hitPos = this._clientXToModePos(e.clientX);
    this._curPct = hitPos * 100;
    this._thumb.style.transform = `translateX(${this._curPct.toFixed(2)}%)`;

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(e) {
    if (!this._dragging) return;
    if (Math.abs(e.clientX - this._dragStartX) > 4) {
      this._dragMoved = true;
    }
    const pos = this._clientXToModePos(e.clientX);
    this._curPct = pos * 100;
    this._thumb.style.transform = `translateX(${this._curPct.toFixed(2)}%)`;

    const nearest = clamp(Math.round(pos), 0, 2);
    if (nearest !== this._modeIdx) {
      this._modeIdx = nearest;
      this._applyVisuals(true);
    }
  }

  _onPointerUp(e) {
    if (!this._dragging) return;
    this._dragging = false;
    this._thumb.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    const pos = this._clientXToModePos(e.clientX);
    const snapped = clamp(Math.round(pos), 0, 2);
    this._setModeIndex(snapped, true);
  }

  _onKeyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this._setModeIndex(this._modeIdx + 1, true);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this._setModeIndex(this._modeIdx - 1, true);
    }
  }

  _applyVisuals(skipThumbTransform = false) {
    const h = HUES[this._hue] || HUES.emerald;
    const m = MODES[this._modeIdx] || MODES[1];

    this._stage.dataset.mode = m.id;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);
    this._stage.style.setProperty('--pwr', String(m.power));

    this._specEl.textContent = m.spec;
    this._track.setAttribute('aria-valuenow', String(this._modeIdx));
    this._track.setAttribute('aria-valuetext', m.label);

    if (!skipThumbTransform) {
      this._thumb.style.transform = `translateX(${this._modeIdx * 100}%)`;
    }

    this._modeBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === this._modeIdx);
    });

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }
}

if (!customElements.get('pg-emerald-laser-mode-switcher')) {
  customElements.define('pg-emerald-laser-mode-switcher', PgEmeraldLaserModeSwitcher);
}
