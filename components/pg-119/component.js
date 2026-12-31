const W = 238;
const H = 238;

// Braun / Dieter Rams square brushed-aluminum plinth
const DECK_X = 7;
const DECK_Y = 7;
const DECK_S = 224;
const DECK_R = 24;

// Slightly asymmetric platter placement for tonearm & control ergonomics
const CX = 106;
const CY = 123;
const PLATTER_R = 83;
const LABEL_R = 30;

// Precision tonearm gimbal pivot (top-right)
const PIVOT_X = 194;
const PIVOT_Y = 44;
const ARM_REST_ANGLE = 1.48; // Parked parallel to right edge
const ARM_PLAY_ANGLE = 1.94; // Stylus seated cleanly on vinyl grooves

const TARGET_OMEGA = 2.65; // Silky 33⅓ RPM visual rotation speed (rad/s)

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapDeltaAngle(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

const LABEL_THEMES = {
  emerald: {
    base: '#10B981',
    deep: '#059669',
    ring: 'rgba(236, 253, 245, 0.34)',
    ink: '#FFFFFF',
    sub: 'rgba(236, 253, 245, 0.85)'
  },
  coral: {
    base: '#F43F5E',
    deep: '#E11D48',
    ring: 'rgba(255, 241, 242, 0.34)',
    ink: '#FFFFFF',
    sub: 'rgba(255, 241, 242, 0.86)'
  },
  cobalt: {
    base: '#2563EB',
    deep: '#1D4ED8',
    ring: 'rgba(239, 246, 255, 0.34)',
    ink: '#FFFFFF',
    sub: 'rgba(239, 246, 255, 0.86)'
  }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 238px;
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
      width: 238px;
      max-width: 100%;
      height: 238px;
      margin: 0 auto;
      touch-action: none;
    }

    canvas {
      display: block;
      width: 238px;
      height: 238px;
      cursor: pointer;
      outline: none;
      border-radius: 26px;
    }

    canvas.is-scratching {
      cursor: grabbing;
    }

    canvas:focus-visible {
      box-shadow: 0 0 0 2px #10B981;
    }

    /* Braun-style tactile bottom-left hardware micro-control cluster */
    .hw-controls {
      position: absolute;
      left: 20px;
      bottom: 20px;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      z-index: 3;
    }

    .play-btn {
      appearance: none;
      width: 26px;
      height: 26px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-tvt-btn-border, rgba(23, 23, 23, 0.14));
      background: var(--pg-tvt-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #E7E5DF 100%));
      color: var(--pg-tvt-btn-ink, #171717);
      box-shadow:
        0 1px 2px var(--pg-tvt-btn-shadow-sm, rgba(23, 23, 23, 0.12)),
        0 3px 8px -2px var(--pg-tvt-btn-shadow, rgba(23, 23, 23, 0.18)),
        inset 0 1px 0 var(--pg-tvt-btn-spec, rgba(255, 255, 255, 0.92));
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        transform 130ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 160ms ease,
        box-shadow 160ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .play-btn:hover {
      border-color: var(--pg-tvt-btn-hover, rgba(23, 23, 23, 0.28));
    }

    .play-btn:active {
      transform: scale(0.92);
    }

    .play-btn:focus-visible {
      outline: 2px solid #10B981;
      outline-offset: 2px;
    }

    .play-btn svg {
      width: 10px;
      height: 10px;
      display: block;
    }

    .led {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--pg-tvt-led-off, rgba(23, 23, 23, 0.16));
      box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.26);
      transition: background-color 240ms ease, box-shadow 260ms ease;
      pointer-events: none;
    }

    .stage[data-playing="true"] .led {
      background: #10B981;
      box-shadow:
        0 0 7px rgba(16, 185, 129, 0.85),
        0 0 14px rgba(16, 185, 129, 0.36),
        inset 0 0.5px 1px rgba(255, 255, 255, 0.72);
    }
  </style>

  <div class="stage" id="stage" data-playing="false">
    <canvas class="slider-track" id="turntable-canvas" role="slider" tabindex="0" aria-label="Tactile vinyl turntable — click to play or pause, drag vinyl to scratch" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></canvas>

    <div class="hw-controls">
      <button type="button" class="play-btn" id="play-btn" aria-pressed="false" aria-label="Play or pause vinyl">
        <span id="play-icon" aria-hidden="true"></span>
      </button>
      <span class="led" aria-hidden="true"></span>
    </div>
  </div>
`;

const ICON_PLAY = `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4.5 2.75a.75.75 0 0 1 1.13-.65l8.25 5.25a.75.75 0 0 1 0 1.3l-8.25 5.25A.75.75 0 0 1 4.5 13.25V2.75z"/></svg>`;
const ICON_PAUSE = `<svg viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="1"/></svg>`;

export class PgTactileVinylTurntable extends HTMLElement {
  static get observedAttributes() {
    return ['playing', 'label-color', 'sound'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._canvas = this.shadowRoot.getElementById('turntable-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._playBtn = this.shadowRoot.getElementById('play-btn');
    this._playIcon = this.shadowRoot.getElementById('play-icon');

    this._dpr = 2;
    this._playing = false;
    this._angle = 0.25; // Initial vinyl angle
    this._omega = 0; // Rotational velocity (rad/s)
    this._armAngle = ARM_REST_ANGLE;
    this._armVel = 0;

    // Scratch interaction state
    this._pointerDown = false;
    this._scratching = false;
    this._downPt = null;
    this._lastPolar = 0;
    this._lastMoveTs = 0;
    this._scratchVel = 0;

    this._raf = 0;
    this._lastTs = 0;
    this._time = 0;

    // Optional ultra-quiet Web Audio vinyl engine (muted by default)
    this._audioCtx = null;
    this._noiseNode = null;
    this._noiseGain = null;

    this._onPlayBtn = this._onPlayBtn.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._playBtn.addEventListener('click', this._onPlayBtn);
    this._canvas.addEventListener('pointerdown', this._onPointerDown);
    this._canvas.addEventListener('keydown', this._onKeyDown);
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._playBtn.removeEventListener('click', this._onPlayBtn);
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
    this._canvas.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._stopAudio();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
    if (name === 'sound') {
      this._syncVinylAudio();
    }
  }

  get _labelTheme() {
    const key = this.getAttribute('label-color');
    return LABEL_THEMES[key] || LABEL_THEMES.emerald;
  }

  get _soundEnabled() {
    const raw = this.getAttribute('sound');
    return raw === '' || raw === 'true';
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(W * dpr);
    this._canvas.height = Math.round(H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _syncFromAttributes() {
    const raw = this.getAttribute('playing');
    this._playing = raw === '' || raw === 'true';
    this._syncControlsUI();
    this._syncVinylAudio();
  }

  _syncControlsUI() {
    this._stage.dataset.playing = String(this._playing);
    this._playBtn.setAttribute('aria-pressed', String(this._playing));
    this._playIcon.innerHTML = this._playing ? ICON_PAUSE : ICON_PLAY;
    this._canvas.setAttribute('aria-valuenow', this._playing ? '100' : '0');
  }

  reset() {
    this._playing = false;
    this._omega = 0;
    this._scratching = false;
    this._syncControlsUI();
    this._syncVinylAudio();
  }

  _togglePlay(emit = true) {
    this._playing = !this._playing;
    this._syncControlsUI();
    if (this._soundEnabled && this._playing) {
      this._playNeedleDrop();
    }
    this._syncVinylAudio();

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-turntable-toggle', {
        bubbles: true,
        composed: true,
        detail: { playing: this._playing }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'playing', value: this._playing }
      }));
    }
  }

  _ensureAudioContext() {
    if (!this._audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this._audioCtx = new AC();
    }
    if (this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  _playNeedleDrop() {
    const ctx = this._ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.048);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // Ignore audio errors
    }
  }

  _syncVinylAudio() {
    if (!this._soundEnabled || !this._playing) {
      if (this._noiseGain && this._audioCtx) {
        this._noiseGain.gain.setTargetAtTime(0.0001, this._audioCtx.currentTime, 0.08);
      }
      return;
    }
    const ctx = this._ensureAudioContext();
    if (!ctx) return;
    if (!this._noiseNode) {
      try {
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          const dust = Math.random() < 0.0007 ? (Math.random() - 0.5) * 0.45 : 0;
          data[i] = (Math.random() - 0.5) * 0.06 + dust;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1400;
        filter.Q.value = 0.7;

        const gain = ctx.createGain();
        gain.gain.value = 0.0001;

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        this._noiseNode = src;
        this._noiseGain = gain;
      } catch {
        return;
      }
    }
    if (this._noiseGain) {
      this._noiseGain.gain.setTargetAtTime(0.022, ctx.currentTime, 0.18);
    }
  }

  _stopAudio() {
    if (this._noiseNode) {
      try { this._noiseNode.stop(); } catch { /* ignore */ }
      this._noiseNode = null;
    }
    if (this._audioCtx) {
      try { this._audioCtx.close(); } catch { /* ignore */ }
      this._audioCtx = null;
    }
    this._noiseGain = null;
  }

  _clientToLogical(clientX, clientY) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: CX, y: CY };
    return {
      x: (clientX - rect.left) * (W / rect.width),
      y: (clientY - rect.top) * (H / rect.height)
    };
  }

  _onPlayBtn(event) {
    event.stopPropagation();
    this._togglePlay(true);
  }

  _onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const pt = this._clientToLogical(event.clientX, event.clientY);
    const dist = Math.hypot(pt.x - CX, pt.y - CY);
    if (dist > PLATTER_R + 6) return;

    this._pointerDown = true;
    this._scratching = false;
    this._downPt = pt;
    this._lastPolar = Math.atan2(pt.y - CY, pt.x - CX);
    this._lastMoveTs = performance.now();
    this._scratchVel = 0;

    try {
      this._canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(event) {
    if (!this._pointerDown) return;
    const pt = this._clientToLogical(event.clientX, event.clientY);
    const moved = Math.hypot(pt.x - this._downPt.x, pt.y - this._downPt.y);

    if (!this._scratching && moved >= 4.5) {
      this._scratching = true;
      this._canvas.classList.add('is-scratching');
      this._lastPolar = Math.atan2(pt.y - CY, pt.x - CX);
      this._lastMoveTs = performance.now();
    }

    if (this._scratching) {
      const now = performance.now();
      const dt = Math.max(0.008, (now - this._lastMoveTs) / 1000);
      const polar = Math.atan2(pt.y - CY, pt.x - CX);
      const dAngle = wrapDeltaAngle(polar, this._lastPolar);

      this._angle += dAngle;
      const instVel = clamp(dAngle / dt, -18, 18);
      this._scratchVel = this._scratchVel * 0.45 + instVel * 0.55;
      this._omega = this._scratchVel;
      this._lastPolar = polar;
      this._lastMoveTs = now;
    }
  }

  _onPointerUp() {
    if (!this._pointerDown) return;
    const wasScratch = this._scratching;
    this._pointerDown = false;
    this._scratching = false;
    this._canvas.classList.remove('is-scratching');

    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);

    if (!wasScratch) {
      this._togglePlay(true);
    } else {
      // Release inertia smoothly into turntable momentum
      this._omega = clamp(this._scratchVel * 0.85, -14, 14);
      this.dispatchEvent(new CustomEvent('pg-turntable-scratch', {
        bubbles: true,
        composed: true,
        detail: { velocity: Number(this._omega.toFixed(2)) }
      }));
    }
  }

  _onKeyDown(event) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this._togglePlay(true);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this._omega = -6.5;
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this._omega = 7.5;
    }
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;
    this._time += dt;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    const reduced = this._prefersReducedMotion();

    // Precision tonearm spring rotation
    const armTarget = this._playing
      ? ARM_PLAY_ANGLE + (reduced ? 0 : Math.sin(this._time * 2.1) * 0.005)
      : ARM_REST_ANGLE;
    if (reduced) {
      this._armAngle = armTarget;
      this._armVel = 0;
    } else {
      const armAcc = (armTarget - this._armAngle) * 76 - this._armVel * 13.5;
      this._armVel += armAcc * dt;
      this._armAngle += this._armVel * dt;
    }

    // Platter motor torque & rotational inertia
    if (!this._scratching) {
      const needleEngaged = this._playing && this._armAngle > ARM_PLAY_ANGLE - 0.14;
      const targetOmega = needleEngaged ? (reduced ? TARGET_OMEGA * 0.45 : TARGET_OMEGA) : 0;
      const response = needleEngaged ? 3.2 : 2.3;
      this._omega += (targetOmega - this._omega) * (1 - Math.exp(-response * dt));
      if (!this._playing && Math.abs(this._omega) < 0.01) this._omega = 0;
      this._angle += this._omega * dt;
    }

    this._draw();
    this._raf = requestAnimationFrame(this._tick);
  }

  _drawPlinth(ctx, isDark) {
    // Soft ambient desk drop shadow
    ctx.save();
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.56)' : 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.roundRect(DECK_X, DECK_Y, DECK_S, DECK_S, DECK_R);
    ctx.fillStyle = isDark ? '#262523' : '#EFECE6';
    ctx.fill();
    ctx.restore();

    // Main brushed warm-silver / anodized titanium aluminum chassis
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(DECK_X, DECK_Y, DECK_S, DECK_S, DECK_R);
    ctx.clip();

    const chassis = ctx.createLinearGradient(DECK_X, DECK_Y, DECK_X + DECK_S, DECK_Y + DECK_S);
    if (isDark) {
      chassis.addColorStop(0, '#32312E');
      chassis.addColorStop(0.5, '#262523');
      chassis.addColorStop(1, '#1C1B1A');
    } else {
      chassis.addColorStop(0, '#FAF9F6');
      chassis.addColorStop(0.5, '#EFECE6');
      chassis.addColorStop(1, '#E2DFD7');
    }
    ctx.fillStyle = chassis;
    ctx.fillRect(DECK_X, DECK_Y, DECK_S, DECK_S);

    // Subtle horizontal brushed-aluminum micro-grain
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.018)' : 'rgba(23, 23, 23, 0.014)';
    for (let y = DECK_Y + 2; y < DECK_Y + DECK_S; y += 3) {
      ctx.fillRect(DECK_X, y, DECK_S, 1);
    }

    // Subtle top-left Dieter Rams model engraving
    ctx.fillStyle = isDark ? 'rgba(245, 244, 240, 0.34)' : 'rgba(23, 23, 23, 0.34)';
    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('TP-119', DECK_X + 16, DECK_Y + 22);

    ctx.restore();

    // Precision 1px chamfer rim highlight
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(DECK_X + 0.5, DECK_Y + 0.5, DECK_S - 1, DECK_S - 1, DECK_R - 0.5);
    const bevel = ctx.createLinearGradient(DECK_X, DECK_Y, DECK_X + DECK_S, DECK_Y + DECK_S);
    if (isDark) {
      bevel.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
      bevel.addColorStop(0.5, 'rgba(255, 255, 255, 0.06)');
      bevel.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
    } else {
      bevel.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      bevel.addColorStop(0.5, 'rgba(23, 23, 23, 0.08)');
      bevel.addColorStop(1, 'rgba(23, 23, 23, 0.15)');
    }
    ctx.strokeStyle = bevel;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Recessed circular platter well
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, PLATTER_R + 5.5, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#121211' : '#D5D2CA';
    ctx.fill();

    // Subtle machined aluminum platter lip under the vinyl
    ctx.beginPath();
    ctx.arc(CX, CY, PLATTER_R + 2.5, 0, Math.PI * 2);
    const lip = ctx.createLinearGradient(CX - PLATTER_R, CY - PLATTER_R, CX + PLATTER_R, CY + PLATTER_R);
    lip.addColorStop(0, isDark ? '#66645F' : '#FFFFFF');
    lip.addColorStop(0.5, isDark ? '#3B3A37' : '#C8C5BC');
    lip.addColorStop(1, isDark ? '#252422' : '#E7E4DC');
    ctx.fillStyle = lip;
    ctx.fill();
    ctx.restore();
  }

  _drawVinyl(ctx) {
    const theme = this._labelTheme;

    ctx.save();
    ctx.translate(CX, CY);

    // 1. Deep glossy obsidian vinyl disc
    ctx.beginPath();
    ctx.arc(0, 0, PLATTER_R, 0, Math.PI * 2);
    const vinylBg = ctx.createRadialGradient(-16, -18, 6, 0, 0, PLATTER_R);
    vinylBg.addColorStop(0, '#222226');
    vinylBg.addColorStop(0.45, '#121215');
    vinylBg.addColorStop(1, '#09090B');
    ctx.fillStyle = vinylBg;
    ctx.fill();

    // 2. ~40 precision concentric micro-grooves with authentic track gaps
    for (let r = LABEL_R + 5; r <= PLATTER_R - 3; r += 1.25) {
      const isTrackGap = Math.abs(r - 47) < 0.8 || Math.abs(r - 64) < 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = isTrackGap
        ? 'rgba(255, 255, 255, 0.095)'
        : (Math.round(r * 2) % 2 === 0 ? 'rgba(255, 255, 255, 0.042)' : 'rgba(0, 0, 0, 0.42)');
      ctx.lineWidth = isTrackGap ? 0.8 : 0.55;
      ctx.stroke();
    }

    // 3. Dual Opposite Diagonal Anisotropic Specular Sheen Bands (shimmer subtly with rotation)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, PLATTER_R - 0.5, 0, Math.PI * 2);
    ctx.arc(0, 0, LABEL_R + 1, 0, Math.PI * 2, true);
    ctx.clip('evenodd');

    const wobble = Math.sin(this._angle * 2) * 0.045;
    const drawSheenWedge = (baseAngle) => {
      ctx.save();
      ctx.rotate(baseAngle + wobble);
      // Soft wide sheen cone
      const cone = ctx.createLinearGradient(0, -34, 0, 34);
      cone.addColorStop(0, 'rgba(255, 255, 255, 0)');
      cone.addColorStop(0.38, 'rgba(255, 255, 255, 0.065)');
      cone.addColorStop(0.5, 'rgba(255, 255, 255, 0.21)');
      cone.addColorStop(0.62, 'rgba(255, 255, 255, 0.065)');
      cone.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, PLATTER_R, -0.38, 0.38);
      ctx.closePath();
      ctx.fill();

      // Razor highlight center line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(LABEL_R + 2, 0);
      ctx.lineTo(PLATTER_R - 1, 0);
      ctx.stroke();
      ctx.restore();
    };

    drawSheenWedge(-Math.PI * 0.24);
    drawSheenWedge(Math.PI * 0.76);
    ctx.restore();

    // Crisp outer vinyl bevel highlight
    ctx.beginPath();
    ctx.arc(0, 0, PLATTER_R - 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // 4. Rotating Center Minimalist Album Label (Emerald / Coral / Cobalt)
    ctx.save();
    ctx.rotate(this._angle);

    ctx.beginPath();
    ctx.arc(0, 0, LABEL_R, 0, Math.PI * 2);
    const lblGrad = ctx.createRadialGradient(-7, -7, 2, 0, 0, LABEL_R);
    lblGrad.addColorStop(0, theme.base);
    lblGrad.addColorStop(1, theme.deep);
    ctx.fillStyle = lblGrad;
    ctx.fill();

    // Precision inner hairline ring on label
    ctx.beginPath();
    ctx.arc(0, 0, LABEL_R - 3.5, 0, Math.PI * 2);
    ctx.strokeStyle = theme.ring;
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // Minimalist Swiss label typography (clean, zero overlap)
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 6.8px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('PENG LET', 0, -13.5);

    ctx.fillStyle = theme.sub;
    ctx.font = '600 6px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('33⅓ RPM', 0, 14.5);

    // Subtle rotation reference notch so spinning & scratching read immediately
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(17.5, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(-19, -0.5, 6, 1);

    ctx.restore();

    // 5. Machined Chrome Center Spindle
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    const spindle = ctx.createRadialGradient(-1.5, -1.5, 0.4, 0, 0, 4.4);
    spindle.addColorStop(0, '#FFFFFF');
    spindle.addColorStop(0.55, '#CBD5E1');
    spindle.addColorStop(1, '#64748B');
    ctx.fillStyle = spindle;
    ctx.fill();

    ctx.restore();
  }

  _drawTonearm(ctx, isDark) {
    // Tiny resting cradle post on right side of plinth
    ctx.save();
    ctx.beginPath();
    ctx.arc(204, 144, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#3E3C38' : '#CFCBC2';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(204, 144, 2, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#1A1918' : '#8D8980';
    ctx.fill();
    ctx.restore();

    // Tonearm dynamic cast shadow
    const drawArmGeometry = (shadowMode) => {
      ctx.save();
      ctx.translate(PIVOT_X + (shadowMode ? 4 : 0), PIVOT_Y + (shadowMode ? 6 : 0));
      ctx.rotate(this._armAngle);

      // Counterweight tail behind pivot
      ctx.beginPath();
      ctx.roundRect(-21, -4.5, 16, 9, 3);
      if (shadowMode) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      } else {
        const cw = ctx.createLinearGradient(-21, -4.5, -21, 4.5);
        cw.addColorStop(0, isDark ? '#787670' : '#D4D2CC');
        cw.addColorStop(0.45, isDark ? '#B2AFA8' : '#FFFFFF');
        cw.addColorStop(1, isDark ? '#45433E' : '#9E9B92');
        ctx.fillStyle = cw;
      }
      ctx.fill();

      // Main brushed-silver tonearm wand (slight classic bend near headshell)
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(94, 0);
      ctx.lineTo(111, 12);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = shadowMode ? 4.4 : 3.6;
      if (shadowMode) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
      } else {
        const wand = ctx.createLinearGradient(0, -2.5, 0, 2.5);
        wand.addColorStop(0, '#FFFFFF');
        wand.addColorStop(0.5, '#D1D5DB');
        wand.addColorStop(1, '#71717A');
        ctx.strokeStyle = wand;
      }
      ctx.stroke();

      // Sculpted dark anodized headshell & stylus cartridge
      ctx.save();
      ctx.translate(111, 12);
      ctx.rotate(0.52);

      // Tiny silver finger lift
      if (!shadowMode) {
        ctx.strokeStyle = '#D4D4D8';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(6, -5);
        ctx.lineTo(10, -11);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.roundRect(-4, -5.5, 22, 11, 2.8);
      if (shadowMode) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      } else {
        const hs = ctx.createLinearGradient(-4, -5.5, -4, 5.5);
        hs.addColorStop(0, '#3F3F46');
        hs.addColorStop(0.45, '#18181B');
        hs.addColorStop(1, '#09090B');
        ctx.fillStyle = hs;
      }
      ctx.fill();

      if (!shadowMode) {
        // Subtle emerald cartridge accent stripe
        ctx.fillStyle = '#10B981';
        ctx.fillRect(11, -3.5, 2.2, 7);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 0.7;
        ctx.strokeRect(-3.6, -5.1, 21.2, 10.2);
      }

      ctx.restore();
      ctx.restore();
    };

    ctx.save();
    ctx.filter = 'blur(3px)';
    drawArmGeometry(true);
    ctx.restore();

    drawArmGeometry(false);

    // Top-right machined aluminum gimbal bearing housing
    ctx.save();
    ctx.translate(PIVOT_X, PIVOT_Y);

    // Outer bearing well
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    const baseRing = ctx.createLinearGradient(-17, -17, 17, 17);
    baseRing.addColorStop(0, isDark ? '#4B4945' : '#FFFFFF');
    baseRing.addColorStop(1, isDark ? '#1A1917' : '#C7C4BB');
    ctx.fillStyle = baseRing;
    ctx.fill();
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(23, 23, 23, 0.12)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Inner recessed dark gimbal collar
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#141312' : '#27272A';
    ctx.fill();

    // Center brushed steel pivot cap
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    const cap = ctx.createRadialGradient(-2, -2, 0.8, 0, 0, 7.5);
    cap.addColorStop(0, '#FFFFFF');
    cap.addColorStop(0.55, '#D4D4D8');
    cap.addColorStop(1, '#71717A');
    ctx.fillStyle = cap;
    ctx.fill();

    ctx.restore();
  }

  _draw() {
    const ctx = this._ctx;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, W, H);

    this._drawPlinth(ctx, isDark);
    this._drawVinyl(ctx);
    this._drawTonearm(ctx, isDark);
  }
}

if (!customElements.get('pg-tactile-vinyl-turntable')) {
  customElements.define('pg-tactile-vinyl-turntable', PgTactileVinylTurntable);
}
