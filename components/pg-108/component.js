// Concentric path geometry:
// Card: x=0, y=38, w=282, h=186, rx=28 -> top-right corner center (254, 66)
// Track: gap=6, strokeWidth=30 -> centerline radius R=49 -> top y=17, right x=303
// Path: M 28 17 L 254 17 A 49 49 0 0 1 303 66 L 303 196
// Lengths: top=226.00, arc=49*pi/2=76.97, right=130.00 -> total=432.97
const TRACK_PATH_D = 'M 28 17 L 254 17 A 49 49 0 0 1 303 66 L 303 196';

const TABS = [
  {
    id: 'overview',
    label: 'Overview',
    start: 2,
    len: 84,
    center: 44,
    index: '01',
    kicker: 'SURFACE SYSTEM',
    title: 'Concentric Orbit',
    summary: 'Shared curvature unifies card edge and orbital rail into one quiet silhouette.',
    meta: 'R28 · R49'
  },
  {
    id: 'motion',
    label: 'Motion',
    start: 108,
    len: 82,
    center: 149,
    index: '02',
    kicker: 'SPRING KINEMATICS',
    title: 'Continuous Bend',
    summary: 'Capsule glides and bends along a single path with zero-jump interruption.',
    meta: 'k260 · c24'
  },
  {
    id: 'craft',
    label: 'Craft',
    start: 230,
    len: 69,
    center: 264.5,
    index: '03',
    kicker: 'OPTICAL CURVE',
    title: 'True Arc Type',
    summary: 'Corner label rides a live SVG textPath tangent to the 90° bend.',
    meta: '90° ARC'
  },
  {
    id: 'tokens',
    label: 'Tokens',
    start: 338,
    len: 88,
    center: 382,
    index: '04',
    kicker: 'THEME READY',
    title: 'Adaptive Ink',
    summary: 'Zero-dependency Shadow DOM tokens balance warm paper and charcoal modes.',
    meta: '4 TOKENS'
  }
];

const ACCENTS = {
  coral: {
    pill: '#FF6B4A',
    pillText: '#FFFFFF',
    kicker: '#E85A3A',
    heroBg1: '#FFF4EE',
    heroBg2: '#FDE4D7',
    heroStroke: '#FF6B4A',
    heroSoft: 'rgba(255, 107, 74, 0.22)'
  },
  ink: {
    pill: '#171717',
    pillText: '#FFFFFF',
    kicker: '#525252',
    heroBg1: '#F7F6F3',
    heroBg2: '#ECEAE4',
    heroStroke: '#171717',
    heroSoft: 'rgba(23, 23, 23, 0.14)'
  },
  cobalt: {
    pill: '#2B6CF6',
    pillText: '#FFFFFF',
    kicker: '#255ED9',
    heroBg1: '#F0F6FF',
    heroBg2: '#DCEAFF',
    heroStroke: '#2B6CF6',
    heroSoft: 'rgba(43, 108, 246, 0.20)'
  }
};

function renderHeroSvg(index) {
  if (index === 0) {
    // Overview: Concentric architectural arcs & horizon
    return `
      <svg class="hero-svg" viewBox="0 0 246 72" fill="none" aria-hidden="true">
        <rect width="246" height="72" rx="14" fill="url(#pg108-g0)"/>
        <defs>
          <linearGradient id="pg108-g0" x1="0" y1="0" x2="246" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="var(--hero-bg-1)"/>
            <stop offset="100%" stop-color="var(--hero-bg-2)"/>
          </linearGradient>
        </defs>
        <circle cx="188" cy="72" r="56" stroke="var(--hero-stroke)" stroke-opacity="0.22" stroke-width="1.25"/>
        <circle cx="188" cy="72" r="38" fill="var(--hero-soft)"/>
        <circle cx="188" cy="72" r="20" fill="var(--hero-stroke)" fill-opacity="0.82"/>
        <path d="M 18 54 H 126 A 26 26 0 0 1 152 72" stroke="var(--hero-stroke)" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.55"/>
        <circle cx="32" cy="24" r="4" fill="var(--hero-stroke)" fill-opacity="0.72"/>
        <line x1="44" y1="24" x2="88" y2="24" stroke="var(--hero-stroke)" stroke-opacity="0.34" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    `;
  }
  if (index === 1) {
    // Motion: Spring wave & gliding orbital nodes
    return `
      <svg class="hero-svg" viewBox="0 0 246 72" fill="none" aria-hidden="true">
        <rect width="246" height="72" rx="14" fill="url(#pg108-g1)"/>
        <defs>
          <linearGradient id="pg108-g1" x1="0" y1="0" x2="246" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="var(--hero-bg-1)"/>
            <stop offset="100%" stop-color="var(--hero-bg-2)"/>
          </linearGradient>
        </defs>
        <line x1="20" y1="36" x2="226" y2="36" stroke="var(--hero-stroke)" stroke-opacity="0.16" stroke-dasharray="3 4"/>
        <path d="M 22 50 C 56 50, 64 14, 98 20 C 128 25, 140 46, 174 36 C 194 30, 206 36, 224 36" stroke="var(--hero-stroke)" stroke-width="2" stroke-linecap="round"/>
        <circle cx="98" cy="20" r="8" fill="var(--hero-soft)"/>
        <circle cx="98" cy="20" r="3.8" fill="var(--hero-stroke)"/>
        <circle cx="174" cy="36" r="6" fill="var(--hero-soft)"/>
        <circle cx="174" cy="36" r="2.8" fill="var(--hero-stroke)"/>
        <rect x="20" y="14" width="32" height="7" rx="3.5" fill="var(--hero-soft)"/>
      </svg>
    `;
  }
  if (index === 2) {
    // Craft: Concentric 90° corner drafting geometry
    return `
      <svg class="hero-svg" viewBox="0 0 246 72" fill="none" aria-hidden="true">
        <rect width="246" height="72" rx="14" fill="url(#pg108-g2)"/>
        <defs>
          <linearGradient id="pg108-g2" x1="0" y1="0" x2="246" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="var(--hero-bg-1)"/>
            <stop offset="100%" stop-color="var(--hero-bg-2)"/>
          </linearGradient>
        </defs>
        <path d="M 54 18 H 146 A 42 42 0 0 1 188 60 V 72" stroke="var(--hero-soft)" stroke-width="14" stroke-linecap="round"/>
        <path d="M 54 18 H 146 A 42 42 0 0 1 188 60 V 72" stroke="var(--hero-stroke)" stroke-width="1.6" stroke-dasharray="4 4" stroke-opacity="0.65"/>
        <path d="M 146 18 A 42 42 0 0 1 188 60" stroke="var(--hero-stroke)" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="146" y1="60" x2="146" y2="18" stroke="var(--hero-stroke)" stroke-opacity="0.22" stroke-width="1"/>
        <line x1="146" y1="60" x2="188" y2="60" stroke="var(--hero-stroke)" stroke-opacity="0.22" stroke-width="1"/>
        <circle cx="146" cy="60" r="3" fill="var(--hero-stroke)"/>
        <circle cx="175.7" cy="30.3" r="4.5" fill="var(--hero-stroke)"/>
      </svg>
    `;
  }
  // Tokens: Layered translucent color plates
  return `
    <svg class="hero-svg" viewBox="0 0 246 72" fill="none" aria-hidden="true">
      <rect width="246" height="72" rx="14" fill="url(#pg108-g3)"/>
      <defs>
        <linearGradient id="pg108-g3" x1="0" y1="0" x2="246" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--hero-bg-1)"/>
          <stop offset="100%" stop-color="var(--hero-bg-2)"/>
        </linearGradient>
      </defs>
      <rect x="26" y="16" width="52" height="40" rx="10" fill="var(--hero-stroke)" fill-opacity="0.88"/>
      <rect x="64" y="16" width="52" height="40" rx="10" fill="var(--hero-stroke)" fill-opacity="0.42"/>
      <rect x="102" y="16" width="52" height="40" rx="10" fill="var(--hero-stroke)" fill-opacity="0.18"/>
      <rect x="140" y="16" width="52" height="40" rx="10" fill="#FFFFFF" fill-opacity="0.72" stroke="var(--hero-stroke)" stroke-opacity="0.25" stroke-width="1.2"/>
      <circle cx="212" cy="36" r="10" stroke="var(--hero-stroke)" stroke-opacity="0.45" stroke-width="1.5"/>
      <circle cx="212" cy="36" r="4" fill="var(--hero-stroke)"/>
    </svg>
  `;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 320px;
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

    .wrap {
      position: relative;
      width: 320px;
      height: 224px;
      margin: 0 auto;
    }

    /* Pure-white rounded card */
    .card {
      position: absolute;
      left: 0;
      top: 38px;
      width: 282px;
      height: 186px;
      border-radius: 28px;
      background: var(--pg-cwt-card-bg, #FFFFFF);
      border: 1px solid var(--pg-cwt-card-border, rgba(23, 23, 23, 0.075));
      box-shadow:
        0 14px 32px var(--pg-cwt-card-shadow, rgba(23, 23, 23, 0.065)),
        0 2px 6px var(--pg-cwt-card-shadow-sm, rgba(23, 23, 23, 0.035));
      overflow: hidden;
      display: grid;
    }

    .panel {
      grid-area: 1 / 1;
      padding: 16px 18px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      opacity: 0;
      transform: translateY(7px);
      pointer-events: none;
      transition:
        opacity 260ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .panel.is-active {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .hero-wrap {
      width: 100%;
      height: 72px;
      border-radius: 14px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .hero-svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    .copy {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-top: 8px;
    }

    .meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .kicker {
      font-size: 9.5px;
      font-weight: 650;
      letter-spacing: 0.08em;
      color: var(--accent-kicker, #E85A3A);
      text-transform: uppercase;
    }

    .badge {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 500;
      color: var(--pg-cwt-muted, #8A8882);
      background: var(--pg-cwt-badge-bg, rgba(23, 23, 23, 0.045));
      padding: 2px 6px;
      border-radius: 999px;
      letter-spacing: 0.02em;
    }

    .title {
      margin: 0;
      font-size: 15.5px;
      font-weight: 650;
      letter-spacing: -0.02em;
      line-height: 1.2;
      color: var(--pg-cwt-ink, #171717);
    }

    .summary {
      margin: 0;
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--pg-cwt-muted, #6E6D68);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Continuous SVG wrap track */
    .rail-svg {
      position: absolute;
      inset: 0;
      width: 320px;
      height: 224px;
      overflow: visible;
      pointer-events: none;
    }

    .track-outer {
      fill: none;
      stroke: var(--pg-cwt-track-border, rgba(23, 23, 23, 0.085));
      stroke-width: 31.5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .track-base {
      fill: none;
      stroke: var(--pg-cwt-track-bg, rgba(255, 255, 255, 0.72));
      stroke-width: 29.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: stroke 220ms ease;
    }

    .wrap[data-track-style="tinted"] .track-base {
      stroke: var(--pg-cwt-track-tinted, rgba(23, 23, 23, 0.055));
    }

    .active-pill {
      fill: none;
      stroke: var(--accent-pill, #FF6B4A);
      stroke-width: 23.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      filter: drop-shadow(0 2px 6px rgba(23, 23, 23, 0.14));
      transition: stroke 220ms ease;
    }

    .tab-text {
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.01em;
      fill: var(--pg-cwt-tab-ink, #5F5E59);
      transition: fill 200ms ease;
    }

    .tab-text.is-corner {
      letter-spacing: 0.045em;
    }

    .tab-text.is-active {
      fill: var(--accent-pill-text, #FFFFFF);
    }

    /* Accessible semantic tab buttons overlaid accurately on the rail */
    .tablist {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .tab-hit {
      position: absolute;
      appearance: none;
      border: 0;
      margin: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      pointer-events: auto;
      border-radius: 999px;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    .tab-hit:focus-visible {
      box-shadow: 0 0 0 2px var(--accent-pill, #FF6B4A);
    }

    .tab-hit[data-index="0"] {
      left: 16px;
      top: 2px;
      width: 110px;
      height: 30px;
    }

    .tab-hit[data-index="1"] {
      left: 124px;
      top: 2px;
      width: 108px;
      height: 30px;
    }

    .tab-hit[data-index="2"] {
      left: 244px;
      top: 4px;
      width: 72px;
      height: 70px;
      border-radius: 12px 46px 12px 18px;
    }

    .tab-hit[data-index="3"] {
      left: 288px;
      top: 90px;
      width: 30px;
      height: 120px;
    }

    @media (prefers-reduced-motion: reduce) {
      .panel,
      .track-base,
      .active-pill,
      .tab-text {
        transition: none;
      }
    }
  </style>

  <div class="wrap" data-track-style="frosted">
    <div class="card" part="card">
      ${TABS.map((tab, i) => `
        <section
          class="panel${i === 0 ? ' is-active' : ''}"
          role="tabpanel"
          id="panel-${i}"
          aria-labelledby="tab-${i}"
          ${i === 0 ? 'tabindex="0"' : 'hidden'}
        >
          <div class="hero-wrap">${renderHeroSvg(i)}</div>
          <div class="copy">
            <div class="meta-row">
              <span class="kicker">${tab.kicker}</span>
              <span class="badge">${tab.meta}</span>
            </div>
            <h3 class="title">${tab.title}</h3>
            <p class="summary">${tab.summary}</p>
          </div>
        </section>
      `).join('')}
    </div>

    <svg class="rail-svg" viewBox="0 0 320 224" aria-hidden="true">
      <defs>
        <path id="cwt-rail-path" d="${TRACK_PATH_D}" />
      </defs>

      <!-- Continuous top + 90deg corner + right translucent rail -->
      <path class="track-outer" d="${TRACK_PATH_D}" />
      <path class="track-base" d="${TRACK_PATH_D}" />

      <!-- Spring-gliding highlight capsule that bends smoothly around the 90deg corner -->
      <path class="active-pill" d="${TRACK_PATH_D}" stroke-dasharray="84 1000" stroke-dashoffset="-2" />

      <!-- 4 labels along the exact same concentric SVG path -->
      ${TABS.map((tab, i) => `
        <text class="tab-text${i === 2 ? ' is-corner' : ''}${i === 0 ? ' is-active' : ''}" data-index="${i}" dy="0.34em">
          <textPath href="#cwt-rail-path" startOffset="${tab.center}" text-anchor="middle">${tab.label}</textPath>
        </text>
      `).join('')}
    </svg>

    <div class="tablist" role="tablist" aria-label="Corner wrap sections">
      ${TABS.map((tab, i) => `
        <button
          type="button"
          class="tab-hit"
          role="tab"
          id="tab-${i}"
          data-index="${i}"
          aria-label="${tab.label}"
          aria-selected="${i === 0 ? 'true' : 'false'}"
          tabindex="${i === 0 ? '0' : '-1'}"
        ></button>
      `).join('')}
    </div>
  </div>
`;

export class PgCornerWrapTabs extends HTMLElement {
  static observedAttributes = ['active', 'accent', 'track-style'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._wrap = this.shadowRoot.querySelector('.wrap');
    this._pill = this.shadowRoot.querySelector('.active-pill');
    this._texts = Array.from(this.shadowRoot.querySelectorAll('.tab-text'));
    this._tabs = Array.from(this.shadowRoot.querySelectorAll('.tab-hit'));
    this._panels = Array.from(this.shadowRoot.querySelectorAll('.panel'));
    this._tablist = this.shadowRoot.querySelector('.tablist');

    this._activeIndex = 0;
    this._accent = 'coral';
    this._trackStyle = 'frosted';

    // Spring state for active capsule along the curved SVG path
    this._currStart = TABS[0].start;
    this._velStart = 0;
    this._currLen = TABS[0].len;
    this._velLen = 0;

    this._raf = 0;
    this._lastTs = 0;
    this._reducedMotion = false;
    this._mq = null;

    this._onClick = this._onClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onMqChange = this._onMqChange.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._mq.matches;
    this._mq.addEventListener?.('change', this._onMqChange);

    this._syncFromAttributes(true);
    this._tablist.addEventListener('click', this._onClick);
    this._tablist.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    this._mq?.removeEventListener?.('change', this._onMqChange);
    this._tablist.removeEventListener('click', this._onClick);
    this._tablist.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback() {
    this._syncFromAttributes(false);
  }

  reset() {
    this._activeIndex = 0;
    this._accent = 'coral';
    this._trackStyle = 'frosted';
    this.setAttribute('active', '0');
    this.setAttribute('accent', 'coral');
    this.setAttribute('track-style', 'frosted');
    this._applyTheme();
    this._applyActiveDom();
    this._animateToTarget();
  }

  _onMqChange(e) {
    this._reducedMotion = e.matches;
  }

  _syncFromAttributes(immediate) {
    const rawIdx = parseInt(this.getAttribute('active') ?? '0', 10);
    const nextIdx = Number.isFinite(rawIdx) ? Math.max(0, Math.min(TABS.length - 1, rawIdx)) : 0;

    const rawAccent = (this.getAttribute('accent') || 'coral').trim().toLowerCase();
    this._accent = ACCENTS[rawAccent] ? rawAccent : 'coral';

    const rawTrack = (this.getAttribute('track-style') || 'frosted').trim().toLowerCase();
    this._trackStyle = rawTrack === 'tinted' ? 'tinted' : 'frosted';

    this._activeIndex = nextIdx;
    this._applyTheme();
    this._applyActiveDom();

    if (immediate || this._reducedMotion) {
      this._snapPill();
    } else {
      this._animateToTarget();
    }
  }

  _applyTheme() {
    const theme = ACCENTS[this._accent] || ACCENTS.coral;
    this._wrap.dataset.trackStyle = this._trackStyle;
    this._wrap.style.setProperty('--accent-pill', theme.pill);
    this._wrap.style.setProperty('--accent-pill-text', theme.pillText);
    this._wrap.style.setProperty('--accent-kicker', theme.kicker);
    this._wrap.style.setProperty('--hero-bg-1', theme.heroBg1);
    this._wrap.style.setProperty('--hero-bg-2', theme.heroBg2);
    this._wrap.style.setProperty('--hero-stroke', theme.heroStroke);
    this._wrap.style.setProperty('--hero-soft', theme.heroSoft);
  }

  _applyActiveDom() {
    this._tabs.forEach((btn, i) => {
      const selected = i === this._activeIndex;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    this._texts.forEach((txt, i) => {
      txt.classList.toggle('is-active', i === this._activeIndex);
    });

    this._panels.forEach((panel, i) => {
      const active = i === this._activeIndex;
      if (active) {
        panel.hidden = false;
        panel.tabIndex = 0;
        // Force style flush so opacity/transform transitions cleanly when unhidden
        void panel.offsetWidth;
        panel.classList.add('is-active');
      } else {
        panel.classList.remove('is-active');
        panel.removeAttribute('tabindex');
        panel.hidden = true;
      }
    });
  }

  _selectIndex(idx, { focus = false, emit = true } = {}) {
    const clamped = ((idx % TABS.length) + TABS.length) % TABS.length;
    if (clamped === this._activeIndex) {
      if (focus) this._tabs[clamped]?.focus();
      return;
    }

    this._activeIndex = clamped;
    this.setAttribute('active', String(clamped));
    this._applyActiveDom();

    if (focus) {
      this._tabs[clamped]?.focus();
    }

    if (this._reducedMotion) {
      this._snapPill();
    } else {
      this._animateToTarget();
    }

    if (emit) {
      const tab = TABS[clamped];
      this.dispatchEvent(new CustomEvent('pg-corner-tab-change', {
        bubbles: true,
        composed: true,
        detail: { index: clamped, id: tab.id, label: tab.label }
      }));
    }
  }

  _onClick(e) {
    const btn = e.target.closest('.tab-hit');
    if (!btn) return;
    const idx = parseInt(btn.dataset.index || '0', 10);
    this._selectIndex(idx, { focus: false, emit: true });
  }

  _onKeyDown(e) {
    const { key } = e;
    if (key === 'ArrowRight' || key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      this._selectIndex(this._activeIndex + 1, { focus: true, emit: true });
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      this._selectIndex(this._activeIndex - 1, { focus: true, emit: true });
    } else if (key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      this._selectIndex(0, { focus: true, emit: true });
    } else if (key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      this._selectIndex(TABS.length - 1, { focus: true, emit: true });
    }
  }

  _snapPill() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    const target = TABS[this._activeIndex];
    this._currStart = target.start;
    this._currLen = target.len;
    this._velStart = 0;
    this._velLen = 0;
    this._renderPill();
  }

  _animateToTarget() {
    if (!this._raf) {
      this._lastTs = performance.now();
      this._raf = requestAnimationFrame(this._tick);
    }
  }

  _tick(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    const target = TABS[this._activeIndex];
    const k = 265;
    const c = 25;

    const aStart = (target.start - this._currStart) * k - this._velStart * c;
    this._velStart += aStart * dt;
    this._currStart += this._velStart * dt;

    const aLen = (target.len - this._currLen) * k - this._velLen * c;
    this._velLen += aLen * dt;
    this._currLen += this._velLen * dt;

    this._renderPill();

    const settled =
      Math.abs(target.start - this._currStart) < 0.12 &&
      Math.abs(this._velStart) < 0.4 &&
      Math.abs(target.len - this._currLen) < 0.12 &&
      Math.abs(this._velLen) < 0.4;

    if (settled) {
      this._currStart = target.start;
      this._currLen = target.len;
      this._velStart = 0;
      this._velLen = 0;
      this._renderPill();
      this._raf = 0;
    } else {
      this._raf = requestAnimationFrame(this._tick);
    }
  }

  _renderPill() {
    this._pill.setAttribute('stroke-dasharray', `${Math.max(1, this._currLen).toFixed(2)} 1000`);
    this._pill.setAttribute('stroke-dashoffset', `${(-this._currStart).toFixed(2)}`);
  }
}

if (!customElements.get('pg-corner-wrap-tabs')) {
  customElements.define('pg-corner-wrap-tabs', PgCornerWrapTabs);
}
