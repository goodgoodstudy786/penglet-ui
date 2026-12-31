const CANVAS_W = 320;
const CANVAS_H = 176;
const ORB_CX = 160;
const ORB_CY = 80;
const ORB_R = 54;

const MATERIALS = {
  peach: {
    label: 'Warm Peach',
    stops: [
      [255, 249, 242],
      [255, 217, 184],
      [255, 159, 102],
      [255, 118, 66],
      [246, 98, 54]
    ],
    sssInner: [255, 232, 198, 0.58],
    sssMid: [255, 182, 128, 0.24],
    bounce: [255, 240, 218, 0.78],
    bounceSoft: [255, 198, 154, 0.30],
    rimLight: [255, 255, 255, 0.76],
    rimWarm: [255, 224, 192, 0.44],
    shadow: [242, 124, 70, 0.20],
    caustic: [255, 196, 138, 0.36],
    wave: [255, 136, 78],
    aura: [255, 160, 108, 0.16],
    eyeGlow: [255, 238, 220, 0.55],
    specAlpha: 0.94
  },
  glacier: {
    label: 'Glacier Blue',
    stops: [
      [246, 252, 255],
      [204, 237, 255],
      [114, 200, 255],
      [56, 158, 255],
      [38, 132, 244]
    ],
    sssInner: [216, 246, 255, 0.56],
    sssMid: [130, 214, 255, 0.22],
    bounce: [228, 250, 255, 0.78],
    bounceSoft: [152, 224, 255, 0.30],
    rimLight: [255, 255, 255, 0.78],
    rimWarm: [204, 240, 255, 0.44],
    shadow: [58, 148, 236, 0.19],
    caustic: [148, 222, 255, 0.34],
    wave: [68, 168, 255],
    aura: [108, 196, 255, 0.16],
    eyeGlow: [224, 246, 255, 0.56],
    specAlpha: 0.95
  },
  obsidian: {
    label: 'Obsidian Pearl',
    stops: [
      [104, 102, 122],
      [58, 56, 70],
      [32, 31, 40],
      [20, 19, 26],
      [44, 42, 56]
    ],
    sssInner: [168, 164, 204, 0.24],
    sssMid: [110, 106, 144, 0.10],
    bounce: [214, 210, 238, 0.42],
    bounceSoft: [152, 148, 184, 0.18],
    rimLight: [255, 255, 255, 0.62],
    rimWarm: [198, 194, 228, 0.32],
    shadow: [26, 24, 36, 0.24],
    caustic: [188, 184, 220, 0.18],
    wave: [132, 128, 164],
    aura: [136, 132, 168, 0.12],
    eyeGlow: [255, 255, 255, 0.62],
    specAlpha: 0.88
  }
};

const VALID_MATERIALS = ['peach', 'glacier', 'obsidian'];
const VALID_STATES = ['idle', 'listening', 'thinking', 'speaking'];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpArr(a, b, t) {
  return a.map((v, i) => lerp(v, b[i], t));
}

function rgba(arr, alphaMul = 1) {
  const a = clamp((arr[3] ?? 1) * alphaMul, 0, 1);
  return `rgba(${Math.round(arr[0])}, ${Math.round(arr[1])}, ${Math.round(arr[2])}, ${a.toFixed(3)})`;
}

function rgb(arr) {
  return `rgb(${Math.round(arr[0])}, ${Math.round(arr[1])}, ${Math.round(arr[2])})`;
}

function clonePalette(mat) {
  return {
    stops: mat.stops.map((c) => c.slice()),
    sssInner: mat.sssInner.slice(),
    sssMid: mat.sssMid.slice(),
    bounce: mat.bounce.slice(),
    bounceSoft: mat.bounceSoft.slice(),
    rimLight: mat.rimLight.slice(),
    rimWarm: mat.rimWarm.slice(),
    shadow: mat.shadow.slice(),
    caustic: mat.caustic.slice(),
    wave: mat.wave.slice(),
    aura: mat.aura.slice(),
    eyeGlow: mat.eyeGlow.slice(),
    specAlpha: mat.specAlpha
  };
}

function blendPalette(curr, target, factor) {
  for (let i = 0; i < curr.stops.length; i++) {
    curr.stops[i] = lerpArr(curr.stops[i], target.stops[i], factor);
  }
  curr.sssInner = lerpArr(curr.sssInner, target.sssInner, factor);
  curr.sssMid = lerpArr(curr.sssMid, target.sssMid, factor);
  curr.bounce = lerpArr(curr.bounce, target.bounce, factor);
  curr.bounceSoft = lerpArr(curr.bounceSoft, target.bounceSoft, factor);
  curr.rimLight = lerpArr(curr.rimLight, target.rimLight, factor);
  curr.rimWarm = lerpArr(curr.rimWarm, target.rimWarm, factor);
  curr.shadow = lerpArr(curr.shadow, target.shadow, factor);
  curr.caustic = lerpArr(curr.caustic, target.caustic, factor);
  curr.wave = lerpArr(curr.wave, target.wave, factor);
  curr.aura = lerpArr(curr.aura, target.aura, factor);
  curr.eyeGlow = lerpArr(curr.eyeGlow, target.eyeGlow, factor);
  curr.specAlpha = lerp(curr.specAlpha, target.specAlpha, factor);
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 344px;
      min-width: 0;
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
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      width: 100%;
    }

    .orb-zone {
      position: relative;
      width: 320px;
      height: 176px;
      max-width: 100%;
      display: grid;
      place-items: center;
      touch-action: manipulation;
    }

    canvas {
      display: block;
      width: 320px;
      height: 176px;
      pointer-events: none;
    }

    .orb-hit {
      position: absolute;
      left: 50%;
      top: 80px;
      width: 120px;
      height: 120px;
      transform: translate(-50%, -50%);
      border: 0;
      border-radius: 999px;
      padding: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    .orb-hit:focus-visible {
      box-shadow: 0 0 0 2.5px var(--pg-orb-focus, #FF7A45);
    }

    .dock {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 7px 5px 9px;
      border-radius: 999px;
      background: var(--pg-orb-dock-bg, rgba(255, 255, 255, 0.84));
      border: 1px solid var(--pg-orb-dock-border, rgba(23, 23, 23, 0.08));
      box-shadow:
        0 6px 18px var(--pg-orb-dock-shadow, rgba(23, 23, 23, 0.06)),
        inset 0 1px 0 var(--pg-orb-dock-spec, rgba(255, 255, 255, 0.92));
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      max-width: 100%;
    }

    .swatches {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .swatch {
      position: relative;
      width: 16px;
      height: 16px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      cursor: pointer;
      background: transparent;
      display: grid;
      place-items: center;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .swatch::before {
      content: "";
      width: 12px;
      height: 12px;
      border-radius: 999px;
      display: block;
      box-shadow: inset 0 1.5px 2px rgba(255, 255, 255, 0.65);
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .swatch[data-material="peach"]::before {
      background: radial-gradient(circle at 32% 28%, #FFE7D1 0%, #FFA066 56%, #F26638 100%);
    }

    .swatch[data-material="glacier"]::before {
      background: radial-gradient(circle at 32% 28%, #E6F7FF 0%, #6AC4FF 56%, #2682F0 100%);
    }

    .swatch[data-material="obsidian"]::before {
      background: radial-gradient(circle at 32% 28%, #77748A 0%, #2C2A36 58%, #14131A 100%);
    }

    .swatch:hover {
      transform: scale(1.12);
    }

    .swatch[aria-pressed="true"] {
      box-shadow: 0 0 0 1.5px var(--pg-orb-swatch-ring, rgba(23, 23, 23, 0.34));
    }

    .swatch[aria-pressed="true"]::before {
      transform: scale(0.86);
    }

    .swatch:focus-visible,
    .state-btn:focus-visible {
      outline: 2px solid var(--pg-orb-focus, #FF7A45);
      outline-offset: 2px;
    }

    .divider {
      width: 1px;
      height: 14px;
      background: var(--pg-orb-divider, rgba(23, 23, 23, 0.10));
      flex-shrink: 0;
    }

    .states {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }

    .state-btn {
      appearance: none;
      border: 0;
      margin: 0;
      padding: 4px 8px;
      border-radius: 999px;
      background: transparent;
      color: var(--pg-orb-state-muted, #6E6D68);
      font-family: inherit;
      font-size: 11px;
      font-weight: 550;
      line-height: 1.1;
      letter-spacing: -0.01em;
      cursor: pointer;
      white-space: nowrap;
      transition:
        background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        color 180ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .state-btn:hover:not([aria-pressed="true"]) {
      color: var(--pg-orb-state-ink, #171717);
    }

    .state-btn:active {
      transform: scale(0.95);
    }

    .state-btn[aria-pressed="true"] {
      background: var(--pg-orb-pill-bg, #171717);
      color: var(--pg-orb-pill-fg, #FFFFFF);
      box-shadow: 0 2px 6px var(--pg-orb-pill-shadow, rgba(23, 23, 23, 0.16));
    }

    @media (prefers-reduced-motion: reduce) {
      .swatch,
      .swatch::before,
      .state-btn {
        transition: none;
      }
    }
  </style>

  <div class="stage">
    <div class="orb-zone" part="stage">
      <canvas width="320" height="176" aria-hidden="true"></canvas>
      <button
        type="button"
        class="orb-hit"
        aria-label="Luminous AI companion orb, click to bounce and smile"
      ></button>
    </div>

    <div class="dock" role="toolbar" aria-label="Companion orb appearance and state">
      <div class="swatches" role="group" aria-label="Material finish">
        <button type="button" class="swatch" data-material="peach" aria-label="Warm Peach" aria-pressed="true" title="Warm Peach"></button>
        <button type="button" class="swatch" data-material="glacier" aria-label="Glacier Blue" aria-pressed="false" title="Glacier Blue"></button>
        <button type="button" class="swatch" data-material="obsidian" aria-label="Obsidian Pearl" aria-pressed="false" title="Obsidian Pearl"></button>
      </div>
      <span class="divider" aria-hidden="true"></span>
      <div class="states" role="group" aria-label="Companion state">
        <button type="button" class="state-btn" data-state="idle" aria-pressed="true">Idle</button>
        <button type="button" class="state-btn" data-state="listening" aria-pressed="false">Listening</button>
        <button type="button" class="state-btn" data-state="thinking" aria-pressed="false">Thinking</button>
        <button type="button" class="state-btn" data-state="speaking" aria-pressed="false">Speaking</button>
      </div>
    </div>
  </div>
`;

export class PgLuminousAiOrbFace extends HTMLElement {
  static observedAttributes = ['material', 'state', 'tracking', 'blink'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._zone = this.shadowRoot.querySelector('.orb-zone');
    this._canvas = this.shadowRoot.querySelector('canvas');
    this._ctx = this._canvas.getContext('2d');
    this._orbHit = this.shadowRoot.querySelector('.orb-hit');
    this._swatches = Array.from(this.shadowRoot.querySelectorAll('.swatch'));
    this._stateBtns = Array.from(this.shadowRoot.querySelectorAll('.state-btn'));

    this._material = 'peach';
    this._state = 'idle';
    this._tracking = true;
    this._blinkEnabled = true;

    this._palette = clonePalette(MATERIALS.peach);
    this._dpr = 1;
    this._raf = 0;
    this._lastTs = 0;
    this._time = 0;

    // Gaze spring (normalized -1..1)
    this._pointerInside = false;
    this._targetGazeX = 0;
    this._targetGazeY = 0;
    this._gazeX = 0;
    this._gazeY = 0;
    this._gazeVx = 0;
    this._gazeVy = 0;

    // Jelly bounce spring
    this._squash = 0;
    this._squashV = 0;
    this._pressDown = false;

    // Smile easter egg
    this._happyTimer = 0;
    this._happyMix = 0;

    // Natural blink
    this._blinkCooldown = 3.2;
    this._blinkPhase = 0; // 0 = open, >0 animates 0..1
    this._blinkActive = false;

    // Continuous state morphs
    this._listenMix = 0;
    this._thinkMix = 0;
    this._speakMix = 0;

    this._reducedMotion = false;
    this._mq = null;

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onOrbDown = this._onOrbDown.bind(this);
    this._onOrbUp = this._onOrbUp.bind(this);
    this._onOrbClick = this._onOrbClick.bind(this);
    this._onDockClick = this._onDockClick.bind(this);
    this._onMqChange = this._onMqChange.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mq.matches;
    this._mq.addEventListener?.('change', this._onMqChange);

    this._setupCanvas();

    this.addEventListener('pointermove', this._onPointerMove);
    this.addEventListener('pointerleave', this._onPointerLeave);
    this._orbHit.addEventListener('pointerdown', this._onOrbDown);
    window.addEventListener('pointerup', this._onOrbUp);
    this._orbHit.addEventListener('click', this._onOrbClick);
    this.shadowRoot.querySelector('.dock').addEventListener('click', this._onDockClick);

    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  disconnectedCallback() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    this._mq?.removeEventListener?.('change', this._onMqChange);
    this.removeEventListener('pointermove', this._onPointerMove);
    this.removeEventListener('pointerleave', this._onPointerLeave);
    this._orbHit.removeEventListener('pointerdown', this._onOrbDown);
    window.removeEventListener('pointerup', this._onOrbUp);
    this._orbHit.removeEventListener('click', this._onOrbClick);
    this.shadowRoot.querySelector('.dock').removeEventListener('click', this._onDockClick);
  }

  attributeChangedCallback() {
    this._syncFromAttributes();
  }

  reset() {
    this._material = 'peach';
    this._state = 'idle';
    this._tracking = true;
    this._blinkEnabled = true;
    this.setAttribute('material', 'peach');
    this.setAttribute('state', 'idle');
    this.setAttribute('tracking', 'true');
    this.setAttribute('blink', 'true');

    this._pointerInside = false;
    this._targetGazeX = 0;
    this._targetGazeY = 0;
    this._happyTimer = 0;
    this._squash = 0;
    this._squashV = 0;
    this._pressDown = false;
    this._blinkCooldown = 3.2;
    this._blinkActive = false;
    this._blinkPhase = 0;
    this._updateControls();
  }

  _onMqChange(e) {
    this._reducedMotion = e.matches;
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(CANVAS_W * dpr);
    this._canvas.height = Math.round(CANVAS_H * dpr);
  }

  _syncFromAttributes() {
    const rawMat = (this.getAttribute('material') || 'peach').trim().toLowerCase();
    this._material = VALID_MATERIALS.includes(rawMat) ? rawMat : 'peach';

    const rawState = (this.getAttribute('state') || 'idle').trim().toLowerCase();
    this._state = VALID_STATES.includes(rawState) ? rawState : 'idle';

    const rawTrack = this.getAttribute('tracking');
    this._tracking = rawTrack === null ? true : rawTrack !== 'false';

    const rawBlink = this.getAttribute('blink');
    this._blinkEnabled = rawBlink === null ? true : rawBlink !== 'false';

    if (this._reducedMotion) {
      this._palette = clonePalette(MATERIALS[this._material]);
      this._listenMix = this._state === 'listening' ? 1 : 0;
      this._thinkMix = this._state === 'thinking' ? 1 : 0;
      this._speakMix = this._state === 'speaking' ? 1 : 0;
    }

    this._updateControls();
  }

  _updateControls() {
    for (const btn of this._swatches) {
      btn.setAttribute('aria-pressed', String(btn.dataset.material === this._material));
    }
    for (const btn of this._stateBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.state === this._state));
    }
  }

  _onPointerMove(e) {
    if (!this._tracking) return;
    const rect = this._zone.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const centerX = rect.left + rect.width * (ORB_CX / CANVAS_W);
    const centerY = rect.top + rect.height * (ORB_CY / CANVAS_H);
    const dx = (e.clientX - centerX) / (rect.width * 0.42);
    const dy = (e.clientY - centerY) / (rect.height * 0.45);
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      this._targetGazeX = dx / mag;
      this._targetGazeY = dy / mag;
    } else {
      this._targetGazeX = dx;
      this._targetGazeY = dy;
    }
    this._pointerInside = true;
  }

  _onPointerLeave() {
    this._pointerInside = false;
    this._targetGazeX = 0;
    this._targetGazeY = 0;
  }

  _onOrbDown() {
    this._pressDown = true;
    if (!this._reducedMotion) {
      this._squashV += 3.2;
    }
  }

  _onOrbUp() {
    this._pressDown = false;
  }

  _onOrbClick() {
    this._pressDown = false;
    this._happyTimer = 0.92;
    if (!this._reducedMotion) {
      this._squashV = -4.2;
      this._squash = Math.max(this._squash, 0.14);
    }
    this.dispatchEvent(new CustomEvent('pg-orb-boop', {
      bubbles: true,
      composed: true,
      detail: { material: this._material, state: this._state }
    }));
  }

  _onDockClick(e) {
    const swatch = e.target.closest('.swatch');
    if (swatch && swatch.dataset.material) {
      const next = swatch.dataset.material;
      if (next !== this._material) {
        this._material = next;
        this.setAttribute('material', next);
        this._updateControls();
        if (!this._reducedMotion) {
          this._squashV = 1.6;
        }
        this.dispatchEvent(new CustomEvent('pg-orb-material', {
          bubbles: true,
          composed: true,
          detail: { material: next }
        }));
      }
      return;
    }

    const stateBtn = e.target.closest('.state-btn');
    if (stateBtn && stateBtn.dataset.state) {
      const next = stateBtn.dataset.state;
      if (next !== this._state) {
        this._state = next;
        this.setAttribute('state', next);
        this._updateControls();
        if (!this._reducedMotion) {
          this._squashV = -1.4;
        }
        this.dispatchEvent(new CustomEvent('pg-orb-state', {
          bubbles: true,
          composed: true,
          detail: { state: next }
        }));
      }
    }
  }

  _tick(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    this._updatePhysics(dt);
    this._render();
    this._raf = requestAnimationFrame(this._tick);
  }

  _updatePhysics(dt) {
    if (!this._reducedMotion) {
      this._time += dt;
    }

    // Smooth material palette transition
    const matRate = this._reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
    blendPalette(this._palette, MATERIALS[this._material], matRate);

    // State morphs
    const morphRate = this._reducedMotion ? 1 : 1 - Math.exp(-10 * dt);
    this._listenMix = lerp(this._listenMix, this._state === 'listening' ? 1 : 0, morphRate);
    this._thinkMix = lerp(this._thinkMix, this._state === 'thinking' ? 1 : 0, morphRate);
    this._speakMix = lerp(this._speakMix, this._state === 'speaking' ? 1 : 0, morphRate);

    // Happy smile easter egg timer
    if (this._happyTimer > 0) {
      this._happyTimer = Math.max(0, this._happyTimer - dt);
    }
    const happyTarget = this._happyTimer > 0 ? 1 : 0;
    const happyRate = this._reducedMotion ? 1 : 1 - Math.exp(-16 * dt);
    this._happyMix = lerp(this._happyMix, happyTarget, happyRate);

    // Jelly squash-and-stretch 2nd-order spring
    const targetSquash = this._pressDown ? 0.14 : 0;
    if (this._reducedMotion) {
      this._squash = targetSquash;
      this._squashV = 0;
    } else {
      const k = 270;
      const c = 14;
      const acc = (targetSquash - this._squash) * k - this._squashV * c;
      this._squashV += acc * dt;
      this._squash += this._squashV * dt;
      this._squash = clamp(this._squash, -0.18, 0.24);
    }

    // Gaze target: blend pointer tracking + Thinking autonomous saccades
    let goalX = this._tracking && this._pointerInside ? this._targetGazeX : 0;
    let goalY = this._tracking && this._pointerInside ? this._targetGazeY : 0;

    if (this._thinkMix > 0.02 && !this._reducedMotion) {
      // Expressive left-right glance with gentle upward curiosity
      const cycle = this._time * 1.15;
      const scanX = Math.tanh(Math.sin(cycle) * 2.1) * 0.72;
      const scanY = -0.22 + Math.cos(cycle * 2) * 0.12;
      const blend = this._pointerInside && this._tracking ? 0.45 * this._thinkMix : this._thinkMix;
      goalX = lerp(goalX, scanX, blend);
      goalY = lerp(goalY, scanY, blend);
    }

    if (this._reducedMotion) {
      this._gazeX = goalX;
      this._gazeY = goalY;
    } else {
      const gk = 145;
      const gc = 18.5;
      const ax = (goalX - this._gazeX) * gk - this._gazeVx * gc;
      const ay = (goalY - this._gazeY) * gk - this._gazeVy * gc;
      this._gazeVx += ax * dt;
      this._gazeVy += ay * dt;
      this._gazeX += this._gazeVx * dt;
      this._gazeY += this._gazeVy * dt;
    }

    // Natural blink every 3–5 seconds (paused while smiling or fully speaking)
    if (this._blinkEnabled && !this._reducedMotion && this._happyMix < 0.2 && this._speakMix < 0.5) {
      if (this._blinkActive) {
        this._blinkPhase += dt / 0.165;
        if (this._blinkPhase >= 1) {
          this._blinkActive = false;
          this._blinkPhase = 0;
          this._blinkCooldown = 3.0 + Math.random() * 2.0;
        }
      } else {
        this._blinkCooldown -= dt;
        if (this._blinkCooldown <= 0) {
          this._blinkActive = true;
          this._blinkPhase = 0;
        }
      }
    } else {
      this._blinkActive = false;
      this._blinkPhase = 0;
    }
  }

  _render() {
    const ctx = this._ctx;
    const p = this._palette;
    const t = this._time;

    ctx.save();
    ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Gentle floating breath
    const breathAmp = this._reducedMotion ? 0 : (2.0 + this._listenMix * 1.4);
    const bobY = Math.sin(t * 2.15) * breathAmp;
    const listenPulse = this._reducedMotion ? 0 : Math.sin(t * 3.8) * 0.018 * this._listenMix;

    const sx = 1 + this._squash + listenPulse;
    const sy = 1 / (1 + this._squash * 0.88) + listenPulse;
    const tiltRad = (this._thinkMix * this._gazeX * 0.085) + (this._gazeX * 0.025);

    const cx = ORB_CX;
    const cy = ORB_CY + bobY;

    // 1. Soft Ambient Aura + Listening Wave Rings (behind sphere)
    if (this._listenMix > 0.005 || this._speakMix > 0.005) {
      const auraStrength = Math.max(this._listenMix, this._speakMix * 0.7);
      const auraGrad = ctx.createRadialGradient(cx, cy, ORB_R * 0.72, cx, cy, ORB_R * 1.62);
      auraGrad.addColorStop(0, rgba(p.aura, auraStrength));
      auraGrad.addColorStop(1, rgba(p.aura, 0));
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, ORB_R * 1.62, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this._listenMix > 0.005) {
      for (let i = 0; i < 3; i++) {
        const phase = this._reducedMotion
          ? (i + 0.35) / 3
          : ((t * 0.56 + i / 3) % 1);
        const ringR = ORB_R * (1.06 + phase * 0.56);
        const fade = Math.sin(phase * Math.PI) * (1 - phase * 0.55);
        const alpha = fade * 0.48 * this._listenMix;
        if (alpha > 0.008) {
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${Math.round(p.wave[0])}, ${Math.round(p.wave[1])}, ${Math.round(p.wave[2])}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = lerp(2.2, 0.9, phase);
          ctx.stroke();
        }
      }
    }

    // 2. Grounded Warm Chromatic Shadow + Translucent Caustic Spot (ZERO muddy gray!)
    const shadowY = ORB_CY + ORB_R + 17;
    const liftFactor = clamp(1 - bobY * 0.025, 0.88, 1.12);
    const shadowRx = ORB_R * 0.88 * sx * liftFactor;
    const shadowRy = 11.5 * liftFactor;

    ctx.save();
    ctx.translate(cx, shadowY);
    ctx.scale(1, shadowRy / shadowRx);
    const shGrad = ctx.createRadialGradient(0, 0, shadowRx * 0.06, 0, 0, shadowRx);
    shGrad.addColorStop(0, rgba(p.shadow, 1));
    shGrad.addColorStop(0.55, rgba(p.shadow, 0.42));
    shGrad.addColorStop(1, rgba(p.shadow, 0));
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, shadowRx, 0, Math.PI * 2);
    ctx.fill();

    // Inner luminous caustic light passing through the translucent jelly orb
    const caustGrad = ctx.createRadialGradient(shadowRx * 0.14, 0, 0, shadowRx * 0.12, 0, shadowRx * 0.54);
    caustGrad.addColorStop(0, rgba(p.caustic, 1));
    caustGrad.addColorStop(0.65, rgba(p.caustic, 0.35));
    caustGrad.addColorStop(1, rgba(p.caustic, 0));
    ctx.fillStyle = caustGrad;
    ctx.beginPath();
    ctx.arc(shadowRx * 0.12, 0, shadowRx * 0.54, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Translucent Ceramic-Jelly 3D Orb
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    ctx.scale(sx, sy);

    // Clip to sphere silhouette
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R, 0, Math.PI * 2);
    ctx.clip();

    // Layer A: Pure chromatic ceramic base (light from upper-left, saturated warm shadow, zero muddy gray)
    const lx = -ORB_R * 0.34 - this._gazeX * 3.5;
    const ly = -ORB_R * 0.38 - this._gazeY * 3.0;
    const baseGrad = ctx.createRadialGradient(lx, ly, ORB_R * 0.05, 0, 0, ORB_R * 1.12);
    baseGrad.addColorStop(0.0, rgb(p.stops[0]));
    baseGrad.addColorStop(0.24, rgb(p.stops[1]));
    baseGrad.addColorStop(0.56, rgb(p.stops[2]));
    baseGrad.addColorStop(0.84, rgb(p.stops[3]));
    baseGrad.addColorStop(1.0, rgb(p.stops[4]));
    ctx.fillStyle = baseGrad;
    ctx.fillRect(-ORB_R - 2, -ORB_R - 2, ORB_R * 2 + 4, ORB_R * 2 + 4);

    // Layer B: Internal subsurface scattering (SSS) core glow
    const thinkDrift = this._reducedMotion ? 0 : Math.sin(t * 2.4) * 9 * this._thinkMix;
    const sssX = ORB_R * 0.08 + this._gazeX * 5.5 + thinkDrift;
    const sssY = ORB_R * 0.24 + this._gazeY * 4.5;
    const sssGrad = ctx.createRadialGradient(sssX, sssY, ORB_R * 0.05, sssX, sssY, ORB_R * 0.86);
    sssGrad.addColorStop(0, rgba(p.sssInner));
    sssGrad.addColorStop(0.52, rgba(p.sssMid));
    sssGrad.addColorStop(1, rgba(p.sssMid, 0));
    ctx.fillStyle = sssGrad;
    ctx.fillRect(-ORB_R - 2, -ORB_R - 2, ORB_R * 2 + 4, ORB_R * 2 + 4);

    // Layer C: Bottom warm translucent bounce light crescent (底部温润透光反光)
    const bounceGrad = ctx.createRadialGradient(
      ORB_R * 0.08,
      ORB_R * 0.94,
      ORB_R * 0.06,
      ORB_R * 0.06,
      ORB_R * 0.86,
      ORB_R * 0.72
    );
    bounceGrad.addColorStop(0, rgba(p.bounce));
    bounceGrad.addColorStop(0.45, rgba(p.bounceSoft));
    bounceGrad.addColorStop(1, rgba(p.bounceSoft, 0));
    ctx.fillStyle = bounceGrad;
    ctx.beginPath();
    ctx.arc(ORB_R * 0.06, ORB_R * 0.86, ORB_R * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp lower-rim light kiss (Safari-safe layered glow)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R - 2.4, Math.PI * 0.22, Math.PI * 0.76);
    ctx.strokeStyle = rgba(p.bounce, 0.24);
    ctx.lineWidth = 7.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R - 2.2, Math.PI * 0.24, Math.PI * 0.74);
    ctx.strokeStyle = rgba(p.bounce, 0.56);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // Layer D: Clean Pure-White Top-Left Specular Arc (左上角干净纯白镜面弧光)
    ctx.save();
    const specShiftX = -this._gazeX * 2.2;
    const specShiftY = -this._gazeY * 2.0;
    ctx.translate(specShiftX, specShiftY);

    // Soft glass bloom behind specular arc (Safari-safe shadowBlur + layered strokes)
    ctx.save();
    ctx.shadowColor = `rgba(255, 255, 255, ${(p.specAlpha * 0.65).toFixed(3)})`;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R * 0.76, -Math.PI * 0.84, -Math.PI * 0.56);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(p.specAlpha * 0.28).toFixed(3)})`;
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // Crisp pure-white curved specular ribbon
    const arcGrad = ctx.createLinearGradient(-ORB_R * 0.78, -ORB_R * 0.35, -ORB_R * 0.10, -ORB_R * 0.84);
    arcGrad.addColorStop(0, `rgba(255, 255, 255, ${(p.specAlpha * 0.20).toFixed(3)})`);
    arcGrad.addColorStop(0.35, `rgba(255, 255, 255, ${p.specAlpha.toFixed(3)})`);
    arcGrad.addColorStop(0.75, `rgba(255, 255, 255, ${(p.specAlpha * 0.88).toFixed(3)})`);
    arcGrad.addColorStop(1, `rgba(255, 255, 255, ${(p.specAlpha * 0.16).toFixed(3)})`);

    ctx.beginPath();
    ctx.arc(0, 0, ORB_R * 0.77, -Math.PI * 0.83, -Math.PI * 0.57);
    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Crisp secondary ceramic pinpoint glint
    ctx.save();
    ctx.translate(-ORB_R * 0.67, -ORB_R * 0.15);
    ctx.rotate(-0.46);
    ctx.fillStyle = `rgba(255, 255, 255, ${(p.specAlpha * 0.86).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.3, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Layer E: Expressive Pure-White Eyes / Smile / Speaking 4-Bar Morph
    this._renderFace(ctx, p, t);

    ctx.restore(); // end sphere clip

    // Clean Fresnel Edge Sheen (keeps outer rim luminous and spotless)
    const rimGrad = ctx.createLinearGradient(-ORB_R, -ORB_R, ORB_R, ORB_R);
    rimGrad.addColorStop(0, rgba(p.rimLight));
    rimGrad.addColorStop(0.48, 'rgba(255, 255, 255, 0.14)');
    rimGrad.addColorStop(1, rgba(p.rimWarm));
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R - 0.65, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.restore(); // end orb transform
    ctx.restore(); // end dpr transform
  }

  _renderFace(ctx, p, t) {
    // Parallax gaze displacement across the front hemisphere
    const faceX = this._gazeX * 13.5;
    const faceY = this._gazeY * 8.5 + 1.5;

    ctx.save();
    ctx.translate(faceX, faceY);
    ctx.shadowColor = rgba(p.eyeGlow);
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#FFFFFF';

    const happy = this._happyMix;
    const speak = this._speakMix;

    // 1. Happy ^ ^ crescent eyes (click easter egg)
    if (happy > 0.02) {
      ctx.save();
      ctx.globalAlpha = clamp(happy * 1.15, 0, 1);
      const liftY = -2.2 * happy;
      const eyeOffset = 13.5;
      const arcR = 6.8;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(dir * eyeOffset, 2.5 + liftY, arcR, Math.PI * 1.16, Math.PI * 1.84);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Capsule eyes seamlessly morphing into 4 rhythmic voice capsule bars in Speaking state
    const eyeVisibleAlpha = clamp(1 - happy * 1.25, 0, 1);
    if (eyeVisibleAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = eyeVisibleAlpha;

      // Natural blink curve: quick smooth dip
      let blinkClose = 0;
      if (this._blinkActive) {
        blinkClose = Math.sin(this._blinkPhase * Math.PI);
        blinkClose = blinkClose * blinkClose;
      }

      // Base capsule dimensions for eyes
      const listenOpen = 1 + this._listenMix * 0.08;
      const baseEyeW = (9.4 + blinkClose * 2.2) * listenOpen;
      const baseEyeH = Math.max(2.6, (18.4 * listenOpen) * (1 - blinkClose * 0.86));
      const eyeOffset = 13.2;

      if (speak < 0.01) {
        // Pure twin capsule eyes (with subtle Thinking squint/tilt)
        const thinkTilt = this._thinkMix * 0.08 * (this._gazeX >= 0 ? 1 : -1);
        for (let i = 0; i < 2; i++) {
          const dir = i === 0 ? -1 : 1;
          const thinkScaleH = 1 - this._thinkMix * (i === 0 && this._gazeX > 0.15 ? 0.12 : i === 1 && this._gazeX < -0.15 ? 0.12 : 0);
          ctx.save();
          ctx.translate(dir * eyeOffset, 0);
          ctx.rotate(thinkTilt * dir);
          this._drawCapsule(ctx, 0, 0, baseEyeW, baseEyeH * thinkScaleH);
          ctx.restore();
        }
      } else {
        // Seamless morph: left eye splits into bars 0 & 1, right eye splits into bars 2 & 3
        const barTargets = [-19.5, -6.5, 6.5, 19.5];
        const barOrigins = [-eyeOffset, -eyeOffset, eyeOffset, eyeOffset];
        const ease = speak * speak * (3 - 2 * speak);

        // Rhythmic speech envelope waves
        const speechGate = this._reducedMotion
          ? 0.72
          : 0.56 + 0.44 * Math.sin(t * 2.7 + Math.sin(t * 1.3));

        for (let i = 0; i < 4; i++) {
          const x = lerp(barOrigins[i], barTargets[i], ease);
          const w = lerp(baseEyeW, 6.4, ease);

          const isInner = i === 1 || i === 2;
          const phase = t * (isInner ? 9.4 : 7.8) + i * 1.45;
          const wave = this._reducedMotion
            ? (isInner ? 0.82 : 0.52)
            : 0.32 + 0.68 * Math.abs(Math.sin(phase) * 0.72 + Math.sin(phase * 1.63 + 0.8) * 0.28);
          const barH = (isInner ? 10 : 8) + wave * (isInner ? 21 : 15) * speechGate;
          const h = lerp(baseEyeH, barH, ease);

          this._drawCapsule(ctx, x, 0, w, h);
        }
      }

      ctx.restore();
    }

    ctx.restore();
  }

  _drawCapsule(ctx, cx, cy, w, h) {
    const r = Math.min(w, h) * 0.5;
    const x = cx - w * 0.5;
    const y = cy - h * 0.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
}

if (!customElements.get('pg-luminous-ai-orb-face')) {
  customElements.define('pg-luminous-ai-orb-face', PgLuminousAiOrbFace);
}
