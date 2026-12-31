const PAGE_W = 176;
const PAGE_H = 232;
const PASS_REST_X = 46;
const PASS_PULL_X = 114;

const STAMP_DEFS = [
  {
    id: 'tokyo',
    city: 'TOKYO',
    sub: 'IMMIGRATION · JPN',
    code: 'HND · 08',
    date: '28 DEC 2026',
    shape: 'circle',
    color: '#1D4ED8',
    rgb: [29, 78, 216]
  },
  {
    id: 'paris',
    city: 'PARIS',
    sub: 'ENTRÉE · FRANCE',
    code: 'CDG · 2E',
    date: '28 DEC 2026',
    shape: 'oval',
    color: '#DC2626',
    rgb: [220, 38, 38]
  },
  {
    id: 'newyork',
    city: 'NEW YORK',
    sub: 'ADMITTED · U.S.A.',
    code: 'JFK · T4',
    date: '28 DEC 2026',
    shape: 'rect',
    color: '#047857',
    rgb: [4, 120, 87]
  },
  {
    id: 'approved',
    city: 'APPROVED',
    sub: 'PENG LET · VISA',
    code: 'VIP · 01',
    date: '28 DEC 2026',
    shape: 'circle',
    color: '#1E3A8A',
    rgb: [30, 58, 138]
  }
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function seededRand(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: 356px;
      max-width: 100%;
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

    .stage {
      position: relative;
      width: 356px;
      max-width: 100%;
      height: 254px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      perspective: 1250px;
    }

    /* Ambient grounded shadow */
    .book-shadow {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 186px;
      height: 230px;
      border-radius: 16px;
      transform: translate(-54%, -46%);
      background: radial-gradient(ellipse at 50% 55%, var(--pg-fp-shadow, rgba(15, 23, 42, 0.28)) 0%, rgba(15, 23, 42, 0.11) 52%, transparent 78%);
      filter: blur(12px);
      pointer-events: none;
      transition:
        transform 640ms cubic-bezier(0.22, 1, 0.36, 1),
        width 640ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 420ms ease;
    }

    .stage.is-open .book-shadow {
      width: 326px;
      transform: translate(-50%, -45%);
    }

    /* Main passport assembly */
    .passport-wrap {
      position: relative;
      width: 176px;
      height: 232px;
      transform-style: preserve-3d;
      transform: translateX(-16px) rotateZ(-1.2deg);
      transition: transform 680ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage.is-open .passport-wrap {
      transform: translateX(76px) rotateZ(0deg);
    }

    .passport-wrap.is-thumping {
      animation: page-thump 210ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes page-thump {
      0% { transform: translateX(76px) scale(1); }
      35% { transform: translateX(76px) scale(0.986) translateY(1.5px); }
      100% { transform: translateX(76px) scale(1); }
    }

    /* Physical Boarding Pass tucked behind top-right of right page */
    .boarding-pass {
      position: absolute;
      top: 24px;
      right: 6px;
      width: 152px;
      height: 100px;
      border-radius: 12px;
      background: linear-gradient(160deg, #FFFDF9 0%, #FBF6EE 100%);
      border: 1px solid rgba(28, 25, 23, 0.11);
      box-shadow:
        0 10px 22px -8px rgba(15, 23, 42, 0.24),
        0 2px 6px rgba(15, 23, 42, 0.10),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
      transform-origin: left center;
      transform: translate3d(46px, 0, -4px) rotate(2.4deg);
      cursor: grab;
      touch-action: none;
      overflow: hidden;
      z-index: 1;
      transition: box-shadow 220ms ease;
    }

    .boarding-pass.is-dragging {
      cursor: grabbing;
      box-shadow:
        0 16px 30px -10px rgba(15, 23, 42, 0.32),
        0 4px 10px rgba(15, 23, 42, 0.14),
        inset 0 1px 0 rgba(255, 255, 255, 0.98);
    }

    .boarding-pass:focus-visible {
      outline: 2px solid #F43F5E;
      outline-offset: 2px;
    }

    .bp-header {
      height: 26px;
      padding: 0 10px;
      background: linear-gradient(105deg, #F43F5E 0%, #E11D48 100%);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
    }

    .bp-header-right {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      opacity: 0.95;
    }

    .bp-body {
      padding: 9px 10px 8px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: calc(100% - 26px);
      position: relative;
    }

    /* Perforated ticket tear line & notches */
    .bp-body::before,
    .bp-body::after {
      content: "";
      position: absolute;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--pg-fp-notch, #EFECE6);
      right: 45px;
      box-shadow: inset 0 0 0 1px rgba(28, 25, 23, 0.08);
    }

    .bp-body::before { top: -5px; }
    .bp-body::after { bottom: -5px; }

    .bp-route-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }

    .bp-route-main {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .bp-label {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 7px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #9A8C7D;
      text-transform: uppercase;
    }

    .bp-codes {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 13px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #1B2430;
      line-height: 1;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .bp-arrow {
      color: #F43F5E;
      font-size: 11px;
    }

    .bp-stub-tag {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      padding-left: 7px;
      border-left: 1px dashed rgba(244, 63, 94, 0.34);
    }

    .bp-stub-route {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 800;
      color: #F43F5E;
      letter-spacing: 0.02em;
      line-height: 1.15;
    }

    .bp-stub-sub {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 6.8px;
      font-weight: 600;
      color: #78716C;
      letter-spacing: 0.04em;
    }

    .bp-meta-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      border-top: 1px solid rgba(28, 25, 23, 0.07);
      padding-top: 6px;
    }

    .bp-seat {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 750;
      color: #1B365D;
      letter-spacing: 0.03em;
    }

    .bp-barcode {
      display: flex;
      align-items: stretch;
      gap: 1.5px;
      height: 14px;
      opacity: 0.82;
    }

    .bp-barcode i {
      display: block;
      background: #1B2430;
      border-radius: 0.5px;
    }

    /* Multi-layer stacked paper edge block on right & bottom */
    .paper-thickness {
      position: absolute;
      inset: 3px -6px 3px 6px;
      border-radius: 4px 13px 13px 4px;
      background:
        repeating-linear-gradient(
          90deg,
          #F6F1E4 0px,
          #F6F1E4 1px,
          #DDD4C1 1px,
          #DDD4C1 2px
        );
      border: 1px solid rgba(27, 54, 93, 0.22);
      box-shadow:
        2px 2px 0 #132847,
        4px 6px 14px rgba(15, 23, 42, 0.18);
      transform: translateZ(-2px);
      pointer-events: none;
      z-index: 2;
    }

    /* Stationary Right Inner Visa Page */
    .right-page {
      position: absolute;
      inset: 0;
      border-radius: 5px 15px 15px 5px;
      background:
        radial-gradient(circle at 75% 24%, rgba(229, 193, 123, 0.12) 0%, transparent 55%),
        radial-gradient(circle at 28% 82%, rgba(27, 54, 93, 0.06) 0%, transparent 50%),
        linear-gradient(90deg, #E8E0CE 0%, #F7F2E6 8%, #FBF8F0 52%, #F6F0E3 100%);
      border: 1px solid rgba(27, 54, 93, 0.18);
      box-shadow:
        inset 12px 0 18px -10px rgba(27, 54, 93, 0.22),
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        0 10px 26px -12px rgba(15, 23, 42, 0.26);
      overflow: hidden;
      z-index: 3;
      transform: translateZ(0px);
    }

    .page-watermark {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 0.48;
    }

    .right-page-header {
      position: absolute;
      top: 10px;
      left: 14px;
      right: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      z-index: 4;
      pointer-events: none;
    }

    .visa-title {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8px;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: rgba(27, 54, 93, 0.56);
    }

    .close-btn {
      pointer-events: auto;
      appearance: none;
      height: 22px;
      padding: 0 8px;
      border-radius: 999px;
      border: 1px solid rgba(27, 54, 93, 0.18);
      background: rgba(255, 253, 248, 0.88);
      color: #1B365D;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      opacity: 0;
      transform: scale(0.92);
      transition:
        opacity 220ms ease 260ms,
        transform 240ms cubic-bezier(0.22, 1.3, 0.36, 1) 260ms,
        background-color 140ms ease,
        color 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    .stage.is-open .close-btn {
      opacity: 1;
      transform: scale(1);
    }

    .close-btn:hover {
      background: #1B365D;
      border-color: #1B365D;
      color: #F5E6C4;
    }

    .close-btn:active {
      transform: scale(0.93);
    }

    .close-btn:focus-visible {
      outline: 2px solid #1B365D;
      outline-offset: 2px;
    }

    .stamp-hint {
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 7.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: rgba(27, 54, 93, 0.44);
      pointer-events: none;
      z-index: 3;
      transition: opacity 260ms ease;
    }

    .stamp-canvas {
      position: absolute;
      inset: 0;
      width: 176px;
      height: 232px;
      display: block;
      z-index: 3;
      cursor: crosshair;
      outline: none;
    }

    .stage:not(.is-open) .stamp-canvas {
      pointer-events: none;
    }

    /* 3D Rotating Front Cover Assembly */
    .cover-pivot {
      position: absolute;
      inset: 0;
      transform-origin: left center;
      transform-style: preserve-3d;
      transform: translateZ(2px) rotateY(0deg);
      transition: transform 700ms cubic-bezier(0.26, 0.94, 0.34, 1);
      z-index: 6;
    }

    .stage.is-open .cover-pivot {
      transform: translateZ(2px) rotateY(-150deg);
    }

    .cover-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    /* Front Leather Cover */
    .cover-front {
      border-radius: 5px 15px 15px 5px;
      background:
        radial-gradient(125% 95% at 18% 12%, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0.02) 44%, transparent 72%),
        radial-gradient(90% 80% at 88% 92%, rgba(8, 18, 36, 0.42) 0%, transparent 65%),
        repeating-radial-gradient(circle at 0 0, rgba(255, 255, 255, 0.024) 0 1px, transparent 1px 3.5px),
        linear-gradient(155deg, #224372 0%, #1B365D 48%, #132847 100%);
      border: 1px solid var(--pg-fp-cover-rim, rgba(229, 193, 123, 0.24));
      box-shadow:
        inset 1px 1px 0 rgba(255, 255, 255, 0.16),
        inset -1px -1px 0 rgba(7, 15, 30, 0.55),
        inset 10px 0 12px -8px rgba(7, 15, 30, 0.65),
        0 16px 32px -12px rgba(10, 22, 44, 0.45);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 18px 16px 16px 20px;
      cursor: pointer;
      overflow: hidden;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }

    /* Stitched leather blind-debossed border */
    .cover-front::before {
      content: "";
      position: absolute;
      inset: 7px 7px 7px 14px;
      border-radius: 3px 10px 10px 3px;
      border: 1px solid rgba(229, 193, 123, 0.24);
      box-shadow: inset 0 1px 0 rgba(8, 17, 34, 0.45);
      pointer-events: none;
    }

    /* Spine hinge crease */
    .cover-spine {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 12px;
      background: linear-gradient(
        90deg,
        rgba(9, 20, 38, 0.46) 0%,
        rgba(255, 255, 255, 0.11) 34%,
        rgba(9, 20, 38, 0.32) 68%,
        rgba(255, 255, 255, 0.09) 88%,
        transparent 100%
      );
      pointer-events: none;
    }

    /* Subtle metallic foil sheen sweep on hover */
    .cover-sheen {
      position: absolute;
      inset: -40%;
      background: linear-gradient(
        118deg,
        transparent 38%,
        rgba(247, 226, 173, 0.16) 49%,
        rgba(255, 248, 224, 0.26) 51%,
        transparent 62%
      );
      transform: translateX(-56%);
      transition: transform 680ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .cover-front:hover .cover-sheen {
      transform: translateX(48%);
    }

    .cover-front:focus-visible {
      box-shadow:
        0 0 0 2px #E5C17B,
        0 16px 32px -12px rgba(10, 22, 44, 0.45);
    }

    .foil-top {
      position: relative;
      z-index: 2;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8px;
      font-weight: 700;
      letter-spacing: 0.24em;
      color: #E5C17B;
      text-shadow: 0 1px 1px rgba(8, 18, 36, 0.72);
      text-transform: uppercase;
    }

    .foil-emblem {
      position: relative;
      z-index: 2;
      width: 82px;
      height: 82px;
      filter: drop-shadow(0 1px 1px rgba(8, 18, 36, 0.72));
    }

    .foil-bottom {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
      width: 100%;
    }

    .foil-title {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 750;
      letter-spacing: 0.16em;
      color: #E5C17B;
      text-shadow: 0 1px 1px rgba(8, 18, 36, 0.72);
      white-space: nowrap;
    }

    .foil-chip {
      width: 24px;
      height: 13px;
      opacity: 0.88;
      filter: drop-shadow(0 1px 1px rgba(8, 18, 36, 0.65));
    }

    /* Inner Left Cover Page (Backface of cover) */
    .cover-inside {
      transform: rotateY(180deg);
      border-radius: 15px 5px 5px 15px;
      background:
        radial-gradient(circle at 26% 24%, rgba(229, 193, 123, 0.16) 0%, transparent 56%),
        linear-gradient(270deg, #E2D9C4 0%, #F5F0E3 9%, #FAF7EE 55%, #F4EFE2 100%);
      border: 1px solid rgba(27, 54, 93, 0.18);
      box-shadow:
        inset -14px 0 20px -10px rgba(27, 54, 93, 0.28),
        inset 1px 1px 0 rgba(255, 255, 255, 0.9);
      padding: 16px 14px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }

    .id-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(27, 54, 93, 0.12);
      padding-bottom: 7px;
    }

    .id-brand {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: #1B365D;
    }

    .id-num {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8px;
      font-weight: 700;
      color: #B45309;
    }

    .id-body {
      display: grid;
      grid-template-columns: 46px 1fr;
      gap: 10px;
      align-items: center;
      margin: 10px 0 auto;
    }

    .id-avatar {
      width: 46px;
      height: 58px;
      border-radius: 6px;
      background:
        radial-gradient(circle at 50% 34%, #E5C17B 0%, #1B365D 78%);
      border: 1px solid rgba(27, 54, 93, 0.22);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .id-fields {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .id-field-k {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 6.5px;
      letter-spacing: 0.1em;
      color: rgba(27, 54, 93, 0.52);
      line-height: 1;
    }

    .id-field-v {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 750;
      color: #1B365D;
      line-height: 1.25;
      letter-spacing: 0.03em;
    }

    .id-stamp-counter {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 8px;
      border-radius: 7px;
      background: rgba(27, 54, 93, 0.055);
      border: 1px dashed rgba(27, 54, 93, 0.16);
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 7.5px;
      color: #1B365D;
      margin-bottom: 8px;
    }

    .id-mrz {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 6.6px;
      line-height: 1.45;
      letter-spacing: 0.07em;
      color: rgba(27, 54, 93, 0.58);
      border-top: 1px solid rgba(27, 54, 93, 0.10);
      padding-top: 6px;
      white-space: nowrap;
      overflow: hidden;
    }

    @media (prefers-reduced-motion: reduce) {
      .passport-wrap,
      .cover-pivot,
      .book-shadow,
      .cover-sheen,
      .close-btn {
        transition-duration: 0.01ms !important;
      }
      .passport-wrap.is-thumping {
        animation: none !important;
      }
    }
  </style>

  <div class="stage" id="stage">
    <div class="book-shadow" aria-hidden="true"></div>

    <div class="passport-wrap" id="passport-wrap">
      <!-- Pullable Boarding Pass -->
      <div class="boarding-pass drag-handle" id="boarding-pass" role="button" tabindex="0" aria-label="Pull boarding pass TYO to SFO" aria-expanded="false">
        <div class="bp-header">
          <span>BOARDING</span>
          <span class="bp-header-right">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/>
            </svg>
            <span>PL·121</span>
          </span>
        </div>
        <div class="bp-body">
          <div class="bp-route-row">
            <div class="bp-route-main">
              <span class="bp-label">ROUTE</span>
              <span class="bp-codes">TYO<span class="bp-arrow">→</span>SFO</span>
            </div>
            <div class="bp-stub-tag">
              <span class="bp-stub-route">TYO</span>
              <span class="bp-stub-sub">→SFO</span>
            </div>
          </div>
          <div class="bp-meta-row">
            <span class="bp-seat">SEAT 1A · GATE 12</span>
            <span class="bp-barcode" aria-hidden="true">
              <i style="width:1.5px"></i><i style="width:3px"></i><i style="width:1px"></i><i style="width:2px"></i><i style="width:1px"></i><i style="width:2.5px"></i><i style="width:1.5px"></i><i style="width:2px"></i>
            </span>
          </div>
        </div>
      </div>

      <!-- Layered Paper Block Thickness -->
      <div class="paper-thickness" aria-hidden="true"></div>

      <!-- Stationary Right Inner Visa Page -->
      <div class="right-page">
        <svg class="page-watermark" viewBox="0 0 176 232" fill="none" aria-hidden="true">
          <g stroke="#1B365D" stroke-opacity="0.09" stroke-width="0.7">
            <circle cx="88" cy="116" r="64" stroke-dasharray="2 3"/>
            <circle cx="88" cy="116" r="46"/>
            <ellipse cx="88" cy="116" rx="26" ry="46"/>
            <ellipse cx="88" cy="116" rx="46" ry="18"/>
            <line x1="20" y1="116" x2="156" y2="116"/>
            <line x1="88" y1="48" x2="88" y2="184"/>
          </g>
          <g stroke="#B45309" stroke-opacity="0.10" stroke-width="0.6">
            <path d="M16 42 Q88 30 160 42"/>
            <path d="M16 192 Q88 204 160 192"/>
          </g>
        </svg>

        <div class="right-page-header">
          <span class="visa-title">VISAS · 08</span>
          <button type="button" class="close-btn" id="close-btn" aria-label="Close passport">Close</button>
        </div>

        <canvas class="stamp-canvas trigger" id="stamp-canvas" role="button" tabindex="0" aria-label="Click inner page to apply entry stamp"></canvas>

        <div class="stamp-hint" id="stamp-hint">
          <span>TAP PAGE TO STAMP</span>
          <span id="next-stamp-label">TOKYO</span>
        </div>
      </div>

      <!-- Rotating 3D Front Cover -->
      <div class="cover-pivot" id="cover-pivot">
        <div class="cover-face cover-front trigger" id="cover-front" role="button" tabindex="0" aria-label="Open 3D Field Passport" aria-expanded="false">
          <div class="cover-spine" aria-hidden="true"></div>
          <div class="cover-sheen" aria-hidden="true"></div>

          <div class="foil-top">FIELD EDITION</div>

          <svg class="foil-emblem" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="pg-fp-gold" x1="12" y1="8" x2="86" y2="88" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#F7DF9C"/>
                <stop offset="50%" stop-color="#E5C17B"/>
                <stop offset="100%" stop-color="#B98E3F"/>
              </linearGradient>
            </defs>
            <circle cx="48" cy="48" r="37" stroke="url(#pg-fp-gold)" stroke-width="1.2" stroke-opacity="0.45" stroke-dasharray="2 3"/>
            <circle cx="48" cy="48" r="30" stroke="url(#pg-fp-gold)" stroke-width="1.7"/>
            <ellipse cx="48" cy="48" rx="14.5" ry="30" stroke="url(#pg-fp-gold)" stroke-width="1.25"/>
            <ellipse cx="48" cy="48" rx="24" ry="30" stroke="url(#pg-fp-gold)" stroke-width="0.9" stroke-opacity="0.72"/>
            <line x1="18" y1="48" x2="78" y2="48" stroke="url(#pg-fp-gold)" stroke-width="1.25"/>
            <line x1="48" y1="18" x2="48" y2="78" stroke="url(#pg-fp-gold)" stroke-width="1.15"/>
            <path d="M22.5 34.5 Q48 41.5 73.5 34.5" stroke="url(#pg-fp-gold)" stroke-width="1.15"/>
            <path d="M22.5 61.5 Q48 54.5 73.5 61.5" stroke="url(#pg-fp-gold)" stroke-width="1.15"/>
            <circle cx="48" cy="11" r="2" fill="url(#pg-fp-gold)"/>
            <circle cx="48" cy="85" r="2" fill="url(#pg-fp-gold)"/>
          </svg>

          <div class="foil-bottom">
            <div class="foil-title">PASSPORT · PENG LET</div>
            <svg class="foil-chip" viewBox="0 0 28 15" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="26" height="13" rx="2.5" stroke="#E5C17B" stroke-width="1.3"/>
              <line x1="1" y1="7.5" x2="10" y2="7.5" stroke="#E5C17B" stroke-width="1.2"/>
              <line x1="18" y1="7.5" x2="27" y2="7.5" stroke="#E5C17B" stroke-width="1.2"/>
              <circle cx="14" cy="7.5" r="3.2" stroke="#E5C17B" stroke-width="1.2"/>
            </svg>
          </div>
        </div>

        <div class="cover-face cover-inside" aria-hidden="true">
          <div class="id-header">
            <span class="id-brand">PENG LET</span>
            <span class="id-num">NO. PL-0121</span>
          </div>

          <div class="id-body">
            <div class="id-avatar">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="11" stroke="#F7DF9C" stroke-width="1.3"/>
                <ellipse cx="16" cy="16" rx="5.5" ry="11" stroke="#F7DF9C" stroke-width="1"/>
                <line x1="5" y1="16" x2="27" y2="16" stroke="#F7DF9C" stroke-width="1"/>
              </svg>
            </div>
            <div class="id-fields">
              <div>
                <div class="id-field-k">HOLDER</div>
                <div class="id-field-v">FIELD DESIGNER</div>
              </div>
              <div>
                <div class="id-field-k">ISSUED / EXP</div>
                <div class="id-field-v">DEC 26 · DEC 36</div>
              </div>
            </div>
          </div>

          <div class="id-stamp-counter">
            <span>STAMPS LOGGED</span>
            <strong id="stamp-count">00</strong>
          </div>

          <div class="id-mrz">
            P&lt;PGLPENGLET&lt;&lt;FIELD&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>
            PL0121998&lt;TYO261228SFO&lt;&lt;&lt;04
          </div>
        </div>
      </div>
    </div>
  </div>
`;

export class Pg3dFieldPassport extends HTMLElement {
  static get observedAttributes() {
    return ['open', 'boarding-pass'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._wrap = this.shadowRoot.getElementById('passport-wrap');
    this._coverFront = this.shadowRoot.getElementById('cover-front');
    this._closeBtn = this.shadowRoot.getElementById('close-btn');
    this._boardingPass = this.shadowRoot.getElementById('boarding-pass');
    this._canvas = this.shadowRoot.getElementById('stamp-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._stampCountEl = this.shadowRoot.getElementById('stamp-count');
    this._nextStampLabel = this.shadowRoot.getElementById('next-stamp-label');

    this._isOpen = false;
    this._passPulled = false;
    this._passX = PASS_REST_X;
    this._passTargetX = PASS_REST_X;
    this._passVel = 0;
    this._passDragging = false;
    this._passDragMoved = false;
    this._passStartClientX = 0;
    this._passStartX = PASS_REST_X;
    this._passScale = 1;

    this._stamps = [];
    this._stampIdx = 0;
    this._dpr = 2;
    this._raf = 0;
    this._lastTs = 0;
    this._thumpTimer = 0;

    this._onCoverClick = this._onCoverClick.bind(this);
    this._onCoverKey = this._onCoverKey.bind(this);
    this._onCloseClick = this._onCloseClick.bind(this);
    this._onCanvasClick = this._onCanvasClick.bind(this);
    this._onCanvasKey = this._onCanvasKey.bind(this);
    this._onPassDown = this._onPassDown.bind(this);
    this._onPassMove = this._onPassMove.bind(this);
    this._onPassUp = this._onPassUp.bind(this);
    this._onPassKey = this._onPassKey.bind(this);
    this._tick = this._tick.bind(this);
  }

  connectedCallback() {
    this._setupCanvas();
    this._syncFromAttributes();
    this._applyPassTransform();

    this._coverFront.addEventListener('click', this._onCoverClick);
    this._coverFront.addEventListener('keydown', this._onCoverKey);
    this._closeBtn.addEventListener('click', this._onCloseClick);
    this._canvas.addEventListener('click', this._onCanvasClick);
    this._canvas.addEventListener('keydown', this._onCanvasKey);
    this._boardingPass.addEventListener('pointerdown', this._onPassDown);
    this._boardingPass.addEventListener('keydown', this._onPassKey);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearTimeout(this._thumpTimer);
    this._coverFront.removeEventListener('click', this._onCoverClick);
    this._coverFront.removeEventListener('keydown', this._onCoverKey);
    this._closeBtn.removeEventListener('click', this._onCloseClick);
    this._canvas.removeEventListener('click', this._onCanvasClick);
    this._canvas.removeEventListener('keydown', this._onCanvasKey);
    this._boardingPass.removeEventListener('pointerdown', this._onPassDown);
    this._boardingPass.removeEventListener('keydown', this._onPassKey);
    window.removeEventListener('pointermove', this._onPassMove);
    window.removeEventListener('pointerup', this._onPassUp);
    window.removeEventListener('pointercancel', this._onPassUp);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._syncFromAttributes();
  }

  _prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _setupCanvas() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._dpr = dpr;
    this._canvas.width = Math.round(PAGE_W * dpr);
    this._canvas.height = Math.round(PAGE_H * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._drawStamps();
  }

  _syncFromAttributes() {
    const rawOpen = this.getAttribute('open');
    const wantOpen = rawOpen === '' || rawOpen === 'true';
    if (wantOpen !== this._isOpen) {
      this._setOpen(wantOpen, false);
    }

    const rawPass = this.getAttribute('boarding-pass');
    const wantPass = rawPass === '' || rawPass === 'true';
    if (wantPass !== this._passPulled) {
      this._setPassPulled(wantPass, false);
    }
  }

  stampNow() {
    if (!this._isOpen) {
      this._setOpen(true, true);
    }
    const presetPts = [
      [88, 92],
      [62, 152],
      [118, 146],
      [92, 186],
      [68, 78],
      [122, 96]
    ];
    const [x, y] = presetPts[this._stamps.length % presetPts.length];
    this._addStamp(x, y);
  }

  reset() {
    this._stamps = [];
    this._stampIdx = 0;
    this._stampCountEl.textContent = '00';
    this._nextStampLabel.textContent = STAMP_DEFS[0].city;
    this._setOpen(false, false);
    this._setPassPulled(false, false);
    this._passX = PASS_REST_X;
    this._passVel = 0;
    this._applyPassTransform();
    this._drawStamps();
  }

  _setOpen(open, emit = true) {
    this._isOpen = open;
    this._stage.classList.toggle('is-open', open);
    this._coverFront.setAttribute('aria-expanded', String(open));
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-passport-toggle', {
        bubbles: true,
        composed: true,
        detail: { open }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'open', value: open }
      }));
    }
  }

  _setPassPulled(pulled, emit = true) {
    this._passPulled = pulled;
    this._passTargetX = pulled ? PASS_PULL_X : PASS_REST_X;
    this._boardingPass.setAttribute('aria-expanded', String(pulled));
    if (this._prefersReducedMotion()) {
      this._passX = this._passTargetX;
      this._passVel = 0;
      this._applyPassTransform();
    } else {
      this._startLoop();
    }
    if (emit) {
      this.dispatchEvent(new CustomEvent('pg-boarding-pass-toggle', {
        bubbles: true,
        composed: true,
        detail: { pulled }
      }));
      this.dispatchEvent(new CustomEvent('pg-param-change', {
        bubbles: true,
        composed: true,
        detail: { param: 'boarding-pass', value: pulled }
      }));
    }
  }

  _onCoverClick(event) {
    event.stopPropagation();
    if (!this._isOpen) {
      this._setOpen(true, true);
    }
  }

  _onCoverKey(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._setOpen(!this._isOpen, true);
    }
  }

  _onCloseClick(event) {
    event.stopPropagation();
    this._setOpen(false, true);
  }

  _onPassDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation();

    const stageRect = this._stage.getBoundingClientRect();
    this._passScale = stageRect.width ? 356 / stageRect.width : 1;
    this._passDragging = true;
    this._passDragMoved = false;
    this._passStartClientX = event.clientX;
    this._passStartX = this._passX;
    this._passVel = 0;
    this._boardingPass.classList.add('is-dragging');

    try {
      this._boardingPass.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }

    window.addEventListener('pointermove', this._onPassMove);
    window.addEventListener('pointerup', this._onPassUp);
    window.addEventListener('pointercancel', this._onPassUp);
  }

  _onPassMove(event) {
    if (!this._passDragging) return;
    const dx = (event.clientX - this._passStartClientX) * this._passScale;
    if (Math.abs(dx) > 5) this._passDragMoved = true;

    let next = this._passStartX + dx;
    if (next < PASS_REST_X) {
      next = PASS_REST_X - (PASS_REST_X - next) * 0.22;
    } else if (next > PASS_PULL_X) {
      next = PASS_PULL_X + (next - PASS_PULL_X) * 0.25;
    }
    this._passX = clamp(next, PASS_REST_X - 14, PASS_PULL_X + 26);
    this._applyPassTransform();
  }

  _onPassUp(event) {
    if (!this._passDragging) return;
    event.stopPropagation();
    this._passDragging = false;
    this._boardingPass.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this._onPassMove);
    window.removeEventListener('pointerup', this._onPassUp);
    window.removeEventListener('pointercancel', this._onPassUp);

    if (!this._passDragMoved) {
      this._setPassPulled(!this._passPulled, true);
    } else {
      const mid = (PASS_REST_X + PASS_PULL_X) * 0.5;
      this._setPassPulled(this._passX >= mid, true);
    }
  }

  _onPassKey(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._setPassPulled(!this._passPulled, true);
    }
  }

  _applyPassTransform() {
    const t = clamp((this._passX - PASS_REST_X) / (PASS_PULL_X - PASS_REST_X), -0.2, 1.3);
    const rot = 2.4 - t * 2.1;
    const liftY = -t * 5;
    this._boardingPass.style.transform = `translate3d(${this._passX.toFixed(2)}px, ${liftY.toFixed(2)}px, -4px) rotate(${rot.toFixed(2)}deg)`;
  }

  _onCanvasClick(event) {
    if (!this._isOpen) return;
    event.stopPropagation();
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) * (PAGE_W / rect.width);
    const y = (event.clientY - rect.top) * (PAGE_H / rect.height);
    if (y < 32 && x > PAGE_W - 60) return; // Close button corner
    this._addStamp(clamp(x, 38, PAGE_W - 38), clamp(y, 50, PAGE_H - 42));
  }

  _onCanvasKey(event) {
    if (!this._isOpen) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.stampNow();
    }
  }

  _addStamp(x, y) {
    const def = STAMP_DEFS[this._stampIdx % STAMP_DEFS.length];
    this._stampIdx += 1;

    const seed = Math.floor(performance.now() * 13 + this._stampIdx * 97);
    const rng = seededRand(seed);
    const angle = ((rng() * 30 - 15) * Math.PI) / 180;
    const stamp = {
      def,
      x,
      y,
      angle,
      seed,
      age: this._prefersReducedMotion() ? 1 : 0
    };

    this._stamps.push(stamp);
    if (this._stamps.length > 12) {
      this._stamps.shift();
    }

    this._stampCountEl.textContent = String(this._stamps.length).padStart(2, '0');
    this._nextStampLabel.textContent = STAMP_DEFS[this._stampIdx % STAMP_DEFS.length].city;

    if (!this._prefersReducedMotion()) {
      this._wrap.classList.remove('is-thumping');
      void this._wrap.offsetWidth;
      this._wrap.classList.add('is-thumping');
      clearTimeout(this._thumpTimer);
      this._thumpTimer = setTimeout(() => this._wrap.classList.remove('is-thumping'), 220);
    }

    this.dispatchEvent(new CustomEvent('pg-passport-stamp', {
      bubbles: true,
      composed: true,
      detail: { city: def.city, count: this._stamps.length, x: Math.round(x), y: Math.round(y) }
    }));

    this._drawStamps();
    this._startLoop();
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  _tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - this._lastTs) / 1000));
    this._lastTs = now;

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (dpr !== this._dpr) this._setupCanvas();

    let needMore = false;

    // Spring physics for boarding pass slide
    if (!this._passDragging) {
      const k = 260;
      const c = 18.5;
      const ax = (this._passTargetX - this._passX) * k - this._passVel * c;
      this._passVel += ax * dt;
      this._passX += this._passVel * dt;
      this._applyPassTransform();

      if (Math.abs(this._passTargetX - this._passX) > 0.15 || Math.abs(this._passVel) > 0.35) {
        needMore = true;
      } else {
        this._passX = this._passTargetX;
        this._passVel = 0;
        this._applyPassTransform();
      }
    }

    // Animate newly pressed ink stamps
    let stampsAnimating = false;
    for (const st of this._stamps) {
      if (st.age < 1) {
        st.age = Math.min(1, st.age + dt * 4.4);
        stampsAnimating = true;
      }
    }
    if (stampsAnimating) {
      this._drawStamps();
      needMore = true;
    }

    if (needMore) {
      this._raf = requestAnimationFrame(this._tick);
    } else {
      this._raf = 0;
    }
  }

  _drawStamps() {
    const ctx = this._ctx;
    ctx.clearRect(0, 0, PAGE_W, PAGE_H);

    for (const st of this._stamps) {
      const t = st.age;
      // Tactile stamp press-down bounce: 1.32 -> 0.94 -> 1.0
      let scale = 1;
      let alpha = 0.86;
      if (t < 1) {
        if (t < 0.45) {
          const p = t / 0.45;
          scale = 1.32 - 0.38 * (1 - (1 - p) * (1 - p));
          alpha = 0.25 + 0.65 * p;
        } else {
          const p = (t - 0.45) / 0.55;
          scale = 0.94 + 0.06 * (1 - Math.pow(1 - p, 3));
          alpha = 0.86;
        }
      }

      this._renderSingleStamp(ctx, st, scale, alpha);
    }
  }

  _renderSingleStamp(ctx, st, scale, alpha) {
    const { def, x, y, angle, seed } = st;
    const rng = seededRand(seed + 17);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = def.color;
    ctx.fillStyle = def.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (def.shape === 'circle') {
      // Double outer circle with micro-dashed inner ring
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, 24.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([1.6, 2.2]);
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(0, 0, 19.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Horizontal banner bars
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-24, -7.5);
      ctx.lineTo(24, -7.5);
      ctx.moveTo(-24, 7.5);
      ctx.lineTo(24, 7.5);
      ctx.stroke();

      // Tiny airplane glyph at top
      ctx.font = '700 6px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.code, 0, -14);

      ctx.font = '800 9.4px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(def.city, 0, 0.5);

      ctx.font = '700 5.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(def.date, 0, 13.5);
    } else if (def.shape === 'oval') {
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 29.5, 17.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '700 5.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.sub, 0, -9.5);

      ctx.font = '800 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(def.city, 0, 0.5);

      ctx.font = '700 5.6px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`${def.code} · 28 DEC`, 0, 9.8);
    } else {
      // Rounded immigration rectangle stamp
      const rw = 64;
      const rh = 40;
      ctx.lineWidth = 2.0;
      this._roundRect(ctx, -rw / 2, -rh / 2, rw, rh, 7);
      ctx.stroke();

      ctx.lineWidth = 0.85;
      this._roundRect(ctx, -rw / 2 + 3.5, -rh / 2 + 3.5, rw - 7, rh - 7, 4.5);
      ctx.stroke();

      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-rw / 2 + 4, -6.5);
      ctx.lineTo(rw / 2 - 4, -6.5);
      ctx.moveTo(-rw / 2 + 4, 7.5);
      ctx.lineTo(rw / 2 - 4, 7.5);
      ctx.stroke();

      ctx.font = '700 5.4px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.sub, 0, -11.5);

      ctx.font = '800 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(def.city, 0, 0.8);

      ctx.font = '700 5.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(def.date, 0, 12.2);
    }

    // Authentic porous rubber-ink grain texture (tiny paper-colored dropouts + micro ink flecks)
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 115; i += 1) {
      const gx = (rng() - 0.5) * 68;
      const gy = (rng() - 0.5) * 60;
      const gr = 0.45 + rng() * 1.15;
      ctx.globalAlpha = 0.22 + rng() * 0.42;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Micro ink bleed speckles around edge
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = def.color;
    for (let i = 0; i < 24; i += 1) {
      const a = rng() * Math.PI * 2;
      const r = 18 + rng() * 13;
      ctx.globalAlpha = 0.14 + rng() * 0.22;
      ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r * 0.85, 0.9, 0.9);
    }

    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

if (!customElements.get('pg-3d-field-passport')) {
  customElements.define('pg-3d-field-passport', Pg3dFieldPassport);
}
