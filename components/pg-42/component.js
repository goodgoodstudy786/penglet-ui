const EXPANDED_W = 144;
const COLLAPSED_W = 52;
const SNAP_THRESHOLD = 98;
const MIN_DRAG_W = 48;
const MAX_DRAG_W = 176;

const ACCENT_MAP = {
  Amber: 'amber',
  Ink: 'ink'
};

const NAV_ITEMS = [
  {
    id: 'Overview',
    metricA: { label: 'Active Agents', value: '12' },
    metricB: { label: 'Success Rate', value: '99.4%' },
    rows: ['Deploy worker-04', 'Index vector cache'],
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/></svg>`
  },
  {
    id: 'Projects',
    metricA: { label: 'Repositories', value: '08' },
    metricB: { label: 'Open PRs', value: '03' },
    rows: ['penglet-core · main', 'studio-web · v2.4'],
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4.6l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>`
  },
  {
    id: 'Analytics',
    metricA: { label: 'P95 Latency', value: '142ms' },
    metricB: { label: 'Req / min', value: '4.2k' },
    rows: ['Edge US-East · 28ms', 'Tokyo Pop · 41ms'],
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="8"/><line x1="18" y1="20" x2="18" y2="4"/></svg>`
  },
  {
    id: 'Prompts',
    metricA: { label: 'Templates', value: '42' },
    metricB: { label: 'Eval Score', value: '96.8' },
    rows: ['System · Critic v3', 'Coder · Strict Diff'],
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.5L19.5 10.5l-5.7 2L12 18l-1.8-5.5L4.5 10.5l5.7-2z"/></svg>`
  },
  {
    id: 'Settings',
    metricA: { label: 'API Keys', value: '04' },
    metricB: { label: 'Plan', value: 'Pro' },
    rows: ['Webhook signing · On', 'Audit retention · 90d'],
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>`
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 368px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    /* Mini Web App Viewport Shell */
    .viewport {
      position: relative;
      width: 100%;
      height: 222px;
      border-radius: 18px;
      display: flex;
      overflow: hidden;
      background: var(--pg-sb-canvas-bg, linear-gradient(180deg, #FFFFFF 0%, #FBFAF7 100%));
      border: 1px solid var(--pg-sb-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-sb-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-sb-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 34px -8px rgba(23, 23, 23, 0.13));
      user-select: none;
      -webkit-user-select: none;
    }

    .viewport[data-accent="amber"] {
      --sb-acc: #FF6B4A;
      --sb-acc-soft: rgba(255, 107, 74, 0.13);
      --sb-acc-glow: rgba(255, 107, 74, 0.28);
    }

    .viewport[data-accent="ink"] {
      --sb-acc: var(--pg-c-ink, #171717);
      --sb-acc-soft: var(--pg-sb-ink-soft, rgba(23, 23, 23, 0.08));
      --sb-acc-glow: var(--pg-sb-ink-glow, rgba(23, 23, 23, 0.2));
    }

    /* Left Collapsible Sidebar Panel */
    .sidebar {
      position: relative;
      width: var(--sb-w, 144px);
      flex-shrink: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: var(--pg-sb-rail-bg, linear-gradient(180deg, #F5F4F0 0%, #EFECE6 100%));
      border-right: 1px solid var(--pg-sb-divider, rgba(23, 23, 23, 0.08));
      box-shadow: inset 0 1px 0 var(--pg-sb-rail-spec, rgba(255, 255, 255, 0.78));
      transition: width 360ms cubic-bezier(0.34, 1.36, 0.64, 1);
      overflow: visible;
      z-index: 3;
    }

    .viewport[data-dragging="true"] .sidebar {
      transition: none;
    }

    /* Sidebar Top Header */
    .side-head {
      position: relative;
      height: 40px;
      flex-shrink: 0;
      border-bottom: 1px solid var(--pg-sb-divider, rgba(23, 23, 23, 0.065));
    }

    .brand {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
      gap: 7px;
      overflow: hidden;
      pointer-events: none;
      opacity: var(--label-op, 1);
      transition: opacity 160ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .viewport[data-collapsed="true"] .brand {
      opacity: 0;
      transform: translateY(-50%) translateX(-8px);
    }

    .brand-mark {
      width: 18px;
      height: 18px;
      border-radius: 5px;
      flex-shrink: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px;
      padding: 3.5px;
      background: var(--pg-sb-mark-bg, #171717);
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.16);
    }

    .bm-sq {
      border-radius: 1px;
      background: var(--pg-sb-mark-fg, #FAFAF8);
    }

    .bm-sq.hi {
      background: var(--sb-acc);
    }

    .brand-name {
      font-size: 0.725rem;
      font-weight: 650;
      letter-spacing: -0.015em;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
    }

    /* Minimal Collapse / Expand Button (Smoothly centers in 52px rail) */
    .collapse-btn {
      position: absolute;
      right: 9px;
      top: 50%;
      transform: translateY(-50%);
      appearance: none;
      font: inherit;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 7px;
      border: 1px solid var(--pg-sb-btn-border, rgba(23, 23, 23, 0.085));
      background: var(--pg-sb-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #F4F3EF 100%));
      color: var(--pg-c-muted, #666666);
      display: grid;
      place-items: center;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 0 var(--pg-sb-btn-spec, rgba(255, 255, 255, 0.92)),
        0 1px 2px rgba(23, 23, 23, 0.06);
      transition:
        right 320ms cubic-bezier(0.34, 1.36, 0.64, 1),
        transform 140ms cubic-bezier(0.34, 1.38, 0.64, 1),
        color 160ms ease,
        border-color 160ms ease;
    }

    .viewport[data-collapsed="true"] .collapse-btn {
      right: 14px;
    }

    .collapse-btn:hover {
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .collapse-btn:active {
      transform: translateY(-50%) scale(0.92);
    }

    .collapse-btn:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.42);
    }

    .collapse-ico {
      display: block;
      transition: transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .viewport[data-collapsed="true"] .collapse-ico {
      transform: scaleX(-1);
    }

    /* Navigation List with Shared Vertical Spring Active Pill */
    .nav-list {
      position: relative;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
    }

    .nav-indicator {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 8px;
      height: 30px;
      border-radius: 8px;
      background: var(--pg-sb-active-bg, #FFFFFF);
      border: 1px solid var(--pg-sb-active-border, rgba(23, 23, 23, 0.075));
      box-shadow:
        inset 0 1px 0 var(--pg-sb-active-spec, rgba(255, 255, 255, 0.94)),
        var(--pg-sb-active-shadow, 0 1px 3px rgba(23, 23, 23, 0.06));
      transform: translate3d(0, calc(var(--active-idx, 0) * 33px), 0);
      transition: transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1);
      pointer-events: none;
      z-index: 0;
    }

    .nav-indicator::before {
      content: "";
      position: absolute;
      left: -1px;
      top: 7px;
      bottom: 7px;
      width: 2.5px;
      border-radius: 99px;
      background: var(--sb-acc);
      box-shadow: 0 0 8px var(--sb-acc-glow);
    }

    .nav-item {
      position: relative;
      z-index: 1;
      appearance: none;
      font: inherit;
      width: 100%;
      height: 30px;
      padding: 0 8px 0 9px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--pg-c-muted, #6B6B6B);
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      outline: none;
      text-align: left;
      transition: color 160ms ease, background 150ms ease;
    }

    .nav-item:hover {
      color: var(--pg-c-ink, #171717);
    }

    .nav-item[aria-current="page"] {
      color: var(--pg-c-ink, #171717);
    }

    .nav-item:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.38);
    }

    .nav-ico {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      transition: color 180ms ease, transform 180ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .nav-item[aria-current="page"] .nav-ico {
      color: var(--sb-acc);
    }

    .nav-item:active .nav-ico {
      transform: scale(0.9);
    }

    .nav-label-wrap {
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }

    .nav-label {
      display: block;
      font-size: 0.71875rem;
      font-weight: 550;
      letter-spacing: -0.005em;
      white-space: nowrap;
      opacity: var(--label-op, 1);
      transform: translateX(0);
      transition: opacity 150ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .viewport[data-collapsed="true"] .nav-label {
      opacity: 0;
      transform: translateX(-6px);
    }

    /* Frosted Floating Tooltip (Collapsed Rail Mode Only) */
    .nav-tip {
      position: absolute;
      left: calc(100% + 14px);
      top: 50%;
      transform: translateY(-50%) translateX(-5px) scale(0.96);
      padding: 4px 9px;
      border-radius: 7px;
      font-size: 0.6875rem;
      font-weight: 550;
      letter-spacing: 0.01em;
      white-space: nowrap;
      color: var(--pg-sb-tip-fg, #171717);
      background: var(--pg-sb-tip-bg, rgba(255, 255, 255, 0.88));
      border: 1px solid var(--pg-sb-tip-border, rgba(23, 23, 23, 0.1));
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow:
        inset 0 1px 0 var(--pg-sb-tip-spec, rgba(255, 255, 255, 0.92)),
        0 6px 16px -4px rgba(23, 23, 23, 0.16);
      opacity: 0;
      pointer-events: none;
      z-index: 20;
      transition:
        opacity 150ms ease,
        transform 200ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .viewport[data-collapsed="true"][data-dragging="false"] .nav-item:hover .nav-tip,
    .viewport[data-collapsed="true"][data-dragging="false"] .nav-item:focus-visible .nav-tip {
      opacity: 1;
      transform: translateY(-50%) translateX(0) scale(1);
    }

    /* Right-Edge Interactive Vertical Drag Handle */
    .resizer {
      position: absolute;
      top: 0;
      bottom: 0;
      right: -6px;
      width: 12px;
      z-index: 10;
      cursor: col-resize;
      touch-action: none;
      display: flex;
      align-items: center;
      justify-content: center;
      outline: none;
    }

    .resizer-seam {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 1.5px;
      margin-left: -0.75px;
      background: var(--sb-acc);
      opacity: 0;
      transition: opacity 160ms ease;
      pointer-events: none;
    }

    .resizer:hover .resizer-seam,
    .resizer:focus-visible .resizer-seam,
    .viewport[data-dragging="true"] .resizer-seam {
      opacity: 0.72;
    }

    .grip-pill {
      position: relative;
      width: 4px;
      height: 26px;
      border-radius: 99px;
      background: var(--pg-sb-grip-bg, rgba(23, 23, 23, 0.2));
      border: 1px solid var(--pg-sb-grip-border, rgba(255, 255, 255, 0.7));
      opacity: 0;
      transform: scaleY(0.85);
      transition:
        opacity 180ms ease,
        height 220ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 180ms ease,
        transform 180ms ease;
      pointer-events: none;
    }

    .viewport[data-handle="true"] .grip-pill {
      opacity: 0.62;
      transform: scaleY(1);
    }

    .resizer:hover .grip-pill,
    .resizer:focus-visible .grip-pill,
    .viewport[data-dragging="true"] .grip-pill {
      opacity: 1;
      height: 36px;
      transform: scaleY(1);
      background: var(--sb-acc);
      border-color: transparent;
      box-shadow: 0 0 8px var(--sb-acc-glow);
    }

    /* Right Seamless Main Canvas */
    .main-canvas {
      flex: 1;
      min-width: 0;
      height: 100%;
      padding: 11px 14px 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow: hidden;
    }

    .canvas-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .crumb {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.6875rem;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .crumb-root {
      color: var(--pg-c-muted, #8A8A8A);
    }

    .crumb-sep {
      color: var(--pg-c-muted, #B0B0B0);
    }

    .crumb-cur {
      font-weight: 600;
      color: var(--pg-c-ink, #171717);
    }

    .width-badge {
      flex-shrink: 0;
      padding: 2px 6px;
      border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.03em;
      color: var(--pg-c-muted, #737373);
      background: var(--pg-sb-chip-bg, rgba(23, 23, 23, 0.05));
      border: 1px solid var(--pg-sb-divider, rgba(23, 23, 23, 0.06));
      transition: color 160ms ease, border-color 160ms ease;
    }

    .viewport[data-dragging="true"] .width-badge {
      color: var(--sb-acc);
      border-color: var(--sb-acc-glow);
    }

    /* Mini KPI Tiles Inside Main Canvas */
    .tile-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }

    .mini-tile {
      padding: 9px 10px;
      border-radius: 10px;
      background: var(--pg-sb-tile-bg, #F8F7F4);
      border: 1px solid var(--pg-sb-divider, rgba(23, 23, 23, 0.065));
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .tile-k {
      font-size: 0.59375rem;
      color: var(--pg-c-muted, #7A7A7A);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tile-v {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.9375rem;
      font-weight: 650;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-ink, #171717);
    }

    /* Subtle Activity Rows Inside Main Canvas */
    .rows {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: auto;
    }

    .row-item {
      height: 30px;
      padding: 0 9px;
      border-radius: 8px;
      background: var(--pg-sb-tile-bg, #F8F7F4);
      border: 1px solid var(--pg-sb-divider, rgba(23, 23, 23, 0.055));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .row-left {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .row-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--sb-acc);
      opacity: 0.85;
    }

    .row-dot.muted {
      background: var(--pg-c-muted, #9E9E9E);
      opacity: 0.55;
    }

    .row-text {
      font-size: 0.65625rem;
      color: var(--pg-c-ink-soft, #404040);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .row-bar {
      width: 24px;
      height: 4px;
      border-radius: 99px;
      flex-shrink: 0;
      background: var(--pg-sb-bar, rgba(23, 23, 23, 0.1));
    }

    @media (prefers-reduced-motion: reduce) {
      .sidebar,
      .brand,
      .collapse-btn,
      .collapse-ico,
      .nav-indicator,
      .nav-label,
      .nav-tip,
      .grip-pill,
      .resizer-seam {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="viewport" part="viewport" data-collapsed="false" data-dragging="false" data-handle="true" data-accent="amber">
    <aside class="sidebar" part="sidebar" aria-label="Workspace navigation">
      <div class="side-head">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">
            <span class="bm-sq"></span>
            <span class="bm-sq hi"></span>
            <span class="bm-sq"></span>
            <span class="bm-sq"></span>
          </span>
          <span class="brand-name">Workspace</span>
        </div>

        <button type="button" class="collapse-btn" aria-label="Collapse sidebar" aria-expanded="true">
          <svg class="collapse-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2.5"/>
            <line x1="9" y1="4" x2="9" y2="20"/>
            <polyline points="15 9.5 12.5 12 15 14.5"/>
          </svg>
        </button>
      </div>

      <nav class="nav-list">
        <span class="nav-indicator" aria-hidden="true"></span>
        ${NAV_ITEMS.map((item, idx) => `
          <button
            type="button"
            class="nav-item"
            data-item="${item.id}"
            data-idx="${idx}"
            aria-current="${idx === 0 ? 'page' : 'false'}"
          >
            <span class="nav-ico" aria-hidden="true">${item.icon}</span>
            <span class="nav-label-wrap"><span class="nav-label">${item.id}</span></span>
            <span class="nav-tip" role="tooltip">${item.id}</span>
          </button>
        `).join('')}
      </nav>

      <div
        class="resizer drag-handle"
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        aria-valuemin="52"
        aria-valuemax="176"
        aria-valuenow="144"
      >
        <span class="resizer-seam" aria-hidden="true"></span>
        <span class="grip-pill" aria-hidden="true"></span>
      </div>
    </aside>

    <section class="main-canvas" part="canvas" aria-live="polite">
      <div class="canvas-head">
        <div class="crumb">
          <span class="crumb-root">Workspace</span>
          <span class="crumb-sep" aria-hidden="true">/</span>
          <span class="crumb-cur">Overview</span>
        </div>
        <span class="width-badge">144px</span>
      </div>

      <div class="tile-grid">
        <div class="mini-tile">
          <span class="tile-k tile-k-a">Active Agents</span>
          <span class="tile-v tile-v-a">12</span>
        </div>
        <div class="mini-tile">
          <span class="tile-k tile-k-b">Success Rate</span>
          <span class="tile-v tile-v-b">99.4%</span>
        </div>
      </div>

      <div class="rows">
        <div class="row-item">
          <span class="row-left">
            <span class="row-dot" aria-hidden="true"></span>
            <span class="row-text row-text-a">Deploy worker-04</span>
          </span>
          <span class="row-bar" aria-hidden="true"></span>
        </div>
        <div class="row-item">
          <span class="row-left">
            <span class="row-dot muted" aria-hidden="true"></span>
            <span class="row-text row-text-b">Index vector cache</span>
          </span>
          <span class="row-bar" aria-hidden="true"></span>
        </div>
      </div>
    </section>
  </div>
`;

export class PgDraggableSpringSidebar extends HTMLElement {
  static observedAttributes = ['collapsed', 'show-handle', 'active', 'accent'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._viewport = this.shadowRoot.querySelector('.viewport');
    this._sidebar = this.shadowRoot.querySelector('.sidebar');
    this._collapseBtn = this.shadowRoot.querySelector('.collapse-btn');
    this._navList = this.shadowRoot.querySelector('.nav-list');
    this._navBtns = Array.from(this.shadowRoot.querySelectorAll('.nav-item'));
    this._resizer = this.shadowRoot.querySelector('.resizer');
    this._crumbCur = this.shadowRoot.querySelector('.crumb-cur');
    this._widthBadge = this.shadowRoot.querySelector('.width-badge');
    this._tileKA = this.shadowRoot.querySelector('.tile-k-a');
    this._tileVA = this.shadowRoot.querySelector('.tile-v-a');
    this._tileKB = this.shadowRoot.querySelector('.tile-k-b');
    this._tileVB = this.shadowRoot.querySelector('.tile-v-b');
    this._rowA = this.shadowRoot.querySelector('.row-text-a');
    this._rowB = this.shadowRoot.querySelector('.row-text-b');

    this._collapsed = false;
    this._showHandle = true;
    this._active = 'Overview';
    this._accent = 'Amber';
    this._width = EXPANDED_W;
    this._dragging = false;
    this._dragStartX = 0;
    this._dragStartW = EXPANDED_W;
    this._dragScale = 1;

    this._onToggleClick = this._onToggleClick.bind(this);
    this._onNavClick = this._onNavClick.bind(this);
    this._onResizerDown = this._onResizerDown.bind(this);
    this._onResizerMove = this._onResizerMove.bind(this);
    this._onResizerUp = this._onResizerUp.bind(this);
    this._onResizerKeyDown = this._onResizerKeyDown.bind(this);
  }

  connectedCallback() {
    this._collapseBtn.addEventListener('click', this._onToggleClick);
    for (const btn of this._navBtns) {
      btn.addEventListener('click', this._onNavClick);
    }
    this._resizer.addEventListener('pointerdown', this._onResizerDown);
    this._resizer.addEventListener('pointermove', this._onResizerMove);
    this._resizer.addEventListener('pointerup', this._onResizerUp);
    this._resizer.addEventListener('pointercancel', this._onResizerUp);
    this._resizer.addEventListener('keydown', this._onResizerKeyDown);

    this._syncFromAttributes();
  }

  disconnectedCallback() {
    this._collapseBtn.removeEventListener('click', this._onToggleClick);
    for (const btn of this._navBtns) {
      btn.removeEventListener('click', this._onNavClick);
    }
    this._resizer.removeEventListener('pointerdown', this._onResizerDown);
    this._resizer.removeEventListener('pointermove', this._onResizerMove);
    this._resizer.removeEventListener('pointerup', this._onResizerUp);
    this._resizer.removeEventListener('pointercancel', this._onResizerUp);
    this._resizer.removeEventListener('keydown', this._onResizerKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'collapsed') {
      this._setCollapsed(newVal === 'true', false);
    } else if (name === 'show-handle') {
      this._showHandle = newVal !== 'false';
      this._viewport.dataset.handle = this._showHandle ? 'true' : 'false';
    } else if (name === 'active') {
      this._setActive(newVal, false);
    } else if (name === 'accent') {
      this._accent = ACCENT_MAP[newVal] ? newVal : 'Amber';
      this._viewport.dataset.accent = ACCENT_MAP[this._accent];
    }
  }

  reset() {
    this._dragging = false;
    this._viewport.dataset.dragging = 'false';
    this._syncFromAttributes();
  }

  _syncFromAttributes() {
    this._collapsed = this.getAttribute('collapsed') === 'true';
    this._showHandle = this.getAttribute('show-handle') !== 'false';
    const act = this.getAttribute('active');
    this._active = NAV_ITEMS.some((n) => n.id === act) ? act : 'Overview';
    const acc = this.getAttribute('accent');
    this._accent = ACCENT_MAP[acc] ? acc : 'Amber';

    this._viewport.dataset.handle = this._showHandle ? 'true' : 'false';
    this._viewport.dataset.accent = ACCENT_MAP[this._accent];
    this._setCollapsed(this._collapsed, false);
    this._setActive(this._active, false);
  }

  _applyWidth(w) {
    this._width = w;
    this._sidebar.style.setProperty('--sb-w', `${w.toFixed(1)}px`);
    this._widthBadge.textContent = `${Math.round(w)}px`;
    this._resizer.setAttribute('aria-valuenow', String(Math.round(w)));

    // Smooth real-time label fade across drag zone (72px -> 114px)
    const op = Math.min(1, Math.max(0, (w - 72) / 42));
    this._sidebar.style.setProperty('--label-op', op.toFixed(3));
  }

  _setCollapsed(collapsed, emit) {
    this._collapsed = Boolean(collapsed);
    this._viewport.dataset.collapsed = this._collapsed ? 'true' : 'false';
    this._collapseBtn.setAttribute('aria-expanded', this._collapsed ? 'false' : 'true');
    this._collapseBtn.setAttribute('aria-label', this._collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    const targetW = this._collapsed ? COLLAPSED_W : EXPANDED_W;
    this._applyWidth(targetW);

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-sidebar-toggle', {
        bubbles: true,
        composed: true,
        detail: { collapsed: this._collapsed, width: targetW }
      }));
    }
  }

  _setActive(itemId, emit) {
    const idx = NAV_ITEMS.findIndex((n) => n.id === itemId);
    const safeIdx = idx >= 0 ? idx : 0;
    const item = NAV_ITEMS[safeIdx];
    this._active = item.id;

    this._navList.style.setProperty('--active-idx', String(safeIdx));
    for (const btn of this._navBtns) {
      btn.setAttribute('aria-current', btn.dataset.item === item.id ? 'page' : 'false');
    }

    this._crumbCur.textContent = item.id;
    this._tileKA.textContent = item.metricA.label;
    this._tileVA.textContent = item.metricA.value;
    this._tileKB.textContent = item.metricB.label;
    this._tileVB.textContent = item.metricB.value;
    this._rowA.textContent = item.rows[0];
    this._rowB.textContent = item.rows[1];

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-sidebar-select', {
        bubbles: true,
        composed: true,
        detail: { item: item.id }
      }));
    }
  }

  _onToggleClick() {
    this._setCollapsed(!this._collapsed, true);
  }

  _onNavClick(e) {
    const id = e.currentTarget.dataset.item;
    if (!id || id === this._active) return;
    this._setActive(id, true);
  }

  _onResizerDown(e) {
    e.preventDefault();
    const rect = this._viewport.getBoundingClientRect();
    const natW = this._viewport.offsetWidth || 368;
    this._dragScale = rect.width ? rect.width / natW : 1;
    this._dragging = true;
    this._dragStartX = e.clientX;
    this._dragStartW = this._width;
    this._viewport.dataset.dragging = 'true';

    if (this._resizer.setPointerCapture) {
      try { this._resizer.setPointerCapture(e.pointerId); } catch {}
    }
  }

  _onResizerMove(e) {
    if (!this._dragging) return;
    const dx = (e.clientX - this._dragStartX) / (this._dragScale || 1);
    const raw = this._dragStartW + dx;
    const clamped = Math.min(MAX_DRAG_W, Math.max(MIN_DRAG_W, raw));
    const isNowCollapsed = clamped < SNAP_THRESHOLD;
    this._viewport.dataset.collapsed = isNowCollapsed ? 'true' : 'false';
    this._applyWidth(clamped);
  }

  _onResizerUp(e) {
    if (!this._dragging) return;
    this._dragging = false;
    this._viewport.dataset.dragging = 'false';

    if (this._resizer.releasePointerCapture) {
      try { this._resizer.releasePointerCapture(e.pointerId); } catch {}
    }

    const shouldCollapse = this._width < SNAP_THRESHOLD;
    this._setCollapsed(shouldCollapse, true);
  }

  _onResizerKeyDown(e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this._setCollapsed(true, true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this._setCollapsed(false, true);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._setCollapsed(!this._collapsed, true);
    }
  }
}

if (!customElements.get('pg-draggable-spring-sidebar')) {
  customElements.define('pg-draggable-spring-sidebar', PgDraggableSpringSidebar);
}
