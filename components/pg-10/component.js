const FILE_POOL = [
  { name: 'report.pdf', size: '420 KB', kind: 'doc' },
  { name: 'chart.png', size: '1.2 MB', kind: 'img' },
  { name: 'summary.md', size: '18 KB', kind: 'text' },
  { name: 'metrics.csv', size: '64 KB', kind: 'data' },
  { name: 'slides.pptx', size: '2.4 MB', kind: 'doc' }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 396px;
      min-width: 0;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--pg-c-ink, #0F172A);
      --sky: var(--pg-c-sky, #0284C7);
      --sky-soft: var(--pg-c-sky-card, #F0F9FF);
      --border: var(--pg-c-sky-border, rgba(2, 132, 199, 0.14));
      --muted: var(--pg-c-muted, #64748B);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .card {
      background: var(--sky-soft);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 13px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      box-shadow: var(--pg-c-shadow, 0 10px 24px rgba(2, 132, 199, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04));
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .title {
      font-size: 13px;
      font-weight: 600;
      color: var(--pg-c-ink, #0C4A6E);
    }

    .btn-gen {
      font: inherit;
      cursor: pointer;
      min-height: 28px;
      padding: 0 12px;
      border-radius: 999px;
      border: 0;
      background: var(--sky);
      color: #FFFFFF;
      font-size: 11.5px;
      font-weight: 500;
      transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn-gen:hover { background: #0369A1; }
    .btn-gen:active { transform: scale(0.97); }
    .btn-gen:focus-visible,
    .btn-dl:focus-visible { outline: 2px solid var(--sky); outline-offset: 2px; }

    .list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-height: 108px;
    }

    .empty {
      flex: 1;
      display: grid;
      place-items: center;
      background: var(--pg-c-bg, rgba(255, 255, 255, 0.7));
      border-radius: 12px;
      font-size: 12px;
      color: var(--muted);
      padding: 18px;
    }

    .file-row {
      background: var(--pg-c-bg, #FFFFFF);
      border: 1px solid var(--pg-c-border, rgba(15, 23, 42, 0.06));
      border-radius: 12px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      animation: row-in 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .file-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .file-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .file-ico {
      width: 24px;
      height: 24px;
      border-radius: 7px;
      background: var(--sky-soft);
      color: var(--sky);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .file-name {
      font-size: 12px;
      font-weight: 600;
      color: var(--pg-c-ink, #0F172A);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .file-size {
      font-size: 11px;
      color: var(--muted);
      flex-shrink: 0;
    }

    .btn-dl {
      font: inherit;
      cursor: pointer;
      min-height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--pg-c-surface, #FFFFFF);
      color: var(--sky);
      font-size: 11px;
      font-weight: 500;
      flex-shrink: 0;
      transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
        color 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn-dl:hover { background: var(--sky-soft); }
    .btn-dl[data-saved="true"] {
      background: var(--pg-c-emerald-bg, #ECFDF5);
      border-color: rgba(5, 150, 105, 0.25);
      color: var(--pg-c-emerald, #047857);
    }

    .bar {
      width: 100%;
      height: 4px;
      border-radius: 999px;
      background: var(--pg-c-sky-track, #E0F2FE);
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      width: 0%;
      background: var(--sky);
      border-radius: 999px;
      transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes row-in {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .file-row { animation: none; }
      .bar-fill, .btn-gen, .btn-dl { transition: none; }
    }
  </style>

  <article class="card" part="card">
    <div class="head">
      <span class="title" data-el="title">Generated deliverables</span>
      <button type="button" class="btn-gen" data-el="btn">Generate</button>
    </div>
    <div class="list" data-el="list"></div>
  </article>
`;

const FILE_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;

export class PgFileGeneration extends HTMLElement {
  static observedAttributes = ['file-count', 'speed'];

  #els = {};
  #timers = [];
  #started = false;
  #bound = false;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#els = {
      title: shadow.querySelector('[data-el="title"]'),
      btn: shadow.querySelector('[data-el="btn"]'),
      list: shadow.querySelector('[data-el="list"]')
    };
  }

  get fileCount() {
    const n = Number(this.getAttribute('file-count'));
    return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 2), 5) : 3;
  }
  set fileCount(v) { this.setAttribute('file-count', String(v)); }

  get speed() {
    const n = Number(this.getAttribute('speed'));
    return Number.isFinite(n) && n >= 200 ? Math.min(n, 1500) : 480;
  }
  set speed(v) { this.setAttribute('speed', String(v)); }

  connectedCallback() {
    if (!this.#bound) {
      this.#els.btn.addEventListener('click', () => this.generate());
      this.#bound = true;
    }
    this.#showIdle();
  }

  disconnectedCallback() {
    this.#clear();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (this.#started) this.generate();
    else this.#showIdle();
  }

  reset() {
    this.#clear();
    this.#started = false;
    this.#showIdle();
  }

  #showIdle() {
    this.#els.title.textContent = `${this.fileCount} files ready to build`;
    this.#els.btn.textContent = 'Generate';
    this.#els.list.innerHTML = `<div class="empty">Click Generate to create report.pdf, chart.png &amp; more</div>`;
  }

  generate() {
    this.#clear();
    this.#started = true;
    const files = FILE_POOL.slice(0, this.fileCount);
    this.#els.list.innerHTML = '';
    this.#els.title.textContent = `Generating 0/${files.length}...`;
    this.#els.btn.textContent = 'Regenerate';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = reduced ? 120 : this.speed;

    files.forEach((file, idx) => {
      const tStart = setTimeout(() => {
        const row = document.createElement('div');
        row.className = 'file-row';

        const top = document.createElement('div');
        top.className = 'file-top';

        const left = document.createElement('span');
        left.className = 'file-left';
        left.innerHTML = `<span class="file-ico">${FILE_ICON}</span>`;

        const name = document.createElement('span');
        name.className = 'file-name';
        name.textContent = file.name;

        const size = document.createElement('span');
        size.className = 'file-size';
        size.textContent = file.size;

        left.append(name, size);

        const dl = document.createElement('button');
        dl.type = 'button';
        dl.className = 'btn-dl';
        dl.textContent = 'Writing...';
        dl.disabled = true;

        top.append(left, dl);

        const bar = document.createElement('div');
        bar.className = 'bar';
        const fill = document.createElement('div');
        fill.className = 'bar-fill';
        bar.append(fill);

        row.append(top, bar);
        this.#els.list.append(row);

        requestAnimationFrame(() => {
          fill.style.width = '55%';
        });

        const tDone = setTimeout(() => {
          fill.style.width = '100%';
          dl.disabled = false;
          dl.textContent = 'Download';
          dl.addEventListener('click', () => {
            dl.dataset.saved = 'true';
            dl.textContent = 'Saved';
            this.dispatchEvent(new CustomEvent('pg-file-save', {
              bubbles: true,
              composed: true,
              detail: file
            }));
          });
          this.#els.title.textContent = idx === files.length - 1
            ? `${files.length} files generated`
            : `Generating ${idx + 1}/${files.length}...`;
        }, Math.round(step * 0.72));

        this.#timers.push(tDone);
      }, step * idx);

      this.#timers.push(tStart);
    });
  }

  #clear() {
    for (const t of this.#timers) clearTimeout(t);
    this.#timers = [];
  }
}

if (!customElements.get('pg-file-generation')) {
  customElements.define('pg-file-generation', PgFileGeneration);
}
