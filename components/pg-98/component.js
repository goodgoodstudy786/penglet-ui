const CANVAS_SIZE = 152;
const CX = CANVAS_SIZE / 2;
const CY = CANVAS_SIZE / 2;
const RING_R = 59;
const STROKE_W = 14;

const PALETTES = {
  botanical: {
    start: [22, 163, 74],
    end: [34, 197, 94],
    track: [22, 163, 74],
    trackAlpha: 0.12
  },
  coral: {
    start: [225, 29, 72],
    end: [251, 113, 133],
    track: [225, 29, 72],
    trackAlpha: 0.12
  },
  cobalt: {
    start: [37, 99, 235],
    end: [56, 189, 248],
    track: [37, 99, 235],
    trackAlpha: 0.12
  },
  amber: {
    start: [217, 119, 6],
    end: [245, 158, 11],
    track: [217, 119, 6],
    trackAlpha: 0.13
  }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 276px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: var(--pg-abr-ink, #171819);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 4px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .card {
      position: relative;
      width: 256px;
      height: 248px;
      border-radius: 26px;
      background: var(--pg-abr-bg, linear-gradient(180deg, #FFFFFF 0%, #F6F7F4 100%));
      border: 1px solid var(--pg-abr-border, rgba(23, 23, 23, 0.08));
      box-shadow: var(
        --pg-abr-shadow,
        inset 0 1px 0 rgba(255, 255, 255, 0.96),
        0 4px 12px rgba(23, 23, 23, 0.04),
        0 18px 36px -14px rgba(23, 23, 23, 0.1)
      );
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 18px 16px;
      gap: 14px;
      transition: background 240ms ease, border-color 240ms ease, box-shadow 240ms ease;
    }

    .sound-btn {
      appearance: none;
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 4;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--pg-abr-sound-border, rgba(23, 23, 23, 0.08));
      background: var(--pg-abr-sound-bg, rgba(23, 23, 23, 0.035));
      color: var(--pg-abr-muted, #737671);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, background 150ms ease, transform 140ms ease;
    }

    .sound-btn:hover {
      color: var(--pg-abr-ink, #171819);
      border-color: var(--pg-abr-sound-hover-border, rgba(23, 23, 23, 0.18));
    }

    .sound-btn[data-sound='true'] {
      color: var(--pg-abr-ink, #171819);
      border-color: var(--pg-abr-ink, #171819);
    }

    .sound-btn:active {
      transform: scale(0.9);
    }

    .sound-icon {
      width: 12px;
      height: 12px;
      display: block;
    }

    .sound-btn[data-sound='false'] .icon-on { display: none; }
    .sound-btn[data-sound='true'] .icon-muted { display: none; }

    .ring-wrap {
      position: relative;
      width: 152px;
      height: 152px;
      display: grid;
      place-items: center;
      cursor: pointer;
      border-radius: 50%;
      transition: transform 180ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .ring-wrap:active {
      transform: scale(0.975);
    }

    .ring-canvas {
      width: 152px;
      height: 152px;
      display: block;
      pointer-events: none;
    }

    .ring-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      pointer-events: none;
    }

    .pct-val {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 1.875rem;
      font-weight: 660;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      color: var(--pg-abr-ink, #171819);
    }

    .goal-label {
      font-size: 0.6875rem;
      font-weight: 500;
      letter-spacing: 0.01em;
      color: var(--pg-abr-muted, #737671);
      line-height: 1.1;
    }

    .preset-tray {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px;
      border-radius: 999px;
      background: var(--pg-abr-tray-bg, rgba(23, 23, 23, 0.045));
      border: 1px solid var(--pg-abr-tray-border, rgba(23, 23, 23, 0.07));
      transition: opacity 200ms ease, transform 220ms ease;
    }

    .card[data-presets='false'] .preset-tray {
      display: none;
    }

    .preset-btn {
      appearance: none;
      height: 24px;
      padding: 0 11px;
      border-radius: 999px;
      border: 0;
      background: transparent;
      color: var(--pg-abr-muted, #737671);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.6875rem;
      font-weight: 580;
      cursor: pointer;
      transition:
        background 180ms ease,
        color 180ms ease,
        transform 130ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .preset-btn:hover {
      color: var(--pg-abr-ink, #171819);
    }

    .preset-btn[aria-pressed='true'] {
      background: var(--pg-abr-active-bg, #171819);
      color: var(--pg-abr-active-fg, #FAFAF8);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
    }

    .preset-btn:active {
      transform: scale(0.93);
    }

    .ring-wrap:focus-visible,
    .preset-btn:focus-visible,
    .sound-btn:focus-visible {
      outline: 1.5px solid var(--pg-abr-ink, #171819);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .ring-wrap,
      .preset-btn,
      .sound-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='card' data-presets='true'>
      <button
        class='sound-btn'
        type='button'
        data-sound='false'
        aria-label='Toggle mechanical completion ping'
        aria-pressed='false'
      >
        <svg class='sound-icon icon-muted' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
          <path d='M10.8 6.2 13.8 9.8M13.8 6.2l-3 3.6'/>
        </svg>
        <svg class='sound-icon icon-on' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
          <path d='M2.8 6.2h2.3l2.9-2.4v8.4L5.1 9.8H2.8a.6.6 0 0 1-.6-.6V6.8a.6.6 0 0 1 .6-.6Z'/>
          <path d='M10.6 5.9a3.1 3.1 0 0 1 0 4.2M12.5 4.2a5.4 5.4 0 0 1 0 7.6'/>
        </svg>
      </button>

      <div class='ring-wrap' role='button' tabindex='0' aria-label='Cycle daily vitality ring progress'>
        <canvas class='ring-canvas' aria-hidden='true'></canvas>
        <div class='ring-center' aria-live='polite'>
          <span class='pct-val'>84%</span>
          <span class='goal-label'>Daily Goal</span>
        </div>
      </div>

      <div class='preset-tray' role='group' aria-label='Progress presets'>
        <button class='preset-btn' type='button' data-level='25' aria-pressed='false'>25%</button>
        <button class='preset-btn' type='button' data-level='84' aria-pressed='true'>84%</button>
        <button class='preset-btn' type='button' data-level='100' aria-pressed='false'>100%</button>
      </div>
    </div>
  </div>
`;

class PgAlabasterBotanicalRing extends HTMLElement {
  static observedAttributes = ['level', 'palette', 'show-presets', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._ringWrap = this.shadowRoot.querySelector('.ring-wrap');
    this._canvas = this.shadowRoot.querySelector('.ring-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._pctEl = this.shadowRoot.querySelector('.pct-val');
    this._goalEl = this.shadowRoot.querySelector('.goal-label');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');
    this._presetBtns = Array.from(this.shadowRoot.querySelectorAll('.preset-btn'));

    this._level = 84;
    this._dispLevel = 84;
    this._velLevel = 0;
    this._palette = 'botanical';
    this._showPresets = true;
    this._sound = false;

    const p0 = PALETTES.botanical;
    this._curStart = [...p0.start];
    this._curEnd = [...p0.end];
    this._curTrack = [...p0.track];

    this._raf = null;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this._audioCtx) this._audioCtx = new Ctx();
    if (this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  _playMechanicalPing(isComplete) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      if (isComplete) {
        [1046.5, 1567.98].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t0 = now + idx * 0.026;
          osc.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.024 : 0.012, t0 + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.2);
        });
      } else {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.024);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.018, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.052);
      }
    } catch (_) {}
  }

  _syncReadout(shownVal) {
    const pct = Math.round(clamp(shownVal, 0, 100));
    this._pctEl.textContent = `${pct}%`;
    this._goalEl.textContent = this._level >= 100 ? 'Goal Met' : 'Daily Goal';
    for (const btn of this._presetBtns) {
      btn.setAttribute('aria-pressed', Number(btn.dataset.level) === this._level ? 'true' : 'false');
    }
  }

  _setLevel(nextVal, withAudio, emit) {
    const clamped = Math.round(clamp(Number(nextVal) || 10, 10, 100));
    const changed = clamped !== this._level;
    this._level = clamped;

    // Gentle impulse on reaching 100% for crisp tactile tip overshoot
    if (changed && clamped === 100 && !this._isReducedMotion()) {
      this._velLevel = Math.max(this._velLevel, 95);
    }

    this._syncReadout(this._dispLevel);
    if (withAudio) this._playMechanicalPing(clamped >= 100);

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-botanical-ring', {
        bubbles: true,
        composed: true,
        detail: { level: clamped, palette: this._palette }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    for (const btn of this._presetBtns) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._setLevel(Number(btn.dataset.level), true, true);
      });
    }

    const cycle = () => {
      const next = this._level < 50 ? 84 : (this._level < 100 ? 100 : 25);
      this._setLevel(next, true, true);
    };

    this._ringWrap.addEventListener('click', (e) => {
      e.stopPropagation();
      cycle();
    });

    this._ringWrap.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        cycle();
      }
    });

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playMechanicalPing(true);
    });
  }

  _syncCanvasSize() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const target = Math.round(CANVAS_SIZE * dpr);
    if (this._canvas.width !== target || this._canvas.height !== target) {
      this._canvas.width = target;
      this._canvas.height = target;
    }
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawFrame(dt) {
    this._syncCanvasSize();
    const pal = PALETTES[this._palette] || PALETTES.botanical;
    const colorRate = dt > 0 ? Math.min(1, dt * 8.5) : 1;

    this._curStart = lerpRGB(this._curStart, pal.start, colorRate);
    this._curEnd = lerpRGB(this._curEnd, pal.end, colorRate);
    this._curTrack = lerpRGB(this._curTrack, pal.track, colorRate);

    // 420ms damped elastic spring
    if (this._isReducedMotion() || dt <= 0) {
      this._dispLevel = this._level;
      this._velLevel = 0;
    } else {
      const k = 210;
      const c = 19;
      const acc = (this._level - this._dispLevel) * k - this._velLevel * c;
      this._velLevel += acc * dt;
      this._dispLevel += this._velLevel * dt;
      if (Math.abs(this._level - this._dispLevel) < 0.06 && Math.abs(this._velLevel) < 0.06) {
        this._dispLevel = this._level;
        this._velLevel = 0;
      }
    }

    this._syncReadout(this._dispLevel);

    const ctx = this._ctx;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 1. Clean pale matte track ring (132px outer diameter)
    ctx.strokeStyle = rgba(this._curTrack, pal.trackAlpha);
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.arc(CX, CY, RING_R, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Crisp botanical gradient arc (allows subtle natural elastic overshoot up to 103%)
    const frac = clamp(this._dispLevel / 100, 0.005, 1.035);
    const startA = -Math.PI / 2;
    const sweep = frac * Math.PI * 2;
    const endA = startA + sweep;

    const grad = ctx.createLinearGradient(CX, CY - RING_R, CX + RING_R * 0.7, CY + RING_R);
    grad.addColorStop(0, rgba(this._curStart, 1));
    grad.addColorStop(1, rgba(this._curEnd, 1));

    ctx.strokeStyle = grad;
    ctx.lineWidth = STROKE_W;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, CY, RING_R, startA, Math.min(endA, startA + Math.PI * 2));
    ctx.stroke();

    // 3. Tactile solid round leading cap with ultra-subtle natural shadow (zero neon glare)
    const capAngle = startA + sweep;
    const capX = CX + Math.cos(capAngle) * RING_R;
    const capY = CY + Math.sin(capAngle) * RING_R;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0.5;
    ctx.shadowOffsetY = 1.5;
    ctx.fillStyle = rgba(this._curEnd, 1);
    ctx.beginPath();
    ctx.arc(capX, capY, STROKE_W / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      this._drawFrame(dt);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  _syncFromAttrs() {
    const rawPal = this.getAttribute('palette');
    if (rawPal && PALETTES[rawPal]) {
      this._palette = rawPal;
    }

    const rawPresets = this.getAttribute('show-presets');
    if (rawPresets !== null) {
      this._showPresets = rawPresets !== 'false';
      this._card.dataset.presets = this._showPresets ? 'true' : 'false';
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }

    const rawLevel = this.getAttribute('level');
    if (rawLevel !== null && rawLevel !== '') {
      const num = Number(rawLevel);
      if (Number.isFinite(num)) {
        const clamped = Math.round(clamp(num, 10, 100));
        if (clamped !== this._level) {
          this._setLevel(clamped, false, false);
        }
      }
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const pal = PALETTES[this._palette] || PALETTES.botanical;
    this._curStart = [...pal.start];
    this._curEnd = [...pal.end];
    this._curTrack = [...pal.track];
    this._dispLevel = this._level;
    this._card.dataset.presets = this._showPresets ? 'true' : 'false';
    this._syncSoundUI();
    this._syncReadout(this._level);
    this._drawFrame(0);
    this._startLoop();
  }

  disconnectedCallback() {
    this._stopLoop();
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    const rawPal = this.getAttribute('palette');
    this._palette = rawPal && PALETTES[rawPal] ? rawPal : 'botanical';
    const rawPresets = this.getAttribute('show-presets');
    this._showPresets = rawPresets === null ? true : rawPresets !== 'false';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';
    const rawLevel = this.getAttribute('level');
    const parsed = rawLevel !== null && rawLevel !== '' && Number.isFinite(Number(rawLevel)) ? Number(rawLevel) : 84;
    const lvl = Math.round(clamp(parsed, 10, 100));

    this._level = lvl;
    this._dispLevel = lvl;
    this._velLevel = 0;

    const pal = PALETTES[this._palette];
    this._curStart = [...pal.start];
    this._curEnd = [...pal.end];
    this._curTrack = [...pal.track];

    this._card.dataset.presets = this._showPresets ? 'true' : 'false';
    this._syncSoundUI();
    this._syncReadout(lvl);
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-alabaster-botanical-ring')) {
  customElements.define('pg-alabaster-botanical-ring', PgAlabasterBotanicalRing);
}
