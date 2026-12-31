const STATES = ['speaking', 'listening', 'muted'];

const WAVE_PRESETS = {
  speaking: { amp: 6.4, speed: 3.4, glow: 0.92 },
  listening: { amp: 2.6, speed: 1.5, glow: 0.42 },
  muted: { amp: 0.25, speed: 0.5, glow: 0.05 },
  ended: { amp: 0, speed: 0.3, glow: 0 }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 356px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 10px 4px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Main Floating Live Call Capsule */
    .call-pill {
      position: relative;
      width: 100%;
      max-width: 336px;
      height: 60px;
      padding: 0 11px 0 13px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      overflow: hidden;
      background: var(--pg-lcp-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(248, 247, 243, 0.94) 100%));
      border: 1px solid var(--pg-lcp-border, rgba(23, 23, 23, 0.085));
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow:
        inset 0 1px 0 var(--pg-lcp-spec, rgba(255, 255, 255, 0.98)),
        inset 0 -1px 0 var(--pg-lcp-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-lcp-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 16px 34px -8px rgba(23, 23, 23, 0.13));
      transition:
        height 260ms cubic-bezier(0.34, 1.32, 0.64, 1),
        max-width 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
        padding 240ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 240ms ease,
        box-shadow 260ms ease;
    }

    .stage[data-compact="true"] .call-pill {
      height: 50px;
      max-width: 302px;
      padding: 0 8px 0 10px;
      gap: 8px;
    }

    .stage[data-sharing="true"] .call-pill {
      border-color: var(--pg-lcp-share-border, rgba(255, 107, 74, 0.28));
    }

    .stage[data-ended="true"] .call-pill {
      max-width: 244px;
      padding: 0 10px 0 16px;
    }

    /* Bottom-Edge Warm Amber Acoustic Glow & Silk Wave */
    .edge-bloom {
      position: absolute;
      left: 26px;
      right: 26px;
      bottom: -9px;
      height: 16px;
      border-radius: 999px;
      background: rgba(255, 122, 74, 0.32);
      filter: blur(8px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), background 280ms ease;
    }

    .stage[data-state="speaking"] .edge-bloom {
      opacity: calc(0.95 * var(--glow, 1));
    }

    .stage[data-state="listening"] .edge-bloom {
      opacity: calc(0.45 * var(--glow, 1));
      background: rgba(253, 186, 116, 0.24);
    }

    .stage[data-ended="true"] .edge-bloom,
    .stage[data-state="muted"] .edge-bloom {
      opacity: 0;
    }

    .ribbon-wrap {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 0;
      height: 15px;
      pointer-events: none;
      overflow: hidden;
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
    }

    .ribbon-svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    .wave-b {
      fill: none;
      stroke: rgba(253, 186, 116, 0.62);
      stroke-width: 1.4;
      stroke-linecap: round;
      filter: blur(1px);
      transition: opacity 260ms ease;
    }

    .wave-a {
      fill: none;
      stroke: rgba(255, 112, 68, 0.88);
      stroke-width: 1.25;
      stroke-linecap: round;
      transition: stroke 280ms ease, opacity 260ms ease;
    }

    .stage[data-state="listening"] .wave-a {
      stroke: rgba(245, 158, 11, 0.62);
    }

    .stage[data-state="muted"] .wave-a,
    .stage[data-state="muted"] .wave-b,
    .stage[data-ended="true"] .wave-a,
    .stage[data-ended="true"] .wave-b {
      opacity: 0.14;
    }

    /* Left Identity: Liquid Amber Pulse Orb + 2-Line Micro Status */
    .identity {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 auto;
    }

    .stage[data-compact="true"] .identity {
      gap: 8px;
    }

    .orb-wrap {
      position: relative;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      transition: width 240ms ease, height 240ms ease;
    }

    .stage[data-compact="true"] .orb-wrap {
      width: 28px;
      height: 28px;
    }

    .orb-halo {
      position: absolute;
      inset: -5px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 126, 78, 0.42) 0%, rgba(255, 126, 78, 0) 72%);
      opacity: calc(0.75 * var(--glow, 1));
      transform: scale(0.96);
      pointer-events: none;
      transition: opacity 280ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-state="speaking"] .orb-halo {
      animation: halo-speak 1.8s ease-in-out infinite;
    }

    .stage[data-state="listening"] .orb-halo {
      opacity: calc(0.4 * var(--glow, 1));
      animation: halo-listen 3.4s ease-in-out infinite;
    }

    .stage[data-state="muted"] .orb-halo,
    .stage[data-ended="true"] .orb-halo {
      opacity: 0;
      animation: none;
    }

    .interrupt-ring {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 107, 74, 0.72);
      opacity: 0;
      transform: scale(1.45);
      pointer-events: none;
    }

    .interrupt-ring.is-converging {
      animation: converge-ring 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .orb-shell {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
      background: radial-gradient(circle at 36% 30%, #FFFDF8 0%, #FDE4C4 42%, #F6A672 78%, #DF6A3C 100%);
      box-shadow:
        inset 0 1px 2px rgba(255, 255, 255, 0.85),
        inset 0 -2px 4px rgba(178, 68, 28, 0.38),
        0 2px 6px rgba(255, 107, 74, 0.22);
      transition: filter 320ms ease, transform 320ms cubic-bezier(0.34, 1.38, 0.64, 1), box-shadow 280ms ease;
    }

    .stage[data-state="speaking"] .orb-shell {
      animation: orb-breathe-speak 1.6s ease-in-out infinite;
    }

    .stage[data-state="listening"] .orb-shell {
      filter: saturate(0.76) brightness(1.03);
      animation: orb-breathe-listen 3.2s ease-in-out infinite;
    }

    .stage[data-state="muted"] .orb-shell {
      filter: grayscale(0.88) brightness(0.95);
      box-shadow:
        inset 0 1px 2px rgba(255, 255, 255, 0.6),
        inset 0 -2px 4px rgba(23, 23, 23, 0.2),
        0 1px 3px rgba(23, 23, 23, 0.1);
      animation: none;
    }

    .orb-mesh {
      position: absolute;
      display: block;
      inset: -32%;
      border-radius: 50%;
      background:
        radial-gradient(circle at 28% 30%, #FFF7EB 0%, transparent 48%),
        radial-gradient(circle at 72% 34%, #FF7849 0%, transparent 52%),
        radial-gradient(circle at 46% 78%, #FDBA74 0%, transparent 54%);
      filter: blur(4px);
      animation: orb-swirl 5.2s linear infinite;
    }

    .stage[data-state="speaking"] .orb-mesh {
      animation-duration: 2.6s;
    }

    .stage[data-state="listening"] .orb-mesh {
      animation-duration: 6.4s;
    }

    .stage[data-state="muted"] .orb-mesh {
      animation-play-state: paused;
    }

    .orb-spec {
      position: absolute;
      display: block;
      top: 12%;
      left: 16%;
      width: 44%;
      height: 28%;
      border-radius: 50%;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0) 100%);
      transform: rotate(-22deg);
      pointer-events: none;
    }

    .meta-col {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 2px;
      min-width: 0;
    }

    .meta-top {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .live-title {
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      line-height: 1.15;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
    }

    .stage[data-compact="true"] .live-title {
      font-size: 0.75rem;
    }

    .share-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      max-width: 0;
      padding: 0;
      opacity: 0;
      overflow: hidden;
      border-radius: 999px;
      background: var(--pg-lcp-share-bg, rgba(255, 107, 74, 0.12));
      color: var(--pg-lcp-share-fg, #D94E2A);
      font-size: 0.625rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      line-height: 1;
      white-space: nowrap;
      transition:
        max-width 240ms cubic-bezier(0.22, 1, 0.36, 1),
        padding 240ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 200ms ease;
    }

    .stage[data-sharing="true"]:not([data-ended="true"]) .share-badge {
      max-width: 68px;
      padding: 3px 6px;
      opacity: 1;
    }

    .share-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: #FF6B4A;
      flex-shrink: 0;
    }

    .meta-sub {
      display: flex;
      align-items: center;
      gap: 5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-muted, #737373);
      white-space: nowrap;
    }

    .state-tag {
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
      font-size: 0.6875rem;
      color: var(--pg-c-muted, #737373);
      transition: color 220ms ease;
    }

    .stage[data-state="speaking"] .state-tag {
      color: var(--pg-lcp-amber-txt, #D9552E);
    }

    .stage[data-compact="true"] .state-tag,
    .stage[data-compact="true"] .sub-sep {
      display: none;
    }

    /* Right 36px Tactile Circular Keys */
    .controls {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .stage[data-ended="true"] .controls,
    .stage[data-ended="true"] .orb-wrap {
      display: none;
    }

    .key-btn {
      appearance: none;
      position: relative;
      width: 36px;
      height: 36px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-lcp-key-border, rgba(23, 23, 23, 0.085));
      background: var(--pg-lcp-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F4F3EF 100%));
      color: var(--pg-c-ink, #171717);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-lcp-key-spec, rgba(255, 255, 255, 0.95)),
        0 1px 2px rgba(23, 23, 23, 0.06);
      transition:
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        background 200ms ease,
        color 200ms ease,
        border-color 200ms ease,
        box-shadow 220ms ease,
        width 220ms ease,
        height 220ms ease;
    }

    .stage[data-compact="true"] .key-btn {
      width: 32px;
      height: 32px;
    }

    .key-btn:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .key-btn:active {
      transform: scale(0.91);
      box-shadow: inset 0 1px 3px rgba(23, 23, 23, 0.14);
    }

    .key-btn:focus-visible,
    .rail-btn:focus-visible,
    .reconnect-btn:focus-visible {
      outline: 2px solid #FF6B4A;
      outline-offset: 2px;
    }

    .key-btn svg {
      width: 15px;
      height: 15px;
      display: block;
    }

    /* Mic Muted Active Finish */
    .key-btn[data-role="mic"][aria-pressed="true"] {
      background: var(--pg-c-btn-bg, #171819);
      color: var(--pg-c-btn-fg, #FAFAF8);
      border-color: transparent;
      box-shadow: 0 2px 6px rgba(23, 23, 23, 0.18);
    }

    .key-btn[data-role="mic"] .icon-mic-off { display: none; }
    .key-btn[data-role="mic"][aria-pressed="true"] .icon-mic-on { display: none; }
    .key-btn[data-role="mic"][aria-pressed="true"] .icon-mic-off { display: block; }

    /* Screen Share Active Warm Coral Ring */
    .key-btn[data-role="share"][aria-pressed="true"] {
      border-color: rgba(255, 107, 74, 0.65);
      color: #FF6B4A;
      background: var(--pg-lcp-share-key-bg, linear-gradient(180deg, #FFF7F4 0%, #FFEFE9 100%));
      box-shadow:
        0 0 0 2px rgba(255, 107, 74, 0.22),
        inset 0 1px 0 var(--pg-lcp-key-spec, rgba(255, 255, 255, 0.8));
    }

    /* Muted Terracotta / Soft Crimson Hang-up Key */
    .key-btn[data-role="end"] {
      background: var(--pg-lcp-end-bg, linear-gradient(180deg, #D95845 0%, #BE4433 100%));
      color: #FFFDFB;
      border-color: rgba(168, 48, 34, 0.35);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        0 2px 6px rgba(190, 68, 51, 0.26);
    }

    .key-btn[data-role="end"]:hover {
      background: var(--pg-lcp-end-hover, linear-gradient(180deg, #E2634F 0%, #C74937 100%));
      border-color: rgba(168, 48, 34, 0.5);
    }

    /* Reconnect State when Ended */
    .reconnect-btn {
      display: none;
      appearance: none;
      position: relative;
      z-index: 1;
      height: 34px;
      padding: 0 14px;
      border-radius: 999px;
      border: 0;
      background: var(--pg-c-btn-bg, #171819);
      color: var(--pg-c-btn-fg, #FAFAF8);
      font: inherit;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 140ms ease, opacity 160ms ease;
    }

    .reconnect-btn:active {
      transform: scale(0.94);
    }

    .stage[data-ended="true"] .reconnect-btn {
      display: inline-flex;
      align-items: center;
    }

    /* Minimal Bottom Test Strip */
    .demo-rail {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.045));
      border: 1px solid var(--pg-lcp-rail-border, rgba(23, 23, 23, 0.055));
    }

    .rail-btn {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--pg-stage-muted, #6B6A66);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 500;
      line-height: 1;
      padding: 6px 10px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition:
        background 180ms ease,
        color 180ms ease,
        transform 130ms ease,
        box-shadow 180ms ease;
    }

    .rail-btn:hover {
      color: var(--pg-c-ink, #171717);
    }

    .rail-btn:active {
      transform: scale(0.94);
    }

    .rail-btn[aria-pressed="true"] {
      background: var(--pg-stage-pill-active, #FFFFFF);
      color: var(--pg-stage-pill-ink, #171717);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.08);
    }

    .rail-btn[data-demo="interrupt"] {
      color: var(--pg-lcp-amber-txt, #D9552E);
    }

    .rail-btn[data-demo="interrupt"]:hover {
      background: rgba(255, 107, 74, 0.1);
      color: #FF6B4A;
    }

    @keyframes orb-swirl {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes orb-breathe-speak {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.06); }
    }

    @keyframes orb-breathe-listen {
      0%, 100% { transform: scale(0.98); }
      50% { transform: scale(1.02); }
    }

    @keyframes halo-speak {
      0%, 100% { transform: scale(0.94); }
      50% { transform: scale(1.16); }
    }

    @keyframes halo-listen {
      0%, 100% { transform: scale(0.92); }
      50% { transform: scale(1.04); }
    }

    @keyframes converge-ring {
      0% { opacity: 0.9; transform: scale(1.48); }
      100% { opacity: 0; transform: scale(0.82); }
    }

    @media (prefers-reduced-motion: reduce) {
      .orb-mesh,
      .orb-shell,
      .orb-halo,
      .interrupt-ring.is-converging {
        animation: none !important;
      }
      .call-pill,
      .key-btn,
      .share-badge {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" data-state="speaking" data-sharing="false" data-compact="false" data-ended="false">
    <div class="call-pill" role="region" aria-label="Live AI call controls">
      <div class="edge-bloom" aria-hidden="true"></div>
      <div class="ribbon-wrap" aria-hidden="true">
        <svg class="ribbon-svg" viewBox="0 0 280 18" preserveAspectRatio="none">
          <path class="wave-b" d="M0,13 L280,13"></path>
          <path class="wave-a" d="M0,13 L280,13"></path>
        </svg>
      </div>

      <div class="identity">
        <div class="orb-wrap" aria-hidden="true">
          <span class="orb-halo"></span>
          <span class="interrupt-ring"></span>
          <span class="orb-shell">
            <span class="orb-mesh"></span>
            <span class="orb-spec"></span>
          </span>
        </div>

        <div class="meta-col">
          <div class="meta-top">
            <span class="live-title">AI Live</span>
            <span class="share-badge"><span class="share-dot"></span>Sharing</span>
          </div>
          <div class="meta-sub">
            <span class="timer">02:18</span>
            <span class="sub-sep" aria-hidden="true">·</span>
            <span class="state-tag">Speaking</span>
          </div>
        </div>
      </div>

      <div class="controls">
        <button type="button" class="key-btn" data-role="mic" aria-label="Mute microphone" aria-pressed="false">
          <svg class="icon-mic-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3"></rect>
            <path d="M5 11a7 7 0 0 0 14 0"></path>
            <line x1="12" y1="18" x2="12" y2="21"></line>
          </svg>
          <svg class="icon-mic-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="2" y1="2" x2="22" y2="22"></line>
            <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12"></path>
            <path d="M5 10v2a7 7 0 0 0 12 5"></path>
            <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"></path>
            <path d="M9 9v3a3 3 0 0 0 5.12 2.12"></path>
            <line x1="12" y1="19" x2="12" y2="22"></line>
          </svg>
        </button>

        <button type="button" class="key-btn" data-role="share" aria-label="Toggle screen sharing" aria-pressed="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="13" rx="2.5"></rect>
            <path d="M12 13V8.5"></path>
            <path d="M9.5 10.8 12 8.3l2.5 2.5"></path>
            <line x1="8" y1="20" x2="16" y2="20"></line>
          </svg>
        </button>

        <button type="button" class="key-btn" data-role="end" aria-label="End live call">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4.2 14.5c4.7-3.4 10.9-3.4 15.6 0"></path>
            <path d="M4.2 14.5l1.6 2.7a1.5 1.5 0 0 0 1.9.6l2.3-.9a1 1 0 0 0 .6-.9v-1.8"></path>
            <path d="M19.8 14.5l-1.6 2.7a1.5 1.5 0 0 1-1.9.6l-2.3-.9a1 1 0 0 1-.6-.9v-1.8"></path>
          </svg>
        </button>
      </div>

      <button type="button" class="reconnect-btn">Reconnect</button>
    </div>

    <div class="demo-rail" role="group" aria-label="Simulate live call state">
      <button type="button" class="rail-btn" data-demo="speaking" aria-pressed="true">Speaking</button>
      <button type="button" class="rail-btn" data-demo="listening" aria-pressed="false">Listening</button>
      <button type="button" class="rail-btn" data-demo="interrupt">Interrupt AI</button>
    </div>
  </div>
`;

export class PgLiveAiCallPill extends HTMLElement {
  static observedAttributes = ['state', 'sharing', 'glow', 'compact'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._waveA = this.shadowRoot.querySelector('.wave-a');
    this._waveB = this.shadowRoot.querySelector('.wave-b');
    this._ring = this.shadowRoot.querySelector('.interrupt-ring');
    this._titleEl = this.shadowRoot.querySelector('.live-title');
    this._timerEl = this.shadowRoot.querySelector('.timer');
    this._stateTag = this.shadowRoot.querySelector('.state-tag');
    this._micBtn = this.shadowRoot.querySelector('[data-role="mic"]');
    this._shareBtn = this.shadowRoot.querySelector('[data-role="share"]');
    this._endBtn = this.shadowRoot.querySelector('[data-role="end"]');
    this._reconnectBtn = this.shadowRoot.querySelector('.reconnect-btn');
    this._railBtns = [...this.shadowRoot.querySelectorAll('.rail-btn')];

    this._state = 'speaking';
    this._prevVoiceState = 'speaking';
    this._sharing = false;
    this._glow = 1.0;
    this._compact = false;
    this._ended = false;
    this._seconds = 138; // 02:18
    this._interruptedUntil = 0;

    this._amp = WAVE_PRESETS.speaking.amp;
    this._phase = 0;
    this._lastTs = 0;
    this._raf = 0;
    this._timerId = 0;
    this._interruptTimer = 0;
    this._reducedMotion = false;
  }

  connectedCallback() {
    this._reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this._syncFromAttributes();
    this._bindEvents();
    this._startClock();
    this._startWave();
  }

  disconnectedCallback() {
    this._stopTimers();
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
  }

  reset() {
    this._ended = false;
    this._seconds = 138;
    this._prevVoiceState = 'speaking';
    this._interruptedUntil = 0;
    this.setAttribute('state', 'speaking');
    this.removeAttribute('sharing');
    this.setAttribute('glow', '1');
    this.removeAttribute('compact');
    this._syncFromAttributes();
    this._renderTimer();
  }

  _stopTimers() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = 0;
    }
    if (this._interruptTimer) {
      clearTimeout(this._interruptTimer);
      this._interruptTimer = 0;
    }
  }

  _parseBool(name) {
    if (!this.hasAttribute(name)) return false;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _syncFromAttributes() {
    const rawState = String(this.getAttribute('state') || 'speaking').toLowerCase();
    this._state = STATES.includes(rawState) ? rawState : 'speaking';
    if (this._state !== 'muted') this._prevVoiceState = this._state;
    this._sharing = this._parseBool('sharing');
    const rawGlow = parseFloat(this.getAttribute('glow'));
    this._glow = Number.isFinite(rawGlow) ? Math.min(1.6, Math.max(0.2, rawGlow)) : 1.0;
    this._compact = this._parseBool('compact');
    this._render();
  }

  _render() {
    const effective = this._ended ? 'ended' : this._state;
    this._stage.dataset.state = effective;
    this._stage.dataset.sharing = String(this._sharing);
    this._stage.dataset.compact = String(this._compact);
    this._stage.dataset.ended = String(this._ended);
    this._stage.style.setProperty('--glow', String(this._glow));

    this._micBtn.setAttribute('aria-pressed', String(this._state === 'muted'));
    this._shareBtn.setAttribute('aria-pressed', String(this._sharing));

    if (this._ended) {
      this._titleEl.textContent = 'Call ended';
      this._stateTag.textContent = 'Idle';
    } else {
      this._titleEl.textContent = 'AI Live';
      if (Date.now() < this._interruptedUntil) {
        this._stateTag.textContent = 'Barge-in';
      } else if (this._state === 'speaking') {
        this._stateTag.textContent = 'Speaking';
      } else if (this._state === 'listening') {
        this._stateTag.textContent = 'Listening';
      } else {
        this._stateTag.textContent = 'Muted';
      }
    }

    for (const btn of this._railBtns) {
      const role = btn.dataset.demo;
      if (role === 'speaking' || role === 'listening') {
        btn.setAttribute('aria-pressed', String(!this._ended && this._state === role));
      }
    }

    this._renderTimer();
  }

  _renderTimer() {
    const mins = String(Math.floor(this._seconds / 60)).padStart(2, '0');
    const secs = String(this._seconds % 60).padStart(2, '0');
    this._timerEl.textContent = `${mins}:${secs}`;
  }

  _startClock() {
    if (this._timerId) clearInterval(this._timerId);
    this._timerId = setInterval(() => {
      if (this._ended) return;
      this._seconds += 1;
      this._renderTimer();
    }, 1000);
  }

  _triggerInterrupt() {
    this._ended = false;
    this._state = 'listening';
    this._prevVoiceState = 'listening';
    this.setAttribute('state', 'listening');
    this._interruptedUntil = Date.now() + 900;

    // Trigger convergent ring pulse
    this._ring.classList.remove('is-converging');
    void this._ring.offsetWidth;
    this._ring.classList.add('is-converging');

    // Damp acoustic wave gracefully
    this._amp = Math.min(this._amp, 4.8);
    this._render();

    if (this._interruptTimer) clearTimeout(this._interruptTimer);
    this._interruptTimer = setTimeout(() => {
      this._interruptedUntil = 0;
      this._render();
    }, 920);

    this.dispatchEvent(new CustomEvent('pg-call-interrupt', {
      bubbles: true,
      composed: true,
      detail: { state: 'listening' }
    }));
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._micBtn.addEventListener('click', () => {
      if (this._ended) return;
      const next = this._state === 'muted' ? this._prevVoiceState : 'muted';
      this._state = next;
      this.setAttribute('state', next);
      this._render();
      this.dispatchEvent(new CustomEvent('pg-call-state', {
        bubbles: true,
        composed: true,
        detail: { state: next, muted: next === 'muted' }
      }));
    });

    this._shareBtn.addEventListener('click', () => {
      if (this._ended) return;
      this._sharing = !this._sharing;
      if (this._sharing) this.setAttribute('sharing', '');
      else this.removeAttribute('sharing');
      this._render();
      this.dispatchEvent(new CustomEvent('pg-call-share', {
        bubbles: true,
        composed: true,
        detail: { sharing: this._sharing }
      }));
    });

    this._endBtn.addEventListener('click', () => {
      this._ended = true;
      this._render();
      this.dispatchEvent(new CustomEvent('pg-call-end', {
        bubbles: true,
        composed: true,
        detail: { durationSeconds: this._seconds }
      }));
    });

    this._reconnectBtn.addEventListener('click', () => {
      this._ended = false;
      this._state = 'speaking';
      this._prevVoiceState = 'speaking';
      this.setAttribute('state', 'speaking');
      this._render();
      this.dispatchEvent(new CustomEvent('pg-call-state', {
        bubbles: true,
        composed: true,
        detail: { state: 'speaking', reconnected: true }
      }));
    });

    for (const btn of this._railBtns) {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.demo;
        if (mode === 'interrupt') {
          this._triggerInterrupt();
          return;
        }
        this._ended = false;
        this._interruptedUntil = 0;
        this._state = mode;
        this._prevVoiceState = mode;
        this.setAttribute('state', mode);
        this._render();
        this.dispatchEvent(new CustomEvent('pg-call-state', {
          bubbles: true,
          composed: true,
          detail: { state: mode }
        }));
      });
    }
  }

  _buildWavePath(amp, phase, harmonic) {
    const pts = [];
    const baseY = 13.5;
    const width = 280;
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = t * width;
      const env = Math.sin(t * Math.PI);
      const y = baseY - (
        Math.sin(t * Math.PI * (3.2 + harmonic) + phase) * 0.65 +
        Math.sin(t * Math.PI * (6.4 - harmonic) - phase * 1.35) * 0.35
      ) * amp * env;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(2)}`);
    }
    return pts.join(' ');
  }

  _startWave() {
    if (this._reducedMotion) {
      this._waveA.setAttribute('d', 'M0,13.5 L280,13.5');
      this._waveB.setAttribute('d', 'M0,13.5 L280,13.5');
      return;
    }

    const tick = (ts) => {
      if (!this.isConnected) return;
      const dt = this._lastTs ? Math.min(0.05, (ts - this._lastTs) / 1000) : 0.016;
      this._lastTs = ts;

      const effective = this._ended ? 'ended' : this._state;
      const cfg = WAVE_PRESETS[effective] || WAVE_PRESETS.listening;
      const targetAmp = cfg.amp * (0.65 + this._glow * 0.35);

      const lerpRate = Date.now() < this._interruptedUntil ? 12 : 7.5;
      this._amp += (targetAmp - this._amp) * (1 - Math.exp(-lerpRate * dt));
      this._phase += cfg.speed * dt * 2.2;

      this._waveA.setAttribute('d', this._buildWavePath(this._amp, this._phase, 0));
      this._waveB.setAttribute('d', this._buildWavePath(this._amp * 0.72, -this._phase * 0.8 + 1.1, 1.2));

      this._raf = requestAnimationFrame(tick);
    };

    this._raf = requestAnimationFrame(tick);
  }
}

if (!customElements.get('pg-live-ai-call-pill')) {
  customElements.define('pg-live-ai-call-pill', PgLiveAiCallPill);
}
