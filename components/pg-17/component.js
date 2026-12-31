const STATES = ['idle', 'listening', 'thinking', 'speaking'];
const PALETTES = ['Amber', 'Jade', 'Monochrome'];

const WAVE_TARGETS = {
  idle:      { amp: 1.6,  freq: 1.6, speed: 0.7,  opacity: 0.28 },
  listening: { amp: 8.5,  freq: 2.3, speed: 2.2,  opacity: 0.76 },
  thinking:  { amp: 6.2,  freq: 3.6, speed: 3.4,  opacity: 0.86 },
  speaking:  { amp: 14.2, freq: 2.8, speed: 4.2,  opacity: 0.95 }
};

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
      --pace: 1;
      --ripple: 1;

      /* Palette defaults: Amber (Light Frosted Glass) */
      --orb-core: var(--pg-orb-amber-core, #FFF7ED);
      --orb-mid: var(--pg-orb-amber-mid, #FDBA74);
      --orb-deep: var(--pg-orb-amber-deep, #EA580C);
      --orb-edge: var(--pg-orb-amber-edge, #9A3412);
      --lobe-1: var(--pg-orb-amber-l1, #FF6B4A);
      --lobe-2: var(--pg-orb-amber-l2, #FBBF24);
      --lobe-3: var(--pg-orb-amber-l3, #FDBA74);
      --ribbon-a: var(--pg-orb-amber-ra, rgba(255, 255, 255, 0.92));
      --ribbon-b: var(--pg-orb-amber-rb, rgba(255, 237, 213, 0.65));
      --ring-color: var(--pg-orb-amber-ring, rgba(234, 88, 12, 0.34));
      --glow-shadow: var(--pg-orb-amber-shadow, rgba(234, 88, 12, 0.28));
      --rim-light: var(--pg-orb-rim-light, rgba(255, 255, 255, 0.78));
      --rim-dark: var(--pg-orb-rim-dark, rgba(41, 24, 15, 0.18));
      --caustic-color: var(--pg-orb-caustic, rgba(255, 247, 237, 0.68));
      --led-color: #FF6B4A;

      /* Hardware Deck Tokens */
      --deck-bg: var(--pg-deck-bg, #E8E6E1);
      --deck-border: var(--pg-deck-border, rgba(23, 23, 23, 0.09));
      --deck-shadow: var(--pg-deck-shadow, inset 0 1px 2px rgba(23, 23, 23, 0.08), 0 1px 0 rgba(255, 255, 255, 0.82), 0 6px 16px rgba(23, 23, 23, 0.06));
      --key-bg: var(--pg-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F4F3F0 100%));
      --key-active-bg: var(--pg-key-active-bg, #FFFFFF);
      --key-border: var(--pg-key-border, rgba(23, 23, 23, 0.1));
      --key-shadow: var(--pg-key-shadow, 0 1px 2px rgba(23, 23, 23, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.92));
      --key-pressed-shadow: var(--pg-key-pressed-shadow, inset 0 1.5px 3px rgba(23, 23, 23, 0.18));
      --lcd-bg: var(--pg-lcd-bg, rgba(23, 23, 23, 0.055));
      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
    }

    :host([palette="Jade"]) {
      --orb-core: var(--pg-orb-jade-core, #ECFDF5);
      --orb-mid: var(--pg-orb-jade-mid, #6EE7B7);
      --orb-deep: var(--pg-orb-jade-deep, #0D9488);
      --orb-edge: var(--pg-orb-jade-edge, #115E59);
      --lobe-1: var(--pg-orb-jade-l1, #14B8A6);
      --lobe-2: var(--pg-orb-jade-l2, #6EE7B7);
      --lobe-3: var(--pg-orb-jade-l3, #A7F3D0);
      --ribbon-a: var(--pg-orb-jade-ra, rgba(255, 255, 255, 0.92));
      --ribbon-b: var(--pg-orb-jade-rb, rgba(209, 250, 229, 0.65));
      --ring-color: var(--pg-orb-jade-ring, rgba(13, 148, 136, 0.34));
      --glow-shadow: var(--pg-orb-jade-shadow, rgba(13, 148, 136, 0.26));
      --caustic-color: var(--pg-orb-jade-caustic, rgba(236, 253, 245, 0.66));
      --led-color: #10B981;
    }

    :host([palette="Monochrome"]) {
      --orb-core: var(--pg-orb-mono-core, #FAFAF9);
      --orb-mid: var(--pg-orb-mono-mid, #D6D3D1);
      --orb-deep: var(--pg-orb-mono-deep, #78716C);
      --orb-edge: var(--pg-orb-mono-edge, #292524);
      --lobe-1: var(--pg-orb-mono-l1, #A8A29E);
      --lobe-2: var(--pg-orb-mono-l2, #F5F5F4);
      --lobe-3: var(--pg-orb-mono-l3, #57534E);
      --ribbon-a: var(--pg-orb-mono-ra, rgba(255, 255, 255, 0.9));
      --ribbon-b: var(--pg-orb-mono-rb, rgba(231, 229, 228, 0.56));
      --ring-color: var(--pg-orb-mono-ring, rgba(87, 83, 78, 0.28));
      --glow-shadow: var(--pg-orb-mono-shadow, rgba(41, 37, 36, 0.2));
      --caustic-color: var(--pg-orb-mono-caustic, rgba(250, 250, 249, 0.62));
      --led-color: #FF6B4A;
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      padding: 4px 0 2px;
      background: transparent;
      user-select: none;
    }

    /* ---------- Optical 112px Multi-Layer Fluid Orb ---------- */
    .orb-well {
      position: relative;
      width: 152px;
      height: 132px;
      display: grid;
      place-items: center;
    }

    .ambient-shadow {
      position: absolute;
      bottom: 2px;
      left: 50%;
      width: 92px;
      height: 22px;
      transform: translateX(-50%);
      border-radius: 50%;
      background: radial-gradient(ellipse at center, var(--glow-shadow) 0%, rgba(23, 23, 23, 0.14) 48%, transparent 74%);
      filter: blur(8px);
      pointer-events: none;
      transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-state="idle"] .ambient-shadow {
      opacity: 0.45;
      transform: translateX(-50%) scale(0.88);
    }

    .stage[data-state="listening"] .ambient-shadow {
      opacity: 0.78;
      transform: translateX(-50%) scale(1.06);
    }

    .stage[data-state="thinking"] .ambient-shadow {
      opacity: 0.68;
      transform: translateX(-50%) scale(0.95);
    }

    .stage[data-state="speaking"] .ambient-shadow {
      opacity: 0.96;
      transform: translateX(-50%) scale(1.16);
    }

    /* Concentric Acoustic Ripples & Orbital Track */
    .ripples {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      pointer-events: none;
    }

    .ripple {
      position: absolute;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      border: 1px solid var(--ring-color);
      opacity: 0;
      transform: scale(1);
    }

    .stage[data-state="listening"] .ripple-1 {
      animation: ripple-wave calc(2.2s / var(--pace)) cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }
    .stage[data-state="listening"] .ripple-2 {
      animation: ripple-wave calc(2.2s / var(--pace)) cubic-bezier(0.16, 1, 0.3, 1) calc(0.73s / var(--pace)) infinite;
    }
    .stage[data-state="listening"] .ripple-3 {
      animation: ripple-wave calc(2.2s / var(--pace)) cubic-bezier(0.16, 1, 0.3, 1) calc(1.46s / var(--pace)) infinite;
    }

    .stage[data-state="speaking"] .ripple-1 {
      border-width: 1.25px;
      animation: speak-halo calc(1.3s / var(--pace)) ease-in-out infinite;
    }
    .stage[data-state="speaking"] .ripple-2 {
      animation: speak-halo calc(1.3s / var(--pace)) ease-in-out calc(0.45s / var(--pace)) infinite;
    }

    .orbit-track {
      position: absolute;
      width: 124px;
      height: 124px;
      border-radius: 50%;
      border: 1px dashed var(--ring-color);
      opacity: 0;
      transform: scale(0.94);
      transition: opacity 360ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage[data-state="thinking"] .orbit-track {
      opacity: 0.78;
      transform: scale(1);
      animation: spin-cw calc(6s / var(--pace)) linear infinite;
    }

    /* Interactive Orb Button */
    .orb-btn {
      appearance: none;
      position: relative;
      padding: 0;
      border: 0;
      background: transparent;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      cursor: pointer;
      display: block;
      transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
        filter 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .orb-btn:active {
      transform: scale(0.95) !important;
      transition-duration: 120ms;
    }

    .stage[data-state="idle"] .orb-btn {
      filter: saturate(0.32) brightness(0.98);
      animation: idle-breathe calc(4.8s / var(--pace)) ease-in-out infinite;
    }

    .stage[data-state="listening"] .orb-btn {
      transform: scale(1.04);
      animation: listen-morph calc(2.4s / var(--pace)) ease-in-out infinite;
    }

    .stage[data-state="thinking"] .orb-btn {
      transform: scale(0.98);
      animation: think-pulse calc(1.8s / var(--pace)) ease-in-out infinite;
    }

    .stage[data-state="speaking"] .orb-btn {
      transform: scale(1.03);
      filter: saturate(1.12);
      animation: speak-breathe calc(1.25s / var(--pace)) ease-in-out infinite;
    }

    .orb-shell {
      display: block;
      position: relative;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
      isolation: isolate;
      background: radial-gradient(
        circle at 34% 28%,
        var(--orb-core) 0%,
        var(--orb-mid) 36%,
        var(--orb-deep) 74%,
        var(--orb-edge) 100%
      );
      box-shadow:
        0 14px 28px -8px var(--glow-shadow),
        0 4px 10px -2px rgba(23, 23, 23, 0.14);
      transition: box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Rotating Organic Blurred Fluid Mesh Inside Sphere */
    .mesh-layer {
      display: block;
      position: absolute;
      inset: -12px;
      filter: blur(14px);
      transform-origin: center center;
      transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 420ms ease;
      animation: spin-cw calc(14s / var(--pace)) linear infinite;
    }

    .stage[data-state="idle"] .mesh-layer {
      opacity: 0.48;
      animation-duration: calc(20s / var(--pace));
    }

    .stage[data-state="listening"] .mesh-layer {
      opacity: 0.86;
      animation-duration: calc(9s / var(--pace));
    }

    .stage[data-state="thinking"] .mesh-layer {
      opacity: 0.96;
      transform: scale(0.7);
      animation-duration: calc(2.4s / var(--pace));
    }

    .stage[data-state="speaking"] .mesh-layer {
      opacity: 1;
      transform: scale(1.06);
      animation-duration: calc(4.2s / var(--pace));
    }

    .lobe {
      display: block;
      position: absolute;
      border-radius: 50%;
      mix-blend-mode: screen;
    }

    .lobe-1 {
      width: 78px;
      height: 78px;
      top: 10px;
      left: 8px;
      background: radial-gradient(circle, var(--lobe-1) 0%, transparent 72%);
      animation: drift-a calc(5.5s / var(--pace)) ease-in-out infinite alternate;
    }

    .lobe-2 {
      width: 72px;
      height: 72px;
      bottom: 8px;
      right: 8px;
      background: radial-gradient(circle, var(--lobe-2) 0%, transparent 70%);
      animation: drift-b calc(4.6s / var(--pace)) ease-in-out infinite alternate;
    }

    .lobe-3 {
      width: 60px;
      height: 60px;
      top: 34px;
      left: 36px;
      background: radial-gradient(circle, var(--lobe-3) 0%, transparent 70%);
      opacity: 0.85;
    }

    /* Internal Luminous Fluid Acoustic Ribbon */
    .ribbon-svg {
      display: block;
      position: absolute;
      inset: 0;
      width: 112px;
      height: 112px;
      z-index: 3;
      pointer-events: none;
    }

    .ribbon-path-a {
      fill: none;
      stroke: var(--ribbon-a);
      stroke-width: 2;
      stroke-linecap: round;
      filter: drop-shadow(0 0 4px var(--ribbon-a));
    }

    .ribbon-path-b {
      fill: none;
      stroke: var(--ribbon-b);
      stroke-width: 1.25;
      stroke-linecap: round;
    }

    /* Internal Caustic Bottom Bounce */
    .caustic {
      display: block;
      position: absolute;
      inset: 0;
      z-index: 4;
      background: radial-gradient(ellipse 64% 26% at 50% 94%, var(--caustic-color) 0%, transparent 72%);
      pointer-events: none;
      mix-blend-mode: soft-light;
    }

    /* Curved Optical Lens Specular Highlight */
    .specular {
      display: block;
      position: absolute;
      top: 7px;
      left: 16px;
      width: 52px;
      height: 24px;
      z-index: 5;
      border-radius: 50%;
      background: radial-gradient(ellipse at 50% 42%, var(--rim-light) 0%, transparent 74%);
      opacity: 0.72;
      transform: rotate(-24deg);
      pointer-events: none;
    }

    .glint {
      display: block;
      position: absolute;
      top: 22px;
      right: 22px;
      width: 7px;
      height: 4px;
      z-index: 5;
      border-radius: 50%;
      background: var(--rim-light);
      opacity: 0.52;
      transform: rotate(32deg);
      filter: blur(0.8px);
      pointer-events: none;
    }

    /* Fresnel Glass Rim */
    .rim {
      display: block;
      position: absolute;
      inset: 0;
      z-index: 6;
      border-radius: 50%;
      box-shadow:
        inset 0 2px 3px var(--rim-light),
        inset 0 -8px 16px var(--rim-dark),
        inset 0 0 0 1px rgba(255, 255, 255, 0.22);
      pointer-events: none;
    }

    /* ---------- Precision Hardware Control Deck ---------- */
    .deck {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 38px;
      padding: 4px;
      border-radius: 999px;
      background: var(--deck-bg);
      border: 1px solid var(--deck-border);
      box-shadow: var(--deck-shadow);
    }

    .mic-btn {
      appearance: none;
      position: relative;
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 999px;
      border: 1px solid var(--key-border);
      background: var(--key-bg);
      color: var(--ink);
      box-shadow: var(--key-shadow);
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 140ms ease,
        color 160ms ease;
    }

    .mic-btn:active {
      transform: scale(0.94);
      box-shadow: var(--key-pressed-shadow);
    }

    .mic-led {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 4.5px;
      height: 4.5px;
      border-radius: 50%;
      background: var(--muted);
      opacity: 0.45;
      transition: background-color 200ms ease, opacity 200ms ease, box-shadow 200ms ease;
    }

    .stage:not([data-state="idle"]) .mic-led {
      background: var(--led-color);
      opacity: 1;
      box-shadow: 0 0 5px var(--led-color);
    }

    .mode-rail {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }

    .mode-btn {
      appearance: none;
      border: 0;
      height: 28px;
      padding: 0 8px;
      border-radius: 999px;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: -0.01em;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 160ms ease,
        box-shadow 180ms ease,
        transform 120ms ease;
    }

    .mode-btn:hover { color: var(--ink); }
    .mode-btn:active { transform: scale(0.95); }

    .mode-btn[aria-pressed="true"] {
      background: var(--key-active-bg);
      color: var(--ink);
      font-weight: 600;
      box-shadow: var(--key-shadow);
    }

    .chrono {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 26px;
      min-width: 48px;
      padding: 0 7px;
      margin-left: 1px;
      border-radius: 999px;
      background: var(--lcd-bg);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.02em;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }

    .stage:not([data-state="idle"]) .chrono {
      color: var(--ink);
    }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    /* ---------- Physics Keyframes ---------- */
    @keyframes spin-cw {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes drift-a {
      from { transform: translate(-6px, -4px) scale(0.94); }
      to { transform: translate(10px, 8px) scale(1.08); }
    }

    @keyframes drift-b {
      from { transform: translate(6px, 5px) scale(1.06); }
      to { transform: translate(-9px, -7px) scale(0.92); }
    }

    @keyframes idle-breathe {
      0%, 100% { transform: scale(0.96); }
      50% { transform: scale(1.0); }
    }

    @keyframes listen-morph {
      0%, 100% { transform: scale(1.02, 1.04); }
      33% { transform: scale(1.06, 1.01); }
      66% { transform: scale(1.01, 1.06); }
    }

    @keyframes think-pulse {
      0%, 100% { transform: scale(0.96); }
      50% { transform: scale(1.01); }
    }

    @keyframes speak-breathe {
      0%, 100% { transform: scale(1.02); }
      40% { transform: scale(1.065); }
      70% { transform: scale(1.005); }
    }

    @keyframes ripple-wave {
      0% {
        opacity: calc(0.65 * min(1, var(--ripple)));
        transform: scale(1.0);
      }
      100% {
        opacity: 0;
        transform: scale(calc(1 + 0.42 * var(--ripple)));
      }
    }

    @keyframes speak-halo {
      0%, 100% {
        opacity: calc(0.18 * min(1, var(--ripple)));
        transform: scale(1.03);
      }
      50% {
        opacity: calc(0.55 * min(1, var(--ripple)));
        transform: scale(calc(1.06 + 0.14 * var(--ripple)));
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .orb-btn, .mesh-layer, .lobe, .ripple, .orbit-track {
        animation: none !important;
      }
      .orb-btn, .mesh-layer, .ambient-shadow, .mode-btn, .mic-btn {
        transition: none;
      }
    }
  </style>

  <div class="stage" data-el="stage" data-state="speaking">
    <div class="orb-well">
      <div class="ambient-shadow" aria-hidden="true"></div>
      <div class="ripples" aria-hidden="true">
        <span class="ripple ripple-1"></span>
        <span class="ripple ripple-2"></span>
        <span class="ripple ripple-3"></span>
        <span class="orbit-track"></span>
      </div>

      <button type="button" class="orb-btn" data-el="orb" aria-label="Cycle ambient voice orb state">
        <span class="orb-shell">
          <span class="mesh-layer" aria-hidden="true">
            <span class="lobe lobe-1"></span>
            <span class="lobe lobe-2"></span>
            <span class="lobe lobe-3"></span>
          </span>
          <svg class="ribbon-svg" viewBox="0 0 112 112" aria-hidden="true">
            <path class="ribbon-path-b" data-el="wave-b" d="M 10 56 Q 56 56 102 56"/>
            <path class="ribbon-path-a" data-el="wave-a" d="M 10 56 Q 56 56 102 56"/>
          </svg>
          <span class="caustic" aria-hidden="true"></span>
          <span class="specular" aria-hidden="true"></span>
          <span class="glint" aria-hidden="true"></span>
          <span class="rim" aria-hidden="true"></span>
        </span>
      </button>
    </div>

    <div class="deck" role="group" aria-label="Voice orb hardware controls">
      <button type="button" class="mic-btn" data-el="mic" aria-label="Toggle microphone listening">
        <span class="mic-led" aria-hidden="true"></span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="9" y="2" width="6" height="11" rx="3"/>
          <path d="M5 10a7 7 0 0 0 14 0"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      </button>

      <div class="mode-rail" role="group" aria-label="Voice states">
        <button type="button" class="mode-btn" data-mode="idle" aria-pressed="false">Idle</button>
        <button type="button" class="mode-btn" data-mode="listening" aria-pressed="false">Listen</button>
        <button type="button" class="mode-btn" data-mode="thinking" aria-pressed="false">Think</button>
        <button type="button" class="mode-btn" data-mode="speaking" aria-pressed="true">Speak</button>
      </div>

      <span class="chrono" data-el="chrono" aria-live="off">02.40</span>
    </div>
  </div>
`;

export class PgAmbientVoiceOrb extends HTMLElement {
  static observedAttributes = ['palette', 'state', 'pace', 'ripple'];

  #els = {};
  #bound = false;
  #state = 'speaking';
  #pace = 1;
  #raf = null;
  #lastTs = 0;
  #phase = 0;
  #elapsed = 2.4;
  #curAmp = 14.2;
  #curFreq = 2.8;
  #curOpacity = 0.95;
  #reducedMotion = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      this.#els = {
        stage: this.shadowRoot.querySelector('[data-el="stage"]'),
        orb: this.shadowRoot.querySelector('[data-el="orb"]'),
        mic: this.shadowRoot.querySelector('[data-el="mic"]'),
        waveA: this.shadowRoot.querySelector('[data-el="wave-a"]'),
        waveB: this.shadowRoot.querySelector('[data-el="wave-b"]'),
        chrono: this.shadowRoot.querySelector('[data-el="chrono"]'),
        modes: [...this.shadowRoot.querySelectorAll('.mode-btn')]
      };

      this.#els.orb.addEventListener('click', () => {
        const next = STATES[(STATES.indexOf(this.#state) + 1) % STATES.length];
        this.#setState(next, true);
      });

      this.#els.mic.addEventListener('click', () => {
        const next = this.#state === 'idle' ? 'listening' : 'idle';
        this.#setState(next, true);
      });

      for (const btn of this.#els.modes) {
        btn.addEventListener('click', () => this.#setState(btn.dataset.mode, true));
      }

      this.#reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
      this.#bound = true;
    }

    this.#sync();
    this.#startLoop();
  }

  disconnectedCallback() {
    this.#stopLoop();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#sync();
  }

  reset() {
    this.#elapsed = 0;
    this.#sync();
  }

  #setState(next, resetChrono = false) {
    this.#state = STATES.includes(next) ? next : 'speaking';
    this.#els.stage.dataset.state = this.#state;
    for (const btn of this.#els.modes) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === this.#state));
    }
    if (resetChrono) {
      this.#elapsed = this.#state === 'idle' ? 0 : 0.01;
      this.#els.chrono.textContent = this.#formatChrono(this.#elapsed);
    }
    if (this.#reducedMotion) {
      this.#drawStaticWave();
    }
    this.dispatchEvent(new CustomEvent('pg-orb-state', {
      detail: { state: this.#state },
      bubbles: true,
      composed: true
    }));
  }

  #formatChrono(sec) {
    const clamped = sec % 100;
    return clamped.toFixed(2).padStart(5, '0');
  }

  #buildWavePath(amp, freq, phase, phaseShift, scaleB = 1) {
    const steps = 28;
    const xStart = 12;
    const xEnd = 100;
    const midY = 56;
    let d = '';
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = xStart + (xEnd - xStart) * t;
      const env = Math.sin(Math.PI * t);
      const envelope = env * env;
      const y = midY +
        Math.sin(t * Math.PI * freq + phase + phaseShift) * amp * envelope * scaleB +
        Math.cos(t * Math.PI * (freq * 1.7) - phase * 1.35 + phaseShift) * (amp * 0.34) * envelope * scaleB;
      d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  }

  #drawStaticWave() {
    const target = WAVE_TARGETS[this.#state] || WAVE_TARGETS.speaking;
    this.#els.waveA.setAttribute('d', this.#buildWavePath(target.amp * 0.75, target.freq, 0.8, 0, 1));
    this.#els.waveB.setAttribute('d', this.#buildWavePath(target.amp * 0.55, target.freq * 0.85, 1.9, 1.1, 0.8));
    this.#els.waveA.style.opacity = String(target.opacity);
    this.#els.waveB.style.opacity = String(target.opacity * 0.6);
  }

  #startLoop() {
    this.#stopLoop();
    if (this.#reducedMotion) {
      this.#drawStaticWave();
      return;
    }

    this.#lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.#lastTs) / 1000));
      this.#lastTs = now;

      const target = WAVE_TARGETS[this.#state] || WAVE_TARGETS.speaking;
      const lerp = 1 - Math.exp(-dt * 7.5);
      this.#curAmp += (target.amp - this.#curAmp) * lerp;
      this.#curFreq += (target.freq - this.#curFreq) * lerp;
      this.#curOpacity += (target.opacity - this.#curOpacity) * lerp;
      this.#phase += dt * target.speed * this.#pace;

      const breathMod = this.#state === 'speaking'
        ? 0.78 + 0.32 * Math.sin(this.#phase * 1.8)
        : this.#state === 'listening'
          ? 0.82 + 0.25 * Math.sin(this.#phase * 1.1)
          : 1;

      const dA = this.#buildWavePath(this.#curAmp * breathMod, this.#curFreq, this.#phase, 0, 1);
      const dB = this.#buildWavePath(this.#curAmp * breathMod, this.#curFreq * 0.88, -this.#phase * 0.82, 1.4, 0.72);
      this.#els.waveA.setAttribute('d', dA);
      this.#els.waveB.setAttribute('d', dB);
      this.#els.waveA.style.opacity = this.#curOpacity.toFixed(2);
      this.#els.waveB.style.opacity = (this.#curOpacity * 0.62).toFixed(2);

      if (this.#state !== 'idle') {
        this.#elapsed += dt;
        this.#els.chrono.textContent = this.#formatChrono(this.#elapsed);
      }

      this.#raf = requestAnimationFrame(tick);
    };

    this.#raf = requestAnimationFrame(tick);
  }

  #stopLoop() {
    if (this.#raf) {
      cancelAnimationFrame(this.#raf);
      this.#raf = null;
    }
  }

  #sync() {
    const pal = this.getAttribute('palette');
    if (!PALETTES.includes(pal)) {
      this.setAttribute('palette', 'Amber');
      return;
    }
    const rawPace = Number(this.getAttribute('pace'));
    this.#pace = Number.isFinite(rawPace) ? Math.max(0.5, Math.min(2.0, rawPace)) : 1.0;
    const rawRipple = Number(this.getAttribute('ripple'));
    const ripple = Number.isFinite(rawRipple) ? Math.max(0, Math.min(1.5, rawRipple)) : 1.0;

    this.style.setProperty('--pace', String(this.#pace));
    this.style.setProperty('--ripple', String(ripple));

    const nextState = this.getAttribute('state') || 'speaking';
    this.#setState(nextState, false);
    this.#els.chrono.textContent = this.#formatChrono(this.#state === 'idle' ? 0 : this.#elapsed);
  }
}

if (!customElements.get('pg-ambient-voice-orb')) {
  customElements.define('pg-ambient-voice-orb', PgAmbientVoiceOrb);
}
