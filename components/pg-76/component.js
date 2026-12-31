const ITEMS = [
  'Design optical rim',
  'Tune spring physics',
  'Export sound pack'
];

const HUES = {
  cyan: { hex: '#38BDF8', soft: 'rgba(56, 189, 248, 0.34)', faint: 'rgba(56, 189, 248, 0.14)', deep: '#0284C7' },
  amber: { hex: '#FF6B2B', soft: 'rgba(255, 107, 43, 0.36)', faint: 'rgba(255, 107, 43, 0.14)', deep: '#EA580C' },
  rose: { hex: '#F43F8E', soft: 'rgba(244, 63, 142, 0.36)', faint: 'rgba(244, 63, 142, 0.14)', deep: '#DB2777' },
  violet: { hex: '#A855F7', soft: 'rgba(168, 85, 247, 0.36)', faint: 'rgba(168, 85, 247, 0.14)', deep: '#7C3AED' }
};

const HUE_KEYS = ['cyan', 'amber', 'rose', 'violet'];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 312px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #F4F5FA;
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

    /* Self-Contained Deep Obsidian Optical Housing (292px) */
    .obsidian {
      position: relative;
      width: 292px;
      padding: 12px;
      border-radius: 24px;
      background: #06060A;
      border: 1px solid var(--pg-lgc-outer-border, rgba(255, 255, 255, 0.08));
      box-shadow: var(--pg-lgc-outer-shadow, 0 8px 22px rgba(6, 6, 12, 0.24), 0 24px 48px -14px rgba(6, 6, 12, 0.42));
      display: flex;
      flex-direction: column;
      gap: 9px;
      overflow: hidden;
      --hue: #38BDF8;
      --hue-soft: rgba(56, 189, 248, 0.34);
      --hue-faint: rgba(56, 189, 248, 0.14);
      --hue-deep: #0284C7;
      --bloom-op: 1;
      --pct: 67%;
    }

    .obsidian[data-glow='subtle'] {
      --bloom-op: 0.52;
    }

    /* Soft Internal Atmospheric Light Pools */
    .ambient-bg {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      opacity: var(--bloom-op);
      transition: opacity 280ms ease;
    }

    .ambient-orb-1 {
      position: absolute;
      width: 180px;
      height: 150px;
      left: calc(var(--pct) - 90px);
      bottom: -54px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--hue-soft) 0%, var(--hue-faint) 46%, transparent 74%);
      filter: blur(18px);
      transition: left 360ms cubic-bezier(0.34, 1.28, 0.64, 1), background 280ms ease;
    }

    .ambient-orb-2 {
      position: absolute;
      width: 150px;
      height: 110px;
      right: -36px;
      top: -42px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--hue-faint) 0%, transparent 72%);
      filter: blur(16px);
      transition: background 280ms ease;
    }

    /* Translucent Dark Optical Glass Capsule Base */
    .glass-card {
      position: relative;
      z-index: 1;
      border-radius: 17px;
      background: rgba(18, 18, 26, 0.58);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        inset 0 -1px 14px -8px var(--hue-soft),
        0 8px 24px -10px rgba(0, 0, 0, 0.72);
      overflow: hidden;
      transition: box-shadow 300ms ease;
    }

    /* Directional 1px Catch-Light Gradient Rim */
    .glass-card::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.28) 0%,
        rgba(255, 255, 255, 0.05) 36%,
        rgba(255, 255, 255, 0.025) 64%,
        rgba(255, 255, 255, 0.18) 100%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
    }

    /* Upper Checklist Capsule */
    .card-list {
      padding: 11px 12px 10px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px;
    }

    .card-label {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: rgba(244, 245, 250, 0.88);
    }

    .ratio-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      color: rgba(244, 245, 250, 0.62);
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .row-btn {
      appearance: none;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 6px 6px;
      border-radius: 10px;
      border: 0;
      background: transparent;
      color: rgba(244, 245, 250, 0.92);
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 500;
      letter-spacing: -0.01em;
      text-align: left;
      cursor: pointer;
      transition: background 150ms ease, color 180ms ease;
    }

    .row-btn:hover {
      background: rgba(255, 255, 255, 0.05);
    }

    .row-btn:focus-visible,
    .hue-dot:focus-visible {
      outline: 1.5px solid #FFFFFF;
      outline-offset: 2px;
    }

    /* Luminous Circular Optical Checkbox */
    .orb-check {
      position: relative;
      flex: 0 0 18px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.04);
      display: grid;
      place-items: center;
      color: #06060A;
      transition:
        background 200ms ease,
        border-color 200ms ease,
        box-shadow 240ms ease,
        transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .row-btn:active .orb-check {
      transform: scale(0.86);
    }

    .row-btn[aria-checked='true'] .orb-check {
      background: #FFFFFF;
      border-color: #FFFFFF;
      box-shadow:
        0 0 6px rgba(255, 255, 255, 0.72),
        0 0 14px var(--hue-soft),
        0 0 24px var(--hue-faint);
    }

    .check-svg {
      width: 10px;
      height: 10px;
      display: block;
    }

    .check-path {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      transition: stroke-dashoffset 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .row-btn[aria-checked='true'] .check-path {
      stroke-dashoffset: 0;
    }

    .row-text {
      transition: opacity 200ms ease;
    }

    .row-btn[aria-checked='true'] .row-text {
      opacity: 0.62;
    }

    /* Lower Glowing Progress Capsule */
    .card-prog {
      padding: 11px 12px 11px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .card-prog.is-complete-pulse::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      box-shadow:
        inset 0 0 0 1.5px rgba(255, 255, 255, 0.72),
        inset 0 0 22px var(--hue-soft);
      animation: lgc-rim-pulse 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes lgc-rim-pulse {
      0% { opacity: 0; transform: scale(0.985); }
      28% { opacity: 1; transform: scale(1); }
      100% { opacity: 0; transform: scale(1); }
    }

    .prog-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .prog-pct {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 1.125rem;
      font-weight: 680;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.03em;
      color: #FFFFFF;
      text-shadow: 0 0 14px var(--hue-soft);
      transition: text-shadow 260ms ease;
    }

    /* Recessed Glass Track + Luminous Light Ribbon + Glowing Photon Tip */
    .track-wrap {
      position: relative;
      padding: 4px 0;
    }

    .track {
      position: relative;
      height: 5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.085);
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.65);
    }

    .track-fill {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: var(--pct);
      border-radius: inherit;
      background: linear-gradient(90deg, var(--hue-deep) 0%, var(--hue) 74%, #FFFFFF 100%);
      box-shadow: 0 0 12px var(--hue-soft);
      transition: width 360ms cubic-bezier(0.34, 1.28, 0.64, 1), background 260ms ease, box-shadow 260ms ease;
    }

    /* Pure-White Core Photon Tip + Multi-Layer Bloom */
    .photon-tip {
      position: absolute;
      top: 50%;
      left: var(--pct);
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #FFFFFF;
      transform: translate(-50%, -50%) scale(1);
      box-shadow:
        0 0 5px #FFFFFF,
        0 0 13px var(--hue),
        0 0 26px var(--hue-soft);
      pointer-events: none;
      transition:
        left 360ms cubic-bezier(0.34, 1.28, 0.64, 1),
        opacity 200ms ease,
        transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
        box-shadow 260ms ease;
    }

    .obsidian[data-zero='true'] .photon-tip {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.4);
    }

    .photon-bleed {
      position: absolute;
      left: var(--pct);
      bottom: -14px;
      width: 68px;
      height: 22px;
      transform: translateX(-50%);
      border-radius: 50%;
      background: radial-gradient(ellipse at center, var(--hue-soft) 0%, transparent 72%);
      filter: blur(8px);
      pointer-events: none;
      opacity: var(--bloom-op);
      transition: left 360ms cubic-bezier(0.34, 1.28, 0.64, 1), opacity 220ms ease, background 260ms ease;
    }

    .obsidian[data-zero='true'] .photon-bleed {
      opacity: 0;
    }

    /* Bottom-Right 4 Mini Optical Hue Dots */
    .prog-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .prog-status {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      letter-spacing: 0.03em;
      color: rgba(244, 245, 250, 0.46);
    }

    .hue-dots {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .hue-dot {
      appearance: none;
      width: 11px;
      height: 11px;
      padding: 0;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.18);
      background: var(--c);
      cursor: pointer;
      opacity: 0.65;
      transition:
        transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1),
        opacity 150ms ease,
        box-shadow 180ms ease,
        border-color 150ms ease;
    }

    .hue-dot:hover {
      opacity: 1;
      transform: scale(1.18);
    }

    .hue-dot[aria-pressed='true'] {
      opacity: 1;
      border-color: #FFFFFF;
      transform: scale(1.22);
      box-shadow: 0 0 8px var(--c);
    }

    @media (prefers-reduced-motion: reduce) {
      .ambient-orb-1,
      .glass-card,
      .orb-check,
      .check-path,
      .track-fill,
      .photon-tip,
      .photon-bleed,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }

      .card-prog.is-complete-pulse::after {
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='obsidian' data-glow='vivid' data-zero='false'>
      <div class='ambient-bg' aria-hidden='true'>
        <div class='ambient-orb-1'></div>
        <div class='ambient-orb-2'></div>
      </div>

      <div class='glass-card card-list'>
        <div class='card-head'>
          <span class='card-label'>Checklist</span>
          <span class='ratio-pill'>2 / 3</span>
        </div>
        <div class='rows' role='group' aria-label='Luminous checklist items'></div>
      </div>

      <div class='glass-card card-prog'>
        <div class='prog-top'>
          <span class='card-label'>Progress</span>
          <span class='prog-pct' aria-live='polite'>67%</span>
        </div>

        <div class='track-wrap' aria-hidden='true'>
          <div class='track'>
            <div class='track-fill'></div>
            <div class='photon-tip'></div>
          </div>
          <div class='photon-bleed'></div>
        </div>

        <div class='prog-foot'>
          <span class='prog-status'>OPTICAL RAIL</span>
          <div class='hue-dots' role='group' aria-label='Accent light color'></div>
        </div>
      </div>
    </div>
  </div>
`;

class PgLuminousGlassChecklist extends HTMLElement {
  static observedAttributes = ['hue', 'completed', 'sound', 'glow'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._obsidian = this.shadowRoot.querySelector('.obsidian');
    this._rowsEl = this.shadowRoot.querySelector('.rows');
    this._ratioEl = this.shadowRoot.querySelector('.ratio-pill');
    this._progCard = this.shadowRoot.querySelector('.card-prog');
    this._pctEl = this.shadowRoot.querySelector('.prog-pct');
    this._statusEl = this.shadowRoot.querySelector('.prog-status');
    this._hueDotsEl = this.shadowRoot.querySelector('.hue-dots');

    this._hue = 'cyan';
    this._checked = [true, true, false];
    this._sound = true;
    this._glow = 'vivid';
    this._audioCtx = null;
    this._pulseTimer = null;

    this._buildUI();
  }

  _playTone(freq, dur, gainPeak, type = 'sine', delay = 0) {
    if (!this._sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this._audioCtx) this._audioCtx = new Ctx();
      if (this._audioCtx.state === 'suspended') this._audioCtx.resume().catch(() => {});
      const now = this._audioCtx.currentTime + delay;
      const osc = this._audioCtx.createOscillator();
      const gain = this._audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this._audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_) {}
  }

  _playCheckSound(isChecked, isAllDone) {
    if (isAllDone) {
      this._playTone(587.3, 0.16, 0.032, 'sine', 0);
      this._playTone(880, 0.18, 0.028, 'sine', 0.045);
      this._playTone(1174.6, 0.24, 0.024, 'triangle', 0.09);
    } else if (isChecked) {
      this._playTone(1140, 0.045, 0.038, 'triangle', 0);
    } else {
      this._playTone(720, 0.038, 0.028, 'sine', 0);
    }
  }

  _buildUI() {
    this._rowsEl.innerHTML = '';
    this._rowBtns = ITEMS.map((text, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'row-btn';
      btn.setAttribute('role', 'checkbox');
      btn.setAttribute('aria-checked', String(this._checked[idx]));
      btn.innerHTML =
        "<span class='orb-check' aria-hidden='true'>" +
        "<svg class='check-svg' viewBox='0 0 12 12' fill='none' stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'>" +
        "<path class='check-path' pathLength='1' d='M2.4 6.3l2.4 2.4 4.8-5.2'/>" +
        '</svg></span>' +
        `<span class='row-text'>${text}</span>`;

      btn.addEventListener('click', () => {
        const wasDone = this._checked.every(Boolean);
        this._checked[idx] = !this._checked[idx];
        const isDone = this._checked.every(Boolean);
        this._playCheckSound(this._checked[idx], !wasDone && isDone);
        this._render(!wasDone && isDone);
        const count = this._checked.filter(Boolean).length;
        this.dispatchEvent(new CustomEvent('pg-glass-checklist-change', {
          bubbles: true,
          composed: true,
          detail: { index: idx, checked: this._checked[idx], completed: count, percent: Math.round((count / ITEMS.length) * 100) }
        }));
      });

      this._rowsEl.appendChild(btn);
      return btn;
    });

    this._hueDotsEl.innerHTML = '';
    this._hueBtns = HUE_KEYS.map((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hue-dot';
      btn.dataset.hue = key;
      btn.style.setProperty('--c', HUES[key].hex);
      btn.setAttribute('aria-label', `Set optical hue to ${key}`);
      btn.setAttribute('aria-pressed', String(key === this._hue));
      btn.addEventListener('click', () => {
        if (this._hue === key) return;
        this._hue = key;
        this._playTone(960, 0.036, 0.026, 'sine', 0);
        this._render(false);
        this.dispatchEvent(new CustomEvent('pg-glass-hue-change', {
          bubbles: true,
          composed: true,
          detail: { hue: this._hue }
        }));
      });
      this._hueDotsEl.appendChild(btn);
      return btn;
    });
  }

  _triggerCompletePulse() {
    this._progCard.classList.remove('is-complete-pulse');
    void this._progCard.offsetWidth;
    this._progCard.classList.add('is-complete-pulse');
    if (this._pulseTimer) clearTimeout(this._pulseTimer);
    this._pulseTimer = setTimeout(() => {
      this._progCard.classList.remove('is-complete-pulse');
      this._pulseTimer = null;
    }, 480);
  }

  _render(fireCompletePulse = false) {
    const palette = HUES[this._hue] || HUES.cyan;
    const count = this._checked.filter(Boolean).length;
    const pct = Math.round((count / ITEMS.length) * 100);

    this._obsidian.dataset.glow = this._glow;
    this._obsidian.dataset.zero = String(count === 0);
    this._obsidian.style.setProperty('--hue', palette.hex);
    this._obsidian.style.setProperty('--hue-soft', palette.soft);
    this._obsidian.style.setProperty('--hue-faint', palette.faint);
    this._obsidian.style.setProperty('--hue-deep', palette.deep);
    this._obsidian.style.setProperty('--pct', `${pct}%`);

    this._ratioEl.textContent = `${count} / ${ITEMS.length}`;
    this._pctEl.textContent = `${pct}%`;
    this._statusEl.textContent = pct === 100 ? 'COMPLETE · 100%' : 'OPTICAL RAIL';

    this._rowBtns.forEach((btn, idx) => {
      btn.setAttribute('aria-checked', String(this._checked[idx]));
    });

    this._hueBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.hue === this._hue));
    });

    if (fireCompletePulse) {
      this._triggerCompletePulse();
    }
  }

  _syncFromAttrs(changedAttr = null) {
    const rawHue = this.getAttribute('hue');
    if (rawHue && HUES[rawHue]) {
      this._hue = rawHue;
    }

    if (changedAttr === null || changedAttr === 'completed') {
      const rawComp = this.getAttribute('completed');
      if (rawComp !== null) {
        const n = Math.max(0, Math.min(ITEMS.length, Math.round(Number(rawComp)) || 0));
        const wasDone = this._checked.every(Boolean);
        this._checked = ITEMS.map((_, i) => i < n);
        const isDone = this._checked.every(Boolean);
        this._render(changedAttr === 'completed' && !wasDone && isDone);
        return;
      }
    }

    const rawSound = this.getAttribute('sound');
    if (rawSound !== null) {
      this._sound = rawSound !== 'false';
    }

    const rawGlow = this.getAttribute('glow');
    if (rawGlow === 'subtle' || rawGlow === 'vivid') {
      this._glow = rawGlow;
    }

    this._render(false);
  }

  connectedCallback() {
    this._syncFromAttrs(null);
  }

  disconnectedCallback() {
    if (this._pulseTimer) {
      clearTimeout(this._pulseTimer);
      this._pulseTimer = null;
    }
    if (this._audioCtx && typeof this._audioCtx.close === 'function') {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  attributeChangedCallback(name) {
    if (this.isConnected) this._syncFromAttrs(name);
  }

  reset() {
    if (this._pulseTimer) {
      clearTimeout(this._pulseTimer);
      this._pulseTimer = null;
    }
    const rawHue = this.getAttribute('hue');
    this._hue = rawHue && HUES[rawHue] ? rawHue : 'cyan';
    const rawComp = this.getAttribute('completed');
    const n = rawComp !== null ? Math.max(0, Math.min(ITEMS.length, Math.round(Number(rawComp)) || 0)) : 2;
    this._checked = ITEMS.map((_, i) => i < n);
    const rawSound = this.getAttribute('sound');
    this._sound = rawSound !== 'false';
    const rawGlow = this.getAttribute('glow');
    this._glow = rawGlow === 'subtle' ? 'subtle' : 'vivid';
    this._render(false);
  }
}

if (!customElements.get('pg-luminous-glass-checklist')) {
  customElements.define('pg-luminous-glass-checklist', PgLuminousGlassChecklist);
}
