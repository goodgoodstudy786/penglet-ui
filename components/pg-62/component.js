const PRESET_TAGS = [
  { label: 'Design', dot: '#FD6D20' },
  { label: 'iOS', dot: '#6B6862' },
  { label: 'Motion', dot: '#E07A38' },
  { label: 'React', dot: '#5B8A9A' },
  { label: 'Swift', dot: '#D95D39' },
  { label: 'Figma', dot: '#8B72A8' }
];

const DEFAULT_SELECTED = ['Design', 'iOS'];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 306px;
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
      padding: 8px 0;
      background: transparent;
    }

    .shell {
      width: 284px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: opacity 180ms ease;
    }

    .shell[data-disabled='true'] {
      opacity: 0.56;
    }

    /* Sculpted Ceramic / Outlined Tag Field */
    .field {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      min-height: 44px;
      padding: 6px 38px 6px 8px;
      border-radius: 16px;
      background: var(--pg-mst-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-mst-border, rgba(23, 23, 23, 0.095));
      box-shadow:
        inset 0 1px 0 var(--pg-mst-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-mst-bevel, rgba(23, 23, 23, 0.035)),
        var(--pg-mst-shadow, 0 2px 5px rgba(23, 23, 23, 0.045), 0 12px 26px -10px rgba(23, 23, 23, 0.13));
      cursor: text;
      transition:
        border-color 180ms ease,
        box-shadow 200ms ease,
        background 180ms ease;
    }

    .shell[data-variant='outlined'] .field {
      background: var(--pg-mst-outline-bg, rgba(255, 255, 255, 0.52));
      border: 1.5px solid var(--pg-mst-outline-border, rgba(23, 23, 23, 0.16));
      box-shadow: none;
    }

    .shell[data-disabled='false'] .field:focus-within {
      border-color: rgba(253, 109, 32, 0.58);
      box-shadow:
        inset 0 1px 0 var(--pg-mst-spec, rgba(255, 255, 255, 0.96)),
        0 0 0 3px var(--pg-mst-focus-ring, rgba(253, 109, 32, 0.15)),
        var(--pg-mst-shadow, 0 2px 5px rgba(23, 23, 23, 0.045), 0 12px 26px -10px rgba(23, 23, 23, 0.13));
    }

    .shell[data-variant='outlined'][data-disabled='false'] .field:focus-within {
      border-color: var(--pg-mst-outline-focus, #171819);
      box-shadow: 0 0 0 3px var(--pg-mst-outline-ring, rgba(23, 23, 23, 0.08));
    }

    .shell[data-disabled='true'] .field {
      cursor: not-allowed;
    }

    .field.is-shaking {
      animation: mst-shake 240ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }

    @keyframes mst-shake {
      0%, 100% { transform: translateX(0); }
      22% { transform: translateX(-4px); }
      48% { transform: translateX(3.5px); }
      74% { transform: translateX(-2px); }
    }

    /* Tag Capacity Monospace Indicator */
    .cap-badge {
      position: absolute;
      top: 12px;
      right: 9px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.625rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--pg-mst-muted, #949088);
      pointer-events: none;
      transition: color 160ms ease, transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .cap-badge[data-full='true'] {
      color: #FD6D20;
      transform: scale(1.06);
    }

    /* Selected Tag Pills */
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 26px;
      padding: 0 5px 0 8px;
      border-radius: 999px;
      background: var(--pg-mst-chip-bg, #F2F0EA);
      border: 1px solid var(--pg-mst-chip-border, rgba(23, 23, 23, 0.08));
      box-shadow: inset 0 1px 0 var(--pg-mst-chip-spec, rgba(255, 255, 255, 0.85));
      color: var(--pg-c-ink, #171717);
      font-size: 0.71875rem;
      font-weight: 580;
      letter-spacing: -0.01em;
      line-height: 1;
      max-width: 140px;
      transform-origin: center;
      transition:
        transform 180ms cubic-bezier(0.34, 1.48, 0.64, 1),
        opacity 160ms ease,
        background 150ms ease,
        border-color 150ms ease;
    }

    .chip.is-entering {
      animation: chip-in 220ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
    }

    @keyframes chip-in {
      0% {
        opacity: 0;
        transform: scale(0.74) translateY(3px);
      }
      100% {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .chip.is-leaving {
      opacity: 0;
      transform: scale(0.76);
      pointer-events: none;
    }

    .chip.is-dup {
      border-color: rgba(253, 109, 32, 0.65);
      transform: scale(1.06);
    }

    .chip-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--dot, #FD6D20);
    }

    .chip-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .chip-remove {
      appearance: none;
      width: 16px;
      height: 16px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--pg-mst-muted, #84817A);
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition:
        background 140ms ease,
        color 140ms ease,
        transform 150ms cubic-bezier(0.34, 1.5, 0.64, 1);
    }

    .chip-remove:hover:not(:disabled) {
      background: var(--pg-mst-remove-hover, rgba(23, 23, 23, 0.08));
      color: var(--pg-c-ink, #171717);
    }

    .chip-remove:active:not(:disabled) {
      transform: scale(0.84);
    }

    .chip-remove:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }

    .chip-remove:focus-visible,
    .sug-btn:focus-visible {
      outline: 2px solid #FD6D20;
      outline-offset: 1px;
    }

    /* Live Editable Cursor Zone */
    .tag-input {
      appearance: none;
      flex: 1 1 64px;
      min-width: 60px;
      height: 26px;
      padding: 0 2px;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      caret-color: #FD6D20;
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .tag-input::placeholder {
      color: var(--pg-mst-placeholder, #9A968E);
    }

    .tag-input:disabled {
      cursor: not-allowed;
    }

    /* Compact Candidate Suggestion Row */
    .suggestions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      padding: 0 2px;
      min-height: 24px;
      transition: opacity 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .shell[data-show-suggestions='false'] .suggestions {
      display: none;
    }

    .sug-btn {
      appearance: none;
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px dashed var(--pg-mst-sug-border, rgba(23, 23, 23, 0.14));
      background: var(--pg-mst-sug-bg, rgba(255, 255, 255, 0.66));
      color: var(--pg-mst-sug-fg, #5C5A54);
      font-family: inherit;
      font-size: 0.6875rem;
      font-weight: 560;
      letter-spacing: -0.005em;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      cursor: pointer;
      transition:
        background 150ms ease,
        border-color 150ms ease,
        color 150ms ease,
        transform 170ms cubic-bezier(0.34, 1.52, 0.64, 1),
        opacity 150ms ease;
    }

    .sug-btn.is-returning {
      animation: sug-pop 200ms cubic-bezier(0.34, 1.5, 0.64, 1) both;
    }

    @keyframes sug-pop {
      0% { opacity: 0; transform: scale(0.8); }
      100% { opacity: 1; transform: scale(1); }
    }

    .sug-btn:hover:not(:disabled) {
      border-style: solid;
      border-color: rgba(253, 109, 32, 0.45);
      background: var(--pg-mst-sug-hover, rgba(253, 109, 32, 0.08));
      color: var(--pg-mst-sug-hover-fg, #C9490B);
      transform: translateY(-1px);
    }

    .sug-btn:active:not(:disabled) {
      transform: scale(0.92);
    }

    .sug-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .sug-plus {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.75rem;
      line-height: 1;
      color: #FD6D20;
    }

    .sug-empty {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.65625rem;
      color: var(--pg-mst-muted, #949088);
    }

    @media (prefers-reduced-motion: reduce) {
      .field,
      .cap-badge,
      .chip,
      .chip-remove,
      .sug-btn,
      .suggestions {
        transition-duration: 0.01ms !important;
        animation: none !important;
      }
    }
  </style>

  <div class='stage'>
    <div class='shell' data-variant='ceramic' data-show-suggestions='true' data-disabled='false'>
      <div class='field trigger'>
        <input class='tag-input' type='text' placeholder='Add tag...' aria-label='Add tag' autocomplete='off' spellcheck='false'/>
        <span class='cap-badge' data-full='false' aria-live='polite'>2/5</span>
      </div>
      <div class='suggestions' role='group' aria-label='Suggested tags'></div>
    </div>
  </div>
`;

class PgMultiSelectTagInput extends HTMLElement {
  static observedAttributes = ['max-tags', 'variant', 'show-suggestions', 'disabled'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.shell');
    this._field = this.shadowRoot.querySelector('.field');
    this._input = this.shadowRoot.querySelector('.tag-input');
    this._capBadge = this.shadowRoot.querySelector('.cap-badge');
    this._sugsEl = this.shadowRoot.querySelector('.suggestions');

    this._maxTags = 5;
    this._variant = 'ceramic';
    this._showSuggestions = true;
    this._disabled = false;
    this._tags = [...DEFAULT_SELECTED];
    this._timers = new Set();

    this._bindEvents();
  }

  _trackTimer(id) {
    this._timers.add(id);
    return id;
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
  }

  _dotColorFor(label) {
    const found = PRESET_TAGS.find((p) => p.label.toLowerCase() === label.toLowerCase());
    return found ? found.dot : '#FD6D20';
  }

  _triggerShake() {
    this._field.classList.remove('is-shaking');
    void this._field.offsetWidth;
    this._field.classList.add('is-shaking');
    const t = this._trackTimer(setTimeout(() => {
      this._field.classList.remove('is-shaking');
      this._timers.delete(t);
    }, 260));
  }

  _pulseDuplicate(label) {
    const chip = this._field.querySelector(`.chip[data-tag='${CSS.escape(label.toLowerCase())}']`);
    if (!chip) return;
    chip.classList.add('is-dup');
    const t = this._trackTimer(setTimeout(() => {
      chip.classList.remove('is-dup');
      this._timers.delete(t);
    }, 220));
  }

  _addTag(raw, fromSuggestion = false) {
    if (this._disabled) return false;
    const clean = String(raw || '').trim().slice(0, 20);
    if (!clean) return false;

    const existing = this._tags.find((t) => t.toLowerCase() === clean.toLowerCase());
    if (existing) {
      this._pulseDuplicate(existing);
      return false;
    }

    if (this._tags.length >= this._maxTags) {
      this._triggerShake();
      return false;
    }

    this._tags.push(clean);
    this._render(clean, null);
    this._emitChange('add', clean);
    if (fromSuggestion && !this._disabled) {
      this._input.focus({ preventScroll: true });
    }
    return true;
  }

  _removeTag(label) {
    if (this._disabled) return;
    const idx = this._tags.indexOf(label);
    if (idx === -1) return;

    const chipEl = this._field.querySelector(`.chip[data-tag='${CSS.escape(label.toLowerCase())}']`);
    const finalize = () => {
      const currentIdx = this._tags.indexOf(label);
      if (currentIdx !== -1) {
        this._tags.splice(currentIdx, 1);
      }
      this._render(null, label);
      this._emitChange('remove', label);
    };

    if (chipEl) {
      chipEl.classList.add('is-leaving');
      const t = this._trackTimer(setTimeout(() => {
        this._timers.delete(t);
        finalize();
      }, 140));
    } else {
      finalize();
    }
  }

  _emitChange(action, tag) {
    this.dispatchEvent(new CustomEvent('pg-tags-change', {
      bubbles: true,
      composed: true,
      detail: { tags: [...this._tags], action, tag, maxTags: this._maxTags }
    }));
  }

  _bindEvents() {
    this._field.addEventListener('click', (e) => {
      if (this._disabled) return;
      if (!e.target.closest('.chip-remove')) {
        this._input.focus({ preventScroll: true });
      }
    });

    this._input.addEventListener('keydown', (e) => {
      if (this._disabled) return;
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const val = this._input.value.trim();
        if (val) {
          if (this._addTag(val, false)) {
            this._input.value = '';
          }
        }
      } else if (e.key === 'Backspace' && this._input.value === '' && this._tags.length > 0) {
        e.preventDefault();
        this._removeTag(this._tags[this._tags.length - 1]);
      }
    });
  }

  _render(enteringLabel = null, returningLabel = null) {
    this._shell.dataset.variant = this._variant;
    this._shell.dataset.showSuggestions = String(this._showSuggestions);
    this._shell.dataset.disabled = String(this._disabled);

    this._input.disabled = this._disabled;
    const isFull = this._tags.length >= this._maxTags;
    this._input.placeholder = isFull ? 'Limit reached' : 'Add tag...';
    this._capBadge.textContent = `${this._tags.length}/${this._maxTags}`;
    this._capBadge.dataset.full = String(isFull);

    for (const oldChip of this._field.querySelectorAll('.chip')) {
      oldChip.remove();
    }

    for (const tag of this._tags) {
      const chip = document.createElement('span');
      chip.className = tag === enteringLabel ? 'chip is-entering' : 'chip';
      chip.dataset.tag = tag.toLowerCase();
      chip.style.setProperty('--dot', this._dotColorFor(tag));

      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      dot.setAttribute('aria-hidden', 'true');

      const text = document.createElement('span');
      text.className = 'chip-text';
      text.textContent = tag;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-remove';
      btn.disabled = this._disabled;
      btn.setAttribute('aria-label', `Remove ${tag}`);
      btn.innerHTML = "<svg width='10' height='10' viewBox='0 0 12 12' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><path d='M3 3l6 6M9 3l-6 6'/></svg>";
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._removeTag(tag);
      });

      chip.append(dot, text, btn);
      this._field.insertBefore(chip, this._input);
    }

    const lowerSet = new Set(this._tags.map((t) => t.toLowerCase()));
    const candidates = PRESET_TAGS.filter((p) => !lowerSet.has(p.label.toLowerCase())).slice(0, 4);

    this._sugsEl.innerHTML = '';
    if (candidates.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'sug-empty';
      empty.textContent = 'All presets added';
      this._sugsEl.appendChild(empty);
      return;
    }

    for (const item of candidates) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = returningLabel && item.label.toLowerCase() === returningLabel.toLowerCase()
        ? 'sug-btn is-returning'
        : 'sug-btn';
      btn.disabled = this._disabled || isFull;
      btn.setAttribute('aria-label', `Add ${item.label}`);
      btn.innerHTML = `<span class='sug-plus' aria-hidden='true'>+</span><span>${item.label}</span>`;
      btn.addEventListener('click', () => {
        this._addTag(item.label, true);
      });
      this._sugsEl.appendChild(btn);
    }
  }

  _syncFromAttrs() {
    const rawMax = this.getAttribute('max-tags');
    if (rawMax !== null) {
      const parsed = Math.max(1, Math.min(12, Math.round(Number(rawMax)) || 5));
      this._maxTags = parsed;
      if (this._tags.length > this._maxTags) {
        this._tags = this._tags.slice(0, this._maxTags);
      }
    }

    const rawVar = this.getAttribute('variant');
    if (rawVar === 'ceramic' || rawVar === 'outlined') {
      this._variant = rawVar;
    }

    const rawSug = this.getAttribute('show-suggestions');
    if (rawSug !== null) {
      this._showSuggestions = rawSug !== 'false';
    }

    const rawDis = this.getAttribute('disabled');
    if (rawDis !== null) {
      this._disabled = rawDis === '' || rawDis === 'true';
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
    const rawMax = this.getAttribute('max-tags');
    this._maxTags = rawMax !== null ? Math.max(1, Math.min(12, Math.round(Number(rawMax)) || 5)) : 5;
    const rawVar = this.getAttribute('variant');
    this._variant = rawVar === 'outlined' ? 'outlined' : 'ceramic';
    const rawSug = this.getAttribute('show-suggestions');
    this._showSuggestions = rawSug !== 'false';
    const rawDis = this.getAttribute('disabled');
    this._disabled = rawDis === '' || rawDis === 'true';

    this._tags = DEFAULT_SELECTED.slice(0, this._maxTags);
    this._input.value = '';
    this._render();
  }
}

if (!customElements.get('pg-multi-select-tag-input')) {
  customElements.define('pg-multi-select-tag-input', PgMultiSelectTagInput);
}
