const SCENES = ['agent', 'sync', 'voice', 'verified'];
const RING_R = 8.5;
const RING_CIRC = 2 * Math.PI * RING_R;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function fmtSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 316px;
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
      width: 316px;
      max-width: 100%;
      height: 186px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 8px 0 4px;
    }

    .island-slot {
      flex: 1 1 auto;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Obsidian Specular Glass Morphing Pill */
    .island {
      position: relative;
      width: 296px;
      height: 112px;
      border-radius: 26px;
      background: linear-gradient(180deg, #191B22 0%, #111216 58%, #0C0D11 100%);
      color: #F4F5F8;
      border: 1px solid var(--pg-fla-border, rgba(255, 255, 255, 0.13));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -1px 0 rgba(0, 0, 0, 0.5),
        0 20px 38px -14px var(--pg-fla-shadow, rgba(10, 12, 22, 0.44)),
        0 4px 12px -4px rgba(0, 0, 0, 0.26);
      overflow: hidden;
      will-change: width, height, border-radius, transform;
      transition:
        width 430ms cubic-bezier(0.32, 1.18, 0.36, 1),
        height 430ms cubic-bezier(0.32, 1.18, 0.36, 1),
        border-radius 430ms cubic-bezier(0.32, 1.18, 0.36, 1),
        box-shadow 300ms ease;
    }

    .island.is-compact {
      width: 218px;
      height: 40px;
      border-radius: 20px;
    }

    .island[data-scene="verified"]:not(.is-compact) {
      width: 264px;
      height: 92px;
      border-radius: 24px;
    }

    .island[data-scene="verified"].is-compact {
      width: 184px;
      height: 40px;
      border-radius: 20px;
    }

    .island.is-blooming {
      animation: island-bloom 460ms cubic-bezier(0.32, 1.35, 0.36, 1);
    }

    @keyframes island-bloom {
      0% { transform: scale(0.95); }
      45% { transform: scale(1.045); }
      100% { transform: scale(1); }
    }

    /* Subtle top internal ambient tint matching active scene */
    .island-glow {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0.9;
      transition: background 320ms ease;
    }

    .island[data-scene="agent"] .island-glow {
      background: radial-gradient(85% 65% at 18% 0%, rgba(99, 102, 241, 0.28) 0%, rgba(6, 182, 212, 0.10) 48%, transparent 76%);
    }

    .island[data-scene="sync"] .island-glow {
      background: radial-gradient(85% 65% at 18% 0%, rgba(14, 165, 233, 0.28) 0%, rgba(56, 189, 248, 0.09) 48%, transparent 76%);
    }

    .island[data-scene="voice"] .island-glow {
      background: radial-gradient(85% 65% at 18% 0%, rgba(139, 92, 246, 0.28) 0%, rgba(244, 63, 94, 0.12) 48%, transparent 76%);
    }

    .island[data-scene="verified"] .island-glow {
      background: radial-gradient(95% 85% at 22% 10%, rgba(37, 99, 235, 0.28) 0%, rgba(16, 185, 129, 0.24) 48%, transparent 78%);
    }

    /* Clickable top header row (toggles fold / unfold) */
    .island-head {
      position: relative;
      z-index: 3;
      appearance: none;
      border: 0;
      background: transparent;
      color: inherit;
      width: 100%;
      height: 40px;
      padding: 0 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      outline: none;
      font-family: inherit;
      -webkit-tap-highlight-color: transparent;
    }

    .island:not(.is-compact) .island-head {
      height: 46px;
      padding: 4px 15px 0;
    }

    .island-head:focus-visible {
      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.45);
      border-radius: inherit;
    }

    .head-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .head-title {
      font-size: 12.5px;
      font-weight: 620;
      letter-spacing: -0.01em;
      color: #F8FAFC;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .head-metric {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      color: rgba(248, 250, 252, 0.68);
      flex: 0 0 auto;
    }

    /* Leading Icons per scene */
    .lead-icon {
      width: 22px;
      height: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      position: relative;
    }

    .icon-agent,
    .icon-sync,
    .icon-voice,
    .icon-verified {
      display: none;
    }

    .island[data-scene="agent"] .icon-agent { display: flex; }
    .island[data-scene="sync"] .icon-sync { display: flex; }
    .island[data-scene="voice"] .icon-voice { display: flex; }
    .island[data-scene="verified"] .icon-verified { display: flex; }

    /* Agent spinning indigo-cyan orbital ring */
    .agent-orbit {
      width: 21px;
      height: 21px;
      animation: orbit-spin 1.4s linear infinite;
    }

    .island.is-paused .agent-orbit {
      animation-play-state: paused;
    }

    @keyframes orbit-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Voice 5-bar violet-rose equalizer */
    .eq-bars {
      width: 20px;
      height: 16px;
      align-items: center;
      justify-content: space-between;
      gap: 2px;
    }

    .eq-bars i {
      display: block;
      width: 2.5px;
      height: 12px;
      border-radius: 999px;
      background: linear-gradient(180deg, #A78BFA 0%, #F43F5E 100%);
      transform-origin: center;
      animation: eq-dance 780ms ease-in-out infinite alternate;
    }

    .eq-bars i:nth-child(1) { animation-duration: 620ms; animation-delay: 0ms; }
    .eq-bars i:nth-child(2) { animation-duration: 740ms; animation-delay: 120ms; }
    .eq-bars i:nth-child(3) { animation-duration: 560ms; animation-delay: 240ms; }
    .eq-bars i:nth-child(4) { animation-duration: 820ms; animation-delay: 80ms; }
    .eq-bars i:nth-child(5) { animation-duration: 670ms; animation-delay: 190ms; }

    .island.is-voice-paused .eq-bars i {
      animation-play-state: paused;
      transform: scaleY(0.32);
    }

    @keyframes eq-dance {
      0% { transform: scaleY(0.28); }
      100% { transform: scaleY(1); }
    }

    /* Verified sapphire-emerald glow checkmark */
    .verified-badge {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: linear-gradient(135deg, #2563EB 0%, #10B981 100%);
      box-shadow: 0 0 12px rgba(16, 185, 129, 0.55);
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
    }

    .verified-check-path {
      stroke-dasharray: 24;
      stroke-dashoffset: 0;
    }

    .island.is-blooming .verified-check-path {
      animation: draw-check 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes draw-check {
      from { stroke-dashoffset: 24; }
      to { stroke-dashoffset: 0; }
    }

    /* Expanded body drawer */
    .island-body {
      position: relative;
      z-index: 3;
      padding: 6px 15px 13px;
      opacity: 1;
      transform: translateY(0);
      transition: opacity 210ms ease 80ms, transform 280ms cubic-bezier(0.32, 1.15, 0.36, 1);
    }

    .island.is-compact .island-body {
      opacity: 0;
      transform: translateY(-6px);
      pointer-events: none;
      transition: opacity 110ms ease, transform 180ms ease;
    }

    .body-panel {
      display: none;
      flex-direction: column;
      gap: 9px;
    }

    .island[data-scene="agent"] .panel-agent { display: flex; }
    .island[data-scene="sync"] .panel-sync { display: flex; }
    .island[data-scene="voice"] .panel-voice { display: flex; }
    .island[data-scene="verified"] .panel-verified { display: flex; }

    .panel-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .panel-sub {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      color: rgba(248, 250, 252, 0.58);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .bar-track {
      width: 100%;
      height: 5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.11);
      overflow: hidden;
      position: relative;
    }

    .bar-fill {
      height: 100%;
      border-radius: 999px;
      width: 64%;
      background: linear-gradient(90deg, #6366F1 0%, #06B6D4 100%);
      box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
      transition: width 160ms linear;
    }

    .island-action-btn {
      appearance: none;
      height: 24px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.10);
      color: #F8FAFC;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 650;
      cursor: pointer;
      flex: 0 0 auto;
      transition: background-color 140ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .island-action-btn:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    .island-action-btn:active {
      transform: scale(0.94);
    }

    .island-action-btn.is-danger:hover {
      background: rgba(244, 63, 94, 0.28);
      border-color: rgba(244, 63, 94, 0.48);
    }

    /* Voice Note Scrub Controls */
    .voice-controls {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .play-btn {
      appearance: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 0;
      background: linear-gradient(135deg, #8B5CF6 0%, #F43F5E 100%);
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex: 0 0 auto;
      box-shadow: 0 4px 12px -2px rgba(244, 63, 94, 0.45);
      transition: transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .play-btn:active {
      transform: scale(0.92);
    }

    .play-svg-play,
    .play-svg-pause { display: none; }
    .play-btn[data-playing="true"] .play-svg-pause { display: block; }
    .play-btn[data-playing="false"] .play-svg-play { display: block; }

    .scrub-wrap {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .scrub-track {
      position: relative;
      height: 16px;
      display: flex;
      align-items: center;
      cursor: pointer;
      touch-action: none;
    }

    .scrub-rail {
      position: relative;
      width: 100%;
      height: 4px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
    }

    .scrub-fill {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 38%;
      border-radius: 999px;
      background: linear-gradient(90deg, #8B5CF6 0%, #F43F5E 100%);
    }

    .scrub-thumb {
      position: absolute;
      top: 50%;
      left: 38%;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #FFFFFF;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
      transform: translate(-50%, -50%);
    }

    .scrub-times {
      display: flex;
      justify-content: space-between;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      color: rgba(248, 250, 252, 0.56);
      font-variant-numeric: tabular-nums;
    }

    /* Verified Detail Pill */
    .verified-detail {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      border-radius: 11px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.26);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      color: #A7F3D0;
    }

    /* Bottom Frosted Scene Switcher */
    .switcher {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-fla-sw-bg, rgba(255, 255, 255, 0.78));
      border: 1px solid var(--pg-fla-sw-border, rgba(23, 23, 23, 0.085));
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow:
        inset 0 1px 0 var(--pg-fla-sw-spec, rgba(255, 255, 255, 0.92)),
        0 6px 14px -8px rgba(15, 23, 42, 0.16);
    }

    .sw-btn {
      appearance: none;
      border: 0;
      height: 25px;
      padding: 0 9.5px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-fla-sw-fg, #525252);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 620;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      transition: background-color 160ms ease, color 160ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .sw-btn:hover {
      color: var(--pg-fla-sw-hover-fg, #171717);
    }

    .sw-btn.is-active {
      background: var(--pg-fla-sw-active-bg, #171717);
      color: var(--pg-fla-sw-active-fg, #FAF9F6);
    }

    .sw-btn:active {
      transform: scale(0.94);
    }

    .sw-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
    }

    .sw-btn:focus-visible,
    .island-action-btn:focus-visible,
    .play-btn:focus-visible {
      outline: 2px solid #38BDF8;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .island,
      .island-body {
        transition-duration: 0.01ms !important;
      }
      .agent-orbit,
      .eq-bars i,
      .island.is-blooming,
      .island.is-blooming .verified-check-path {
        animation: none !important;
      }
    }
  </style>

  <div class="stage">
    <div class="island-slot">
      <div class="island" id="island" data-scene="agent">
        <div class="island-glow" aria-hidden="true"></div>

        <button type="button" class="island-head" id="island-head" aria-expanded="true" aria-label="Toggle live activity details">
          <span class="head-left">
            <span class="lead-icon icon-agent" aria-hidden="true">
              <svg class="agent-orbit" viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="pg-fla-orb" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#818CF8"/>
                    <stop offset="100%" stop-color="#06B6D4"/>
                  </linearGradient>
                </defs>
                <circle cx="12" cy="12" r="8.5" stroke="rgba(255,255,255,0.16)" stroke-width="2.2"/>
                <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke="url(#pg-fla-orb)" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="12" cy="12" r="3" fill="#38BDF8"/>
              </svg>
            </span>

            <span class="lead-icon icon-sync" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="8.5" stroke="rgba(255,255,255,0.16)" stroke-width="2.4"/>
                <circle id="sync-ring" cx="12" cy="12" r="8.5" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" transform="rotate(-90 12 12)"/>
              </svg>
            </span>

            <span class="lead-icon icon-voice eq-bars" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i>
            </span>

            <span class="lead-icon icon-verified verified-badge" aria-hidden="true">
              <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path class="verified-check-path" d="M5 13l4.2 4.2L19 7.5"/>
              </svg>
            </span>

            <span class="head-title" id="head-title">Analyzing 4 files</span>
          </span>
          <span class="head-metric" id="head-metric">64%</span>
        </button>

        <div class="island-body">
          <!-- Agent Panel -->
          <div class="body-panel panel-agent">
            <div class="bar-track">
              <div class="bar-fill" id="agent-bar"></div>
            </div>
            <div class="panel-row">
              <span class="panel-sub" id="agent-status">Tracing Shadow DOM tokens…</span>
              <button type="button" class="island-action-btn" id="agent-toggle-btn">Pause</button>
            </div>
          </div>

          <!-- Export Sync Panel -->
          <div class="body-panel panel-sync">
            <div class="bar-track">
              <div class="bar-fill" id="sync-bar" style="background:linear-gradient(90deg,#0EA5E9 0%,#38BDF8 100%);width:68%"></div>
            </div>
            <div class="panel-row">
              <span class="panel-sub" id="sync-file">PengLet-UI.zip · 14.2 MB</span>
              <button type="button" class="island-action-btn is-danger" id="sync-cancel-btn">Cancel</button>
            </div>
          </div>

          <!-- Voice Note Panel -->
          <div class="body-panel panel-voice">
            <div class="voice-controls">
              <button type="button" class="play-btn" id="voice-play-btn" data-playing="true" aria-label="Play or pause voice note">
                <svg class="play-svg-play" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="7 4 20 12 7 20 7 4"/>
                </svg>
                <svg class="play-svg-pause" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="4" width="4" height="16" rx="1"/>
                  <rect x="14" y="4" width="4" height="16" rx="1"/>
                </svg>
              </button>
              <div class="scrub-wrap">
                <div class="scrub-track slider-track" id="voice-scrub" role="slider" tabindex="0" aria-label="Voice note timeline" aria-valuemin="0" aria-valuemax="36" aria-valuenow="14">
                  <div class="scrub-rail">
                    <div class="scrub-fill" id="voice-fill"></div>
                    <div class="scrub-thumb" id="voice-thumb"></div>
                  </div>
                </div>
                <div class="scrub-times">
                  <span id="voice-cur">0:14</span>
                  <span>0:36</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Verified Panel -->
          <div class="body-panel panel-verified">
            <div class="verified-detail">
              <span>Passkey · Touch ID</span>
              <span>AUTHENTICATED</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="switcher" role="tablist" aria-label="Live activity scenes">
      <button type="button" class="sw-btn is-active" role="tab" data-scene="agent" aria-selected="true">
        <span class="sw-dot" style="background:#6366F1"></span>
        <span>Agent</span>
      </button>
      <button type="button" class="sw-btn" role="tab" data-scene="sync" aria-selected="false">
        <span class="sw-dot" style="background:#0EA5E9"></span>
        <span>Sync</span>
      </button>
      <button type="button" class="sw-btn" role="tab" data-scene="voice" aria-selected="false">
        <span class="sw-dot" style="background:#EC4899"></span>
        <span>Voice</span>
      </button>
      <button type="button" class="sw-btn" role="tab" data-scene="verified" aria-selected="false">
        <span class="sw-dot" style="background:#10B981"></span>
        <span>Verified</span>
      </button>
    </div>
  </div>
`;

export class PgFluidMorphingLiveActivity extends HTMLElement {
  static get observedAttributes() {
    return ['scene', 'expanded'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._island = this.shadowRoot.getElementById('island');
    this._headBtn = this.shadowRoot.getElementById('island-head');
    this._headTitle = this.shadowRoot.getElementById('head-title');
    this._headMetric = this.shadowRoot.getElementById('head-metric');
    this._agentBar = this.shadowRoot.getElementById('agent-bar');
    this._agentStatus = this.shadowRoot.getElementById('agent-status');
    this._agentToggleBtn = this.shadowRoot.getElementById('agent-toggle-btn');
    this._syncRing = this.shadowRoot.getElementById('sync-ring');
    this._syncBar = this.shadowRoot.getElementById('sync-bar');
    this._syncFile = this.shadowRoot.getElementById('sync-file');
    this._syncCancelBtn = this.shadowRoot.getElementById('sync-cancel-btn');
    this._voicePlayBtn = this.shadowRoot.getElementById('voice-play-btn');
    this._voiceScrub = this.shadowRoot.getElementById('voice-scrub');
    this._voiceFill = this.shadowRoot.getElementById('voice-fill');
    this._voiceThumb = this.shadowRoot.getElementById('voice-thumb');
    this._voiceCur = this.shadowRoot.getElementById('voice-cur');
    this._swBtns = [...this.shadowRoot.querySelectorAll('.sw-btn')];

    this._scene = 'agent';
    this._expanded = true;

    this._agentPaused = false;
    this._agentPct = 64;

    this._syncCancelled = false;
    this._syncPct = 68;

    this._voicePlaying = true;
    this._voiceSec = 14;
    this._scrubbing = false;

    this._raf = 0;
    this._lastTs = 0;
    this._bloomTimer = 0;

    this._onHeadClick = this._onHeadClick.bind(this);
    this._onAgentToggle = this._onAgentToggle.bind(this);
    this._onSyncCancel = this._onSyncCancel.bind(this);
    this._onVoicePlayToggle = this._onVoicePlayToggle.bind(this);
    this._onScrubDown = this._onScrubDown.bind(this);
    this._onScrubMove = this._onScrubMove.bind(this);
    this._onScrubUp = this._onScrubUp.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._syncRing.style.strokeDasharray = `${RING_CIRC.toFixed(2)}`;
    this._syncFromAttributes();
    this._renderSceneState();

    this._headBtn.addEventListener('click', this._onHeadClick);
    this._agentToggleBtn.addEventListener('click', this._onAgentToggle);
    this._syncCancelBtn.addEventListener('click', this._onSyncCancel);
    this._voicePlayBtn.addEventListener('click', this._onVoicePlayToggle);
    this._voiceScrub.addEventListener('pointerdown', this._onScrubDown);
    this._swBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = btn.dataset.scene;
        if (SCENES.includes(next)) {
          this._setScene(next, true);
        }
      });
    });

    this._startLoop();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearTimeout(this._bloomTimer);
    this._headBtn.removeEventListener('click', this._onHeadClick);
    this._agentToggleBtn.removeEventListener('click', this._onAgentToggle);
    this._syncCancelBtn.removeEventListener('click', this._onSyncCancel);
    this._voicePlayBtn.removeEventListener('click', this._onVoicePlayToggle);
    this._voiceScrub.removeEventListener('pointerdown', this._onScrubDown);
    window.removeEventListener('pointermove', this._onScrubMove);
    window.removeEventListener('pointerup', this._onScrubUp);
    window.removeEventListener('pointercancel', this._onScrubUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _syncFromAttributes() {
    const rawScene = String(this.getAttribute('scene') || '').trim().toLowerCase();
    if (SCENES.includes(rawScene) && rawScene !== this._scene) {
      this._setScene(rawScene, false);
    }

    const rawExp = this.getAttribute('expanded');
    if (rawExp !== null) {
      const wantExp = rawExp === '' || rawExp === 'true';
      if (wantExp !== this._expanded) {
        this._setExpanded(wantExp, false);
      }
    }
  }

  reset() {
    this._agentPaused = false;
    this._agentPct = 64;
    this._syncCancelled = false;
    this._syncPct = 68;
    this._voicePlaying = true;
    this._voiceSec = 14;
    this._setScene('agent', false);
    this._setExpanded(true, false);
    this._renderSceneState();
  }

  _setScene(scene, emit = true) {
    if (!SCENES.includes(scene)) return;
    this._scene = scene;
    this._island.dataset.scene = scene;

    this._swBtns.forEach((btn) => {
      const active = btn.dataset.scene === scene;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (scene === 'verified' && !this._prefersReducedMotion()) {
      this._island.classList.remove('is-blooming');
      void this._island.offsetWidth;
      this._island.classList.add('is-blooming');
      clearTimeout(this._bloomTimer);
      this._bloomTimer = setTimeout(() => this._island.classList.remove('is-blooming'), 480);
    }

    this._renderSceneState();

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-activity-scene', {
        bubbles: true,
        composed: true,
        detail: { scene, expanded: this._expanded }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'scene', value: scene }
      }));
    }
  }

  _setExpanded(expanded, emit = true) {
    this._expanded = expanded;
    this._island.classList.toggle('is-compact', !expanded);
    this._headBtn.setAttribute('aria-expanded', String(expanded));
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-activity-toggle', {
        bubbles: true,
        composed: true,
        detail: { expanded, scene: this._scene }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'expanded', value: expanded }
      }));
    }
  }

  _onHeadClick(event) {
    event.stopPropagation();
    this._setExpanded(!this._expanded, true);
  }

  _onAgentToggle(event) {
    event.stopPropagation();
    this._agentPaused = !this._agentPaused;
    this._renderSceneState();
  }

  _onSyncCancel(event) {
    event.stopPropagation();
    this._syncCancelled = !this._syncCancelled;
    if (!this._syncCancelled) {
      this._syncPct = 18;
    }
    this._renderSceneState();
  }

  _onVoicePlayToggle(event) {
    event.stopPropagation();
    this._voicePlaying = !this._voicePlaying;
    this._renderSceneState();
  }

  _updateScrubFromClientX(clientX) {
    const rect = this._voiceScrub.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    this._voiceSec = ratio * 36;
    this._renderSceneState();
  }

  _onScrubDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();
    this._scrubbing = true;
    this._updateScrubFromClientX(event.clientX);
    try {
      this._voiceScrub.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }
    window.addEventListener('pointermove', this._onScrubMove);
    window.addEventListener('pointerup', this._onScrubUp);
    window.addEventListener('pointercancel', this._onScrubUp);
  }

  _onScrubMove(event) {
    if (!this._scrubbing) return;
    this._updateScrubFromClientX(event.clientX);
  }

  _onScrubUp() {
    if (!this._scrubbing) return;
    this._scrubbing = false;
    window.removeEventListener('pointermove', this._onScrubMove);
    window.removeEventListener('pointerup', this._onScrubUp);
    window.removeEventListener('pointercancel', this._onScrubUp);
  }

  _renderSceneState() {
    this._island.classList.toggle('is-paused', this._agentPaused);
    this._island.classList.toggle('is-voice-paused', !this._voicePlaying);

    if (this._scene === 'agent') {
      const pct = Math.round(this._agentPct);
      this._headTitle.textContent = this._agentPaused ? 'Agent Paused' : 'Analyzing 4 files';
      this._headMetric.textContent = `${pct}%`;
      this._agentBar.style.width = `${pct}%`;
      this._agentStatus.textContent = this._agentPaused ? 'Paused · waiting for resume' : 'Tracing Shadow DOM tokens…';
      this._agentToggleBtn.textContent = this._agentPaused ? 'Resume' : 'Pause';
    } else if (this._scene === 'sync') {
      const pct = Math.round(this._syncPct);
      this._headTitle.textContent = this._syncCancelled ? 'Export Cancelled' : 'Export Sync';
      this._headMetric.textContent = this._syncCancelled ? '—' : `${pct}%`;
      const offset = RING_CIRC * (1 - (this._syncCancelled ? 0 : pct / 100));
      this._syncRing.style.strokeDashoffset = `${offset.toFixed(2)}`;
      this._syncBar.style.width = `${this._syncCancelled ? 0 : pct}%`;
      this._syncFile.textContent = this._syncCancelled ? 'PengLet-UI.zip · Stopped' : 'PengLet-UI.zip · 14.2 MB';
      this._syncCancelBtn.textContent = this._syncCancelled ? 'Retry' : 'Cancel';
    } else if (this._scene === 'voice') {
      const ratio = clamp(this._voiceSec / 36, 0, 1);
      const pctStr = `${(ratio * 100).toFixed(1)}%`;
      this._headTitle.textContent = 'Voice Note';
      this._headMetric.textContent = fmtSec(this._voiceSec);
      this._voicePlayBtn.dataset.playing = String(this._voicePlaying);
      this._voiceFill.style.width = pctStr;
      this._voiceThumb.style.left = pctStr;
      this._voiceCur.textContent = fmtSec(this._voiceSec);
      this._voiceScrub.setAttribute('aria-valuenow', String(Math.round(this._voiceSec)));
    } else {
      this._headTitle.textContent = 'Verified';
      this._headMetric.textContent = '100%';
    }
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.05, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    if (!this._prefersReducedMotion()) {
      if (this._scene === 'agent' && !this._agentPaused) {
        this._agentPct += dt * 4.2;
        if (this._agentPct > 98) this._agentPct = 24;
        this._renderSceneState();
      } else if (this._scene === 'sync' && !this._syncCancelled) {
        this._syncPct += dt * 6.5;
        if (this._syncPct > 100) this._syncPct = 14;
        this._renderSceneState();
      } else if (this._scene === 'voice' && this._voicePlaying && !this._scrubbing) {
        this._voiceSec += dt;
        if (this._voiceSec >= 36) this._voiceSec = 0;
        this._renderSceneState();
      }
    }

    this._raf = requestAnimationFrame(this._tick);
  }
}

if (!customElements.get('pg-fluid-morphing-live-activity')) {
  customElements.define('pg-fluid-morphing-live-activity', PgFluidMorphingLiveActivity);
}
