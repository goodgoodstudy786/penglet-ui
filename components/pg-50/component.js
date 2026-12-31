const PRESETS = {
  Developer: {
    initialNote: 'Concise style',
    initialChips: ['Prefers Tailwind CSS', 'Replies in Chinese'],
    pool: [
      { note: 'TypeScript first', chip: 'Strict TypeScript' },
      { note: 'Zero-dep code', chip: 'Prefers native Web APIs' },
      { note: 'Concise style', chip: 'Short bullet answers' }
    ]
  },
  Designer: {
    initialNote: 'Editorial warmth',
    initialChips: ['Warm minimalist tone', '8px spacing grid'],
    pool: [
      { note: 'Spring physics', chip: 'Prefers spring curves' },
      { note: 'Soft dark mode', chip: 'No pure #000000' },
      { note: 'Editorial warmth', chip: 'Generous whitespace' }
    ]
  },
  Executive: {
    initialNote: '3-line briefs',
    initialChips: ['Concise 3-line briefs', 'GMT+8 timezone'],
    pool: [
      { note: 'Metric-first', chip: 'Leads with KPIs' },
      { note: 'Friday recap', chip: 'Weekly summary format' },
      { note: '3-line briefs', chip: 'Action-item bullets' }
    ]
  }
};

const ACCENTS = {
  Amber: 'amber',
  Emerald: 'emerald'
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 344px;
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
      gap: 10px;
      padding: 8px 4px 4px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Accent Tokens */
    .stage[data-accent="amber"] {
      --mem-accent: #FF6B4A;
      --mem-badge-bg: rgba(255, 107, 74, 0.12);
      --mem-glow: rgba(255, 118, 72, 0.34);
      --mem-sheen: linear-gradient(105deg, transparent 18%, rgba(255, 134, 86, 0.28) 50%, transparent 82%);
    }

    .stage[data-accent="emerald"] {
      --mem-accent: #10B981;
      --mem-badge-bg: rgba(16, 185, 129, 0.13);
      --mem-glow: rgba(16, 185, 129, 0.34);
      --mem-sheen: linear-gradient(105deg, transparent 18%, rgba(16, 185, 129, 0.26) 50%, transparent 82%);
    }

    .pill-stack {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      max-width: 320px;
    }

    /* Main Sculpted Memory Capsule */
    .pill-trigger {
      appearance: none;
      position: relative;
      width: 100%;
      height: 44px;
      padding: 0 13px 0 10px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      gap: 9px;
      overflow: hidden;
      cursor: pointer;
      color: var(--pg-c-ink, #171717);
      font: inherit;
      background: var(--pg-amp-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(248, 247, 243, 0.94) 100%));
      border: 1px solid var(--pg-amp-border, rgba(23, 23, 23, 0.085));
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      box-shadow:
        inset 0 1px 0 var(--pg-amp-spec, rgba(255, 255, 255, 0.98)),
        inset 0 -1px 0 var(--pg-amp-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-amp-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 14px 28px -8px rgba(23, 23, 23, 0.12));
      transition:
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 220ms ease,
        box-shadow 240ms ease;
    }

    .pill-trigger:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.16));
    }

    .pill-trigger:active {
      transform: scale(0.98);
    }

    .pill-trigger:focus-visible,
    .chip-forget:focus-visible,
    .learn-btn:focus-visible {
      outline: 2px solid var(--mem-accent);
      outline-offset: 2px;
    }

    /* Learning Sweep Sheen */
    .sweep-sheen {
      position: absolute;
      inset: 0;
      background: var(--mem-sheen);
      transform: translateX(-115%);
      pointer-events: none;
    }

    .pill-trigger.is-sweeping .sweep-sheen {
      animation: memory-sweep 560ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .spark-badge {
      position: relative;
      z-index: 1;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      background: var(--mem-badge-bg);
      color: var(--mem-accent);
      box-shadow: 0 0 10px var(--mem-glow);
      transition: box-shadow 260ms ease, transform 280ms cubic-bezier(0.34, 1.48, 0.64, 1);
    }

    .spark-icon {
      width: 13px;
      height: 13px;
      display: block;
    }

    .pill-trigger.is-sweeping .spark-badge {
      box-shadow: 0 0 16px var(--mem-glow);
    }

    .pill-trigger.is-sweeping .spark-icon {
      animation: spark-spin 460ms cubic-bezier(0.34, 1.44, 0.64, 1);
    }

    .pill-text {
      position: relative;
      z-index: 1;
      flex: 1 1 auto;
      min-width: 0;
      text-align: left;
      font-size: 0.78125rem;
      font-weight: 500;
      letter-spacing: -0.01em;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: opacity 180ms ease, filter 180ms ease;
    }

    .pill-text.is-swapping {
      opacity: 0.35;
      filter: blur(2px);
    }

    .pill-muted {
      color: var(--pg-c-muted, #737373);
      font-weight: 450;
    }

    .chevron {
      position: relative;
      z-index: 1;
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      color: var(--pg-c-muted, #737373);
      transition: transform 260ms cubic-bezier(0.34, 1.38, 0.64, 1), color 180ms ease;
    }

    .stage[data-expanded="true"] .chevron {
      transform: rotate(180deg);
      color: var(--pg-c-ink, #171717);
    }

    /* Smooth Expandable Compact Memory Tray */
    .tray-shell {
      display: grid;
      grid-template-rows: 0fr;
      width: 100%;
      opacity: 0;
      transform: translateY(-4px);
      transition:
        grid-template-rows 280ms cubic-bezier(0.34, 1.32, 0.64, 1),
        opacity 220ms ease,
        transform 280ms cubic-bezier(0.34, 1.32, 0.64, 1);
    }

    .stage[data-expanded="true"] .tray-shell {
      grid-template-rows: 1fr;
      opacity: 1;
      transform: translateY(0);
    }

    .tray-inner {
      overflow: hidden;
    }

    .tray-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 10px 2px 2px;
      min-height: 40px;
    }

    .mem-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 7px 0 11px;
      border-radius: 999px;
      font-size: 0.725rem;
      font-weight: 500;
      color: var(--pg-c-ink, #171717);
      background: var(--pg-amp-chip-bg, linear-gradient(180deg, #FFFFFF 0%, #F5F4F0 100%));
      border: 1px solid var(--pg-amp-chip-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-amp-spec, rgba(255, 255, 255, 0.94)),
        0 2px 6px rgba(23, 23, 23, 0.06);
      max-width: 240px;
      overflow: hidden;
      white-space: nowrap;
      transition:
        transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 180ms ease,
        max-width 220ms cubic-bezier(0.22, 1, 0.36, 1),
        padding 220ms ease,
        margin 220ms ease;
    }

    .mem-chip.is-entering {
      animation: chip-pop 280ms cubic-bezier(0.34, 1.44, 0.64, 1);
    }

    .mem-chip.is-leaving {
      opacity: 0;
      transform: scale(0.84);
      max-width: 0;
      padding-left: 0;
      padding-right: 0;
      border-width: 0;
    }

    .chip-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--mem-accent);
      flex-shrink: 0;
    }

    .chip-forget {
      appearance: none;
      width: 18px;
      height: 18px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--pg-c-muted, #8A8985);
      display: grid;
      place-items: center;
      cursor: pointer;
      font-size: 0.8125rem;
      line-height: 1;
      transition: background 150ms ease, color 150ms ease, transform 130ms ease;
    }

    .chip-forget:hover {
      background: var(--pg-amp-forget-hover, rgba(23, 23, 23, 0.08));
      color: var(--pg-c-ink, #171717);
    }

    .chip-forget:active {
      transform: scale(0.86);
    }

    .empty-note {
      font-size: 0.725rem;
      color: var(--pg-c-muted, #8A8985);
      padding: 4px 10px;
    }

    /* Micro Learn New Demo Button */
    .learn-btn {
      appearance: none;
      height: 27px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid var(--pg-amp-learn-border, rgba(23, 23, 23, 0.075));
      background: var(--pg-stage-pill, rgba(23, 23, 23, 0.04));
      color: var(--pg-stage-muted, #6B6A66);
      font: inherit;
      font-size: 0.6875rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      transition:
        background 180ms ease,
        color 180ms ease,
        border-color 180ms ease,
        transform 140ms ease;
    }

    .learn-btn:hover {
      background: var(--pg-stage-pill-active, #FFFFFF);
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.14));
    }

    .learn-btn:active {
      transform: scale(0.94);
    }

    .learn-dot {
      color: var(--mem-accent);
      font-size: 0.75rem;
      line-height: 1;
    }

    @keyframes memory-sweep {
      0% { transform: translateX(-115%); }
      100% { transform: translateX(115%); }
    }

    @keyframes spark-spin {
      0% { transform: rotate(0deg) scale(0.85); }
      55% { transform: rotate(102deg) scale(1.18); }
      100% { transform: rotate(90deg) scale(1); }
    }

    @keyframes chip-pop {
      0% { opacity: 0; transform: scale(0.86) translateY(-4px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .pill-trigger.is-sweeping .sweep-sheen,
      .pill-trigger.is-sweeping .spark-icon,
      .mem-chip.is-entering {
        animation: none !important;
      }
      .tray-shell,
      .mem-chip,
      .chevron {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="stage" data-accent="amber" data-expanded="false">
    <div class="pill-stack">
      <button type="button" class="pill-trigger" aria-expanded="false">
        <span class="sweep-sheen" aria-hidden="true"></span>
        <span class="spark-badge" aria-hidden="true">
          <svg class="spark-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.5c.48 4.82 4.68 9.02 9.5 9.5-4.82.48-9.02 4.68-9.5 9.5-.48-4.82-4.68-9.02-9.5-9.5 4.82-.48 9.02-4.68 9.5-9.5z"></path>
          </svg>
        </span>
        <span class="pill-text">
          Memory updated <span class="pill-muted">·</span> <span class="note-label">Concise style</span>
        </span>
        <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      <div class="tray-shell">
        <div class="tray-inner">
          <div class="tray-chips" role="list" aria-label="Saved memories"></div>
        </div>
      </div>
    </div>

    <button type="button" class="learn-btn">
      <span class="learn-dot" aria-hidden="true">✦</span>
      <span>Learn new</span>
    </button>
  </div>
`;

export class PgAgentMemoryPill extends HTMLElement {
  static observedAttributes = ['expanded', 'accent', 'preset'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.querySelector('.stage');
    this._trigger = this.shadowRoot.querySelector('.pill-trigger');
    this._pillText = this.shadowRoot.querySelector('.pill-text');
    this._noteLabel = this.shadowRoot.querySelector('.note-label');
    this._chipsWrap = this.shadowRoot.querySelector('.tray-chips');
    this._learnBtn = this.shadowRoot.querySelector('.learn-btn');

    this._expanded = false;
    this._accent = 'Amber';
    this._preset = 'Developer';
    this._note = PRESETS.Developer.initialNote;
    this._chips = [...PRESETS.Developer.initialChips];
    this._poolIdx = 0;

    this._sweepTimer = 0;
    this._swapTimer = 0;
  }

  connectedCallback() {
    this._syncFromAttributes(true);
    this._bindEvents();
  }

  disconnectedCallback() {
    if (this._sweepTimer) clearTimeout(this._sweepTimer);
    if (this._swapTimer) clearTimeout(this._swapTimer);
  }

  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    this._syncFromAttributes(name === 'preset');
  }

  reset() {
    this.removeAttribute('expanded');
    this.setAttribute('accent', 'Amber');
    this.setAttribute('preset', 'Developer');
    this._poolIdx = 0;
    this._syncFromAttributes(true);
  }

  learnNew() {
    const presetCfg = PRESETS[this._preset] || PRESETS.Developer;
    const item = presetCfg.pool[this._poolIdx % presetCfg.pool.length];
    this._poolIdx += 1;

    this._trigger.classList.remove('is-sweeping');
    void this._trigger.offsetWidth;
    this._trigger.classList.add('is-sweeping');
    if (this._sweepTimer) clearTimeout(this._sweepTimer);
    this._sweepTimer = setTimeout(() => this._trigger.classList.remove('is-sweeping'), 580);

    this._pillText.classList.add('is-swapping');
    if (this._swapTimer) clearTimeout(this._swapTimer);
    this._swapTimer = setTimeout(() => {
      this._note = item.note;
      this._noteLabel.textContent = this._note;
      this._pillText.classList.remove('is-swapping');
    }, 150);

    const nextChips = [item.chip, ...this._chips.filter((c) => c !== item.chip)].slice(0, 2);
    this._chips = nextChips;
    this._renderChips(item.chip);

    this.dispatchEvent(new CustomEvent('pg-memory-learn', {
      bubbles: true,
      composed: true,
      detail: { note: item.note, chip: item.chip, memories: [...this._chips] }
    }));
  }

  _parseBool(name) {
    if (!this.hasAttribute(name)) return false;
    const raw = this.getAttribute(name);
    return raw !== 'false' && raw !== '0';
  }

  _syncFromAttributes(resetPresetData = false) {
    this._expanded = this._parseBool('expanded');
    const rawAccent = this.getAttribute('accent') || 'Amber';
    this._accent = ACCENTS[rawAccent] ? rawAccent : 'Amber';
    const rawPreset = this.getAttribute('preset') || 'Developer';
    const validPreset = PRESETS[rawPreset] ? rawPreset : 'Developer';

    if (resetPresetData || validPreset !== this._preset) {
      this._preset = validPreset;
      this._poolIdx = 0;
      this._note = PRESETS[this._preset].initialNote;
      this._chips = [...PRESETS[this._preset].initialChips];
    }

    this._stage.dataset.accent = ACCENTS[this._accent];
    this._stage.dataset.expanded = String(this._expanded);
    this._trigger.setAttribute('aria-expanded', String(this._expanded));
    this._noteLabel.textContent = this._note;
    this._renderChips(null);
  }

  _renderChips(enteringText) {
    this._chipsWrap.innerHTML = '';
    if (this._chips.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'empty-note';
      empty.textContent = 'No saved memories';
      this._chipsWrap.append(empty);
      return;
    }

    for (const label of this._chips) {
      const chip = document.createElement('div');
      chip.className = 'mem-chip';
      if (enteringText && label === enteringText) chip.classList.add('is-entering');
      chip.setAttribute('role', 'listitem');

      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      dot.setAttribute('aria-hidden', 'true');

      const text = document.createElement('span');
      text.textContent = label;

      const forgetBtn = document.createElement('button');
      forgetBtn.type = 'button';
      forgetBtn.className = 'chip-forget';
      forgetBtn.setAttribute('aria-label', `Forget ${label}`);
      forgetBtn.textContent = '×';
      forgetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        chip.classList.add('is-leaving');
        setTimeout(() => {
          this._chips = this._chips.filter((c) => c !== label);
          this._renderChips(null);
          this.dispatchEvent(new CustomEvent('pg-memory-forget', {
            bubbles: true,
            composed: true,
            detail: { forgotten: label, memories: [...this._chips] }
          }));
        }, 210);
      });

      chip.append(dot, text, forgetBtn);
      this._chipsWrap.append(chip);
    }
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._trigger.addEventListener('click', () => {
      this._expanded = !this._expanded;
      if (this._expanded) this.setAttribute('expanded', '');
      else this.removeAttribute('expanded');
      this._stage.dataset.expanded = String(this._expanded);
      this._trigger.setAttribute('aria-expanded', String(this._expanded));
      this.dispatchEvent(new CustomEvent('pg-memory-toggle', {
        bubbles: true,
        composed: true,
        detail: { expanded: this._expanded }
      }));
    });

    this._learnBtn.addEventListener('click', () => {
      this.learnNew();
    });
  }
}

if (!customElements.get('pg-agent-memory-pill')) {
  customElements.define('pg-agent-memory-pill', PgAgentMemoryPill);
}
