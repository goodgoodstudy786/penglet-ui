const WAVE_W = 278;
const WAVE_H = 38;

const MODES = {
  fast: {
    id: 'fast',
    label: 'Fast',
    color: '#10B981',
    colorRgb: '16, 185, 129',
    gradEnd: '#34D399',
    placeholder: 'Quick answer, rewrite, or summarize…',
    sample: 'Summarize Q4 metrics into 3 bullet points'
  },
  think: {
    id: 'think',
    label: 'Think',
    color: '#4F46E5',
    colorRgb: '79, 70, 229',
    gradEnd: '#06B6D4',
    placeholder: 'Ask anything or drop files to reason…',
    sample: 'Audit design-spec.pdf against hero-v2.png'
  },
  search: {
    id: 'search',
    label: 'Search',
    color: '#0EA5E9',
    colorRgb: '14, 165, 233',
    gradEnd: '#38BDF8',
    placeholder: 'Search live docs, papers, and web…',
    sample: 'Compare 2026 Web Component hydration specs'
  }
};

const DEFAULT_ATTACHMENTS = [
  { id: 'spec', name: 'design-spec.pdf', kind: 'doc', accent: '#4F46E5' },
  { id: 'hero', name: 'hero-v2.png', kind: 'img', accent: '#10B981' }
];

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

    .outer-shell {
      position: relative;
      width: 312px;
      max-width: 100%;
      padding: 1.5px;
      border-radius: 24px;
      background:
        linear-gradient(
          140deg,
          rgba(var(--mode-rgb, 79, 70, 229), calc(0.52 * var(--glow-k, 0.65))) 0%,
          var(--pg-aip-rim-mid, rgba(23, 23, 23, 0.09)) 48%,
          rgba(var(--mode-rgb, 79, 70, 229), calc(0.28 * var(--glow-k, 0.65))) 100%
        );
      box-shadow:
        0 18px 38px -18px var(--pg-aip-shadow, rgba(15, 23, 42, 0.22)),
        0 8px 24px -10px rgba(var(--mode-rgb, 79, 70, 229), calc(0.26 * var(--glow-k, 0.65))),
        0 2px 6px -2px var(--pg-aip-shadow-sm, rgba(15, 23, 42, 0.08));
      transition: background 320ms ease, box-shadow 320ms ease;
    }

    .capsule {
      position: relative;
      border-radius: 22.5px;
      padding: 11px 12px 10px;
      background: var(--pg-aip-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 100%));
      box-shadow:
        inset 0 1px 0 var(--pg-aip-spec, rgba(255, 255, 255, 0.96)),
        inset 0 12px 24px -16px rgba(var(--mode-rgb, 79, 70, 229), calc(0.16 * var(--glow-k, 0.65)));
      display: flex;
      flex-direction: column;
      gap: 9px;
      overflow: hidden;
      transition: box-shadow 320ms ease;
    }

    /* Top context attachments strip */
    .attach-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 26px;
      flex-wrap: nowrap;
      overflow: hidden;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 25px;
      max-width: 152px;
      padding: 0 5px 0 7px;
      border-radius: 999px;
      background: var(--pg-aip-chip-bg, #F3F2EE);
      border: 1px solid var(--pg-aip-chip-border, rgba(23, 23, 23, 0.075));
      color: var(--pg-aip-ink, #171717);
      font-size: 11px;
      font-weight: 560;
      letter-spacing: -0.01em;
      overflow: hidden;
      flex: 0 1 auto;
      transition:
        max-width 240ms cubic-bezier(0.32, 1.15, 0.36, 1),
        opacity 180ms ease,
        padding 220ms ease,
        margin 220ms ease,
        transform 220ms cubic-bezier(0.32, 1.15, 0.36, 1),
        border-color 160ms ease;
    }

    .chip.is-removing {
      max-width: 0;
      opacity: 0;
      padding: 0;
      margin: 0 -3px;
      border-color: transparent;
      transform: scale(0.84);
      pointer-events: none;
    }

    .chip-icon {
      width: 14px;
      height: 14px;
      border-radius: 4px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }

    .chip-name {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 600;
    }

    .chip-x {
      appearance: none;
      border: 0;
      padding: 0;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: transparent;
      color: var(--pg-aip-muted, #8A8780);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex: 0 0 auto;
      transition: background-color 140ms ease, color 140ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .chip-x:hover {
      background: var(--pg-aip-chip-x-hover, rgba(23, 23, 23, 0.08));
      color: var(--pg-aip-ink, #171717);
    }

    .chip-x:active {
      transform: scale(0.85);
    }

    .restore-btn {
      appearance: none;
      height: 25px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px dashed var(--pg-aip-restore-border, rgba(79, 70, 229, 0.36));
      background: var(--pg-aip-restore-bg, rgba(79, 70, 229, 0.07));
      color: var(--mode-color, #4F46E5);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 650;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      animation: chip-in 260ms cubic-bezier(0.32, 1.25, 0.36, 1);
      transition: background-color 150ms ease, transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .restore-btn:hover {
      background: rgba(var(--mode-rgb, 79, 70, 229), 0.14);
    }

    .restore-btn:active {
      transform: scale(0.95);
    }

    @keyframes chip-in {
      from { opacity: 0; transform: scale(0.88); }
      to { opacity: 1; transform: scale(1); }
    }

    /* Middle input & fluid voice waveform container */
    .input-stage {
      position: relative;
      height: 38px;
      border-radius: 12px;
      background: var(--pg-aip-well-bg, #F6F5F1);
      border: 1px solid var(--pg-aip-well-border, rgba(23, 23, 23, 0.06));
      display: flex;
      align-items: center;
      overflow: hidden;
      transition: border-color 180ms ease, box-shadow 180ms ease;
    }

    .input-stage:focus-within {
      border-color: rgba(var(--mode-rgb, 79, 70, 229), 0.42);
      box-shadow: 0 0 0 2.5px rgba(var(--mode-rgb, 79, 70, 229), 0.11);
    }

    .prompt-input {
      appearance: none;
      border: 0;
      background: transparent;
      width: 100%;
      height: 100%;
      padding: 0 34px 0 11px;
      color: var(--pg-aip-ink, #171717);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 480;
      letter-spacing: -0.005em;
      outline: none;
      user-select: text;
      transition: opacity 200ms ease, transform 220ms ease;
    }

    .prompt-input::placeholder {
      color: var(--pg-aip-placeholder, #8E8B84);
    }

    .quick-fill-btn {
      position: absolute;
      right: 6px;
      top: 50%;
      transform: translateY(-50%);
      appearance: none;
      border: 0;
      width: 22px;
      height: 22px;
      border-radius: 7px;
      background: transparent;
      color: var(--pg-aip-muted, #8E8B84);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease, opacity 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .quick-fill-btn:hover {
      background: var(--pg-aip-chip-x-hover, rgba(23, 23, 23, 0.08));
      color: var(--mode-color, #4F46E5);
    }

    .capsule.is-voice .prompt-input,
    .capsule.is-voice .quick-fill-btn {
      opacity: 0;
      transform: scale(0.96);
      pointer-events: none;
    }

    .voice-layer {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      opacity: 0;
      transform: scale(0.96);
      pointer-events: none;
      transition: opacity 220ms ease, transform 240ms cubic-bezier(0.22, 1.2, 0.36, 1);
    }

    .capsule.is-voice .voice-layer {
      opacity: 1;
      transform: scale(1);
    }

    .voice-canvas {
      display: block;
      width: 100%;
      height: 38px;
    }

    .voice-tag {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--pg-aip-voice-tag-bg, rgba(255, 255, 255, 0.85));
      border: 1px solid rgba(79, 70, 229, 0.22);
      color: #4F46E5;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
    }

    /* Streaming status bar (collapses cleanly when idle) */
    .stream-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 0;
      padding: 0 9px;
      border-radius: 10px;
      background: rgba(var(--mode-rgb, 79, 70, 229), 0.09);
      border: 1px solid transparent;
      opacity: 0;
      overflow: hidden;
      transition:
        height 260ms cubic-bezier(0.32, 1.15, 0.36, 1),
        opacity 200ms ease,
        border-color 200ms ease;
    }

    .capsule.is-generating .stream-bar {
      height: 28px;
      opacity: 1;
      border-color: rgba(var(--mode-rgb, 79, 70, 229), 0.22);
    }

    .stream-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 650;
      color: var(--mode-color, #4F46E5);
    }

    .stream-dots {
      display: inline-flex;
      gap: 3px;
    }

    .stream-dots i {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--mode-color, #4F46E5);
      animation: dot-breathe 900ms ease-in-out infinite;
    }

    .stream-dots i:nth-child(2) { animation-delay: 140ms; }
    .stream-dots i:nth-child(3) { animation-delay: 280ms; }

    @keyframes dot-breathe {
      0%, 100% { opacity: 0.3; transform: scale(0.8); }
      50% { opacity: 1; transform: scale(1.2); }
    }

    /* Bottom toolbar: 3-mode spring pill + mic & send */
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .mode-seg {
      position: relative;
      display: inline-grid;
      grid-template-columns: repeat(3, 56px);
      height: 30px;
      padding: 2.5px;
      border-radius: 999px;
      background: var(--pg-aip-seg-bg, #EFECE6);
      border: 1px solid var(--pg-aip-seg-border, rgba(23, 23, 23, 0.06));
    }

    .mode-thumb {
      position: absolute;
      top: 2.5px;
      left: 2.5px;
      width: 56px;
      height: 23px;
      border-radius: 999px;
      background: var(--pg-aip-thumb-bg, #FFFFFF);
      box-shadow:
        0 2px 6px -1px rgba(15, 23, 42, 0.14),
        0 0 0 1px rgba(var(--mode-rgb, 79, 70, 229), 0.18);
      transform: translateX(56px);
      transition:
        transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1),
        box-shadow 220ms ease;
      pointer-events: none;
    }

    .mode-btn {
      position: relative;
      z-index: 2;
      appearance: none;
      border: 0;
      padding: 0;
      background: transparent;
      color: var(--pg-aip-muted, #787671);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      cursor: pointer;
      transition: color 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .mode-btn.is-active {
      color: var(--pg-aip-ink, #171717);
      font-weight: 660;
    }

    .mode-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      flex: 0 0 auto;
    }

    .actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .mic-btn {
      appearance: none;
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-aip-mic-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-aip-mic-bg, #F5F4F0);
      color: var(--pg-aip-ink-soft, #525252);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition:
        background-color 180ms ease,
        border-color 180ms ease,
        color 180ms ease,
        transform 150ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .mic-btn:hover {
      border-color: rgba(79, 70, 229, 0.34);
      color: #4F46E5;
    }

    .mic-btn.is-active {
      background: rgba(79, 70, 229, 0.14);
      border-color: rgba(79, 70, 229, 0.45);
      color: #4F46E5;
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
    }

    .mic-btn:active {
      transform: scale(0.92);
    }

    .send-btn {
      position: relative;
      appearance: none;
      width: 32px;
      height: 32px;
      padding: 0;
      border-radius: 50%;
      border: 0;
      background: var(--mode-color, #4F46E5);
      color: #FFFFFF;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.35),
        0 6px 14px -4px rgba(var(--mode-rgb, 79, 70, 229), 0.52);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      overflow: hidden;
      transition:
        background-color 260ms ease,
        box-shadow 260ms ease,
        transform 160ms cubic-bezier(0.22, 1.35, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .send-btn:hover {
      filter: brightness(1.06);
      transform: translateY(-1px);
    }

    .send-btn:active {
      transform: scale(0.92);
    }

    .send-icon {
      display: block;
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
    }

    .send-btn.is-launching .send-icon {
      animation: plane-launch 640ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes plane-launch {
      0% { transform: translate(0, 0) scale(1); opacity: 1; }
      45% { transform: translate(15px, -15px) scale(0.65); opacity: 0; }
      50% { transform: translate(-12px, 12px) scale(0.65); opacity: 0; }
      100% { transform: translate(0, 0) scale(1); opacity: 1; }
    }

    .mode-btn:focus-visible,
    .mic-btn:focus-visible,
    .send-btn:focus-visible,
    .restore-btn:focus-visible,
    .chip-x:focus-visible {
      outline: 2px solid var(--mode-color, #4F46E5);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .mode-thumb,
      .chip,
      .stream-bar,
      .voice-layer,
      .prompt-input {
        transition-duration: 0.01ms !important;
      }
      .send-btn.is-launching .send-icon,
      .stream-dots i {
        animation: none !important;
      }
    }
  </style>

  <div class="outer-shell" id="outer-shell">
    <div class="capsule" id="capsule">
      <div class="attach-strip" id="attach-strip" aria-label="Attached context files"></div>

      <div class="input-stage">
        <input type="text" class="prompt-input" id="prompt-input" placeholder="Ask anything or drop files to reason…" aria-label="Multimodal AI prompt input"/>
        <button type="button" class="quick-fill-btn" id="quick-fill-btn" title="Insert sample prompt" aria-label="Insert sample prompt">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/>
          </svg>
        </button>

        <div class="voice-layer" aria-hidden="true">
          <canvas class="voice-canvas" id="voice-canvas"></canvas>
          <span class="voice-tag" id="voice-timer">00:00</span>
        </div>
      </div>

      <div class="stream-bar" id="stream-bar" role="status" aria-live="polite">
        <span class="stream-left">
          <span class="stream-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>Generating response…</span>
        </span>
      </div>

      <div class="toolbar">
        <div class="mode-seg" role="tablist" aria-label="Reasoning mode">
          <div class="mode-thumb" id="mode-thumb" aria-hidden="true"></div>
          <button type="button" class="mode-btn" role="tab" data-mode="fast" aria-selected="false">
            <span class="mode-dot" style="background:#10B981"></span>
            <span>Fast</span>
          </button>
          <button type="button" class="mode-btn is-active" role="tab" data-mode="think" aria-selected="true">
            <span class="mode-dot" style="background:#4F46E5"></span>
            <span>Think</span>
          </button>
          <button type="button" class="mode-btn" role="tab" data-mode="search" aria-selected="false">
            <span class="mode-dot" style="background:#0EA5E9"></span>
            <span>Search</span>
          </button>
        </div>

        <div class="actions">
          <button type="button" class="mic-btn" id="mic-btn" aria-label="Toggle voice input" aria-pressed="false">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="2.5" width="6" height="11" rx="3"/>
              <path d="M5 10.5a7 7 0 0 0 14 0"/>
              <line x1="12" y1="17.5" x2="12" y2="21"/>
            </svg>
          </button>
          <button type="button" class="send-btn" id="send-btn" aria-label="Send prompt">
            <svg class="send-icon" width="14.5" height="14.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 2L11 13"/>
              <path d="M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
`;

export class PgMultimodalAiPromptCapsule extends HTMLElement {
  static get observedAttributes() {
    return ['mode', 'glow'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.getElementById('outer-shell');
    this._capsule = this.shadowRoot.getElementById('capsule');
    this._attachStrip = this.shadowRoot.getElementById('attach-strip');
    this._input = this.shadowRoot.getElementById('prompt-input');
    this._quickFillBtn = this.shadowRoot.getElementById('quick-fill-btn');
    this._canvas = this.shadowRoot.getElementById('voice-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._voiceTimer = this.shadowRoot.getElementById('voice-timer');
    this._modeThumb = this.shadowRoot.getElementById('mode-thumb');
    this._modeBtns = [...this.shadowRoot.querySelectorAll('.mode-btn')];
    this._micBtn = this.shadowRoot.getElementById('mic-btn');
    this._sendBtn = this.shadowRoot.getElementById('send-btn');

    this._mode = 'think';
    this._glow = 65;
    this._attachments = DEFAULT_ATTACHMENTS.map((a) => ({ ...a }));
    this._voiceMode = false;
    this._generating = false;
    this._voiceStart = 0;
    this._dpr = 2;
    this._raf = 0;
    this._phase = 0;
    this._timers = [];

    this._onMicClick = this._onMicClick.bind(this);
    this._onSendClick = this._onSendClick.bind(this);
    this._onQuickFill = this._onQuickFill.bind(this);
    this._onInputKeyDown = this._onInputKeyDown.bind(this);
    this._tickVoice = this._tickVoice.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._renderAttachments();
    this._applyModeVisuals();

    this._micBtn.addEventListener('click', this._onMicClick);
    this._sendBtn.addEventListener('click', this._onSendClick);
    this._quickFillBtn.addEventListener('click', this._onQuickFill);
    this._input.addEventListener('keydown', this._onInputKeyDown);
    this._modeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const m = btn.dataset.mode;
        if (m && MODES[m]) {
          this._setMode(m, true);
        }
      });
    });
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._clearTimers();
    this._micBtn.removeEventListener('click', this._onMicClick);
    this._sendBtn.removeEventListener('click', this._onSendClick);
    this._quickFillBtn.removeEventListener('click', this._onQuickFill);
    this._input.removeEventListener('keydown', this._onInputKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(WAVE_W * dpr);
    this._canvas.height = Math.round(WAVE_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const rawMode = String(this.getAttribute('mode') || '').trim().toLowerCase();
    if (MODES[rawMode]) {
      this._mode = rawMode;
    }
    const rawGlow = parseFloat(this.getAttribute('glow'));
    if (Number.isFinite(rawGlow)) {
      this._glow = clamp(rawGlow, 0, 100);
    }
    this._applyModeVisuals();
  }

  reset() {
    this._clearTimers();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._voiceMode = false;
    this._generating = false;
    this._mode = 'think';
    this._glow = 65;
    this._attachments = DEFAULT_ATTACHMENTS.map((a) => ({ ...a }));
    this._input.value = '';
    this._capsule.classList.remove('is-voice', 'is-generating');
    this._micBtn.classList.remove('is-active');
    this._micBtn.setAttribute('aria-pressed', 'false');
    this._sendBtn.classList.remove('is-launching');
    this._renderAttachments();
    this._applyModeVisuals();
  }

  _setMode(mode, emit = true) {
    if (!MODES[mode]) return;
    this._mode = mode;
    this._applyModeVisuals();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-mode-change', {
        bubbles: true,
        composed: true,
        detail: { mode }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'mode', value: mode }
      }));
    }
  }

  _applyModeVisuals() {
    const def = MODES[this._mode] || MODES.think;
    const idx = this._mode === 'fast' ? 0 : this._mode === 'think' ? 1 : 2;
    this._shell.style.setProperty('--mode-color', def.color);
    this._shell.style.setProperty('--mode-rgb', def.colorRgb);
    this._shell.style.setProperty('--glow-k', (this._glow / 100).toFixed(3));
    this._modeThumb.style.transform = `translateX(${idx * 56}px)`;
    this._input.placeholder = def.placeholder;

    this._modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === this._mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  _renderAttachments() {
    this._attachStrip.textContent = '';

    if (this._attachments.length === 0) {
      const restore = document.createElement('button');
      restore.type = 'button';
      restore.className = 'restore-btn';
      restore.innerHTML = `<span>+ Attach</span>`;
      restore.addEventListener('click', (e) => {
        e.stopPropagation();
        this._attachments = DEFAULT_ATTACHMENTS.map((a) => ({ ...a }));
        this._renderAttachments();
      });
      this._attachStrip.append(restore);
      return;
    }

    for (const att of this._attachments) {
      const chip = document.createElement('span');
      chip.className = 'chip';

      const iconSvg = att.kind === 'doc'
        ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="${att.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`
        : `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="${att.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;

      chip.innerHTML = `
        <span class="chip-icon" style="background:${att.accent}18" aria-hidden="true">${iconSvg}</span>
        <span class="chip-name">${att.name}</span>
        <button type="button" class="chip-x" aria-label="Remove ${att.name}">
          <svg width="9.5" height="9.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;

      const closeBtn = chip.querySelector('.chip-x');
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._prefersReducedMotion()) {
          this._attachments = this._attachments.filter((a) => a.id !== att.id);
          this._renderAttachments();
          return;
        }
        chip.classList.add('is-removing');
        this._timers.push(setTimeout(() => {
          this._attachments = this._attachments.filter((a) => a.id !== att.id);
          this._renderAttachments();
        }, 230));
      });

      this._attachStrip.append(chip);
    }
  }

  _onQuickFill(event) {
    event.stopPropagation();
    const def = MODES[this._mode] || MODES.think;
    this._input.value = def.sample;
    this._input.focus();
  }

  _onInputKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this._triggerSend();
    }
  }

  _onMicClick(event) {
    event.stopPropagation();
    this._voiceMode = !this._voiceMode;
    this._capsule.classList.toggle('is-voice', this._voiceMode);
    this._micBtn.classList.toggle('is-active', this._voiceMode);
    this._micBtn.setAttribute('aria-pressed', String(this._voiceMode));

    if (this._voiceMode) {
      this._voiceStart = performance.now();
      this._voiceTimer.textContent = '00:00';
      this._startVoiceLoop();
    } else {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }

    this.dispatchEvent(new CustomEvent('pg-voice-toggle', {
      bubbles: true,
      composed: true,
      detail: { voice: this._voiceMode }
    }));
  }

  _onSendClick(event) {
    event.stopPropagation();
    this._triggerSend();
  }

  _triggerSend() {
    if (this._generating) return;

    const def = MODES[this._mode] || MODES.think;
    if (this._voiceMode) {
      this._voiceMode = false;
      this._capsule.classList.remove('is-voice');
      this._micBtn.classList.remove('is-active');
      this._micBtn.setAttribute('aria-pressed', 'false');
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (!this._input.value.trim()) {
        this._input.value = def.sample;
      }
    }

    const promptText = this._input.value.trim() || def.sample;
    this._generating = true;
    this._capsule.classList.add('is-generating');

    if (!this._prefersReducedMotion()) {
      this._sendBtn.classList.remove('is-launching');
      void this._sendBtn.offsetWidth;
      this._sendBtn.classList.add('is-launching');
      this._timers.push(setTimeout(() => this._sendBtn.classList.remove('is-launching'), 660));
    }

    this.dispatchEvent(new CustomEvent('pg-prompt-send', {
      bubbles: true,
      composed: true,
      detail: {
        mode: this._mode,
        prompt: promptText,
        attachments: this._attachments.map((a) => a.name)
      }
    }));

    this._timers.push(setTimeout(() => {
      this._generating = false;
      this._capsule.classList.remove('is-generating');
      this._input.value = '';
    }, 2000));
  }

  _startVoiceLoop() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(this._tickVoice);
  }

  _tickVoice(now) {
    if (!this._voiceMode) {
      this._raf = 0;
      return;
    }

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    const sec = Math.floor((now - this._voiceStart) / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    this._voiceTimer.textContent = `${mm}:${ss}`;

    const reduced = this._prefersReducedMotion();
    this._phase += reduced ? 0 : 0.068;

    const ctx = this._ctx;
    ctx.clearRect(0, 0, WAVE_W, WAVE_H);

    // Multi-ribbon indigo-cyan fluid voice waveform
    const ribbons = [
      { amp: 10.5, freq: 0.044, speed: 1.0, alpha: 0.92, width: 2.0 },
      { amp: 7.5, freq: 0.062, speed: -1.35, alpha: 0.56, width: 1.5 },
      { amp: 5.2, freq: 0.088, speed: 1.85, alpha: 0.34, width: 1.2 }
    ];

    const grad = ctx.createLinearGradient(12, 0, WAVE_W - 52, 0);
    grad.addColorStop(0, 'rgba(79, 70, 229, 0.08)');
    grad.addColorStop(0.28, '#4F46E5');
    grad.addColorStop(0.68, '#0EA5E9');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0.06)');

    for (const r of ribbons) {
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = r.width;
      ctx.lineCap = 'round';
      ctx.beginPath();

      const drawW = WAVE_W - 56;
      for (let x = 10; x <= drawW; x += 2) {
        const norm = (x - 10) / (drawW - 10);
        const envelope = Math.sin(norm * Math.PI);
        const mod = 0.68 + 0.32 * Math.sin(this._phase * 0.7 + norm * 4);
        const y = WAVE_H * 0.5 + Math.sin(x * r.freq + this._phase * r.speed) * r.amp * envelope * mod;
        if (x === 10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (!reduced) {
      this._raf = requestAnimationFrame(this._tickVoice);
    } else {
      this._raf = 0;
    }
  }
}

if (!customElements.get('pg-multimodal-ai-prompt-capsule')) {
  customElements.define('pg-multimodal-ai-prompt-capsule', PgMultimodalAiPromptCapsule);
}
