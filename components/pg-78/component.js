const SCENES = {
  dawn: {
    key: 'dawn',
    city: 'Tokyo',
    utcOffsetHours: 9,
    skyTop: [10, 9, 16],
    skyMid: [38, 20, 22],
    skyLow: [120, 48, 22],
    orbCore: [255, 252, 240],
    orbMid: [255, 168, 76],
    orbOuter: [255, 107, 43],
    rimColor: [255, 186, 118],
    bleed: [255, 107, 43],
    mtnDark: [18, 12, 16],
    crescent: 0,
    stars: 0.08,
    aurora: 0,
    orbX: 0.5,
    orbY: 0.57,
    freq: 528
  },
  night: {
    key: 'night',
    city: 'Auckland',
    utcOffsetHours: 13,
    skyTop: [6, 6, 14],
    skyMid: [20, 14, 42],
    skyLow: [58, 26, 98],
    orbCore: [250, 246, 255],
    orbMid: [196, 148, 255],
    orbOuter: [168, 85, 247],
    rimColor: [216, 180, 254],
    bleed: [168, 85, 247],
    mtnDark: [12, 10, 24],
    crescent: 1,
    stars: 1,
    aurora: 0,
    orbX: 0.62,
    orbY: 0.53,
    freq: 440
  },
  aurora: {
    key: 'aurora',
    city: 'Reykjavik',
    utcOffsetHours: 0,
    skyTop: [5, 10, 18],
    skyMid: [12, 34, 52],
    skyLow: [22, 82, 106],
    orbCore: [236, 254, 255],
    orbMid: [103, 232, 249],
    orbOuter: [56, 189, 248],
    rimColor: [165, 243, 252],
    bleed: [56, 189, 248],
    mtnDark: [8, 16, 26],
    crescent: 0.45,
    stars: 0.65,
    aurora: 1,
    orbX: 0.44,
    orbY: 0.54,
    freq: 587
  }
};

const SCENE_ORDER = ['dawn', 'night', 'aurora'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* Deterministic starfield coordinates for zero-flicker micro-stardust */
const STARS = Array.from({ length: 28 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.7) * 24634.6345;
  const s3 = Math.sin(i * 39.425 + 4.1) * 19531.231;
  return {
    x: s1 - Math.floor(s1),
    y: 0.08 + (s2 - Math.floor(s2)) * 0.48,
    r: 0.55 + (s3 - Math.floor(s3)) * 0.95,
    phase: i * 0.9
  };
});

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t))
  ];
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 290px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #F8FAFC;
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

    /* 268x244px Flagship Translucent Optical Glass Horizon Card */
    .horizon-card {
      position: relative;
      width: 268px;
      height: 244px;
      border-radius: 26px;
      overflow: hidden;
      background: #06060A;
      border: 1px solid var(--pg-lhc-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lhc-outer-shadow, 0 10px 24px rgba(6, 6, 12, 0.28), 0 26px 52px -14px rgba(6, 6, 12, 0.46));
      cursor: pointer;
      transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      --bleed-rgb: 255, 107, 43;
    }

    .horizon-card:active {
      transform: scale(0.986);
    }

    .horizon-card:focus-visible {
      outline: 2px solid #FFFFFF;
      outline-offset: 3px;
    }

    /* Full-Bleed Procedural Canvas */
    .sky-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 0;
    }

    /* Directional 1px Optical Catch-Light Rim + Ambient Edge Bleed */
    .glass-rim {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 3;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -18px 26px -14px rgba(var(--bleed-rgb), 0.44),
        inset 14px 0 22px -16px rgba(var(--bleed-rgb), 0.26),
        inset -14px 0 22px -16px rgba(var(--bleed-rgb), 0.26);
    }

    .glass-rim::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.34) 0%,
        rgba(255, 255, 255, 0.06) 36%,
        rgba(255, 255, 255, 0.03) 64%,
        rgba(255, 255, 255, 0.22) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
    }

    /* Minimal Editorial Overlay */
    .hud {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 100%;
      padding: 14px 15px 16px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      pointer-events: none;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .city-btn {
      appearance: none;
      pointer-events: auto;
      height: 26px;
      padding: 0 9px 0 8px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(18, 18, 26, 0.52);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: rgba(255, 255, 255, 0.94);
      font-family: inherit;
      font-size: 0.6875rem;
      font-weight: 580;
      letter-spacing: -0.005em;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
      transition:
        background 160ms ease,
        border-color 160ms ease,
        transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .city-btn:hover {
      background: rgba(28, 28, 38, 0.68);
      border-color: rgba(255, 255, 255, 0.3);
    }

    .city-btn:active {
      transform: scale(0.93);
    }

    .city-btn:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    .pin-icon {
      width: 11px;
      height: 11px;
      color: rgba(var(--bleed-rgb), 1);
      flex-shrink: 0;
    }

    .swap-icon {
      width: 10px;
      height: 10px;
      opacity: 0.62;
      flex-shrink: 0;
    }

    .date-label {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 550;
      letter-spacing: 0.01em;
      color: rgba(255, 255, 255, 0.64);
      white-space: nowrap;
    }

    /* Slender Large Center Live Clock */
    .clock-wrap {
      margin-top: 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .clock-time {
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 2.375rem;
      font-weight: 280;
      line-height: 1;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      color: rgba(255, 255, 255, 0.96);
      text-shadow:
        0 2px 18px rgba(0, 0, 0, 0.42),
        0 0 26px rgba(var(--bleed-rgb), 0.38);
    }

    .clock-sec {
      font-size: 1.375rem;
      font-weight: 300;
      opacity: 0.72;
      margin-left: 2px;
    }

    .horizon-card[data-show-seconds='false'] .clock-sec {
      display: none;
    }

    .scene-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.59375rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.54);
    }

    @media (prefers-reduced-motion: reduce) {
      .horizon-card,
      .city-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class='stage'>
    <div
      class='horizon-card trigger'
      role='region'
      aria-label='Luminous horizon world clock'
      tabindex='0'
      data-scene='dawn'
      data-show-seconds='true'
    >
      <canvas class='sky-canvas' aria-hidden='true'></canvas>

      <div class='hud'>
        <div class='top-bar'>
          <button class='city-btn' type='button' aria-label='Switch horizon city scene'>
            <svg class='pin-icon' viewBox='0 0 14 14' fill='currentColor' aria-hidden='true'>
              <path d='M7 1.3a4.1 4.1 0 0 0-4.1 4.1c0 2.9 3.4 6.5 3.7 6.9a.55.55 0 0 0 .8 0c.3-.4 3.7-4 3.7-6.9A4.1 4.1 0 0 0 7 1.3Zm0 5.6a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1Z'/>
            </svg>
            <span class='city-name'>Tokyo</span>
            <svg class='swap-icon' viewBox='0 0 12 12' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
              <polyline points='3.2 4.6 6 7.4 8.8 4.6'/>
            </svg>
          </button>
          <span class='date-label'>Sat, Dec 26</span>
        </div>

        <div class='clock-wrap' aria-live='off'>
          <div class='clock-time'>
            <span class='clock-hm'>08:42</span><span class='clock-sec'>:15</span>
          </div>
          <span class='scene-tag'>DAWN HORIZON</span>
        </div>
      </div>

      <div class='glass-rim' aria-hidden='true'></div>
    </div>
  </div>
`;

class PgLuminousHorizonClock extends HTMLElement {
  static observedAttributes = ['scene', 'show-seconds', 'motion', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.horizon-card');
    this._canvas = this.shadowRoot.querySelector('.sky-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._cityBtn = this.shadowRoot.querySelector('.city-btn');
    this._cityName = this.shadowRoot.querySelector('.city-name');
    this._dateLabel = this.shadowRoot.querySelector('.date-label');
    this._clockHM = this.shadowRoot.querySelector('.clock-hm');
    this._clockSec = this.shadowRoot.querySelector('.clock-sec');
    this._sceneTag = this.shadowRoot.querySelector('.scene-tag');

    this._scene = 'dawn';
    this._showSeconds = true;
    this._motion = 'calm';
    this._sound = true;

    this._fromScene = SCENES.dawn;
    this._toScene = SCENES.dawn;
    this._morphStart = 0;
    this._morphDur = 550;
    this._morphT = 1;

    this._targetPx = 0;
    this._targetPy = 0;
    this._px = 0;
    this._py = 0;
    this._phase = 0;
    this._raf = null;
    this._clockTimer = null;
    this._audioCtx = null;

    this._bindEvents();
  }

  _isReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _playGlassResonance(freq) {
    if (!this._sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this._audioCtx) this._audioCtx = new Ctx();
      if (this._audioCtx.state === 'suspended') this._audioCtx.resume().catch(() => {});
      const now = this._audioCtx.currentTime;

      const freqs = [freq, freq * 1.5];
      freqs.forEach((f, idx) => {
        const osc = this._audioCtx.createOscillator();
        const gain = this._audioCtx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.03 : 0.014, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(gain);
        gain.connect(this._audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    } catch (_) {}
  }

  _currentBlendedScene() {
    const t = this._morphT;
    if (t >= 1) return this._toScene;
    const ease = 1 - Math.pow(1 - t, 3);
    const a = this._fromScene;
    const b = this._toScene;
    return {
      skyTop: lerpRGB(a.skyTop, b.skyTop, ease),
      skyMid: lerpRGB(a.skyMid, b.skyMid, ease),
      skyLow: lerpRGB(a.skyLow, b.skyLow, ease),
      orbCore: lerpRGB(a.orbCore, b.orbCore, ease),
      orbMid: lerpRGB(a.orbMid, b.orbMid, ease),
      orbOuter: lerpRGB(a.orbOuter, b.orbOuter, ease),
      rimColor: lerpRGB(a.rimColor, b.rimColor, ease),
      bleed: lerpRGB(a.bleed, b.bleed, ease),
      mtnDark: lerpRGB(a.mtnDark, b.mtnDark, ease),
      crescent: lerp(a.crescent, b.crescent, ease),
      stars: lerp(a.stars, b.stars, ease),
      aurora: lerp(a.aurora, b.aurora, ease),
      orbX: lerp(a.orbX, b.orbX, ease),
      orbY: lerp(a.orbY, b.orbY, ease)
    };
  }

  _switchScene(nextKey, withAudio = false, emit = false) {
    if (!SCENES[nextKey]) return;
    const changed = nextKey !== this._scene;
    if (!changed && !withAudio) return;

    this._fromScene = this._currentBlendedScene();
    this._toScene = SCENES[nextKey];
    this._scene = nextKey;
    this._morphStart = performance.now();
    this._morphT = this._isReducedMotion() ? 1 : 0;

    if (withAudio) {
      this._playGlassResonance(this._toScene.freq);
    }

    this._renderHUD();
    if (this._isReducedMotion()) {
      this._drawFrame(this._phase);
    }

    if (emit && changed) {
      this.dispatchEvent(new CustomEvent('pg-horizon-scene-change', {
        bubbles: true,
        composed: true,
        detail: { scene: this._scene, city: this._toScene.city }
      }));
    }
  }

  _cycleScene() {
    const idx = SCENE_ORDER.indexOf(this._scene);
    const next = SCENE_ORDER[(idx + 1) % SCENE_ORDER.length];
    this._switchScene(next, true, true);
  }

  _bindEvents() {
    this._cityBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._cycleScene();
    });

    this._card.addEventListener('click', () => {
      this._cycleScene();
    });

    this._card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this._cycleScene();
      }
    });

    this._card.addEventListener('pointermove', (e) => {
      if (this._isReducedMotion()) return;
      const rect = this._card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      this._targetPx = Math.max(-1, Math.min(1, nx));
      this._targetPy = Math.max(-1, Math.min(1, ny));
    });

    this._card.addEventListener('pointerleave', () => {
      this._targetPx = 0;
      this._targetPy = 0;
    });
  }

  _renderClock() {
    const s = SCENES[this._scene] || SCENES.dawn;
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const cityDate = new Date(utcMs + s.utcOffsetHours * 3600000);

    const hh = String(cityDate.getHours()).padStart(2, '0');
    const mm = String(cityDate.getMinutes()).padStart(2, '0');
    const ss = String(cityDate.getSeconds()).padStart(2, '0');

    this._clockHM.textContent = `${hh}:${mm}`;
    this._clockSec.textContent = `:${ss}`;
    this._dateLabel.textContent = `${WEEKDAYS[cityDate.getDay()]}, ${MONTHS[cityDate.getMonth()]} ${cityDate.getDate()}`;
  }

  _renderHUD() {
    const s = SCENES[this._scene] || SCENES.dawn;
    this._card.dataset.scene = this._scene;
    this._card.dataset.showSeconds = String(this._showSeconds);
    this._cityName.textContent = s.city;
    this._sceneTag.textContent = this._scene === 'dawn'
      ? 'DAWN HORIZON'
      : (this._scene === 'night' ? 'LUNAR NIGHT' : 'ARCTIC AURORA');
    this._renderClock();
  }

  _drawFrame(tSec) {
    const canvas = this._canvas;
    const ctx = this._ctx;
    if (!ctx) return;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const w = 268;
    const h = 244;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const s = this._currentBlendedScene();
    this._card.style.setProperty('--bleed-rgb', `${s.bleed[0]}, ${s.bleed[1]}, ${s.bleed[2]}`);

    /* 1. Atmospheric Sky Gradient */
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, rgba(s.skyTop, 1));
    sky.addColorStop(0.5, rgba(s.skyMid, 1));
    sky.addColorStop(1, rgba(s.skyLow, 1));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    /* 2. Micro-Stardust Field (Night & Aurora) */
    if (s.stars > 0.02) {
      for (const st of STARS) {
        const twinkle = 0.45 + 0.55 * Math.sin(tSec * 1.9 + st.phase);
        const sx = st.x * w + this._px * 2.5;
        const sy = st.y * h + this._py * 1.8;
        ctx.fillStyle = `rgba(248, 250, 255, ${(s.stars * twinkle * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /* 3. Ethereal Aurora Ribbons (Aurora Scene) */
    if (s.aurora > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let band = 0; band < 2; band += 1) {
        const bx = w * (0.28 + band * 0.36) + Math.sin(tSec * 0.55 + band * 2.1) * 18 + this._px * 5;
        const ag = ctx.createRadialGradient(bx, h * 0.36, 4, bx, h * 0.44, 86);
        const c = band === 0 ? [56, 189, 248] : [45, 212, 191];
        ag.addColorStop(0, rgba(c, 0.24 * s.aurora));
        ag.addColorStop(0.55, rgba(c, 0.08 * s.aurora));
        ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = ag;
        ctx.fillRect(0, 0, w, h * 0.8);
      }
      ctx.restore();
    }

    /* 4. Multi-Layer Optical Celestial Sun / Crescent Moon */
    const ox = w * s.orbX + this._px * 4.5;
    const oy = h * s.orbY + this._py * 3;
    const orbR = 20;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const outerHalo = ctx.createRadialGradient(ox, oy, orbR * 0.3, ox, oy, orbR * 4.4);
    outerHalo.addColorStop(0, rgba(s.orbCore, 0.48));
    outerHalo.addColorStop(0.26, rgba(s.orbMid, 0.34));
    outerHalo.addColorStop(0.58, rgba(s.orbOuter, 0.14));
    outerHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = outerHalo;
    ctx.beginPath();
    ctx.arc(ox, oy, orbR * 4.4, 0, Math.PI * 2);
    ctx.fill();

    const coreGrad = ctx.createRadialGradient(ox - 3, oy - 3, 2, ox, oy, orbR);
    coreGrad.addColorStop(0, rgba(s.orbCore, 0.98));
    coreGrad.addColorStop(0.7, rgba(s.orbMid, 0.85));
    coreGrad.addColorStop(1, rgba(s.orbOuter, 0));
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* Soft Crescent Cutout when Night / Lunar factor > 0 */
    if (s.crescent > 0.04) {
      const cutShift = lerp(orbR * 1.45, orbR * 0.48, s.crescent);
      const cutGrad = ctx.createRadialGradient(ox + cutShift, oy - cutShift * 0.65, 2, ox + cutShift, oy - cutShift * 0.65, orbR * 0.94);
      cutGrad.addColorStop(0, rgba(s.skyMid, 0.96 * s.crescent));
      cutGrad.addColorStop(0.82, rgba(s.skyMid, 0.88 * s.crescent));
      cutGrad.addColorStop(1, rgba(s.skyMid, 0));
      ctx.fillStyle = cutGrad;
      ctx.beginPath();
      ctx.arc(ox + cutShift, oy - cutShift * 0.65, orbR * 0.94, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 5. Four Rolling 3D Luminous Mountain / Dune Wave Layers */
    const layers = [
      { baseY: 0.65, amp1: 11, amp2: 5, freq1: 0.022, freq2: 0.041, speed: 0.35, depth: 3, alpha: 0.44, rimAlpha: 0.32 },
      { baseY: 0.72, amp1: 13, amp2: 6, freq1: 0.019, freq2: 0.036, speed: -0.48, depth: 6, alpha: 0.6, rimAlpha: 0.44 },
      { baseY: 0.79, amp1: 14, amp2: 5, freq1: 0.024, freq2: 0.045, speed: 0.62, depth: 10, alpha: 0.76, rimAlpha: 0.56 },
      { baseY: 0.87, amp1: 10, amp2: 4, freq1: 0.021, freq2: 0.039, speed: -0.78, depth: 15, alpha: 0.9, rimAlpha: 0.68 }
    ];

    layers.forEach((L, idx) => {
      const shiftX = this._px * L.depth;
      const shiftY = this._py * (L.depth * 0.32);
      const phase = tSec * L.speed + idx * 1.6;

      ctx.beginPath();
      for (let x = -12; x <= w + 12; x += 6) {
        const wx = x + shiftX;
        const y =
          h * L.baseY +
          shiftY +
          Math.cos(wx * L.freq1 + phase) * L.amp1 +
          Math.sin(wx * L.freq2 - phase * 0.7) * L.amp2;
        if (x === -12) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      /* Luminous Rim Stroke */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = rgba(s.rimColor, L.rimAlpha);
      ctx.lineWidth = idx === 3 ? 1.4 : 1.1;
      ctx.stroke();
      ctx.restore();

      /* Dark Translucent Mountain Fill */
      ctx.lineTo(w + 16, h + 16);
      ctx.lineTo(-16, h + 16);
      ctx.closePath();

      const fillG = ctx.createLinearGradient(0, h * L.baseY - 18, 0, h);
      fillG.addColorStop(0, rgba(lerpRGB(s.mtnDark, s.bleed, 0.24 - idx * 0.04), L.alpha));
      fillG.addColorStop(0.55, rgba(s.mtnDark, Math.min(0.96, L.alpha + 0.14)));
      fillG.addColorStop(1, 'rgba(6, 6, 10, 0.98)');
      ctx.fillStyle = fillG;
      ctx.fill();
    });

    /* 6. Bottom Optical Edge Bleed Pool */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const footGlow = ctx.createRadialGradient(w * 0.5 + this._px * 12, h + 6, 6, w * 0.5, h + 6, 128);
    footGlow.addColorStop(0, rgba(s.bleed, 0.32));
    footGlow.addColorStop(0.55, rgba(s.bleed, 0.08));
    footGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = footGlow;
    ctx.fillRect(0, h * 0.5, w, h * 0.5);
    ctx.restore();
  }

  _startLoop() {
    if (this._raf) return;
    if (this._isReducedMotion()) {
      this._morphT = 1;
      this._drawFrame(0);
      return;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!this.isConnected) {
        this._raf = null;
        return;
      }
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const mult = this._motion === 'lively' ? 1.85 : 1;
      this._phase += dt * mult;

      if (this._morphT < 1) {
        this._morphT = Math.min(1, (now - this._morphStart) / this._morphDur);
      }

      this._px += (this._targetPx - this._px) * Math.min(1, dt * 8);
      this._py += (this._targetPy - this._py) * Math.min(1, dt * 8);

      this._drawFrame(this._phase);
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

  _syncFromAttrs(fromAttrChange = false) {
    const rawScene = this.getAttribute('scene');
    if (rawScene && SCENES[rawScene]) {
      if (fromAttrChange && rawScene !== this._scene) {
        this._switchScene(rawScene, false, false);
      } else {
        this._scene = rawScene;
        this._fromScene = SCENES[rawScene];
        this._toScene = SCENES[rawScene];
        this._morphT = 1;
      }
    }

    const rawSec = this.getAttribute('show-seconds');
    if (rawSec !== null) {
      this._showSeconds = rawSec !== 'false';
    }

    const rawMotion = this.getAttribute('motion');
    if (rawMotion === 'calm' || rawMotion === 'lively') {
      this._motion = rawMotion;
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound !== 'false';
    }

    this._renderHUD();
    if (this._isReducedMotion()) this._drawFrame(this._phase);
  }

  connectedCallback() {
    this._syncFromAttrs(false);
    this._startLoop();
    if (!this._clockTimer) {
      this._clockTimer = setInterval(() => this._renderClock(), 1000);
    }
  }

  disconnectedCallback() {
    this._stopLoop();
    if (this._clockTimer) {
      clearInterval(this._clockTimer);
      this._clockTimer = null;
    }
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs(true);
  }

  reset() {
    this._targetPx = 0;
    this._targetPy = 0;
    this._px = 0;
    this._py = 0;
    const rawScene = this.getAttribute('scene');
    const key = rawScene && SCENES[rawScene] ? rawScene : 'dawn';
    this._scene = key;
    this._fromScene = SCENES[key];
    this._toScene = SCENES[key];
    this._morphT = 1;
    const rawSec = this.getAttribute('show-seconds');
    this._showSeconds = rawSec !== 'false';
    const rawMotion = this.getAttribute('motion');
    this._motion = rawMotion === 'lively' ? 'lively' : 'calm';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound !== 'false';
    this._renderHUD();
    this._drawFrame(this._phase);
  }
}

if (!customElements.get('pg-luminous-horizon-clock')) {
  customElements.define('pg-luminous-horizon-clock', PgLuminousHorizonClock);
}
