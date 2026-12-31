const DEFAULT_LABEL = 'Publish changes';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 340px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);

      /* Light Hardware Action Pill Defaults */
      --idle-bg: var(--pg-mab-idle-bg, linear-gradient(180deg, #2A2927 0%, #171717 100%));
      --idle-fg: var(--pg-mab-idle-fg, #FAFAF8);
      --idle-border: var(--pg-mab-idle-border, rgba(23, 23, 23, 0.2));
      --idle-spec: var(--pg-mab-idle-spec, rgba(255, 255, 255, 0.2));
      --idle-shadow: var(--pg-mab-idle-shadow, 0 2px 4px rgba(23, 23, 23, 0.14), 0 10px 24px -6px rgba(23, 23, 23, 0.24));

      --surface-bg: var(--pg-toast-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F2 100%));
      --surface-border: var(--pg-toast-border, rgba(23, 23, 23, 0.1));
      --surface-spec: var(--pg-toast-spec, rgba(255, 255, 255, 0.98));
      --surface-shadow: var(--pg-toast-shadow, 0 1px 2px rgba(23, 23, 23, 0.06), 0 10px 22px -6px rgba(23, 23, 23, 0.12));

      --dock-bg: var(--pg-toast-dock-bg, rgba(23, 23, 23, 0.055));
      --dock-border: var(--pg-toast-dock-border, rgba(23, 23, 23, 0.075));
      --dock-shadow: var(--pg-toast-dock-shadow, inset 0 1px 2px rgba(23, 23, 23, 0.07), 0 1px 0 rgba(255, 255, 255, 0.85));
      --key-bg: var(--pg-comp-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F2F0EC 100%));
      --key-shadow: var(--pg-comp-key-shadow, 0 1px 2px rgba(23, 23, 23, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.94));
      --key-pressed: var(--pg-comp-key-pressed, inset 0 1.5px 3px rgba(23, 23, 23, 0.2));

      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
      --accent: #FF6B4A;
      --amber: var(--pg-c-amber, #D97706);
      --emerald: var(--pg-c-emerald, #059669);
      --emerald-bg: var(--pg-c-emerald-bg, rgba(16, 185, 129, 0.12));
      --rose: var(--pg-c-rose, #DC2626);
      --rose-bg: var(--pg-c-rose-bg, rgba(239, 68, 68, 0.11));

      /* Success Tone Defaults (Emerald) */
      --ok-ink: var(--emerald);
      --ok-ring: rgba(16, 185, 129, 0.34);
      --ok-halo: rgba(16, 185, 129, 0.18);
      --ok-wash: var(--emerald-bg);
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
      padding: 10px 0 4px;
      background: transparent;
      user-select: none;
    }

    .stage[data-tone="Amber"] {
      --ok-ink: var(--accent);
      --ok-ring: rgba(255, 107, 74, 0.38);
      --ok-halo: rgba(255, 107, 74, 0.18);
      --ok-wash: rgba(255, 107, 74, 0.12);
    }

    /* ---------- Morphing Pill Shell & Button ---------- */
    .btn-shell {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 46px;
    }

    .btn-shell[data-shake="true"] {
      animation: micro-shake 360ms cubic-bezier(0.36, 0.07, 0.19, 0.97) 1;
    }

    .morph-btn {
      appearance: none;
      position: relative;
      height: 44px;
      width: 174px;
      padding: 0;
      border-radius: 999px;
      border: 1px solid var(--idle-border);
      background: var(--idle-bg);
      color: var(--idle-fg);
      box-shadow:
        inset 0 1px 0 var(--idle-spec),
        var(--idle-shadow);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: -0.01em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: pointer;
      will-change: width, transform;
    }

    .stage[data-ready="true"] .morph-btn {
      transition:
        width 420ms cubic-bezier(0.34, 1.32, 0.64, 1),
        background 240ms ease,
        border-color 240ms ease,
        color 200ms ease,
        box-shadow 260ms ease,
        transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .morph-btn:active {
      transform: scale(0.95);
    }

    /* Loading Compact Capsule */
    .morph-btn[data-phase="loading"] {
      background: var(--surface-bg);
      color: var(--ink);
      border-color: color-mix(in srgb, var(--amber) 34%, var(--surface-border));
      box-shadow:
        inset 0 1px 0 var(--surface-spec),
        0 0 0 3px rgba(245, 158, 11, 0.14),
        var(--surface-shadow);
      animation: loading-breathe 1.6s ease-in-out infinite;
    }

    /* Success Confirmation Capsule */
    .morph-btn[data-phase="success"] {
      background: var(--surface-bg);
      color: var(--ok-ink);
      border-color: var(--ok-ring);
      box-shadow:
        inset 0 1px 0 var(--surface-spec),
        0 0 0 3px var(--ok-halo),
        var(--surface-shadow);
    }

    /* Error Capsule */
    .morph-btn[data-phase="error"] {
      background: var(--surface-bg);
      color: var(--rose);
      border-color: rgba(220, 38, 38, 0.36);
      box-shadow:
        inset 0 1px 0 var(--surface-spec),
        0 0 0 3px rgba(239, 68, 68, 0.16),
        var(--surface-shadow);
    }

    /* ---------- Layered Morph Content Views ---------- */
    .layer {
      position: absolute;
      inset: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 0 18px;
      white-space: nowrap;
      opacity: 0;
      transform: scale(0.86);
      pointer-events: none;
      transition:
        opacity 180ms ease,
        transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .morph-btn[data-phase="idle"] .layer-idle,
    .morph-btn[data-phase="loading"] .layer-loading,
    .morph-btn[data-phase="success"] .layer-success,
    .morph-btn[data-phase="error"] .layer-error {
      opacity: 1;
      transform: scale(1);
    }

    /* Rotating Amber Fine Halo */
    .spinner-ring {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: conic-gradient(
        from 0deg,
        transparent 0deg,
        rgba(245, 158, 11, 0.18) 100deg,
        #F59E0B 250deg,
        #FF6B4A 320deg,
        #FDE68A 352deg,
        transparent 360deg
      );
      -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.3px), #000 calc(100% - 1.6px));
      mask: radial-gradient(farthest-side, transparent calc(100% - 2.3px), #000 calc(100% - 1.6px));
      animation: spin-cw 0.9s linear infinite;
    }

    .badge-circle {
      width: 19px;
      height: 19px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .badge-ok {
      background: var(--ok-wash);
      color: var(--ok-ink);
    }

    .badge-err {
      background: var(--rose-bg);
      color: var(--rose);
    }

    .check-path {
      stroke-dasharray: 22;
      stroke-dashoffset: 22;
      transition: stroke-dashoffset 340ms cubic-bezier(0.22, 1, 0.36, 1) 110ms;
    }

    .morph-btn[data-phase="success"] .check-path {
      stroke-dashoffset: 0;
    }

    /* ---------- Hidden Intrinsic Width Mirror ---------- */
    .mirror {
      position: absolute;
      top: -9999px;
      left: 0;
      visibility: hidden;
      pointer-events: none;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 0 20px;
      border: 1px solid transparent;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    .mirror-ico {
      width: 19px;
      height: 19px;
      flex-shrink: 0;
    }

    /* ---------- Minimal Micro Test Bar ---------- */
    .dock {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px;
      border-radius: 11px;
      background: var(--dock-bg);
      border: 1px solid var(--dock-border);
      box-shadow: var(--dock-shadow);
    }

    .dock-btn {
      appearance: none;
      height: 25px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: 11px;
      font-weight: 550;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      white-space: nowrap;
      transition: color 140ms ease, background 150ms ease, border-color 150ms ease, box-shadow 150ms ease, transform 110ms ease;
    }

    .dock-btn:hover {
      color: var(--ink);
      background: var(--key-bg);
      border-color: var(--surface-border);
      box-shadow: var(--key-shadow);
    }

    .dock-btn:active {
      transform: scale(0.94);
      box-shadow: var(--key-pressed);
    }

    .dock-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
    }

    .dot-run { background: var(--emerald); }
    .dot-err { background: var(--rose); }
    .dot-rst { background: var(--muted); opacity: 0.7; }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    @keyframes spin-cw {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes loading-breathe {
      0%, 100% {
        box-shadow: inset 0 1px 0 var(--surface-spec), 0 0 0 2.5px rgba(245, 158, 11, 0.12), var(--surface-shadow);
      }
      50% {
        box-shadow: inset 0 1px 0 var(--surface-spec), 0 0 0 4.5px rgba(245, 158, 11, 0.24), var(--surface-shadow);
      }
    }

    @keyframes micro-shake {
      0%, 100% { transform: translateX(0); }
      16% { transform: translateX(-5.5px); }
      34% { transform: translateX(5px); }
      52% { transform: translateX(-3.2px); }
      72% { transform: translateX(1.8px); }
      88% { transform: translateX(-0.8px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .morph-btn,
      .layer,
      .check-path {
        transition: none !important;
      }
      .morph-btn[data-phase="loading"],
      .spinner-ring,
      .btn-shell[data-shake="true"] {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" data-el="stage" data-tone="Emerald" data-ready="false">
    <div class="btn-shell" data-el="shell" data-shake="false">
      <button type="button" class="morph-btn" data-el="btn" data-phase="idle" aria-live="polite">
        <span class="layer layer-idle">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><polyline points="12 5 19 12 12 19"/>
          </svg>
          <span data-el="idle-text">Publish changes</span>
        </span>

        <span class="layer layer-loading" aria-label="Submitting">
          <span class="spinner-ring" aria-hidden="true"></span>
        </span>

        <span class="layer layer-success">
          <span class="badge-circle badge-ok" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path class="check-path" d="M3.2 8.4L6.5 11.7L12.8 4.8"/>
            </svg>
          </span>
          <span>Published</span>
        </span>

        <span class="layer layer-error">
          <span class="badge-circle badge-err" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="8" y1="4.2" x2="8" y2="8.7"/>
              <circle cx="8" cy="11.6" r="0.8" fill="currentColor" stroke="none"/>
            </svg>
          </span>
          <span>Try again</span>
        </span>
      </button>
    </div>

    <div class="mirror" data-el="mirror" aria-hidden="true">
      <span class="mirror-ico"></span>
      <span data-el="mirror-text">Publish changes</span>
    </div>

    <div class="dock" role="group" aria-label="Action button demo controls">
      <button type="button" class="dock-btn" data-el="run-btn">
        <span class="dock-dot dot-run" aria-hidden="true"></span>
        <span>Run Flow</span>
      </button>
      <button type="button" class="dock-btn" data-el="err-btn">
        <span class="dock-dot dot-err" aria-hidden="true"></span>
        <span>Error</span>
      </button>
      <button type="button" class="dock-btn" data-el="rst-btn">
        <span class="dock-dot dot-rst" aria-hidden="true"></span>
        <span>Reset</span>
      </button>
    </div>
  </div>
`;

export class PgMorphingActionButton extends HTMLElement {
  static observedAttributes = ['label', 'duration', 'tone', 'auto-reset'];

  #els = {};
  #bound = false;
  #phase = 'idle';
  #label = DEFAULT_LABEL;
  #duration = 1.1;
  #autoReset = true;
  #timers = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this.#els = {
        stage: q('[data-el="stage"]'),
        shell: q('[data-el="shell"]'),
        btn: q('[data-el="btn"]'),
        idleText: q('[data-el="idle-text"]'),
        mirror: q('[data-el="mirror"]'),
        mirrorText: q('[data-el="mirror-text"]'),
        runBtn: q('[data-el="run-btn"]'),
        errBtn: q('[data-el="err-btn"]'),
        rstBtn: q('[data-el="rst-btn"]')
      };

      this.#els.btn.addEventListener('click', () => {
        if (this.#phase === 'loading') return;
        if (this.#phase === 'success') {
          this.reset();
        } else {
          this.runFlow();
        }
      });
      this.#els.runBtn.addEventListener('click', () => this.runFlow());
      this.#els.errBtn.addEventListener('click', () => this.triggerError());
      this.#els.rstBtn.addEventListener('click', () => this.reset());
      this.#bound = true;
    }

    this.#syncFromAttributes();
    requestAnimationFrame(() => {
      this.#syncWidth();
      requestAnimationFrame(() => {
        if (this.#els.stage) this.#els.stage.dataset.ready = 'true';
      });
    });
  }

  disconnectedCallback() {
    this.#clearTimers();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#syncFromAttributes();
  }

  reset() {
    this.#clearTimers();
    this.#phase = 'idle';
    this.#els.shell.dataset.shake = 'false';
    this.#render();
  }

  runFlow() {
    this.#clearTimers();
    this.#phase = 'loading';
    this.#els.shell.dataset.shake = 'false';
    this.#render();
    this.#emit('loading');

    const loadMs = Math.round(this.#duration * 1000);
    this.#schedule(() => {
      this.#phase = 'success';
      this.#render();
      this.#emit('success');

      if (this.#autoReset) {
        this.#schedule(() => {
          if (this.#phase === 'success') {
            this.#phase = 'idle';
            this.#render();
          }
        }, 1650);
      }
    }, loadMs);
  }

  triggerError() {
    this.#clearTimers();
    this.#phase = 'error';
    this.#render();
    this.#emit('error');

    this.#els.shell.dataset.shake = 'false';
    void this.#els.shell.offsetWidth;
    this.#els.shell.dataset.shake = 'true';
    this.#schedule(() => {
      if (this.#els.shell) this.#els.shell.dataset.shake = 'false';
    }, 400);
  }

  #emit(phase) {
    this.dispatchEvent(new CustomEvent('pg-action-state', {
      detail: { state: phase, label: this.#label },
      bubbles: true,
      composed: true
    }));
  }

  #syncFromAttributes() {
    const rawLabel = this.getAttribute('label');
    this.#label = rawLabel && rawLabel.trim() ? rawLabel.trim() : DEFAULT_LABEL;

    const rawDur = Number(this.getAttribute('duration'));
    this.#duration = Number.isFinite(rawDur) ? Math.max(0.4, Math.min(2.5, rawDur)) : 1.1;

    const tone = this.getAttribute('tone') === 'Amber' ? 'Amber' : 'Emerald';
    this.#els.stage.dataset.tone = tone;
    this.#autoReset = this.getAttribute('auto-reset') !== 'false';

    this.#els.idleText.textContent = this.#label;
    this.#render();
  }

  #render() {
    this.#els.btn.dataset.phase = this.#phase;
    this.#syncWidth();
  }

  #syncWidth() {
    if (!this.#els.btn || !this.#els.mirror) return;
    if (this.#phase === 'loading') {
      this.#els.btn.style.width = '52px';
      return;
    }

    const text = this.#phase === 'success'
      ? 'Published'
      : this.#phase === 'error'
        ? 'Try again'
        : this.#label;
    this.#els.mirrorText.textContent = text;
    const measured = Math.ceil(this.#els.mirror.offsetWidth) + 8;
    const clamped = Math.max(122, Math.min(280, measured));
    this.#els.btn.style.width = `${clamped}px`;
  }

  #schedule(fn, ms) {
    const id = setTimeout(() => {
      this.#timers = this.#timers.filter((item) => item !== id);
      fn();
    }, ms);
    this.#timers.push(id);
    return id;
  }

  #clearTimers() {
    for (const id of this.#timers) clearTimeout(id);
    this.#timers = [];
  }
}

if (!customElements.get('pg-morphing-action-button')) {
  customElements.define('pg-morphing-action-button', PgMorphingActionButton);
}
