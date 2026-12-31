const TABS = [
  {
    id: 'figma',
    label: 'Figma',
    index: 0,
    accent: '#0EA5E9',
    bright: '#38BDF8',
    rgb: '14, 165, 233',
    brightRgb: '56, 189, 248',
    glowX: '18%'
  },
  {
    id: 'claude',
    label: 'Claude',
    index: 1,
    accent: '#D97757',
    bright: '#F09678',
    rgb: '217, 119, 87',
    brightRgb: '240, 150, 120',
    glowX: '50%'
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    index: 2,
    accent: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153',
    glowX: '82%'
  }
];

const TAB_BY_ID = new Map(TABS.map((t) => [t.id, t]));
const DEFAULT_TAB = 'figma';
const FALLBACK_HEIGHTS = {
  figma: 150,
  claude: 192,
  chatgpt: 192
};

function parseBoolAttr(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  const normalized = String(raw).trim().toLowerCase();
  if (normalized === 'false' || normalized === '0' || normalized === 'off' || normalized === 'no') {
    return false;
  }
  return true;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 336px;
      max-width: 100%;
      box-sizing: border-box;
      background: transparent;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      -webkit-font-smoothing: antialiased;
      user-select: none;
      interpolate-size: allow-keywords;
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
      width: 336px;
      max-width: 100%;
      height: 286px;
      margin: 0 auto;
      padding-bottom: 22px;
      background: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      --active-idx: 0;
      --accent: #0EA5E9;
      --accent-bright: #38BDF8;
      --accent-rgb: 14, 165, 233;
      --accent-bright-rgb: 56, 189, 248;
      --glow-x: 18%;
    }

    .dock-wrap {
      position: relative;
      width: 308px;
      max-width: 100%;
    }

    /* External ambient floor glow pool beneath the smoked glass dock (strictly monochrome) */
    .dock-aura {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: -15px;
      height: 32px;
      border-radius: 50%;
      pointer-events: none;
      filter: blur(16px);
      transition: opacity 320ms ease;
    }

    .dock-aura-layer {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      opacity: 0;
      transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .dock-aura-layer[data-hue="figma"] {
      background: radial-gradient(ellipse 68% 90% at 22% 50%, rgba(14, 165, 233, 0.62) 0%, rgba(14, 165, 233, 0.16) 56%, transparent 82%);
    }

    .dock-aura-layer[data-hue="claude"] {
      background: radial-gradient(ellipse 68% 90% at 50% 50%, rgba(217, 119, 87, 0.62) 0%, rgba(217, 119, 87, 0.16) 56%, transparent 82%);
    }

    .dock-aura-layer[data-hue="chatgpt"] {
      background: radial-gradient(ellipse 68% 90% at 78% 50%, rgba(16, 185, 129, 0.62) 0%, rgba(16, 185, 129, 0.16) 56%, transparent 82%);
    }

    .stage[data-expanded="true"][data-tab="figma"] .dock-aura-layer[data-hue="figma"],
    .stage[data-expanded="true"][data-tab="claude"] .dock-aura-layer[data-hue="claude"],
    .stage[data-expanded="true"][data-tab="chatgpt"] .dock-aura-layer[data-hue="chatgpt"] {
      opacity: 1;
    }

    .stage[data-expanded="false"] .dock-aura {
      opacity: 0.28;
    }

    .stage[data-expanded="false"][data-tab="figma"] .dock-aura-layer[data-hue="figma"],
    .stage[data-expanded="false"][data-tab="claude"] .dock-aura-layer[data-hue="claude"],
    .stage[data-expanded="false"][data-tab="chatgpt"] .dock-aura-layer[data-hue="chatgpt"] {
      opacity: 0.85;
    }

    /* Monolithic 308px Smoked Frosted Glass Chassis (consistent dark luxury on light & dark themes) */
    .dock {
      position: relative;
      width: 308px;
      max-width: 100%;
      border-radius: 22px;
      background: linear-gradient(
        176deg,
        rgba(32, 33, 39, 0.94) 0%,
        rgba(18, 19, 24, 0.96) 52%,
        rgba(11, 12, 16, 0.985) 100%
      );
      -webkit-backdrop-filter: blur(22px) saturate(165%);
      backdrop-filter: blur(22px) saturate(165%);
      border: 1px solid rgba(255, 255, 255, 0.13);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(255, 255, 255, 0.05),
        0 22px 42px -16px rgba(0, 0, 0, 0.64),
        0 6px 18px -6px rgba(0, 0, 0, 0.34);
      overflow: hidden;
      isolation: isolate;
      transition: border-color 320ms ease, box-shadow 360ms ease;
    }

    /* Subtle top frosted acrylic optical sheen */
    .dock-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.085) 0%,
        rgba(255, 255, 255, 0.018) 22%,
        transparent 48%,
        rgba(255, 255, 255, 0.02) 100%
      );
      pointer-events: none;
      z-index: 4;
    }

    /* Strictly monochrome internal subsurface bottom light mist (crossfades per workspace) */
    .subsurface-glow {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 1;
      transition: opacity 320ms ease;
    }

    .stage[data-expanded="false"] .subsurface-glow {
      opacity: 0.35;
    }

    .sub-layer {
      position: absolute;
      inset: 0;
      opacity: 0;
      transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sub-layer[data-hue="figma"] {
      background:
        radial-gradient(210px 115px at 20% 102%, rgba(14, 165, 233, 0.36) 0%, rgba(14, 165, 233, 0.11) 52%, transparent 78%),
        linear-gradient(0deg, rgba(56, 189, 248, 0.14) 0%, transparent 24%);
    }

    .sub-layer[data-hue="claude"] {
      background:
        radial-gradient(210px 115px at 50% 102%, rgba(217, 119, 87, 0.36) 0%, rgba(217, 119, 87, 0.11) 52%, transparent 78%),
        linear-gradient(0deg, rgba(240, 150, 120, 0.14) 0%, transparent 24%);
    }

    .sub-layer[data-hue="chatgpt"] {
      background:
        radial-gradient(210px 115px at 80% 102%, rgba(16, 185, 129, 0.36) 0%, rgba(16, 185, 129, 0.11) 52%, transparent 78%),
        linear-gradient(0deg, rgba(52, 211, 153, 0.14) 0%, transparent 24%);
    }

    .stage[data-tab="figma"] .sub-layer[data-hue="figma"],
    .stage[data-tab="claude"] .sub-layer[data-hue="claude"],
    .stage[data-tab="chatgpt"] .sub-layer[data-hue="chatgpt"] {
      opacity: 1;
    }

    /* Monochrome bottom rim specular highlight line */
    .bottom-rim {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1.5px;
      pointer-events: none;
      z-index: 5;
      background: radial-gradient(
        68% 120% at var(--glow-x, 18%) 50%,
        rgba(var(--accent-bright-rgb, 56, 189, 248), 0.72) 0%,
        rgba(var(--accent-rgb, 14, 165, 233), 0.24) 48%,
        transparent 80%
      );
      transition: opacity 280ms ease;
    }

    .stage[data-expanded="false"] .bottom-rim {
      opacity: 0.32;
    }

    /* Fluid Height-Morphing Workspace Tray Viewport */
    .tray-viewport {
      position: relative;
      z-index: 2;
      width: 100%;
      height: auto;
      overflow: hidden;
      opacity: 1;
      transition:
        height 420ms cubic-bezier(0.26, 1.12, 0.34, 1),
        opacity 240ms ease;
      will-change: height, opacity;
    }

    .tray-viewport.no-transition {
      transition: none !important;
    }

    .stage[data-expanded="false"] .tray-viewport {
      opacity: 0;
      pointer-events: none;
    }

    .tray-stage {
      position: relative;
      width: 100%;
    }

    /* Workspace Panels (stacked for seamless height measurement & directional crossfade) */
    .panel {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      padding: 9px 8px 7px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      opacity: 0;
      pointer-events: none;
      transform: translate3d(0, 5px, 0) scale(0.985);
      transition:
        opacity 230ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .panel.is-enter-left {
      transform: translate3d(-10px, 2px, 0) scale(0.985);
    }

    .panel.is-enter-right {
      transform: translate3d(10px, 2px, 0) scale(0.985);
    }

    .panel.is-active {
      opacity: 1;
      pointer-events: auto;
      transform: translate3d(0, 0, 0) scale(1);
    }

    .panel[data-panel="claude"],
    .panel[data-panel="chatgpt"] {
      padding: 10px 8px 8px;
      gap: 3px;
    }

    /* Workspace List Rows */
    .row {
      position: relative;
      appearance: none;
      font: inherit;
      width: 100%;
      border: 1px solid transparent;
      border-radius: 12px;
      padding: 6px 10px;
      background: transparent;
      color: #F4F4F5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      text-align: left;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition:
        background 170ms ease,
        border-color 170ms ease,
        box-shadow 170ms ease,
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .panel[data-panel="claude"] .row,
    .panel[data-panel="chatgpt"] .row {
      min-height: 41px;
      padding: 9px 10px;
    }

    .row:hover,
    .row:focus-visible {
      background: rgba(255, 255, 255, 0.068);
      border-color: rgba(255, 255, 255, 0.13);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.11);
    }

    .row:focus-visible {
      border-color: rgba(var(--accent-bright-rgb, 56, 189, 248), 0.56);
    }

    .row:active {
      transform: scale(0.985);
    }

    /* Subtle confirmation micro-pulse on row click */
    .row.is-confirmed {
      animation: row-confirm-pulse 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes row-confirm-pulse {
      0% {
        transform: scale(0.982);
        background: rgba(var(--accent-rgb, 14, 165, 233), 0.22);
        border-color: rgba(var(--accent-bright-rgb, 56, 189, 248), 0.52);
      }
      55% {
        transform: scale(1.006);
        background: rgba(var(--accent-rgb, 14, 165, 233), 0.14);
        border-color: rgba(var(--accent-bright-rgb, 56, 189, 248), 0.34);
      }
      100% {
        transform: scale(1);
        background: rgba(255, 255, 255, 0.068);
        border-color: rgba(255, 255, 255, 0.13);
      }
    }

    .row-main {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1 1 auto;
    }

    .row-title-line {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }

    .row-title {
      font-size: 12.5px;
      font-weight: 550;
      letter-spacing: -0.01em;
      line-height: 1.28;
      color: rgba(248, 250, 252, 0.94);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: color 160ms ease;
    }

    .row:hover .row-title,
    .row:focus-visible .row-title {
      color: #FFFFFF;
    }

    /* Tilted top-right arrow gliding in gracefully on hover */
    .row-arrow {
      flex-shrink: 0;
      font-size: 11px;
      line-height: 1;
      color: var(--accent-bright, #38BDF8);
      opacity: 0;
      transform: translate3d(-4px, 3px, 0);
      transition:
        opacity 170ms ease,
        transform 210ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .row:hover .row-arrow,
    .row:focus-visible .row-arrow,
    .row.is-confirmed .row-arrow {
      opacity: 0.95;
      transform: translate3d(0, 0, 0);
    }

    .row-sub {
      font-size: 10.8px;
      font-weight: 450;
      line-height: 1.22;
      color: rgba(161, 161, 170, 0.78);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .row-right {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .row-badge {
      display: inline-flex;
      align-items: center;
      height: 19px;
      padding: 0 7px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 560;
      letter-spacing: 0.01em;
      color: rgba(228, 228, 231, 0.78);
      background: rgba(255, 255, 255, 0.075);
      border: 1px solid rgba(255, 255, 255, 0.09);
      transition:
        color 170ms ease,
        background 170ms ease,
        border-color 170ms ease;
    }

    .row:hover .row-badge,
    .row:focus-visible .row-badge {
      color: #FFFFFF;
      background: rgba(var(--accent-rgb, 14, 165, 233), 0.24);
      border-color: rgba(var(--accent-bright-rgb, 56, 189, 248), 0.42);
    }

    .row-meta {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      color: rgba(161, 161, 170, 0.72);
      transition: color 170ms ease;
    }

    .row:hover .row-meta,
    .row:focus-visible .row-meta {
      color: rgba(228, 228, 231, 0.9);
    }

    /* Hairline glass seam separating expanded tray from persistent bottom rail */
    .rail-divider {
      position: relative;
      z-index: 3;
      height: 1px;
      margin: 0 12px;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.11) 18%,
        rgba(255, 255, 255, 0.11) 82%,
        transparent 100%
      );
      opacity: 1;
      transition: opacity 220ms ease, height 220ms ease;
    }

    .stage[data-expanded="false"] .rail-divider {
      opacity: 0;
      height: 0;
    }

    /* Persistent 3-Item Bottom Switcher Rail */
    .rail {
      position: relative;
      z-index: 3;
      padding: 5px;
      height: 50px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      align-items: center;
    }

    /* Solid Pure-White Spring Capsule Slider (14px radius) */
    .rail-thumb {
      position: absolute;
      top: 5px;
      bottom: 5px;
      left: 5px;
      width: calc((100% - 10px) / 3);
      border-radius: 14px;
      background: linear-gradient(180deg, #FFFFFF 0%, #F4F5F7 100%);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 1),
        0 4px 14px -3px rgba(0, 0, 0, 0.52),
        0 1px 3px rgba(0, 0, 0, 0.28);
      transform: translate3d(calc(var(--active-idx, 0) * 100%), 0, 0) scale(1);
      opacity: 1;
      pointer-events: none;
      z-index: 1;
      transition:
        transform 380ms cubic-bezier(0.28, 1.16, 0.36, 1),
        opacity 220ms ease;
      will-change: transform, opacity;
    }

    .stage[data-expanded="false"] .rail-thumb {
      opacity: 0;
      transform: translate3d(calc(var(--active-idx, 0) * 100%), 0, 0) scale(0.92);
    }

    .tab-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      font: inherit;
      height: 40px;
      border: 0;
      border-radius: 14px;
      padding: 0 8px;
      background: transparent;
      color: rgba(212, 212, 216, 0.68);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      transition: color 220ms ease, transform 160ms ease;
    }

    .tab-btn:hover {
      color: rgba(250, 250, 250, 0.94);
    }

    .tab-btn:active {
      transform: scale(0.97);
    }

    .tab-btn:focus-visible::after {
      content: "";
      position: absolute;
      inset: 2px;
      border-radius: 12px;
      border: 1.5px solid rgba(255, 255, 255, 0.72);
      pointer-events: none;
    }

    .tab-btn.is-active {
      color: #111827;
    }

    .tab-btn.is-active:hover {
      color: #111827;
    }

    .tab-btn.is-active:focus-visible::after {
      border-color: #111827;
    }

    .tab-icon {
      width: 15px;
      height: 15px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: currentColor;
      transition: color 220ms ease, transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
      flex-shrink: 0;
    }

    .tab-btn.is-active .tab-icon {
      color: var(--tab-brand, #0EA5E9);
      transform: scale(1.06);
    }

    .tab-label {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: -0.012em;
      line-height: 1;
    }

    @media (prefers-reduced-motion: reduce) {
      .tray-viewport,
      .panel,
      .rail-thumb,
      .dock-aura,
      .dock-aura-layer,
      .subsurface-glow,
      .sub-layer,
      .bottom-rim,
      .rail-divider,
      .row,
      .row-arrow,
      .row-badge,
      .tab-btn,
      .tab-icon {
        transition: none !important;
      }
      .row.is-confirmed {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage" data-tab="figma" data-expanded="true">
    <div class="dock-wrap" id="dock-wrap">
      <div class="dock-aura" aria-hidden="true">
        <div class="dock-aura-layer" data-hue="figma"></div>
        <div class="dock-aura-layer" data-hue="claude"></div>
        <div class="dock-aura-layer" data-hue="chatgpt"></div>
      </div>

      <section class="dock" id="dock" part="dock" aria-label="AI workspace dock">
        <div class="subsurface-glow" aria-hidden="true">
          <div class="sub-layer" data-hue="figma"></div>
          <div class="sub-layer" data-hue="claude"></div>
          <div class="sub-layer" data-hue="chatgpt"></div>
        </div>
        <div class="dock-sheen" aria-hidden="true"></div>
        <div class="bottom-rim" aria-hidden="true"></div>

        <!-- Fluid Height-Morphing Tray -->
        <div class="tray-viewport" id="tray-viewport" part="tray">
          <div class="tray-stage" id="tray-stage">
            <!-- Panel 0: Figma (3 compact rows, Sky Cyan #0EA5E9) -->
            <div class="panel is-active" id="panel-figma" role="tabpanel" aria-labelledby="tab-figma" data-panel="figma">
              <button type="button" class="row" data-tab="figma" data-title="Landing page" data-meta="Edited 2h ago">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Landing page</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                  <span class="row-sub">Edited 2h ago</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="figma" data-title="Mobile app" data-meta="Prototype · 6 screens" data-badge="Prototype">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Mobile app</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                  <span class="row-sub">Prototype · 6 screens</span>
                </span>
                <span class="row-right">
                  <span class="row-badge">Prototype</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="figma" data-title="Design system" data-meta="142 components" data-badge="Library">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Design system</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                  <span class="row-sub">142 components</span>
                </span>
                <span class="row-right">
                  <span class="row-badge">Library</span>
                </span>
              </button>
            </div>

            <!-- Panel 1: Claude (4 rows, Warm Terracotta Amber #D97757) -->
            <div class="panel" id="panel-claude" role="tabpanel" aria-labelledby="tab-claude" data-panel="claude" hidden>
              <button type="button" class="row" data-tab="claude" data-title="Write release notes" data-badge="Writing" data-meta="06:24">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Write release notes</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-badge">Writing</span>
                  <span class="row-meta">06:24</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="claude" data-title="Audit token contrast" data-badge="Design" data-meta="06:18">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Audit token contrast</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-badge">Design</span>
                  <span class="row-meta">06:18</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="claude" data-title="Review component API" data-badge="Code" data-meta="05:52">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Review component API</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-badge">Code</span>
                  <span class="row-meta">05:52</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="claude" data-title="Summarise research" data-badge="Docs" data-meta="05:10">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Summarise research</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-badge">Docs</span>
                  <span class="row-meta">05:10</span>
                </span>
              </button>
            </div>

            <!-- Panel 2: ChatGPT (4 rows, Emerald Green #10B981) -->
            <div class="panel" id="panel-chatgpt" role="tabpanel" aria-labelledby="tab-chatgpt" data-panel="chatgpt" hidden>
              <button type="button" class="row" data-tab="chatgpt" data-title="Brainstorm brand names" data-meta="May 2026">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Brainstorm brand names</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-meta">May 2026</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="chatgpt" data-title="Draft launch thread" data-meta="May 2026">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Draft launch thread</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-meta">May 2026</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="chatgpt" data-title="Outline pricing tiers" data-meta="Apr 2026">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Outline pricing tiers</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-meta">Apr 2026</span>
                </span>
              </button>

              <button type="button" class="row" data-tab="chatgpt" data-title="Translate onboarding copy" data-meta="Apr 2026">
                <span class="row-main">
                  <span class="row-title-line">
                    <span class="row-title">Translate onboarding copy</span>
                    <span class="row-arrow" aria-hidden="true">&#8599;</span>
                  </span>
                </span>
                <span class="row-right">
                  <span class="row-meta">Apr 2026</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div class="rail-divider" aria-hidden="true"></div>

        <!-- Persistent 3-Item Bottom Switcher Rail -->
        <nav class="rail" id="rail" part="rail" role="tablist" aria-label="Workspace tools">
          <div class="rail-thumb" id="rail-thumb" aria-hidden="true"></div>

          <button
            type="button"
            class="tab-btn is-active"
            id="tab-figma"
            role="tab"
            aria-selected="true"
            aria-expanded="true"
            aria-controls="panel-figma"
            tabindex="0"
            data-tab="figma"
            style="--tab-brand:#0EA5E9"
          >
            <span class="tab-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M9.5 3.5H12V9H9.5C8 9 6.75 7.77 6.75 6.25C6.75 4.73 8 3.5 9.5 3.5Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>
                <path d="M12 3.5H14.5C16 3.5 17.25 4.73 17.25 6.25C17.25 7.77 16 9 14.5 9H12V3.5Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>
                <path d="M9.5 9H12V14.5H9.5C8 14.5 6.75 13.27 6.75 11.75C6.75 10.23 8 9 9.5 9Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>
                <path d="M9.5 14.5H12V17.25C12 18.77 10.77 20 9.25 20C7.87 20 6.75 18.88 6.75 17.5C6.75 15.84 7.98 14.5 9.5 14.5Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>
                <circle cx="14.62" cy="11.75" r="2.62" stroke="currentColor" stroke-width="1.85"/>
              </svg>
            </span>
            <span class="tab-label">Figma</span>
          </button>

          <button
            type="button"
            class="tab-btn"
            id="tab-claude"
            role="tab"
            aria-selected="false"
            aria-expanded="false"
            aria-controls="panel-claude"
            tabindex="-1"
            data-tab="claude"
            style="--tab-brand:#D97757"
          >
            <span class="tab-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M12 3.2V20.8M3.2 12H20.8M5.8 5.8L18.2 18.2M18.2 5.8L5.8 18.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
              </svg>
            </span>
            <span class="tab-label">Claude</span>
          </button>

          <button
            type="button"
            class="tab-btn"
            id="tab-chatgpt"
            role="tab"
            aria-selected="false"
            aria-expanded="false"
            aria-controls="panel-chatgpt"
            tabindex="-1"
            data-tab="chatgpt"
            style="--tab-brand:#10B981"
          >
            <span class="tab-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M12 4.2C14.1 4.2 15.8 5.5 16.4 7.4C18.3 7.8 19.8 9.5 19.8 11.6C19.8 13.1 19 14.5 17.8 15.3C18.1 17.2 17 19.2 15.1 19.8C13.7 20.3 12.1 19.9 11 19C9.5 20.1 7.3 19.9 6 18.5C4.9 17.3 4.6 15.7 5.1 14.3C3.6 13.1 3.3 10.9 4.4 9.2C5.2 8 6.6 7.3 8 7.3C8.5 5.5 10.1 4.2 12 4.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M9.6 10.6L12 9.2L14.4 10.6V13.4L12 14.8L9.6 13.4V10.6Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="tab-label">ChatGPT</span>
          </button>
        </nav>
      </section>
    </div>
  </div>
`;

export class PgMorphingAiWorkspaceDock extends HTMLElement {
  static get observedAttributes() {
    return ['activetab', 'active-tab', 'expanded'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._dockWrap = this.shadowRoot.getElementById('dock-wrap');
    this._viewport = this.shadowRoot.getElementById('tray-viewport');
    this._rail = this.shadowRoot.getElementById('rail');
    this._tabBtns = [...this.shadowRoot.querySelectorAll('.tab-btn')];
    this._panels = new Map(
      [...this.shadowRoot.querySelectorAll('.panel')].map((el) => [el.dataset.panel, el])
    );

    this._activeTab = DEFAULT_TAB;
    this._expanded = true;
    this._hideTimers = new Map();
    this._pulseTimers = new Map();
    this._collapseFinishTimer = 0;

    this._onRailClick = this._onRailClick.bind(this);
    this._onRailKeyDown = this._onRailKeyDown.bind(this);
    this._onTrayClick = this._onTrayClick.bind(this);
    this._onStageKeyDown = this._onStageKeyDown.bind(this);
    this._onOutsidePointerDown = this._onOutsidePointerDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes(true);
    this._applyState({ animate: false, direction: 0 });

    this._rail.addEventListener('click', this._onRailClick);
    this._rail.addEventListener('keydown', this._onRailKeyDown);
    this._viewport.addEventListener('click', this._onTrayClick);
    this._stage.addEventListener('keydown', this._onStageKeyDown);
    document.addEventListener('pointerdown', this._onOutsidePointerDown);
  }

  disconnectedCallback() {
    this._clearTimers();
    this._rail.removeEventListener('click', this._onRailClick);
    this._rail.removeEventListener('keydown', this._onRailKeyDown);
    this._viewport.removeEventListener('click', this._onTrayClick);
    this._stage.removeEventListener('keydown', this._onStageKeyDown);
    document.removeEventListener('pointerdown', this._onOutsidePointerDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (!this.isConnected) return;
    const prevTab = this._activeTab;
    const prevExpanded = this._expanded;
    this._syncFromAttributes(false);
    if (prevTab !== this._activeTab || prevExpanded !== this._expanded) {
      const prevIdx = (TAB_BY_ID.get(prevTab) || TABS[0]).index;
      const nextIdx = (TAB_BY_ID.get(this._activeTab) || TABS[0]).index;
      const dir = nextIdx > prevIdx ? 1 : nextIdx < prevIdx ? -1 : 0;
      this._applyState({ animate: !this._prefersReducedMotion(), direction: dir, prevTab });
    }
  }

  reset() {
    this._clearTimers();
    const prevTab = this._activeTab;
    this._activeTab = DEFAULT_TAB;
    this._expanded = true;
    this._applyState({ animate: !this._prefersReducedMotion(), direction: 0, prevTab });
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _clearTimers() {
    for (const id of this._hideTimers.values()) clearTimeout(id);
    this._hideTimers.clear();
    for (const id of this._pulseTimers.values()) clearTimeout(id);
    this._pulseTimers.clear();
    if (this._collapseFinishTimer) {
      clearTimeout(this._collapseFinishTimer);
      this._collapseFinishTimer = 0;
    }
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _emitDockChange(source) {
    const tab = TAB_BY_ID.get(this._activeTab) || TABS[0];
    this.dispatchEvent(new CustomEvent('pg-dock-change', {
      bubbles: true,
      composed: true,
      detail: {
        activeTab: tab.id,
        expanded: this._expanded,
        accent: tab.accent,
        source
      }
    }));
  }

  _syncFromAttributes(initial) {
    const rawTab = String(
      this.getAttribute('activetab') ||
      this.getAttribute('active-tab') ||
      (initial ? DEFAULT_TAB : this._activeTab)
    ).trim().toLowerCase();

    if (TAB_BY_ID.has(rawTab)) {
      this._activeTab = rawTab;
    } else if (initial) {
      this._activeTab = DEFAULT_TAB;
    }

    if (this.hasAttribute('expanded')) {
      this._expanded = parseBoolAttr(this.getAttribute('expanded'), true);
    } else if (initial) {
      this._expanded = true;
    }
  }

  _measurePanelHeight(tabId) {
    const panel = this._panels.get(tabId);
    if (!panel) return 0;
    const wasHidden = panel.hidden;
    if (wasHidden) {
      panel.hidden = false;
    }
    const h = Math.ceil(panel.offsetHeight || panel.scrollHeight || 0);
    if (wasHidden) {
      panel.hidden = true;
    }
    return h > 0 ? h : (FALLBACK_HEIGHTS[tabId] || 160);
  }

  _applyState({ animate = true, direction = 0, prevTab = null } = {}) {
    const tab = TAB_BY_ID.get(this._activeTab) || TABS[0];

    this._stage.setAttribute('data-tab', tab.id);
    this._stage.setAttribute('data-expanded', String(this._expanded));
    this._stage.style.setProperty('--active-idx', String(tab.index));
    this._stage.style.setProperty('--accent', tab.accent);
    this._stage.style.setProperty('--accent-bright', tab.bright);
    this._stage.style.setProperty('--accent-rgb', tab.rgb);
    this._stage.style.setProperty('--accent-bright-rgb', tab.brightRgb);
    this._stage.style.setProperty('--glow-x', tab.glowX);

    // Sync bottom rail buttons & ARIA
    for (const btn of this._tabBtns) {
      const isCurrent = btn.dataset.tab === tab.id;
      const isLit = isCurrent && this._expanded;
      btn.classList.toggle('is-active', isLit);
      btn.setAttribute('aria-selected', String(isCurrent));
      btn.setAttribute('aria-expanded', String(isLit));
      btn.setAttribute('tabindex', isCurrent ? '0' : '-1');
    }

    if (this._collapseFinishTimer) {
      clearTimeout(this._collapseFinishTimer);
      this._collapseFinishTimer = 0;
    }

    if (!animate) {
      this._viewport.classList.add('no-transition');
    } else {
      this._viewport.classList.remove('no-transition');
    }

    if (!this._expanded) {
      // Smoothly fold tray down into compact bottom rail
      const currentH = this._viewport.getBoundingClientRect().height;
      if (animate && currentH > 0) {
        this._viewport.style.height = `${Math.ceil(currentH)}px`;
        void this._viewport.offsetHeight;
      }
      this._viewport.style.height = '0px';

      for (const [id, panel] of this._panels.entries()) {
        panel.classList.remove('is-active', 'is-enter-left', 'is-enter-right');
        const oldT = this._hideTimers.get(id);
        if (oldT) {
          clearTimeout(oldT);
          this._hideTimers.delete(id);
        }
      }

      const hideAll = () => {
        if (this._expanded) return;
        for (const panel of this._panels.values()) {
          panel.hidden = true;
        }
      };

      if (animate) {
        this._collapseFinishTimer = window.setTimeout(hideAll, 360);
      } else {
        hideAll();
      }
    } else {
      // Expand or fluidly morph height to active panel's exact intrinsic height
      const activePanel = this._panels.get(tab.id);
      const targetHeight = this._measurePanelHeight(tab.id);

      // Cleanly transition out any non-active panel
      for (const [id, panel] of this._panels.entries()) {
        const oldT = this._hideTimers.get(id);
        if (oldT) {
          clearTimeout(oldT);
          this._hideTimers.delete(id);
        }
        if (id === tab.id) continue;

        if (animate && prevTab && id === prevTab && !panel.hidden) {
          panel.classList.remove('is-active', 'is-enter-left', 'is-enter-right');
          panel.classList.add(direction >= 0 ? 'is-enter-left' : 'is-enter-right');
          const hideId = window.setTimeout(() => {
            if (this._activeTab !== id) {
              panel.hidden = true;
              panel.classList.remove('is-enter-left', 'is-enter-right');
            }
            this._hideTimers.delete(id);
          }, 260);
          this._hideTimers.set(id, hideId);
        } else {
          panel.classList.remove('is-active', 'is-enter-left', 'is-enter-right');
          panel.hidden = true;
        }
      }

      if (activePanel) {
        activePanel.hidden = false;
        if (animate && prevTab && prevTab !== tab.id) {
          activePanel.classList.remove('is-active', 'is-enter-left', 'is-enter-right');
          activePanel.classList.add(direction >= 0 ? 'is-enter-right' : 'is-enter-left');
          void activePanel.offsetWidth;
          activePanel.classList.remove('is-enter-left', 'is-enter-right');
          activePanel.classList.add('is-active');
        } else {
          activePanel.classList.remove('is-enter-left', 'is-enter-right');
          activePanel.classList.add('is-active');
        }
      }

      this._viewport.style.height = `${targetHeight}px`;
    }

    if (!animate) {
      void this._viewport.offsetHeight;
      this._viewport.classList.remove('no-transition');
    }
  }

  _selectTab(tabId, source = 'user') {
    if (!TAB_BY_ID.has(tabId)) return;

    // Clicking the already-active tab while expanded smoothly collapses the tray
    if (this._expanded && tabId === this._activeTab && source === 'user') {
      this._setExpanded(false, 'user');
      return;
    }

    const prevTab = this._activeTab;
    const prevExpanded = this._expanded;
    const prevIdx = (TAB_BY_ID.get(prevTab) || TABS[0]).index;
    const nextIdx = (TAB_BY_ID.get(tabId) || TABS[0]).index;
    const dir = nextIdx > prevIdx ? 1 : nextIdx < prevIdx ? -1 : 0;

    this._activeTab = tabId;
    this._expanded = true;
    this._applyState({ animate: !this._prefersReducedMotion(), direction: dir, prevTab });

    if (source === 'user') {
      if (prevTab !== tabId) {
        this._emitParam('activeTab', tabId);
      }
      if (!prevExpanded) {
        this._emitParam('expanded', true);
      }
    }
    this._emitDockChange(source);
  }

  _setExpanded(nextExpanded, source = 'user') {
    const resolved = Boolean(nextExpanded);
    if (this._expanded === resolved) return;
    this._expanded = resolved;
    this._applyState({ animate: !this._prefersReducedMotion(), direction: 0, prevTab: this._activeTab });

    if (source === 'user') {
      this._emitParam('expanded', resolved);
    }
    this._emitDockChange(source);
  }

  _onRailClick(e) {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('.tab-btn')
      : null;
    if (!btn) return;
    const tabId = btn.dataset.tab;
    if (tabId) {
      this._selectTab(tabId, 'user');
    }
  }

  _onRailKeyDown(e) {
    const curIdx = (TAB_BY_ID.get(this._activeTab) || TABS[0]).index;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') {
      nextIdx = (curIdx + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (curIdx - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TABS.length - 1;
    }
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = TABS[nextIdx];
      this._selectTab(target.id, 'user');
      this._tabBtns[nextIdx]?.focus();
    }
  }

  _onStageKeyDown(e) {
    if (e.key === 'Escape' && this._expanded) {
      e.preventDefault();
      this._setExpanded(false, 'user');
      const curIdx = (TAB_BY_ID.get(this._activeTab) || TABS[0]).index;
      this._tabBtns[curIdx]?.focus();
    }
  }

  _onTrayClick(e) {
    const row = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('.row')
      : null;
    if (!row) return;

    // Trigger confirmation micro-pulse
    const oldTimer = this._pulseTimers.get(row);
    if (oldTimer) clearTimeout(oldTimer);
    row.classList.remove('is-confirmed');
    void row.offsetWidth;
    row.classList.add('is-confirmed');
    const timer = window.setTimeout(() => {
      row.classList.remove('is-confirmed');
      this._pulseTimers.delete(row);
    }, 380);
    this._pulseTimers.set(row, timer);

    this.dispatchEvent(new CustomEvent('pg-dock-item-select', {
      bubbles: true,
      composed: true,
      detail: {
        tab: row.dataset.tab || this._activeTab,
        title: row.dataset.title || '',
        badge: row.dataset.badge || '',
        meta: row.dataset.meta || ''
      }
    }));
  }

  _onOutsidePointerDown(e) {
    if (!this._expanded) return;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    // Clicking inside the dock chassis never collapses
    if (path.includes(this._dockWrap)) return;

    // Clicking empty stage margin inside this host collapses immediately
    if (path.includes(this)) {
      this._setExpanded(false, 'user');
      return;
    }

    // Outside host: collapse on blank canvas clicks, while ignoring interactive UI controls/popovers
    const target = e.target;
    if (target && typeof target.closest === 'function') {
      const isInteractiveUi = target.closest(
        'button, input, label, select, textarea, a, [role="switch"], [role="button"], .controls-popover, .detail-sidebar, .detail-header, .topbar'
      );
      if (isInteractiveUi) return;
    }
    this._setExpanded(false, 'user');
  }
}

if (!customElements.get('pg-morphing-ai-workspace-dock')) {
  customElements.define('pg-morphing-ai-workspace-dock', PgMorphingAiWorkspaceDock);
}
