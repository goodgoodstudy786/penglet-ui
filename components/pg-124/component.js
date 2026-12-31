const STAGE_W = 356;
const BASE_ICON = 42;
const ICON_GAP = 8;

const APPS = [
  {
    id: 'files',
    name: 'Files',
    bg: 'linear-gradient(155deg, #3B82F6 0%, #2563EB 52%, #1D4ED8 100%)',
    glow: 'rgba(37, 99, 235, 0.36)',
    running: true,
    svg: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3.5 7.5a2 2 0 0 1 2-2h4.2l1.8 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9.5Z"/>
        <path d="M3.5 10.5h17"/>
      </svg>
    `
  },
  {
    id: 'chat',
    name: 'Chat',
    bg: 'linear-gradient(155deg, #34D399 0%, #10B981 52%, #059669 100%)',
    glow: 'rgba(16, 185, 129, 0.36)',
    running: false,
    svg: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 11.5c0 4.14-3.58 7.5-8 7.5-1.18 0-2.3-.24-3.3-.67L4 19.5l1.12-3.56A7.12 7.12 0 0 1 4 11.5C4 7.36 7.58 4 12 4s8 3.36 8 7.5Z"/>
        <path d="M8.75 11.5h.01M12 11.5h.01M15.25 11.5h.01" stroke-width="2.4"/>
      </svg>
    `
  },
  {
    id: 'notes',
    name: 'Notes',
    bg: 'linear-gradient(155deg, #FBBF24 0%, #F59E0B 52%, #D97706 100%)',
    glow: 'rgba(245, 158, 11, 0.36)',
    running: false,
    svg: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="5" y="4" width="14" height="16" rx="2.5"/>
        <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.2"/>
      </svg>
    `
  },
  {
    id: 'music',
    name: 'Music',
    bg: 'linear-gradient(155deg, #FB7185 0%, #F43F5E 52%, #E11D48 100%)',
    glow: 'rgba(244, 63, 94, 0.36)',
    running: false,
    svg: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10 17.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm9-2a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z"/>
        <path d="M10 17.5V7l9-2v10.5"/>
      </svg>
    `
  },
  {
    id: 'ai',
    name: 'AI',
    bg: 'linear-gradient(155deg, #A78BFA 0%, #7C3AED 52%, #6D28D9 100%)',
    glow: 'rgba(124, 58, 237, 0.38)',
    running: true,
    svg: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5Z"/>
        <path d="M18.2 15.5c.25 1.45.85 2.05 2.3 2.3-1.45.25-2.05.85-2.3 2.3-.25-1.45-.85-2.05-2.3-2.3 1.45-.25 2.05-.85 2.3-2.3Z"/>
      </svg>
    `
  },
  {
    id: 'prefs',
    name: 'Prefs',
    bg: 'linear-gradient(155deg, #64748B 0%, #334155 52%, #1E293B 100%)',
    glow: 'rgba(51, 65, 85, 0.36)',
    running: false,
    svg: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 7h14M5 12h14M5 17h14"/>
        <circle cx="9" cy="7" r="2" fill="currentColor"/>
        <circle cx="15" cy="12" r="2" fill="currentColor"/>
        <circle cx="10.5" cy="17" r="2" fill="currentColor"/>
      </svg>
    `
  }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 356px;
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
      width: 356px;
      max-width: 100%;
      height: 152px;
      margin: 0 auto;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 18px;
    }

    .tooltip {
      position: absolute;
      left: 50%;
      bottom: 98px;
      transform: translate3d(-50%, 6px, 0) scale(0.92);
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--pg-dock-tip-bg, rgba(23, 23, 25, 0.92));
      color: var(--pg-dock-tip-fg, #FAF9F6);
      border: 1px solid var(--pg-dock-tip-border, rgba(255, 255, 255, 0.14));
      box-shadow: 0 8px 18px -6px rgba(0, 0, 0, 0.34);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.01em;
      line-height: 1.25;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      z-index: 20;
      transition:
        opacity 150ms ease,
        transform 180ms cubic-bezier(0.22, 1.28, 0.36, 1);
    }

    .tooltip::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: -4px;
      width: 7px;
      height: 7px;
      transform: translateX(-50%) rotate(45deg);
      background: var(--pg-dock-tip-bg, rgba(23, 23, 25, 0.92));
      border-right: 1px solid var(--pg-dock-tip-border, rgba(255, 255, 255, 0.14));
      border-bottom: 1px solid var(--pg-dock-tip-border, rgba(255, 255, 255, 0.14));
    }

    .tooltip.is-visible {
      opacity: 1;
      transform: translate3d(-50%, 0, 0) scale(1);
    }

    .dock {
      position: relative;
      display: inline-flex;
      align-items: flex-end;
      gap: 8px;
      height: 64px;
      padding: 8px 13px 11px;
      border-radius: 22px;
      background: var(--pg-dock-bg, rgba(255, 255, 255, 0.72));
      backdrop-filter: blur(18px) saturate(165%);
      -webkit-backdrop-filter: blur(18px) saturate(165%);
      border: 1px solid var(--pg-dock-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-dock-spec, rgba(255, 255, 255, 0.94)),
        inset 0 -1px 0 var(--pg-dock-inner-bot, rgba(23, 23, 23, 0.04)),
        0 18px 34px -14px var(--pg-dock-shadow, rgba(15, 23, 42, 0.24)),
        0 4px 12px -4px var(--pg-dock-shadow-sm, rgba(15, 23, 42, 0.11));
      touch-action: pan-y;
    }

    .dock-slot {
      position: relative;
      width: 42px;
      height: 42px;
      flex: 0 0 auto;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      will-change: width;
    }

    .dock-btn {
      position: relative;
      appearance: none;
      border: 0;
      padding: 0;
      width: 42px;
      height: 42px;
      border-radius: 12.5px;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transform-origin: center bottom;
      will-change: transform;
      box-shadow:
        inset 0 1.2px 0 rgba(255, 255, 255, 0.44),
        inset 0 -1px 0 rgba(0, 0, 0, 0.18),
        0 6px 14px -5px var(--icon-glow, rgba(15, 23, 42, 0.34)),
        0 1.5px 3px rgba(15, 23, 42, 0.14);
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: filter 160ms ease;
    }

    /* Glassy upper sheen on each icon tile */
    .dock-btn::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.02) 48%, rgba(0, 0, 0, 0.09) 100%);
      pointer-events: none;
    }

    .dock-btn svg {
      position: relative;
      z-index: 2;
      width: 21px;
      height: 21px;
      filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.16));
      pointer-events: none;
    }

    .dock-btn:hover {
      filter: brightness(1.04);
    }

    .dock-btn:focus-visible {
      box-shadow:
        0 0 0 2px var(--pg-dock-focus-ring, #FFFFFF),
        0 0 0 4px #2563EB,
        0 6px 14px -5px var(--icon-glow, rgba(15, 23, 42, 0.34));
    }

    .run-dot {
      position: absolute;
      left: 50%;
      bottom: -7.5px;
      width: 4.5px;
      height: 4.5px;
      border-radius: 50%;
      transform: translateX(-50%) scale(0.2);
      background: var(--pg-dock-dot, #171717);
      opacity: 0;
      pointer-events: none;
      transition:
        opacity 200ms ease,
        transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .dock-slot.is-running .run-dot {
      opacity: 0.85;
      transform: translateX(-50%) scale(1);
    }

    @media (prefers-reduced-motion: reduce) {
      .tooltip,
      .run-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="tooltip" id="tooltip" role="status" aria-live="polite">Files</div>
    <nav class="dock" id="dock" aria-label="Magnetic application dock"></nav>
  </div>
`;

export class PgMagneticMagnificationDock extends HTMLElement {
  static get observedAttributes() {
    return ['magnification', 'spread', 'labels'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._dock = this.shadowRoot.getElementById('dock');
    this._tooltip = this.shadowRoot.getElementById('tooltip');

    this._items = [];
    this._hovering = false;
    this._cursorX = STAGE_W / 2;
    this._activeIdx = -1;
    this._raf = 0;
    this._lastTs = 0;

    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._tick = this._tick.bind(this);

    this._buildDock();
  }

  connectedCallback() {
    this._dock.addEventListener('pointerenter', this._onPointerEnter);
    this._dock.addEventListener('pointermove', this._onPointerMove);
    this._dock.addEventListener('pointerleave', this._onPointerLeave);
    this._applyLayout();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._dock.removeEventListener('pointerenter', this._onPointerEnter);
    this._dock.removeEventListener('pointermove', this._onPointerMove);
    this._dock.removeEventListener('pointerleave', this._onPointerLeave);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'labels' && !this._showLabels) {
      this._tooltip.classList.remove('is-visible');
    }
    this._startLoop();
  }

  get _maxScale() {
    const raw = parseFloat(this.getAttribute('magnification'));
    return Number.isFinite(raw) ? clamp(raw, 1.2, 1.65) : 1.48;
  }

  get _spread() {
    const raw = parseFloat(this.getAttribute('spread'));
    return Number.isFinite(raw) ? clamp(raw, 30, 76) : 48;
  }

  get _showLabels() {
    const raw = this.getAttribute('labels');
    if (raw === null) return true;
    return raw !== 'false';
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _buildDock() {
    this._dock.textContent = '';
    this._items = [];

    const totalBaseW = APPS.length * BASE_ICON + (APPS.length - 1) * ICON_GAP;
    const startX = (STAGE_W - totalBaseW) * 0.5;

    APPS.forEach((app, idx) => {
      const slot = document.createElement('div');
      slot.className = 'dock-slot';
      if (app.running) slot.classList.add('is-running');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-btn';
      btn.style.background = app.bg;
      btn.style.setProperty('--icon-glow', app.glow);
      btn.setAttribute('aria-label', app.name);
      btn.setAttribute('aria-pressed', String(app.running));
      btn.innerHTML = app.svg;

      const dot = document.createElement('span');
      dot.className = 'run-dot';
      dot.setAttribute('aria-hidden', 'true');

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._onIconClick(idx);
      });
      btn.addEventListener('focus', () => {
        this._activeIdx = idx;
        this._updateTooltip(idx);
      });
      btn.addEventListener('blur', () => {
        if (!this._hovering) {
          this._activeIdx = -1;
          this._tooltip.classList.remove('is-visible');
        }
      });

      slot.append(btn, dot);
      this._dock.append(slot);

      this._items.push({
        app,
        slot,
        btn,
        running: app.running,
        restCenterX: startX + idx * (BASE_ICON + ICON_GAP) + BASE_ICON * 0.5,
        scale: 1,
        bounceT: -1,
        pressDip: 0
      });
    });
  }

  reset() {
    this._hovering = false;
    this._activeIdx = -1;
    this._tooltip.classList.remove('is-visible');
    this._items.forEach((item, idx) => {
      item.running = APPS[idx].running;
      item.scale = 1;
      item.bounceT = -1;
      item.pressDip = 0;
      item.slot.classList.toggle('is-running', item.running);
      item.btn.setAttribute('aria-pressed', String(item.running));
    });
    this._applyLayout();
  }

  _updateCursorFromEvent(event) {
    const rect = this._stage.getBoundingClientRect();
    if (!rect.width) return;
    this._cursorX = (event.clientX - rect.left) * (STAGE_W / rect.width);
  }

  _onPointerEnter(event) {
    this._hovering = true;
    this._updateCursorFromEvent(event);
    this._startLoop();
  }

  _onPointerMove(event) {
    this._hovering = true;
    this._updateCursorFromEvent(event);
    this._startLoop();
  }

  _onPointerLeave() {
    this._hovering = false;
    this._activeIdx = -1;
    this._tooltip.classList.remove('is-visible');
    this._startLoop();
  }

  _onIconClick(idx) {
    const item = this._items[idx];
    item.running = !item.running;
    item.slot.classList.toggle('is-running', item.running);
    item.btn.setAttribute('aria-pressed', String(item.running));

    if (!this._prefersReducedMotion()) {
      if (item.running) {
        // Trigger authentic 2-bounce decaying gravity launch
        item.bounceT = 0;
        item.pressDip = 0;
      } else {
        // Subtle crisp press dip when quitting an already-running app
        item.bounceT = -1;
        item.pressDip = 1;
      }
      this._startLoop();
    }

    this.dispatchEvent(new CustomEvent('pg-dock-launch', {
      bubbles: true,
      composed: true,
      detail: {
        id: item.app.id,
        name: item.app.name,
        running: item.running
      }
    }));
  }

  _updateTooltip(idx) {
    if (!this._showLabels || idx < 0 || idx >= this._items.length) {
      this._tooltip.classList.remove('is-visible');
      return;
    }

    const item = this._items[idx];
    const stageRect = this._stage.getBoundingClientRect();
    const slotRect = item.slot.getBoundingClientRect();
    const scaleX = stageRect.width ? STAGE_W / stageRect.width : 1;
    const centerInStage = (slotRect.left + slotRect.width * 0.5 - stageRect.left) * scaleX;
    const liftedTop = 18 + 11 + BASE_ICON * item.scale + (item.scale - 1) * 14 + 12;

    this._tooltip.textContent = item.app.name;
    this._tooltip.style.left = `${centerInStage.toFixed(1)}px`;
    this._tooltip.style.bottom = `${liftedTop.toFixed(1)}px`;
    this._tooltip.classList.add('is-visible');
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _gravityBounceOffset(t) {
    // 2 decaying parabolic gravity arcs over 0.72s total:
    // Bounce 1: 0..0.44s (peak -22px), Bounce 2: 0.44..0.72s (peak -9.5px)
    if (t < 0 || t >= 0.72) return { y: 0, sx: 1, sy: 1 };
    if (t < 0.44) {
      const u = t / 0.44;
      const y = -22 * 4 * u * (1 - u);
      const impact = u > 0.88 ? Math.sin(((u - 0.88) / 0.12) * Math.PI) * 0.08 : 0;
      return { y, sx: 1 + impact, sy: 1 - impact };
    }
    const u = (t - 0.44) / 0.28;
    const y = -9.5 * 4 * u * (1 - u);
    const impact = u > 0.85 ? Math.sin(((u - 0.85) / 0.15) * Math.PI) * 0.045 : 0;
    return { y, sx: 1 + impact, sy: 1 - impact };
  }

  _applyLayout() {
    for (const item of this._items) {
      const s = item.scale;
      const slotW = BASE_ICON * (1 + (s - 1) * 0.78);
      const liftY = -(s - 1) * 14;
      const bounce = this._gravityBounceOffset(item.bounceT);
      const dipY = item.pressDip > 0 ? Math.sin(item.pressDip * Math.PI) * 3.5 : 0;
      const dipScale = item.pressDip > 0 ? 1 - Math.sin(item.pressDip * Math.PI) * 0.07 : 1;

      item.slot.style.width = `${slotW.toFixed(2)}px`;
      item.btn.style.transform = `translate3d(0, ${(liftY + bounce.y + dipY).toFixed(2)}px, 0) scale(${(s * bounce.sx * dipScale).toFixed(4)}, ${(s * bounce.sy * dipScale).toFixed(4)})`;
    }
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const reduced = this._prefersReducedMotion();
    const maxS = this._maxScale;
    const sigma = this._spread;
    const ease = reduced ? 1 : 1 - Math.exp(-18 * dt);

    let needMore = this._hovering;
    let closestIdx = -1;
    let closestDist = Infinity;

    for (let i = 0; i < this._items.length; i += 1) {
      const item = this._items[i];
      let targetS = 1;

      if (this._hovering && !reduced) {
        const d = Math.abs(this._cursorX - item.restCenterX);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
        const weight = Math.exp(-(d * d) / (2 * sigma * sigma));
        targetS = 1 + (maxS - 1) * weight;
      } else if (this._hovering && reduced) {
        const d = Math.abs(this._cursorX - item.restCenterX);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }

      item.scale += (targetS - item.scale) * ease;
      if (Math.abs(targetS - item.scale) > 0.0015) {
        needMore = true;
      } else {
        item.scale = targetS;
      }

      if (item.bounceT >= 0) {
        item.bounceT += dt;
        if (item.bounceT >= 0.72) {
          item.bounceT = -1;
        } else {
          needMore = true;
        }
      }

      if (item.pressDip > 0) {
        item.pressDip = Math.max(0, item.pressDip - dt * 5.2);
        if (item.pressDip > 0) needMore = true;
      }
    }

    this._applyLayout();

    if (this._hovering && closestIdx >= 0 && closestDist < 34) {
      this._activeIdx = closestIdx;
      this._updateTooltip(closestIdx);
    } else if (this._hovering) {
      this._activeIdx = -1;
      this._tooltip.classList.remove('is-visible');
    }

    if (needMore) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }
}

if (!customElements.get('pg-magnetic-magnification-dock')) {
  customElements.define('pg-magnetic-magnification-dock', PgMagneticMagnificationDock);
}
