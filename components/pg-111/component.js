const W = 300;
const H = 236;
const ANCHOR_X = 150;
const ANCHOR_Y = 8;

const ROPE_COUNT = 13;
const SEG_LEN = 6.2; // 12 segments -> ~74.4px relaxed strap length
const CARD_W = 92;
const CARD_H = 124;
const CARD_R = 12;
const CLASP_DROP = 12; // Distance from rope end node to top of pass card

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 300px;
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
      position: relative;
      width: 300px;
      height: 236px;
      max-width: 100%;
      margin: 0 auto;
      touch-action: none;
    }

    canvas {
      display: block;
      width: 300px;
      height: 236px;
      cursor: grab;
      outline: none;
      border-radius: 16px;
    }

    canvas.is-dragging {
      cursor: grabbing;
    }

    canvas:focus-visible {
      box-shadow: 0 0 0 2px var(--pg-plp-focus, #FF4F17);
    }

    .corner-btn {
      position: absolute;
      bottom: 8px;
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 26px;
      padding: 0 9px;
      border-radius: 999px;
      background: var(--pg-plp-pill-bg, rgba(255, 255, 255, 0.84));
      border: 1px solid var(--pg-plp-pill-border, rgba(23, 23, 23, 0.09));
      box-shadow: 0 4px 12px var(--pg-plp-pill-shadow, rgba(23, 23, 23, 0.06));
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: var(--pg-plp-pill-ink, #575652);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 560;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition:
        background-color 160ms ease,
        color 160ms ease,
        border-color 160ms ease,
        transform 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .corner-btn:hover {
      color: var(--pg-plp-pill-ink-strong, #171717);
      border-color: var(--pg-plp-pill-border-hover, rgba(23, 23, 23, 0.18));
    }

    .corner-btn:active {
      transform: scale(0.94);
    }

    .corner-btn:focus-visible {
      outline: 2px solid var(--pg-plp-focus, #FF4F17);
      outline-offset: 2px;
    }

    .sound-btn {
      left: 8px;
      width: 26px;
      padding: 0;
      justify-content: center;
    }

    .sound-btn[aria-pressed="true"] {
      color: #FF4F17;
      border-color: rgba(255, 79, 23, 0.34);
    }

    .flip-btn {
      right: 8px;
    }

    .flip-btn[aria-pressed="true"] {
      background: #FF4F17;
      border-color: #FF4F17;
      color: #FFFFFF;
    }

    .corner-btn svg {
      width: 12px;
      height: 12px;
      flex-shrink: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .corner-btn {
        transition: none;
      }
    }
  </style>

  <div class="stage">
    <canvas
      class="drag-handle"
      width="300"
      height="236"
      role="application"
      tabindex="0"
      aria-label="Interactive physics lanyard pass, drag or fling card, double-click or press Space to flip"
    ></canvas>

    <button
      type="button"
      class="corner-btn sound-btn"
      aria-label="Toggle metallic clasp audio"
      aria-pressed="false"
      title="Clasp audio"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path class="wave-on" d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
        <line class="wave-off" x1="22" y1="9" x2="16" y2="15"/>
        <line class="wave-off" x1="16" y1="9" x2="22" y2="15"/>
      </svg>
    </button>

    <button
      type="button"
      class="corner-btn flip-btn"
      aria-label="Flip lanyard pass"
      aria-pressed="false"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
        <path d="M3 3v5h5"/>
      </svg>
      <span>Flip</span>
    </button>
  </div>
`;

export class PgPhysicsLanyardPass extends HTMLElement {
  static observedAttributes = ['flipped', 'strap', 'holo', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._canvas = this.shadowRoot.querySelector('canvas');
    this._ctx = this._canvas.getContext('2d');
    this._flipBtn = this.shadowRoot.querySelector('.flip-btn');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');

    this._flipped = false;
    this._strap = 'charcoal';
    this._holo = true;
    this._sound = false;

    this._dpr = 1;
    this._frontCanvas = document.createElement('canvas');
    this._backCanvas = document.createElement('canvas');

    // Verlet rope nodes
    this._nodes = [];
    this._initRope(true);

    // Card 3D rigid-body & spring state
    this._cardAngle = 0.14;
    this._cardAngVel = 0;
    this._rotX = 0;
    this._rotXV = 0;
    this._rotY = 0;
    this._rotYV = 0;
    this._flipRad = 0;
    this._flipVel = 0;

    // Last rope-end position for velocity coupling
    this._prevEndX = ANCHOR_X;
    this._prevEndY = ANCHOR_Y + (ROPE_COUNT - 1) * SEG_LEN;
    this._endVx = 0;
    this._endVy = 0;

    // Drag interaction
    this._dragging = false;
    this._pointerId = null;
    this._dragOffX = 0;
    this._dragOffY = 0;
    this._pointerX = ANCHOR_X;
    this._pointerY = 140;
    this._lastClickTs = 0;

    // Optional Web Audio context (lazy)
    this._audioCtx = null;

    this._raf = 0;
    this._lastTs = 0;
    this._reducedMotion = false;
    this._mq = null;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onFlipClick = this._onFlipClick.bind(this);
    this._onSoundClick = this._onSoundClick.bind(this);
    this._onMqChange = this._onMqChange.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mq.matches;
    this._mq.addEventListener?.('change', this._onMqChange);

    this._syncFromAttributes();
    this._setupCanvases();
    this._initRope(!this._reducedMotion);

    this._canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this._canvas.addEventListener('keydown', this._onKeyDown);
    this._flipBtn.addEventListener('click', this._onFlipClick);
    this._soundBtn.addEventListener('click', this._onSoundClick);

    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  disconnectedCallback() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    this._mq?.removeEventListener?.('change', this._onMqChange);
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    this._flipBtn.removeEventListener('click', this._onFlipClick);
    this._soundBtn.removeEventListener('click', this._onSoundClick);
    if (this._audioCtx) {
      this._audioCtx.close?.().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    this._syncFromAttributes();
  }

  reset() {
    this._flipped = false;
    this._strap = 'charcoal';
    this._holo = true;
    this._sound = false;
    this.setAttribute('flipped', 'false');
    this.setAttribute('strap', 'charcoal');
    this.setAttribute('holo', 'true');
    this.setAttribute('sound', 'false');
    this._dragging = false;
    this._flipRad = 0;
    this._flipVel = 0;
    this._initRope(!this._reducedMotion);
    this._updateControls();
  }

  _onMqChange(e) {
    this._reducedMotion = e.matches;
    if (this._reducedMotion) {
      this._initRope(false);
      this._flipRad = this._flipped ? Math.PI : 0;
      this._flipVel = 0;
    }
  }

  _syncFromAttributes() {
    const rawFlip = this.getAttribute('flipped');
    const nextFlipped = rawFlip === 'true';
    if (nextFlipped !== this._flipped) {
      this._flipped = nextFlipped;
      if (this._reducedMotion) {
        this._flipRad = this._flipped ? Math.PI : 0;
        this._flipVel = 0;
      }
    }

    const rawStrap = (this.getAttribute('strap') || 'charcoal').trim().toLowerCase();
    this._strap = rawStrap === 'orange' ? 'orange' : 'charcoal';

    const rawHolo = this.getAttribute('holo');
    this._holo = rawHolo === null ? true : rawHolo !== 'false';

    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';

    this._updateControls();
  }

  _updateControls() {
    this._flipBtn.setAttribute('aria-pressed', String(this._flipped));
    this._soundBtn.setAttribute('aria-pressed', String(this._sound));
    const waveOn = this._soundBtn.querySelector('.wave-on');
    const waveOffs = this._soundBtn.querySelectorAll('.wave-off');
    if (waveOn) waveOn.style.display = this._sound ? '' : 'none';
    waveOffs.forEach((el) => {
      el.style.display = this._sound ? 'none' : '';
    });
  }

  _initRope(withDropSwing) {
    this._nodes = [];
    for (let i = 0; i < ROPE_COUNT; i++) {
      const frac = i / (ROPE_COUNT - 1);
      // Lively initial slight side-drop entrance so the pass feels alive immediately
      const offsetX = withDropSwing ? Math.sin(frac * Math.PI * 0.65) * 26 : 0;
      const offsetY = withDropSwing ? -frac * 14 : 0;
      const x = ANCHOR_X + offsetX;
      const y = ANCHOR_Y + i * SEG_LEN + offsetY;
      this._nodes.push({
        x,
        y,
        px: x - (withDropSwing ? frac * 1.1 : 0),
        py: y - (withDropSwing ? frac * 1.5 : 0)
      });
    }
    const end = this._nodes[ROPE_COUNT - 1];
    this._prevEndX = end.x;
    this._prevEndY = end.y;
    this._cardAngle = withDropSwing ? -0.22 : 0;
    this._cardAngVel = withDropSwing ? 1.8 : 0;
    this._rotX = withDropSwing ? 0.16 : 0;
    this._rotY = withDropSwing ? 0.24 : 0;
    this._rotXV = 0;
    this._rotYV = 0;
  }

  _setupCanvases() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(W * dpr);
    this._canvas.height = Math.round(H * dpr);

    // Pre-render ultra-crisp front & back pass faces at 3x scale for silky 3D transforms
    const texScale = Math.max(dpr, 2.5);
    this._frontCanvas.width = Math.round(CARD_W * texScale);
    this._frontCanvas.height = Math.round(CARD_H * texScale);
    this._drawPassFront(this._frontCanvas.getContext('2d'), texScale);

    this._backCanvas.width = Math.round(CARD_W * texScale);
    this._backCanvas.height = Math.round(CARD_H * texScale);
    this._drawPassBack(this._backCanvas.getContext('2d'), texScale);
  }

  _drawPassFront(ctx, scale) {
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // Rounded matte charcoal card silhouette
    ctx.beginPath();
    ctx.roundRect(0, 0, CARD_W, CARD_H, CARD_R);
    ctx.clip();

    // Matte deep charcoal base (#161618 -> #1E1E22 subtle studio lighting)
    const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    bg.addColorStop(0, '#1D1D21');
    bg.addColorStop(0.55, '#161618');
    bg.addColorStop(1, '#111113');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle precision micro-grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 0.6;
    for (let x = 12; x < CARD_W; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CARD_H);
      ctx.stroke();
    }
    for (let y = 12; y < CARD_H; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CARD_W, y);
      ctx.stroke();
    }

    // Vivid Hermès orange top industrial accent bar
    ctx.fillStyle = '#FF4F17';
    ctx.fillRect(0, 0, CARD_W, 5);

    // Top metallic punch slot (cutout look with dark recess + titanium bevel)
    ctx.fillStyle = '#0A0A0C';
    ctx.beginPath();
    ctx.roundRect(CARD_W * 0.5 - 12, 10, 24, 5.5, 2.75);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Status row: orange dot + ACCESS
    ctx.fillStyle = '#FF4F17';
    ctx.beginPath();
    ctx.arc(13, 27, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.font = '600 6.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('ALL ACCESS', 19, 27.3);

    ctx.fillStyle = '#FF4F17';
    ctx.textAlign = 'right';
    ctx.fillText('#111', CARD_W - 10, 27.3);
    ctx.textAlign = 'left';

    // Hairline divider
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.fillRect(10, 35, CARD_W - 20, 0.7);

    // Bold Swiss sans-serif display brand
    ctx.fillStyle = '#F7F6F2';
    ctx.font = '800 15.5px -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('PENG LET', 10, 56);

    // Orange PASS #111 tag pill
    ctx.fillStyle = '#FF4F17';
    ctx.beginPath();
    ctx.roundRect(10, 63, 52, 14, 3.5);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 7.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('PASS #111', 15, 70.4);

    // Crisp holder details
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '700 8.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('JPENG', 10, 89);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.font = '500 6.2px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('STUDIO · 2026', 10, 98);

    // Precision barcode along bottom
    const barPattern = [2, 1, 1, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 2, 1, 1, 2, 1, 2];
    let bx = 10;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.80)';
    for (let i = 0; i < barPattern.length && bx < CARD_W - 11; i++) {
      const bw = barPattern[i] * 1.35;
      if (i % 2 === 0) {
        ctx.fillRect(bx, 105, bw, 9.5);
      }
      bx += bw + 1.1;
    }

    // Crisp metallic card border
    ctx.beginPath();
    ctx.roundRect(0.6, 0.6, CARD_W - 1.2, CARD_H - 1.2, CARD_R - 0.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  }

  _drawPassBack(ctx, scale) {
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    ctx.beginPath();
    ctx.roundRect(0, 0, CARD_W, CARD_H, CARD_R);
    ctx.clip();

    // Saturated Hermès orange matte warm base (#FF5B24 -> #EA430F)
    const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    bg.addColorStop(0, '#FF5C26');
    bg.addColorStop(0.55, '#FF4F17');
    bg.addColorStop(1, '#DF3E0C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle matte tactile dot texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
    for (let y = 10; y < CARD_H; y += 8) {
      for (let x = 8; x < CARD_W; x += 8) {
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Top metallic punch slot
    ctx.fillStyle = '#7A1F06';
    ctx.beginPath();
    ctx.roundRect(CARD_W * 0.5 - 12, 10, 24, 5.5, 2.75);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 212, 186, 0.44)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Subtle dark magnetic strip near top
    ctx.fillStyle = 'rgba(22, 16, 14, 0.84)';
    ctx.fillRect(0, 23, CARD_W, 12);

    // Debossed / Letterpress JPENG central emblem
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", sans-serif';

    // Bottom catchlight (deboss lower rim)
    ctx.fillStyle = 'rgba(255, 198, 168, 0.52)';
    ctx.fillText('JPENG', CARD_W * 0.5, 68.9);
    // Deep pressed ink shadow
    ctx.fillStyle = 'rgba(138, 32, 6, 0.62)';
    ctx.fillText('JPENG', CARD_W * 0.5, 67.3);
    // Main recessed orange surface
    ctx.fillStyle = '#E6420F';
    ctx.fillText('JPENG', CARD_W * 0.5, 68);

    // Subtle debossed geometric frame around JPENG
    ctx.strokeStyle = 'rgba(138, 32, 6, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(14, 50, CARD_W - 28, 36, 8);
    ctx.stroke();

    // Footer embossed serial
    ctx.font = '600 6.8px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(255, 236, 224, 0.84)';
    ctx.fillText('PENG LET · PASS #111', CARD_W * 0.5, 105);
    ctx.fillStyle = 'rgba(116, 26, 4, 0.52)';
    ctx.fillText('EDITION 2026', CARD_W * 0.5, 114);
    ctx.restore();

    // Warm crisp border rim
    ctx.beginPath();
    ctx.roundRect(0.6, 0.6, CARD_W - 1.2, CARD_H - 1.2, CARD_R - 0.5);
    ctx.strokeStyle = 'rgba(255, 222, 200, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  }

  _playClaspSound(strength = 1) {
    if (!this._sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this._audioCtx) this._audioCtx = new AudioCtx();
      if (this._audioCtx.state === 'suspended') {
        this._audioCtx.resume().catch(() => {});
      }
      const now = this._audioCtx.currentTime;
      const gain = this._audioCtx.createGain();
      const vol = clamp(0.055 * strength, 0.015, 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
      gain.connect(this._audioCtx.destination);

      const osc1 = this._audioCtx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(2880 + Math.random() * 240, now);

      const osc2 = this._audioCtx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(4380 + Math.random() * 280, now);

      osc1.connect(gain);
      osc2.connect(gain);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.04);
      osc2.stop(now + 0.04);
    } catch {
      // Ignore audio errors if blocked
    }
  }

  _getCardCenter() {
    const end = this._nodes[ROPE_COUNT - 1];
    const dist = CLASP_DROP + CARD_H * 0.5;
    return {
      x: end.x - Math.sin(this._cardAngle) * dist,
      y: end.y + Math.cos(this._cardAngle) * dist
    };
  }

  _clientToLogical(clientX, clientY) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: W * 0.5, y: H * 0.5 };
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  _toggleFlip() {
    this._flipped = !this._flipped;
    this.setAttribute('flipped', String(this._flipped));
    this._updateControls();
    if (this._reducedMotion) {
      this._flipRad = this._flipped ? Math.PI : 0;
      this._flipVel = 0;
    } else {
      this._flipVel += this._flipped ? 5.5 : -5.5;
      this._cardAngVel += (this._flipped ? 1.4 : -1.4);
    }
    this._playClaspSound(0.95);
    this.dispatchEvent(new CustomEvent('pg-lanyard-flip', {
      bubbles: true,
      composed: true,
      detail: { flipped: this._flipped }
    }));
  }

  _onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = this._clientToLogical(e.clientX, e.clientY);

    // Double-click detection on card for instant 180deg flip
    const now = performance.now();
    if (now - this._lastClickTs < 300) {
      this._lastClickTs = 0;
      this._toggleFlip();
      return;
    }
    this._lastClickTs = now;

    const end = this._nodes[ROPE_COUNT - 1];
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._canvas.classList.add('is-dragging');
    this._canvas.setPointerCapture?.(e.pointerId);

    this._pointerX = pt.x;
    this._pointerY = pt.y;
    // Offset from pointer to the clasp node so grabbing anywhere on the card feels natural
    this._dragOffX = clamp(end.x - pt.x, -46, 46);
    this._dragOffY = clamp(end.y - pt.y, -92, 24);

    this._playClaspSound(0.65);
  }

  _onPointerMove(e) {
    if (!this._dragging) return;
    if (this._pointerId !== null && e.pointerId !== this._pointerId) return;
    const pt = this._clientToLogical(e.clientX, e.clientY);
    this._pointerX = clamp(pt.x, -40, W + 40);
    this._pointerY = clamp(pt.y, 12, H + 40);
  }

  _onPointerUp(e) {
    if (!this._dragging) return;
    if (this._pointerId !== null && e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    this._canvas.classList.remove('is-dragging');

    const speed = Math.hypot(this._endVx, this._endVy);
    if (speed > 260) {
      this._playClaspSound(clamp(speed / 650, 0.5, 1.1));
      this.dispatchEvent(new CustomEvent('pg-lanyard-fling', {
        bubbles: true,
        composed: true,
        detail: { speed: Math.round(speed) }
      }));
    }
  }

  _onKeyDown(e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      this._toggleFlip();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const end = this._nodes[ROPE_COUNT - 1];
      end.px -= dir * 8.5;
      this._cardAngVel -= dir * 4.2;
      this._rotYV += dir * 6.5;
      this._playClaspSound(0.6);
    }
  }

  _onFlipClick(e) {
    e.stopPropagation();
    this._toggleFlip();
  }

  _onSoundClick(e) {
    e.stopPropagation();
    this._sound = !this._sound;
    this.setAttribute('sound', String(this._sound));
    this._updateControls();
    if (this._sound) {
      this._playClaspSound(0.8);
    }
  }

  _tick(ts) {
    const dt = Math.min(0.032, Math.max(0.004, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) {
      this._setupCanvases();
    }

    this._updatePhysics(dt);
    this._render();
    this._raf = requestAnimationFrame(this._tick);
  }

  _updatePhysics(dt) {
    const nodes = this._nodes;
    const end = nodes[ROPE_COUNT - 1];

    if (this._reducedMotion) {
      this._flipRad = this._flipped ? Math.PI : 0;
      return;
    }

    // 1. Verlet integration for rope nodes 1..N-1
    const gravity = 1180;
    const damping = Math.pow(0.986, dt * 60);

    for (let i = 1; i < ROPE_COUNT; i++) {
      const n = nodes[i];
      const vx = (n.x - n.px) * damping;
      const vy = (n.y - n.py) * damping;
      n.px = n.x;
      n.py = n.y;
      // Slightly higher weight on bottom clasp node due to badge mass
      const massMul = i === ROPE_COUNT - 1 ? 1.55 : 1.0;
      n.x += vx;
      n.y += vy + gravity * massMul * dt * dt;
    }

    // Apply user drag pull on bottom clasp node (allows stretching & swirling freely)
    if (this._dragging) {
      const targetX = this._pointerX + this._dragOffX;
      const targetY = this._pointerY + this._dragOffY;
      end.x = lerp(end.x, targetX, 0.58);
      end.y = lerp(end.y, targetY, 0.58);
    }

    // 2. Constraint relaxation (12 iterations for taut, crisp non-rubbery lanyard)
    const maxReach = (ROPE_COUNT - 1) * SEG_LEN * 1.18;
    for (let iter = 0; iter < 12; iter++) {
      // Pin top anchor
      nodes[0].x = ANCHOR_X;
      nodes[0].y = ANCHOR_Y;

      if (this._dragging && iter < 6) {
        // Elastic taut pull feel when pulling far past strap length
        const tx = this._pointerX + this._dragOffX;
        const ty = this._pointerY + this._dragOffY;
        const ddx = tx - ANCHOR_X;
        const ddy = ty - ANCHOR_Y;
        const dlen = Math.hypot(ddx, ddy) || 1;
        const clampedLen = Math.min(dlen, maxReach);
        const goalX = ANCHOR_X + (ddx / dlen) * clampedLen;
        const goalY = ANCHOR_Y + (ddy / dlen) * clampedLen;
        end.x = lerp(end.x, goalX, 0.35);
        end.y = lerp(end.y, goalY, 0.35);
      }

      for (let i = 0; i < ROPE_COUNT - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - SEG_LEN) / dist;

        if (i === 0) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else {
          // Bottom node has higher virtual mass
          const wA = i === ROPE_COUNT - 2 ? 0.65 : 0.5;
          const wB = 1 - wA;
          a.x += dx * diff * wA;
          a.y += dy * diff * wA;
          b.x -= dx * diff * wB;
          b.y -= dy * diff * wB;
        }
      }

      // Gentle strap bending smoothness (prevents sharp rope kinks)
      for (let i = 1; i < ROPE_COUNT - 1; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const next = nodes[i + 1];
        const midX = (prev.x + next.x) * 0.5;
        const midY = (prev.y + next.y) * 0.5;
        curr.x = lerp(curr.x, midX, 0.045);
        curr.y = lerp(curr.y, midY, 0.045);
      }
    }

    // Track end velocity for 3D card tilt & inertia
    const rawVx = (end.x - this._prevEndX) / dt;
    const rawVy = (end.y - this._prevEndY) / dt;
    this._endVx = lerp(this._endVx, clamp(rawVx, -1200, 1200), 0.35);
    this._endVy = lerp(this._endVy, clamp(rawVy, -1200, 1200), 0.35);
    this._prevEndX = end.x;
    this._prevEndY = end.y;

    // 3. Card pendulum Z-angle driven by rope tangent + horizontal acceleration torque
    const prevNode = nodes[ROPE_COUNT - 2];
    const ropeAngle = Math.atan2(prevNode.x - end.x, end.y - prevNode.y);
    const velTorque = clamp(-this._endVx * 0.0011, -0.65, 0.65);
    const targetCardAngle = clamp(ropeAngle * 0.72 + velTorque, -1.05, 1.05);

    const ak = 135;
    const ac = 10.5;
    const angAcc = (targetCardAngle - this._cardAngle) * ak - this._cardAngVel * ac;
    this._cardAngVel += angAcc * dt;
    this._cardAngle += this._cardAngVel * dt;

    // 4. Real 3D rotateY & rotateX tilt driven by velocity & drag tension
    const targetRotY = clamp(this._endVx * 0.00145 + (end.x - ANCHOR_X) * 0.0028, -0.62, 0.62);
    const targetRotX = clamp(-this._endVy * 0.00125 + (this._dragging ? 0.14 : 0), -0.45, 0.45);

    const tk = 155;
    const tc = 13.5;
    this._rotYV += ((targetRotY - this._rotY) * tk - this._rotYV * tc) * dt;
    this._rotY += this._rotYV * dt;

    this._rotXV += ((targetRotX - this._rotX) * tk - this._rotXV * tc) * dt;
    this._rotX += this._rotXV * dt;

    // 5. 180° spring flip animation
    const targetFlip = this._flipped ? Math.PI : 0;
    const fk = 185;
    const fc = 15.5;
    this._flipVel += ((targetFlip - this._flipRad) * fk - this._flipVel * fc) * dt;
    this._flipRad += this._flipVel * dt;
  }

  _render() {
    const ctx = this._ctx;
    ctx.save();
    ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Dynamic soft shadow on stage behind strap & card
    this._drawStageShadow(ctx);

    // 2. Top brushed metal anchor mount
    this._drawTopAnchor(ctx);

    // 3. Woven charcoal/orange twill Verlet lanyard strap
    this._drawWovenStrap(ctx);

    // 4. Brushed metal swivel clasp connecting strap to pass
    const claspAnchor = this._drawMetalClasp(ctx);

    // 5. 3D perspective two-sided studio pass card with laser metallic sheen
    this._draw3DPassCard(ctx, claspAnchor);

    ctx.restore();
  }

  _drawStageShadow(ctx) {
    const center = this._getCardCenter();
    const totalY = this._rotY + this._flipRad;
    const cosY = Math.abs(Math.cos(totalY));
    const shadowX = center.x + 10 + this._rotY * 14;
    const shadowY = center.y + 16;

    ctx.save();
    ctx.translate(shadowX, shadowY);
    ctx.rotate(this._cardAngle);
    ctx.scale(Math.max(0.22, cosY) * 0.96, 0.96);

    ctx.shadowColor = 'rgba(20, 18, 16, 0.16)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = 'rgba(20, 18, 16, 0.08)';
    ctx.beginPath();
    ctx.roundRect(-CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H, CARD_R);
    ctx.fill();
    ctx.restore();
  }

  _drawTopAnchor(ctx) {
    ctx.save();
    ctx.translate(ANCHOR_X, ANCHOR_Y);
    // Subtle recessed pin shadow
    ctx.fillStyle = 'rgba(23, 23, 23, 0.12)';
    ctx.beginPath();
    ctx.arc(0, 1.5, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Brushed aluminum mounting stud
    const g = ctx.createLinearGradient(-6, -6, 6, 6);
    g.addColorStop(0, '#EAEAE6');
    g.addColorStop(0.5, '#C4C2BC');
    g.addColorStop(1, '#8A8882');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2A2A2E';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawWovenStrap(ctx) {
    const nodes = this._nodes;
    const isOrange = this._strap === 'orange';
    const baseColor = isOrange ? '#FF4F17' : '#1E1E22';
    const stripeColor = isOrange ? '#1A1A1E' : '#FF4F17';
    const edgeHi = isOrange ? 'rgba(255, 218, 198, 0.42)' : 'rgba(255, 255, 255, 0.16)';
    const twillColor = isOrange ? 'rgba(130, 30, 6, 0.24)' : 'rgba(255, 255, 255, 0.11)';

    // Soft strap drop shadow
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(nodes[0].x + 3, nodes[0].y + 4);
    for (let i = 1; i < ROPE_COUNT; i++) {
      ctx.lineTo(nodes[i].x + 3, nodes[i].y + 4);
    }
    ctx.strokeStyle = 'rgba(23, 23, 23, 0.10)';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Draw oriented woven twill segments along Verlet chain
    for (let i = 0; i < ROPE_COUNT - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ang = Math.atan2(dy, dx);
      // Slight taper right at the bottom metal crimp
      const w = i === ROPE_COUNT - 2 ? 9.6 : 11.2;

      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(ang);

      // Base ribbon body (slightly overlapping ends for seamless bend)
      ctx.fillStyle = baseColor;
      ctx.fillRect(-1.2, -w * 0.5, len + 2.4, w);

      // Central woven Hermès orange / charcoal twin accent thread
      ctx.fillStyle = stripeColor;
      ctx.fillRect(-0.8, -1.6, len + 1.6, 3.2);

      // Diagonal twill weave ticks
      ctx.strokeStyle = twillColor;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0.8, -w * 0.45);
      ctx.lineTo(len - 0.6, w * 0.45);
      ctx.stroke();

      // Subtle top-left satin edge highlight
      ctx.fillStyle = edgeHi;
      ctx.fillRect(-0.8, -w * 0.5, len + 1.6, 1.0);

      ctx.restore();
    }
  }

  _drawMetalClasp(ctx) {
    const end = this._nodes[ROPE_COUNT - 1];
    const prev = this._nodes[ROPE_COUNT - 2];
    const ropeAng = Math.atan2(prev.x - end.x, end.y - prev.y);
    const claspAng = lerp(ropeAng, this._cardAngle, 0.45);

    ctx.save();
    ctx.translate(end.x, end.y);
    ctx.rotate(claspAng);

    // Metallic brushed gunmetal crimp collar
    const collarGrad = ctx.createLinearGradient(-6, 0, 6, 0);
    collarGrad.addColorStop(0, '#5A5A60');
    collarGrad.addColorStop(0.35, '#D8D8D4');
    collarGrad.addColorStop(0.7, '#7A7A82');
    collarGrad.addColorStop(1, '#36363C');
    ctx.fillStyle = collarGrad;
    ctx.beginPath();
    ctx.roundRect(-6.2, -3.5, 12.4, 7.2, 2.2);
    ctx.fill();

    // Swivel D-ring + hook loop descending into card slot
    ctx.strokeStyle = '#9E9EA6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-3.6, 3.2, 7.2, 11.5, 3.4);
    ctx.stroke();

    // Bright specular catch on metal hook
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-2.4, 5.2);
    ctx.lineTo(-2.4, 12.2);
    ctx.stroke();

    ctx.restore();

    return { x: end.x, y: end.y, claspAng };
  }

  _draw3DPassCard(ctx, anchor) {
    const totalY = this._rotY + this._flipRad;
    const cosY = Math.cos(totalY);
    const sinY = Math.sin(totalY);
    const cosX = Math.cos(this._rotX);
    const sinX = Math.sin(this._rotX);

    const showingBack = cosY < 0;
    const scaleX = Math.max(0.035, Math.abs(cosY));
    const scaleY = Math.max(0.68, cosX);

    // Perspective skew proportional to 3D tilt (creates authentic 3D depth)
    const skewY = sinY * sinX * 0.24;
    const skewX = -sinY * 0.08 * Math.sign(cosY || 1);

    ctx.save();
    // Pivot cleanly around the metal hook point
    ctx.translate(anchor.x, anchor.y);
    ctx.rotate(this._cardAngle);
    ctx.translate(0, CLASP_DROP);

    // Translate to card center for symmetric 3D foreshortening
    ctx.translate(0, CARD_H * 0.5);
    ctx.transform(scaleX, skewY, skewX, scaleY, 0, 0);

    // 1. Visible 3D metallic edge thickness when tilted or mid-flip
    const edgeThick = clamp(Math.abs(sinY) * 4.5, 0, 4.2);
    if (edgeThick > 0.35) {
      const edgeDir = sinY >= 0 ? -1 : 1;
      ctx.fillStyle = showingBack ? '#C4380C' : '#3C3C42';
      ctx.beginPath();
      ctx.roundRect(
        -CARD_W * 0.5 + edgeDir * edgeThick / Math.max(0.25, scaleX),
        -CARD_H * 0.5,
        CARD_W,
        CARD_H,
        CARD_R
      );
      ctx.fill();
    }

    // 2. Render crisp pre-baked front or back face
    const faceCanvas = showingBack ? this._backCanvas : this._frontCanvas;
    ctx.drawImage(faceCanvas, -CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H);

    // 3. Dynamic 3D Metallic Laser Holographic Sheen (flows live with tilt!)
    if (this._holo) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H, CARD_R);
      ctx.clip();

      const sweep = (sinY * 72) + (sinX * 54) + (this._cardAngle * 38);
      const sheen = ctx.createLinearGradient(
        -CARD_W * 0.8 + sweep,
        -CARD_H * 0.65,
        CARD_W * 0.45 + sweep,
        CARD_H * 0.65
      );
      if (showingBack) {
        sheen.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
        sheen.addColorStop(0.38, 'rgba(255, 240, 220, 0.04)');
        sheen.addColorStop(0.49, 'rgba(255, 250, 242, 0.30)');
        sheen.addColorStop(0.56, 'rgba(255, 214, 174, 0.16)');
        sheen.addColorStop(0.72, 'rgba(255, 255, 255, 0)');
      } else {
        // Subtle metallic rainbow/titanium laser highlight over matte charcoal
        sheen.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
        sheen.addColorStop(0.36, 'rgba(255, 160, 110, 0.05)');
        sheen.addColorStop(0.46, 'rgba(255, 255, 255, 0.24)');
        sheen.addColorStop(0.53, 'rgba(170, 224, 255, 0.16)');
        sheen.addColorStop(0.60, 'rgba(255, 142, 92, 0.12)');
        sheen.addColorStop(0.74, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = sheen;
      ctx.fillRect(-CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H);

      // Subtle directional tilt shading so 3D angle reads physically
      const shadeAlpha = clamp(Math.abs(sinY) * 0.20, 0, 0.22);
      if (shadeAlpha > 0.01) {
        ctx.fillStyle = `rgba(12, 10, 10, ${shadeAlpha.toFixed(3)})`;
        ctx.fillRect(-CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H);
      }

      ctx.restore();
    }

    ctx.restore();
  }
}

if (!customElements.get('pg-physics-lanyard-pass')) {
  customElements.define('pg-physics-lanyard-pass', PgPhysicsLanyardPass);
}
