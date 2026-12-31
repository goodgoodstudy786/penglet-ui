const BAR_HEIGHTS = [
  28, 44, 62, 38, 76, 92, 68, 48, 84, 96, 72, 54, 40, 66,
  88, 98, 74, 52, 82, 60, 44, 70, 90, 64, 46, 58, 36, 26
];

const SPEEDS = ['1x', '1.5x', '2x'];
const SPEED_MULT = { '1x': 1, '1.5x': 1.5, '2x': 2 };
const TOTAL_SEC = 24;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 312px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 14px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Sculpted 56px Voice Note Capsule */
    .pill {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      width: 286px;
      height: 56px;
      padding: 0 11px 0 9px;
      border-radius: 999px;
      background: var(--pg-vnw-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-vnw-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-vnw-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-vnw-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-vnw-shadow, 0 2px 5px rgba(23, 23, 23, 0.045), 0 14px 28px -10px rgba(23, 23, 23, 0.14));
      transition: background 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
    }

    /* Forced Warm-Anodized Dark Pill Tone */
    .stage[data-tone="dark-pill"] .pill {
      background: linear-gradient(180deg, #272623 0%, #1B1A18 100%);
      border-color: rgba(255, 255, 255, 0.1);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        inset 0 -1px 0 rgba(0, 0, 0, 0.5),
        0 3px 8px rgba(0, 0, 0, 0.28),
        0 16px 32px -10px rgba(0, 0, 0, 0.42);
    }

    /* 38px High-Contrast Play / Pause Trigger */
    .play-btn {
      appearance: none;
      position: relative;
      flex: 0 0 38px;
      width: 38px;
      height: 38px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: var(--pg-vnw-play-bg, #171819);
      color: var(--pg-vnw-play-fg, #FAFAF8);
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-vnw-play-spec, rgba(255, 255, 255, 0.22)),
        0 2px 8px -2px rgba(23, 23, 23, 0.34);
      transition:
        transform 160ms cubic-bezier(0.34, 1.48, 0.64, 1),
        background 180ms ease,
        box-shadow 220ms ease;
    }

    .stage[data-tone="dark-pill"] .play-btn {
      background: #F4F3F0;
      color: #171614;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        0 2px 10px -2px rgba(0, 0, 0, 0.55);
    }

    .stage[data-playing="true"] .play-btn {
      box-shadow:
        inset 0 1px 0 var(--pg-vnw-play-spec, rgba(255, 255, 255, 0.24)),
        0 0 0 3px rgba(253, 109, 32, 0.22),
        0 3px 10px -2px rgba(253, 109, 32, 0.35);
    }

    .play-btn:hover {
      transform: scale(1.05);
    }

    .play-btn:active {
      transform: scale(0.92);
    }

    .play-btn:focus-visible,
    .wave-track:focus-visible,
    .speed-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .icon-glyph {
      position: absolute;
      width: 15px;
      height: 15px;
      display: block;
      transition:
        opacity 180ms ease,
        transform 220ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .icon-play {
      transform: translateX(1px) scale(1) rotate(0deg);
      opacity: 1;
    }

    .icon-pause {
      transform: scale(0.6) rotate(-25deg);
      opacity: 0;
    }

    .stage[data-playing="true"] .icon-play {
      transform: translateX(1px) scale(0.6) rotate(25deg);
      opacity: 0;
    }

    .stage[data-playing="true"] .icon-pause {
      transform: scale(1) rotate(0deg);
      opacity: 1;
    }

    /* 28-Bar Scrubbable Acoustic Waveform */
    .wave-track {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2px;
      padding: 2px 0;
      cursor: ew-resize;
      touch-action: none;
      border-radius: 8px;
    }

    .bar {
      flex: 1 1 0;
      max-width: 3px;
      min-width: 2px;
      height: var(--h, 50%);
      border-radius: 999px;
      background: var(--pg-vnw-bar-idle, rgba(23, 23, 23, 0.16));
      transform: scaleY(1);
      transform-origin: center;
      transition: background 110ms ease, transform 140ms ease;
      will-change: transform;
    }

    .stage[data-tone="dark-pill"] .bar {
      background: rgba(255, 255, 255, 0.2);
    }

    .bar[data-played="true"] {
      background: linear-gradient(180deg, #FF8E47 0%, #FD6D20 100%);
    }

    .bar[data-head="true"] {
      background: #FD6D20;
      box-shadow: 0 0 6px rgba(253, 109, 32, 0.48);
    }

    /* Right Monospace Timer + Speed Micro-Pill */
    .meta-col {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .timer {
      min-width: 32px;
      text-align: right;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.71875rem;
      font-weight: 620;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      color: var(--pg-vnw-time, #57554F);
    }

    .stage[data-tone="dark-pill"] .timer {
      color: #D2CFC7;
    }

    .speed-btn {
      appearance: none;
      height: 24px;
      min-width: 34px;
      padding: 0 6px;
      border-radius: 999px;
      border: 1px solid var(--pg-vnw-speed-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-vnw-speed-bg, #F1EFEA);
      color: var(--pg-c-ink, #171717);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition:
        background 150ms ease,
        color 150ms ease,
        border-color 150ms ease,
        transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .stage[data-tone="dark-pill"] .speed-btn {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.12);
      color: #F4F3F0;
    }

    .speed-btn:hover {
      border-color: rgba(253, 109, 32, 0.45);
      color: #FD6D20;
    }

    .speed-btn:active {
      transform: scale(0.88);
    }

    .speed-btn[data-fast="true"] {
      background: rgba(253, 109, 32, 0.14);
      border-color: rgba(253, 109, 32, 0.34);
      color: #FD6D20;
    }

    @media (prefers-reduced-motion: reduce) {
      .pill,
      .play-btn,
      .icon-glyph,
      .bar,
      .speed-btn {
        transition: none !important;
      }
    }
  </style>

  <div class="stage" data-playing="false" data-tone="ceramic">
    <div class="pill">
      <button class="play-btn" type="button" aria-label="Play voice note" aria-pressed="false">
        <svg class="icon-glyph icon-play" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M4.2 2.9c0-.72.78-1.17 1.4-.81l8.1 4.65c.63.36.63 1.26 0 1.62l-8.1 4.65c-.62.36-1.4-.09-1.4-.81V2.9Z"/>
        </svg>
        <svg class="icon-glyph icon-pause" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <rect x="3.5" y="2.6" width="3.2" height="10.8" rx="1.2"/>
          <rect x="9.3" y="2.6" width="3.2" height="10.8" rx="1.2"/>
        </svg>
      </button>

      <div class="wave-track" role="slider" tabindex="0" aria-label="Voice note progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="42"></div>

      <div class="meta-col">
        <span class="timer">0:14</span>
        <button class="speed-btn" type="button" aria-label="Playback speed 1x">1×</button>
      </div>
    </div>
  </div>
`;

class PgVoiceNoteWaveformPill extends HTMLElement {
  static observedAttributes = ['playing', 'speed', 'progress', 'tone'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._playBtn = this.shadowRoot.querySelector('.play-btn');
    this._wave = this.shadowRoot.querySelector('.wave-track');
    this._timerEl = this.shadowRoot.querySelector('.timer');
    this._speedBtn = this.shadowRoot.querySelector('.speed-btn');

    this._playing = false;
    this._speed = '1x';
    this._progress = 42;
    this._tone = 'ceramic';
    this._scrubbing = false;
    this._scrubPointerId = null;
    this._raf = null;
    this._lastTs = 0;

    this._buildBars();
    this._bindEvents();
  }

  _buildBars() {
    this._wave.innerHTML = '';
    this._bars = BAR_HEIGHTS.map((h) => {
      const el = document.createElement('span');
      el.className = 'bar';
      el.style.setProperty('--h', `${h}%`);
      this._wave.appendChild(el);
      return el;
    });
  }

  _progressFromClientX(clientX) {
    const rect = this._wave.getBoundingClientRect();
    if (!rect.width) return this._progress;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    return Math.min(100, Math.max(0, pct));
  }

  _bindEvents() {
    this._playBtn.addEventListener('click', () => {
      if (!this._playing && this._progress >= 99.5) {
        this._progress = 0;
      }
      this._setPlaying(!this._playing, true);
    });

    this._speedBtn.addEventListener('click', () => {
      const idx = SPEEDS.indexOf(this._speed);
      const next = SPEEDS[(idx + 1) % SPEEDS.length];
      this._speed = next;
      this._renderSpeed();
      this.dispatchEvent(new CustomEvent('pg-voice-speed', {
        bubbles: true,
        composed: true,
        detail: { speed: this._speed }
      }));
    });

    this._wave.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this._scrubbing = true;
      this._scrubPointerId = e.pointerId;
      try { this._wave.setPointerCapture(e.pointerId); } catch (_) {}
      this._progress = this._progressFromClientX(e.clientX);
      this._renderWaveform(performance.now());
      this._emitSeek();
    });

    this._wave.addEventListener('pointermove', (e) => {
      if (!this._scrubbing || e.pointerId !== this._scrubPointerId) return;
      this._progress = this._progressFromClientX(e.clientX);
      this._renderWaveform(performance.now());
    });

    const endScrub = (e) => {
      if (!this._scrubbing || e.pointerId !== this._scrubPointerId) return;
      this._scrubbing = false;
      this._scrubPointerId = null;
      try { this._wave.releasePointerCapture(e.pointerId); } catch (_) {}
      this._renderWaveform(performance.now());
      this._emitSeek();
    };

    this._wave.addEventListener('pointerup', endScrub);
    this._wave.addEventListener('pointercancel', endScrub);

    this._wave.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this._progress = Math.min(100, this._progress + 5);
        this._renderWaveform(performance.now());
        this._emitSeek();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._progress = Math.max(0, this._progress - 5);
        this._renderWaveform(performance.now());
        this._emitSeek();
      } else if (e.key === ' ') {
        e.preventDefault();
        this._setPlaying(!this._playing, true);
      }
    });
  }

  connectedCallback() {
    this._syncFromAttrs();
  }

  disconnectedCallback() {
    this._stopLoop();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  _syncFromAttrs() {
    const rawPlaying = this.getAttribute('playing');
    const shouldPlay = rawPlaying !== null && rawPlaying !== 'false';

    const rawSpeed = this.getAttribute('speed');
    this._speed = SPEEDS.includes(rawSpeed) ? rawSpeed : '1x';

    const rawProgress = Number(this.getAttribute('progress'));
    this._progress = Number.isFinite(rawProgress)
      ? Math.min(100, Math.max(0, rawProgress))
      : 42;

    const rawTone = this.getAttribute('tone');
    this._tone = rawTone === 'dark-pill' ? 'dark-pill' : 'ceramic';

    this._stage.dataset.tone = this._tone;
    this._renderSpeed();
    this._setPlaying(shouldPlay, false);
    this._renderWaveform(performance.now());
  }

  _setPlaying(flag, emit) {
    this._playing = Boolean(flag);
    this._stage.dataset.playing = this._playing ? 'true' : 'false';
    this._playBtn.setAttribute('aria-pressed', this._playing ? 'true' : 'false');
    this._playBtn.setAttribute('aria-label', this._playing ? 'Pause voice note' : 'Play voice note');

    if (this._playing) {
      this._startLoop();
    } else {
      this._stopLoop();
      this._renderWaveform(performance.now());
    }

    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-voice-toggle', {
        bubbles: true,
        composed: true,
        detail: { playing: this._playing, progress: Math.round(this._progress) }
      }));
    }
  }

  _startLoop() {
    if (this._raf !== null) return;
    this._lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.1, (now - this._lastTs) / 1000);
      this._lastTs = now;

      if (!this._scrubbing) {
        const mult = SPEED_MULT[this._speed] || 1;
        this._progress += (dt * mult / TOTAL_SEC) * 100;
        if (this._progress >= 100) {
          this._progress = 0;
          this._setPlaying(false, true);
          this._renderWaveform(now);
          return;
        }
      }

      this._renderWaveform(now);
      if (this._playing) {
        this._raf = requestAnimationFrame(tick);
      }
    };
    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf !== null) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  _renderSpeed() {
    const label = this._speed.replace('x', '×');
    this._speedBtn.textContent = label;
    this._speedBtn.dataset.fast = this._speed !== '1x' ? 'true' : 'false';
    this._speedBtn.setAttribute('aria-label', `Playback speed ${this._speed}`);
  }

  _renderWaveform(now) {
    const count = this._bars.length;
    const headFloat = (this._progress / 100) * count;
    const headIdx = Math.min(count - 1, Math.floor(headFloat));
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    for (let i = 0; i < count; i++) {
      const bar = this._bars[i];
      const played = ((i + 0.4) / count) * 100 <= this._progress;
      const isHead = (this._playing || this._scrubbing) && i === headIdx;
      bar.dataset.played = played ? 'true' : 'false';
      bar.dataset.head = isHead ? 'true' : 'false';

      const dist = Math.abs(i - headFloat);
      if (this._playing && !reduceMotion && dist <= 2.2) {
        const envelope = Math.max(0, 1 - dist / 2.4);
        const wave = 1 + envelope * 0.24 * Math.sin(now * 0.014 + i * 1.15);
        bar.style.transform = `scaleY(${wave.toFixed(3)})`;
      } else if (this._scrubbing && !reduceMotion && dist <= 1.2) {
        const lift = 1 + (1 - dist / 1.3) * 0.18;
        bar.style.transform = `scaleY(${lift.toFixed(3)})`;
      } else {
        bar.style.transform = 'scaleY(1)';
      }
    }

    const remaining = Math.max(0, Math.round(TOTAL_SEC * (1 - this._progress / 100)));
    const mins = Math.floor(remaining / 60);
    const secs = String(remaining % 60).padStart(2, '0');
    this._timerEl.textContent = `${mins}:${secs}`;
    this._wave.setAttribute('aria-valuenow', String(Math.round(this._progress)));
  }

  _emitSeek() {
    this.dispatchEvent(new CustomEvent('pg-voice-seek', {
      bubbles: true,
      composed: true,
      detail: { progress: Math.round(this._progress) }
    }));
  }

  reset() {
    this._scrubbing = false;
    this._scrubPointerId = null;
    this._stopLoop();
    this._syncFromAttrs();
  }
}

if (!customElements.get('pg-voice-note-waveform-pill')) {
  customElements.define('pg-voice-note-waveform-pill', PgVoiceNoteWaveformPill);
}
