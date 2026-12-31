const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 298px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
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
      padding: 6px 0;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .root {
      width: 272px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 11px;
      --shimmer-dur: 1.4s;
    }

    .root[data-shimmer='brisk'] {
      --shimmer-dur: 0.9s;
    }

    /* Ceramic Content / Skeleton Card (272px) */
    .card {
      position: relative;
      width: 100%;
      padding: 14px;
      border-radius: 18px;
      background: var(--pg-scr-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-scr-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-scr-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-scr-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-scr-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 16px 32px -12px rgba(23, 23, 23, 0.14));
      display: grid;
      overflow: hidden;
      transition: background 200ms ease, border-color 200ms ease;
    }

    .layer {
      grid-area: 1 / 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .main-row {
      display: flex;
      align-items: center;
      gap: 11px;
    }

    .text-col {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 9px;
      border-top: 1px solid var(--pg-scr-divider, rgba(23, 23, 23, 0.07));
    }

    .root[data-rows='2'] .meta-row {
      display: none;
    }

    /* Skeleton Layer */
    .layer-skel {
      pointer-events: none;
      opacity: 0;
      transition: opacity 220ms ease;
    }

    .root[data-loading='true'] .layer-skel {
      opacity: 1;
    }

    .skel {
      position: relative;
      overflow: hidden;
      background: var(--pg-scr-skel-base, #EAE7E0);
    }

    .skel::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        110deg,
        transparent 16%,
        var(--pg-scr-skel-shine, rgba(255, 255, 255, 0.62)) 48%,
        transparent 80%
      );
      transform: translateX(-100%);
      animation: scr-shimmer var(--shimmer-dur) cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }

    @keyframes scr-shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }

    .skel-avatar {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      flex: 0 0 38px;
    }

    .skel-line-1 {
      width: 78%;
      height: 11px;
      border-radius: 6px;
    }

    .skel-line-2 {
      width: 54%;
      height: 9px;
      border-radius: 5px;
    }

    .skel-badge {
      width: 44px;
      height: 22px;
      border-radius: 999px;
      flex: 0 0 44px;
    }

    .skel-meta-l {
      width: 46%;
      height: 9px;
      border-radius: 5px;
    }

    .skel-meta-r {
      width: 24%;
      height: 9px;
      border-radius: 5px;
    }

    /* Ready Content Layer with 320ms Blur-Clear + 45ms Staggered Reveal */
    .layer-content {
      pointer-events: auto;
    }

    .root[data-loading='true'] .layer-content {
      pointer-events: none;
    }

    .reveal-item {
      opacity: 1;
      filter: blur(0px);
      transform: translateY(0);
      transition:
        opacity 320ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms),
        filter 320ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms),
        transform 320ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms);
    }

    .root[data-loading='true'] .reveal-item {
      opacity: 0;
      filter: blur(4px);
      transform: translateY(4px);
      transition-delay: 0ms;
      transition-duration: 160ms;
    }

    .avatar {
      position: relative;
      width: 38px;
      height: 38px;
      border-radius: 12px;
      flex: 0 0 38px;
      overflow: hidden;
      display: grid;
      place-items: center;
      border: 1px solid var(--pg-scr-av-border, rgba(23, 23, 23, 0.08));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
    }

    .avatar-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    .avatar-mark {
      position: relative;
      z-index: 1;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.71875rem;
      font-weight: 700;
      color: #171614;
      letter-spacing: -0.02em;
    }

    .card-title {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 640;
      letter-spacing: -0.015em;
      color: var(--pg-c-ink, #171717);
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-sub {
      font-size: 0.6875rem;
      color: var(--pg-scr-muted, #7D7A73);
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .live-badge {
      flex: 0 0 auto;
      height: 22px;
      padding: 0 8px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--pg-scr-live-bg, rgba(253, 109, 32, 0.12));
      border: 1px solid var(--pg-scr-live-border, rgba(253, 109, 32, 0.24));
      color: var(--pg-scr-live-fg, #C9490B);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.02em;
    }

    .live-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #FD6D20;
    }

    .meta-text {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-variant-numeric: tabular-nums;
      color: var(--pg-scr-muted, #7D7A73);
    }

    .meta-ver {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      font-weight: 600;
      color: var(--pg-c-ink, #171717);
    }

    /* Bottom Micro-Control Bar: Loading | Ready Segmented Pill + Replay Key */
    .controls {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .seg {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      width: 132px;
      height: 28px;
      padding: 2px;
      border-radius: 999px;
      background: var(--pg-scr-well, #EAE7DF);
      border: 1px solid var(--pg-scr-well-border, rgba(23, 23, 23, 0.07));
      box-shadow: inset 0 1px 2px var(--pg-scr-well-in, rgba(23, 23, 23, 0.06));
    }

    .seg-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: calc(50% - 2px);
      height: calc(100% - 4px);
      border-radius: 999px;
      background: var(--pg-scr-thumb-bg, #FFFFFF);
      box-shadow:
        0 1px 3px rgba(23, 23, 23, 0.12),
        inset 0 1px 0 var(--pg-scr-spec, rgba(255, 255, 255, 0.96));
      transform: translateX(100%);
      transition: transform 220ms cubic-bezier(0.34, 1.38, 0.64, 1), background 180ms ease;
      pointer-events: none;
    }

    .root[data-loading='true'] .seg-thumb {
      transform: translateX(0);
    }

    .seg-btn {
      appearance: none;
      position: relative;
      z-index: 1;
      border: 0;
      padding: 0;
      background: transparent;
      font-family: inherit;
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--pg-scr-muted, #7D7A73);
      cursor: pointer;
      transition: color 160ms ease;
    }

    .seg-btn[aria-pressed='true'] {
      color: var(--pg-c-ink, #171717);
    }

    .replay-btn {
      appearance: none;
      height: 28px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid var(--pg-scr-btn-border, rgba(23, 23, 23, 0.095));
      background: var(--pg-scr-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #F4F2ED 100%));
      color: var(--pg-c-ink, #171717);
      font-family: inherit;
      font-size: 0.6875rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 var(--pg-scr-spec, rgba(255, 255, 255, 0.94)),
        0 1px 3px rgba(23, 23, 23, 0.05);
      transition:
        border-color 150ms ease,
        color 150ms ease,
        transform 160ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .replay-btn:hover {
      border-color: rgba(253, 109, 32, 0.45);
      color: #FD6D20;
    }

    .replay-btn:active {
      transform: scale(0.92);
    }

    .seg-btn:focus-visible,
    .replay-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 2px;
    }

    .replay-icon {
      width: 11px;
      height: 11px;
      display: block;
      transition: transform 320ms cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    .replay-btn.is-spinning .replay-icon {
      transform: rotate(-360deg);
    }

    @media (prefers-reduced-motion: reduce) {
      .skel::after {
        animation: none !important;
        opacity: 0;
      }

      .reveal-item,
      .layer-skel,
      .seg-thumb,
      .replay-btn,
      .replay-icon {
        transition-duration: 0.01ms !important;
        transition-delay: 0ms !important;
      }

      .root[data-loading='true'] .reveal-item {
        filter: none;
        transform: none;
      }
    }
  </style>

  <div class='stage'>
    <div class='root' data-loading='false' data-shimmer='calm' data-rows='2'>
      <div class='card' aria-busy='false'>
        <div class='layer layer-skel' aria-hidden='true'>
          <div class='main-row'>
            <div class='skel skel-avatar'></div>
            <div class='text-col'>
              <div class='skel skel-line-1'></div>
              <div class='skel skel-line-2'></div>
            </div>
            <div class='skel skel-badge'></div>
          </div>
          <div class='meta-row'>
            <div class='skel skel-meta-l'></div>
            <div class='skel skel-meta-r'></div>
          </div>
        </div>

        <div class='layer layer-content'>
          <div class='main-row'>
            <div class='avatar reveal-item' style='--stagger: 0ms'>
              <svg class='avatar-svg' viewBox='0 0 38 38' aria-hidden='true'>
                <rect width='38' height='38' fill='#F3DFD2'/>
                <circle cx='29' cy='9' r='13' fill='#FD6D20' fill-opacity='0.28'/>
                <path d='M0 30Q19 18 38 28V38H0Z' fill='#E5BA9F' fill-opacity='0.52'/>
              </svg>
              <span class='avatar-mark'>DS</span>
            </div>

            <div class='text-col'>
              <h3 class='card-title reveal-item' style='--stagger: 45ms'>Design System v2</h3>
              <span class='card-sub reveal-item' style='--stagger: 90ms'>Updated 2m ago</span>
            </div>

            <span class='live-badge reveal-item' style='--stagger: 135ms'>
              <span class='live-dot' aria-hidden='true'></span>
              <span>Live</span>
            </span>
          </div>

          <div class='meta-row'>
            <span class='meta-text reveal-item' style='--stagger: 160ms'>24 tokens · 72 parts</span>
            <span class='meta-ver reveal-item' style='--stagger: 195ms'>v2.4</span>
          </div>
        </div>
      </div>

      <div class='controls'>
        <div class='seg' role='group' aria-label='Loading state toggle'>
          <span class='seg-thumb' aria-hidden='true'></span>
          <button class='seg-btn' type='button' data-mode='loading' aria-pressed='false'>Loading</button>
          <button class='seg-btn' type='button' data-mode='ready' aria-pressed='true'>Ready</button>
        </div>

        <button class='replay-btn' type='button' aria-label='Replay skeleton reveal'>
          <svg class='replay-icon' viewBox='0 0 14 14' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>
            <path d='M2.4 7a4.6 4.6 0 1 1 1.2 3.1'/>
            <polyline points='2.1 4.2 2.4 7.1 5.3 6.8'/>
          </svg>
          <span>Replay</span>
        </button>
      </div>
    </div>
  </div>
`;

class PgSkeletonContentReveal extends HTMLElement {
  static observedAttributes = ['loading', 'shimmer', 'rows'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._root = this.shadowRoot.querySelector('.root');
    this._card = this.shadowRoot.querySelector('.card');
    this._segBtns = Array.from(this.shadowRoot.querySelectorAll('.seg-btn'));
    this._replayBtn = this.shadowRoot.querySelector('.replay-btn');

    this._loading = false;
    this._shimmer = 'calm';
    this._rows = '2';
    this._replayTimer = null;
    this._spinTimer = null;

    this._bindEvents();
  }

  _clearTimers() {
    if (this._replayTimer) {
      clearTimeout(this._replayTimer);
      this._replayTimer = null;
    }
    if (this._spinTimer) {
      clearTimeout(this._spinTimer);
      this._spinTimer = null;
    }
  }

  _setLoading(next, emit = false) {
    this._loading = Boolean(next);
    this._render();
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-skeleton-state', {
        bubbles: true,
        composed: true,
        detail: { loading: this._loading }
      }));
    }
  }

  replay() {
    this._clearTimers();
    this._replayBtn.classList.remove('is-spinning');
    void this._replayBtn.offsetWidth;
    this._replayBtn.classList.add('is-spinning');
    this._spinTimer = setTimeout(() => {
      this._replayBtn.classList.remove('is-spinning');
      this._spinTimer = null;
    }, 360);

    this._setLoading(true, true);
    this.dispatchEvent(new CustomEvent('pg-skeleton-replay', {
      bubbles: true,
      composed: true,
      detail: { shimmer: this._shimmer }
    }));

    this._replayTimer = setTimeout(() => {
      this._replayTimer = null;
      this._setLoading(false, true);
    }, 1100);
  }

  _bindEvents() {
    for (const btn of this._segBtns) {
      btn.addEventListener('click', () => {
        this._clearTimers();
        const isLoad = btn.dataset.mode === 'loading';
        if (isLoad !== this._loading) {
          this._setLoading(isLoad, true);
        }
      });
    }

    this._replayBtn.addEventListener('click', () => {
      this.replay();
    });
  }

  _render() {
    this._root.dataset.loading = String(this._loading);
    this._root.dataset.shimmer = this._shimmer;
    this._root.dataset.rows = this._rows;
    this._card.setAttribute('aria-busy', String(this._loading));

    for (const btn of this._segBtns) {
      const pressed = (btn.dataset.mode === 'loading') === this._loading;
      btn.setAttribute('aria-pressed', String(pressed));
    }
  }

  _syncFromAttrs() {
    const rawLoad = this.getAttribute('loading');
    if (rawLoad !== null) {
      this._clearTimers();
      this._loading = rawLoad === '' || rawLoad === 'true';
    }

    const rawShimmer = this.getAttribute('shimmer');
    if (rawShimmer === 'calm' || rawShimmer === 'brisk') {
      this._shimmer = rawShimmer;
    }

    const rawRows = this.getAttribute('rows');
    if (rawRows === '2' || rawRows === '3') {
      this._rows = rawRows;
    }

    this._render();
  }

  connectedCallback() {
    this._syncFromAttrs();
  }

  disconnectedCallback() {
    this._clearTimers();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs();
  }

  reset() {
    this._clearTimers();
    this._replayBtn.classList.remove('is-spinning');
    const rawLoad = this.getAttribute('loading');
    this._loading = rawLoad === '' || rawLoad === 'true';
    const rawShimmer = this.getAttribute('shimmer');
    this._shimmer = rawShimmer === 'brisk' ? 'brisk' : 'calm';
    const rawRows = this.getAttribute('rows');
    this._rows = rawRows === '3' ? '3' : '2';
    this._render();
  }
}

if (!customElements.get('pg-skeleton-content-reveal')) {
  customElements.define('pg-skeleton-content-reveal', PgSkeletonContentReveal);
}
