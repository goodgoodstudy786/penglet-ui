const CARD_W = 290;
const CARD_H = 196;
const SCAN_DURATION_MS = 2000;

// Strictly pure monochromatic palettes — zero pink/purple blending
const HUES = {
  cobalt: {
    id: 'cobalt',
    primary: '#2563EB',
    bright: '#3B82F6',
    core: '#DBEAFE',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246'
  },
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    core: '#D1FAE5',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    core: '#FEF3C7',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  },
  white: {
    id: 'white',
    primary: '#D4D4D8',
    bright: '#FFFFFF',
    core: '#FFFFFF',
    rgb: '212, 212, 216',
    brightRgb: '255, 255, 255'
  }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 306px;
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
      width: 306px;
      max-width: 100%;
      height: 242px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }

    .card-wrap {
      position: relative;
      width: 290px;
      height: 196px;
    }

    /* Strictly pure monochrome ambient cast shadow beneath card */
    .card-aura {
      position: absolute;
      left: 20px;
      right: 20px;
      bottom: -14px;
      height: 36px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 59, 130, 246), 0.48) 0%,
        rgba(var(--hue-rgb, 37, 99, 235), 0.22) 55%,
        transparent 78%
      );
      filter: blur(17px);
      pointer-events: none;
      transition: opacity 240ms ease, filter 240ms ease, background 260ms ease;
    }

    .stage.is-hover .card-aura,
    .stage[data-state="scanning"] .card-aura {
      filter: blur(18px) brightness(1.22);
    }

    /* 290x196px Neutral Obsidian Translucent Glass Card (r=24px) */
    .card {
      position: relative;
      width: 290px;
      height: 196px;
      padding: 12px;
      border-radius: 24px;
      background: linear-gradient(160deg, #17171B 0%, #0D0D10 56%, #070709 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.20),
        inset 0 -1px 0 rgba(var(--hue-bright, 59, 130, 246), 0.28),
        0 20px 36px -16px rgba(0, 0, 0, 0.78),
        0 8px 26px -10px rgba(var(--hue-rgb, 37, 99, 235), 0.36);
      overflow: hidden;
      cursor: pointer;
      outline: none;
      transition: border-color 220ms ease, box-shadow 240ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .card:focus-visible {
      border-color: rgba(var(--hue-bright, 59, 130, 246), 0.85);
      box-shadow:
        0 0 0 2px rgba(var(--hue-bright, 59, 130, 246), 0.6),
        0 20px 36px -16px rgba(0, 0, 0, 0.78);
    }

    .stage.is-hover .card,
    .stage.is-dragover .card,
    .stage[data-state="scanning"] .card {
      border-color: rgba(var(--hue-bright, 59, 130, 246), 0.56);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.26),
        inset 0 0 22px -10px rgba(var(--hue-bright, 59, 130, 246), 0.45),
        0 20px 36px -16px rgba(0, 0, 0, 0.78),
        0 10px 30px -10px rgba(var(--hue-rgb, 37, 99, 235), 0.52);
    }

    /* Pure monochrome restrained subsurface corner glow */
    .subsurface {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(
          84% 72% at 50% 104%,
          rgba(var(--hue-bright, 59, 130, 246), 0.34) 0%,
          rgba(var(--hue-rgb, 37, 99, 235), 0.12) 44%,
          transparent 76%
        ),
        radial-gradient(
          58% 48% at 50% 0%,
          rgba(var(--hue-bright, 59, 130, 246), 0.14) 0%,
          transparent 70%
        );
    }

    /* High-DPR Canvas Layer for Optical Laser Scan Beam */
    .laser-canvas {
      position: absolute;
      inset: 0;
      width: 290px;
      height: 196px;
      pointer-events: none;
      z-index: 4;
    }

    /* Inner 1px Micro-Dashed Optical Frame */
    .drop-frame {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 100%;
      border-radius: 15px;
      border: 1px dashed rgba(var(--hue-bright, 59, 130, 246), 0.42);
      background: rgba(255, 255, 255, 0.015);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      transition: border-color 220ms ease, background-color 220ms ease, box-shadow 220ms ease;
    }

    .stage.is-hover .drop-frame,
    .stage.is-dragover .drop-frame {
      border-color: rgba(var(--hue-bright, 59, 130, 246), 0.88);
      background: rgba(var(--hue-rgb, 37, 99, 235), 0.07);
      box-shadow: inset 0 0 24px -12px rgba(var(--hue-bright, 59, 130, 246), 0.56);
    }

    .stage[data-state="scanning"] .drop-frame {
      border-style: solid;
      border-color: rgba(var(--hue-bright, 59, 130, 246), 0.62);
      background: rgba(var(--hue-rgb, 37, 99, 235), 0.05);
    }

    .stage[data-state="done"] .drop-frame {
      border-style: solid;
      border-color: rgba(var(--hue-bright, 59, 130, 246), 0.48);
    }

    /* State Views */
    .view {
      position: absolute;
      inset: 0;
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      transition: opacity 220ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .view-idle {
      opacity: 1;
      transform: translateY(0);
    }

    .view-scan,
    .view-done {
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
    }

    .stage[data-state="scanning"] .view-idle,
    .stage[data-state="done"] .view-idle {
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
    }

    .stage[data-state="scanning"] .view-scan {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .stage[data-state="done"] .view-done {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    /* Idle: Floating Glass Document Icon + Soft Monochrome Light Pool */
    .icon-stage {
      position: relative;
      width: 56px;
      height: 54px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .icon-pool {
      position: absolute;
      left: 50%;
      bottom: -2px;
      width: 54px;
      height: 16px;
      border-radius: 50%;
      transform: translateX(-50%);
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 59, 130, 246), 0.72) 0%,
        rgba(var(--hue-rgb, 37, 99, 235), 0.24) 55%,
        transparent 80%
      );
      filter: blur(7px);
      transition: transform 240ms ease, opacity 240ms ease;
    }

    .doc-tile {
      position: relative;
      z-index: 2;
      width: 44px;
      height: 44px;
      border-radius: 13px;
      background: linear-gradient(160deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 100%);
      border: 1px solid rgba(var(--hue-bright, 59, 130, 246), 0.45);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        0 8px 18px -6px rgba(0, 0, 0, 0.72),
        0 0 16px -4px rgba(var(--hue-bright, 59, 130, 246), 0.56);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 260ms cubic-bezier(0.34, 1.48, 0.64, 1), box-shadow 240ms ease;
    }

    .stage.is-hover .doc-tile,
    .stage.is-dragover .doc-tile {
      transform: translateY(-5px) scale(1.04);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.44),
        0 12px 22px -6px rgba(0, 0, 0, 0.76),
        0 0 22px -2px rgba(var(--hue-bright, 59, 130, 246), 0.78);
    }

    .stage.is-hover .icon-pool,
    .stage.is-dragover .icon-pool {
      transform: translateX(-50%) scale(1.18);
      opacity: 1;
    }

    .primary-copy {
      font-size: 12.5px;
      font-weight: 620;
      letter-spacing: -0.01em;
      color: #F4F4F5;
      margin-bottom: 4px;
    }

    .sub-copy {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: rgba(212, 212, 216, 0.50);
    }

    /* Scanning View */
    .scan-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(var(--hue-rgb, 37, 99, 235), 0.16);
      border: 1px solid rgba(var(--hue-bright, 59, 130, 246), 0.42);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 650;
      color: #FFFFFF;
      margin-bottom: 12px;
      max-width: 224px;
    }

    .scan-file {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .scan-pct {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 28px;
      font-weight: 760;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      color: #FFFFFF;
      line-height: 1.05;
      text-shadow: 0 0 18px rgba(var(--hue-bright, 59, 130, 246), 0.72);
      margin-bottom: 10px;
    }

    .scan-rail {
      width: 176px;
      height: 4px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.10);
      overflow: hidden;
      margin-bottom: 8px;
    }

    .scan-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: var(--hue-bright-hex, #3B82F6);
      box-shadow: 0 0 10px var(--hue-bright-hex, #3B82F6);
    }

    .scan-caption {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: rgba(212, 212, 216, 0.62);
    }

    /* Done View */
    .done-badge {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: rgba(var(--hue-rgb, 37, 99, 235), 0.22);
      border: 1px solid rgba(var(--hue-bright, 59, 130, 246), 0.64);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        0 0 22px -2px rgba(var(--hue-bright, 59, 130, 246), 0.72);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 10px;
    }

    .done-title {
      font-size: 13px;
      font-weight: 680;
      letter-spacing: -0.01em;
      color: #FFFFFF;
      margin-bottom: 3px;
    }

    .done-sub {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      color: rgba(212, 212, 216, 0.56);
      margin-bottom: 11px;
      max-width: 224px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .reset-btn {
      appearance: none;
      height: 26px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.08);
      color: #FFFFFF;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 650;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      outline: none;
      transition: background-color 180ms ease, border-color 180ms ease, transform 140ms ease;
    }

    .reset-btn:hover {
      background: rgba(var(--hue-rgb, 37, 99, 235), 0.28);
      border-color: rgba(var(--hue-bright, 59, 130, 246), 0.58);
    }

    .reset-btn:active {
      transform: scale(0.94);
    }

    /* Bottom 4 Pure Monochrome Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-kbod-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-kbod-dots-border, rgba(23, 23, 23, 0.085));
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
        0 0 0 2px var(--pg-kbod-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #2563EB),
        0 0 10px var(--dot-c, #2563EB);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #2563EB);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .view,
      .doc-tile,
      .icon-pool,
      .card,
      .drop-frame,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-state="idle">
    <div class="card-wrap">
      <div class="card-aura" aria-hidden="true"></div>
      <div class="card" id="card" role="button" tabindex="0" aria-label="Drop assets or click to scan">
        <div class="subsurface" aria-hidden="true"></div>
        <canvas class="laser-canvas" id="laser-canvas" aria-hidden="true"></canvas>

        <div class="drop-frame">
          <div class="view view-idle">
            <div class="icon-stage" aria-hidden="true">
              <div class="icon-pool"></div>
              <div class="doc-tile">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M14 3.5H7.5C6.4 3.5 5.5 4.4 5.5 5.5V18.5C5.5 19.6 6.4 20.5 7.5 20.5H16.5C17.6 20.5 18.5 19.6 18.5 18.5V8L14 3.5Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
                  <path d="M14 3.5V8H18.5" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
                  <path d="M12 16V11.2M12 11.2L9.8 13.4M12 11.2L14.2 13.4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
            </div>
            <div class="primary-copy">Drop assets or click to scan</div>
            <div class="sub-copy">MAX 50MB · ENCRYPTED</div>
          </div>

          <div class="view view-scan" aria-live="polite">
            <div class="scan-chip">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M9.5 2H4.5C3.7 2 3 2.7 3 3.5V12.5C3 13.3 3.7 14 4.5 14H11.5C12.3 14 13 13.3 13 12.5V5.5L9.5 2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
              </svg>
              <span class="scan-file" id="scan-file">weights_v4.bin</span>
            </div>
            <div class="scan-pct" id="scan-pct">0%</div>
            <div class="scan-rail" aria-hidden="true">
              <div class="scan-fill" id="scan-fill"></div>
            </div>
            <div class="scan-caption">OPTICAL VERIFICATION · AES-256</div>
          </div>

          <div class="view view-done" aria-live="polite">
            <div class="done-badge" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
                <path d="M4.8 10.4L8.3 13.9L15.4 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="done-title">✓ Verified &amp; Encrypted</div>
            <div class="done-sub" id="done-sub">weights_v4.bin · SHA-256 OK</div>
            <button type="button" class="reset-btn" id="reset-btn">↺ Reset</button>
          </div>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light hue">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="cobalt" aria-label="Klein Blue" style="background:#2563EB;--dot-c:#3B82F6"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="emerald" aria-label="Emerald" style="background:#10B981;--dot-c:#10B981"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber" style="background:#F59E0B;--dot-c:#F59E0B"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="white" aria-label="Pure White" style="background:#E4E4E7;--dot-c:#A1A1AA"></button>
    </div>
  </div>
`;

export class PgKleinBlueOpticalDropzone extends HTMLElement {
  static get observedAttributes() {
    return ['hue', 'state'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._card = this.shadowRoot.getElementById('card');
    this._canvas = this.shadowRoot.getElementById('laser-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._scanFile = this.shadowRoot.getElementById('scan-file');
    this._scanPct = this.shadowRoot.getElementById('scan-pct');
    this._scanFill = this.shadowRoot.getElementById('scan-fill');
    this._doneSub = this.shadowRoot.getElementById('done-sub');
    this._resetBtn = this.shadowRoot.getElementById('reset-btn');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._hue = 'cobalt';
    this._state = 'idle';
    this._fileName = 'weights_v4.bin';
    this._scanStart = 0;
    this._raf = 0;

    this._onCardClick = this._onCardClick.bind(this);
    this._onCardKeyDown = this._onCardKeyDown.bind(this);
    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onDragOver = this._onDragOver.bind(this);
    this._onDragLeave = this._onDragLeave.bind(this);
    this._onDrop = this._onDrop.bind(this);
    this._onReset = this._onReset.bind(this);
    this._tickScan = this._tickScan.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyTokens();

    this._card.addEventListener('click', this._onCardClick);
    this._card.addEventListener('keydown', this._onCardKeyDown);
    this._card.addEventListener('pointerenter', this._onPointerEnter);
    this._card.addEventListener('pointerleave', this._onPointerLeave);
    this._card.addEventListener('dragenter', this._onDragOver);
    this._card.addEventListener('dragover', this._onDragOver);
    this._card.addEventListener('dragleave', this._onDragLeave);
    this._card.addEventListener('drop', this._onDrop);
    this._resetBtn.addEventListener('click', this._onReset);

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
    this._card.removeEventListener('click', this._onCardClick);
    this._card.removeEventListener('keydown', this._onCardKeyDown);
    this._card.removeEventListener('pointerenter', this._onPointerEnter);
    this._card.removeEventListener('pointerleave', this._onPointerLeave);
    this._card.removeEventListener('dragenter', this._onDragOver);
    this._card.removeEventListener('dragover', this._onDragOver);
    this._card.removeEventListener('dragleave', this._onDragLeave);
    this._card.removeEventListener('drop', this._onDrop);
    this._resetBtn.removeEventListener('click', this._onReset);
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
    this._canvas.width = Math.round(CARD_W * dpr);
    this._canvas.height = Math.round(CARD_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }
    const rawState = String(this.getAttribute('state') || '').trim().toLowerCase();
    if (rawState === 'idle' || rawState === 'scanning' || rawState === 'done') {
      if (rawState !== this._state) {
        this._setState(rawState, false);
      }
    }
    this._applyTokens();
  }

  reset() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._hue = 'cobalt';
    this._fileName = 'weights_v4.bin';
    this._setState('idle', false);
    this._applyTokens();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.cobalt;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _setState(nextState, emit = true) {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._state = nextState;
    this._stage.dataset.state = nextState;
    this._scanFile.textContent = this._fileName;
    this._doneSub.textContent = `${this._fileName} · SHA-256 OK`;

    if (nextState === 'scanning') {
      this._scanStart = performance.now();
      this._scanPct.textContent = '0%';
      this._scanFill.style.width = '0%';
      this._raf = requestAnimationFrame(this._tickScan);
    } else {
      this._ctx.clearRect(0, 0, CARD_W, CARD_H);
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'state', value: nextState }
      }));
    }
  }

  _onPointerEnter() {
    this._stage.classList.add('is-hover');
  }

  _onPointerLeave() {
    this._stage.classList.remove('is-hover');
  }

  _onDragOver(e) {
    e.preventDefault();
    this._stage.classList.add('is-dragover');
  }

  _onDragLeave() {
    this._stage.classList.remove('is-dragover');
  }

  _onDrop(e) {
    e.preventDefault();
    this._stage.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    this._fileName = file?.name || 'weights_v4.bin';
    this._setState('scanning', true);
  }

  _onCardClick() {
    if (this._state !== 'idle') return;
    this._fileName = 'weights_v4.bin';
    this._setState('scanning', true);
  }

  _onCardKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      if (this._state === 'idle') {
        e.preventDefault();
        this._onCardClick();
      }
    }
  }

  _onReset(e) {
    e.stopPropagation();
    this._setState('idle', true);
  }

  _tickScan(now) {
    if (this._state !== 'scanning') {
      this._raf = 0;
      return;
    }

    const elapsed = now - this._scanStart;
    const progress = Math.min(1, elapsed / SCAN_DURATION_MS);
    const eased = progress < 0.5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    const pct = Math.round(eased * 100);

    this._scanPct.textContent = `${pct}%`;
    this._scanFill.style.width = `${pct}%`;

    this._drawLaser(elapsed / 1000);

    if (progress >= 1) {
      this._raf = 0;
      this._setState('done', true);
      this.dispatchEvent(new CustomEvent('pg-scan-complete', {
        bubbles: true,
        composed: true,
        detail: { fileName: this._fileName, hue: this._hue }
      }));
      return;
    }

    this._raf = requestAnimationFrame(this._tickScan);
  }

  _drawLaser(sec) {
    const ctx = this._ctx;
    const h = HUES[this._hue] || HUES.cobalt;
    ctx.clearRect(0, 0, CARD_W, CARD_H);

    if (this._prefersReducedMotion()) return;

    const padX = 14;
    const minY = 18;
    const maxY = CARD_H - 18;
    const span = maxY - minY;

    // Smooth sinusoidal reciprocating vertical scan (2 passes across 2s)
    const cycle = sec * 1.15;
    const wave = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2);
    const dir = Math.sin(cycle * Math.PI * 2) >= 0 ? 1 : -1;
    const y = minY + wave * span;

    // Directional optical trail fan behind the laser line
    const trailH = 44;
    const trailTop = dir > 0 ? y - trailH : y;
    const trailGrad = ctx.createLinearGradient(0, y, 0, dir > 0 ? y - trailH : y + trailH);
    trailGrad.addColorStop(0, `rgba(${h.brightRgb}, 0.42)`);
    trailGrad.addColorStop(0.35, `rgba(${h.rgb}, 0.14)`);
    trailGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.save();
    ctx.fillStyle = trailGrad;
    ctx.fillRect(padX, trailTop, CARD_W - padX * 2, trailH);

    // Wide pure monochrome laser bloom
    const beamGrad = ctx.createLinearGradient(padX, y, CARD_W - padX, y);
    beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    beamGrad.addColorStop(0.12, `rgba(${h.brightRgb}, 0.92)`);
    beamGrad.addColorStop(0.5, '#FFFFFF');
    beamGrad.addColorStop(0.88, `rgba(${h.brightRgb}, 0.92)`);
    beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.shadowColor = h.bright;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(CARD_W - padX, y);
    ctx.stroke();

    // Razor-sharp pure white core filament
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#FFFFFF';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(padX + 18, y);
    ctx.lineTo(CARD_W - padX - 18, y);
    ctx.stroke();
    ctx.restore();
  }
}

if (!customElements.get('pg-klein-blue-optical-dropzone')) {
  customElements.define('pg-klein-blue-optical-dropzone', PgKleinBlueOpticalDropzone);
}
