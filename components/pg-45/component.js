const ORIGINAL_TEXT =
  'making every micro-interaction feel genuinely effortless and calm across desktop and mobile.';

const VARIANTS = {
  Rewrite: [
    'crafting tactile micro-interactions that feel fluid, poised, and unmistakable on every screen.',
    'turning every interface detail into a calm, responsive moment across desktop and mobile.'
  ],
  Shorten: [
    'making every micro-interaction effortless and calm on any device.',
    'delivering calm, effortless micro-interactions everywhere.'
  ],
  Translate: [
    '让每一次微交互在桌面与移动端都自然流畅、克制且富有回应感。',
    '令桌面端与移动端的每一处微交互皆轻盈顺滑、从容克制。'
  ]
};

const ACTION_VERBS = {
  Rewrite: 'Rewriting...',
  Shorten: 'Shortening...',
  Translate: 'Translating...'
};

const HIGHLIGHT_MAP = {
  Amber: 'amber',
  'Soft Blue': 'blue',
  Neutral: 'neutral'
};

function tokenizeText(text) {
  if (/[\u4e00-\u9fff]/.test(text)) {
    const chunks = [];
    for (let i = 0; i < text.length; i += 2) {
      chunks.push(text.slice(i, i + 2));
    }
    return { tokens: chunks, joiner: '' };
  }
  return { tokens: text.split(' '), joiner: ' ' };
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 364px;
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
      padding: 13px 16px 15px;
      background: var(--pg-cop-bg, linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 100%));
      border: 1px solid var(--pg-cop-border, rgba(23, 23, 23, 0.09));
      box-shadow:
        inset 0 1px 0 var(--pg-cop-spec, rgba(255, 255, 255, 0.96)),
        inset 0 -1px 0 var(--pg-cop-bevel, rgba(23, 23, 23, 0.045)),
        var(--pg-cop-shadow, 0 2px 6px rgba(23, 23, 23, 0.04), 0 14px 30px -8px rgba(23, 23, 23, 0.11));
      user-select: none;
      -webkit-user-select: none;
    }

    /* Selection Highlight Palettes */
    .card[data-highlight="amber"] {
      --sel-bg: var(--pg-cop-amber-bg, rgba(255, 107, 74, 0.15));
      --sel-bar: #FF6B4A;
      --sel-acc: #FF6B4A;
      --sel-pill: rgba(255, 107, 74, 0.11);
      --sel-sweep: rgba(255, 240, 232, 0.85);
    }

    .card[data-highlight="blue"] {
      --sel-bg: var(--pg-cop-blue-bg, rgba(59, 130, 246, 0.14));
      --sel-bar: var(--pg-cop-blue-bar, #3B82F6);
      --sel-acc: var(--pg-cop-blue-bar, #3B82F6);
      --sel-pill: rgba(59, 130, 246, 0.11);
      --sel-sweep: rgba(235, 245, 255, 0.85);
    }

    .card[data-highlight="neutral"] {
      --sel-bg: var(--pg-cop-neu-bg, rgba(23, 23, 23, 0.09));
      --sel-bar: var(--pg-c-ink, #171717);
      --sel-acc: var(--pg-c-ink, #171717);
      --sel-pill: var(--pg-cop-neu-pill, rgba(23, 23, 23, 0.075));
      --sel-sweep: rgba(255, 255, 255, 0.75);
    }

    /* Editorial Top Document Meta Bar */
    .doc-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--pg-cop-divider, rgba(23, 23, 23, 0.065));
    }

    .doc-crumb {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.6875rem;
      color: var(--pg-c-muted, #737373);
      min-width: 0;
    }

    .doc-title {
      font-weight: 600;
      color: var(--pg-c-ink, #171717);
      letter-spacing: -0.01em;
    }

    .reselect-btn {
      appearance: none;
      font: inherit;
      height: 20px;
      padding: 0 7px;
      border-radius: 999px;
      border: 1px solid var(--pg-cop-divider, rgba(23, 23, 23, 0.08));
      background: var(--pg-cop-chip-bg, rgba(23, 23, 23, 0.04));
      color: var(--pg-c-muted, #737373);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.5625rem;
      letter-spacing: 0.02em;
      cursor: pointer;
      outline: none;
      transition: color 160ms ease, border-color 160ms ease, transform 140ms ease;
    }

    .reselect-btn:hover {
      color: var(--pg-c-ink, #171717);
      border-color: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
    }

    .reselect-btn:active {
      transform: scale(0.94);
    }

    .reselect-btn:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.36);
    }

    /* Floating AI Toolbar Dock Above Selected Text */
    .bar-slot {
      position: relative;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      margin-bottom: 4px;
    }

    .ai-bar {
      position: relative;
      height: 34px;
      padding: 0 5px 0 9px;
      border-radius: 11px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--pg-cop-bar-bg, linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 247, 243, 0.95) 100%));
      border: 1px solid var(--pg-cop-bar-border, rgba(23, 23, 23, 0.1));
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      box-shadow:
        inset 0 1px 0 var(--pg-cop-bar-spec, rgba(255, 255, 255, 0.96)),
        var(--pg-cop-bar-shadow, 0 8px 22px -6px rgba(23, 23, 23, 0.18), 0 2px 5px rgba(23, 23, 23, 0.07));
      transform-origin: left bottom;
      transform: translateY(0) scale(1);
      opacity: 1;
      transition:
        transform 280ms cubic-bezier(0.34, 1.38, 0.64, 1),
        opacity 200ms ease,
        box-shadow 220ms ease;
    }

    /* Subtle Pointer Tail Toward Highlighted Text */
    .ai-bar::after {
      content: "";
      position: absolute;
      left: 22px;
      bottom: -4.5px;
      width: 8px;
      height: 8px;
      transform: rotate(45deg);
      background: var(--pg-cop-tail-bg, #F8F7F3);
      border-right: 1px solid var(--pg-cop-bar-border, rgba(23, 23, 23, 0.1));
      border-bottom: 1px solid var(--pg-cop-bar-border, rgba(23, 23, 23, 0.1));
      border-radius: 0 0 2px 0;
      pointer-events: none;
    }

    .card[data-mode="dismissed"] .ai-bar {
      opacity: 0;
      transform: translateY(5px) scale(0.94);
      pointer-events: none;
    }

    .sparkle-ico {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
      color: var(--sel-acc);
      display: block;
      transition: transform 280ms ease;
    }

    .card[data-mode="generating"] .sparkle-ico {
      animation: sparkle-spin 1.6s linear infinite;
    }

    @keyframes sparkle-spin {
      to { transform: rotate(360deg); }
    }

    .bar-sep {
      width: 1px;
      height: 14px;
      background: var(--pg-cop-divider, rgba(23, 23, 23, 0.09));
      margin: 0 2px;
      flex-shrink: 0;
    }

    .bar-group {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }

    .card:not([data-mode="actions"]) .group-actions { display: none; }
    .card:not([data-mode="generating"]) .group-gen { display: none; }
    .card:not([data-mode="review"]) .group-review { display: none; }

    .bar-btn {
      appearance: none;
      font: inherit;
      height: 24px;
      padding: 0 8px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      color: var(--pg-c-ink, #171717);
      font-size: 0.6875rem;
      font-weight: 550;
      letter-spacing: -0.005em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      transition:
        background 150ms ease,
        color 150ms ease,
        transform 130ms cubic-bezier(0.34, 1.38, 0.64, 1);
    }

    .bar-btn:hover {
      background: var(--pg-cop-btn-hover, rgba(23, 23, 23, 0.06));
    }

    .bar-btn:active {
      transform: scale(0.94);
    }

    .bar-btn:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.4);
    }

    .bar-btn[data-suggested="true"] {
      background: var(--sel-pill);
      color: var(--sel-acc);
    }

    .bar-btn-primary {
      background: var(--pg-c-btn-bg, #171717);
      color: var(--pg-c-btn-fg, #FAFAF8);
      padding: 0 9px;
      box-shadow: 0 1px 2px rgba(23, 23, 23, 0.16);
    }

    .bar-btn-primary:hover {
      background: var(--pg-c-btn-bg, #171717);
      opacity: 0.9;
    }

    .bar-btn-muted {
      color: var(--pg-c-muted, #737373);
    }

    .bar-btn-muted:hover {
      color: var(--pg-c-ink, #171717);
    }

    .gen-label {
      font-size: 0.6875rem;
      font-weight: 550;
      color: var(--pg-c-ink-soft, #525252);
      padding: 0 4px 0 2px;
      white-space: nowrap;
    }

    /* Editorial Prose Copy + Selection Highlight */
    .prose {
      margin: 0;
      font-size: 0.78125rem;
      line-height: 1.66;
      letter-spacing: -0.006em;
      color: var(--pg-c-ink-soft, #444444);
    }

    .sel-wrap {
      position: relative;
      display: inline;
      padding: 1.5px 3px;
      border-radius: 4px;
      color: var(--pg-c-ink, #171717);
      background: var(--sel-bg);
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      border-left: 1.5px solid var(--sel-bar);
      border-right: 1.5px solid var(--sel-bar);
      cursor: pointer;
      outline: none;
      transition: background 280ms ease, border-color 260ms ease, color 220ms ease;
    }

    .card[data-mode="dismissed"] .sel-wrap {
      background: transparent;
      border-color: transparent;
      padding: 1.5px 0;
    }

    .card[data-mode="dismissed"] .sel-wrap:hover {
      background: var(--sel-bg);
      border-radius: 4px;
    }

    .sel-wrap:focus-visible {
      box-shadow: 0 0 0 2px rgba(255, 107, 74, 0.36);
    }

    /* Shimmer Sweep During Generation */
    .card[data-sweeping="true"] .sel-wrap {
      background-image: linear-gradient(
        105deg,
        var(--sel-bg) 0%,
        var(--sel-bg) 32%,
        var(--sel-sweep) 50%,
        var(--sel-bg) 68%,
        var(--sel-bg) 100%
      );
      background-size: 240% 100%;
      animation: shimmer-sweep 560ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes shimmer-sweep {
      0% { background-position: 120% 0; }
      100% { background-position: -120% 0; }
    }

    /* Streaming Token Reveal Inside Highlighted Span */
    .tok {
      display: inline;
      opacity: 0;
      filter: blur(3px);
      animation: tok-in 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes tok-in {
      to {
        opacity: 1;
        filter: blur(0);
      }
    }

    /* Applied Flash Confirmation */
    .card[data-applied="true"] .sel-wrap {
      animation: applied-settle 620ms ease;
    }

    @keyframes applied-settle {
      0% { background: var(--sel-bg); }
      100% { background: transparent; }
    }

    @media (prefers-reduced-motion: reduce) {
      .ai-bar,
      .sparkle-ico,
      .bar-btn,
      .sel-wrap,
      .tok {
        animation: none !important;
        transition-duration: 0.01ms !important;
      }
      .tok {
        opacity: 1;
        filter: none;
      }
    }
  </style>

  <div class="card" part="card" data-highlight="amber" data-mode="actions">
    <div class="doc-head">
      <div class="doc-crumb">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <span class="doc-title">Release Memo</span>
        <span aria-hidden="true">·</span>
        <span>Draft</span>
      </div>
      <button type="button" class="reselect-btn" aria-label="Reset selection">Reset</button>
    </div>

    <div class="bar-slot">
      <div class="ai-bar" part="toolbar" role="toolbar" aria-label="AI writing actions">
        <svg class="sparkle-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.2l2.1 6.7 6.7 2.1-6.7 2.1-2.1 6.7-2.1-6.7-6.7-2.1 6.7-2.1L12 2.2z"/>
        </svg>
        <span class="bar-sep" aria-hidden="true"></span>

        <div class="bar-group group-actions">
          <button type="button" class="bar-btn action-btn" data-action="Rewrite" data-suggested="true">Rewrite</button>
          <button type="button" class="bar-btn action-btn" data-action="Shorten" data-suggested="false">Shorten</button>
          <button type="button" class="bar-btn action-btn" data-action="Translate" data-suggested="false">Translate</button>
        </div>

        <div class="bar-group group-gen">
          <span class="gen-label">Rewriting...</span>
          <button type="button" class="bar-btn bar-btn-muted stop-btn">Stop</button>
        </div>

        <div class="bar-group group-review">
          <button type="button" class="bar-btn bar-btn-primary replace-btn">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <span>Replace</span>
          </button>
          <span class="bar-sep" aria-hidden="true"></span>
          <button type="button" class="bar-btn retry-btn">Retry</button>
          <button type="button" class="bar-btn bar-btn-muted discard-btn">Discard</button>
        </div>
      </div>
    </div>

    <p class="prose">
      Our next release focuses on
      <span class="sel-wrap" role="button" tabindex="0" aria-label="Selected phrase for AI editing"></span>
      Early partner feedback shaped every detail.
    </p>
  </div>
`;

export class PgAiCopilotSelectionBar extends HTMLElement {
  static observedAttributes = ['preset', 'highlight', 'speed'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._card = this.shadowRoot.querySelector('.card');
    this._selWrap = this.shadowRoot.querySelector('.sel-wrap');
    this._reselectBtn = this.shadowRoot.querySelector('.reselect-btn');
    this._actionBtns = Array.from(this.shadowRoot.querySelectorAll('.action-btn'));
    this._genLabel = this.shadowRoot.querySelector('.gen-label');
    this._stopBtn = this.shadowRoot.querySelector('.stop-btn');
    this._replaceBtn = this.shadowRoot.querySelector('.replace-btn');
    this._retryBtn = this.shadowRoot.querySelector('.retry-btn');
    this._discardBtn = this.shadowRoot.querySelector('.discard-btn');

    this._preset = 'Rewrite';
    this._highlight = 'Amber';
    this._speed = 1.0;
    this._mode = 'actions';
    this._lastAction = 'Rewrite';
    this._variantIndex = 0;
    this._committedText = ORIGINAL_TEXT;
    this._candidateText = ORIGINAL_TEXT;
    this._timers = [];

    this._onActionClick = this._onActionClick.bind(this);
    this._onStopClick = this._onStopClick.bind(this);
    this._onReplaceClick = this._onReplaceClick.bind(this);
    this._onRetryClick = this._onRetryClick.bind(this);
    this._onDiscardClick = this._onDiscardClick.bind(this);
    this._onReselectClick = this._onReselectClick.bind(this);
    this._onSelClick = this._onSelClick.bind(this);
    this._onSelKeyDown = this._onSelKeyDown.bind(this);
  }

  connectedCallback() {
    for (const btn of this._actionBtns) {
      btn.addEventListener('click', this._onActionClick);
    }
    this._stopBtn.addEventListener('click', this._onStopClick);
    this._replaceBtn.addEventListener('click', this._onReplaceClick);
    this._retryBtn.addEventListener('click', this._onRetryClick);
    this._discardBtn.addEventListener('click', this._onDiscardClick);
    this._reselectBtn.addEventListener('click', this._onReselectClick);
    this._selWrap.addEventListener('click', this._onSelClick);
    this._selWrap.addEventListener('keydown', this._onSelKeyDown);

    this._syncFromAttributes();
    this._selWrap.textContent = this._committedText;
    this._setMode('actions');
  }

  disconnectedCallback() {
    this._clearTimers();
    for (const btn of this._actionBtns) {
      btn.removeEventListener('click', this._onActionClick);
    }
    this._stopBtn.removeEventListener('click', this._onStopClick);
    this._replaceBtn.removeEventListener('click', this._onReplaceClick);
    this._retryBtn.removeEventListener('click', this._onRetryClick);
    this._discardBtn.removeEventListener('click', this._onDiscardClick);
    this._reselectBtn.removeEventListener('click', this._onReselectClick);
    this._selWrap.removeEventListener('click', this._onSelClick);
    this._selWrap.removeEventListener('keydown', this._onSelKeyDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'preset') {
      this._preset = VARIANTS[newVal] ? newVal : 'Rewrite';
      this._syncSuggestedButton();
      if (this.isConnected && oldVal !== null) {
        this._runAction(this._preset, false);
      }
    } else if (name === 'highlight') {
      this._highlight = HIGHLIGHT_MAP[newVal] ? newVal : 'Amber';
      this._card.dataset.highlight = HIGHLIGHT_MAP[this._highlight];
    } else if (name === 'speed') {
      const s = Number.parseFloat(newVal);
      this._speed = Number.isFinite(s) ? Math.min(2.0, Math.max(0.5, s)) : 1.0;
    }
  }

  reset() {
    this.restoreOriginal();
  }

  restoreOriginal() {
    this._clearTimers();
    delete this._card.dataset.sweeping;
    delete this._card.dataset.applied;
    this._committedText = ORIGINAL_TEXT;
    this._candidateText = ORIGINAL_TEXT;
    this._variantIndex = 0;
    this._selWrap.textContent = ORIGINAL_TEXT;
    this._setMode('actions');
  }

  _syncFromAttributes() {
    const p = this.getAttribute('preset');
    this._preset = VARIANTS[p] ? p : 'Rewrite';
    const h = this.getAttribute('highlight');
    this._highlight = HIGHLIGHT_MAP[h] ? h : 'Amber';
    const s = Number.parseFloat(this.getAttribute('speed'));
    this._speed = Number.isFinite(s) ? Math.min(2.0, Math.max(0.5, s)) : 1.0;

    this._card.dataset.highlight = HIGHLIGHT_MAP[this._highlight];
    this._syncSuggestedButton();
  }

  _syncSuggestedButton() {
    for (const btn of this._actionBtns) {
      btn.dataset.suggested = btn.dataset.action === this._preset ? 'true' : 'false';
    }
  }

  _setMode(mode) {
    this._mode = mode;
    this._card.dataset.mode = mode;
    this._reselectBtn.textContent = mode === 'dismissed' ? 'Select phrase' : 'Reset';
  }

  _clearTimers() {
    while (this._timers.length) {
      clearTimeout(this._timers.pop());
    }
  }

  _schedule(fn, ms) {
    const id = window.setTimeout(fn, ms);
    this._timers.push(id);
    return id;
  }

  _runAction(action, advanceVariant) {
    this._clearTimers();
    delete this._card.dataset.applied;

    const pool = VARIANTS[action] || VARIANTS.Rewrite;
    if (advanceVariant && this._lastAction === action) {
      this._variantIndex = (this._variantIndex + 1) % pool.length;
    } else if (this._lastAction !== action) {
      this._variantIndex = 0;
    }
    this._lastAction = action;
    this._candidateText = pool[this._variantIndex];
    this._genLabel.textContent = ACTION_VERBS[action] || 'Writing...';

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this._selWrap.textContent = this._candidateText;
      this._setMode('review');
      this.dispatchEvent(new CustomEvent('pg-copilot-action', {
        bubbles: true,
        composed: true,
        detail: { action, text: this._candidateText }
      }));
      return;
    }

    this._setMode('generating');
    delete this._card.dataset.sweeping;
    void this._card.offsetWidth;
    this._card.dataset.sweeping = 'true';

    const sweepDelay = Math.max(220, Math.round(380 / this._speed));
    this._schedule(() => {
      delete this._card.dataset.sweeping;
      this._streamCandidate(action, this._candidateText);
    }, sweepDelay);
  }

  _streamCandidate(action, text) {
    const { tokens, joiner } = tokenizeText(text);
    this._selWrap.textContent = '';

    let i = 0;
    const stepMs = Math.max(28, Math.round(58 / this._speed));

    const nextToken = () => {
      if (i < tokens.length) {
        if (i > 0 && joiner) {
          this._selWrap.appendChild(document.createTextNode(joiner));
        }
        const span = document.createElement('span');
        span.className = 'tok';
        span.textContent = tokens[i];
        this._selWrap.appendChild(span);
        i += 1;
        this._schedule(nextToken, stepMs);
      } else {
        this._schedule(() => {
          this._setMode('review');
          this.dispatchEvent(new CustomEvent('pg-copilot-action', {
            bubbles: true,
            composed: true,
            detail: { action, text }
          }));
        }, 120);
      }
    };

    nextToken();
  }

  _onActionClick(e) {
    const action = e.currentTarget.dataset.action;
    if (!action) return;
    this._runAction(action, false);
  }

  _onStopClick() {
    this._clearTimers();
    delete this._card.dataset.sweeping;
    this._selWrap.textContent = this._committedText;
    this._setMode('actions');
  }

  _onReplaceClick() {
    this._clearTimers();
    this._committedText = this._candidateText;
    this._selWrap.textContent = this._committedText;
    this._setMode('dismissed');
    this._card.dataset.applied = 'true';
    this._schedule(() => {
      delete this._card.dataset.applied;
    }, 640);

    this.dispatchEvent(new CustomEvent('pg-copilot-apply', {
      bubbles: true,
      composed: true,
      detail: { action: this._lastAction, text: this._committedText }
    }));
  }

  _onRetryClick() {
    this._runAction(this._lastAction, true);
  }

  _onDiscardClick() {
    this._clearTimers();
    delete this._card.dataset.sweeping;
    this._candidateText = this._committedText;
    this._selWrap.textContent = this._committedText;
    this._setMode('actions');
    this.dispatchEvent(new CustomEvent('pg-copilot-discard', {
      bubbles: true,
      composed: true,
      detail: { text: this._committedText }
    }));
  }

  _onReselectClick() {
    if (this._mode === 'dismissed') {
      this._setMode('actions');
    } else {
      this.restoreOriginal();
    }
  }

  _onSelClick() {
    if (this._mode === 'dismissed') {
      this._setMode('actions');
    }
  }

  _onSelKeyDown(e) {
    if ((e.key === 'Enter' || e.key === ' ') && this._mode === 'dismissed') {
      e.preventDefault();
      this._setMode('actions');
    }
  }
}

if (!customElements.get('pg-ai-copilot-selection-bar')) {
  customElements.define('pg-ai-copilot-selection-bar', PgAiCopilotSelectionBar);
}
