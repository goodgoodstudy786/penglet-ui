const AGENTS = [
  {
    id: 'Researcher',
    action: 'Indexed 6 specs',
    queuedAction: 'Awaiting handoff',
    elapsed: '0.9s',
    progress: 100,
    icon: '<circle cx="11" cy="11" r="6.5"/><line x1="20" y1="20" x2="16" y2="16"/>'
  },
  {
    id: 'Coder',
    action: 'Writing diff patch',
    queuedAction: 'Waiting for spec',
    elapsed: '1.8s',
    progress: 68,
    icon: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'
  },
  {
    id: 'Reviewer',
    action: 'Verifying edge tests',
    queuedAction: 'Queued for review',
    elapsed: '0.6s',
    progress: 100,
    icon: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><polyline points="9 12 11 14 15 10"/>'
  }
];

const SPACING_MAP = {
  Compact: 28,
  Balanced: 44,
  Airy: 60
};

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
      --speed: 1;
      --rail-w: 44px;

      /* Light Matte Ceramic Defaults */
      --puck-bg: var(--pg-ha-puck-bg, linear-gradient(180deg, #FFFFFF 0%, #F1EFEA 100%));
      --puck-border: var(--pg-ha-puck-border, rgba(23, 23, 23, 0.1));
      --puck-spec: var(--pg-ha-puck-spec, rgba(255, 255, 255, 0.96));
      --puck-shadow: var(--pg-ha-puck-shadow, 0 1px 2px rgba(23, 23, 23, 0.06), 0 8px 18px -4px rgba(23, 23, 23, 0.1));
      --stage-cutout: var(--preview, #F3F2EF);
      --rail-bg: var(--pg-ha-rail-bg, rgba(23, 23, 23, 0.11));
      --rail-hi: var(--pg-ha-rail-hi, rgba(255, 255, 255, 0.85));
      --dock-bg: var(--pg-ha-dock-bg, linear-gradient(180deg, #FFFFFF 0%, #F8F7F4 100%));
      --dock-shadow: var(--pg-ha-dock-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 1px 2px rgba(23, 23, 23, 0.05), 0 10px 24px -6px rgba(23, 23, 23, 0.09));
      --key-bg: var(--pg-comp-key-bg, linear-gradient(180deg, #FFFFFF 0%, #F2F0EC 100%));
      --key-shadow: var(--pg-comp-key-shadow, 0 1px 2px rgba(23, 23, 23, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.92));
      --key-pressed: var(--pg-comp-key-pressed, inset 0 1.5px 3px rgba(23, 23, 23, 0.2));
      --well-bg: var(--pg-comp-well, #ECEAE4);
      --ink: var(--pg-c-ink, #171717);
      --muted: var(--pg-stage-muted, #737373);
      --border: var(--pg-c-border, rgba(23, 23, 23, 0.09));
      --border-strong: var(--pg-c-border-strong, rgba(23, 23, 23, 0.18));
      --accent: #FF6B4A;
      --amber: #F59E0B;
      --emerald: var(--pg-c-emerald, #059669);
    }

    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
      padding: 8px 0 4px;
      background: transparent;
      user-select: none;
    }

    /* ---------- Signal Rail + Hardware Pucks ---------- */
    .bus {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .rail {
      position: relative;
      width: var(--rail-w);
      height: 3px;
      margin: 0 -2px;
      border-radius: 999px;
      background: var(--rail-bg);
      box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.14), 0 1px 0 var(--rail-hi);
      overflow: hidden;
      flex-shrink: 0;
      transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .rail-fill {
      display: block;
      position: absolute;
      inset-block: 0;
      left: 0;
      width: 0%;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--emerald) 0%, var(--accent) 100%);
      opacity: 0.65;
      transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .rail[data-done="true"] .rail-fill {
      width: 100%;
    }

    .rail-packet {
      display: block;
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 24px;
      border-radius: 999px;
      background: linear-gradient(90deg, transparent 0%, var(--accent) 55%, #FDE68A 100%);
      box-shadow: 0 0 8px rgba(255, 107, 74, 0.72);
      opacity: 0;
      transform: translateX(-28px);
      pointer-events: none;
    }

    .rail[data-live="true"] .rail-packet {
      animation: signal-flow calc(1.55s / var(--speed)) cubic-bezier(0.32, 0, 0.24, 1) infinite;
    }

    .rail[data-firing="true"] .rail-packet {
      animation: signal-burst calc(0.62s / var(--speed)) cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .node-wrap {
      position: relative;
      width: 54px;
      height: 54px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    /* Rotating Conic Fine Light Halo for Active Node */
    .halo-clip {
      position: absolute;
      inset: -1px;
      border-radius: 50%;
      padding: 2px;
      overflow: hidden;
      opacity: 0;
      transform: scale(0.9);
      transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
      pointer-events: none;
    }

    .node-wrap[data-active="true"] .halo-clip {
      opacity: 1;
      transform: scale(1);
    }

    .halo-spin {
      display: block;
      position: absolute;
      inset: -14px;
      background: conic-gradient(
        from 0deg,
        rgba(255, 107, 74, 0.16) 0deg,
        rgba(255, 107, 74, 0.16) 170deg,
        var(--accent) 275deg,
        #FDE68A 335deg,
        rgba(255, 107, 74, 0.16) 360deg
      );
      animation: spin-cw calc(2.4s / var(--speed)) linear infinite;
    }

    .node-btn {
      appearance: none;
      position: relative;
      z-index: 2;
      width: 50px;
      height: 50px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--puck-border);
      background: var(--puck-bg);
      color: var(--muted);
      box-shadow:
        inset 0 1px 0 var(--puck-spec),
        inset 0 -1px 2px rgba(0, 0, 0, 0.05),
        var(--puck-shadow);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1),
        color 180ms ease,
        border-color 200ms ease,
        box-shadow 220ms ease;
    }

    .node-btn::after {
      content: "";
      position: absolute;
      inset: 4px;
      border-radius: 50%;
      border: 1px solid var(--border);
      pointer-events: none;
      opacity: 0.65;
    }

    .node-wrap[data-active="true"] .node-btn {
      color: var(--ink);
      border-color: color-mix(in srgb, var(--accent) 36%, var(--puck-border));
    }

    .node-wrap[data-done="true"] .node-btn {
      color: var(--ink);
    }

    .node-wrap:hover .node-btn,
    .node-wrap[data-inspected="true"] .node-btn {
      transform: translateY(-4px) scale(1.08);
      color: var(--ink);
      border-color: var(--border-strong);
    }

    .node-wrap:hover .halo-clip,
    .node-wrap[data-inspected="true"] .halo-clip {
      transform: translateY(-4px) scale(1.08);
    }

    .node-btn:active {
      transform: translateY(-1px) scale(0.94) !important;
      transition-duration: 110ms;
    }

    .node-led {
      position: absolute;
      right: 1px;
      bottom: 1px;
      z-index: 3;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--well-bg);
      border: 2px solid var(--stage-cutout);
      transition: background-color 200ms ease, box-shadow 200ms ease, transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
      pointer-events: none;
    }

    .node-wrap:hover .node-led,
    .node-wrap[data-inspected="true"] .node-led {
      transform: translateY(-3px) scale(1.05);
    }

    .node-wrap[data-done="true"] .node-led {
      background: var(--emerald);
    }

    .node-wrap[data-active="true"] .node-led {
      background: var(--accent);
      box-shadow: 0 0 6px var(--accent);
    }

    /* ---------- Compact Morphing Status Console ---------- */
    .status-dock {
      width: 100%;
      max-width: 340px;
      padding: 9px 10px 9px 12px;
      border-radius: 14px;
      background: var(--dock-bg);
      border: 1px solid var(--puck-border);
      box-shadow: var(--dock-shadow);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      transition: border-color 200ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .status-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .status-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .status-who {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      flex-shrink: 0;
      transition: background-color 180ms ease, box-shadow 180ms ease;
    }

    .status-role {
      font-size: 12px;
      font-weight: 600;
      color: var(--ink);
      flex-shrink: 0;
    }

    .status-sep {
      color: var(--muted);
      opacity: 0.45;
      font-size: 11px;
    }

    .status-task {
      font-size: 11.5px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .status-time {
      font-family: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 500;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }

    .mini-bar {
      position: relative;
      width: 100%;
      height: 3px;
      border-radius: 999px;
      background: var(--well-bg);
      overflow: hidden;
    }

    .mini-fill {
      display: block;
      height: 100%;
      width: 68%;
      border-radius: inherit;
      background: var(--accent);
      transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease;
    }

    .status-dock[data-phase="done"] .mini-fill {
      background: var(--emerald);
    }

    .status-dock[data-phase="queued"] .mini-fill {
      background: var(--muted);
      opacity: 0.35;
    }

    .status-dock[data-phase="active"] .mini-fill {
      background: linear-gradient(90deg, var(--accent) 0%, #FBBF24 55%, var(--accent) 100%);
      background-size: 200% 100%;
      animation: bar-shimmer calc(1.6s / var(--speed)) linear infinite;
    }

    .next-btn {
      appearance: none;
      height: 28px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1px solid var(--puck-border);
      background: var(--key-bg);
      box-shadow: var(--key-shadow);
      color: var(--ink);
      font: inherit;
      font-size: 11px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      flex-shrink: 0;
      white-space: nowrap;
      transition: transform 130ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 150ms ease,
        box-shadow 130ms ease,
        color 150ms ease;
    }

    .next-btn:hover {
      border-color: var(--border-strong);
      color: var(--accent);
    }

    .next-btn:active {
      transform: scale(0.94);
      box-shadow: var(--key-pressed);
    }

    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }

    @keyframes spin-cw {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes signal-flow {
      0% { opacity: 0; transform: translateX(-26px); }
      18% { opacity: 1; }
      82% { opacity: 1; }
      100% { opacity: 0; transform: translateX(calc(var(--rail-w) + 6px)); }
    }

    @keyframes signal-burst {
      0% { opacity: 0; transform: translateX(-26px); }
      15% { opacity: 1; }
      85% { opacity: 1; }
      100% { opacity: 0; transform: translateX(calc(var(--rail-w) + 6px)); }
    }

    @keyframes bar-shimmer {
      from { background-position: 200% 0; }
      to { background-position: 0% 0; }
    }

    @media (prefers-reduced-motion: reduce) {
      .halo-spin, .rail-packet, .mini-fill { animation: none !important; }
      .node-btn, .halo-clip, .rail-fill, .mini-fill, .status-dock { transition: none; }
    }
  </style>

  <div class="stage" data-el="stage">
    <div class="bus" data-el="bus" role="group" aria-label="Multi-agent signal handoff"></div>

    <div class="status-dock" data-el="dock" data-phase="active" role="status" aria-live="polite">
      <div class="status-main">
        <div class="status-top">
          <span class="status-who">
            <span class="status-dot" data-el="dot" aria-hidden="true"></span>
            <span class="status-role" data-el="role">Coder</span>
            <span class="status-sep" aria-hidden="true">·</span>
            <span class="status-task" data-el="task">Writing diff patch</span>
          </span>
          <span class="status-time" data-el="time">1.8s</span>
        </div>
        <div class="mini-bar" aria-hidden="true">
          <span class="mini-fill" data-el="fill"></span>
        </div>
      </div>

      <button type="button" class="next-btn" data-el="next" aria-label="Trigger next agent handoff">
        <span>Next</span>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/>
        </svg>
      </button>
    </div>
  </div>
`;

export class PgMultiAgentHandoff extends HTMLElement {
  static observedAttributes = ['active-agent', 'auto-play', 'speed', 'spacing'];

  #els = {};
  #bound = false;
  #activeIdx = 1;
  #inspectedIdx = 1;
  #speed = 1;
  #autoTimer = null;
  #burstTimers = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(TEMPLATE.content.cloneNode(true));
  }

  connectedCallback() {
    if (!this.#bound) {
      this.#els = {
        bus: this.shadowRoot.querySelector('[data-el="bus"]'),
        dock: this.shadowRoot.querySelector('[data-el="dock"]'),
        dot: this.shadowRoot.querySelector('[data-el="dot"]'),
        role: this.shadowRoot.querySelector('[data-el="role"]'),
        task: this.shadowRoot.querySelector('[data-el="task"]'),
        time: this.shadowRoot.querySelector('[data-el="time"]'),
        fill: this.shadowRoot.querySelector('[data-el="fill"]'),
        next: this.shadowRoot.querySelector('[data-el="next"]'),
        nodes: [],
        rails: []
      };

      this.#buildBus();
      this.#els.next.addEventListener('click', () => this.stepNext());
      this.#bound = true;
    }
    this.#sync();
  }

  disconnectedCallback() {
    this.#stopAuto();
    this.#clearBursts();
  }

  attributeChangedCallback() {
    if (this.#bound) this.#sync();
  }

  reset() {
    this.#stopAuto();
    this.#clearBursts();
    this.#sync();
  }

  stepNext() {
    const prevIdx = this.#activeIdx;
    const nextIdx = (this.#activeIdx + 1) % AGENTS.length;
    this.#transitionTo(prevIdx, nextIdx);
  }

  #buildBus() {
    this.#els.bus.innerHTML = '';
    this.#els.nodes = [];
    this.#els.rails = [];

    AGENTS.forEach((agent, idx) => {
      if (idx > 0) {
        const rail = document.createElement('div');
        rail.className = 'rail';
        rail.dataset.rail = String(idx - 1);
        rail.innerHTML = '<span class="rail-fill"></span><span class="rail-packet"></span>';
        this.#els.bus.append(rail);
        this.#els.rails.push(rail);
      }

      const wrap = document.createElement('div');
      wrap.className = 'node-wrap';
      wrap.dataset.idx = String(idx);

      const halo = document.createElement('span');
      halo.className = 'halo-clip';
      halo.setAttribute('aria-hidden', 'true');
      halo.innerHTML = '<span class="halo-spin"></span>';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'node-btn';
      btn.setAttribute('aria-label', `${agent.id}: ${agent.action}`);
      btn.innerHTML = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${agent.icon}</svg>`;

      const led = document.createElement('span');
      led.className = 'node-led';
      led.setAttribute('aria-hidden', 'true');

      btn.addEventListener('mouseenter', () => {
        this.#inspectedIdx = idx;
        this.#renderState();
      });
      btn.addEventListener('focus', () => {
        this.#inspectedIdx = idx;
        this.#renderState();
      });
      btn.addEventListener('click', () => {
        const prev = this.#activeIdx;
        this.#transitionTo(prev, idx);
      });

      wrap.append(halo, btn, led);
      this.#els.bus.append(wrap);
      this.#els.nodes.push(wrap);
    });

    this.#els.bus.addEventListener('mouseleave', () => {
      this.#inspectedIdx = this.#activeIdx;
      this.#renderState();
    });
  }

  #transitionTo(fromIdx, toIdx) {
    if (toIdx > fromIdx) {
      for (let r = fromIdx; r < toIdx; r += 1) {
        this.#fireRailBurst(r, (r - fromIdx) * 160);
      }
    }
    this.#activeIdx = toIdx;
    this.#inspectedIdx = toIdx;
    this.#renderState();
    this.dispatchEvent(new CustomEvent('pg-agent-handoff', {
      detail: { from: AGENTS[fromIdx].id, to: AGENTS[toIdx].id },
      bubbles: true,
      composed: true
    }));
  }

  #fireRailBurst(railIdx, delayMs = 0) {
    const rail = this.#els.rails[railIdx];
    if (!rail) return;
    const t1 = setTimeout(() => {
      rail.dataset.firing = 'false';
      void rail.offsetWidth;
      rail.dataset.firing = 'true';
      const t2 = setTimeout(() => {
        rail.dataset.firing = 'false';
      }, Math.round(680 / this.#speed));
      this.#burstTimers.push(t2);
    }, delayMs);
    this.#burstTimers.push(t1);
  }

  #clearBursts() {
    for (const t of this.#burstTimers) clearTimeout(t);
    this.#burstTimers = [];
  }

  #startAuto() {
    this.#stopAuto();
    const interval = Math.max(1100, Math.round(2300 / this.#speed));
    this.#autoTimer = setInterval(() => this.stepNext(), interval);
  }

  #stopAuto() {
    if (this.#autoTimer) {
      clearInterval(this.#autoTimer);
      this.#autoTimer = null;
    }
  }

  #renderState() {
    this.#els.nodes.forEach((wrap, idx) => {
      wrap.dataset.active = String(idx === this.#activeIdx);
      wrap.dataset.done = String(idx < this.#activeIdx);
      wrap.dataset.inspected = String(idx === this.#inspectedIdx && idx !== this.#activeIdx);
    });

    this.#els.rails.forEach((rail, rIdx) => {
      rail.dataset.done = String(rIdx < this.#activeIdx);
      rail.dataset.live = String(rIdx === this.#activeIdx - 1);
    });

    const info = AGENTS[this.#inspectedIdx] || AGENTS[1];
    const phase = this.#inspectedIdx < this.#activeIdx
      ? 'done'
      : this.#inspectedIdx === this.#activeIdx
        ? 'active'
        : 'queued';

    this.#els.dock.dataset.phase = phase;
    this.#els.role.textContent = info.id;
    this.#els.task.textContent = phase === 'queued' ? info.queuedAction : info.action;
    this.#els.time.textContent = phase === 'queued' ? '0.0s' : info.elapsed;
    this.#els.dot.style.background = phase === 'done'
      ? 'var(--emerald)'
      : phase === 'active'
        ? 'var(--accent)'
        : 'var(--muted)';
    this.#els.dot.style.boxShadow = phase === 'active' ? '0 0 6px var(--accent)' : 'none';
    this.#els.fill.style.width = phase === 'done' ? '100%' : phase === 'active' ? `${info.progress}%` : '14%';
  }

  #sync() {
    const rawAgent = this.getAttribute('active-agent');
    const foundIdx = AGENTS.findIndex((a) => a.id === rawAgent);
    this.#activeIdx = foundIdx >= 0 ? foundIdx : 1;
    this.#inspectedIdx = this.#activeIdx;

    const rawSpeed = Number(this.getAttribute('speed'));
    this.#speed = Number.isFinite(rawSpeed) ? Math.max(0.5, Math.min(2.0, rawSpeed)) : 1.0;
    this.style.setProperty('--speed', String(this.#speed));

    const spacingKey = this.getAttribute('spacing');
    const railW = SPACING_MAP[spacingKey] || SPACING_MAP.Balanced;
    this.style.setProperty('--rail-w', `${railW}px`);

    if (this.getAttribute('auto-play') === 'true') {
      this.#startAuto();
    } else {
      this.#stopAuto();
    }

    this.#renderState();
  }
}

if (!customElements.get('pg-multi-agent-handoff')) {
  customElements.define('pg-multi-agent-handoff', PgMultiAgentHandoff);
}
