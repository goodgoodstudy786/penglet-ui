const HUES = {
  indigo: {
    id: 'indigo',
    primary: '#6366F1',
    secondary: '#22D3EE',
    core: '#E0E7FF',
    rgb: '99, 102, 241',
    secRgb: '34, 211, 238',
    execColor: '#67E8F9'
  },
  emerald: {
    id: 'emerald',
    primary: '#10B981',
    secondary: '#22D3EE',
    core: '#D1FAE5',
    rgb: '16, 185, 129',
    secRgb: '52, 211, 153',
    execColor: '#6EE7B7'
  },
  rose: {
    id: 'rose',
    primary: '#EC4899',
    secondary: '#A855F7',
    core: '#FCE7F3',
    rgb: '236, 72, 153',
    secRgb: '244, 63, 94',
    execColor: '#FDA4AF'
  },
  amber: {
    id: 'amber',
    primary: '#F59E0B',
    secondary: '#FB7185',
    core: '#FEF3C7',
    rgb: '245, 158, 11',
    secRgb: '251, 146, 60',
    execColor: '#FDE68A'
  }
};

const COMMANDS = [
  {
    id: 'generate-ui',
    title: 'Generate UI Component',
    keywords: 'generate ui component ai create build',
    keycap: '⌘G',
    icon: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 1.6L9.4 5.6L13.4 7L9.4 8.4L8 12.4L6.6 8.4L2.6 7L6.6 5.6L8 1.6Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'deploy-edge',
    title: 'Deploy to Edge',
    keywords: 'deploy edge publish ship cloud release',
    keycap: '⌘D',
    icon: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8.8 1.8L3.8 8.6H7.9L6.8 14.2L12.2 7.2H8.1L8.8 1.8Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'optimize-bundle',
    title: 'Optimize Bundle',
    keywords: 'optimize bundle perf speed minify build',
    keycap: '⌘O',
    icon: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8.5" r="5.5" stroke="currentColor" stroke-width="1.35"/><path d="M8 8.5L10.8 5.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="8.5" r="1.1" fill="currentColor"/></svg>'
  }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 312px;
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
      width: 312px;
      max-width: 100%;
      height: 258px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 13px;
    }

    .panel-wrap {
      position: relative;
      width: 296px;
      height: 214px;
    }

    /* Colored ambient neon shadow beneath the obsidian glass panel */
    .panel-aura {
      position: absolute;
      left: 16px;
      right: 12px;
      bottom: -14px;
      height: 40px;
      border-radius: 50%;
      background:
        radial-gradient(
          ellipse at 28% 50%,
          rgba(var(--hue-rgb, 99, 102, 241), calc(0.58 * var(--glow, 0.85))) 0%,
          transparent 66%
        ),
        radial-gradient(
          ellipse at 74% 50%,
          rgba(var(--sec-rgb, 34, 211, 238), calc(0.56 * var(--glow, 0.85))) 0%,
          transparent 68%
        );
      filter: blur(18px);
      pointer-events: none;
      transition: background 280ms ease;
    }

    /* 296x214px Obsidian Rounded Glass Command Palette (r=22px) */
    .panel {
      position: relative;
      width: 296px;
      height: 214px;
      border-radius: 22px;
      background:
        repeating-radial-gradient(circle at 0 0, rgba(255, 255, 255, 0.012) 0 1px, transparent 1px 3.5px),
        linear-gradient(156deg, #141222 0%, #0B0A13 54%, #07060C 100%);
      border: 1px solid rgba(255, 255, 255, calc(0.10 + 0.10 * var(--glow, 0.85)));
      box-shadow:
        inset 1px 1px 0 rgba(var(--hue-rgb, 99, 102, 241), calc(0.52 * var(--glow, 0.85))),
        inset -1.25px -1.25px 0 rgba(var(--sec-rgb, 34, 211, 238), calc(0.62 * var(--glow, 0.85))),
        0 20px 38px -16px rgba(4, 3, 12, 0.78),
        0 8px 28px -10px rgba(var(--hue-rgb, 99, 102, 241), calc(0.42 * var(--glow, 0.85)));
      display: flex;
      flex-direction: column;
      overflow: hidden;
      color: #F8FAFC;
      transition: box-shadow 260ms ease, border-color 260ms ease;
    }

    /* Diagonal Electric-Indigo to Ice-Cyan Subsurface Edge Illumination */
    .subsurface-tl {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        82% 72% at 2% 2%,
        rgba(var(--hue-rgb, 99, 102, 241), calc(0.66 * var(--glow, 0.85))) 0%,
        rgba(var(--hue-rgb, 99, 102, 241), calc(0.22 * var(--glow, 0.85))) 38%,
        transparent 74%
      );
    }

    .subsurface-br {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        86% 78% at 98% 98%,
        rgba(var(--sec-rgb, 34, 211, 238), calc(0.64 * var(--glow, 0.85))) 0%,
        rgba(var(--hue-rgb, 99, 102, 241), calc(0.20 * var(--glow, 0.85))) 40%,
        transparent 76%
      );
    }

    /* Top Search Bar + Glowing ⌘K Keycap */
    .search-bar {
      position: relative;
      z-index: 3;
      height: 46px;
      padding: 0 13px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
      display: flex;
      align-items: center;
      gap: 9px;
      flex-shrink: 0;
    }

    .search-icon {
      color: rgba(226, 232, 240, 0.65);
      display: inline-flex;
      flex-shrink: 0;
    }

    .search-input {
      appearance: none;
      border: 0;
      padding: 0;
      background: transparent;
      color: #FFFFFF;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      width: 100%;
      min-width: 0;
      outline: none;
      user-select: text;
    }

    .search-input::placeholder {
      color: rgba(203, 213, 225, 0.44);
    }

    .kbd-badge {
      appearance: none;
      height: 22px;
      padding: 0 7px;
      border-radius: 7px;
      border: 1px solid rgba(var(--sec-rgb, 34, 211, 238), calc(0.26 + 0.34 * var(--glow, 0.85)));
      background: linear-gradient(
        180deg,
        rgba(var(--hue-rgb, 99, 102, 241), 0.30) 0%,
        rgba(var(--hue-rgb, 99, 102, 241), 0.14) 100%
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        0 0 12px -2px rgba(var(--hue-rgb, 99, 102, 241), calc(0.68 * var(--glow, 0.85)));
      color: #FFFFFF;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.02em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      cursor: pointer;
      transition: transform 140ms ease, box-shadow 200ms ease;
    }

    .kbd-badge:active {
      transform: scale(0.92);
    }

    /* Command List Area */
    .list-wrap {
      position: relative;
      z-index: 3;
      flex: 1;
      padding: 8px 9px 10px;
      display: flex;
      flex-direction: column;
    }

    .list-inner {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    /* Single Gliding Luminous Highlight Band (1px specular rim + internal glow) */
    .active-band {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 44px;
      border-radius: 13px;
      background: linear-gradient(
        96deg,
        rgba(var(--hue-rgb, 99, 102, 241), calc(0.26 * var(--glow, 0.85))) 0%,
        rgba(var(--sec-rgb, 34, 211, 238), calc(0.14 * var(--glow, 0.85))) 100%
      );
      border: 1px solid rgba(var(--sec-rgb, 34, 211, 238), calc(0.24 + 0.30 * var(--glow, 0.85)));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 0 18px -6px rgba(var(--hue-rgb, 99, 102, 241), calc(0.64 * var(--glow, 0.85)));
      pointer-events: none;
      z-index: 1;
      overflow: hidden;
      transform: translateY(0px);
      transition:
        transform 210ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 180ms ease;
    }

    .active-band.is-hidden {
      opacity: 0;
    }

    /* Horizontal light-sweep execution beam */
    .exec-sweep {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -45%;
      width: 45%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.88) 58%,
        rgba(var(--sec-rgb, 34, 211, 238), 0.72) 82%,
        transparent 100%
      );
      opacity: 0;
      pointer-events: none;
    }

    .active-band.is-sweeping .exec-sweep {
      animation: cmd-sweep 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes cmd-sweep {
      0% { left: -45%; opacity: 0.95; }
      85% { left: 90%; opacity: 1; }
      100% { left: 115%; opacity: 0; }
    }

    .cmd-row {
      position: relative;
      z-index: 2;
      appearance: none;
      width: 100%;
      height: 44px;
      padding: 0 10px;
      border: 0;
      border-radius: 13px;
      background: transparent;
      color: rgba(226, 232, 240, 0.70);
      font-family: inherit;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      outline: none;
      text-align: left;
      transition: color 160ms ease, transform 130ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .cmd-row:active {
      transform: scale(0.985);
    }

    .cmd-row.is-selected {
      color: #FFFFFF;
    }

    .cmd-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .cmd-icon {
      width: 24px;
      height: 24px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: rgba(203, 213, 225, 0.72);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background-color 180ms ease, border-color 180ms ease, color 180ms ease, box-shadow 180ms ease;
    }

    .cmd-row.is-selected .cmd-icon {
      background: rgba(var(--hue-rgb, 99, 102, 241), 0.28);
      border-color: rgba(var(--sec-rgb, 34, 211, 238), 0.45);
      color: #FFFFFF;
      box-shadow: 0 0 10px -2px rgba(var(--sec-rgb, 34, 211, 238), 0.56);
    }

    .cmd-title {
      font-size: 12.5px;
      font-weight: 560;
      letter-spacing: -0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cmd-row.is-selected .cmd-title {
      font-weight: 630;
    }

    .cmd-right {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
    }

    .cmd-keycap {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 650;
      padding: 2px 6px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: rgba(203, 213, 225, 0.62);
      transition: color 180ms ease, border-color 180ms ease, background-color 180ms ease;
    }

    .cmd-row.is-selected .cmd-keycap {
      color: #FFFFFF;
      background: rgba(255, 255, 255, 0.11);
      border-color: rgba(255, 255, 255, 0.22);
    }

    .cmd-exec {
      display: none;
      align-items: center;
      gap: 3px;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(var(--sec-rgb, 34, 211, 238), 0.18);
      border: 1px solid rgba(var(--sec-rgb, 34, 211, 238), 0.48);
      color: var(--exec-color, #67E8F9);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 700;
      text-shadow: 0 0 10px rgba(var(--sec-rgb, 34, 211, 238), 0.65);
      white-space: nowrap;
    }

    .cmd-row.is-executed .cmd-keycap {
      display: none;
    }

    .cmd-row.is-executed .cmd-exec {
      display: inline-flex;
    }

    .empty-msg {
      padding: 36px 12px;
      text-align: center;
      font-size: 11.5px;
      color: rgba(203, 213, 225, 0.52);
    }

    /* Bottom 4-Color High-Saturation Light Source Dots */
    .hue-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--pg-pgcp-dots-bg, rgba(16, 15, 24, 0.065));
      border: 1px solid var(--pg-pgcp-dots-border, rgba(23, 23, 23, 0.08));
    }

    .hue-dot {
      appearance: none;
      border: 0;
      padding: 0;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.55),
        0 0 0 1px rgba(0, 0, 0, 0.14);
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .hue-dot:hover {
      transform: scale(1.18);
    }

    .hue-dot.is-active {
      transform: scale(1.14);
      box-shadow:
        0 0 0 2px var(--pg-pgcp-dot-gap, #F3F2EF),
        0 0 0 3.6px var(--dot-c, #6366F1),
        0 0 12px var(--dot-c, #6366F1);
    }

    .hue-dot:focus-visible {
      outline: 2px solid var(--dot-c, #6366F1);
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .active-band,
      .panel,
      .hue-dot {
        transition-duration: 0.01ms !important;
      }
      .active-band.is-sweeping .exec-sweep {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="panel-wrap">
      <div class="panel-aura" aria-hidden="true"></div>
      <div class="panel" id="panel" role="region" aria-label="AI Command Palette">
        <div class="subsurface-tl" aria-hidden="true"></div>
        <div class="subsurface-br" aria-hidden="true"></div>

        <div class="search-bar">
          <span class="search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="7.2" cy="7.2" r="4.8" stroke="currentColor" stroke-width="1.5"/>
              <path d="M11 11L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </span>
          <input type="text" class="search-input" id="search-input" placeholder="Run an AI command..." aria-label="Filter AI commands" autocomplete="off" spellcheck="false">
          <button type="button" class="kbd-badge" id="kbd-badge" title="Focus or clear search">⌘K</button>
        </div>

        <div class="list-wrap">
          <div class="list-inner" id="list-inner" role="listbox" aria-label="Available commands">
            <div class="active-band" id="active-band" aria-hidden="true">
              <div class="exec-sweep"></div>
            </div>
            <div id="rows-host"></div>
          </div>
          <div class="empty-msg" id="empty-msg" hidden>No matching commands</div>
        </div>
      </div>
    </div>

    <div class="hue-bar" role="radiogroup" aria-label="Palette light hue">
      <button type="button" class="hue-dot is-active" role="radio" aria-checked="true" data-hue="indigo" aria-label="Indigo glow" style="background:linear-gradient(135deg,#22D3EE,#6366F1);--dot-c:#6366F1"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="emerald" aria-label="Emerald glow" style="background:linear-gradient(135deg,#6EE7B7,#10B981);--dot-c:#10B981"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="rose" aria-label="Rose glow" style="background:linear-gradient(135deg,#FB7185,#EC4899);--dot-c:#EC4899"></button>
      <button type="button" class="hue-dot" role="radio" aria-checked="false" data-hue="amber" aria-label="Amber glow" style="background:linear-gradient(135deg,#FCD34D,#F59E0B);--dot-c:#F59E0B"></button>
    </div>
  </div>
`;

export class PgPrismaticGlassCommandPalette extends HTMLElement {
  static get observedAttributes() {
    return ['hue', 'intensity'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._panel = this.shadowRoot.getElementById('panel');
    this._input = this.shadowRoot.getElementById('search-input');
    this._kbdBtn = this.shadowRoot.getElementById('kbd-badge');
    this._activeBand = this.shadowRoot.getElementById('active-band');
    this._rowsHost = this.shadowRoot.getElementById('rows-host');
    this._emptyMsg = this.shadowRoot.getElementById('empty-msg');
    this._hueBtns = [...this.shadowRoot.querySelectorAll('.hue-dot')];

    this._hue = 'indigo';
    this._intensity = 85;
    this._query = '';
    this._filtered = [...COMMANDS];
    this._selectedIdx = 0;
    this._executedId = null;
    this._execTimer = 0;
    this._sweepTimer = 0;

    this._onInput = this._onInput.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKbdClick = this._onKbdClick.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._applyTokens();
    this._renderRows();

    this._input.addEventListener('input', this._onInput);
    this._panel.addEventListener('keydown', this._onKeyDown);
    this._kbdBtn.addEventListener('click', this._onKbdClick);

    this._hueBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const h = btn.dataset.hue;
        if (h && HUES[h]) {
          this._setHue(h, true);
        }
      });
    });
  }

  disconnectedCallback() {
    clearTimeout(this._execTimer);
    clearTimeout(this._sweepTimer);
    this._input.removeEventListener('input', this._onInput);
    this._panel.removeEventListener('keydown', this._onKeyDown);
    this._kbdBtn.removeEventListener('click', this._onKbdClick);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _syncFromAttributes() {
    const rawHue = String(this.getAttribute('hue') || '').trim().toLowerCase();
    if (HUES[rawHue]) {
      this._hue = rawHue;
    }
    const rawInt = parseFloat(this.getAttribute('intensity'));
    if (Number.isFinite(rawInt)) {
      this._intensity = clamp(Math.round(rawInt), 40, 100);
    }
    this._applyTokens();
  }

  reset() {
    clearTimeout(this._execTimer);
    clearTimeout(this._sweepTimer);
    this._hue = 'indigo';
    this._intensity = 85;
    this._query = '';
    this._input.value = '';
    this._filtered = [...COMMANDS];
    this._selectedIdx = 0;
    this._executedId = null;
    this._activeBand.classList.remove('is-sweeping');
    this._applyTokens();
    this._renderRows();
  }

  _setHue(hueId, emit = true) {
    if (!HUES[hueId]) return;
    this._hue = hueId;
    this._applyTokens();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'hue', value: hueId }
      }));
    }
  }

  _applyTokens() {
    const h = HUES[this._hue] || HUES.indigo;
    const glow = this._intensity / 100;
    this._stage.style.setProperty('--hue-rgb', h.rgb);
    this._stage.style.setProperty('--sec-rgb', h.secRgb);
    this._stage.style.setProperty('--exec-color', h.execColor);
    this._stage.style.setProperty('--glow', glow.toFixed(3));

    this._hueBtns.forEach((btn) => {
      const active = btn.dataset.hue === this._hue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  _onInput() {
    this._query = this._input.value.trim().toLowerCase();
    this._filtered = this._query
      ? COMMANDS.filter((c) => c.title.toLowerCase().includes(this._query) || c.keywords.includes(this._query))
      : [...COMMANDS];
    this._selectedIdx = 0;
    this._renderRows();
  }

  _onKbdClick() {
    if (this._input.value) {
      this._input.value = '';
      this._onInput();
    }
    this._input.focus();
  }

  _onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this._filtered.length > 0) {
        this._selectedIdx = (this._selectedIdx + 1) % this._filtered.length;
        this._updateSelectionVisuals();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this._filtered.length > 0) {
        this._selectedIdx = (this._selectedIdx - 1 + this._filtered.length) % this._filtered.length;
        this._updateSelectionVisuals();
      }
    } else if (e.key === 'Enter') {
      if (this._filtered[this._selectedIdx]) {
        e.preventDefault();
        this._executeCommand(this._filtered[this._selectedIdx]);
      }
    } else if (e.key === 'Escape') {
      if (this._input.value) {
        e.preventDefault();
        this._input.value = '';
        this._onInput();
      }
    }
  }

  _executeCommand(cmd) {
    if (!cmd) return;
    clearTimeout(this._execTimer);
    clearTimeout(this._sweepTimer);
    this._executedId = cmd.id;
    this._updateSelectionVisuals();

    if (!this._prefersReducedMotion()) {
      this._activeBand.classList.remove('is-sweeping');
      void this._activeBand.offsetWidth;
      this._activeBand.classList.add('is-sweeping');
      this._sweepTimer = setTimeout(() => {
        this._activeBand.classList.remove('is-sweeping');
      }, 450);
    }

    this.dispatchEvent(new CustomEvent('pg-command-execute', {
      bubbles: true,
      composed: true,
      detail: { command: cmd.id, title: cmd.title, hue: this._hue }
    }));

    this._execTimer = setTimeout(() => {
      this._executedId = null;
      this._updateSelectionVisuals();
    }, 1250);
  }

  _renderRows() {
    this._rowsHost.innerHTML = '';
    const hasItems = this._filtered.length > 0;
    this._emptyMsg.hidden = hasItems;
    this._activeBand.classList.toggle('is-hidden', !hasItems);

    if (!hasItems) return;

    this._filtered.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-row';
      btn.setAttribute('role', 'option');
      btn.dataset.idx = String(idx);
      btn.dataset.cmd = cmd.id;
      btn.innerHTML = `
        <span class="cmd-left">
          <span class="cmd-icon" aria-hidden="true">${cmd.icon}</span>
          <span class="cmd-title">${cmd.title}</span>
        </span>
        <span class="cmd-right">
          <span class="cmd-keycap">${cmd.keycap}</span>
          <span class="cmd-exec">✓ Executed</span>
        </span>
      `;
      btn.addEventListener('pointerenter', () => {
        if (this._selectedIdx !== idx) {
          this._selectedIdx = idx;
          this._updateSelectionVisuals();
        }
      });
      btn.addEventListener('click', () => {
        this._selectedIdx = idx;
        this._executeCommand(cmd);
      });
      this._rowsHost.append(btn);
    });

    this._updateSelectionVisuals();
  }

  _updateSelectionVisuals() {
    const rows = [...this._rowsHost.querySelectorAll('.cmd-row')];
    if (rows.length === 0) {
      this._activeBand.classList.add('is-hidden');
      return;
    }
    this._selectedIdx = clamp(this._selectedIdx, 0, rows.length - 1);
    const offsetY = this._selectedIdx * 48; // 44px row + 4px gap
    this._activeBand.classList.remove('is-hidden');
    this._activeBand.style.transform = `translateY(${offsetY}px)`;

    rows.forEach((row, i) => {
      const sel = i === this._selectedIdx;
      const exec = row.dataset.cmd === this._executedId;
      row.classList.toggle('is-selected', sel);
      row.classList.toggle('is-executed', exec);
      row.setAttribute('aria-selected', String(sel));
    });
  }
}

if (!customElements.get('pg-prismatic-glass-command-palette')) {
  customElements.define('pg-prismatic-glass-command-palette', PgPrismaticGlassCommandPalette);
}
