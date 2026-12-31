const INITIAL_NOTIFS = [
  { id: 'n1', icon: 'deploy', title: 'Production deploy succeeded', time: '2m', unread: true },
  { id: 'n2', icon: 'review', title: 'PR #418 approved by Lin', time: '14m', unread: true },
  { id: 'n3', icon: 'quota', title: 'Usage reached 80% quota', time: '1h', unread: true }
];

const SIMULATED_POOL = [
  { icon: 'spark', title: 'Agent workflow completed', time: 'now' },
  { icon: 'review', title: 'New comment on Design Spec', time: 'now' },
  { icon: 'deploy', title: 'Edge cache purged cleanly', time: 'now' }
];

const ICONS = {
  deploy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  review: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/></svg>`,
  quota: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  spark: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>`
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 356px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }

    .wrap {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 9px;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Top Bell Anchor Strip */
    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px;
    }

    .sim-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid var(--pg-notif-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-notif-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #F5F4F0 100%));
      color: var(--pg-c-muted, #737373);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 500;
      box-shadow: inset 0 1px 0 var(--pg-notif-spec, rgba(255, 255, 255, 0.94)),
        0 1px 2px rgba(23, 23, 23, 0.05);
      cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sim-btn:hover {
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .sim-btn:active {
      transform: scale(0.95);
    }

    .bell-btn {
      position: relative;
      appearance: none;
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid var(--pg-notif-border, rgba(23, 23, 23, 0.1));
      background: var(--pg-notif-btn-bg, linear-gradient(180deg, #FFFFFF 0%, #F5F4F0 100%));
      color: var(--pg-c-ink, #171717);
      display: grid;
      place-items: center;
      box-shadow:
        inset 0 1px 0 var(--pg-notif-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-notif-btn-shadow, 0 2px 6px rgba(23, 23, 23, 0.07), 0 1px 2px rgba(23, 23, 23, 0.04));
      cursor: pointer;
      transition: border-color 150ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .bell-btn:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.2));
    }

    .bell-btn:active {
      transform: scale(0.93);
    }

    .bell-ico {
      display: inline-flex;
      transform-origin: top center;
    }

    .bell-btn.is-ringing .bell-ico {
      animation: bell-swing 520ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes bell-swing {
      0%   { transform: rotate(0deg); }
      18%  { transform: rotate(16deg); }
      38%  { transform: rotate(-13deg); }
      58%  { transform: rotate(8deg); }
      78%  { transform: rotate(-4deg); }
      100% { transform: rotate(0deg); }
    }

    .bell-dot {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #FF6B4A;
      box-shadow: 0 0 0 2px var(--pg-notif-dot-ring, #FFFFFF);
      transform: scale(1);
      opacity: 1;
      transition: transform 240ms cubic-bezier(0.34, 1.44, 0.64, 1), opacity 180ms ease;
    }

    .bell-dot.is-cleared {
      transform: scale(0);
      opacity: 0;
    }

    /* Popover Panel */
    .panel {
      border-radius: 16px;
      background: var(--pg-notif-bg, linear-gradient(180deg, #FFFFFF 0%, #F9F8F5 100%));
      border: 1px solid var(--pg-notif-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-notif-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-notif-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-notif-shadow, 0 2px 6px rgba(23, 23, 23, 0.05), 0 16px 32px -8px rgba(23, 23, 23, 0.11));
      overflow: hidden;
    }

    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      border-bottom: 1px solid var(--pg-c-border, rgba(23, 23, 23, 0.075));
    }

    .seg {
      position: relative;
      display: inline-grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      padding: 2px;
      height: 26px;
      border-radius: 999px;
      background: var(--pg-notif-well, #EFECE6);
      border: 1px solid var(--pg-c-border, rgba(23, 23, 23, 0.06));
    }

    .seg-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: calc(50% - 2px);
      height: calc(100% - 4px);
      border-radius: 999px;
      background: var(--pg-notif-thumb, #FFFFFF);
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.1);
      transform: translateX(0%);
      transition: transform 220ms cubic-bezier(0.34, 1.32, 0.64, 1);
      pointer-events: none;
    }

    .seg[data-active="unread"] .seg-thumb {
      transform: translateX(100%);
    }

    .seg-btn {
      position: relative;
      z-index: 1;
      appearance: none;
      border: 0;
      background: transparent;
      height: 20px;
      padding: 0 9px;
      border-radius: 999px;
      font: inherit;
      font-size: 11px;
      font-weight: 500;
      color: var(--pg-c-muted, #737373);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      cursor: pointer;
      white-space: nowrap;
      transition: color 150ms ease;
    }

    .seg-btn.is-active {
      color: var(--pg-c-ink, #171717);
      font-weight: 600;
    }

    .unread-badge {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-variant-numeric: tabular-nums;
      opacity: 0.72;
    }

    .mark-btn {
      appearance: none;
      border: 0;
      background: transparent;
      padding: 3px 6px;
      border-radius: 6px;
      font: inherit;
      font-size: 11px;
      font-weight: 500;
      color: var(--pg-c-muted, #737373);
      cursor: pointer;
      white-space: nowrap;
      transition: color 150ms ease, background-color 150ms ease, opacity 150ms ease;
    }

    .mark-btn:not(:disabled):hover {
      color: #FF6B4A;
      background: var(--pg-notif-row-hover, rgba(23, 23, 23, 0.04));
    }

    .mark-btn:disabled {
      opacity: 0.42;
      cursor: default;
    }

    /* Feed List */
    .feed {
      display: flex;
      flex-direction: column;
      padding: 5px;
      gap: 2px;
    }

    .item {
      appearance: none;
      width: 100%;
      border: 0;
      border-radius: 10px;
      padding: 8px 9px;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      font: inherit;
      text-align: left;
      display: flex;
      align-items: center;
      gap: 9px;
      cursor: pointer;
      transition: background-color 150ms ease;
    }

    .wrap[data-density="compact"] .item {
      padding: 6px 8px;
    }

    .item:hover {
      background: var(--pg-notif-row-hover, rgba(23, 23, 23, 0.045));
    }

    .item.is-entering {
      animation: notif-slide-in 300ms cubic-bezier(0.22, 1.18, 0.36, 1) both;
    }

    @keyframes notif-slide-in {
      from {
        opacity: 0;
        transform: translateY(-10px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .ico-well {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--pg-notif-well, #F2F0EB);
      border: 1px solid var(--pg-c-border, rgba(23, 23, 23, 0.07));
      color: var(--pg-c-ink, #171717);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .item-body {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .item-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item[data-unread="false"] .item-title {
      color: var(--pg-c-muted, #737373);
      font-weight: 450;
    }

    .item-time {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-muted, #737373);
      opacity: 0.78;
      flex-shrink: 0;
    }

    .unread-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: #FF6B4A;
      box-shadow: 0 0 6px rgba(255, 107, 74, 0.55);
      flex-shrink: 0;
      transform: scale(1);
      opacity: 1;
      transition: transform 220ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 180ms ease;
    }

    .unread-dot.is-clearing,
    .item[data-unread="false"] .unread-dot {
      transform: scale(0);
      opacity: 0;
    }

    .empty-msg {
      padding: 20px 12px;
      text-align: center;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      color: var(--pg-c-muted, #737373);
    }

    @media (prefers-reduced-motion: reduce) {
      .bell-btn.is-ringing .bell-ico,
      .item.is-entering {
        animation: none;
      }
      .seg-thumb,
      .unread-dot,
      .bell-dot {
        transition: opacity 100ms ease;
      }
    }
  </style>

  <div class="wrap" data-el="wrap" data-density="cozy">
    <div class="top-bar">
      <button type="button" class="sim-btn" data-el="sim-btn">
        <span aria-hidden="true">+</span>
        <span>Simulate new</span>
      </button>

      <button type="button" class="bell-btn" data-el="bell-btn" aria-label="Notifications">
        <span class="bell-ico" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </span>
        <span class="bell-dot" data-el="bell-dot" aria-hidden="true"></span>
      </button>
    </div>

    <div class="panel" role="region" aria-label="Notification feed">
      <div class="panel-head">
        <div class="seg" data-el="seg" data-active="all" role="tablist" aria-label="Filter notifications">
          <span class="seg-thumb" aria-hidden="true"></span>
          <button type="button" class="seg-btn is-active" data-tab="all" role="tab" aria-selected="true">All</button>
          <button type="button" class="seg-btn" data-tab="unread" role="tab" aria-selected="false">
            <span>Unread</span>
            <span class="unread-badge" data-el="unread-badge">3</span>
          </button>
        </div>

        <button type="button" class="mark-btn" data-el="mark-btn">Mark all read</button>
      </div>

      <div class="feed" data-el="feed"></div>
    </div>
  </div>
`;

export class PgTactileNotificationFeed extends HTMLElement {
  static observedAttributes = ['unread-count', 'default-tab', 'density'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._wrap = this.shadowRoot.querySelector('[data-el="wrap"]');
    this._bellBtn = this.shadowRoot.querySelector('[data-el="bell-btn"]');
    this._bellDot = this.shadowRoot.querySelector('[data-el="bell-dot"]');
    this._simBtn = this.shadowRoot.querySelector('[data-el="sim-btn"]');
    this._seg = this.shadowRoot.querySelector('[data-el="seg"]');
    this._unreadBadge = this.shadowRoot.querySelector('[data-el="unread-badge"]');
    this._markBtn = this.shadowRoot.querySelector('[data-el="mark-btn"]');
    this._feed = this.shadowRoot.querySelector('[data-el="feed"]');

    this._items = [];
    this._activeTab = 'all';
    this._simCursor = 0;
    this._seq = 10;
    this._timers = new Set();

    this._onBellClick = this._onBellClick.bind(this);
    this._onSimClick = this._onSimClick.bind(this);
    this._onMarkAll = this._onMarkAll.bind(this);
  }

  connectedCallback() {
    this._initItemsFromAttr();
    this._syncAttributes(true);

    this._bellBtn.addEventListener('click', this._onBellClick);
    this._simBtn.addEventListener('click', this._onSimClick);
    this._markBtn.addEventListener('click', this._onMarkAll);

    for (const btn of this._seg.querySelectorAll('[data-tab]')) {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        this._setTab(btn.dataset.tab === 'unread' ? 'unread' : 'all');
      });
    }
  }

  disconnectedCallback() {
    this._bellBtn.removeEventListener('click', this._onBellClick);
    this._simBtn.removeEventListener('click', this._onSimClick);
    this._markBtn.removeEventListener('click', this._onMarkAll);
    this._clearTimers();
  }

  attributeChangedCallback(name) {
    if (name === 'unread-count') {
      this._initItemsFromAttr();
    }
    this._syncAttributes(name === 'default-tab');
  }

  reset() {
    this._clearTimers();
    this._initItemsFromAttr();
    this._activeTab = (this.getAttribute('default-tab') || 'All') === 'Unread' ? 'unread' : 'all';
    this._render();
  }

  simulateNew() {
    this._ringBell();
    const tpl = SIMULATED_POOL[this._simCursor % SIMULATED_POOL.length];
    this._simCursor += 1;
    this._seq += 1;
    const fresh = {
      id: `sim-${this._seq}`,
      icon: tpl.icon,
      title: tpl.title,
      time: tpl.time,
      unread: true,
      entering: true
    };
    this._items = [fresh, ...this._items].slice(0, 3);
    this._render();

    const t = setTimeout(() => {
      fresh.entering = false;
      this._timers.delete(t);
    }, 340);
    this._timers.add(t);

    this.dispatchEvent(new CustomEvent('pg-notif-new', {
      bubbles: true,
      composed: true,
      detail: { id: fresh.id, title: fresh.title, unreadCount: this._unreadCount() }
    }));
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
  }

  _initItemsFromAttr() {
    const raw = Number(this.getAttribute('unread-count'));
    const count = Number.isFinite(raw) ? Math.max(0, Math.min(3, raw)) : 3;
    this._items = INITIAL_NOTIFS.map((item, idx) => ({
      ...item,
      unread: idx < count,
      entering: false
    }));
  }

  _syncAttributes(syncTab = false) {
    const density = (this.getAttribute('density') || 'Cozy') === 'Compact' ? 'compact' : 'cozy';
    this._wrap.dataset.density = density;
    if (syncTab) {
      this._activeTab = (this.getAttribute('default-tab') || 'All') === 'Unread' ? 'unread' : 'all';
    }
    this._render();
  }

  _unreadCount() {
    return this._items.filter((x) => x.unread).length;
  }

  _setTab(tab) {
    this._activeTab = tab;
    this._render();
  }

  _ringBell() {
    this._bellBtn.classList.remove('is-ringing');
    void this._bellBtn.offsetWidth;
    this._bellBtn.classList.add('is-ringing');
    const t = setTimeout(() => {
      this._bellBtn.classList.remove('is-ringing');
      this._timers.delete(t);
    }, 540);
    this._timers.add(t);
  }

  _onBellClick(event) {
    event.stopPropagation();
    this._ringBell();
  }

  _onSimClick(event) {
    event.stopPropagation();
    this.simulateNew();
  }

  _onMarkAll(event) {
    event.stopPropagation();
    const unreadRows = [...this._feed.querySelectorAll('.item[data-unread="true"]')];
    const hasUnread = this._unreadCount() > 0;
    if (!hasUnread) return;

    this._clearTimers();

    unreadRows.forEach((row, idx) => {
      const dot = row.querySelector('.unread-dot');
      const t = setTimeout(() => {
        if (dot) dot.classList.add('is-clearing');
        this._timers.delete(t);
      }, idx * 60);
      this._timers.add(t);
    });

    const totalDelay = Math.max(1, unreadRows.length) * 60 + 180;
    const finish = setTimeout(() => {
      for (const item of this._items) item.unread = false;
      this._render();
      this._timers.delete(finish);
      this.dispatchEvent(new CustomEvent('pg-notif-clear', {
        bubbles: true,
        composed: true,
        detail: { unreadCount: 0 }
      }));
    }, totalDelay);
    this._timers.add(finish);
  }

  _render() {
    const unread = this._unreadCount();
    this._bellDot.classList.toggle('is-cleared', unread === 0);
    this._unreadBadge.textContent = String(unread);
    this._markBtn.disabled = unread === 0;

    this._seg.dataset.active = this._activeTab;
    for (const btn of this._seg.querySelectorAll('[data-tab]')) {
      const active = btn.dataset.tab === this._activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }

    const list = this._activeTab === 'unread'
      ? this._items.filter((x) => x.unread)
      : this._items;

    this._feed.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-msg';
      empty.textContent = 'All caught up';
      this._feed.append(empty);
      return;
    }

    for (const item of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = item.entering ? 'item is-entering' : 'item';
      btn.dataset.unread = String(item.unread);
      btn.innerHTML = `
        <span class="ico-well" aria-hidden="true">${ICONS[item.icon] || ICONS.spark}</span>
        <span class="item-body">
          <span class="item-title"></span>
          <span class="item-time"></span>
        </span>
        <span class="unread-dot" aria-hidden="true"></span>
      `;
      btn.querySelector('.item-title').textContent = item.title;
      btn.querySelector('.item-time').textContent = item.time;

      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (item.unread) {
          item.unread = false;
          this._render();
          this.dispatchEvent(new CustomEvent('pg-notif-read', {
            bubbles: true,
            composed: true,
            detail: { id: item.id, unreadCount: this._unreadCount() }
          }));
        }
      });

      this._feed.append(btn);
    }
  }
}

if (!customElements.get('pg-tactile-notification-feed')) {
  customElements.define('pg-tactile-notification-feed', PgTactileNotificationFeed);
}
