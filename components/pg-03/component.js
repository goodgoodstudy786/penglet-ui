const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 404px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      --card-bg: var(--pg-c-bg, #FFFFFF);
      --stone: var(--pg-c-surface, #F5F5F2);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.07));
      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-c-muted, #737373);
      --teal: var(--pg-c-teal, #0F766E);
      --teal-soft: var(--pg-c-teal-bg, #F0FDFA);
    }

    :host([hidden]) {
      display: none !important;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .shell {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 14px 15px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      min-width: 0;
      box-shadow: var(--pg-c-shadow, 0 10px 28px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04));
    }

    .prompt-row {
      background: var(--stone);
      border-radius: 11px;
      padding: 8px 11px;
      font-size: 12.5px;
      line-height: 1.4;
      color: var(--pg-c-ink-soft, #404040);
    }

    .thinking-row {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 11.5px;
      font-weight: 500;
      color: var(--teal);
      min-height: 16px;
    }

    .thinking-row[data-active="false"] {
      color: var(--muted);
      font-weight: 400;
    }

    .thinking-row[hidden] {
      display: none;
    }

    .bars {
      display: inline-flex;
      align-items: center;
      gap: 2.5px;
      height: 11px;
    }

    .bar {
      width: 2.5px;
      height: 100%;
      border-radius: 2px;
      background: var(--teal);
      transform-origin: center;
      opacity: 0.45;
    }

    .thinking-row[data-active="true"] .bar {
      animation: pulse-bar 860ms cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .thinking-row[data-active="true"] .bar:nth-child(2) { animation-delay: 140ms; }
    .thinking-row[data-active="true"] .bar:nth-child(3) { animation-delay: 280ms; }
    .thinking-row[data-active="false"] .bars { display: none; }

    .answer-box {
      min-height: 58px;
      font-size: 13px;
      line-height: 1.52;
      color: var(--ink);
      overflow-wrap: anywhere;
    }

    .caret {
      display: inline-block;
      width: 6px;
      height: 13px;
      margin-left: 2px;
      vertical-align: -2px;
      border-radius: 2px;
      background: var(--teal);
      animation: caret-blink 760ms steps(2, start) infinite;
    }

    .caret[hidden] {
      display: none;
    }

    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }

    .metrics {
      font-size: 11.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .btn {
      font: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-height: 29px;
      padding: 0 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      border: 0;
      background: var(--stone);
      color: var(--ink);
      transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn:hover {
      background: var(--pg-c-surface-hover, #E8E8E4);
    }

    .btn:active {
      transform: scale(0.97);
    }

    .btn:focus-visible {
      outline: 2px solid var(--teal);
      outline-offset: 2px;
    }

    .btn[data-mode="stop"] {
      background: var(--teal-soft);
      color: var(--teal);
    }

    .btn[data-mode="stop"]:hover {
      background: var(--pg-c-teal-bg, #CCFBF1);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    @keyframes pulse-bar {
      0%, 100% { transform: scaleY(0.45); opacity: 0.4; }
      50% { transform: scaleY(1); opacity: 1; }
    }

    @keyframes caret-blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.15; }
    }

    @media (prefers-reduced-motion: reduce) {
      .thinking-row[data-active="true"] .bar, .caret { animation: none; opacity: 0.85; }
      .btn { transition: none; }
    }
  </style>

  <section class="shell" aria-label="Streaming agent response" part="shell">
    <div class="prompt-row" data-el="prompt"></div>

    <div class="thinking-row" data-el="thinking" data-active="false" hidden>
      <span class="bars" aria-hidden="true">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </span>
      <span data-el="thinking-label">Inspecting trace logs...</span>
    </div>

    <div class="answer-box">
      <span data-el="text"></span><span class="caret" data-el="caret" hidden aria-hidden="true"></span>
    </div>

    <div class="footer">
      <span class="metrics" data-el="metrics">0 tokens</span>
      <button type="button" class="btn" data-el="toggle" data-mode="stop">
        <span data-el="btn-icon" aria-hidden="true"></span>
        <span data-el="btn-label">Stop</span>
      </button>
    </div>

    <span class="sr-only" role="status" aria-live="polite" data-el="live"></span>
  </section>
`;

const STOP_SVG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>`;
const REPLAY_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;

export class PgStreamingChat extends HTMLElement {
  static observedAttributes = ['prompt', 'response', 'speed', 'thinking-ms', 'show-thinking'];

  #phase = 'idle';
  #timer = null;
  #index = 0;
  #els = {};
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      prompt: shadow.querySelector('[data-el="prompt"]'),
      thinking: shadow.querySelector('[data-el="thinking"]'),
      thinkingLabel: shadow.querySelector('[data-el="thinking-label"]'),
      text: shadow.querySelector('[data-el="text"]'),
      caret: shadow.querySelector('[data-el="caret"]'),
      metrics: shadow.querySelector('[data-el="metrics"]'),
      toggle: shadow.querySelector('[data-el="toggle"]'),
      btnIcon: shadow.querySelector('[data-el="btn-icon"]'),
      btnLabel: shadow.querySelector('[data-el="btn-label"]'),
      live: shadow.querySelector('[data-el="live"]')
    };
  }

  get prompt() {
    return this.getAttribute('prompt') || 'Why did webhook latency spike after 04:00 UTC?';
  }
  set prompt(v) { this.setAttribute('prompt', String(v ?? '')); }

  get response() {
    return this.getAttribute('response') ||
      'Retry queue backed up on us-east-2 after TLS cert rotation. 412 webhooks queued for 18s until workers scaled to 12 instances.';
  }
  set response(v) { this.setAttribute('response', String(v ?? '')); }

  get speed() {
    const n = Number(this.getAttribute('speed'));
    return Number.isFinite(n) && n >= 8 ? Math.min(n, 200) : 28;
  }
  set speed(v) { this.setAttribute('speed', String(v)); }

  get thinkingMs() {
    const raw = this.getAttribute('thinking-ms');
    if (raw === null) return 800;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? Math.min(n, 5000) : 800;
  }
  set thinkingMs(v) { this.setAttribute('thinking-ms', String(v)); }

  get showThinking() {
    if (!this.hasAttribute('show-thinking')) return true;
    const raw = this.getAttribute('show-thinking');
    return raw !== 'false' && raw !== '0';
  }
  set showThinking(v) {
    this.setAttribute('show-thinking', v ? 'true' : 'false');
  }

  get phase() { return this.#phase; }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.toggle.addEventListener('click', this.#onToggle);
      this.#bound = true;
    }
    this.#els.prompt.textContent = this.prompt;
    this.start();
  }

  disconnectedCallback() {
    this.#clearTimer();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'prompt') {
      this.#els.prompt.textContent = this.prompt;
      return;
    }
    this.start();
  }

  reset() {
    this.start();
  }

  start() {
    this.#clearTimer();
    this.#index = 0;
    this.#els.text.textContent = '';
    this.#els.prompt.textContent = this.prompt;
    this.dispatchEvent(new CustomEvent('pg-stream-start', { bubbles: true, composed: true }));

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const waitMs = this.showThinking ? (reducedMotion ? Math.min(this.thinkingMs, 200) : this.thinkingMs) : 0;

    if (waitMs > 0) {
      this.#phase = 'thinking';
      this.#syncUI();
      this.#timer = setTimeout(() => this.#beginStreaming(), waitMs);
    } else {
      this.#beginStreaming();
    }
  }

  stop() {
    if (this.#phase !== 'thinking' && this.#phase !== 'streaming') return;
    this.#clearTimer();
    this.#phase = 'stopped';
    this.#syncUI();
    this.#announce('Streaming stopped.');
    this.dispatchEvent(new CustomEvent('pg-stream-stop', {
      bubbles: true,
      composed: true,
      detail: { renderedChars: this.#index }
    }));
  }

  #beginStreaming() {
    this.#phase = 'streaming';
    this.#syncUI();

    const full = this.response;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepChars = reducedMotion ? 6 : 2;
    const interval = reducedMotion ? Math.max(12, Math.floor(this.speed / 2)) : this.speed;

    const tick = () => {
      if (this.#phase !== 'streaming') return;
      this.#index = Math.min(full.length, this.#index + stepChars);
      this.#els.text.textContent = full.slice(0, this.#index);
      this.#updateMetrics();

      if (this.#index >= full.length) {
        this.#phase = 'done';
        this.#syncUI();
        this.#announce('Response complete.');
        this.dispatchEvent(new CustomEvent('pg-stream-complete', {
          bubbles: true,
          composed: true,
          detail: { renderedChars: this.#index }
        }));
        return;
      }
      this.#timer = setTimeout(tick, interval);
    };

    tick();
  }

  #onToggle = () => {
    if (this.#phase === 'thinking' || this.#phase === 'streaming') {
      this.stop();
    } else {
      this.start();
    }
  };

  #clearTimer() {
    clearTimeout(this.#timer);
    this.#timer = null;
  }

  #updateMetrics() {
    const tokens = Math.max(0, Math.round(this.#index / 4));
    if (this.#phase === 'thinking') {
      this.#els.metrics.textContent = 'Reasoning...';
    } else if (this.#phase === 'stopped') {
      this.#els.metrics.textContent = `Stopped at ${tokens} tokens`;
    } else if (this.#phase === 'done') {
      this.#els.metrics.textContent = `${tokens} tokens · Done`;
    } else {
      this.#els.metrics.textContent = `${tokens} tokens`;
    }
  }

  #syncUI() {
    const p = this.#phase;
    const active = p === 'thinking' || p === 'streaming';

    if (!this.showThinking) {
      this.#els.thinking.hidden = true;
    } else if (p === 'thinking') {
      this.#els.thinking.hidden = false;
      this.#els.thinking.dataset.active = 'true';
      this.#els.thinkingLabel.textContent = 'Inspecting edge trace logs...';
    } else if (p === 'streaming' || p === 'done' || p === 'stopped') {
      const secs = (this.thinkingMs / 1000).toFixed(1);
      this.#els.thinking.hidden = this.thinkingMs <= 0;
      this.#els.thinking.dataset.active = 'false';
      this.#els.thinkingLabel.textContent = `Thought for ${secs}s`;
    }

    this.#els.caret.hidden = p !== 'streaming';
    this.#els.toggle.dataset.mode = active ? 'stop' : 'replay';
    this.#els.btnIcon.innerHTML = active ? STOP_SVG : REPLAY_SVG;
    this.#els.btnLabel.textContent = active ? 'Stop' : 'Replay';
    this.#updateMetrics();
  }

  #announce(msg) {
    this.#els.live.textContent = '';
    requestAnimationFrame(() => {
      this.#els.live.textContent = msg;
    });
  }
}

if (!customElements.get('pg-streaming-chat')) {
  customElements.define('pg-streaming-chat', PgStreamingChat);
}
