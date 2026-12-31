const DEFAULT_ITEMS = [
  { id: 'foil', title: 'Ship 3D foil pass', tag: 'UI' },
  { id: 'spring', title: 'Tune spring physics', tag: 'MOTION' },
  { id: 'contrast', title: 'Audit dark contrast', tag: 'A11Y' },
  { id: 'manifest', title: 'Publish v1 manifest', tag: 'CORE' }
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
      max-width: 360px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      -webkit-font-smoothing: antialiased;
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }

    .deck {
      width: 100%;
      border-radius: 18px;
      padding: 14px 14px 14px;
      box-sizing: border-box;
      background: var(--pg-dnd-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F2 100%));
      border: 1px solid var(--pg-dnd-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-dnd-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-dnd-bevel, rgba(23, 23, 23, 0.04)),
        var(--pg-dnd-shadow, 0 2px 6px rgba(23, 23, 23, 0.045), 0 14px 28px -8px rgba(23, 23, 23, 0.09));
      user-select: none;
      -webkit-user-select: none;
    }

    .deck[data-accent="amber"] {
      --acc: #FF6B4A;
      --acc-ring: rgba(255, 107, 74, 0.16);
      --acc-border: rgba(255, 107, 74, 0.85);
    }

    .deck[data-accent="emerald"] {
      --acc: #10B981;
      --acc-ring: rgba(16, 185, 129, 0.16);
      --acc-border: rgba(16, 185, 129, 0.85);
    }

    .deck[data-accent="ink"] {
      --acc: var(--pg-c-ink, #171717);
      --acc-ring: var(--pg-dnd-ink-ring, rgba(23, 23, 23, 0.1));
      --acc-border: var(--pg-dnd-ink-border, rgba(23, 23, 23, 0.65));
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px 10px;
    }

    .head-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .head-title {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--pg-c-muted, #737373);
    }

    .head-hint {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      color: var(--pg-c-muted, #737373);
      opacity: 0.68;
    }

    .shuffle-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 24px;
      padding: 0 8px;
      border-radius: 999px;
      border: 1px solid var(--pg-dnd-row-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-dnd-row-bg, #FFFFFF);
      color: var(--pg-c-muted, #737373);
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      font-weight: 500;
      cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .shuffle-btn:hover {
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .shuffle-btn:active {
      transform: scale(0.94);
    }

    .list {
      position: relative;
      width: 100%;
      transition: height 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .drag-row {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: var(--row-h, 44px);
      padding: 0 11px 0 9px;
      box-sizing: border-box;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 9px;
      background: var(--pg-dnd-row-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-dnd-row-border, rgba(23, 23, 23, 0.085));
      box-shadow:
        inset 0 1px 0 var(--pg-dnd-row-spec, rgba(255, 255, 255, 0.92)),
        0 1px 2px var(--pg-dnd-row-shadow, rgba(23, 23, 23, 0.04));
      cursor: grab;
      touch-action: none;
      will-change: transform;
      transition:
        transform 260ms cubic-bezier(0.34, 1.32, 0.64, 1),
        box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 160ms ease;
    }

    .drag-row:hover {
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.16));
    }

    .drag-row.is-dragging {
      z-index: 10;
      cursor: grabbing;
      border-color: var(--acc-border);
      background: var(--pg-dnd-drag-bg, #FFFFFF);
      box-shadow:
        0 0 0 3px var(--acc-ring),
        0 10px 24px -6px var(--pg-dnd-lift-shadow, rgba(23, 23, 23, 0.18)),
        0 3px 8px var(--pg-dnd-lift-shadow-sm, rgba(23, 23, 23, 0.08));
      transition:
        box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .drag-row.is-settling {
      z-index: 6;
    }

    .grip {
      width: 14px;
      height: 16px;
      display: grid;
      place-items: center;
      color: var(--pg-c-muted, #737373);
      opacity: 0.56;
      flex-shrink: 0;
      transition: color 150ms ease, opacity 150ms ease;
    }

    .drag-row:hover .grip {
      opacity: 0.9;
    }

    .drag-row.is-dragging .grip {
      color: var(--acc);
      opacity: 1;
    }

    .idx {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--pg-c-muted, #737373);
      opacity: 0.72;
      min-width: 16px;
      flex-shrink: 0;
    }

    .deck[data-show-index="false"] .idx {
      display: none;
    }

    .title {
      flex: 1 1 auto;
      min-width: 0;
      font-size: 12.5px;
      font-weight: 550;
      letter-spacing: -0.01em;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tag {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--pg-dnd-tag-bg, rgba(23, 23, 23, 0.055));
      color: var(--pg-c-muted, #737373);
      flex-shrink: 0;
    }

    .drag-row.is-dragging .tag {
      color: var(--acc);
      background: var(--acc-ring);
    }

    @media (prefers-reduced-motion: reduce) {
      .drag-row {
        transition: border-color 120ms ease, box-shadow 120ms ease;
      }
    }
  </style>

  <div class="deck" data-el="deck" data-accent="amber" data-show-index="true">
    <div class="head">
      <div class="head-left">
        <span class="head-title">PRIORITY QUEUE</span>
        <span class="head-hint">· DRAG</span>
      </div>
      <button type="button" class="shuffle-btn" data-el="shuffle-btn" aria-label="Shuffle list order">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="16 3 21 3 21 8"/>
          <line x1="4" y1="20" x2="21" y2="3"/>
          <polyline points="21 16 21 21 16 21"/>
          <line x1="15" y1="15" x2="21" y2="21"/>
          <line x1="4" y1="4" x2="9" y2="9"/>
        </svg>
        <span>Shuffle</span>
      </button>
    </div>
    <div class="list" data-el="list" role="list" aria-label="Reorderable task list"></div>
  </div>
`;

export class PgDragToReorderList extends HTMLElement {
  static observedAttributes = ['density', 'show-index', 'accent'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._deck = this.shadowRoot.querySelector('[data-el="deck"]');
    this._list = this.shadowRoot.querySelector('[data-el="list"]');
    this._shuffleBtn = this.shadowRoot.querySelector('[data-el="shuffle-btn"]');

    this._order = DEFAULT_ITEMS.map((item) => ({ ...item }));
    this._rowMap = new Map();
    this._drag = null;
    this._settleTimer = 0;

    this._onShuffleClick = this._onShuffleClick.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
  }

  connectedCallback() {
    this._buildRows();
    this._syncAttributes();
    this._shuffleBtn.addEventListener('click', this._onShuffleClick);
  }

  disconnectedCallback() {
    this._shuffleBtn.removeEventListener('click', this._onShuffleClick);
    this._cleanupDragListeners();
    if (this._settleTimer) {
      clearTimeout(this._settleTimer);
      this._settleTimer = 0;
    }
  }

  attributeChangedCallback() {
    this._syncAttributes();
  }

  reset() {
    this._cleanupDragListeners();
    this._drag = null;
    this._order = DEFAULT_ITEMS.map((item) => ({ ...item }));
    this._layoutRows();
  }

  shuffle() {
    if (this._order.length < 2) return;
    const prevIds = this._order.map((x) => x.id).join(',');
    let tries = 0;
    do {
      for (let i = this._order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this._order[i], this._order[j]] = [this._order[j], this._order[i]];
      }
      tries += 1;
    } while (this._order.map((x) => x.id).join(',') === prevIds && tries < 6);

    this._layoutRows();
    this._emitReorder('shuffle');
  }

  _metrics() {
    const compact = (this.getAttribute('density') || 'Cozy') === 'Compact';
    const rowH = compact ? 38 : 45;
    const gap = compact ? 6 : 8;
    return { rowH, gap, stride: rowH + gap };
  }

  _syncAttributes() {
    const accentRaw = this.getAttribute('accent') || 'Amber';
    this._deck.dataset.accent = ACCENT_MAP[accentRaw] || 'amber';

    const showIdxAttr = this.getAttribute('show-index');
    const showIndex = showIdxAttr !== 'false';
    this._deck.dataset.showIndex = showIndex ? 'true' : 'false';

    const { rowH } = this._metrics();
    this._list.style.setProperty('--row-h', `${rowH}px`);
    this._layoutRows();
  }

  _buildRows() {
    if (this._rowMap.size > 0) return;
    this._list.innerHTML = '';

    for (const item of this._order) {
      const row = document.createElement('div');
      row.className = 'drag-row';
      row.dataset.id = item.id;
      row.setAttribute('role', 'listitem');
      row.innerHTML = `
        <span class="grip" aria-hidden="true">
          <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
            <circle cx="2.5" cy="2.5" r="1.15"/>
            <circle cx="7.5" cy="2.5" r="1.15"/>
            <circle cx="2.5" cy="7" r="1.15"/>
            <circle cx="7.5" cy="7" r="1.15"/>
            <circle cx="2.5" cy="11.5" r="1.15"/>
            <circle cx="7.5" cy="11.5" r="1.15"/>
          </svg>
        </span>
        <span class="idx">01</span>
        <span class="title"></span>
        <span class="tag"></span>
      `;
      row.querySelector('.title').textContent = item.title;
      row.querySelector('.tag').textContent = item.tag;

      row.addEventListener('pointerdown', (e) => this._onRowPointerDown(e, item.id, row));
      this._rowMap.set(item.id, row);
      this._list.append(row);
    }
  }

  _layoutRows(skipId = null) {
    if (this._rowMap.size === 0) return;
    const { rowH, gap, stride } = this._metrics();
    const totalH = this._order.length * rowH + Math.max(0, this._order.length - 1) * gap;
    this._list.style.height = `${totalH}px`;

    this._order.forEach((item, index) => {
      const row = this._rowMap.get(item.id);
      if (!row) return;
      const idxEl = row.querySelector('.idx');
      if (idxEl) idxEl.textContent = String(index + 1).padStart(2, '0');
      if (item.id === skipId) return;
      row.style.transform = `translate3d(0, ${index * stride}px, 0)`;
    });
  }

  _onShuffleClick(event) {
    event.stopPropagation();
    this.shuffle();
  }

  _onRowPointerDown(event, id, row) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    event.stopPropagation();

    const startIndex = this._order.findIndex((item) => item.id === id);
    if (startIndex < 0) return;

    const { stride } = this._metrics();
    const rect = this._list.getBoundingClientRect();
    const naturalH = this._list.offsetHeight || rect.height || 1;
    const scaleY = rect.height > 0 ? rect.height / naturalH : 1;

    this._drag = {
      id,
      row,
      pointerId: event.pointerId,
      startY: event.clientY,
      originSlotY: startIndex * stride,
      currentY: startIndex * stride,
      scaleY,
      moved: false
    };

    row.classList.remove('is-settling');
    row.classList.add('is-dragging');
    row.style.transform = `translate3d(0, ${this._drag.originSlotY}px, 0) scale(1.02)`;

    try {
      row.setPointerCapture(event.pointerId);
    } catch {
      // Ignore capture errors
    }

    row.addEventListener('pointermove', this._onPointerMove);
    row.addEventListener('pointerup', this._onPointerUp);
    row.addEventListener('pointercancel', this._onPointerUp);
  }

  _onPointerMove(event) {
    if (!this._drag || event.pointerId !== this._drag.pointerId) return;
    const { stride, rowH, gap } = this._metrics();
    const maxY = (this._order.length - 1) * stride;
    const dy = (event.clientY - this._drag.startY) / (this._drag.scaleY || 1);
    const nextY = Math.max(-gap, Math.min(maxY + gap, this._drag.originSlotY + dy));
    this._drag.currentY = nextY;
    this._drag.row.style.transform = `translate3d(0, ${nextY.toFixed(1)}px, 0) scale(1.02)`;

    const curIdx = this._order.findIndex((item) => item.id === this._drag.id);
    const targetIdx = Math.max(0, Math.min(this._order.length - 1, Math.round((nextY + rowH * 0.02) / stride)));

    if (curIdx >= 0 && targetIdx !== curIdx) {
      const [item] = this._order.splice(curIdx, 1);
      this._order.splice(targetIdx, 0, item);
      this._drag.moved = true;
      this._layoutRows(this._drag.id);
    }
  }

  _onPointerUp(event) {
    if (!this._drag || event.pointerId !== this._drag.pointerId) return;
    const { row, pointerId, moved } = this._drag;
    this._cleanupDragListeners();

    try {
      if (row.hasPointerCapture(pointerId)) row.releasePointerCapture(pointerId);
    } catch {
      // Ignore capture release errors
    }

    row.classList.remove('is-dragging');
    row.classList.add('is-settling');
    this._drag = null;
    this._layoutRows();

    if (this._settleTimer) clearTimeout(this._settleTimer);
    this._settleTimer = setTimeout(() => {
      row.classList.remove('is-settling');
      this._settleTimer = 0;
    }, 280);

    if (moved) {
      this._emitReorder('drag');
    }
  }

  _cleanupDragListeners() {
    if (!this._drag) return;
    const { row } = this._drag;
    row.removeEventListener('pointermove', this._onPointerMove);
    row.removeEventListener('pointerup', this._onPointerUp);
    row.removeEventListener('pointercancel', this._onPointerUp);
  }

  _emitReorder(source) {
    this.dispatchEvent(new CustomEvent('pg-reorder', {
      bubbles: true,
      composed: true,
      detail: {
        source,
        order: this._order.map((item) => item.id)
      }
    }));
  }
}

if (!customElements.get('pg-drag-to-reorder-list')) {
  customElements.define('pg-drag-to-reorder-list', PgDragToReorderList);
}
