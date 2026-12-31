const PRESETS = {
  Share: {
    trigger: 'Share & Export',
    sheetTitle: 'Share Canvas',
    actions: [
      { id: 'copy', label: 'Copy Link', done: 'Link copied', icon: '<path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.5-1.5"/>' },
      { id: 'png', label: 'Export PNG', done: 'PNG exported', icon: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>' },
      { id: 'team', label: 'Share Team', done: 'Sent to team', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' }
    ]
  },
  Filter: {
    trigger: 'Filter Results',
    sheetTitle: 'Sort & Filter',
    actions: [
      { id: 'recent', label: 'Recent First', done: 'Sorted recent', icon: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>' },
      { id: 'verified', label: 'Verified Only', done: 'Filter active', icon: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><polyline points="9 12 11 14 15 10"/>' },
      { id: 'compact', label: 'Compact Grid', done: 'Compact on', icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' }
    ]
  }
};

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 264px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #171717);
      --spring-dur: 390ms;
      --spring-ease: cubic-bezier(0.34, 1.24, 0.64, 1);

      /* Light Mini Viewport & Ceramic Sheet Defaults */
      --phone-bg: var(--pg-sheet-phone-bg, #E9E7E1);
      --phone-border: var(--pg-sheet-phone-border, rgba(23, 23, 23, 0.14));
      --phone-shadow: var(--pg-sheet-phone-shadow, 0 2px 4px rgba(23, 23, 23, 0.06), 0 14px 28px -8px rgba(23, 23, 23, 0.14));
      --page-bg: var(--pg-sheet-page-bg, linear-gradient(180deg, #FFFFFF 0%, #F7F6F2 100%));
      --sheet-bg: var(--pg-sheet-bg, linear-gradient(180deg, #FFFFFF 0%, #F8F7F4 100%));
      --sheet-border: var(--pg-sheet-border, rgba(23, 23, 23, 0.1));
      --sheet-spec: var(--pg-sheet-spec, rgba(255, 255, 255, 0.98));
      --sheet-shadow: var(--pg-sheet-shadow, 0 -8px 24px rgba(23, 23, 23, 0.14));
      --row-hover: var(--pg-sheet-row-hover, rgba(23, 23, 23, 0.045));
      --row-sep: var(--pg-c-border, rgba(23, 23, 23, 0.075));
      --handle-bg: var(--pg-sheet-handle, rgba(23, 23, 23, 0.2));
      --scrim-bg: var(--pg-sheet-scrim, rgba(20, 19, 18, 0.34));
      --well-bg: var(--pg-sheet-well, #EFECE6);
      --btn-bg: var(--pg-c-btn-bg, #171717);
      --btn-fg: var(--pg-c-btn-fg, #FAFAF8);

      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
      --accent: #FF6B4A;
      --emerald: var(--pg-c-emerald, #059669);
    }

    :host([hidden]) { display: none !important; }
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    /* Minimal Hairline Mobile Viewport Frame */
    .viewport {
      position: relative;
      width: 100%;
      height: 198px;
      border-radius: 22px;
      background: var(--phone-bg);
      border: 1px solid var(--phone-border);
      box-shadow: var(--phone-shadow);
      overflow: hidden;
      user-select: none;
      touch-action: none;
    }

    .viewport[data-damping="Soft"] {
      --spring-dur: 520ms;
      --spring-ease: cubic-bezier(0.22, 1.08, 0.36, 1);
    }

    /* ---------- Underlying Mini App Page (iOS Scale Recede) ---------- */
    .app-page {
      position: absolute;
      inset: 0;
      padding: 10px 14px 14px;
      background: var(--page-bg);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transform-origin: center top;
      border-radius: 21px;
      will-change: transform, border-radius;
      transition:
        transform var(--spring-dur) var(--spring-ease),
        border-radius var(--spring-dur) ease;
    }

    .viewport[data-open="true"][data-depth="true"] .app-page {
      transform: scale(0.94) translateY(4px);
      border-radius: 14px;
    }

    .viewport[data-dragging="true"] .app-page,
    .viewport[data-dragging="true"] .scrim,
    .viewport[data-dragging="true"] .sheet {
      transition: none !important;
    }

    .status-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      color: var(--muted);
    }

    .status-dots {
      display: inline-flex;
      gap: 3px;
    }

    .status-dots span {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.5;
    }

    .page-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      text-align: center;
      padding-bottom: 10px;
    }

    .page-preview-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--well-bg);
      font-size: 10.5px;
      font-weight: 550;
      color: var(--muted);
    }

    .page-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
    }

    .open-btn {
      appearance: none;
      height: 32px;
      padding: 0 14px;
      border-radius: 999px;
      border: 0;
      background: var(--btn-bg);
      color: var(--btn-fg);
      font: inherit;
      font-size: 11.5px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
      transition: transform 120ms ease, opacity 150ms ease;
    }

    .open-btn:active {
      transform: scale(0.95);
    }

    /* ---------- Soft Scrim Overlay ---------- */
    .scrim {
      position: absolute;
      inset: 0;
      z-index: 2;
      background: var(--scrim-bg);
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--spring-dur) ease;
    }

    .viewport[data-open="true"] .scrim {
      opacity: 1;
      pointer-events: auto;
    }

    /* ---------- Spring Bottom Sheet ---------- */
    .sheet {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 4;
      border-radius: 18px 18px 0 0;
      background: var(--sheet-bg);
      border-top: 1px solid var(--sheet-border);
      box-shadow:
        inset 0 1px 0 var(--sheet-spec),
        var(--sheet-shadow);
      transform: translateY(105%);
      will-change: transform;
      transition: transform var(--spring-dur) var(--spring-ease);
    }

    .viewport[data-open="true"] .sheet {
      transform: translateY(0%);
    }

    /* Draggable Grab Handle Zone */
    .handle-zone {
      padding: 8px 14px 6px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      cursor: grab;
      touch-action: none;
    }

    .handle-zone:active {
      cursor: grabbing;
    }

    .grab-pill {
      width: 34px;
      height: 4px;
      border-radius: 999px;
      background: var(--handle-bg);
    }

    .sheet-title {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: var(--muted);
    }

    .actions {
      display: flex;
      flex-direction: column;
      padding: 0 8px 9px;
      gap: 2px;
    }

    .act-btn {
      appearance: none;
      width: 100%;
      height: 31px;
      padding: 0 9px;
      border-radius: 9px;
      border: 0;
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: 11.5px;
      font-weight: 550;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      transition: background-color 140ms ease, transform 110ms ease, color 160ms ease;
    }

    .act-btn:hover {
      background: var(--row-hover);
    }

    .act-btn:active {
      transform: scale(0.97);
    }

    .act-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .act-icon {
      color: var(--muted);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .act-btn[data-done="true"] .act-icon,
    .act-btn[data-done="true"] .act-status {
      color: var(--emerald);
    }

    .act-status {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      color: var(--muted);
      opacity: 0.75;
    }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      .app-page,
      .scrim,
      .sheet {
        transition: none !important;
      }
    }
  </style>

  <div class="viewport" data-el="viewport" data-open="true" data-depth="true" data-damping="Snappy" data-dragging="false">
    <div class="app-page" data-el="page">
      <div class="status-bar" aria-hidden="true">
        <span>9:41</span>
        <span class="status-dots"><span></span><span></span><span></span></span>
      </div>

      <div class="page-center">
        <span class="page-preview-pill">
          <span class="page-dot" aria-hidden="true"></span>
          <span>Canvas v2.4</span>
        </span>
        <button type="button" class="open-btn" data-el="open-btn">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
            <polyline points="16 6 12 2 8 6"/>
            <line x1="12" y1="2" x2="12" y2="15"/>
          </svg>
          <span data-el="trigger-label">Share &amp; Export</span>
        </button>
      </div>
    </div>

    <div class="scrim trigger" data-el="scrim" aria-hidden="true"></div>

    <div class="sheet" data-el="sheet" role="dialog" aria-label="Bottom action sheet">
      <div class="handle-zone trigger" data-el="handle" aria-label="Drag down to close">
        <span class="grab-pill" aria-hidden="true"></span>
        <span class="sheet-title" data-el="sheet-title">Share Canvas</span>
      </div>
      <div class="actions" data-el="actions"></div>
    </div>
  </div>
`;

export class PgSpringBottomSheet extends HTMLElement {
  static observedAttributes = ['open', 'depth-scale', 'damping', 'preset'];

  #els = {};
  #bound = false;
  #open = true;
  #depthScale = true;
  #preset = 'Share';
  #dragging = false;
  #startY = 0;
  #dragY = 0;
  #feedbackTimers = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this.#els = {
        viewport: q('[data-el="viewport"]'),
        page: q('[data-el="page"]'),
        scrim: q('[data-el="scrim"]'),
        sheet: q('[data-el="sheet"]'),
        handle: q('[data-el="handle"]'),
        openBtn: q('[data-el="open-btn"]'),
        triggerLabel: q('[data-el="trigger-label"]'),
        sheetTitle: q('[data-el="sheet-title"]'),
        actions: q('[data-el="actions"]')
      };
      this.#wireEvents();
      this.#bound = true;
    }
    this.#syncFromAttributes();
  }

  disconnectedCallback() {
    for (const id of this.#feedbackTimers) clearTimeout(id);
    this.#feedbackTimers = [];
  }

  attributeChangedCallback() {
    if (this.#bound) this.#syncFromAttributes();
  }

  reset() {
    this.#syncFromAttributes();
  }

  setOpen(nextOpen) {
    this.#open = Boolean(nextOpen);
    this.#clearInlineDrag();
    this.#els.viewport.dataset.open = String(this.#open);
    this.dispatchEvent(new CustomEvent('pg-sheet-toggle', {
      detail: { open: this.#open, preset: this.#preset },
      bubbles: true,
      composed: true
    }));
  }

  #wireEvents() {
    this.#els.openBtn.addEventListener('click', () => this.setOpen(true));
    this.#els.scrim.addEventListener('click', () => this.setOpen(false));

    const handle = this.#els.handle;
    handle.addEventListener('pointerdown', (event) => {
      if (!this.#open) return;
      event.preventDefault();
      this.#dragging = true;
      this.#startY = event.clientY;
      this.#dragY = 0;
      this.#els.viewport.dataset.dragging = 'true';
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic event capture errors
      }
    });

    handle.addEventListener('pointermove', (event) => {
      if (!this.#dragging) return;
      const rawDy = event.clientY - this.#startY;
      // Rubber-band resistance when pulling upward; 1:1 follow downward
      const dy = rawDy < 0 ? rawDy * 0.16 : Math.min(150, rawDy);
      this.#dragY = dy;
      this.#els.sheet.style.transform = `translateY(${dy.toFixed(1)}px)`;

      const progress = Math.max(0, Math.min(1, dy / 130));
      this.#els.scrim.style.opacity = String((1 - progress).toFixed(2));
      if (this.#depthScale) {
        const scale = 0.94 + 0.06 * progress;
        const ty = 4 * (1 - progress);
        this.#els.page.style.transform = `scale(${scale.toFixed(3)}) translateY(${ty.toFixed(1)}px)`;
      }
    });

    const finishDrag = (event) => {
      if (!this.#dragging) return;
      this.#dragging = false;
      this.#els.viewport.dataset.dragging = 'false';
      try {
        handle.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if not captured
      }
      const shouldClose = this.#dragY >= 40;
      this.#clearInlineDrag();
      this.setOpen(!shouldClose);
    };

    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);
  }

  #clearInlineDrag() {
    this.#els.sheet.style.transform = '';
    this.#els.scrim.style.opacity = '';
    this.#els.page.style.transform = '';
  }

  #renderActions() {
    const cfg = PRESETS[this.#preset] || PRESETS.Share;
    this.#els.triggerLabel.textContent = cfg.trigger;
    this.#els.sheetTitle.textContent = cfg.sheetTitle;
    this.#els.actions.innerHTML = '';

    cfg.actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'act-btn';
      btn.dataset.done = 'false';
      btn.innerHTML = `
        <span class="act-left">
          <span class="act-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${act.icon}</svg>
          </span>
          <span>${act.label}</span>
        </span>
        <span class="act-status">›</span>
      `;
      btn.addEventListener('click', () => {
        btn.dataset.done = 'true';
        btn.querySelector('.act-status').textContent = act.done;
        this.dispatchEvent(new CustomEvent('pg-sheet-action', {
          detail: { action: act.id, label: act.label },
          bubbles: true,
          composed: true
        }));
        const tid = setTimeout(() => {
          btn.dataset.done = 'false';
          const st = btn.querySelector('.act-status');
          if (st) st.textContent = '›';
        }, 1200);
        this.#feedbackTimers.push(tid);
      });
      this.#els.actions.append(btn);
    });
  }

  #syncFromAttributes() {
    this.#open = this.getAttribute('open') !== 'false';
    this.#depthScale = this.getAttribute('depth-scale') !== 'false';
    const damping = this.getAttribute('damping') === 'Soft' ? 'Soft' : 'Snappy';
    const rawPreset = this.getAttribute('preset');
    this.#preset = PRESETS[rawPreset] ? rawPreset : 'Share';

    this.#clearInlineDrag();
    this.#els.viewport.dataset.open = String(this.#open);
    this.#els.viewport.dataset.depth = String(this.#depthScale);
    this.#els.viewport.dataset.damping = damping;
    this.#renderActions();
  }
}

if (!customElements.get('pg-spring-bottom-sheet')) {
  customElements.define('pg-spring-bottom-sheet', PgSpringBottomSheet);
}
