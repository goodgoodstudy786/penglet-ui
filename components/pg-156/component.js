const THEMES = {
  cobalt: {
    headerBg: 'linear-gradient(180deg, #2563EB 0%, #1D4ED8 100%)',
    accent: '#1D4ED8',
    badgeBg: 'rgba(255, 255, 255, 0.16)'
  },
  obsidian: {
    headerBg: 'linear-gradient(180deg, #27272A 0%, #141417 100%)',
    accent: '#18181B',
    badgeBg: 'rgba(255, 255, 255, 0.14)'
  },
  emerald: {
    headerBg: 'linear-gradient(180deg, #059669 0%, #047857 100%)',
    accent: '#047857',
    badgeBg: 'rgba(255, 255, 255, 0.16)'
  }
};

const MAX_ANGLE_DEG = 82; // Compact thick fold without z-fighting

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// 16 crisp serrated zigzag teeth across 240px width (15px each)
function buildZigzagSvg() {
  const teeth = 16;
  const w = 240;
  const h = 9;
  const step = w / teeth;
  let d = `M0,0 L${w},0 L${w},0 `;
  for (let i = teeth - 1; i >= 0; i -= 1) {
    const midX = (i + 0.5) * step;
    const leftX = i * step;
    d += `L${midX.toFixed(2)},${h} L${leftX.toFixed(2)},0 `;
  }
  d += 'Z';
  return `<svg class="zigzag-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="zigzag-paper" d="${d}" /><path class="zigzag-shade" d="${d}" /></svg>`;
}

// Crisp minimalist vector barcode bars across 188px
const BAR_WIDTHS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 2, 1, 3, 1, 2, 1, 2];
function buildBarcodeSvg() {
  let x = 0;
  const rects = [];
  for (let i = 0; i < BAR_WIDTHS.length; i += 1) {
    const bw = BAR_WIDTHS[i];
    if (i % 2 === 0) {
      rects.push(`<rect x="${x}" y="0" width="${bw}" height="15" rx="0.4" />`);
    }
    x += bw + 1.4;
  }
  return `<svg class="barcode-svg" viewBox="0 0 ${Math.ceil(x)} 15" preserveAspectRatio="none" aria-hidden="true">${rects.join('')}</svg>`;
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
      height: 264px;
      margin: 0 auto;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 14px;
      perspective: 920px;
      perspective-origin: 50% 42%;
      --theta: 23deg;
      --s: 0.39;
      --shift-y: 8px;
    }

    /* Grounded ambient shadow reacting to origami compaction */
    .floor-shadow {
      position: absolute;
      left: 50%;
      bottom: 14px;
      width: 222px;
      height: 28px;
      transform: translateX(-50%) scaleX(calc(0.96 - var(--s, 0.39) * 0.10));
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(15, 23, 42, calc(0.20 + var(--s, 0.39) * 0.14)) 0%,
        transparent 72%
      );
      filter: blur(10px);
      pointer-events: none;
    }

    /* 3D Origami Receipt Anchor (240px printed warm ivory paper) */
    .receipt {
      position: relative;
      width: 240px;
      transform-style: preserve-3d;
      transform: translate3d(0, var(--shift-y, 8px), 0);
      cursor: ns-resize;
      touch-action: none;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      will-change: transform;
    }

    .receipt:focus-visible {
      outline: 2px solid #2563EB;
      outline-offset: 6px;
      border-radius: 10px;
    }

    /* Top Printed Header Strip (RECEIPT · #2026) */
    .header {
      position: relative;
      width: 240px;
      height: 36px;
      padding: 0 14px;
      border-radius: 9px 9px 0 0;
      background: var(--hdr-bg, linear-gradient(180deg, #2563EB 0%, #1D4ED8 100%));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 8px 18px -8px rgba(15, 23, 42, 0.34);
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #FFFFFF;
      transform-style: preserve-3d;
      z-index: 4;
    }

    .header-title {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #FFFFFF;
    }

    .header-badge {
      padding: 2px 6px;
      border-radius: 4px;
      background: var(--badge-bg, rgba(255, 255, 255, 0.16));
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 660;
      letter-spacing: 0.06em;
      color: rgba(255, 255, 255, 0.94);
    }

    /* Nested 3D Paper Pleats (NEVER overflow:hidden on the preserve-3d wrapper!) */
    .pleat {
      position: absolute;
      left: 0;
      top: 100%;
      width: 240px;
      height: 44px;
      transform-origin: 50% 0%;
      transform-style: preserve-3d;
      will-change: transform;
    }

    .pleat-last {
      height: 62px;
    }

    /* Nested opposite rotateX angles guarantee physically fused accordion hinges */
    .pleat-1 {
      transform: rotateX(calc(var(--theta, 23deg) * -1));
    }

    .pleat-2 {
      transform: rotateX(calc(var(--theta, 23deg) * 2));
    }

    .pleat-3 {
      transform: rotateX(calc(var(--theta, 23deg) * -2));
    }

    .pleat-4 {
      transform: rotateX(calc(var(--theta, 23deg) * 2));
    }

    /* Dedicated flat paper face (overflow:hidden safe here without flattening children) */
    .pleat-face {
      position: absolute;
      inset: 0;
      background: #FAF7F0;
      border-left: 1px solid rgba(24, 24, 27, 0.09);
      border-right: 1px solid rgba(24, 24, 27, 0.09);
      box-shadow: 0 10px 22px -14px rgba(15, 23, 42, 0.24);
      padding: 0 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      overflow: hidden;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    /* Subtle warm ivory paper grain texture */
    .pleat-face::before {
      content: "";
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(120, 113, 108, 0.018) 0px,
        rgba(120, 113, 108, 0.018) 1px,
        transparent 1px,
        transparent 4px
      );
      pointer-events: none;
    }

    /* Fine dashed crease rule between pleats */
    .pleat-2 .pleat-face,
    .pleat-3 .pleat-face,
    .pleat-4 .pleat-face {
      border-top: 1px dashed rgba(24, 24, 27, 0.14);
    }

    /* Physically accurate dynamic Lambertian paper crease shading */
    .crease-shade {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 3;
    }

    /* Odd pleats tilt away (-theta): darker inner valley shadow intensifying near crease */
    .pleat-odd .crease-shade {
      background: linear-gradient(
        180deg,
        rgba(15, 23, 42, 0.28) 0%,
        rgba(15, 23, 42, 0.12) 48%,
        rgba(15, 23, 42, 0.42) 100%
      );
      opacity: var(--s, 0.39);
    }

    /* Even pleats tilt toward light (+theta): bright ridge top highlight + subtle bottom fold shadow */
    .pleat-even .crease-shade {
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.52) 0%,
        rgba(255, 255, 255, 0.06) 36%,
        rgba(15, 23, 42, 0.14) 100%
      );
      opacity: var(--s, 0.39);
    }

    /* Printed Receipt Line-Item Typography */
    .row-label {
      position: relative;
      z-index: 2;
      font-size: 12px;
      font-weight: 560;
      color: #27272A;
      letter-spacing: -0.01em;
    }

    .row-label.is-muted {
      color: #71717A;
    }

    .row-val {
      position: relative;
      z-index: 2;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 12px;
      font-weight: 640;
      font-variant-numeric: tabular-nums;
      color: #18181B;
    }

    .row-val.is-muted {
      color: #71717A;
      font-weight: 500;
    }

    /* Pleat 4: Total Row + Crisp Vector Barcode */
    .pleat-last .pleat-face {
      flex-direction: column;
      justify-content: center;
      align-items: stretch;
      gap: 7px;
      padding: 8px 15px 6px;
    }

    .total-row {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }

    .total-label {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #52525B;
    }

    .total-val {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 15px;
      font-weight: 760;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: var(--accent-ink, #1D4ED8);
    }

    .barcode-row {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .barcode-svg {
      width: 152px;
      height: 15px;
      fill: #18181B;
      opacity: 0.78;
      display: block;
    }

    .barcode-code {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: #71717A;
    }

    /* Authentic Serrated Zigzag Torn-Paper Bottom Edge */
    .zigzag-wrap {
      position: absolute;
      left: 0;
      top: calc(100% - 0.5px);
      width: 240px;
      height: 9px;
      pointer-events: none;
      filter: drop-shadow(0 6px 6px rgba(15, 23, 42, 0.14));
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    .zigzag-svg {
      display: block;
      width: 240px;
      height: 9px;
    }

    .zigzag-paper {
      fill: #FAF7F0;
    }

    .zigzag-shade {
      fill: rgba(15, 23, 42, 0.14);
      opacity: var(--s, 0.39);
    }
  </style>

  <div class="stage" id="stage">
    <div class="floor-shadow" aria-hidden="true"></div>

    <div
      class="receipt"
      id="receipt"
      role="slider"
      tabindex="0"
      aria-label="3D Origami Pleat Receipt — click to fold or unfold, drag vertically to scrub fold angle"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="28"
    >
      <div class="header">
        <span class="header-title">RECEIPT · #2026</span>
        <span class="header-badge">PAID</span>

        <div class="pleat pleat-1 pleat-odd">
          <div class="pleat-face">
            <span class="row-label">Pro Studio</span>
            <span class="row-val">$49.00</span>
            <div class="crease-shade" aria-hidden="true"></div>
          </div>

          <div class="pleat pleat-2 pleat-even">
            <div class="pleat-face">
              <span class="row-label">Cloud Sync</span>
              <span class="row-val">$12.00</span>
              <div class="crease-shade" aria-hidden="true"></div>
            </div>

            <div class="pleat pleat-3 pleat-odd">
              <div class="pleat-face">
                <span class="row-label is-muted">Tax (0%)</span>
                <span class="row-val is-muted">$0.00</span>
                <div class="crease-shade" aria-hidden="true"></div>
              </div>

              <div class="pleat pleat-4 pleat-even pleat-last">
                <div class="pleat-face">
                  <div class="total-row">
                    <span class="total-label">TOTAL</span>
                    <span class="total-val">$61.00</span>
                  </div>
                  <div class="barcode-row">
                    ${buildBarcodeSvg()}
                    <span class="barcode-code">PL-2026</span>
                  </div>
                  <div class="crease-shade" aria-hidden="true"></div>
                </div>
                <div class="zigzag-wrap">${buildZigzagSvg()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
`;

export class PgOrigamiPleatReceipt extends HTMLElement {
  static get observedAttributes() {
    return ['fold', 'theme'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._receipt = this.shadowRoot.getElementById('receipt');

    this._fold = 28; // 0..100 integer
    this._curF = 0.28; // 0..1 continuous physics state
    this._targetF = 0.28;
    this._velF = 0;
    this._theme = 'cobalt';
    this._raf = 0;
    this._lastTs = 0;

    this._dragging = false;
    this._pointerId = null;
    this._startY = 0;
    this._startF = 0.28;
    this._moved = false;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes(false);
    this._applyTheme();
    this._writeFoldCss();

    this._receipt.addEventListener('pointerdown', this._onPointerDown);
    this._receipt.addEventListener('pointermove', this._onPointerMove);
    this._receipt.addEventListener('pointerup', this._onPointerUp);
    this._receipt.addEventListener('pointercancel', this._onPointerUp);
    this._receipt.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._receipt.removeEventListener('pointerdown', this._onPointerDown);
    this._receipt.removeEventListener('pointermove', this._onPointerMove);
    this._receipt.removeEventListener('pointerup', this._onPointerUp);
    this._receipt.removeEventListener('pointercancel', this._onPointerUp);
    this._receipt.removeEventListener('keydown', this._onKeyDown);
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
    const rawTheme = String(this.getAttribute('theme') || '').trim().toLowerCase();
    if (THEMES[rawTheme]) {
      this._theme = rawTheme;
    }
    this._applyTheme();

    if (this.hasAttribute('fold')) {
      const parsed = Number(this.getAttribute('fold'));
      if (Number.isFinite(parsed)) {
        const clamped = clamp(Math.round(parsed), 0, 100);
        if (clamped !== this._fold) {
          this._setFold(clamped, false, animate);
        }
      }
    }
  }

  reset() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._dragging = false;
    this._fold = 28;
    this._curF = 0.28;
    this._targetF = 0.28;
    this._velF = 0;
    this._theme = 'cobalt';
    this._applyTheme();
    this._writeFoldCss();
  }

  _applyTheme() {
    const t = THEMES[this._theme] || THEMES.cobalt;
    this._stage.style.setProperty('--hdr-bg', t.headerBg);
    this._stage.style.setProperty('--accent-ink', t.accent);
    this._stage.style.setProperty('--badge-bg', t.badgeBg);
  }

  _setFold(nextFold, emit = true, animate = true) {
    const clamped = clamp(Math.round(nextFold), 0, 100);
    const changed = clamped !== this._fold;
    this._fold = clamped;
    this._targetF = clamped / 100;

    if (!animate || this._prefersReducedMotion()) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      this._curF = this._targetF;
      this._velF = 0;
      this._writeFoldCss();
    } else {
      this._startSpring();
    }

    if (emit && changed) {
      this._emitParam('fold', clamped);
      this.dispatchEvent(new CustomEvent('pg-receipt-fold', {
        bubbles: true,
        composed: true,
        detail: { fold: clamped, theme: this._theme }
      }));
    }
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._startY = e.clientY;
    this._startF = this._curF;
    this._velF = 0;
    this._moved = false;
    try {
      this._receipt.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  _onPointerMove(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    const dy = e.clientY - this._startY;
    if (Math.abs(dy) > 5) {
      this._moved = true;
    }
    if (!this._moved) return;

    // Drag UP folds tighter (fold -> 100%), drag DOWN unfolds flat (fold -> 0%)
    const nextF = clamp(this._startF - dy / 150, 0, 1);
    this._curF = nextF;
    this._targetF = nextF;
    const nextInt = Math.round(nextF * 100);
    const changed = nextInt !== this._fold;
    this._fold = nextInt;
    this._writeFoldCss();

    if (changed) {
      this._emitParam('fold', nextInt);
    }
  }

  _onPointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    try {
      if (this._receipt.hasPointerCapture(e.pointerId)) {
        this._receipt.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (!this._moved) {
      // Clean click: toggle between compact full fold (100%) and crisp flat unfold (0%)
      const nextTarget = this._fold < 55 ? 100 : 0;
      this._setFold(nextTarget, true, true);
    } else {
      this.dispatchEvent(new CustomEvent('pg-receipt-fold', {
        bubbles: true,
        composed: true,
        detail: { fold: this._fold, theme: this._theme }
      }));
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._setFold(this._fold < 55 ? 100 : 0, true, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this._setFold(Math.min(100, this._fold + 10), true, true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      this._setFold(Math.max(0, this._fold - 10), true, true);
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

    // Tactile origami spring (stiffness 260, damping 21)
    const force = (this._targetF - this._curF) * 260;
    this._velF += force * dt;
    this._velF *= Math.exp(-21 * dt);
    this._curF += this._velF * dt;

    this._writeFoldCss();

    if (Math.abs(this._targetF - this._curF) < 0.0012 && Math.abs(this._velF) < 0.004) {
      this._curF = this._targetF;
      this._velF = 0;
      this._writeFoldCss();
      this._raf = 0;
      return;
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _writeFoldCss() {
    const f = clamp(this._curF, 0, 1);
    const thetaDeg = f * MAX_ANGLE_DEG;
    const thetaRad = (thetaDeg * Math.PI) / 180;
    const sinT = Math.sin(thetaRad);
    const cosT = Math.cos(thetaRad);
    // Keep receipt gracefully centered vertically as accordion compresses
    const shiftY = (1 - cosT) * 78;

    this._stage.style.setProperty('--theta', `${thetaDeg.toFixed(2)}deg`);
    this._stage.style.setProperty('--s', sinT.toFixed(4));
    this._stage.style.setProperty('--shift-y', `${shiftY.toFixed(1)}px`);
    this._receipt.setAttribute('aria-valuenow', String(this._fold));
  }
}

if (!customElements.get('pg-origami-pleat-receipt')) {
  customElements.define('pg-origami-pleat-receipt', PgOrigamiPleatReceipt);
}
