const PILL_W = 300;
const PAD = 5;
const SLOT_W = (PILL_W - PAD * 2) / 3; // 96.6667px

const TABS = [
  {
    id: 'vision',
    label: 'Vision',
    svg: `
      <svg width="14.5" height="14.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/>
        <circle cx="12" cy="12" r="2.8"/>
      </svg>
    `
  },
  {
    id: 'motion',
    label: 'Motion',
    svg: `
      <svg width="14.5" height="14.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5"/>
        <polygon points="10.2 8.8 15.8 12 10.2 15.2 10.2 8.8" fill="currentColor" stroke="none"/>
      </svg>
    `
  },
  {
    id: 'audio',
    label: 'Audio',
    svg: `
      <svg width="14.5" height="14.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <line x1="4" y1="10" x2="4" y2="14"/>
        <line x1="8" y1="6.5" x2="8" y2="17.5"/>
        <line x1="12" y1="4" x2="12" y2="20"/>
        <line x1="16" y1="7.5" x2="16" y2="16.5"/>
        <line x1="20" y1="10.5" x2="20" y2="13.5"/>
      </svg>
    `
  }
];

const HUES = {
  violet: {
    id: 'violet',
    name: 'Violet',
    primary: '#9333EA',
    bright: '#A855F7',
    core: '#F3E8FF',
    rgb: '168, 85, 247',
    deepRgb: '147, 51, 234'
  },
  rose: {
    id: 'rose',
    name: 'Rose',
    primary: '#EC4899',
    bright: '#F43F5E',
    core: '#FFE4E6',
    rgb: '244, 63, 94',
    deepRgb: '236, 72, 153'
  },
  cyan: {
    id: 'cyan',
    name: 'Cyan',
    primary: '#06B6D4',
    bright: '#22D3EE',
    core: '#ECFEFF',
    rgb: '34, 211, 238',
    deepRgb: '6, 182, 212'
  },
  amber: {
    id: 'amber',
    name: 'Amber',
    primary: '#F59E0B',
    bright: '#FB923C',
    core: '#FEF3C7',
    rgb: '251, 146, 60',
    deepRgb: '245, 158, 11'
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
      width: 320px;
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
      width: 320px;
      max-width: 100%;
      height: 136px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
    }

    .pill-wrap {
      position: relative;
      width: 300px;
      height: 60px;
    }

    /* Colored ambient floor cast glow tracking the active lens */
    .ambient-floor {
      position: absolute;
      left: 0;
      bottom: -14px;
      width: 112px;
      height: 30px;
      border-radius: 999px;
      background: radial-gradient(
        ellipse at center,
        rgba(var(--hue-rgb, 168, 85, 247), calc(0.68 * var(--glow-k, 0.85))) 0%,
        rgba(var(--hue-deep, 147, 51, 234), calc(0.28 * var(--glow-k, 0.85))) 52%,
        transparent 76%
      );
      filter: blur(13px);
      transform: translate3d(0, 0, 0);
      pointer-events: none;
      will-change: transform;
      transition: transform 390ms cubic-bezier(0.28, 1.18, 0.36, 1), background 280ms ease;
    }

    .ambient-floor.is-dragging {
      transition: background 280ms ease;
    }

    /* Deep Obsidian Glass Capsule Base (#0B0A10 -> #12101B) */
    .pill {
      position: relative;
      width: 300px;
      height: 60px;
      padding: 5px;
      border-radius: 999px;
      background:
        radial-gradient(60% 110% at 10% 100%, rgba(var(--hue-deep, 147, 51, 234), calc(0.22 * var(--glow-k, 0.85))) 0%, transparent 65%),
        radial-gradient(60% 110% at 92% 0%, rgba(var(--hue-rgb, 168, 85, 247), calc(0.16 * var(--glow-k, 0.85))) 0%, transparent 62%),
        linear-gradient(180deg, #13111C 0%, #0B0A10 58%, #09080E 100%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -1px 0 rgba(var(--hue-rgb, 168, 85, 247), calc(0.28 * var(--glow-k, 0.85))),
        0 18px 34px -14px rgba(5, 4, 12, 0.62),
        0 6px 20px -8px rgba(var(--hue-deep, 147, 51, 234), calc(0.32 * var(--glow-k, 0.85)));
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      align-items: center;
      overflow: hidden;
      touch-action: none;
      transition: box-shadow 280ms ease;
    }

    /* Cursor-following top rim diffuse specular reflection */
    .rim-glint {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: radial-gradient(
        76px 10px at var(--mx, 50%) 0%,
        rgba(255, 255, 255, 0.78) 0%,
        rgba(var(--hue-rgb, 168, 85, 247), 0.32) 44%,
        transparent 100%
      );
      opacity: 0;
      pointer-events: none;
      z-index: 6;
      transition: opacity 200ms ease;
    }

    .pill.is-hovering .rim-glint {
      opacity: 1;
    }

    /* Embedded volumetric glowing light bead trapped inside the obsidian chamber */
    .volumetric-orb {
      position: absolute;
      top: 50%;
      left: 5px;
      width: 96.67px;
      height: 54px;
      transform: translate3d(0, -50%, 0);
      pointer-events: none;
      z-index: 1;
      will-change: transform;
      transition: transform 390ms cubic-bezier(0.28, 1.18, 0.36, 1);
    }

    .volumetric-orb.is-dragging {
      transition: none;
    }

    .volumetric-orb::before {
      content: "";
      position: absolute;
      inset: -14px -12px;
      border-radius: 999px;
      background: radial-gradient(
        68% 66% at 50% 62%,
        var(--hue-core, #F3E8FF) 0%,
        rgba(var(--hue-rgb, 168, 85, 247), calc(0.95 * var(--glow-k, 0.85))) 28%,
        rgba(var(--hue-deep, 147, 51, 234), calc(0.56 * var(--glow-k, 0.85))) 56%,
        transparent 78%
      );
      filter: blur(11px);
    }

    .volumetric-orb::after {
      content: "";
      position: absolute;
      left: 16%;
      right: 16%;
      bottom: -2px;
      height: 8px;
      border-radius: 999px;
      background: radial-gradient(
        ellipse at center,
        rgba(255, 255, 255, calc(0.85 * var(--glow-k, 0.85))) 0%,
        rgba(var(--hue-rgb, 168, 85, 247), calc(0.9 * var(--glow-k, 0.85))) 48%,
        transparent 80%
      );
      filter: blur(4px);
    }

    /* Translucent Frosted Glass Lens Pill riding above the volumetric light orb */
    .lens {
      position: absolute;
      top: 5px;
      left: 5px;
      width: 96.67px;
      height: 48px;
      border-radius: 999px;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.05) 52%, rgba(var(--hue-rgb, 168, 85, 247), 0.14) 100%);
      backdrop-filter: blur(10px) saturate(160%);
      -webkit-backdrop-filter: blur(10px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.28);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.44),
        inset 0 -1px 0 rgba(var(--hue-rgb, 168, 85, 247), 0.45),
        0 4px 16px -4px rgba(var(--hue-deep, 147, 51, 234), calc(0.58 * var(--glow-k, 0.85)));
      pointer-events: none;
      z-index: 2;
      will-change: transform;
      transform-origin: center center;
      transition:
        transform 390ms cubic-bezier(0.28, 1.18, 0.36, 1),
        box-shadow 260ms ease;
    }

    .lens.is-dragging {
      transition: box-shadow 200ms ease;
    }

    .tab-btn {
      position: relative;
      z-index: 4;
      appearance: none;
      border: 0;
      padding: 0;
      height: 48px;
      background: transparent;
      color: rgba(235, 234, 244, 0.58);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: color 200ms ease, text-shadow 200ms ease;
    }

    .tab-btn:hover {
      color: rgba(248, 248, 255, 0.88);
    }

    .tab-btn.is-active {
      color: #FFFFFF;
      text-shadow: 0 0 12px rgba(var(--hue-rgb, 168, 85, 247), 0.72);
    }

    .tab-btn:focus-visible {
      border-radius: 999px;
      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.55);
    }

    /* Unified 4-Color High-Saturation Light Source Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lrsb-dots-bg, rgba(16, 15, 24, 0.065));
      border: 1px solid var(--pg-lrsb-dots-border, rgba(23, 23, 23, 0.08));
    }

    .hue-dot {
      position: relative;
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
      transform: scale(1.16);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-lrsb-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #A855F7),
        0 0 12px var(--dot-c, #A855F7);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #A855F7);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .lens,
      .volumetric-orb,
      .ambient-floor,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="pill-wrap">
      <div class="ambient-floor" id="ambient-floor" aria-hidden="true"></div>

      <div class="pill drag-handle" id="pill" role="tablist" aria-label="AI creation mode">
        <div class="rim-glint" id="rim-glint" aria-hidden="true"></div>
        <div class="volumetric-orb" id="volumetric-orb" aria-hidden="true"></div>
        <div class="lens" id="lens" aria-hidden="true"></div>
      </div>
    </div>

    <div class="hue-bar" id="hue-bar" role="radiogroup" aria-label="Light source hue">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="violet" aria-label="Violet glow" style="background:linear-gradient(135deg,#C084FC,#9333EA);--dot-c:#A855F7"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Rose glow" style="background:linear-gradient(135deg,#FB7185,#EC4899);--dot-c:#F43F5E"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cyan" aria-label="Cyan glow" style="background:linear-gradient(135deg,#67E8F9,#06B6D4);--dot-c:#22D3EE"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber glow" style="background:linear-gradient(135deg,#FCD34D,#F59E0B);--dot-c:#FB923C"></button>
    </div>
  </div>
`;

export class PgLuminousRimSegmentedBar extends HTMLElement {
  static get observedAttributes() {
    return ['active', 'hue', 'intensity'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._pill = this.shadowRoot.getElementById('pill');
    this._lens = this.shadowRoot.getElementById('lens');
    this._orb = this.shadowRoot.getElementById('volumetric-orb');
    this._floor = this.shadowRoot.getElementById('ambient-floor');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];
    this._tabBtns = [];

    this._activeIdx = 0;
    this._hue = 'violet';
    this._intensity = 85;

    this._dragging = false;
    this._dragMoved = false;
    this._dragStartClientX = 0;
    this._dragStartOffset = 0;
    this._dragOffset = 0;
    this._scaleX = 1;
    this._stretchTimer = 0;

    this._onPillPointerMove = this._onPillPointerMove.bind(this);
    this._onPillPointerLeave = this._onPillPointerLeave.bind(this);
    this._onPillPointerDown = this._onPillPointerDown.bind(this);
    this._onWindowMove = this._onWindowMove.bind(this);
    this._onWindowUp = this._onWindowUp.bind(this);

    this._buildTabs();
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyHue();
    this._positionLens(this._activeIdx * SLOT_W, false);

    this._pill.addEventListener('pointermove', this._onPillPointerMove);
    this._pill.addEventListener('pointerleave', this._onPillPointerLeave);
    this._pill.addEventListener('pointerdown', this._onPillPointerDown);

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
    clearTimeout(this._stretchTimer);
    this._pill.removeEventListener('pointermove', this._onPillPointerMove);
    this._pill.removeEventListener('pointerleave', this._onPillPointerLeave);
    this._pill.removeEventListener('pointerdown', this._onPillPointerDown);
    window.removeEventListener('pointermove', this._onWindowMove);
    window.removeEventListener('pointerup', this._onWindowUp);
    window.removeEventListener('pointercancel', this._onWindowUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _buildTabs() {
    this._tabBtns = [];
    TABS.forEach((tab, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab-btn${idx === 0 ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === 0));
      btn.dataset.tab = tab.id;
      btn.innerHTML = `${tab.svg}<span>${tab.label}</span>`;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this._dragMoved) {
          this._setActive(idx, true);
        }
      });

      this._pill.append(btn);
      this._tabBtns.push(btn);
    });
  }

  _syncFromAttributes() {
    const rawActive = String(this.getAttribute('active') || '').trim().toLowerCase();
    const idx = TABS.findIndex((t) => t.id === rawActive);
    if (idx >= 0 && idx !== this._activeIdx) {
      this._setActive(idx, false);
    }

    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    const rawInt = parseFloat(this.getAttribute('intensity'));
    if (Number.isFinite(rawInt)) {
      this._intensity = clamp(rawInt, 40, 100);
    }

    this._applyHue();
  }

  reset() {
    this._hue = 'violet';
    this._intensity = 85;
    this._setActive(0, false);
    this._applyHue();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyHue();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _applyHue() {
    const h = HUES[this._hue] || HUES.violet;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-deep', h.deepRgb);
    this._stage.style.setProperty('--hue-core', h.core);
    this._stage.style.setProperty('--glow-k', (this._intensity / 100).toFixed(3));

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _setActive(idx, emit = true) {
    const next = clamp(idx, 0, TABS.length - 1);
    const changed = next !== this._activeIdx;
    this._activeIdx = next;

    this._tabBtns.forEach((btn, i) => {
      const sel = i === next;
      btn.classList.toggle('is-active', sel);
      btn.setAttribute('aria-selected', String(sel));
    });

    const targetX = next * SLOT_W;
    if (changed && !this._prefersReducedMotion()) {
      // Subtle horizontal stretch morph during transit
      this._positionLens(targetX, true);
      clearTimeout(this._stretchTimer);
      this._stretchTimer = setTimeout(() => {
        this._positionLens(targetX, false);
      }, 165);
    } else {
      this._positionLens(targetX, false);
    }

    if (emit && changed) {
      const tabId = TABS[next].id;
      this.dispatchEvent(new CustomEvent('pg-segment-change', {
        bubbles: true,
        composed: true,
        detail: { active: tabId, hue: this._hue }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'active', value: tabId }
      }));
    }
  }

  _positionLens(x, stretch) {
    const sx = stretch ? 1.1 : 1;
    const sy = stretch ? 0.94 : 1;
    this._lens.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${sx}, ${sy})`;
    this._orb.style.transform = `translate3d(${x.toFixed(2)}px, -50%, 0) scale(${stretch ? 1.14 : 1}, 1)`;
    this._floor.style.transform = `translate3d(${(x - 3).toFixed(2)}px, 0, 0)`;
  }

  _onPillPointerMove(event) {
    const rect = this._pill.getBoundingClientRect();
    if (!rect.width) return;
    const pct = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    this._pill.style.setProperty('--mx', `${pct.toFixed(1)}%`);
    this._pill.classList.add('is-hovering');
  }

  _onPillPointerLeave() {
    this._pill.classList.remove('is-hovering');
  }

  _onPillPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();

    const rect = this._pill.getBoundingClientRect();
    this._scaleX = rect.width ? PILL_W / rect.width : 1;
    this._dragging = true;
    this._dragMoved = false;
    this._dragStartClientX = event.clientX;
    this._dragStartOffset = this._activeIdx * SLOT_W;
    this._dragOffset = this._dragStartOffset;

    window.addEventListener('pointermove', this._onWindowMove);
    window.addEventListener('pointerup', this._onWindowUp);
    window.addEventListener('pointercancel', this._onWindowUp);
  }

  _onWindowMove(event) {
    if (!this._dragging) return;
    const dx = (event.clientX - this._dragStartClientX) * this._scaleX;
    if (Math.abs(dx) > 5) {
      if (!this._dragMoved) {
        this._dragMoved = true;
        this._lens.classList.add('is-dragging');
        this._orb.classList.add('is-dragging');
        this._floor.classList.add('is-dragging');
      }
    }
    if (!this._dragMoved) return;

    const maxOffset = SLOT_W * (TABS.length - 1);
    let next = this._dragStartOffset + dx;
    if (next < 0) next *= 0.25;
    else if (next > maxOffset) next = maxOffset + (next - maxOffset) * 0.25;

    this._dragOffset = clamp(next, -12, maxOffset + 12);
    this._positionLens(this._dragOffset, false);

    // Preview highlight on nearest tab while dragging
    const nearIdx = clamp(Math.round(this._dragOffset / SLOT_W), 0, TABS.length - 1);
    this._tabBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === nearIdx));
  }

  _onWindowUp() {
    if (!this._dragging) return;
    this._dragging = false;
    window.removeEventListener('pointermove', this._onWindowMove);
    window.removeEventListener('pointerup', this._onWindowUp);
    window.removeEventListener('pointercancel', this._onWindowUp);

    this._lens.classList.remove('is-dragging');
    this._orb.classList.remove('is-dragging');
    this._floor.classList.remove('is-dragging');

    if (this._dragMoved) {
      const snappedIdx = clamp(Math.round(this._dragOffset / SLOT_W), 0, TABS.length - 1);
      this._setActive(snappedIdx, true);
      setTimeout(() => { this._dragMoved = false; }, 0);
    }
  }
}

if (!customElements.get('pg-luminous-rim-segmented-bar')) {
  customElements.define('pg-luminous-rim-segmented-bar', PgLuminousRimSegmentedBar);
}
