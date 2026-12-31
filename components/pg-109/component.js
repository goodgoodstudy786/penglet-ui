const SCENES = [
  {
    id: 'warm-dunes',
    num: '01',
    title: 'Warm Dunes',
    subtitle: 'Namib Desert · 06:18',
    spine: 'Warm Dunes',
    accent: '#F5D2A7',
    renderArt: () => `
      <svg class="art-svg" viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="heg-s0-sky" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stop-color="#FAECDA"/>
            <stop offset="48%" stop-color="#EFC598"/>
            <stop offset="100%" stop-color="#DB965F"/>
          </linearGradient>
          <radialGradient id="heg-s0-sun" cx="0.68" cy="0.24" r="0.34">
            <stop offset="0%" stop-color="#FFFDF7" stop-opacity="0.95"/>
            <stop offset="42%" stop-color="#FCE4C4" stop-opacity="0.46"/>
            <stop offset="100%" stop-color="#EFC598" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="heg-s0-lit" x1="0.1" y1="0.2" x2="0.9" y2="0.9">
            <stop offset="0%" stop-color="#F6D4AA"/>
            <stop offset="55%" stop-color="#D98B52"/>
            <stop offset="100%" stop-color="#B65E34"/>
          </linearGradient>
          <linearGradient id="heg-s0-shd" x1="0.2" y1="0.1" x2="0.85" y2="1">
            <stop offset="0%" stop-color="#9A4929"/>
            <stop offset="58%" stop-color="#6F2F1B"/>
            <stop offset="100%" stop-color="#451C10"/>
          </linearGradient>
        </defs>
        <rect width="220" height="260" fill="url(#heg-s0-sky)"/>
        <circle cx="150" cy="62" r="74" fill="url(#heg-s0-sun)"/>
        <circle cx="150" cy="62" r="16" fill="#FFF9EE" fill-opacity="0.92"/>
        <!-- Distant misty ridge -->
        <path d="M -10 144 Q 58 118 128 134 T 230 124 L 230 260 L -10 260 Z" fill="#C97D4C" fill-opacity="0.48"/>
        <!-- Monumental lit dune flank -->
        <path d="M -10 156 C 46 130 92 124 148 152 C 182 170 206 164 230 156 L 230 260 L -10 260 Z" fill="url(#heg-s0-lit)"/>
        <!-- Razor-sharp S-curve shadow face -->
        <path d="M 116 138 C 102 172 132 204 94 260 L 230 260 L 230 154 C 194 166 154 156 116 138 Z" fill="url(#heg-s0-shd)"/>
        <!-- Subtle warm rim highlight along dune spine -->
        <path d="M 116 138 C 102 172 132 204 94 260" fill="none" stroke="#FDE5C6" stroke-opacity="0.42" stroke-width="1.2"/>
      </svg>
    `
  },
  {
    id: 'kyoto-moss',
    num: '02',
    title: 'Kyoto Moss',
    subtitle: 'Arashiyama · 07:40',
    spine: 'Kyoto Moss',
    accent: '#D5E5CE',
    renderArt: () => `
      <svg class="art-svg" viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="heg-s1-bg" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stop-color="#DCE6D7"/>
            <stop offset="44%" stop-color="#78967B"/>
            <stop offset="100%" stop-color="#1E3125"/>
          </linearGradient>
          <linearGradient id="heg-s1-beam" x1="0.85" y1="0" x2="0.15" y2="0.9">
            <stop offset="0%" stop-color="#F6F9E8" stop-opacity="0.62"/>
            <stop offset="52%" stop-color="#DCE8CE" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#87A683" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="heg-s1-m1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7EA079"/>
            <stop offset="100%" stop-color="#3A5641"/>
          </linearGradient>
          <linearGradient id="heg-s1-m2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4B6950"/>
            <stop offset="100%" stop-color="#1A2B20"/>
          </linearGradient>
        </defs>
        <rect width="220" height="260" fill="url(#heg-s1-bg)"/>
        <!-- Quiet shoji architectural vertical mullions in mist -->
        <line x1="48" y1="0" x2="48" y2="160" stroke="#F4F8EC" stroke-opacity="0.18" stroke-width="1"/>
        <line x1="112" y1="0" x2="112" y2="160" stroke="#F4F8EC" stroke-opacity="0.14" stroke-width="1"/>
        <line x1="172" y1="0" x2="172" y2="160" stroke="#F4F8EC" stroke-opacity="0.22" stroke-width="1"/>
        <!-- Slanting morning sunlight shaft -->
        <polygon points="122,0 220,0 132,232 24,232" fill="url(#heg-s1-beam)"/>
        <!-- Terraced moss garden mounds -->
        <path d="M -10 158 C 46 132 108 140 166 154 C 192 160 212 154 230 148 L 230 260 L -10 260 Z" fill="url(#heg-s1-m1)"/>
        <path d="M -10 192 C 58 176 116 164 176 186 C 200 195 216 190 230 184 L 230 260 L -10 260 Z" fill="url(#heg-s1-m2)"/>
        <!-- Zen stone arc & quiet dew reflection -->
        <ellipse cx="146" cy="184" rx="22" ry="9" fill="#2A3E31" fill-opacity="0.72"/>
        <ellipse cx="144" cy="181" rx="16" ry="5" fill="#9CB697" fill-opacity="0.34"/>
        <circle cx="152" cy="74" r="24" fill="#F6FAEC" fill-opacity="0.20"/>
      </svg>
    `
  },
  {
    id: 'terracotta-arch',
    num: '03',
    title: 'Terracotta Arch',
    subtitle: 'Marrakech · 16:45',
    spine: 'Terracotta',
    accent: '#F6D7BF',
    renderArt: () => `
      <svg class="art-svg" viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="heg-s2-wall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E7A17F"/>
            <stop offset="56%" stop-color="#C96A49"/>
            <stop offset="100%" stop-color="#9A412A"/>
          </linearGradient>
          <linearGradient id="heg-s2-court" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#FDF0E2"/>
            <stop offset="55%" stop-color="#F5CCA8"/>
            <stop offset="100%" stop-color="#DF9568"/>
          </linearGradient>
          <linearGradient id="heg-s2-vault" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stop-color="#762F1F"/>
            <stop offset="100%" stop-color="#4A1A11"/>
          </linearGradient>
        </defs>
        <!-- Sun-baked terracotta facade -->
        <rect width="220" height="260" fill="url(#heg-s2-wall)"/>
        <!-- Outer architectural bevel highlight -->
        <path d="M 42 260 L 42 118 A 68 68 0 0 1 178 118 L 178 260 Z" fill="#B25137"/>
        <!-- Inner sunlit courtyard opening -->
        <path d="M 56 260 L 56 122 A 54 54 0 0 1 164 122 L 164 260 Z" fill="url(#heg-s2-court)"/>
        <!-- Crisp afternoon diagonal shadow across the inner arch vault -->
        <clipPath id="heg-s2-clip">
          <path d="M 56 260 L 56 122 A 54 54 0 0 1 164 122 L 164 260 Z"/>
        </clipPath>
        <g clip-path="url(#heg-s2-clip)">
          <path d="M 56 68 L 122 68 L 88 260 L 56 260 Z" fill="url(#heg-s2-vault)" fill-opacity="0.84"/>
          <!-- Sunlit steps & shadow line on courtyard floor -->
          <polygon points="56,204 164,186 164,260 56,260" fill="#7D3322" fill-opacity="0.45"/>
          <line x1="56" y1="204" x2="164" y2="186" stroke="#FCE5CE" stroke-opacity="0.55" stroke-width="1.2"/>
        </g>
        <!-- Warm plaster rim catchlight -->
        <path d="M 164 260 L 164 122 A 54 54 0 0 0 110 68" fill="none" stroke="#FBE3CE" stroke-opacity="0.58" stroke-width="1.4"/>
      </svg>
    `
  },
  {
    id: 'nordic-mist',
    num: '04',
    title: 'Nordic Mist',
    subtitle: 'Lofoten · 05:52',
    spine: 'Nordic Mist',
    accent: '#DCE8F2',
    renderArt: () => `
      <svg class="art-svg" viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="heg-s3-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EFF4F8"/>
            <stop offset="46%" stop-color="#BDCDD9"/>
            <stop offset="78%" stop-color="#6B8396"/>
            <stop offset="100%" stop-color="#1E2C3A"/>
          </linearGradient>
          <radialGradient id="heg-s3-halo" cx="0.52" cy="0.30" r="0.38">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.90"/>
            <stop offset="55%" stop-color="#DDE8F0" stop-opacity="0.36"/>
            <stop offset="100%" stop-color="#BDCDD9" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="heg-s3-fog" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E7EFF5" stop-opacity="0"/>
            <stop offset="50%" stop-color="#E7EFF5" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#4C6376" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="220" height="260" fill="url(#heg-s3-sky)"/>
        <circle cx="114" cy="78" r="82" fill="url(#heg-s3-halo)"/>
        <!-- Far glacial ridge -->
        <polygon points="-10,162 46,112 108,144 166,102 230,148 230,260 -10,260" fill="#7D94A6" fill-opacity="0.52"/>
        <!-- Mid translucent fog veil -->
        <rect x="0" y="114" width="220" height="62" fill="url(#heg-s3-fog)"/>
        <!-- Foreground dark fjord silhouette -->
        <polygon points="-10,182 54,148 118,176 184,136 230,174 230,260 -10,260" fill="#2E4152" fill-opacity="0.88"/>
        <!-- Still fjord mirror plane -->
        <rect x="0" y="182" width="220" height="78" fill="#1C2A37" fill-opacity="0.82"/>
        <line x1="0" y1="182" x2="220" y2="182" stroke="#DCE8F2" stroke-opacity="0.45" stroke-width="1"/>
        <!-- Soft silver water glint -->
        <rect x="78" y="191" width="64" height="1.5" rx="0.75" fill="#E6F0F7" fill-opacity="0.34"/>
        <rect x="92" y="199" width="38" height="1.2" rx="0.6" fill="#E6F0F7" fill-opacity="0.24"/>
      </svg>
    `
  },
  {
    id: 'dusk-horizon',
    num: '05',
    title: 'Dusk Horizon',
    subtitle: 'Big Sur · 19:24',
    spine: 'Dusk Horizon',
    accent: '#F9C49A',
    renderArt: () => `
      <svg class="art-svg" viewBox="0 0 220 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="heg-s4-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F7B47C"/>
            <stop offset="36%" stop-color="#DF6458"/>
            <stop offset="68%" stop-color="#5B314E"/>
            <stop offset="100%" stop-color="#1E1629"/>
          </linearGradient>
          <radialGradient id="heg-s4-glow" cx="0.5" cy="0.58" r="0.44">
            <stop offset="0%" stop-color="#FFE6B8" stop-opacity="0.92"/>
            <stop offset="35%" stop-color="#FF9A68" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#DF6458" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="heg-s4-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#351E35"/>
            <stop offset="100%" stop-color="#15101F"/>
          </linearGradient>
        </defs>
        <rect width="220" height="260" fill="url(#heg-s4-sky)"/>
        <circle cx="110" cy="150" r="96" fill="url(#heg-s4-glow)"/>
        <!-- Glowing descending sun orb -->
        <circle cx="110" cy="156" r="30" fill="#FFE8C2" fill-opacity="0.94"/>
        <!-- Calm twilight ocean plane -->
        <rect x="0" y="156" width="220" height="104" fill="url(#heg-s4-sea)"/>
        <line x1="0" y1="156" x2="220" y2="156" stroke="#FFC596" stroke-opacity="0.55" stroke-width="1.2"/>
        <!-- Minimalist geometric light reflections on water -->
        <rect x="76" y="164" width="68" height="2.4" rx="1.2" fill="#FFD9AC" fill-opacity="0.62"/>
        <rect x="86" y="172" width="48" height="2" rx="1" fill="#FFAE7C" fill-opacity="0.48"/>
        <rect x="94" y="180" width="32" height="1.8" rx="0.9" fill="#F0836A" fill-opacity="0.38"/>
        <rect x="100" y="188" width="20" height="1.5" rx="0.75" fill="#E36E64" fill-opacity="0.28"/>
      </svg>
    `
  }
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 348px;
      min-width: 0;
      box-sizing: border-box;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      -webkit-font-smoothing: antialiased;
      user-select: none;
    }

    :host([hidden]),
    [hidden] {
      display: none !important;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .gallery {
      --card-radius: 20px;
      display: flex;
      align-items: stretch;
      gap: 7px;
      width: 100%;
      height: 220px;
    }

    .gallery[data-radius="lg"] {
      --card-radius: 14px;
    }

    .card {
      position: relative;
      flex: 0.72 1 0%;
      min-width: 0;
      height: 100%;
      padding: 0;
      margin: 0;
      border: 0;
      border-radius: var(--card-radius);
      overflow: hidden;
      cursor: pointer;
      background: #221E1C;
      text-align: left;
      color: #FFFFFF;
      box-shadow:
        0 10px 24px var(--pg-heg-shadow, rgba(23, 23, 23, 0.11)),
        0 2px 6px var(--pg-heg-shadow-sm, rgba(23, 23, 23, 0.06));
      transition:
        flex-grow 480ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
      outline: none;
      -webkit-tap-highlight-color: transparent;
      isolation: isolate;
    }

    .card.is-expanded {
      flex-grow: 4.65;
      box-shadow:
        0 16px 34px var(--pg-heg-shadow-active, rgba(23, 23, 23, 0.17)),
        0 4px 10px var(--pg-heg-shadow-sm, rgba(23, 23, 23, 0.08));
    }

    .card:focus-visible {
      box-shadow:
        0 0 0 2.5px var(--pg-heg-focus, #FF6B4A),
        0 14px 28px var(--pg-heg-shadow-active, rgba(23, 23, 23, 0.16));
    }

    /* Crisp optical inner rim */
    .card::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24);
      pointer-events: none;
      z-index: 4;
    }

    .art {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
    }

    .art-svg {
      display: block;
      width: 100%;
      height: 100%;
      transform: scale(1.07);
      transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card.is-expanded .art-svg {
      transform: scale(1);
    }

    /* Subtle tactile film grain overlay */
    .grain {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0.085;
      mix-blend-mode: overlay;
      pointer-events: none;
      z-index: 1;
    }

    /* Restrained bottom vignette for crisp legible copy */
    .vignette {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        to top,
        rgba(14, 12, 11, 0.64) 0%,
        rgba(14, 12, 11, 0.24) 40%,
        rgba(14, 12, 11, 0.02) 70%,
        rgba(14, 12, 11, 0) 100%
      );
      pointer-events: none;
      z-index: 2;
    }

    /* Collapsed 90° vertical spine title at bottom */
    .spine {
      position: absolute;
      inset: 0 0 14px 0;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      pointer-events: none;
      z-index: 3;
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 200ms ease,
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card.is-expanded .spine {
      opacity: 0;
      transform: translateY(6px);
      transition-duration: 120ms;
    }

    .spine-label {
      writing-mode: vertical-rl;
      transform: rotate(180deg);
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: rgba(255, 255, 255, 0.92);
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.38);
      white-space: nowrap;
      line-height: 1;
    }

    /* Expanded top-left frosted index badge */
    .badge {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 3;
      padding: 3px 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.24);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: rgba(255, 255, 255, 0.94);
      pointer-events: none;
      opacity: 0;
      transform: translateY(-4px);
      transition:
        opacity 140ms ease,
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card.is-expanded .badge {
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 260ms ease 110ms,
        transform 360ms cubic-bezier(0.22, 1, 0.36, 1) 90ms;
    }

    /* Expanded bottom-left editorial title + subtitle */
    .caption {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 13px;
      z-index: 3;
      display: flex;
      flex-direction: column;
      gap: 3px;
      pointer-events: none;
      opacity: 0;
      transform: translateY(8px);
      transition:
        opacity 120ms ease,
        transform 200ms ease;
    }

    .card.is-expanded .caption {
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 280ms ease 110ms,
        transform 380ms cubic-bezier(0.22, 1, 0.36, 1) 80ms;
    }

    .title {
      font-size: 16.5px;
      font-weight: 650;
      letter-spacing: -0.02em;
      line-height: 1.15;
      color: #FFFFFF;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .subtitle {
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.025em;
      line-height: 1.25;
      color: rgba(255, 255, 255, 0.82);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .art-svg,
      .spine,
      .badge,
      .caption {
        transition: none !important;
      }
    }
  </style>

  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <filter id="heg-grain-filter" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
      </filter>
    </defs>
  </svg>

  <div class="gallery" role="region" aria-label="Hover expand atmospheric gallery" data-radius="xl">
    ${SCENES.map((scene, i) => `
      <button
        type="button"
        class="card${i === 0 ? ' is-expanded' : ''}"
        data-index="${i}"
        aria-expanded="${i === 0 ? 'true' : 'false'}"
        aria-pressed="${i === 0 ? 'true' : 'false'}"
        aria-label="${scene.title} — ${scene.subtitle}"
      >
        <div class="art">${scene.renderArt()}</div>
        <svg class="grain" aria-hidden="true"><rect width="100%" height="100%" filter="url(#heg-grain-filter)"/></svg>
        <div class="vignette" aria-hidden="true"></div>
        <div class="spine" aria-hidden="true">
          <span class="spine-label">${scene.spine}</span>
        </div>
        <span class="badge" aria-hidden="true">${scene.num} / 05</span>
        <div class="caption" aria-hidden="true">
          <span class="title">${scene.title}</span>
          <span class="subtitle">${scene.subtitle}</span>
        </div>
      </button>
    `).join('')}
  </div>
`;

export class PgHoverExpandGallery extends HTMLElement {
  static observedAttributes = ['active', 'trigger', 'radius'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._gallery = this.shadowRoot.querySelector('.gallery');
    this._cards = Array.from(this.shadowRoot.querySelectorAll('.card'));

    this._activeIndex = 0;
    this._trigger = 'hover';
    this._radius = 'xl';

    this._onClick = this._onClick.bind(this);
    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._gallery.addEventListener('click', this._onClick);
    this._gallery.addEventListener('keydown', this._onKeyDown);
    for (const card of this._cards) {
      card.addEventListener('pointerenter', this._onPointerEnter);
    }
  }

  disconnectedCallback() {
    this._gallery.removeEventListener('click', this._onClick);
    this._gallery.removeEventListener('keydown', this._onKeyDown);
    for (const card of this._cards) {
      card.removeEventListener('pointerenter', this._onPointerEnter);
    }
  }

  attributeChangedCallback() {
    this._syncFromAttributes();
  }

  reset() {
    this._activeIndex = 0;
    this._trigger = 'hover';
    this._radius = 'xl';
    this.setAttribute('active', '0');
    this.setAttribute('trigger', 'hover');
    this.setAttribute('radius', 'xl');
    this._applyState();
  }

  _syncFromAttributes() {
    const rawIdx = parseInt(this.getAttribute('active') ?? '0', 10);
    this._activeIndex = Number.isFinite(rawIdx) ? Math.max(0, Math.min(SCENES.length - 1, rawIdx)) : 0;

    const rawTrigger = (this.getAttribute('trigger') || 'hover').trim().toLowerCase();
    this._trigger = rawTrigger === 'click' ? 'click' : 'hover';

    const rawRadius = (this.getAttribute('radius') || 'xl').trim().toLowerCase();
    this._radius = rawRadius === 'lg' ? 'lg' : 'xl';

    this._applyState();
  }

  _applyState() {
    this._gallery.dataset.radius = this._radius;
    this._cards.forEach((card, i) => {
      const expanded = i === this._activeIndex;
      card.classList.toggle('is-expanded', expanded);
      card.setAttribute('aria-expanded', String(expanded));
      card.setAttribute('aria-pressed', String(expanded));
    });
  }

  _select(idx, { focus = false, emit = true } = {}) {
    const next = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    if (next === this._activeIndex) {
      if (focus) this._cards[next]?.focus();
      return;
    }
    this._activeIndex = next;
    this.setAttribute('active', String(next));
    this._applyState();

    if (focus) {
      this._cards[next]?.focus();
    }

    if (emit) {
      const scene = SCENES[next];
      this.dispatchEvent(new CustomEvent('pg-gallery-select', {
        bubbles: true,
        composed: true,
        detail: { index: next, id: scene.id, title: scene.title }
      }));
    }
  }

  _onPointerEnter(e) {
    if (this._trigger !== 'hover') return;
    if (e.pointerType === 'touch') return;
    const card = e.currentTarget;
    const idx = parseInt(card.dataset.index || '0', 10);
    this._select(idx, { focus: false, emit: true });
  }

  _onClick(e) {
    const card = e.target.closest('.card');
    if (!card) return;
    const idx = parseInt(card.dataset.index || '0', 10);
    this._select(idx, { focus: false, emit: true });
  }

  _onKeyDown(e) {
    const { key } = e;
    if (key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      this._select(this._activeIndex + 1, { focus: true, emit: true });
    } else if (key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      this._select(this._activeIndex - 1, { focus: true, emit: true });
    } else if (key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      this._select(0, { focus: true, emit: true });
    } else if (key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      this._select(SCENES.length - 1, { focus: true, emit: true });
    }
  }
}

if (!customElements.get('pg-hover-expand-gallery')) {
  customElements.define('pg-hover-expand-gallery', PgHoverExpandGallery);
}
