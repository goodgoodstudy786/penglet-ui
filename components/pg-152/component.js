// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  violet: {
    id: 'violet',
    primary: '#8B5CF6',
    bright: '#A855F7',
    rgb: '139, 92, 246',
    brightRgb: '168, 85, 247'
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    bright: '#F472B6',
    rgb: '236, 72, 153',
    brightRgb: '244, 114, 182'
  },
  cyan: {
    id: 'cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    rgb: '6, 182, 212',
    brightRgb: '34, 211, 238'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36'
  }
};

const INITIAL_ITEMS = [
  { id: 'pay', title: 'Payment received · $240', time: 'now', icon: 'pay' },
  { id: 'reply', title: 'Alex replied to design', time: '2m', icon: 'reply' },
  { id: 'deploy', title: 'Deploy v3.2 live', time: '8m', icon: 'deploy' }
];

const SWIPE_THRESHOLD = 72;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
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
      height: 282px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 6px 0 6px;
    }

    /* Discreet Collapse Pill (only visible while expanded & cards exist) */
    .collapse-row {
      height: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .collapse-btn {
      appearance: none;
      height: 21px;
      padding: 0 10px;
      border-radius: 999px;
      background: var(--pg-lfns-collapse-bg, rgba(16, 16, 18, 0.07));
      border: 1px solid var(--pg-lfns-collapse-border, rgba(23, 23, 23, 0.10));
      color: var(--pg-lfns-collapse-fg, #52525B);
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 10px;
      font-weight: 560;
      letter-spacing: 0.01em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      outline: none;
      opacity: 0;
      transform: translateY(4px) scale(0.95);
      pointer-events: none;
      transition: opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .collapse-btn.is-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .collapse-btn:hover {
      color: var(--hue-bright-hex, #A855F7);
      border-color: rgba(var(--hue-bright, 168, 85, 247), 0.38);
    }

    .collapse-btn:focus-visible {
      outline: 1.5px solid var(--hue-bright-hex, #A855F7);
      outline-offset: 2px;
    }

    /* 284x222px Interactive Stack Field */
    .stack-field {
      position: relative;
      width: 284px;
      height: 222px;
    }

    /* Ambient monochrome floor glow pool beneath the stack */
    .stack-aura {
      position: absolute;
      left: 22px;
      right: 22px;
      top: 112px;
      height: 46px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 64% 50%,
        rgba(var(--hue-bright, 168, 85, 247), 0.50) 0%,
        rgba(var(--hue-rgb, 139, 92, 246), 0.20) 52%,
        transparent 78%
      );
      filter: blur(20px);
      pointer-events: none;
      transition: opacity 320ms ease, transform 420ms cubic-bezier(0.28, 1.24, 0.36, 1), background 240ms ease;
    }

    .stack-field.is-expanded .stack-aura {
      transform: translateY(72px) scaleX(0.92);
      opacity: 0.65;
    }

    .stack-field.is-empty .stack-aura {
      opacity: 0.25;
      transform: translateY(-6px) scale(0.76);
    }

    /* Smoked Frosted Translucent Glass Notification Card (284x68px, r=20px) */
    .notif-card {
      position: absolute;
      top: 0;
      left: 0;
      width: 284px;
      height: 68px;
      padding: 0 15px 0 14px;
      border-radius: 20px;
      background:
        linear-gradient(166deg, rgba(28, 28, 35, 0.92) 0%, rgba(13, 13, 17, 0.96) 54%, rgba(8, 8, 11, 0.98) 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(var(--hue-bright, 168, 85, 247), 0.32),
        0 18px 34px -14px rgba(0, 0, 0, 0.78),
        0 8px 24px -10px rgba(var(--hue-rgb, 139, 92, 246), 0.32);
      display: flex;
      align-items: center;
      gap: 12px;
      overflow: hidden;
      cursor: pointer;
      touch-action: pan-y;
      transform-origin: 50% 0%;
      transition:
        transform 420ms cubic-bezier(0.28, 1.24, 0.36, 1),
        opacity 320ms ease,
        box-shadow 260ms ease,
        border-color 240ms ease;
      will-change: transform, opacity;
      -webkit-tap-highlight-color: transparent;
    }

    .notif-card.is-dragging {
      transition: none !important;
      cursor: grabbing;
    }

    .notif-card.is-dismissing {
      transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease !important;
      pointer-events: none;
    }

    .notif-card.is-gone {
      opacity: 0 !important;
      pointer-events: none;
      visibility: hidden;
    }

    /* Velvety pure monochrome bottom-right & bottom-edge subsurface glow */
    .card-glow {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background:
        radial-gradient(
          68% 124% at 88% 108%,
          rgba(var(--hue-bright, 168, 85, 247), 0.44) 0%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.18) 46%,
          transparent 76%
        ),
        radial-gradient(
          54% 72% at 24% 112%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.20) 0%,
          transparent 74%
        );
      transition: background 240ms ease;
    }

    .notif-card.is-front .card-glow {
      animation: velvet-breathe 4.2s ease-in-out infinite;
    }

    @keyframes velvet-breathe {
      0%, 100% { opacity: 0.84; }
      50% { opacity: 1; }
    }

    /* Luminous Frosted Micro Circular Emblem */
    .emblem {
      position: relative;
      z-index: 2;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      flex-shrink: 0;
      background:
        radial-gradient(
          circle at 38% 30%,
          rgba(var(--hue-bright, 168, 85, 247), 0.34) 0%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.14) 58%,
          rgba(10, 10, 14, 0.72) 100%
        );
      border: 1px solid rgba(var(--hue-bright, 168, 85, 247), 0.56);
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.30),
        0 0 16px -3px rgba(var(--hue-bright, 168, 85, 247), 0.68);
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background 240ms ease, border-color 240ms ease, box-shadow 240ms ease;
    }

    .emblem svg {
      width: 15px;
      height: 15px;
      display: block;
      filter: drop-shadow(0 0 6px rgba(var(--hue-bright, 168, 85, 247), 0.8));
    }

    .card-title {
      position: relative;
      z-index: 2;
      flex: 1;
      min-width: 0;
      font-size: 13px;
      font-weight: 560;
      letter-spacing: -0.015em;
      color: #F4F4F5;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-time {
      position: relative;
      z-index: 2;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 500;
      color: rgba(212, 212, 216, 0.50);
      flex-shrink: 0;
    }

    /* Glowing + Restore Capsule (appears cleanly when all 3 cards swiped away) */
    .restore-wrap {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      opacity: 0;
      transform: scale(0.88);
      transition: opacity 280ms ease, transform 360ms cubic-bezier(0.32, 1.36, 0.36, 1);
    }

    .stack-field.is-empty .restore-wrap {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
    }

    .restore-btn {
      appearance: none;
      height: 44px;
      padding: 0 22px;
      border-radius: 999px;
      background:
        radial-gradient(
          90% 100% at 50% 106%,
          rgba(var(--hue-bright, 168, 85, 247), 0.40) 0%,
          rgba(var(--hue-rgb, 139, 92, 246), 0.14) 58%,
          transparent 100%
        ),
        linear-gradient(170deg, rgba(28, 28, 35, 0.94) 0%, rgba(11, 11, 15, 0.98) 100%);
      border: 1px solid rgba(var(--hue-bright, 168, 85, 247), 0.64);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.26),
        0 14px 28px -12px rgba(0, 0, 0, 0.78),
        0 0 24px -6px rgba(var(--hue-bright, 168, 85, 247), 0.64);
      color: #FFFFFF;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 13px;
      font-weight: 580;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      outline: none;
      transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease, border-color 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .restore-btn:hover {
      transform: scale(1.04);
      border-color: var(--hue-bright-hex, #A855F7);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.32),
        0 16px 30px -12px rgba(0, 0, 0, 0.82),
        0 0 30px -4px rgba(var(--hue-bright, 168, 85, 247), 0.80);
    }

    .restore-btn:active {
      transform: scale(0.95);
    }

    .restore-btn:focus-visible {
      outline: 2px solid var(--hue-bright-hex, #A855F7);
      outline-offset: 3px;
    }

    .restore-plus {
      color: var(--hue-bright-hex, #A855F7);
      font-weight: 700;
      font-size: 15px;
      line-height: 1;
    }

    /* Bottom 4 Pure Monochrome Dots (zero extra text) */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lfns-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lfns-dots-border, rgba(23, 23, 23, 0.085));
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
        0 0 0 2px var(--pg-lfns-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #8B5CF6),
        0 0 10px var(--dot-c, #8B5CF6);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #8B5CF6);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .notif-card,
      .stack-aura,
      .collapse-btn,
      .restore-wrap,
      .restore-btn,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .notif-card.is-front .card-glow {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="collapse-row">
      <button type="button" class="collapse-btn" id="collapse-btn" aria-label="Collapse notification stack">
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2.5 7.5L6 4l3.5 3.5" />
        </svg>
        <span>Collapse</span>
      </button>
    </div>

    <div class="stack-field" id="stack-field">
      <div class="stack-aura" aria-hidden="true"></div>

      <div class="notif-card is-front" data-id="pay" role="button" tabindex="0" aria-label="Payment received · $240 — tap to expand or swipe to dismiss">
        <div class="card-glow" aria-hidden="true"></div>
        <span class="emblem" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 2.2v11.6M10.8 4.8c0-1.1-1.2-1.8-2.8-1.8S5.2 3.7 5.2 4.9c0 1.3 1.1 1.7 2.8 2.1 1.8.4 2.9.9 2.9 2.2 0 1.2-1.2 2-2.9 2s-2.9-.8-2.9-2" />
          </svg>
        </span>
        <span class="card-title">Payment received · $240</span>
        <span class="card-time">now</span>
      </div>

      <div class="notif-card" data-id="reply" role="button" tabindex="0" aria-label="Alex replied to design — tap to expand or swipe to dismiss">
        <div class="card-glow" aria-hidden="true"></div>
        <span class="emblem" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 4.4A1.8 1.8 0 0 1 4.8 2.6h6.4A1.8 1.8 0 0 1 13 4.4v4.4a1.8 1.8 0 0 1-1.8 1.8H6.6L3.6 13v-2.4H4.8A1.8 1.8 0 0 1 3 8.8V4.4Z" />
          </svg>
        </span>
        <span class="card-title">Alex replied to design</span>
        <span class="card-time">2m</span>
      </div>

      <div class="notif-card" data-id="deploy" role="button" tabindex="0" aria-label="Deploy v3.2 live — tap to expand or swipe to dismiss">
        <div class="card-glow" aria-hidden="true"></div>
        <span class="emblem" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 2.4l1.5 3.6 3.7 1.4-3.7 1.4L8 12.6 6.5 8.8 2.8 7.4l3.7-1.4L8 2.4Z" />
          </svg>
        </span>
        <span class="card-title">Deploy v3.2 live</span>
        <span class="card-time">8m</span>
      </div>

      <div class="restore-wrap">
        <button type="button" class="restore-btn" id="restore-btn">
          <span class="restore-plus" aria-hidden="true">+</span>
          <span>Restore</span>
        </button>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Optical light color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="violet" aria-label="Electric Violet" style="background:#8B5CF6;--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Neon Rose" style="background:#EC4899;--dot-c:#F472B6"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Glacier Cyan" style="background:#06B6D4;--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#FBBF24"></button>
    </div>
  </div>
`;

export class PgLuminousFrostedNotificationStack extends HTMLElement {
  static get observedAttributes() {
    return ['expanded', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._stackField = this.shadowRoot.getElementById('stack-field');
    this._collapseBtn = this.shadowRoot.getElementById('collapse-btn');
    this._restoreBtn = this.shadowRoot.getElementById('restore-btn');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];
    this._cardMap = new Map(
      [...this.shadowRoot.querySelectorAll('.notif-card')].map((el) => [el.dataset.id, el])
    );

    this._expanded = false;
    this._hue = 'violet';
    this._activeIds = INITIAL_ITEMS.map((item) => item.id);
    this._dismissTimers = [];

    // Active drag state
    this._drag = null;

    this._onStageClick = this._onStageClick.bind(this);
    this._onCollapseClick = this._onCollapseClick.bind(this);
    this._onRestoreClick = this._onRestoreClick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyTokens();
    this._layoutCards();

    this._stage.addEventListener('click', this._onStageClick);
    this._collapseBtn.addEventListener('click', this._onCollapseClick);
    this._restoreBtn.addEventListener('click', this._onRestoreClick);

    this._cardMap.forEach((card, id) => {
      card.addEventListener('pointerdown', (e) => this._onCardDown(e, id, card));
      card.addEventListener('pointermove', (e) => this._onCardMove(e, id, card));
      card.addEventListener('pointerup', (e) => this._onCardUp(e, id, card));
      card.addEventListener('pointercancel', (e) => this._onCardUp(e, id, card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._setExpanded(!this._expanded, true);
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          this._dismissCard(id, 1);
        }
      });
    });

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextHue = btn.dataset.hue;
        if (HUES[nextHue]) {
          this._setHue(nextHue, true);
        }
      });
    });
  }

  disconnectedCallback() {
    this._clearTimers();
    this._stage.removeEventListener('click', this._onStageClick);
    this._collapseBtn.removeEventListener('click', this._onCollapseClick);
    this._restoreBtn.removeEventListener('click', this._onRestoreClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _clearTimers() {
    for (const id of this._dismissTimers) clearTimeout(id);
    this._dismissTimers = [];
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

    if (this.hasAttribute('expanded')) {
      const raw = String(this.getAttribute('expanded') || '').trim().toLowerCase();
      this._expanded = raw !== 'false' && raw !== '0';
    }

    this._applyTokens();
    this._layoutCards();
  }

  reset() {
    this._clearTimers();
    this._drag = null;
    this._expanded = false;
    this._hue = 'violet';
    this._activeIds = INITIAL_ITEMS.map((item) => item.id);
    this._cardMap.forEach((card) => {
      card.classList.remove('is-dragging', 'is-dismissing', 'is-gone');
    });
    this._applyTokens();
    this._layoutCards();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _setExpanded(nextExpanded, emit = true) {
    const resolved = this._activeIds.length > 0 ? Boolean(nextExpanded) : false;
    if (resolved === this._expanded) return;
    this._expanded = resolved;
    this._layoutCards();
    if (emit) {
      this._emitParam('expanded', this._expanded);
      this.dispatchEvent(new CustomEvent('pg-stack-toggle', {
        bubbles: true,
        composed: true,
        detail: { expanded: this._expanded, count: this._activeIds.length }
      }));
    }
  }

  _applyTokens() {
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

  _getCardTargetPose(rank, count) {
    if (this._expanded) {
      const totalH = count * 68 + Math.max(0, count - 1) * 9;
      const startY = Math.round((222 - totalH) / 2);
      return {
        y: startY + rank * 77,
        scale: 1,
        opacity: 1,
        z: 10 - rank
      };
    }

    // Collapsed 3-tier optical depth stack: scale 1.0 / 0.92 / 0.84
    const baseY = 62;
    const offsetsY = [0, 15, 28];
    const scales = [1, 0.92, 0.84];
    const opacities = [1, 0.78, 0.54];
    const idx = Math.min(rank, 2);
    return {
      y: baseY + offsetsY[idx],
      scale: scales[idx],
      opacity: opacities[idx],
      z: 10 - rank
    };
  }

  _layoutCards(pullRatio = 0) {
    const count = this._activeIds.length;
    const isEmpty = count === 0;
    this._stackField.classList.toggle('is-expanded', this._expanded && !isEmpty);
    this._stackField.classList.toggle('is-empty', isEmpty);
    this._collapseBtn.classList.toggle('is-visible', this._expanded && count > 1);

    this._cardMap.forEach((card, id) => {
      const rank = this._activeIds.indexOf(id);
      if (rank === -1) {
        if (!card.classList.contains('is-dismissing')) {
          card.classList.add('is-gone');
        }
        card.classList.remove('is-front');
        card.setAttribute('tabindex', '-1');
        return;
      }

      card.classList.remove('is-gone');
      card.classList.toggle('is-front', rank === 0);
      card.setAttribute('tabindex', (this._expanded || rank === 0) ? '0' : '-1');

      if (this._drag && this._drag.id === id) return;

      let pose = this._getCardTargetPose(rank, count);

      // While dragging the front card in collapsed mode, rear cards smoothly lift toward front
      if (!this._expanded && pullRatio > 0 && rank > 0) {
        const prevPose = this._getCardTargetPose(rank - 1, count);
        pose = {
          y: pose.y + (prevPose.y - pose.y) * pullRatio,
          scale: pose.scale + (prevPose.scale - pose.scale) * pullRatio,
          opacity: pose.opacity + (prevPose.opacity - pose.opacity) * pullRatio,
          z: pose.z
        };
      }

      card.style.zIndex = String(pose.z);
      card.style.transform = `translate3d(0px, ${pose.y.toFixed(1)}px, 0) scale(${pose.scale.toFixed(3)})`;
      card.style.opacity = pose.opacity.toFixed(3);
    });
  }

  _onStageClick(e) {
    // Clicking blank backdrop while expanded collapses the stack smoothly
    if (!this._expanded) return;
    const target = e.target;
    if (target === this._stage || target === this._stackField) {
      this._setExpanded(false, true);
    }
  }

  _onCollapseClick(e) {
    e.stopPropagation();
    this._setExpanded(false, true);
  }

  _onRestoreClick(e) {
    e.stopPropagation();
    this._clearTimers();
    this._activeIds = INITIAL_ITEMS.map((item) => item.id);
    this._expanded = false;
    this._emitParam('expanded', false);

    // Prepare cards slightly lower & transparent for spring entrance
    this._activeIds.forEach((id, rank) => {
      const card = this._cardMap.get(id);
      if (!card) return;
      card.classList.remove('is-dismissing', 'is-dragging', 'is-gone');
      card.style.transition = 'none';
      card.style.transform = `translate3d(0px, ${96 + rank * 14}px, 0) scale(0.84)`;
      card.style.opacity = '0';
    });

    void this._stackField.offsetWidth;
    this._activeIds.forEach((id) => {
      const card = this._cardMap.get(id);
      if (card) card.style.transition = '';
    });

    this._layoutCards();
    this.dispatchEvent(new CustomEvent('pg-stack-restore', {
      bubbles: true,
      composed: true,
      detail: { count: this._activeIds.length }
    }));
  }

  _onCardDown(e, id, card) {
    if (e.button !== 0) return;
    const rank = this._activeIds.indexOf(id);
    if (rank === -1) return;

    // In collapsed mode, tapping/dragging any visible layer delegates drag to front card
    const targetId = (!this._expanded && rank !== 0) ? this._activeIds[0] : id;
    const targetCard = this._cardMap.get(targetId);
    const targetRank = this._activeIds.indexOf(targetId);
    if (!targetCard) return;

    const pose = this._getCardTargetPose(targetRank, this._activeIds.length);
    this._drag = {
      id: targetId,
      card: targetCard,
      pointerId: e.pointerId,
      startX: e.clientX,
      dx: 0,
      baseY: pose.y,
      baseScale: pose.scale,
      moved: false
    };

    try {
      card.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  _onCardMove(e, id, card) {
    if (!this._drag || e.pointerId !== this._drag.pointerId) return;
    const dx = e.clientX - this._drag.startX;
    this._drag.dx = dx;

    if (!this._drag.moved && Math.abs(dx) > 5) {
      this._drag.moved = true;
      this._drag.card.classList.add('is-dragging');
    }

    if (this._drag.moved) {
      const rot = clamp(dx * 0.032, -9, 9);
      const fade = clamp(1 - Math.abs(dx) / 260, 0.28, 1);
      this._drag.card.style.transform = `translate3d(${dx.toFixed(1)}px, ${this._drag.baseY.toFixed(1)}px, 0) scale(${this._drag.baseScale}) rotate(${rot.toFixed(2)}deg)`;
      this._drag.card.style.opacity = fade.toFixed(3);

      if (!this._expanded) {
        const pullRatio = clamp(Math.abs(dx) / 115, 0, 1);
        this._layoutCards(pullRatio);
      }
    }
  }

  _onCardUp(e, id, card) {
    if (!this._drag || e.pointerId !== this._drag.pointerId) return;
    const d = this._drag;
    this._drag = null;

    try {
      if (card.hasPointerCapture(e.pointerId)) {
        card.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    d.card.classList.remove('is-dragging');

    if (!d.moved) {
      // Clean tap: toggle expanded / collapsed stack
      this._setExpanded(!this._expanded, true);
      return;
    }

    if (Math.abs(d.dx) >= SWIPE_THRESHOLD) {
      const dir = d.dx >= 0 ? 1 : -1;
      this._dismissCard(d.id, dir, d.baseY);
    } else {
      // Snap elastically back
      this._layoutCards(0);
    }
  }

  _dismissCard(id, dir = 1, baseYOverride = null) {
    const idx = this._activeIds.indexOf(id);
    if (idx === -1) return;
    const card = this._cardMap.get(id);
    const pose = this._getCardTargetPose(idx, this._activeIds.length);
    const flyY = baseYOverride !== null ? baseYOverride : pose.y;

    this._activeIds.splice(idx, 1);

    if (card) {
      card.classList.add('is-dismissing');
      card.style.transform = `translate3d(${dir * 340}px, ${flyY}px, 0) rotate(${dir * 11}deg)`;
      card.style.opacity = '0';

      const timer = window.setTimeout(() => {
        card.classList.remove('is-dismissing');
        card.classList.add('is-gone');
      }, 310);
      this._dismissTimers.push(timer);
    }

    if (this._activeIds.length === 0 && this._expanded) {
      this._expanded = false;
      this._emitParam('expanded', false);
    }

    this._layoutCards(0);
    this.dispatchEvent(new CustomEvent('pg-stack-dismiss', {
      bubbles: true,
      composed: true,
      detail: { id, remaining: this._activeIds.length }
    }));
  }
}

if (!customElements.get('pg-luminous-frosted-notification-stack')) {
  customElements.define('pg-luminous-frosted-notification-stack', PgLuminousFrostedNotificationStack);
}
