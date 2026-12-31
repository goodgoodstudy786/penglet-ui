const RELEASES = [
  {
    version: 'v2.4',
    date: 'Dec 26',
    title: 'Optical Physics Engine',
    summary: 'Inertial turntable coast-down and dual-layer clip-path optics with sub-pixel pointer sync.',
    tags: ['Core', '60fps']
  },
  {
    version: 'v2.3',
    date: 'Dec 14',
    title: 'Spring Rail & Split Panes',
    summary: 'Threshold-snapping workspace sidebars with frosted hover tooltips and shared active pills.',
    tags: ['Layout', 'A11y']
  },
  {
    version: 'v2.2',
    date: 'Nov 29',
    title: 'Warm Charcoal Dark Tokens',
    summary: 'Shadow-piercing CSS custom properties calibrated for zero-glare dark studio surfaces.',
    tags: ['Theme', 'Tokens']
  },
  {
    version: 'v2.1',
    date: 'Nov 12',
    title: 'Standalone Zero-Dep Bundle',
    summary: 'Deterministic Custom Element lifecycle with automatic manifest generation and offline build.',
    tags: ['Build', 'ESM']
  }
];

const ACCENT_MAP = {
  Amber: 'amber',
  Emerald: 'emerald',
  Ink: 'ink'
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

    .card {
      position: relative;
      width: 100%;
      border-radius: 18px;
      padding: 14px 16px 14px;
      background: var(--pg-log-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-log-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-log-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-log-bevel, rgba(23, 23, 23, 0.045)),
        var(--pg-log-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 14px 30px -8px rgba(23, 23, 23, 0.11));
      user-select: none;
      -webkit-user-select: none;
    }

    /* Accent Colorways */
    .card[data-accent="amber"] {
      --rail-acc: #FF6B4A;
      --rail-grad: linear-gradient(180deg, rgba(255, 107, 74, 0.45) 0%, #FF6B4A 100%);
      --rail-glow: rgba(255, 107, 74, 0.36);
      --rail-soft: rgba(255, 107, 74, 0.12);
    }

    .card[data-accent="emerald"] {
      --rail-acc: var(--pg-c-emerald, #059669);
      --rail-grad: linear-gradient(180deg, rgba(16, 185, 129, 0.42) 0%, #10B981 100%);
      --rail-glow: rgba(16, 185, 129, 0.34);
      --rail-soft: rgba(16, 185, 129, 0.12);
    }

    .card[data-accent="ink"] {
      --rail-acc: var(--pg-c-ink, #171717);
      --rail-grad: var(--pg-log-ink-grad, linear-gradient(180deg, rgba(23, 23, 23, 0.32) 0%, #171717 100%));
      --rail-glow: var(--pg-log-ink-glow, rgba(23, 23, 23, 0.22));
      --rail-soft: var(--pg-log-ink-soft, rgba(23, 23, 23, 0.08));
    }

    /* Header Bar */
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 11px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--pg-log-divider, rgba(23, 23, 23, 0.07));
    }

    .head-left {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .head-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--rail-acc);
      box-shadow: 0 0 0 2.5px var(--rail-soft);
      flex-shrink: 0;
    }

    .head-title {
      font-size: 0.78125rem;
      font-weight: 650;
      letter-spacing: -0.015em;
      color: var(--pg-c-ink, #171717);
    }

    .head-count {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      color: var(--pg-c-muted, #8A8A8A);
    }

    .next-btn {
      appearance: none;
      font: inherit;
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--pg-log-btn-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-log-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #F4F3EF 100%));
      color: var(--pg-c-ink, #171717);
      font-size: 0.65625rem;
      font-weight: 550;
      letter-spacing: 0.005em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      outline: none;
      box-shadow:
        inset 0 1px 0 var(--pg-log-btn-spec, rgba(255, 255, 255, 0.94)),
        0 1px 2px rgba(23, 23, 23, 0.06);
      transition:
        transform 140ms cubic-bezier(0.34, 1.38, 0.64, 1),
        border-color 180ms ease,
        color 180ms ease;
    }

    .next-btn:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.2));
      color: var(--rail-acc);
    }

    .next-btn:active {
      transform: scale(0.94);
    }

    .next-btn:focus-visible {
      box-shadow: 0 0 0 2px var(--rail-glow);
    }

    /* Timeline Body with Recessed Left Rail */
    .timeline {
      position: relative;
      padding-left: 22px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    /* Recessed Vertical Groove */
    .rail-track {
      position: absolute;
      left: 7px;
      top: var(--rail-top, 14px);
      height: var(--rail-h, 108px);
      width: 3px;
      border-radius: 999px;
      background: var(--pg-log-groove, rgba(23, 23, 23, 0.09));
      box-shadow: var(--pg-log-groove-inset, inset 0 1px 2px rgba(23, 23, 23, 0.14));
      pointer-events: none;
      transition: height 280ms cubic-bezier(0.34, 1.24, 0.64, 1);
    }

    /* Luminous Active Progress Beam */
    .rail-beam {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: var(--beam-h, 0px);
      border-radius: 999px;
      background: var(--rail-grad);
      box-shadow: 0 0 10px var(--rail-glow);
      transition: height 280ms cubic-bezier(0.34, 1.36, 0.64, 1);
    }

    /* Gliding Luminous Active Node Beacon */
    .rail-beacon {
      position: absolute;
      left: 8.5px;
      top: 0;
      width: 11px;
      height: 11px;
      margin-left: -5.5px;
      margin-top: -5.5px;
      border-radius: 50%;
      background: var(--pg-log-node-core, #FFFFFF);
      border: 2.2px solid var(--rail-acc);
      box-shadow:
        0 0 0 3px var(--rail-soft),
        0 0 10px var(--rail-glow);
      transform: translate3d(0, var(--beacon-y, 14px), 0);
      transition: transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1);
      pointer-events: none;
      z-index: 3;
    }

    /* Individual Release Entry */
    .entry {
      position: relative;
      border-radius: 10px;
      transition: background 180ms ease;
    }

    .entry[data-active="true"] {
      background: var(--pg-log-active-bg, rgba(23, 23, 23, 0.028));
    }

    /* Static Precision Node Socket on Left Rail */
    .node-dot {
      position: absolute;
      left: -17px;
      top: 11px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--pg-log-dot-bg, #E5E3DC);
      border: 1.5px solid var(--pg-log-dot-ring, #FFFFFF);
      box-shadow: 0 0 0 1px var(--pg-log-dot-outline, rgba(23, 23, 23, 0.12));
      transition: background 220ms ease, transform 240ms cubic-bezier(0.34, 1.38, 0.64, 1);
      pointer-events: none;
      z-index: 2;
    }

    .entry[data-passed="true"] .node-dot {
      background: var(--rail-acc);
      box-shadow: 0 0 0 1px var(--rail-soft);
    }

    .entry-trigger {
      appearance: none;
      font: inherit;
      width: 100%;
      padding: 6px 8px;
      border: 0;
      border-radius: 10px;
      background: transparent;
      color: inherit;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      outline: none;
      text-align: left;
    }

    .entry-trigger:hover .entry-title {
      color: var(--pg-c-ink, #171717);
    }

    .entry-trigger:focus-visible {
      box-shadow: 0 0 0 2px var(--rail-glow);
    }

    .entry-head-left {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .ver-pill {
      flex-shrink: 0;
      height: 18px;
      padding: 0 5.5px;
      border-radius: 5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.59375rem;
      font-weight: 650;
      letter-spacing: 0.02em;
      display: inline-flex;
      align-items: center;
      color: var(--pg-c-muted, #666666);
      background: var(--pg-log-pill-bg, rgba(23, 23, 23, 0.055));
      border: 1px solid var(--pg-log-pill-border, rgba(23, 23, 23, 0.07));
      transition: color 200ms ease, background 200ms ease, border-color 200ms ease;
    }

    .entry[data-active="true"] .ver-pill {
      color: var(--rail-acc);
      background: var(--rail-soft);
      border-color: transparent;
    }

    .card[data-versions="false"] .ver-pill {
      display: none;
    }

    .entry-title {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: -0.012em;
      color: var(--pg-c-ink-soft, #525252);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: color 180ms ease;
    }

    .entry[data-active="true"] .entry-title {
      color: var(--pg-c-ink, #171717);
    }

    .entry-date {
      flex-shrink: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.59375rem;
      letter-spacing: 0.03em;
      color: var(--pg-c-muted, #8A8A8A);
    }

    /* Smooth Grid-Template-Rows Accordion Body */
    .entry-collapse {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      transition:
        grid-template-rows 280ms cubic-bezier(0.34, 1.24, 0.64, 1),
        opacity 210ms ease;
    }

    .entry[data-active="true"] .entry-collapse {
      grid-template-rows: 1fr;
      opacity: 1;
    }

    .entry-inner {
      overflow: hidden;
    }

    .entry-detail {
      padding: 0 8px 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .entry-desc {
      margin: 0;
      font-size: 0.6875rem;
      line-height: 1.46;
      color: var(--pg-c-muted, #666666);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .tag-row {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }

    .micro-tag {
      height: 17px;
      padding: 0 6px;
      border-radius: 999px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.03em;
      display: inline-flex;
      align-items: center;
      color: var(--pg-c-muted, #6E6E6E);
      background: var(--pg-log-tag-bg, rgba(23, 23, 23, 0.05));
      border: 1px solid var(--pg-log-pill-border, rgba(23, 23, 23, 0.065));
    }

    @media (prefers-reduced-motion: reduce) {
      .rail-track,
      .rail-beam,
      .rail-beacon,
      .entry-collapse,
      .node-dot,
      .next-btn {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <div class="card" part="card" data-accent="amber" data-versions="true">
    <div class="head">
      <div class="head-left">
        <span class="head-dot" aria-hidden="true"></span>
        <span class="head-title">Changelog</span>
        <span class="head-count">4 releases</span>
      </div>
      <button type="button" class="next-btn" aria-label="Next release">
        <span>Next release</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>

    <div class="timeline" role="list">
      <div class="rail-track" aria-hidden="true">
        <div class="rail-beam"></div>
      </div>
      <span class="rail-beacon" aria-hidden="true"></span>

      ${RELEASES.map((rel, idx) => `
        <div class="entry" role="listitem" data-version="${rel.version}" data-idx="${idx}" data-active="${idx === 0 ? 'true' : 'false'}" data-passed="${idx === 0 ? 'true' : 'false'}">
          <span class="node-dot" aria-hidden="true"></span>
          <button type="button" class="entry-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <span class="entry-head-left">
              <span class="ver-pill">${rel.version}</span>
              <span class="entry-title">${rel.title}</span>
            </span>
            <span class="entry-date">${rel.date}</span>
          </button>
          <div class="entry-collapse">
            <div class="entry-inner">
              <div class="entry-detail">
                <p class="entry-desc">${rel.summary}</p>
                <div class="tag-row">
                  ${rel.tags.map((tag) => `<span class="micro-tag">${tag}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  </div>
`;

export class PgLuminousChangelogRail extends HTMLElement {
  static observedAttributes = ['active', 'accent', 'autoplay', 'show-version'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._timeline = this.shadowRoot.querySelector('.timeline');
    this._nextBtn = this.shadowRoot.querySelector('.next-btn');
    this._entries = Array.from(this.shadowRoot.querySelectorAll('.entry'));
    this._triggers = Array.from(this.shadowRoot.querySelectorAll('.entry-trigger'));

    this._activeIndex = 0;
    this._accent = 'Amber';
    this._autoplay = false;
    this._showVersion = true;
    this._hovering = false;
    this._timer = 0;
    this._measureRaf = 0;
    this._reducedMotion = false;

    this._onNextClick = this._onNextClick.bind(this);
    this._onTriggerClick = this._onTriggerClick.bind(this);
    this._onMouseEnter = this._onMouseEnter.bind(this);
    this._onMouseLeave = this._onMouseLeave.bind(this);
    this._measureRail = this._measureRail.bind(this);
  }

  connectedCallback() {
    this._mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mql.matches;
    this._onMotionChange = (e) => {
      this._reducedMotion = e.matches;
      this._syncAutoplay();
    };
    if (this._mql.addEventListener) {
      this._mql.addEventListener('change', this._onMotionChange);
    }

    this._nextBtn.addEventListener('click', this._onNextClick);
    for (const trig of this._triggers) {
      trig.addEventListener('click', this._onTriggerClick);
    }
    this._card.addEventListener('pointerenter', this._onMouseEnter);
    this._card.addEventListener('pointerleave', this._onMouseLeave);

    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this._scheduleMeasure());
      this._ro.observe(this._timeline);
    }

    this._syncFromAttributes();
    this._scheduleMeasure();
  }

  disconnectedCallback() {
    this._stopAutoplay();
    if (this._measureRaf) {
      cancelAnimationFrame(this._measureRaf);
      this._measureRaf = 0;
    }
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    if (this._mql && this._onMotionChange && this._mql.removeEventListener) {
      this._mql.removeEventListener('change', this._onMotionChange);
    }
    this._nextBtn.removeEventListener('click', this._onNextClick);
    for (const trig of this._triggers) {
      trig.removeEventListener('click', this._onTriggerClick);
    }
    this._card.removeEventListener('pointerenter', this._onMouseEnter);
    this._card.removeEventListener('pointerleave', this._onMouseLeave);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'active') {
      const idx = RELEASES.findIndex((r) => r.version === newVal);
      this._selectIndex(idx >= 0 ? idx : 0, false);
    } else if (name === 'accent') {
      this._accent = ACCENT_MAP[newVal] ? newVal : 'Amber';
      this._card.dataset.accent = ACCENT_MAP[this._accent];
    } else if (name === 'autoplay') {
      this._autoplay = newVal === 'true';
      this._syncAutoplay();
    } else if (name === 'show-version') {
      this._showVersion = newVal !== 'false';
      this._card.dataset.versions = this._showVersion ? 'true' : 'false';
    }
  }

  reset() {
    this._syncFromAttributes();
    this._scheduleMeasure();
  }

  _syncFromAttributes() {
    const act = this.getAttribute('active');
    const idx = RELEASES.findIndex((r) => r.version === act);
    this._activeIndex = idx >= 0 ? idx : 0;

    const acc = this.getAttribute('accent');
    this._accent = ACCENT_MAP[acc] ? acc : 'Amber';
    this._card.dataset.accent = ACCENT_MAP[this._accent];

    this._autoplay = this.getAttribute('autoplay') === 'true';
    this._showVersion = this.getAttribute('show-version') !== 'false';
    this._card.dataset.versions = this._showVersion ? 'true' : 'false';

    this._renderEntries();
    this._syncAutoplay();
  }

  _renderEntries() {
    this._entries.forEach((entry, i) => {
      const isActive = i === this._activeIndex;
      const isPassed = i <= this._activeIndex;
      entry.dataset.active = isActive ? 'true' : 'false';
      entry.dataset.passed = isPassed ? 'true' : 'false';
      this._triggers[i].setAttribute('aria-expanded', isActive ? 'true' : 'false');
    });
    this._scheduleMeasure();
  }

  _scheduleMeasure() {
    if (this._measureRaf) return;
    this._measureRaf = requestAnimationFrame(this._measureRail);
  }

  _measureRail() {
    this._measureRaf = 0;
    const first = this._entries[0];
    const last = this._entries[this._entries.length - 1];
    const active = this._entries[this._activeIndex];
    if (!first || !last || !active) return;

    const dotOffset = 14.5; // 11px top + 3.5px half of 7px node-dot
    const firstY = first.offsetTop + dotOffset;
    const lastY = last.offsetTop + dotOffset;

    // Nodes strictly above activeIndex are all collapsed (~30px row + 4px gap),
    // while activeIndex itself stays anchored cleanly to its measured or settled top.
    const activeY = active.offsetTop + dotOffset;
    const railH = Math.max(24, lastY - firstY);
    const beamH = Math.max(0, Math.min(railH, activeY - firstY));

    this._timeline.style.setProperty('--rail-top', `${firstY.toFixed(1)}px`);
    this._timeline.style.setProperty('--rail-h', `${railH.toFixed(1)}px`);
    this._timeline.style.setProperty('--beam-h', `${beamH.toFixed(1)}px`);
    this._timeline.style.setProperty('--beacon-y', `${activeY.toFixed(1)}px`);
  }

  _selectIndex(idx, emit) {
    const safe = ((idx % RELEASES.length) + RELEASES.length) % RELEASES.length;
    this._activeIndex = safe;
    this._renderEntries();
    // Re-sync after accordion grid transition finishes so beam & rail match exact final offsets
    window.setTimeout(() => this._scheduleMeasure(), 300);

    if (emit) {
      const rel = RELEASES[safe];
      this.dispatchEvent(new CustomEvent('pg-changelog-select', {
        bubbles: true,
        composed: true,
        detail: { version: rel.version, title: rel.title, date: rel.date }
      }));
    }
  }

  _onTriggerClick(e) {
    const entry = e.currentTarget.closest('.entry');
    if (!entry) return;
    const idx = Number.parseInt(entry.dataset.idx, 10);
    if (Number.isFinite(idx)) {
      this._selectIndex(idx, true);
    }
  }

  _onNextClick() {
    this._selectIndex(this._activeIndex + 1, true);
  }

  _onMouseEnter() {
    this._hovering = true;
    this._stopAutoplay();
  }

  _onMouseLeave() {
    this._hovering = false;
    this._syncAutoplay();
  }

  _syncAutoplay() {
    this._stopAutoplay();
    if (this._autoplay && !this._hovering && !this._reducedMotion) {
      this._timer = window.setInterval(() => {
        this._selectIndex(this._activeIndex + 1, false);
      }, 2600);
    }
  }

  _stopAutoplay() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = 0;
    }
  }
}

if (!customElements.get('pg-luminous-changelog-rail')) {
  customElements.define('pg-luminous-changelog-rail', PgLuminousChangelogRail);
}
