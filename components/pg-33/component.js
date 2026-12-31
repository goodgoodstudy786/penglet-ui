const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 348px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }

    .stage {
      position: relative;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 6px 0 8px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }

    .cluster {
      position: relative;
      display: flex;
      align-items: flex-start;
      transform: translateX(0);
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cluster[data-submenu="open"] {
      transform: translateX(-62px);
    }

    .menu-panel {
      position: relative;
      width: 214px;
      padding: 5px;
      box-sizing: border-box;
      border-radius: 14px;
      background: var(--pg-menu-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-menu-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-menu-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-menu-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-menu-shadow, 0 2px 6px rgba(23, 23, 23, 0.06), 0 16px 34px -8px rgba(23, 23, 23, 0.14));
    }

    .sub-panel {
      position: absolute;
      top: 52px;
      left: calc(100% + 7px);
      width: 126px;
      padding: 5px;
      box-sizing: border-box;
      border-radius: 13px;
      background: var(--pg-menu-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-menu-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-menu-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-menu-shadow, 0 2px 6px rgba(23, 23, 23, 0.06), 0 16px 34px -8px rgba(23, 23, 23, 0.14));
      opacity: 0;
      transform: translateX(-8px) scale(0.96);
      transform-origin: left center;
      pointer-events: none;
      transition:
        opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.34, 1.32, 0.64, 1);
    }

    .cluster[data-density="compact"] .sub-panel {
      top: 44px;
    }

    .cluster[data-submenu="open"] .sub-panel {
      opacity: 1;
      transform: translateX(0) scale(1);
      pointer-events: auto;
    }

    /* Single Gliding Spring Hover Pill */
    .hover-pill {
      position: absolute;
      top: 0;
      left: 5px;
      right: 5px;
      height: 32px;
      border-radius: 8px;
      background: var(--pg-menu-hover, rgba(23, 23, 23, 0.062));
      opacity: 0;
      transform: translate3d(0, 5px, 0);
      pointer-events: none;
      z-index: 0;
      transition:
        transform 220ms cubic-bezier(0.28, 1.24, 0.48, 1),
        height 180ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 140ms ease,
        background-color 160ms ease;
    }

    .hover-pill.is-visible {
      opacity: 1;
    }

    .hover-pill.is-danger {
      background: var(--pg-menu-danger-bg, rgba(220, 38, 38, 0.095));
    }

    .menu-item {
      position: relative;
      z-index: 1;
      appearance: none;
      width: 100%;
      height: 33px;
      padding: 0 9px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      font: inherit;
      font-size: 12.5px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      text-align: left;
      transition: color 140ms ease, transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cluster[data-density="compact"] .menu-item {
      height: 28px;
      font-size: 12px;
      padding: 0 8px;
    }

    .menu-item:active {
      transform: scale(0.975);
    }

    .menu-item[data-danger="true"] {
      color: var(--pg-menu-danger-ink, #DC2626);
    }

    .cluster[data-danger-highlight="false"] .menu-item[data-danger="true"] {
      color: var(--pg-c-ink, #171717);
    }

    .item-icon {
      width: 14px;
      height: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--pg-c-muted, #737373);
      flex-shrink: 0;
      transition: color 140ms ease;
    }

    .menu-item.is-active .item-icon {
      color: var(--pg-c-ink, #171717);
    }

    .menu-item[data-danger="true"] .item-icon {
      color: var(--pg-menu-danger-ink, #DC2626);
      opacity: 0.88;
    }

    .cluster[data-danger-highlight="false"] .menu-item[data-danger="true"] .item-icon {
      color: var(--pg-c-muted, #737373);
    }

    .item-label {
      flex: 1 1 auto;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .kbd {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.02em;
      padding: 1px 5px;
      border-radius: 5px;
      background: var(--pg-menu-kbd-bg, rgba(23, 23, 23, 0.055));
      border: 1px solid var(--pg-menu-kbd-border, rgba(23, 23, 23, 0.07));
      color: var(--pg-c-muted, #737373);
      line-height: 1.4;
      flex-shrink: 0;
    }

    .menu-item[data-danger="true"] .kbd {
      color: var(--pg-menu-danger-ink, #DC2626);
      background: var(--pg-menu-danger-bg, rgba(220, 38, 38, 0.08));
      border-color: transparent;
    }

    .cluster[data-danger-highlight="false"] .menu-item[data-danger="true"] .kbd {
      color: var(--pg-c-muted, #737373);
      background: var(--pg-menu-kbd-bg, rgba(23, 23, 23, 0.055));
      border-color: var(--pg-menu-kbd-border, rgba(23, 23, 23, 0.07));
    }

    .cluster[data-show-shortcuts="false"] .kbd {
      display: none;
    }

    .chev {
      color: var(--pg-c-muted, #737373);
      display: inline-flex;
      opacity: 0.72;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cluster[data-submenu="open"] .chev {
      transform: translateX(2px);
      color: var(--pg-c-ink, #171717);
      opacity: 1;
    }

    .divider {
      height: 1px;
      margin: 4px 5px;
      background: var(--pg-c-border, rgba(23, 23, 23, 0.08));
    }

    .confirm-pill {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.14);
      color: var(--pg-c-emerald, #059669);
      flex-shrink: 0;
      display: none;
    }

    .menu-item[data-danger="true"] .confirm-pill {
      background: var(--pg-menu-danger-bg, rgba(220, 38, 38, 0.12));
      color: var(--pg-menu-danger-ink, #DC2626);
    }

    .menu-item.is-confirmed .confirm-pill {
      display: inline-flex;
    }

    .menu-item.is-confirmed .kbd {
      display: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .cluster,
      .sub-panel,
      .hover-pill {
        transition: opacity 120ms ease;
      }
    }
  </style>

  <div class="stage">
    <div class="cluster" data-el="cluster" data-submenu="closed" data-density="standard" data-show-shortcuts="true" data-danger-highlight="true">
      <div class="menu-panel" data-el="main-panel" role="menu" aria-label="Context actions">
        <div class="hover-pill" data-el="main-pill" aria-hidden="true"></div>

        <button type="button" class="menu-item" role="menuitem" data-action="duplicate" data-confirm="Cloned">
          <span class="item-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </span>
          <span class="item-label">Duplicate</span>
          <span class="kbd">⌘D</span>
          <span class="confirm-pill">Cloned</span>
        </button>

        <button type="button" class="menu-item" role="menuitem" data-action="copy-link" data-confirm="Copied">
          <span class="item-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            </svg>
          </span>
          <span class="item-label">Copy Link</span>
          <span class="kbd">⌘L</span>
          <span class="confirm-pill">Copied</span>
        </button>

        <button type="button" class="menu-item" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-el="move-trigger" data-action="move">
          <span class="item-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
          </span>
          <span class="item-label">Move to…</span>
          <span class="chev" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </span>
        </button>

        <div class="divider" role="separator"></div>

        <button type="button" class="menu-item" role="menuitem" data-action="delete" data-danger="true" data-confirm="Deleted">
          <span class="item-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/>
              <path d="M14 11v6"/>
            </svg>
          </span>
          <span class="item-label">Delete</span>
          <span class="kbd">⌫</span>
          <span class="confirm-pill">Deleted</span>
        </button>
      </div>

      <div class="sub-panel" data-el="sub-panel" role="menu" aria-label="Move destination">
        <div class="hover-pill" data-el="sub-pill" aria-hidden="true"></div>

        <button type="button" class="menu-item" role="menuitem" data-sub-action="archive" data-confirm="Moved">
          <span class="item-icon" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="21 8 21 21 3 21 3 8"/>
              <rect x="1" y="3" width="22" height="5"/>
            </svg>
          </span>
          <span class="item-label">Archive</span>
          <span class="confirm-pill">Moved</span>
        </button>

        <button type="button" class="menu-item" role="menuitem" data-sub-action="favorites" data-confirm="Saved">
          <span class="item-icon" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </span>
          <span class="item-label">Favorites</span>
          <span class="confirm-pill">Saved</span>
        </button>

        <button type="button" class="menu-item" role="menuitem" data-sub-action="team" data-confirm="Shared">
          <span class="item-icon" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            </svg>
          </span>
          <span class="item-label">Team</span>
          <span class="confirm-pill">Shared</span>
        </button>
      </div>
    </div>
  </div>
`;

export class PgSlidingContextMenu extends HTMLElement {
  static observedAttributes = ['submenu-open', 'show-shortcuts', 'density', 'danger-highlight'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._cluster = this.shadowRoot.querySelector('[data-el="cluster"]');
    this._mainPanel = this.shadowRoot.querySelector('[data-el="main-panel"]');
    this._subPanel = this.shadowRoot.querySelector('[data-el="sub-panel"]');
    this._mainPill = this.shadowRoot.querySelector('[data-el="main-pill"]');
    this._subPill = this.shadowRoot.querySelector('[data-el="sub-pill"]');
    this._moveTrigger = this.shadowRoot.querySelector('[data-el="move-trigger"]');

    this._mainItems = [...this._mainPanel.querySelectorAll('.menu-item')];
    this._subItems = [...this._subPanel.querySelectorAll('.menu-item')];
    this._submenuOpen = false;
    this._submenuPinned = false;
    this._closeTimer = 0;
    this._confirmTimers = new WeakMap();

    this._onClusterLeave = this._onClusterLeave.bind(this);
  }

  connectedCallback() {
    this._wirePanel(this._mainPanel, this._mainPill, this._mainItems, true);
    this._wirePanel(this._subPanel, this._subPill, this._subItems, false);
    this._cluster.addEventListener('pointerleave', this._onClusterLeave);
    this._syncAttributes();
  }

  disconnectedCallback() {
    this._cluster.removeEventListener('pointerleave', this._onClusterLeave);
    if (this._closeTimer) {
      clearTimeout(this._closeTimer);
      this._closeTimer = 0;
    }
  }

  attributeChangedCallback() {
    this._syncAttributes();
  }

  reset() {
    this._submenuPinned = this._readBoolAttr('submenu-open', false);
    this._setSubmenuOpen(this._submenuPinned);
    this._hidePill(this._mainPill, this._mainItems);
    this._hidePill(this._subPill, this._subItems);
    for (const btn of [...this._mainItems, ...this._subItems]) {
      btn.classList.remove('is-confirmed');
    }
  }

  _readBoolAttr(name, fallback) {
    const val = this.getAttribute(name);
    if (val === null) return fallback;
    return val !== 'false';
  }

  _syncAttributes() {
    const density = (this.getAttribute('density') || 'Standard') === 'Compact' ? 'compact' : 'standard';
    this._cluster.dataset.density = density;
    this._cluster.dataset.showShortcuts = String(this._readBoolAttr('show-shortcuts', true));
    this._cluster.dataset.dangerHighlight = String(this._readBoolAttr('danger-highlight', true));

    const openAttr = this._readBoolAttr('submenu-open', false);
    this._submenuPinned = openAttr;
    this._setSubmenuOpen(openAttr);
    if (openAttr) {
      requestAnimationFrame(() => this._movePillTo(this._mainPill, this._moveTrigger, this._mainItems));
    }
  }

  _setSubmenuOpen(open) {
    this._submenuOpen = open;
    this._cluster.dataset.submenu = open ? 'open' : 'closed';
    this._moveTrigger.setAttribute('aria-expanded', String(open));
    if (!open) {
      this._hidePill(this._subPill, this._subItems);
    }
  }

  _movePillTo(pill, item, groupItems) {
    if (!item) return;
    for (const btn of groupItems) {
      btn.classList.toggle('is-active', btn === item);
    }
    const dangerOn = this._cluster.dataset.dangerHighlight !== 'false';
    const isDanger = item.dataset.danger === 'true' && dangerOn;
    pill.classList.toggle('is-danger', isDanger);
    pill.style.height = `${item.offsetHeight}px`;
    pill.style.transform = `translate3d(0, ${item.offsetTop}px, 0)`;
    pill.classList.add('is-visible');
  }

  _hidePill(pill, groupItems) {
    pill.classList.remove('is-visible');
    for (const btn of groupItems) {
      btn.classList.remove('is-active');
    }
  }

  _flashConfirm(item) {
    const prev = this._confirmTimers.get(item);
    if (prev) clearTimeout(prev);
    item.classList.add('is-confirmed');
    const timer = setTimeout(() => {
      item.classList.remove('is-confirmed');
      this._confirmTimers.delete(item);
    }, 1100);
    this._confirmTimers.set(item, timer);
  }

  _wirePanel(panel, pill, items, isMain) {
    for (const item of items) {
      const activate = () => {
        if (this._closeTimer) {
          clearTimeout(this._closeTimer);
          this._closeTimer = 0;
        }
        this._movePillTo(pill, item, items);
        if (isMain) {
          if (item === this._moveTrigger) {
            this._setSubmenuOpen(true);
          } else if (!this._submenuPinned) {
            this._setSubmenuOpen(false);
          }
        }
      };

      item.addEventListener('pointerenter', activate);
      item.addEventListener('focus', activate);

      item.addEventListener('click', (event) => {
        event.stopPropagation();
        this._movePillTo(pill, item, items);
        if (item === this._moveTrigger) {
          this._setSubmenuOpen(!this._submenuOpen);
          return;
        }
        this._flashConfirm(item);
        const action = item.dataset.action || item.dataset.subAction || 'select';
        this.dispatchEvent(new CustomEvent('pg-menu-action', {
          bubbles: true,
          composed: true,
          detail: { action, submenu: !isMain }
        }));
      });
    }

    panel.addEventListener('pointerleave', () => {
      if (!isMain) {
        this._hidePill(pill, items);
      }
    });
  }

  _onClusterLeave() {
    if (!this._submenuPinned) {
      this._closeTimer = setTimeout(() => {
        this._setSubmenuOpen(false);
        this._hidePill(this._mainPill, this._mainItems);
        this._closeTimer = 0;
      }, 110);
    } else {
      this._hidePill(this._subPill, this._subItems);
      this._movePillTo(this._mainPill, this._moveTrigger, this._mainItems);
    }
  }
}

if (!customElements.get('pg-sliding-context-menu')) {
  customElements.define('pg-sliding-context-menu', PgSlidingContextMenu);
}
