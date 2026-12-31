const STAGE_W = 268;
const STAGE_H = 244;
const MOOD_ORDER = ['sunny', 'sunset', 'breeze'];

const MOODS = {
  sunny: {
    skyTop: [255, 250, 222],
    skyMid: [253, 224, 71],
    skyBot: [245, 158, 11],
    orbCore: [255, 255, 245],
    orbHalo: [255, 237, 130],
    tempC: 26,
    cond: 'Sunny · UV 6',
    cloudSpeed: 6.5,
    inkMode: 'dark'
  },
  sunset: {
    skyTop: [255, 107, 129],
    skyMid: [255, 138, 84],
    skyBot: [253, 186, 116],
    orbCore: [255, 247, 237],
    orbHalo: [255, 180, 140],
    tempC: 21,
    cond: 'Coral Dusk · Clear',
    cloudSpeed: 10.5,
    inkMode: 'light'
  },
  breeze: {
    skyTop: [52, 211, 153],
    skyMid: [45, 212, 191],
    skyBot: [56, 189, 248],
    orbCore: [240, 253, 250],
    orbHalo: [186, 230, 253],
    tempC: 18,
    cond: 'Mint Breeze · 12 km/h',
    cloudSpeed: 16.5,
    inkMode: 'light'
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

function toDisplayTemp(tempC, unit) {
  return unit === 'F' ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const grad = ctx.createLinearGradient(0, -18, 0, 16);
  grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
  grad.addColorStop(1, `rgba(255, 255, 255, ${alpha * 0.45})`);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.arc(-18, 2, 13, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(-4, -8, 16, Math.PI, Math.PI * 2);
  ctx.arc(14, -4, 13, Math.PI * 1.15, Math.PI * 2);
  ctx.arc(24, 3, 11, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 288px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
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
      width: 268px;
      height: 244px;
      border-radius: 26px;
      overflow: hidden;
      cursor: pointer;
      border: 1px solid var(--pg-syw-outer-border, rgba(255, 255, 255, 0.58));
      box-shadow: var(--pg-syw-outer-shadow, 0 14px 32px -8px rgba(245, 158, 11, 0.42), 0 24px 48px -16px rgba(180, 83, 9, 0.28));
      transition: box-shadow 420ms ease, transform 180ms cubic-bezier(0.34, 1.4, 0.64, 1);
      --ink-main: #3B2204;
      --ink-sub: rgba(59, 34, 4, 0.72);
      --chip-bg: rgba(255, 255, 255, 0.42);
      --chip-border: rgba(255, 255, 255, 0.68);
    }

    .card[data-ink='light'] {
      --ink-main: #FFFFFF;
      --ink-sub: rgba(255, 255, 255, 0.86);
      --chip-bg: rgba(255, 255, 255, 0.22);
      --chip-border: rgba(255, 255, 255, 0.46);
    }

    .card[data-weather='sunset'] {
      box-shadow: 0 14px 32px -8px rgba(255, 107, 129, 0.42), 0 24px 48px -16px rgba(234, 88, 12, 0.28);
    }

    .card[data-weather='breeze'] {
      box-shadow: 0 14px 32px -8px rgba(45, 212, 191, 0.4), 0 24px 48px -16px rgba(14, 116, 144, 0.28);
    }

    .sky-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      z-index: 0;
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 2;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.44) 0%,
        rgba(255, 255, 255, 0.12) 34%,
        rgba(255, 255, 255, 0) 58%
      );
      box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.72);
    }

    .top-bar {
      position: absolute;
      top: 18px;
      left: 20px;
      right: 16px;
      z-index: 4;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }

    .city-lockup {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--ink-main);
      transition: color 360ms ease;
    }

    .city-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.78;
    }

    .city-name {
      font-size: 0.9375rem;
      font-weight: 640;
      letter-spacing: -0.015em;
    }

    .sound-btn {
      appearance: none;
      pointer-events: auto;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--chip-border);
      background: var(--chip-bg);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: var(--ink-main);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 140ms ease, background 180ms ease, color 300ms ease;
    }

    .sound-btn:hover {
      transform: scale(1.06);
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

    .bottom-bar {
      position: absolute;
      left: 20px;
      right: 16px;
      bottom: 18px;
      z-index: 4;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 8px;
      pointer-events: none;
    }

    .temp-block {
      display: flex;
      flex-direction: column;
      gap: 2px;
      color: var(--ink-main);
      transition: color 360ms ease;
    }

    .temp-val {
      font-size: 3.125rem;
      font-weight: 700;
      letter-spacing: -0.05em;
      font-variant-numeric: tabular-nums;
      line-height: 0.95;
    }

    .cond-line {
      font-size: 0.75rem;
      font-weight: 560;
      letter-spacing: -0.005em;
      color: var(--ink-sub);
      margin-top: 4px;
      transition: color 360ms ease;
    }

    .mood-dots {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px;
      border-radius: 999px;
      background: var(--chip-bg);
      border: 1px solid var(--chip-border);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }

    .mood-btn {
      appearance: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 50%;
      border: 0;
      background: transparent;
      color: var(--ink-main);
      display: grid;
      place-items: center;
      cursor: pointer;
      opacity: 0.65;
      transition:
        opacity 180ms ease,
        background 180ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .mood-btn:hover {
      opacity: 1;
      transform: scale(1.08);
    }

    .mood-btn[aria-pressed='true'] {
      opacity: 1;
      background: rgba(255, 255, 255, 0.88);
      color: #2B1904;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
    }

    .mood-btn:active {
      transform: scale(0.9);
    }

    .mood-svg {
      width: 13px;
      height: 13px;
      display: block;
    }

    .card:focus-visible,
    .mood-btn:focus-visible,
    .sound-btn:focus-visible {
      outline: 2px solid #FFFFFF;
      outline-offset: 2px;
    }
  </style>

  <div class='stage'>
    <div class='card' role='button' tabindex='0' data-weather='sunny' data-ink='dark' aria-label='Switch weather atmosphere'>
      <canvas class='sky-canvas' aria-hidden='true'></canvas>
      <div class='glass-sheen' aria-hidden='true'></div>

      <div class='top-bar'>
        <span class='city-lockup'>
          <span class='city-dot' aria-hidden='true'></span>
          <span class='city-name'>Tokyo</span>
        </span>

        <button
          class='sound-btn'
          type='button'
          data-sound='false'
          aria-label='Toggle wind chime sound'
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
      </div>

      <div class='bottom-bar'>
        <div class='temp-block' aria-live='polite'>
          <span class='temp-val'>26°</span>
          <span class='cond-line'>Sunny · UV 6</span>
        </div>

        <div class='mood-dots' role='group' aria-label='Select weather mood'>
          <button class='mood-btn' type='button' data-mood='sunny' aria-pressed='true' aria-label='Sunny solar yellow'>
            <svg class='mood-svg' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round'>
              <circle cx='8' cy='8' r='3.1' fill='currentColor'/>
              <path d='M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1'/>
            </svg>
          </button>
          <button class='mood-btn' type='button' data-mood='sunset' aria-pressed='false' aria-label='Coral dusk sunset'>
            <svg class='mood-svg' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>
              <path d='M2.4 11.5h11.2M4.4 11.5a3.6 3.6 0 0 1 7.2 0M8 4.4v1.8M4.1 6.4l1.1 1.1M11.9 6.4l-1.1 1.1'/>
            </svg>
          </button>
          <button class='mood-btn' type='button' data-mood='breeze' aria-pressed='false' aria-label='Mint sky breeze'>
            <svg class='mood-svg' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>
              <path d='M2.4 6.4h7.4a1.8 1.8 0 1 0-1.8-1.8M2.4 9.6h9.6a1.7 1.7 0 1 1-1.7 1.7M2.4 12.4h4.4'/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
`;

class PgSolarYellowWeatherCard extends HTMLElement {
  static observedAttributes = ['weather', 'unit', 'parallax', 'sound'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._canvas = this.shadowRoot.querySelector('.sky-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._tempEl = this.shadowRoot.querySelector('.temp-val');
    this._condEl = this.shadowRoot.querySelector('.cond-line');
    this._soundBtn = this.shadowRoot.querySelector('.sound-btn');
    this._moodBtns = Array.from(this.shadowRoot.querySelectorAll('.mood-btn'));

    this._weather = 'sunny';
    this._unit = 'C';
    this._parallax = true;
    this._sound = false;

    const m0 = MOODS.sunny;
    this._curTop = [...m0.skyTop];
    this._curMid = [...m0.skyMid];
    this._curBot = [...m0.skyBot];
    this._curOrb = [...m0.orbCore];
    this._curHalo = [...m0.orbHalo];
    this._dispTempC = m0.tempC;

    this._px = 0;
    this._py = 0;
    this._tx = 0;
    this._ty = 0;
    this._phase = 0;
    this._clouds = [
      { x: 46, y: 108, s: 1.05, a: 0.72, depth: 1.0, spd: 1.0 },
      { x: 186, y: 132, s: 0.82, a: 0.54, depth: 0.65, spd: 0.74 },
      { x: 112, y: 76, s: 0.66, a: 0.44, depth: 0.45, spd: 0.56 }
    ];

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

  _playWindChime(mood) {
    if (!this._sound) return;
    try {
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = mood === 'sunny'
        ? [880, 1174.66, 1318.5]
        : (mood === 'sunset' ? [659.25, 783.99, 987.77] : [783.99, 1046.5, 1396.91]);
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const t0 = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.02, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
    } catch (_) {}
  }

  _applyMoodUI() {
    const m = MOODS[this._weather] || MOODS.sunny;
    this._card.dataset.weather = this._weather;
    this._card.dataset.ink = m.inkMode;
    this._condEl.textContent = m.cond;
    for (const btn of this._moodBtns) {
      btn.setAttribute('aria-pressed', btn.dataset.mood === this._weather ? 'true' : 'false');
    }
  }

  _setWeather(next, withAudio, emit) {
    const valid = MOODS[next] ? next : 'sunny';
    const changed = valid !== this._weather;
    this._weather = valid;
    this._applyMoodUI();
    if (withAudio) this._playWindChime(valid);
    if (emit && changed) {
      const m = MOODS[valid];
      this.dispatchEvent(new CustomEvent('pg-weather-change', {
        bubbles: true,
        composed: true,
        detail: { weather: valid, temp: toDisplayTemp(m.tempC, this._unit), unit: this._unit }
      }));
    }
  }

  _syncSoundUI() {
    this._soundBtn.dataset.sound = this._sound ? 'true' : 'false';
    this._soundBtn.setAttribute('aria-pressed', this._sound ? 'true' : 'false');
  }

  _bindEvents() {
    this._card.addEventListener('pointermove', (e) => {
      if (!this._parallax || this._isReducedMotion()) return;
      const rect = this._card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this._tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      this._ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    });

    this._card.addEventListener('pointerleave', () => {
      this._tx = 0;
      this._ty = 0;
    });

    this._card.addEventListener('click', (e) => {
      const path = e.composedPath ? e.composedPath() : [e.target];
      if (path.includes(this._soundBtn)) return;
      for (const btn of this._moodBtns) {
        if (path.includes(btn)) return;
      }
      e.stopPropagation();
      const idx = MOOD_ORDER.indexOf(this._weather);
      const next = MOOD_ORDER[(idx + 1) % MOOD_ORDER.length];
      this._setWeather(next, true, true);
    });

    this._card.addEventListener('keydown', (e) => {
      if (e.target !== this._card) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        const idx = MOOD_ORDER.indexOf(this._weather);
        this._setWeather(MOOD_ORDER[(idx + 1) % MOOD_ORDER.length], true, true);
      }
    });

    for (const btn of this._moodBtns) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._setWeather(btn.dataset.mood, true, true);
      });
    }

    this._soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._sound = !this._sound;
      this._syncSoundUI();
      if (this._sound) this._playWindChime(this._weather);
    });
  }

  _syncCanvasSize() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const tw = Math.round(STAGE_W * dpr);
    const th = Math.round(STAGE_H * dpr);
    if (this._canvas.width !== tw || this._canvas.height !== th) {
      this._canvas.width = tw;
      this._canvas.height = th;
    }
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _drawFrame(dt) {
    this._syncCanvasSize();
    const m = MOODS[this._weather] || MOODS.sunny;
    // Smooth ~480ms transition
    const colorRate = dt > 0 ? Math.min(1, dt * 6.2) : 1;

    this._curTop = lerpRGB(this._curTop, m.skyTop, colorRate);
    this._curMid = lerpRGB(this._curMid, m.skyMid, colorRate);
    this._curBot = lerpRGB(this._curBot, m.skyBot, colorRate);
    this._curOrb = lerpRGB(this._curOrb, m.orbCore, colorRate);
    this._curHalo = lerpRGB(this._curHalo, m.orbHalo, colorRate);

    this._dispTempC = lerp(this._dispTempC, m.tempC, dt > 0 ? Math.min(1, dt * 8) : 1);
    this._tempEl.textContent = `${toDisplayTemp(this._dispTempC, this._unit)}°`;

    const pRate = dt > 0 ? Math.min(1, dt * 8) : 1;
    const goalX = this._parallax ? this._tx : 0;
    const goalY = this._parallax ? this._ty : 0;
    this._px = lerp(this._px, goalX, pRate);
    this._py = lerp(this._py, goalY, pRate);

    const ctx = this._ctx;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    // 1. Radiant high-luminance gradient sky
    const sky = ctx.createLinearGradient(0, 0, STAGE_W * 0.45, STAGE_H);
    sky.addColorStop(0, rgba(this._curTop, 1));
    sky.addColorStop(0.5, rgba(this._curMid, 1));
    sky.addColorStop(1, rgba(this._curBot, 1));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // 2. Sculpted 3D radiant sun sphere with breathing halos
    const sunX = 198 + this._px * 10;
    const sunY = 68 + this._py * 8;
    const breath = this._isReducedMotion() ? 0 : Math.sin(this._phase * 1.6) * 4;

    // Outer radiant bloom
    const outerHalo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 92 + breath);
    outerHalo.addColorStop(0, rgba(this._curOrb, 0.72));
    outerHalo.addColorStop(0.45, rgba(this._curHalo, 0.4));
    outerHalo.addColorStop(1, rgba(this._curHalo, 0));
    ctx.fillStyle = outerHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 92 + breath, 0, Math.PI * 2);
    ctx.fill();

    // Rotating subtle soft sun-flare petals
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(this._isReducedMotion() ? 0 : this._phase * 0.22);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, 56 + breath * 0.5);
      rg.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 54 + breath * 0.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3D sun orb core
    const orbGrad = ctx.createRadialGradient(sunX - 10, sunY - 10, 4, sunX, sunY, 32);
    orbGrad.addColorStop(0, '#FFFFFF');
    orbGrad.addColorStop(0.55, rgba(this._curOrb, 0.96));
    orbGrad.addColorStop(1, rgba(this._curHalo, 0.85));
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 31, 0, Math.PI * 2);
    ctx.fill();

    // 3. Layered translucent frosted white clouds drifting horizontally
    for (const c of this._clouds) {
      if (!this._isReducedMotion() && dt > 0) {
        c.x += m.cloudSpeed * c.spd * dt;
        if (c.x > STAGE_W + 64) c.x = -64;
      }
      const cx = c.x + this._px * 16 * c.depth;
      const cy = c.y + this._py * 10 * c.depth;
      drawCloud(ctx, cx, cy, c.s, c.a);
    }
  }

  _startLoop() {
    if (this._raf) return;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!this._isReducedMotion()) {
        this._phase += dt;
      }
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
    const rawW = this.getAttribute('weather');
    if (rawW && MOODS[rawW] && rawW !== this._weather) {
      this._setWeather(rawW, false, false);
    }

    const rawUnit = this.getAttribute('unit');
    if (rawUnit === 'C' || rawUnit === 'F') {
      this._unit = rawUnit;
    }

    const rawPar = this.getAttribute('parallax');
    if (rawPar !== null) {
      this._parallax = rawPar !== 'false';
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound === 'true';
      this._syncSoundUI();
    }
  }

  connectedCallback() {
    this._syncFromAttrs();
    const m = MOODS[this._weather] || MOODS.sunny;
    this._curTop = [...m.skyTop];
    this._curMid = [...m.skyMid];
    this._curBot = [...m.skyBot];
    this._curOrb = [...m.orbCore];
    this._curHalo = [...m.orbHalo];
    this._dispTempC = m.tempC;
    this._applyMoodUI();
    this._syncSoundUI();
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
    const rawW = this.getAttribute('weather');
    this._weather = rawW && MOODS[rawW] ? rawW : 'sunny';
    const rawUnit = this.getAttribute('unit');
    this._unit = rawUnit === 'F' ? 'F' : 'C';
    const rawPar = this.getAttribute('parallax');
    this._parallax = rawPar === null ? true : rawPar !== 'false';
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound === 'true';

    const m = MOODS[this._weather];
    this._curTop = [...m.skyTop];
    this._curMid = [...m.skyMid];
    this._curBot = [...m.skyBot];
    this._curOrb = [...m.orbCore];
    this._curHalo = [...m.orbHalo];
    this._dispTempC = m.tempC;
    this._px = 0;
    this._py = 0;
    this._tx = 0;
    this._ty = 0;

    this._applyMoodUI();
    this._syncSoundUI();
    this._drawFrame(0);
  }
}

if (!customElements.get('pg-solar-yellow-weather-card')) {
  customElements.define('pg-solar-yellow-weather-card', PgSolarYellowWeatherCard);
}
