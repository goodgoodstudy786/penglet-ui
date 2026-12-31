const MEMBERS = [
  {
    initials: 'ML',
    name: 'Maya Lin',
    role: 'Product Design',
    status: 'Reviewing color tokens',
    online: 'active',
    theme: 'terracotta',
    svg: "<rect width='42' height='42' fill='#F3DFD2'/><circle cx='32' cy='10' r='14' fill='#FD6D20' fill-opacity='0.22'/><path d='M0 34Q21 20 42 32V42H0Z' fill='#E4B89D' fill-opacity='0.52'/>"
  },
  {
    initials: 'AK',
    name: 'Alex Kim',
    role: 'Design Systems',
    status: 'Refining spring curves',
    online: 'active',
    theme: 'sand',
    svg: "<rect width='42' height='42' fill='#EFE9DC'/><circle cx='10' cy='12' r='13' fill='#D4B483' fill-opacity='0.34'/><rect x='22' y='22' width='22' height='22' rx='8' fill='#C6A672' fill-opacity='0.32'/>"
  },
  {
    initials: 'SR',
    name: 'Sora Ren',
    role: 'iOS Engineer',
    status: 'Testing haptic detents',
    online: 'active',
    theme: 'mist',
    svg: "<rect width='42' height='42' fill='#E4E9ED'/><circle cx='31' cy='31' r='15' fill='#9EB1C2' fill-opacity='0.35'/><path d='M0 0H24L10 42H0Z' fill='#FFFFFF' fill-opacity='0.44'/>"
  },
  {
    initials: 'JD',
    name: 'Jules Dao',
    role: 'Creative Lead',
    status: 'In studio sync',
    online: 'busy',
    theme: 'charcoal',
    svg: "<rect width='42' height='42' fill='#282623'/><circle cx='32' cy='12' r='12' fill='#FD6D20' fill-opacity='0.28'/><circle cx='12' cy='34' r='13' fill='#FAF9F6' fill-opacity='0.08'/>"
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 304px;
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
      padding: 8px 0 6px;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .root {
      width: 288px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }

    /* Floating Mini Profile Card Above Stack */
    .card-slot {
      width: 100%;
      display: flex;
      justify-content: center;
      min-height: 62px;
      transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .root[data-show-card='false'] .card-slot {
      display: none;
    }

    .hover-card {
      position: relative;
      width: 220px;
      padding: 10px 12px;
      border-radius: 15px;
      background: var(--pg-ash-card-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-ash-card-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-ash-card-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-ash-card-shadow, 0 3px 8px rgba(23, 23, 23, 0.055), 0 16px 32px -12px rgba(23, 23, 23, 0.16));
      transform: translate3d(var(--card-x, 0px), 0, 0);
      transition:
        transform 220ms cubic-bezier(0.34, 1.38, 0.64, 1),
        background 200ms ease,
        border-color 200ms ease;
    }

    .caret {
      position: absolute;
      left: 50%;
      bottom: -5px;
      width: 9px;
      height: 9px;
      margin-left: -4.5px;
      border-right: 1px solid var(--pg-ash-card-border, rgba(23, 23, 23, 0.09));
      border-bottom: 1px solid var(--pg-ash-card-border, rgba(23, 23, 23, 0.09));
      background: var(--pg-ash-caret-bg, #FAF9F6);
      transform: translateX(var(--caret-x, 0px)) rotate(45deg);
      transition: transform 220ms cubic-bezier(0.34, 1.38, 0.64, 1), background 200ms ease;
      pointer-events: none;
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .card-body.is-swapping {
      animation: ash-swap 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes ash-swap {
      0% {
        opacity: 0.35;
        transform: translateY(2px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .card-top {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .presence-dot {
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      flex-shrink: 0;
      background: #16A34A;
      box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.16);
      transition: background 180ms ease, box-shadow 180ms ease;
    }

    .presence-dot[data-online='busy'] {
      background: #F59E0B;
      box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.18);
    }

    .member-line {
      font-size: 0.75rem;
      font-weight: 620;
      letter-spacing: -0.012em;
      color: var(--pg-c-ink, #171717);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .member-role {
      font-weight: 480;
      color: var(--pg-ash-muted, #7D7A73);
    }

    .status-line {
      padding-left: 12.5px;
      font-size: 0.6875rem;
      color: var(--pg-ash-status, #6D6A63);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Avatar Stack Row */
    .stack {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 6px 4px 2px;
    }

    .avatar-btn,
    .count-ring {
      position: relative;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      flex: 0 0 42px;
      margin-left: -10px;
      transition:
        margin-left 260ms cubic-bezier(0.34, 1.42, 0.64, 1),
        transform 220ms cubic-bezier(0.34, 1.52, 0.64, 1),
        box-shadow 200ms ease,
        border-color 200ms ease;
    }

    .avatar-btn:first-child {
      margin-left: 0;
    }

    .root[data-spread='true'] .avatar-btn:not(:first-child),
    .root[data-spread='true'] .count-ring,
    .stack:hover .avatar-btn:not(:first-child),
    .stack:hover .count-ring {
      margin-left: 5px;
    }

    .avatar-btn {
      appearance: none;
      padding: 0;
      border: 2.5px solid var(--pg-ash-ring, #FAF9F6);
      background: transparent;
      cursor: pointer;
      display: grid;
      place-items: center;
      box-shadow: var(--pg-ash-av-shadow, 0 2px 6px rgba(23, 23, 23, 0.12));
      z-index: 1;
    }

    .root[data-ring='accent'] .avatar-btn {
      border-color: var(--pg-ash-ring-accent, rgba(253, 109, 32, 0.34));
    }

    .avatar-btn[data-active='true'] {
      transform: translateY(-5px) scale(1.08);
      z-index: 5;
      border-color: var(--pg-ash-ring, #FAF9F6);
      box-shadow:
        0 0 0 2px #FD6D20,
        0 8px 18px -6px rgba(253, 109, 32, 0.36);
    }

    .avatar-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 3px;
      z-index: 6;
    }

    .avatar-clip {
      position: relative;
      display: grid;
      place-items: center;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
    }

    .avatar-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    .avatar-initials {
      position: relative;
      z-index: 1;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #1F1E1C;
    }

    .avatar-btn[data-theme='charcoal'] .avatar-initials {
      color: #FAF9F6;
    }

    /* End +6 Count Ring */
    .count-ring {
      display: grid;
      place-items: center;
      border: 2.5px solid var(--pg-ash-ring, #FAF9F6);
      background: var(--pg-ash-count-bg, linear-gradient(180deg, #F6F4EE 0%, #EAE7DF 100%));
      color: var(--pg-ash-count-fg, #4F4D47);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.71875rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      box-shadow:
        inset 0 1px 0 var(--pg-ash-count-spec, rgba(255, 255, 255, 0.85)),
        var(--pg-ash-av-shadow, 0 2px 6px rgba(23, 23, 23, 0.1));
      z-index: 0;
    }

    .root[data-ring='accent'] .count-ring {
      border-color: var(--pg-ash-ring-accent, rgba(253, 109, 32, 0.34));
    }

    @media (prefers-reduced-motion: reduce) {
      .hover-card,
      .caret,
      .avatar-btn,
      .count-ring,
      .card-slot {
        transition-duration: 0.01ms !important;
      }

      .card-body.is-swapping {
        animation: none !important;
      }

      .avatar-btn[data-active='true'] {
        transform: none;
      }
    }
  </style>

  <div class='stage'>
    <div class='root' data-spread='false' data-show-card='true' data-ring='ceramic'>
      <div class='card-slot'>
        <div class='hover-card' aria-live='polite'>
          <div class='card-body'>
            <div class='card-top'>
              <span class='presence-dot' data-online='active' aria-hidden='true'></span>
              <span class='member-line'>
                <span class='member-name'>Maya Lin</span>
                <span class='member-role'> · Product Design</span>
              </span>
            </div>
            <span class='status-line'>Reviewing color tokens</span>
          </div>
          <span class='caret' aria-hidden='true'></span>
        </div>
      </div>

      <div class='stack' role='group' aria-label='Team collaborators'></div>
    </div>
  </div>
`;

class PgAvatarStackHoverCard extends HTMLElement {
  static observedAttributes = ['active', 'spread', 'show-card', 'ring'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._root = this.shadowRoot.querySelector('.root');
    this._stack = this.shadowRoot.querySelector('.stack');
    this._card = this.shadowRoot.querySelector('.hover-card');
    this._cardBody = this.shadowRoot.querySelector('.card-body');
    this._presenceDot = this.shadowRoot.querySelector('.presence-dot');
    this._nameEl = this.shadowRoot.querySelector('.member-name');
    this._roleEl = this.shadowRoot.querySelector('.member-role');
    this._statusEl = this.shadowRoot.querySelector('.status-line');

    this._active = 0;
    this._spread = false;
    this._hoveredStack = false;
    this._showCard = true;
    this._ring = 'ceramic';
    this._swapTimer = null;

    this._buildStack();
    this._bindEvents();
  }

  _buildStack() {
    this._stack.innerHTML = '';
    this._avatarBtns = MEMBERS.map((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'avatar-btn';
      btn.dataset.index = String(idx);
      btn.dataset.theme = m.theme;
      btn.dataset.active = String(idx === this._active);
      btn.setAttribute('aria-pressed', String(idx === this._active));
      btn.setAttribute('aria-label', `${m.name}, ${m.role}`);
      btn.innerHTML =
        "<span class='avatar-clip'>" +
        `<svg class='avatar-bg' viewBox='0 0 42 42' aria-hidden='true'>${m.svg}</svg>` +
        `<span class='avatar-initials'>${m.initials}</span>` +
        '</span>';

      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse' && idx !== this._active) {
          this._setActive(idx, true, false);
        }
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._setActive(idx, true, true);
      });

      this._stack.appendChild(btn);
      return btn;
    });

    const count = document.createElement('span');
    count.className = 'count-ring';
    count.setAttribute('aria-label', '6 more collaborators');
    count.textContent = '+6';
    this._stack.appendChild(count);
  }

  _bindEvents() {
    this._stack.addEventListener('pointerenter', () => {
      this._hoveredStack = true;
      this._renderAlignment();
    });

    this._stack.addEventListener('pointerleave', () => {
      this._hoveredStack = false;
      this._renderAlignment();
    });
  }

  _triggerSwapAnim() {
    this._cardBody.classList.remove('is-swapping');
    void this._cardBody.offsetWidth;
    this._cardBody.classList.add('is-swapping');
    if (this._swapTimer) clearTimeout(this._swapTimer);
    this._swapTimer = setTimeout(() => {
      this._cardBody.classList.remove('is-swapping');
      this._swapTimer = null;
    }, 200);
  }

  _setActive(idx, animate, emit) {
    const clamped = Math.max(0, Math.min(MEMBERS.length - 1, Math.round(Number(idx)) || 0));
    const changed = clamped !== this._active;
    this._active = clamped;
    this._render();
    if (animate && changed) {
      this._triggerSwapAnim();
    }
    if (emit) {
      const m = MEMBERS[this._active];
      this.dispatchEvent(new CustomEvent('pg-avatar-select', {
        bubbles: true,
        composed: true,
        detail: { index: this._active, initials: m.initials, name: m.name, role: m.role }
      }));
    }
  }

  _renderAlignment() {
    const isExpanded = this._spread || this._hoveredStack;
    /* 5 circles (42px each): step is 32px stacked (-10px) or 47px spread (+5px) */
    const step = isExpanded ? 47 : 32;
    const avatarCenterX = (this._active - 2) * step;
    const cardX = Math.max(-34, Math.min(34, avatarCenterX * 0.45));
    const caretX = Math.max(-86, Math.min(86, avatarCenterX - cardX));

    this._card.style.setProperty('--card-x', `${cardX.toFixed(1)}px`);
    this._card.style.setProperty('--caret-x', `${caretX.toFixed(1)}px`);
  }

  _render() {
    const m = MEMBERS[this._active] || MEMBERS[0];
    this._root.dataset.spread = String(this._spread);
    this._root.dataset.showCard = String(this._showCard);
    this._root.dataset.ring = this._ring;

    this._presenceDot.dataset.online = m.online;
    this._nameEl.textContent = m.name;
    this._roleEl.textContent = ` · ${m.role}`;
    this._statusEl.textContent = m.status;

    this._avatarBtns.forEach((btn, idx) => {
      const isAct = idx === this._active;
      btn.dataset.active = String(isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });

    this._renderAlignment();
  }

  _syncFromAttrs(animate = false) {
    const prev = this._active;
    const rawActive = this.getAttribute('active');
    if (rawActive !== null) {
      this._active = Math.max(0, Math.min(MEMBERS.length - 1, Math.round(Number(rawActive)) || 0));
    }

    const rawSpread = this.getAttribute('spread');
    if (rawSpread !== null) {
      this._spread = rawSpread === '' || rawSpread === 'true';
    }

    const rawCard = this.getAttribute('show-card');
    if (rawCard !== null) {
      this._showCard = rawCard !== 'false';
    }

    const rawRing = this.getAttribute('ring');
    if (rawRing === 'ceramic' || rawRing === 'accent') {
      this._ring = rawRing;
    }

    this._render();
    if (animate && prev !== this._active) {
      this._triggerSwapAnim();
    }
  }

  connectedCallback() {
    this._syncFromAttrs(false);
  }

  disconnectedCallback() {
    if (this._swapTimer) {
      clearTimeout(this._swapTimer);
      this._swapTimer = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._syncFromAttrs(true);
  }

  reset() {
    if (this._swapTimer) {
      clearTimeout(this._swapTimer);
      this._swapTimer = null;
    }
    this._hoveredStack = false;
    const rawActive = this.getAttribute('active');
    this._active = rawActive !== null ? Math.max(0, Math.min(MEMBERS.length - 1, Math.round(Number(rawActive)) || 0)) : 0;
    const rawSpread = this.getAttribute('spread');
    this._spread = rawSpread === '' || rawSpread === 'true';
    const rawCard = this.getAttribute('show-card');
    this._showCard = rawCard !== 'false';
    const rawRing = this.getAttribute('ring');
    this._ring = rawRing === 'accent' ? 'accent' : 'ceramic';
    this._render();
  }
}

if (!customElements.get('pg-avatar-stack-hover-card')) {
  customElements.define('pg-avatar-stack-hover-card', PgAvatarStackHoverCard);
}
