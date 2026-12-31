// Strictly pure monochrome light palettes (zero multi-color gradients)
const HUES = {
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    bright: '#34D399',
    rgb: '16, 185, 129',
    brightRgb: '52, 211, 153',
    checkInk: '#041B12'
  },
  cobalt: {
    id: 'cobalt',
    primary: '#2563EB',
    bright: '#3B82F6',
    rgb: '37, 99, 235',
    brightRgb: '59, 130, 246',
    checkInk: '#FFFFFF'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    bright: '#FBBF24',
    rgb: '245, 158, 11',
    brightRgb: '251, 191, 36',
    checkInk: '#1A1102'
  },
  white: {
    id: 'white',
    primary: '#E4E4E7',
    bright: '#FFFFFF',
    rgb: '228, 228, 231',
    brightRgb: '255, 255, 255',
    checkInk: '#09090B'
  }
};

const STAGES = [
  { step: 1, label: 'Plan', verb: 'Planning' },
  { step: 2, label: 'Build', verb: 'Building' },
  { step: 3, label: 'Test', verb: 'Testing' },
  { step: 4, label: 'Ship', verb: 'Shipping' }
];

function clampStep(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 3;
  return v < 1 ? 1 : v > 4 ? 4 : v;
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
      height: 212px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }

    .panel-wrap {
      position: relative;
      width: 296px;
      height: 164px;
    }

    /* Restrained pure monochrome bottom cast aura */
    .panel-aura {
      position: absolute;
      left: 24px;
      right: 24px;
      bottom: -12px;
      height: 30px;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 50% 50%,
        rgba(var(--hue-bright, 52, 211, 153), 0.44) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), 0.16) 56%,
        transparent 78%
      );
      filter: blur(15px);
      pointer-events: none;
      transition: background 260ms ease;
    }

    /* 296x164px Wide Matte Obsidian Instrument Panel (r=22px) */
    .panel {
      position: relative;
      width: 296px;
      height: 164px;
      padding: 14px 15px 13px;
      border-radius: 22px;
      background:
        repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.006) 0px,
          rgba(255, 255, 255, 0.006) 1px,
          transparent 1px,
          transparent 3px
        ),
        linear-gradient(164deg, #17171B 0%, #0D0D10 56%, #070709 100%);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.21),
        inset 0 -1px 0 rgba(var(--hue-bright, 52, 211, 153), 0.26),
        0 20px 36px -16px rgba(0, 0, 0, 0.82),
        0 8px 24px -10px rgba(var(--hue-rgb, 16, 185, 129), 0.28);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      color: #F4F4F5;
      transition: border-color 240ms ease, box-shadow 260ms ease;
    }

    .panel.is-complete {
      border-color: rgba(var(--hue-bright, 52, 211, 153), 0.48);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(var(--hue-bright, 52, 211, 153), 0.44),
        0 20px 36px -16px rgba(0, 0, 0, 0.82),
        0 10px 28px -8px rgba(var(--hue-rgb, 16, 185, 129), 0.42);
    }

    /* Restrained pure monochrome bottom subsurface bleed */
    .subsurface {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        88% 64% at 50% 108%,
        rgba(var(--hue-bright, 52, 211, 153), 0.26) 0%,
        rgba(var(--hue-rgb, 16, 185, 129), 0.09) 46%,
        transparent 76%
      );
      transition: background 260ms ease;
    }

    /* Celebratory Full-Panel Monochrome Sweep Pulse on Complete */
    .complete-sweep {
      position: absolute;
      inset: 0;
      z-index: 6;
      pointer-events: none;
      background: linear-gradient(
        102deg,
        transparent 18%,
        rgba(var(--hue-bright, 52, 211, 153), 0.36) 46%,
        rgba(var(--hue-bright, 52, 211, 153), 0.14) 56%,
        transparent 80%
      );
      transform: translateX(-120%);
      opacity: 0;
    }

    .panel.is-sweeping .complete-sweep {
      animation: complete-sweep 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes complete-sweep {
      0% { transform: translateX(-115%); opacity: 1; }
      100% { transform: translateX(125%); opacity: 0; }
    }

    /* Top Status Row */
    .top-row {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 20px;
    }

    .title {
      font-size: 12px;
      font-weight: 640;
      letter-spacing: -0.015em;
      color: #F4F4F5;
      white-space: nowrap;
    }

    .stage-status {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 560;
      color: var(--hue-bright-hex, #34D399);
      letter-spacing: -0.01em;
      white-space: nowrap;
      text-shadow: 0 0 10px rgba(var(--hue-bright, 52, 211, 153), 0.45);
      transition: color 220ms ease;
    }

    /* Core 4-Node Luminous Optical Rail */
    .pipeline {
      position: relative;
      z-index: 3;
      width: 100%;
      height: 46px;
    }

    /* 2px Base Recessed Rail connecting exact centers of Node 1..4 */
    .rail-base {
      position: absolute;
      left: 22px;
      right: 22px;
      top: 12px;
      height: 2px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.10);
      box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.8);
      overflow: hidden;
      pointer-events: none;
    }

    /* Spring-animated Luminous Active Track */
    .rail-fill {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 999px;
      background: var(--hue-bright-hex, #34D399);
      box-shadow:
        0 0 8px rgba(var(--hue-bright, 52, 211, 153), 0.85),
        0 0 14px rgba(var(--hue-rgb, 16, 185, 129), 0.55);
      transform-origin: left center;
      transform: scaleX(var(--progress, 0.6667));
      transition:
        transform 380ms cubic-bezier(0.32, 1.24, 0.36, 1),
        background-color 220ms ease,
        box-shadow 220ms ease;
      overflow: hidden;
    }

    /* Subtle Drifting Light Photon Stream moving rightward along lit track */
    .rail-photon {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -35%;
      width: 38%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.92) 55%,
        transparent 100%
      );
      animation: photon-drift 2.2s linear infinite;
    }

    @keyframes photon-drift {
      0% { transform: translateX(0%); opacity: 0; }
      14% { opacity: 0.95; }
      84% { opacity: 0.95; }
      100% { transform: translateX(360%); opacity: 0; }
    }

    /* Outer glow halo matching rail progress (outside overflow:hidden rail-base) */
    .rail-glow {
      position: absolute;
      left: 22px;
      right: 22px;
      top: 10px;
      height: 6px;
      border-radius: 999px;
      background: rgba(var(--hue-bright, 52, 211, 153), 0.42);
      filter: blur(4px);
      transform-origin: left center;
      transform: scaleX(var(--progress, 0.6667));
      transition: transform 380ms cubic-bezier(0.32, 1.24, 0.36, 1), background-color 220ms ease;
      pointer-events: none;
    }

    .nodes {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      width: 100%;
    }

    .node-btn {
      position: relative;
      appearance: none;
      border: 0;
      padding: 0;
      width: 44px;
      background: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    .node-btn:focus-visible .node-circle {
      outline: 2px solid var(--hue-bright-hex, #34D399);
      outline-offset: 2px;
    }

    .node-circle {
      position: relative;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: linear-gradient(180deg, #1E1E24 0%, #101014 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 2px 4px rgba(0, 0, 0, 0.72),
        0 2px 6px rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      transition:
        background 240ms ease,
        border-color 240ms ease,
        box-shadow 260ms ease,
        transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .node-btn:hover .node-circle {
      transform: scale(1.08);
      border-color: rgba(var(--hue-bright, 52, 211, 153), 0.55);
    }

    .node-btn:active .node-circle {
      transform: scale(0.95);
    }

    /* Breathing outer halo for active step */
    .node-pulse {
      position: absolute;
      inset: -5px;
      border-radius: 50%;
      border: 1.5px solid rgba(var(--hue-bright, 52, 211, 153), 0.70);
      opacity: 0;
      pointer-events: none;
    }

    /* Core inner dot (active) / index (pending) / checkmark (done) */
    .node-check {
      width: 13px;
      height: 13px;
      display: none;
      color: var(--check-ink, #041B12);
    }

    .node-core {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--hue-bright-hex, #34D399);
      box-shadow: 0 0 10px rgba(var(--hue-bright, 52, 211, 153), 0.95);
      display: none;
    }

    .node-num {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 660;
      color: rgba(212, 212, 216, 0.44);
      line-height: 1;
    }

    /* Completed node: solid luminous monochrome with crisp checkmark */
    .node-btn[data-state="done"] .node-circle {
      background: radial-gradient(
        circle at 32% 28%,
        var(--hue-bright-hex, #34D399) 0%,
        var(--hue-primary-hex, #10B981) 100%
      );
      border-color: var(--hue-bright-hex, #34D399);
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.42),
        0 0 14px -2px rgba(var(--hue-bright, 52, 211, 153), 0.72);
    }

    .node-btn[data-state="done"] .node-check {
      display: block;
    }

    .node-btn[data-state="done"] .node-num,
    .node-btn[data-state="done"] .node-core {
      display: none;
    }

    /* Active node: dark obsidian core framed by luminous ring + breathing halo */
    .node-btn[data-state="active"] .node-circle {
      background: radial-gradient(
        circle at 50% 50%,
        rgba(var(--hue-rgb, 16, 185, 129), 0.24) 0%,
        #0B0B0E 78%
      );
      border-color: var(--hue-bright-hex, #34D399);
      box-shadow:
        0 0 0 3px rgba(var(--hue-rgb, 16, 185, 129), 0.22),
        0 0 16px -1px rgba(var(--hue-bright, 52, 211, 153), 0.72);
    }

    .node-btn[data-state="active"] .node-core {
      display: block;
    }

    .node-btn[data-state="active"] .node-num,
    .node-btn[data-state="active"] .node-check {
      display: none;
    }

    .node-btn[data-state="active"] .node-pulse {
      animation: node-breathe 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    @keyframes node-breathe {
      0% { transform: scale(0.88); opacity: 0.85; }
      75% { transform: scale(1.26); opacity: 0; }
      100% { transform: scale(1.26); opacity: 0; }
    }

    /* Completion celebratory pop */
    .panel.is-sweeping .node-btn[data-state="done"] .node-circle {
      animation: node-pop 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes node-pop {
      0% { transform: scale(1); }
      45% { transform: scale(1.16); }
      100% { transform: scale(1); }
    }

    .node-label {
      font-size: 10.5px;
      font-weight: 560;
      letter-spacing: 0.01em;
      color: rgba(212, 212, 216, 0.44);
      line-height: 1;
      transition: color 200ms ease;
    }

    .node-btn[data-state="done"] .node-label {
      color: rgba(244, 244, 245, 0.82);
    }

    .node-btn[data-state="active"] .node-label {
      color: #FFFFFF;
      font-weight: 650;
    }

    /* Bottom Dark-Glass Action Row */
    .actions {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 30px;
    }

    .glass-btn {
      appearance: none;
      height: 30px;
      padding: 0 12px;
      border-radius: 10px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.068) 0%, rgba(255, 255, 255, 0.022) 100%);
      border: 1px solid rgba(255, 255, 255, 0.10);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
      color: rgba(244, 244, 245, 0.84);
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      cursor: pointer;
      outline: none;
      transition:
        background-color 180ms ease,
        border-color 180ms ease,
        color 180ms ease,
        box-shadow 200ms ease,
        transform 140ms ease,
        opacity 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .glass-btn:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.105);
      border-color: rgba(255, 255, 255, 0.20);
      color: #FFFFFF;
    }

    .glass-btn:active:not(:disabled) {
      transform: scale(0.96);
    }

    .glass-btn:disabled {
      opacity: 0.34;
      cursor: not-allowed;
    }

    .glass-btn:focus-visible {
      outline: 1.5px solid var(--hue-bright-hex, #34D399);
      outline-offset: 1px;
    }

    .glass-btn.is-primary {
      background:
        radial-gradient(
          92% 90% at 50% 104%,
          rgba(var(--hue-bright, 52, 211, 153), 0.28) 0%,
          rgba(var(--hue-rgb, 16, 185, 129), 0.10) 62%,
          transparent 100%
        ),
        rgba(var(--hue-rgb, 16, 185, 129), 0.11);
      border-color: rgba(var(--hue-bright, 52, 211, 153), 0.56);
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        0 0 14px -5px rgba(var(--hue-bright, 52, 211, 153), 0.55);
    }

    .glass-btn.is-primary:hover:not(:disabled) {
      border-color: var(--hue-bright-hex, #34D399);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 0 18px -4px rgba(var(--hue-bright, 52, 211, 153), 0.72);
    }

    /* Bottom 4 Pure Monochrome Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-lsp-dots-bg, rgba(16, 16, 18, 0.065));
      border: 1px solid var(--pg-lsp-dots-border, rgba(23, 23, 23, 0.085));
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
        0 0 0 1px rgba(0, 0, 0, 0.20);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.18);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-lsp-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #10B981),
        0 0 10px var(--dot-c, #10B981);
    }

    .hue-dot[data-hue="white"] {
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.9),
        0 0 0 1px rgba(0, 0, 0, 0.28);
    }

    .hue-dot[data-hue="white"].is-active {
      box-shadow:
        0 0 0 2px var(--pg-lsp-dot-gap, #F3F2EF),
        0 0 0 3.6px #A1A1AA,
        0 0 10px rgba(255, 255, 255, 0.72);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #10B981);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .rail-fill,
      .rail-glow,
      .node-circle,
      .glass-btn,
      .hue-dot,
      .panel {
        transition-duration: 0.01ms !important;
      }
      .rail-photon,
      .node-btn[data-state="active"] .node-pulse,
      .panel.is-sweeping .complete-sweep,
      .panel.is-sweeping .node-btn[data-state="done"] .node-circle {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="panel-wrap">
      <div class="panel-aura" aria-hidden="true"></div>
      <div class="panel" id="panel">
        <div class="subsurface" aria-hidden="true"></div>
        <div class="complete-sweep" aria-hidden="true"></div>

        <div class="top-row">
          <span class="title">Release Pipeline</span>
          <span class="stage-status" id="stage-status" aria-live="polite">Step 3 of 4 · Testing</span>
        </div>

        <div class="pipeline" role="group" aria-label="Release pipeline stages">
          <div class="rail-glow" id="rail-glow" aria-hidden="true"></div>
          <div class="rail-base" aria-hidden="true">
            <div class="rail-fill" id="rail-fill">
              <div class="rail-photon" aria-hidden="true"></div>
            </div>
          </div>

          <div class="nodes">
            <button type="button" class="node-btn" data-step="1" data-state="done" aria-label="Step 1: Plan">
              <span class="node-circle">
                <span class="node-pulse" aria-hidden="true"></span>
                <svg class="node-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L6.7 11.6L12.8 4.8" /></svg>
                <span class="node-core" aria-hidden="true"></span>
                <span class="node-num" aria-hidden="true">1</span>
              </span>
              <span class="node-label">Plan</span>
            </button>

            <button type="button" class="node-btn" data-step="2" data-state="done" aria-label="Step 2: Build">
              <span class="node-circle">
                <span class="node-pulse" aria-hidden="true"></span>
                <svg class="node-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L6.7 11.6L12.8 4.8" /></svg>
                <span class="node-core" aria-hidden="true"></span>
                <span class="node-num" aria-hidden="true">2</span>
              </span>
              <span class="node-label">Build</span>
            </button>

            <button type="button" class="node-btn" data-step="3" data-state="active" aria-label="Step 3: Test" aria-current="step">
              <span class="node-circle">
                <span class="node-pulse" aria-hidden="true"></span>
                <svg class="node-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L6.7 11.6L12.8 4.8" /></svg>
                <span class="node-core" aria-hidden="true"></span>
                <span class="node-num" aria-hidden="true">3</span>
              </span>
              <span class="node-label">Test</span>
            </button>

            <button type="button" class="node-btn" data-step="4" data-state="pending" aria-label="Step 4: Ship">
              <span class="node-circle">
                <span class="node-pulse" aria-hidden="true"></span>
                <svg class="node-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L6.7 11.6L12.8 4.8" /></svg>
                <span class="node-core" aria-hidden="true"></span>
                <span class="node-num" aria-hidden="true">4</span>
              </span>
              <span class="node-label">Ship</span>
            </button>
          </div>
        </div>

        <div class="actions">
          <button type="button" class="glass-btn" id="btn-prev">← Prev</button>
          <button type="button" class="glass-btn is-primary" id="btn-next">Next Stage →</button>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Rail monochrome color">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="emerald" aria-label="Emerald Laser Green" style="background:#10B981;--dot-c:#10B981"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="cobalt" aria-label="Cobalt Blue" style="background:#2563EB;--dot-c:#3B82F6"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber Gold" style="background:#F59E0B;--dot-c:#F59E0B"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="white" aria-label="Pure White" style="background:#F4F4F5;--dot-c:#E4E4E7"></button>
    </div>
  </div>
`;

export class PgLuminousStepPipeline extends HTMLElement {
  static get observedAttributes() {
    return ['step', 'hue'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._panel = this.shadowRoot.getElementById('panel');
    this._stageStatus = this.shadowRoot.getElementById('stage-status');
    this._railFill = this.shadowRoot.getElementById('rail-fill');
    this._railGlow = this.shadowRoot.getElementById('rail-glow');
    this._nodeBtns = [...this.shadowRoot.querySelectorAll('.node-btn')];
    this._btnPrev = this.shadowRoot.getElementById('btn-prev');
    this._btnNext = this.shadowRoot.getElementById('btn-next');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._step = 3;
    this._completed = false;
    this._hue = 'emerald';
    this._sweepTimer = 0;

    this._onPrev = this._onPrev.bind(this);
    this._onNext = this._onNext.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._renderAll();

    this._btnPrev.addEventListener('click', this._onPrev);
    this._btnNext.addEventListener('click', this._onNext);

    this._nodeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetStep = clampStep(btn.dataset.step);
        this._goToStep(targetStep, true);
      });
    });

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextHue = btn.dataset.hue;
        if (HUES[nextHue]) {
          this._setHue(nextHue, true);
        }
      });
    });
  }

  disconnectedCallback() {
    clearTimeout(this._sweepTimer);
    this._btnPrev.removeEventListener('click', this._onPrev);
    this._btnNext.removeEventListener('click', this._onNext);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
    this._renderAll();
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

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }

    if (this.hasAttribute('step')) {
      const nextStep = clampStep(this.getAttribute('step'));
      if (nextStep !== this._step || this._completed) {
        this._step = nextStep;
        this._completed = false;
      }
    }
  }

  reset() {
    clearTimeout(this._sweepTimer);
    this._step = 3;
    this._completed = false;
    this._hue = 'emerald';
    this._panel.classList.remove('is-sweeping');
    this._renderAll();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this._emitParam('hue', hueId);
    }
  }

  _goToStep(stepNum, emit = true) {
    const clamped = clampStep(stepNum);
    this._step = clamped;
    this._completed = false;
    clearTimeout(this._sweepTimer);
    this._panel.classList.remove('is-sweeping');
    this._renderPipeline();

    if (emit) {
      this._emitParam('step', clamped);
      this.dispatchEvent(new CustomEvent('pg-pipeline-change', {
        bubbles: true,
        composed: true,
        detail: {
          step: clamped,
          stage: STAGES[clamped - 1].label,
          completed: false,
          hue: this._hue
        }
      }));
    }
  }

  _triggerComplete() {
    this._step = 4;
    this._completed = true;
    this._renderPipeline();

    if (!this._prefersReducedMotion()) {
      clearTimeout(this._sweepTimer);
      this._panel.classList.remove('is-sweeping');
      void this._panel.offsetWidth;
      this._panel.classList.add('is-sweeping');
      this._sweepTimer = window.setTimeout(() => {
        this._panel.classList.remove('is-sweeping');
      }, 720);
    }

    this._emitParam('step', 4);
    this.dispatchEvent(new CustomEvent('pg-pipeline-complete', {
      bubbles: true,
      composed: true,
      detail: {
        step: 4,
        completed: true,
        hue: this._hue
      }
    }));
  }

  _onPrev() {
    if (this._completed) {
      this._goToStep(4, true);
      return;
    }
    if (this._step > 1) {
      this._goToStep(this._step - 1, true);
    }
  }

  _onNext() {
    if (this._completed) {
      this._goToStep(1, true);
      return;
    }
    if (this._step < 4) {
      this._goToStep(this._step + 1, true);
    } else {
      this._triggerComplete();
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.emerald;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--hue-bright', h.brightRgb);
    this._stage.style.setProperty('--hue-bright-hex', h.bright);
    this._stage.style.setProperty('--hue-primary-hex', h.primary);
    this._stage.style.setProperty('--check-ink', h.checkInk);

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _renderPipeline() {
    const progress = this._completed ? 1 : (this._step - 1) / 3;
    const progressStr = progress.toFixed(4);
    this._railFill.style.setProperty('--progress', progressStr);
    this._railGlow.style.setProperty('--progress', progressStr);
    this._panel.classList.toggle('is-complete', this._completed);

    this._nodeBtns.forEach((btn, idx) => {
      const nodeStep = idx + 1;
      let state = 'pending';
      if (this._completed || nodeStep < this._step) {
        state = 'done';
      } else if (nodeStep === this._step) {
        state = 'active';
      }
      btn.dataset.state = state;
      if (state === 'active') {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (this._completed) {
      this._stageStatus.textContent = '✓ All 4 Stages Shipped';
      this._btnPrev.disabled = false;
      this._btnNext.textContent = '↺ Restart';
    } else {
      const info = STAGES[this._step - 1] || STAGES[2];
      this._stageStatus.textContent = `Step ${this._step} of 4 · ${info.verb}`;
      this._btnPrev.disabled = this._step <= 1;
      this._btnNext.textContent = this._step === 4 ? 'Complete' : 'Next Stage →';
    }
  }

  _renderAll() {
    this._applyTokens();
    this._renderPipeline();
  }
}

if (!customElements.get('pg-luminous-step-pipeline')) {
  customElements.define('pg-luminous-step-pipeline', PgLuminousStepPipeline);
}
