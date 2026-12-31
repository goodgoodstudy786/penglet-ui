const STAGE_W = 324;
const PILL_W = 200;
const PILL_H = 122;
const CANVAS_W = 296; // +48px horizontal overscan on each side for clean counter-parallax
const CANVAS_H = PILL_H;
const STEP_X = 224; // 200px pill + 24px architectural gutter with 1px hairline
const AUTOPLAY_MS = 3200;

const SLIDES = [
  {
    index: 1,
    code: 'PIC 1',
    sans: 'APPLE OF',
    serif: 'MY EYE',
    fullTitle: 'APPLE OF MY EYE'
  },
  {
    index: 2,
    code: 'PIC 2',
    sans: 'THE ART OF',
    serif: 'TOUCH',
    fullTitle: 'THE ART OF TOUCH'
  },
  {
    index: 3,
    code: 'PIC 3',
    sans: 'OLIVE',
    serif: 'OBSESSION',
    fullTitle: 'OLIVE OBSESSION'
  },
  {
    index: 4,
    code: 'PIC 4',
    sans: '',
    serif: 'ADRIFT',
    fullTitle: 'ADRIFT'
  },
  {
    index: 5,
    code: 'PIC 5',
    sans: 'BEFORE THE',
    serif: 'SHOW',
    fullTitle: 'BEFORE THE SHOW'
  }
];

const COUNT = SLIDES.length;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapIndex(n) {
  return ((n % COUNT) + COUNT) % COUNT;
}

// Wrap signed delta into [-COUNT/2, +COUNT/2] for seamless infinite filmstrip
function wrapDelta(raw) {
  let d = raw % COUNT;
  if (d > COUNT / 2) d -= COUNT;
  if (d < -COUNT / 2) d += COUNT;
  return d;
}

function parseBoolAttr(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  const s = String(raw).trim().toLowerCase();
  if (s === 'false' || s === '0' || s === 'off' || s === 'no') return false;
  return true;
}

// Deterministic PRNG for repeatable photographic micro-grain & droplet placement
function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function roundedBox(ctx, x, y, w, h, rTop, rBot) {
  const rt = Math.min(rTop, w * 0.5, h * 0.5);
  const rb = Math.min(rBot, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rt, y);
  ctx.lineTo(x + w - rt, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rt);
  ctx.lineTo(x + w, y + h - rb);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rb, y + h);
  ctx.lineTo(x + rb, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rb);
  ctx.lineTo(x, y + rt);
  ctx.quadraticCurveTo(x, y, x + rt, y);
  ctx.closePath();
}

function paintFilmGrain(ctx, w, h, seed, alpha = 0.04) {
  const rng = createRng(seed);
  ctx.save();
  for (let i = 0; i < 640; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const bright = rng() > 0.5;
    const a = (0.35 + rng() * 0.65) * alpha;
    ctx.fillStyle = bright
      ? `rgba(255, 252, 245, ${a.toFixed(3)})`
      : `rgba(12, 10, 8, ${a.toFixed(3)})`;
    ctx.fillRect(x, y, 1.1, 1.1);
  }
  ctx.restore();
}

// Plate 1: APPLE OF MY EYE — Macro glazed burgundy-crimson sphere + crystal water droplets on warm ivory
function paintPlateApple(ctx, w, h) {
  // Warm editorial ivory-linen gallery sweep
  const bg = ctx.createRadialGradient(w * 0.66, h * 0.18, 12, w * 0.5, h * 0.55, w * 0.72);
  bg.addColorStop(0, '#FBF8F2');
  bg.addColorStop(0.48, '#EFE8DB');
  bg.addColorStop(1, '#D8CEBC');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft studio contact shadow beneath glazed sphere
  const shadow = ctx.createRadialGradient(w * 0.52, h * 0.96, 18, w * 0.52, h * 0.98, w * 0.46);
  shadow.addColorStop(0, 'rgba(54, 14, 18, 0.34)');
  shadow.addColorStop(0.55, 'rgba(68, 28, 24, 0.12)');
  shadow.addColorStop(1, 'rgba(68, 28, 24, 0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, h * 0.5, w, h * 0.5);

  // Hero glazed burgundy sphere rising from lower-center (sculptural macro crop)
  const cx = w * 0.5;
  const cy = h * 0.94;
  const r = 104;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Deep oxblood -> velvet carmine -> luminous wine ceramic gradient
  const sphereGrad = ctx.createRadialGradient(cx - 34, cy - 58, 8, cx + 6, cy - 10, r * 1.12);
  sphereGrad.addColorStop(0, '#E0485A');
  sphereGrad.addColorStop(0.24, '#B0182E');
  sphereGrad.addColorStop(0.56, '#760B1D');
  sphereGrad.addColorStop(0.84, '#3D0510');
  sphereGrad.addColorStop(1, '#1E0207');
  ctx.fillStyle = sphereGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Soft tabletop warm-ivory ambient bounce along outer rim
  const rimGrad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
  rimGrad.addColorStop(0, 'rgba(255, 224, 212, 0)');
  rimGrad.addColorStop(0.82, 'rgba(244, 190, 178, 0.14)');
  rimGrad.addColorStop(1, 'rgba(255, 232, 222, 0.34)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Studio softbox curved highlight reflection on upper-left glazed shoulder
  ctx.save();
  ctx.translate(cx - 36, cy - 60);
  ctx.rotate(-0.46);
  const softbox = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  softbox.addColorStop(0, 'rgba(255, 246, 242, 0.62)');
  softbox.addColorStop(0.45, 'rgba(255, 214, 212, 0.22)');
  softbox.addColorStop(1, 'rgba(255, 214, 212, 0)');
  ctx.scale(1.55, 0.62);
  ctx.fillStyle = softbox;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Secondary crisp narrow specular reflection on right crown
  ctx.save();
  ctx.translate(cx + 42, cy - 48);
  ctx.rotate(0.55);
  const rightGlint = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
  rightGlint.addColorStop(0, 'rgba(255, 228, 224, 0.30)');
  rightGlint.addColorStop(1, 'rgba(255, 228, 224, 0)');
  ctx.scale(1.4, 0.45);
  ctx.fillStyle = rightGlint;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Realistic refractive macro water droplets clinging across the glazed surface
  const droplets = [
    { x: cx - 18, y: cy - 72, rx: 5.8, ry: 4.9 },
    { x: cx + 10, y: cy - 62, rx: 7.4, ry: 6.2 },
    { x: cx - 48, y: cy - 44, rx: 5.2, ry: 4.4 },
    { x: cx + 36, y: cy - 42, rx: 4.4, ry: 3.9 },
    { x: cx - 6, y: cy - 36, rx: 6.2, ry: 5.3 },
    { x: cx - 32, y: cy - 22, rx: 3.6, ry: 3.1 },
    { x: cx + 24, y: cy - 18, rx: 5.0, ry: 4.3 },
    { x: cx + 56, y: cy - 22, rx: 3.2, ry: 2.9 },
    { x: cx - 62, y: cy - 18, rx: 3.4, ry: 3.0 },
    { x: cx + 3, y: cy - 82, rx: 3.4, ry: 2.8 },
    { x: cx - 38, y: cy - 64, rx: 2.9, ry: 2.5 },
    { x: cx + 45, y: cy - 62, rx: 2.6, ry: 2.3 },
    { x: cx - 16, y: cy - 52, rx: 2.4, ry: 2.1 },
    { x: cx + 18, y: cy - 42, rx: 2.2, ry: 2.0 }
  ];

  for (const d of droplets) {
    // 1. Directional cast shadow beneath droplet
    ctx.fillStyle = 'rgba(26, 2, 7, 0.56)';
    ctx.beginPath();
    ctx.ellipse(d.x + 1.4, d.y + 1.8, d.rx * 1.05, d.ry * 0.96, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // 2. Refractive glass body (dark upper refraction -> glowing bright lower caustic)
    const dg = ctx.createLinearGradient(d.x - d.rx, d.y - d.ry, d.x + d.rx, d.y + d.ry);
    dg.addColorStop(0, 'rgba(38, 4, 12, 0.72)');
    dg.addColorStop(0.45, 'rgba(176, 36, 56, 0.44)');
    dg.addColorStop(0.84, 'rgba(255, 168, 174, 0.72)');
    dg.addColorStop(1, 'rgba(255, 240, 236, 0.88)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, d.rx, d.ry, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // 3. Subtle dark outline edge for surface tension
    ctx.strokeStyle = 'rgba(36, 3, 10, 0.36)';
    ctx.lineWidth = 0.6;
    ctx.stroke();

    // 4. Razor-sharp pinpoint studio specular catchlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.ellipse(d.x - d.rx * 0.34, d.y - d.ry * 0.32, Math.max(0.9, d.rx * 0.28), Math.max(0.7, d.ry * 0.22), -0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  paintFilmGrain(ctx, w, h, 101, 0.036);
}

// Plate 2: THE ART OF TOUCH — Deep walnut woven suede ridges + warm amber raking side-light curves
function paintPlateTouch(ctx, w, h) {
  // Deep espresso-walnut velvet foundation
  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#2E1B11');
  base.addColorStop(0.45, '#1D110A');
  base.addColorStop(1, '#0F0805');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Soft warm amber studio key light washing from upper-left
  const keyLight = ctx.createRadialGradient(w * 0.26, h * 0.14, 10, w * 0.38, h * 0.42, w * 0.68);
  keyLight.addColorStop(0, 'rgba(235, 162, 92, 0.34)');
  keyLight.addColorStop(0.45, 'rgba(164, 92, 46, 0.16)');
  keyLight.addColorStop(1, 'rgba(20, 10, 6, 0)');
  ctx.fillStyle = keyLight;
  ctx.fillRect(0, 0, w, h);

  // Sculpted organic undulating suede folds with warm amber grazing crest highlights
  const foldCount = 7;
  for (let i = 0; i < foldCount; i++) {
    const baseY = -12 + i * 24;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-10, h + 10);
    for (let x = -10; x <= w + 10; x += 6) {
      const wave =
        Math.sin(x * 0.017 + i * 0.72) * 14 +
        Math.cos(x * 0.009 - i * 0.45) * 8;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.lineTo(w + 10, h + 10);
    ctx.closePath();

    // Rich raking light gradient across each fold crest -> trough
    const fg = ctx.createLinearGradient(0, baseY - 16, 0, baseY + 34);
    const warmth = clamp(1 - Math.abs(i - 2.6) * 0.18, 0.35, 1);
    fg.addColorStop(0, `rgba(${Math.round(196 * warmth + 36)}, ${Math.round(126 * warmth + 22)}, ${Math.round(68 * warmth + 14)}, 0.94)`);
    fg.addColorStop(0.16, `rgba(${Math.round(118 * warmth + 24)}, ${Math.round(70 * warmth + 14)}, ${Math.round(38 * warmth + 10)}, 0.98)`);
    fg.addColorStop(0.55, '#2A180F');
    fg.addColorStop(1, '#120A06');
    ctx.fillStyle = fg;
    ctx.fill();

    // Soft grazing silk/suede highlight line along the crest
    ctx.beginPath();
    for (let x = -10; x <= w + 10; x += 6) {
      const wave =
        Math.sin(x * 0.017 + i * 0.72) * 14 +
        Math.cos(x * 0.009 - i * 0.45) * 8;
      if (x === -10) ctx.moveTo(x, baseY + wave + 0.8);
      else ctx.lineTo(x, baseY + wave + 0.8);
    }
    ctx.strokeStyle = `rgba(248, 198, 138, ${(0.34 * warmth).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  // Fine woven micro-twill texture catching warm amber light
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  for (let x = -h; x < w + h; x += 4.5) {
    ctx.strokeStyle = 'rgba(245, 206, 162, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h * 0.45, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 4.2) {
    ctx.strokeStyle = 'rgba(18, 9, 4, 0.22)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + 6);
    ctx.stroke();
  }
  ctx.restore();

  // Cinematic shallow depth-of-field edge vignette
  const vig = ctx.createRadialGradient(w * 0.46, h * 0.44, 34, w * 0.5, h * 0.5, w * 0.58);
  vig.addColorStop(0, 'rgba(255, 196, 132, 0.06)');
  vig.addColorStop(0.65, 'rgba(18, 10, 5, 0.08)');
  vig.addColorStop(1, 'rgba(10, 5, 3, 0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  paintFilmGrain(ctx, w, h, 202, 0.048);
}

// Plate 3: OLIVE OBSESSION — Translucent olive-gold optical liquid curve + dark-emerald crystal beads on clean pearl grey
function paintPlateOlive(ctx, w, h) {
  // Ultra-clean architectural cool-pearl light table background
  const bg = ctx.createRadialGradient(w * 0.42, h * 0.25, 14, w * 0.5, h * 0.5, w * 0.66);
  bg.addColorStop(0, '#F6F7F4');
  bg.addColorStop(0.55, '#E7EAE3');
  bg.addColorStop(1, '#D6DBD1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Translucent golden-olive optical oil meniscus sweeping across lower-right
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10, h * 0.72);
  ctx.bezierCurveTo(w * 0.24, h * 0.36, w * 0.58, h * 0.94, w + 10, h * 0.42);
  ctx.lineTo(w + 10, h + 10);
  ctx.lineTo(-10, h + 10);
  ctx.closePath();

  const oilGrad = ctx.createLinearGradient(0, h * 0.34, w * 0.85, h);
  oilGrad.addColorStop(0, 'rgba(196, 208, 92, 0.62)');
  oilGrad.addColorStop(0.42, 'rgba(148, 164, 52, 0.72)');
  oilGrad.addColorStop(0.82, 'rgba(94, 110, 32, 0.76)');
  oilGrad.addColorStop(1, 'rgba(66, 82, 22, 0.82)');
  ctx.fillStyle = oilGrad;
  ctx.fill();

  // Luminous refractive liquid rim along meniscus crest
  ctx.strokeStyle = 'rgba(248, 252, 212, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, h * 0.72);
  ctx.bezierCurveTo(w * 0.24, h * 0.36, w * 0.58, h * 0.94, w + 10, h * 0.42);
  ctx.stroke();
  ctx.restore();

  // Suspended glossy deep-olive / emerald optical ovoid crystal orbs
  const orbs = [
    { x: w * 0.38, y: h * 0.49, rx: 32, ry: 22, rot: -0.24 },
    { x: w * 0.63, y: h * 0.54, rx: 24, ry: 17, rot: 0.22 },
    { x: w * 0.51, y: h * 0.32, rx: 14, ry: 10.5, rot: -0.1 }
  ];

  for (const o of orbs) {
    // Luminous golden-olive caustic light pool cast onto the studio surface
    ctx.save();
    ctx.translate(o.x + 8, o.y + 11);
    ctx.rotate(o.rot);
    const caustic = ctx.createRadialGradient(0, 0, 2, 0, 0, o.rx * 1.35);
    caustic.addColorStop(0, 'rgba(182, 196, 64, 0.48)');
    caustic.addColorStop(0.55, 'rgba(96, 116, 36, 0.22)');
    caustic.addColorStop(1, 'rgba(96, 116, 36, 0)');
    ctx.scale(1, o.ry / o.rx);
    ctx.fillStyle = caustic;
    ctx.beginPath();
    ctx.arc(0, 0, o.rx * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sculpted dark-olive glass ovoid
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.rot);

    ctx.beginPath();
    ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(-o.rx * 0.34, -o.ry * 0.36, 2, o.rx * 0.12, o.ry * 0.14, o.rx * 1.15);
    g.addColorStop(0, '#A8BE48');
    g.addColorStop(0.24, '#506A22');
    g.addColorStop(0.62, '#223614');
    g.addColorStop(0.88, '#13200B');
    g.addColorStop(1, '#3D521B');
    ctx.fillStyle = g;
    ctx.fill();

    // Internal chartreuse subsurface caustic glow along lower-right belly
    const sub = ctx.createRadialGradient(o.rx * 0.3, o.ry * 0.36, 1, o.rx * 0.24, o.ry * 0.32, o.rx * 0.72);
    sub.addColorStop(0, 'rgba(222, 236, 118, 0.72)');
    sub.addColorStop(0.55, 'rgba(154, 178, 58, 0.22)');
    sub.addColorStop(1, 'rgba(154, 178, 58, 0)');
    ctx.fillStyle = sub;
    ctx.fill();

    // Crisp curved window reflection on upper-left glass shoulder
    ctx.fillStyle = 'rgba(252, 255, 240, 0.84)';
    ctx.beginPath();
    ctx.ellipse(-o.rx * 0.34, -o.ry * 0.34, o.rx * 0.3, o.ry * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Delicate suspended golden micro-bubbles
  const bubbles = [
    { x: w * 0.24, y: h * 0.66, r: 3.4 },
    { x: w * 0.76, y: h * 0.42, r: 2.8 },
    { x: w * 0.56, y: h * 0.72, r: 2.3 },
    { x: w * 0.32, y: h * 0.28, r: 2.0 },
    { x: w * 0.71, y: h * 0.68, r: 3.1 }
  ];
  for (const b of bubbles) {
    const bg2 = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 0.4, b.x, b.y, b.r);
    bg2.addColorStop(0, 'rgba(255, 255, 242, 0.92)');
    bg2.addColorStop(0.55, 'rgba(182, 198, 72, 0.58)');
    bg2.addColorStop(1, 'rgba(78, 96, 28, 0.45)');
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  paintFilmGrain(ctx, w, h, 303, 0.03);
}

// Plate 4: ADRIFT — Ink-black nocturnal ocean ripples + aerial silver-white streamlined capsule boat with coral-vermilion cabin
function paintPlateAdrift(ctx, w, h) {
  // Deep nocturnal ink-slate sea
  const sea = ctx.createRadialGradient(w * 0.52, h * 0.44, 16, w * 0.5, h * 0.5, w * 0.66);
  sea.addColorStop(0, '#141D25');
  sea.addColorStop(0.52, '#0B1117');
  sea.addColorStop(1, '#06090D');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, w, h);

  // Fine organic ocean surface wave ripples catching cool silver moonlight
  const rng = createRng(404);
  ctx.save();
  for (let row = 0; row < 28; row++) {
    const y = -4 + row * 4.7;
    const alpha = 0.035 + rng() * 0.06;
    ctx.strokeStyle = `rgba(184, 206, 224, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 0.7 + rng() * 0.7;
    ctx.beginPath();
    let started = false;
    for (let x = 0; x <= w; x += 6) {
      const n = Math.sin(x * 0.042 + row * 1.15) * 2.1 + Math.cos(x * 0.095 - row * 0.7) * 1.1;
      if (!started) {
        ctx.moveTo(x, y + n);
        started = true;
      } else {
        ctx.lineTo(x, y + n);
      }
    }
    ctx.stroke();
  }
  ctx.restore();

  // Aerial streamlined silver-white capsule tender tilted slightly drifting across ink sea
  const bx = w * 0.52;
  const by = h * 0.52;
  const rot = -0.19;

  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(rot);

  // Subtle trailing silver-mist wake behind stern (left side)
  const wakeGrad = ctx.createLinearGradient(-136, 0, -44, 0);
  wakeGrad.addColorStop(0, 'rgba(200, 218, 232, 0)');
  wakeGrad.addColorStop(0.6, 'rgba(200, 218, 232, 0.14)');
  wakeGrad.addColorStop(1, 'rgba(226, 238, 248, 0.34)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -5);
  ctx.quadraticCurveTo(-86, -15, -138, -28);
  ctx.lineTo(-138, 28);
  ctx.quadraticCurveTo(-86, 15, -48, 5);
  ctx.closePath();
  ctx.fill();

  // Crisp trailing wake foam edges
  ctx.strokeStyle = 'rgba(224, 236, 246, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-50, -6);
  ctx.quadraticCurveTo(-88, -14, -130, -24);
  ctx.moveTo(-50, 6);
  ctx.quadraticCurveTo(-88, 14, -130, 24);
  ctx.stroke();

  // Hull water contact shadow
  ctx.fillStyle = 'rgba(0, 2, 5, 0.72)';
  ctx.beginPath();
  ctx.moveTo(58, 4);
  ctx.bezierCurveTo(38, -15, -16, -18, -56, -10);
  ctx.quadraticCurveTo(-60, 2, -56, 14);
  ctx.bezierCurveTo(-16, 22, 38, 19, 58, 4);
  ctx.closePath();
  ctx.fill();

  // Metallic pearl-silver streamlined capsule hull
  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.bezierCurveTo(36, -16.5, -16, -18, -54, -11.5);
  ctx.quadraticCurveTo(-58, 0, -54, 11.5);
  ctx.bezierCurveTo(-16, 18, 36, 16.5, 56, 0);
  ctx.closePath();

  const hullGrad = ctx.createLinearGradient(0, -17, 0, 17);
  hullGrad.addColorStop(0, '#FFFFFF');
  hullGrad.addColorStop(0.28, '#E4E9EF');
  hullGrad.addColorStop(0.72, '#B6C1CC');
  hullGrad.addColorStop(1, '#7D8B98');
  ctx.fillStyle = hullGrad;
  ctx.fill();

  // Crisp bow specular rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Iconic Coral-Vermilion sculpted recessed cabin interior
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.bezierCurveTo(10, -10.5, -24, -11, -43, -7.2);
  ctx.quadraticCurveTo(-46, 0, -43, 7.2);
  ctx.bezierCurveTo(-24, 11, 10, 10.5, 22, 0);
  ctx.closePath();

  const cabinGrad = ctx.createLinearGradient(-44, -10, 22, 10);
  cabinGrad.addColorStop(0, '#B92919');
  cabinGrad.addColorStop(0.45, '#E94732');
  cabinGrad.addColorStop(0.85, '#FF654A');
  cabinGrad.addColorStop(1, '#D23420');
  ctx.fillStyle = cabinGrad;
  ctx.fill();

  // Subtle stitched cushion seams inside coral cabin
  ctx.strokeStyle = 'rgba(92, 12, 6, 0.34)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(-26, -8.5);
  ctx.lineTo(-26, 8.5);
  ctx.moveTo(-12, -9.2);
  ctx.lineTo(-12, 9.2);
  ctx.stroke();

  // Smoked obsidian curved panoramic windshield arc
  ctx.strokeStyle = 'rgba(12, 18, 26, 0.88)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(11, -8.8);
  ctx.quadraticCurveTo(22, 0, 11, 8.8);
  ctx.stroke();

  // Windshield glass reflection hairline
  ctx.strokeStyle = 'rgba(220, 238, 255, 0.65)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(13.5, -6.5);
  ctx.quadraticCurveTo(20, 0, 13.5, 6.5);
  ctx.stroke();

  // Polished bow deck centerline crease
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.lineTo(50, 0);
  ctx.stroke();

  ctx.restore();
  paintFilmGrain(ctx, w, h, 404, 0.042);
}

// Plate 5: BEFORE THE SHOW — Deep emerald velvet curved theater seating rows + overhead soft stage haze
function paintPlateShow(ctx, w, h) {
  // Deep hushed nocturnal emerald auditorium
  const bg = ctx.createRadialGradient(w * 0.5, -14, 14, w * 0.5, h * 0.45, w * 0.68);
  bg.addColorStop(0, '#1D5240');
  bg.addColorStop(0.45, '#0B241C');
  bg.addColorStop(1, '#040C09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft overhead champagne theatrical house-light cone
  const cone = ctx.createRadialGradient(w * 0.5, -6, 6, w * 0.5, h * 0.34, 116);
  cone.addColorStop(0, 'rgba(244, 232, 198, 0.28)');
  cone.addColorStop(0.42, 'rgba(62, 168, 128, 0.16)');
  cone.addColorStop(1, 'rgba(10, 32, 24, 0)');
  ctx.fillStyle = cone;
  ctx.fillRect(0, 0, w, h);

  // 4 staggered amphitheater curved rows of tufted emerald velvet theater seats (back to front)
  const rows = [
    { y: 36, count: 11, sw: 24, sh: 26, curve: 12, light: 0.44 },
    { y: 58, count: 10, sw: 28, sh: 32, curve: 15, light: 0.64 },
    { y: 84, count: 9, sw: 33, sh: 38, curve: 18, light: 0.86 },
    { y: 114, count: 8, sw: 39, sh: 44, curve: 21, light: 1.0 }
  ];

  for (const row of rows) {
    const totalSpan = (row.count - 1) * (row.sw + 4);
    const startX = w * 0.5 - totalSpan * 0.5;

    for (let i = 0; i < row.count; i++) {
      const t = row.count > 1 ? (i / (row.count - 1)) * 2 - 1 : 0; // -1..+1
      const sx = startX + i * (row.sw + 4);
      const sy = row.y - (1 - t * t) * row.curve; // Sweeping amphitheater arc
      const centerGlow = (1 - Math.abs(t) * 0.52) * row.light;

      // Cast depth shadow behind seat
      ctx.fillStyle = 'rgba(2, 7, 5, 0.68)';
      roundedBox(ctx, sx - row.sw * 0.5 - 1.5, sy - 2, row.sw + 3, row.sh + 5, 10, 4);
      ctx.fill();

      // Plush emerald velvet backrest
      const sg = ctx.createLinearGradient(sx, sy, sx, sy + row.sh);
      const rTop = Math.round(14 + 34 * centerGlow);
      const gTop = Math.round(62 + 86 * centerGlow);
      const bTop = Math.round(46 + 62 * centerGlow);
      const rMid = Math.round(8 + 18 * centerGlow);
      const gMid = Math.round(40 + 48 * centerGlow);
      const bMid = Math.round(30 + 34 * centerGlow);
      sg.addColorStop(0, `rgb(${rTop}, ${gTop}, ${bTop})`);
      sg.addColorStop(0.32, `rgb(${rMid}, ${gMid}, ${bMid})`);
      sg.addColorStop(1, '#04120D');

      ctx.fillStyle = sg;
      roundedBox(ctx, sx - row.sw * 0.5, sy, row.sw, row.sh, row.sw * 0.34, 4);
      ctx.fill();

      // Soft warm-emerald velvet crown highlight catching overhead gallery light
      ctx.strokeStyle = `rgba(174, 232, 206, ${(0.34 * centerGlow).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(sx - row.sw * 0.32, sy + 1.2);
      ctx.quadraticCurveTo(sx, sy - 0.6, sx + row.sw * 0.32, sy + 1.2);
      ctx.stroke();

      // Subtle vertical plush channel tufting crease
      ctx.strokeStyle = 'rgba(2, 12, 8, 0.32)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 5);
      ctx.lineTo(sx, sy + row.sh - 4);
      ctx.stroke();

      // Dark antique walnut-brass armrest cap between seats
      if (i < row.count - 1) {
        const ax = sx + row.sw * 0.5 + 2;
        ctx.fillStyle = '#0D1914';
        roundedBox(ctx, ax - 2.2, sy + row.sh * 0.42, 4.4, row.sh * 0.55, 2, 2);
        ctx.fill();
        ctx.fillStyle = `rgba(196, 174, 132, ${(0.24 * centerGlow).toFixed(3)})`;
        ctx.fillRect(ax - 1.2, sy + row.sh * 0.44, 2.4, 1.5);
      }
    }
  }

  // Deep atmospheric theatrical vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.36, 26, w * 0.5, h * 0.54, w * 0.56);
  vig.addColorStop(0, 'rgba(255, 245, 220, 0.04)');
  vig.addColorStop(0.65, 'rgba(4, 14, 10, 0.14)');
  vig.addColorStop(1, 'rgba(2, 7, 5, 0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  paintFilmGrain(ctx, w, h, 505, 0.046);
}

const PLATE_PAINTERS = [
  paintPlateApple,
  paintPlateTouch,
  paintPlateOlive,
  paintPlateAdrift,
  paintPlateShow
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      width: ${STAGE_W}px;
      max-width: 100%;
      box-sizing: border-box;
      background: transparent;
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
      width: ${STAGE_W}px;
      max-width: 100%;
      margin: 0 auto;
      padding: 6px 0 4px;
      background: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      --_ink: #141413;
      --_ink-muted: rgba(20, 20, 19, 0.54);
      --_hairline: rgba(20, 20, 19, 0.14);
      --_hairline-active: rgba(20, 20, 19, 0.30);
      --_pill-rim: rgba(20, 20, 19, 0.09);
      --_pill-shadow: 0 12px 26px -14px rgba(20, 20, 19, 0.28), 0 3px 10px -4px rgba(20, 20, 19, 0.12);
      --_glass-tint: rgba(246, 245, 241, 0.34);
      --_glass-tint-mid: rgba(246, 245, 241, 0.12);
      --_glass-rim: rgba(255, 255, 255, 0.62);
      --_glass-rim-edge: rgba(20, 20, 19, 0.08);
      --_ctrl-bg: rgba(20, 20, 19, 0.045);
      --_ctrl-hover: rgba(20, 20, 19, 0.095);
      --_ctrl-border: rgba(20, 20, 19, 0.11);
      --_focus-ring: rgba(20, 20, 19, 0.65);
    }

    .stage[data-theme="dark"] {
      --_ink: #F5F4F0;
      --_ink-muted: rgba(245, 244, 240, 0.52);
      --_hairline: rgba(255, 255, 255, 0.13);
      --_hairline-active: rgba(255, 255, 255, 0.30);
      --_pill-rim: rgba(255, 255, 255, 0.12);
      --_pill-shadow: 0 14px 30px -12px rgba(0, 0, 0, 0.68), 0 4px 12px -4px rgba(0, 0, 0, 0.42);
      --_glass-tint: rgba(24, 23, 22, 0.38);
      --_glass-tint-mid: rgba(24, 23, 22, 0.14);
      --_glass-rim: rgba(255, 255, 255, 0.16);
      --_glass-rim-edge: rgba(255, 255, 255, 0.05);
      --_ctrl-bg: rgba(255, 255, 255, 0.055);
      --_ctrl-hover: rgba(255, 255, 255, 0.11);
      --_ctrl-border: rgba(255, 255, 255, 0.13);
      --_focus-ring: rgba(245, 244, 240, 0.78);
    }

    /* Clipped horizontal editorial filmstrip viewport */
    .viewport {
      position: relative;
      width: ${STAGE_W}px;
      max-width: 100%;
      height: 174px;
      overflow: hidden;
      isolation: isolate;
      cursor: grab;
      touch-action: pan-y;
      outline: none;
    }

    /* Softly feathered filmstrip track beneath the liquid-glass edge shields */
    .track-layer {
      position: absolute;
      inset: 0;
      -webkit-mask-image: linear-gradient(
        90deg,
        transparent 0%,
        rgba(0, 0, 0, 0.32) 4.5%,
        rgba(0, 0, 0, 0.82) 10.5%,
        #000 14.5%,
        #000 85.5%,
        rgba(0, 0, 0, 0.82) 89.5%,
        rgba(0, 0, 0, 0.32) 95.5%,
        transparent 100%
      );
      mask-image: linear-gradient(
        90deg,
        transparent 0%,
        rgba(0, 0, 0, 0.32) 4.5%,
        rgba(0, 0, 0, 0.82) 10.5%,
        #000 14.5%,
        #000 85.5%,
        rgba(0, 0, 0, 0.82) 89.5%,
        rgba(0, 0, 0, 0.32) 95.5%,
        transparent 100%
      );
    }

    /* Liquid-glass refractive edge dissolve overlays (~42px progressive blur on left & right) */
    .edge-glass {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 44px;
      pointer-events: none;
      z-index: 4;
    }

    .edge-glass--left {
      left: 0;
    }

    .edge-glass--right {
      right: 0;
    }

    /* Layer 1: Wide progressive frosted refraction veil */
    .edge-glass::before {
      content: "";
      position: absolute;
      inset: 0;
      -webkit-backdrop-filter: blur(8px) saturate(1.22);
      backdrop-filter: blur(8px) saturate(1.22);
    }

    .edge-glass--left::before {
      background: linear-gradient(90deg, var(--_glass-tint) 0%, var(--_glass-tint-mid) 44%, transparent 100%);
      -webkit-mask-image: linear-gradient(90deg, #000 0%, rgba(0, 0, 0, 0.82) 32%, rgba(0, 0, 0, 0.28) 68%, transparent 100%);
      mask-image: linear-gradient(90deg, #000 0%, rgba(0, 0, 0, 0.82) 32%, rgba(0, 0, 0, 0.28) 68%, transparent 100%);
    }

    .edge-glass--right::before {
      background: linear-gradient(270deg, var(--_glass-tint) 0%, var(--_glass-tint-mid) 44%, transparent 100%);
      -webkit-mask-image: linear-gradient(270deg, #000 0%, rgba(0, 0, 0, 0.82) 32%, rgba(0, 0, 0, 0.28) 68%, transparent 100%);
      mask-image: linear-gradient(270deg, #000 0%, rgba(0, 0, 0, 0.82) 32%, rgba(0, 0, 0, 0.28) 68%, transparent 100%);
    }

    /* Layer 2: Deeper outer liquid-melt blur + subtle 1px translucent specular glass edge glint */
    .edge-glass::after {
      content: "";
      position: absolute;
      top: 12px;
      bottom: 24px;
      width: 24px;
      -webkit-backdrop-filter: blur(12px) saturate(1.28);
      backdrop-filter: blur(12px) saturate(1.28);
    }

    .edge-glass--left::after {
      left: 0;
      border-left: 1px solid var(--_glass-rim);
      box-shadow: inset 1px 0 0 var(--_glass-rim-edge);
      -webkit-mask-image:
        linear-gradient(90deg, #000 0%, rgba(0, 0, 0, 0.55) 48%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, #000 0%, rgba(0, 0, 0, 0.55) 48%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
      mask-composite: intersect;
    }

    .edge-glass--right::after {
      right: 0;
      border-right: 1px solid var(--_glass-rim);
      box-shadow: inset -1px 0 0 var(--_glass-rim-edge);
      -webkit-mask-image:
        linear-gradient(270deg, #000 0%, rgba(0, 0, 0, 0.55) 48%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(270deg, #000 0%, rgba(0, 0, 0, 0.55) 48%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
      mask-composite: intersect;
    }

    .viewport.is-dragging {
      cursor: grabbing;
    }

    .viewport:focus-visible {
      outline: 1.5px solid var(--_focus-ring);
      outline-offset: 3px;
      border-radius: 12px;
    }

    /* Individual slide slot centered via GPU translate3d */
    .slide {
      position: absolute;
      top: 0;
      left: ${(STAGE_W - STEP_X) / 2}px;
      width: ${STEP_X}px;
      height: 174px;
      display: flex;
      flex-direction: column;
      align-items: center;
      will-change: transform;
      --focus: 0;
    }

    /* 1px architectural vertical hairline separating adjacent frames */
    .hairline {
      position: absolute;
      left: 0;
      top: 2px;
      bottom: 24px;
      width: 1px;
      background: var(--_hairline);
      pointer-events: none;
      transition: background-color 220ms ease;
    }

    .slide.is-focused .hairline {
      background: var(--_hairline-active);
    }

    /* Monospace uppercase PIC X index anchored at top of hairline */
    .pic-index {
      position: absolute;
      left: 7px;
      top: 1px;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 8.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      line-height: 1;
      text-transform: uppercase;
      color: var(--_ink);
      opacity: calc(0.32 + var(--focus, 0) * 0.66);
      pointer-events: none;
      will-change: opacity;
    }

    /* 200x122px Pill-Shaped Editorial Frame */
    .pill-frame {
      position: relative;
      margin-top: 16px;
      width: ${PILL_W}px;
      height: ${PILL_H}px;
      border-radius: 999px;
      overflow: hidden;
      box-shadow:
        0 0 0 1px var(--_pill-rim),
        var(--_pill-shadow);
      transform: scale(calc(0.92 + var(--focus, 0) * 0.08));
      opacity: calc(0.68 + var(--focus, 0) * 0.32);
      transition: box-shadow 260ms ease;
      will-change: transform, opacity;
    }

    .pill-frame::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 0 0 1px rgba(255, 255, 255, 0.06);
      pointer-events: none;
      z-index: 2;
    }

    /* Oversized 296x122px high-DPR Canvas layer for internal optical counter-parallax */
    .plate-canvas {
      position: absolute;
      top: 0;
      left: ${(PILL_W - CANVAS_W) / 2}px;
      width: ${CANVAS_W}px;
      height: ${CANVAS_H}px;
      display: block;
      pointer-events: none;
      will-change: transform;
    }

    /* Mixed Sans Uppercase + Italic Serif Editorial Caption */
    .caption {
      margin: 12px 0 0;
      padding: 0 8px;
      width: ${PILL_W + 14}px;
      text-align: center;
      color: var(--_ink);
      opacity: calc(0.28 + var(--focus, 0) * 0.72);
      white-space: nowrap;
      line-height: 1.15;
      pointer-events: none;
      will-change: opacity;
    }

    .cap-sans {
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      font-size: 9.8px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .cap-serif {
      font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, "Times New Roman", serif;
      font-style: italic;
      font-weight: 400;
      font-size: 12px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .cap-sans + .cap-serif {
      margin-left: 5px;
    }

    /* Ultra-restrained bottom editorial control bar */
    .controls {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .ctrl-btn {
      appearance: none;
      font: inherit;
      width: 26px;
      height: 26px;
      border-radius: 999px;
      border: 1px solid var(--_ctrl-border);
      background: var(--_ctrl-bg);
      color: var(--_ink);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 170ms ease, border-color 170ms ease, transform 150ms ease;
    }

    .ctrl-btn:hover {
      background: var(--_ctrl-hover);
      border-color: var(--_hairline-active);
    }

    .ctrl-btn:active {
      transform: scale(0.93);
    }

    .ctrl-btn:focus-visible,
    .play-pill:focus-visible {
      outline: 1.5px solid var(--_focus-ring);
      outline-offset: 2px;
    }

    .play-pill {
      appearance: none;
      font: inherit;
      min-height: 26px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid var(--_ctrl-border);
      background: var(--_ctrl-bg);
      color: var(--_ink);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      outline: none;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 170ms ease, border-color 170ms ease;
    }

    .play-pill:hover {
      background: var(--_ctrl-hover);
      border-color: var(--_hairline-active);
    }

    .play-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--_ink);
      opacity: 0.35;
      transition: opacity 200ms ease, transform 200ms ease;
    }

    .play-pill[aria-pressed="true"] .play-dot {
      opacity: 0.92;
      transform: scale(1.1);
    }

    .play-counter {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.1em;
      color: var(--_ink-muted);
    }

    .play-counter strong {
      color: var(--_ink);
      font-weight: 650;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .hairline,
      .pill-frame,
      .ctrl-btn,
      .play-pill,
      .play-dot {
        transition-duration: 0.01ms !important;
      }
    }
  </style>

  <section
    class="stage"
    id="stage"
    data-theme="light"
    aria-roledescription="carousel"
    aria-label="Editorial Pill-Frame Gallery"
  >
    <div class="viewport" id="viewport" tabindex="0" role="group" aria-label="Editorial frames">
      <div class="track-layer">
        ${SLIDES.map(
          (s, idx) => `
          <article
            class="slide"
            data-slide-idx="${idx}"
            role="group"
            aria-roledescription="slide"
            aria-label="${s.index} of ${COUNT}: ${s.fullTitle}"
          >
            <span class="hairline" aria-hidden="true"></span>
            <span class="pic-index">${s.code}</span>
            <div class="pill-frame" part="frame">
              <canvas class="plate-canvas" data-plate="${idx}" aria-hidden="true"></canvas>
            </div>
            <h3 class="caption">${s.sans ? `<span class="cap-sans">${s.sans}</span>` : ''}<span class="cap-serif">${s.serif}</span></h3>
          </article>
        `
        ).join('')}
      </div>
      <div class="edge-glass edge-glass--left" aria-hidden="true"></div>
      <div class="edge-glass edge-glass--right" aria-hidden="true"></div>
    </div>

    <div class="controls" aria-label="Gallery controls">
      <button type="button" class="ctrl-btn" id="btn-prev" aria-label="Previous frame">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M7.75 2.25L4 6L7.75 9.75" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>

      <button type="button" class="play-pill" id="btn-autoplay" aria-pressed="true" aria-label="Toggle autoplay">
        <span class="play-dot" aria-hidden="true"></span>
        <span class="play-counter" id="play-counter"><strong>01</strong> / 05</span>
      </button>

      <button type="button" class="ctrl-btn" id="btn-next" aria-label="Next frame">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M4.25 2.25L8 6L4.25 9.75" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>

    <p class="sr-only" id="live-status" role="status" aria-live="polite"></p>
  </section>
`;

export class PgEditorialPillFrameGallery extends HTMLElement {
  static get observedAttributes() {
    return ['activeindex', 'active-index', 'autoplay', 'parallax'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.append(TEMPLATE.content.cloneNode(true));

    this._stage = this.shadowRoot.getElementById('stage');
    this._viewport = this.shadowRoot.getElementById('viewport');
    this._btnPrev = this.shadowRoot.getElementById('btn-prev');
    this._btnNext = this.shadowRoot.getElementById('btn-next');
    this._btnAutoplay = this.shadowRoot.getElementById('btn-autoplay');
    this._counter = this.shadowRoot.getElementById('play-counter');
    this._liveStatus = this.shadowRoot.getElementById('live-status');
    this._slideEls = [...this.shadowRoot.querySelectorAll('.slide')];
    this._canvasEls = [...this.shadowRoot.querySelectorAll('.plate-canvas')];

    // Continuous unbounded filmstrip position (in slide units, wraps visually modulo 5)
    this._pos = 0;
    this._targetPos = 0;
    this._vel = 0;
    this._activeIdx = 0; // 0..4
    this._autoplay = true;
    this._parallax = 60; // 0..100%

    // Drag & interaction state
    this._dragging = false;
    this._pointerId = null;
    this._dragStartX = 0;
    this._dragStartPos = 0;
    this._dragMoved = false;
    this._dragLastX = 0;
    this._dragLastTime = 0;
    this._dragVelSlidesPerSec = 0;
    this._isVisible = true;
    this._reducedMotion = false;
    this._painted = false;

    this._raf = 0;
    this._lastTs = 0;
    this._autoTimer = 0;
    this._themeObserver = null;
    this._intersectionObserver = null;
    this._colorSchemeMql = null;
    this._reducedMotionMql = null;

    this._tick = this._tick.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onPrevClick = this._onPrevClick.bind(this);
    this._onNextClick = this._onNextClick.bind(this);
    this._onAutoplayClick = this._onAutoplayClick.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this._onSchemeChange = this._onSchemeChange.bind(this);
    this._onReducedMotionChange = this._onReducedMotionChange.bind(this);
  }

  connectedCallback() {
    this._initMediaQueries();
    this._detectTheme();
    if (!this._painted) {
      this._paintAllPlates();
      this._painted = true;
    }

    this._syncFromAttributes(true);
    this._renderLayout();
    this._syncControlUI();

    this._viewport.addEventListener('pointerdown', this._onPointerDown);
    this._viewport.addEventListener('pointermove', this._onPointerMove);
    this._viewport.addEventListener('pointerup', this._onPointerUp);
    this._viewport.addEventListener('pointercancel', this._onPointerUp);
    this._viewport.addEventListener('keydown', this._onKeyDown);
    this._btnPrev.addEventListener('click', this._onPrevClick);
    this._btnNext.addEventListener('click', this._onNextClick);
    this._btnAutoplay.addEventListener('click', this._onAutoplayClick);
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this._themeObserver = new MutationObserver(() => {
        this._detectTheme();
      });
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class']
      });
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this._intersectionObserver = new IntersectionObserver(
        (entries) => {
          const vis = Boolean(entries[0] && entries[0].isIntersecting);
          if (vis !== this._isVisible) {
            this._isVisible = vis;
            if (vis) {
              this._scheduleAutoplay();
            } else {
              this._clearAutoplayTimer();
            }
          }
        },
        { threshold: 0.1 }
      );
      this._intersectionObserver.observe(this);
    }

    this._scheduleAutoplay();
  }

  disconnectedCallback() {
    this._stopLoop();
    this._clearAutoplayTimer();
    this._viewport.removeEventListener('pointerdown', this._onPointerDown);
    this._viewport.removeEventListener('pointermove', this._onPointerMove);
    this._viewport.removeEventListener('pointerup', this._onPointerUp);
    this._viewport.removeEventListener('pointercancel', this._onPointerUp);
    this._viewport.removeEventListener('keydown', this._onKeyDown);
    this._btnPrev.removeEventListener('click', this._onPrevClick);
    this._btnNext.removeEventListener('click', this._onNextClick);
    this._btnAutoplay.removeEventListener('click', this._onAutoplayClick);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    if (this._intersectionObserver) {
      this._intersectionObserver.disconnect();
      this._intersectionObserver = null;
    }
    if (this._colorSchemeMql) {
      this._colorSchemeMql.removeEventListener('change', this._onSchemeChange);
      this._colorSchemeMql = null;
    }
    if (this._reducedMotionMql) {
      this._reducedMotionMql.removeEventListener('change', this._onReducedMotionChange);
      this._reducedMotionMql = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (!this.isConnected) return;
    this._syncFromAttributes(false, name);
  }

  reset() {
    this._stopLoop();
    this._clearAutoplayTimer();
    this._dragging = false;
    this._activeIdx = 0;
    this._pos = 0;
    this._targetPos = 0;
    this._vel = 0;
    this._autoplay = true;
    this._parallax = 60;
    this._renderLayout();
    this._syncControlUI();
    this._scheduleAutoplay();
  }

  _paintAllPlates() {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    this._canvasEls.forEach((canvas, idx) => {
      canvas.width = Math.round(CANVAS_W * dpr);
      canvas.height = Math.round(CANVAS_H * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const painter = PLATE_PAINTERS[idx];
      if (painter) painter(ctx, CANVAS_W, CANVAS_H);
    });
  }

  _initMediaQueries() {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    this._colorSchemeMql = window.matchMedia('(prefers-color-scheme: dark)');
    this._colorSchemeMql.addEventListener('change', this._onSchemeChange);
    this._reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._reducedMotionMql.matches;
    this._reducedMotionMql.addEventListener('change', this._onReducedMotionChange);
  }

  _onSchemeChange() {
    this._detectTheme();
  }

  _onReducedMotionChange(e) {
    this._reducedMotion = Boolean(e.matches);
    if (this._reducedMotion) {
      this._clearAutoplayTimer();
      this._pos = Math.round(this._targetPos);
      this._targetPos = this._pos;
      this._vel = 0;
      this._stopLoop();
      this._renderLayout();
    } else {
      this._scheduleAutoplay();
    }
  }

  _onVisibilityChange() {
    if (document.hidden) {
      this._clearAutoplayTimer();
    } else if (this._isVisible) {
      this._scheduleAutoplay();
    }
  }

  _detectTheme() {
    const html = typeof document !== 'undefined' ? document.documentElement : null;
    const attrTheme = html ? html.getAttribute('data-theme') : null;
    let dark = false;
    if (attrTheme === 'dark') {
      dark = true;
    } else if (attrTheme === 'light') {
      dark = false;
    } else if (this._colorSchemeMql) {
      dark = this._colorSchemeMql.matches;
    }
    this._stage.setAttribute('data-theme', dark ? 'dark' : 'light');
  }

  _syncFromAttributes(initial, changedName = null) {
    if (initial || changedName === 'parallax') {
      if (this.hasAttribute('parallax')) {
        const num = Number(this.getAttribute('parallax'));
        if (Number.isFinite(num)) {
          this._parallax = clamp(Math.round(num), 0, 100);
        }
      } else if (initial) {
        this._parallax = 60;
      }
      this._renderLayout();
    }

    if (initial || changedName === 'autoplay') {
      if (this.hasAttribute('autoplay')) {
        this._autoplay = parseBoolAttr(this.getAttribute('autoplay'), true);
      } else if (initial) {
        this._autoplay = true;
      }
      this._syncControlUI();
      if (this._autoplay) {
        this._scheduleAutoplay();
      } else {
        this._clearAutoplayTimer();
      }
    }

    if (initial || changedName === 'activeindex' || changedName === 'active-index') {
      const raw = this.getAttribute('activeindex') ?? this.getAttribute('active-index');
      const parsed = Number(raw);
      const nextIdx = Number.isInteger(parsed) && parsed >= 1 && parsed <= COUNT ? parsed - 1 : 0;

      if (initial) {
        this._activeIdx = nextIdx;
        this._pos = nextIdx;
        this._targetPos = nextIdx;
        this._vel = 0;
        this._renderLayout();
        this._syncControlUI();
      } else if (nextIdx !== this._activeIdx) {
        this._goToIndex(nextIdx, 'attr');
      }
    }
  }

  _emitParam(param, value) {
    this.dispatchEvent(new CustomEvent('pg-param-change', {
      bubbles: true,
      composed: true,
      detail: { param, value }
    }));
  }

  _emitGalleryChange(source) {
    const slide = SLIDES[this._activeIdx];
    this.dispatchEvent(new CustomEvent('pg-gallery-change', {
      bubbles: true,
      composed: true,
      detail: {
        activeIndex: String(slide.index),
        index: slide.index,
        code: slide.code,
        title: slide.fullTitle,
        source
      }
    }));
  }

  _announceSlide() {
    const slide = SLIDES[this._activeIdx];
    if (this._liveStatus && slide) {
      this._liveStatus.textContent = `${slide.code}, ${slide.fullTitle}, slide ${slide.index} of ${COUNT}`;
    }
  }

  _syncControlUI() {
    const num = String(this._activeIdx + 1).padStart(2, '0');
    const total = String(COUNT).padStart(2, '0');
    this._counter.innerHTML = `<strong>${num}</strong> / ${total}`;
    this._btnAutoplay.setAttribute('aria-pressed', String(this._autoplay));
    this._btnAutoplay.setAttribute(
      'aria-label',
      this._autoplay ? 'Pause autoplay filmstrip' : 'Start autoplay filmstrip'
    );
  }

  _clearAutoplayTimer() {
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = 0;
    }
  }

  _scheduleAutoplay(delayMs = AUTOPLAY_MS) {
    this._clearAutoplayTimer();
    if (!this._autoplay || this._reducedMotion || this._dragging || !this._isVisible || document.hidden) {
      return;
    }
    this._autoTimer = window.setTimeout(() => {
      this._autoTimer = 0;
      if (!this._autoplay || this._reducedMotion || this._dragging || !this._isVisible || document.hidden) {
        return;
      }
      this._stepBy(1, 'autoplay');
      this._scheduleAutoplay(AUTOPLAY_MS);
    }, delayMs);
  }

  _stepBy(delta, source = 'user') {
    const nextTarget = Math.round(this._targetPos) + delta;
    this._commitTarget(nextTarget, source);
  }

  _goToIndex(targetIdx, source = 'user') {
    const curInt = Math.round(this._targetPos);
    const curMod = wrapIndex(curInt);
    const shortest = wrapDelta(targetIdx - curMod);
    this._commitTarget(curInt + shortest, source);
  }

  _commitTarget(nextTargetPos, source = 'user') {
    this._targetPos = nextTargetPos;
    const nextIdx = wrapIndex(Math.round(nextTargetPos));
    const changed = nextIdx !== this._activeIdx;
    this._activeIdx = nextIdx;
    this._syncControlUI();

    if (source === 'user') {
      if (changed) {
        this._emitParam('activeIndex', String(nextIdx + 1));
      }
      this._announceSlide();
      if (this._autoplay) {
        this._scheduleAutoplay(AUTOPLAY_MS + 900);
      }
    }

    if (changed || source === 'user') {
      this._emitGalleryChange(source);
    }

    if (this._reducedMotion) {
      this._pos = this._targetPos;
      this._vel = 0;
      this._renderLayout();
    } else {
      this._startLoop();
    }
  }

  _startLoop() {
    if (this._raf) return;
    this._lastTs = 0;
    this._raf = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  _tick(ts) {
    const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.04) : 0.016;
    this._lastTs = ts;

    if (!this._dragging) {
      // Silky critically-damped editorial filmstrip spring
      const k = 175;
      const c = 24;
      const disp = this._targetPos - this._pos;
      const acc = k * disp - c * this._vel;
      this._vel += acc * dt;
      this._pos += this._vel * dt;

      if (Math.abs(disp) < 0.0008 && Math.abs(this._vel) < 0.004) {
        this._pos = this._targetPos;
        this._vel = 0;
        this._renderLayout();
        this._raf = 0;
        return;
      }
    }

    this._renderLayout();
    this._raf = requestAnimationFrame(this._tick);
  }

  _renderLayout() {
    // At default parallax=60%, 1 slide step (224px) produces ~26.8px (~12%) opposite inner shift;
    // safely bounded within the +/-48px horizontal overscan even at 100% parallax
    const parallaxFactor = (this._parallax / 60) * (STEP_X * 0.12);
    const maxOverscan = (CANVAS_W - PILL_W) * 0.5 - 2; // 46px

    for (let i = 0; i < COUNT; i++) {
      const el = this._slideEls[i];
      const canvas = this._canvasEls[i];
      const delta = wrapDelta(i - this._pos);
      const xPx = delta * STEP_X;
      const focus = clamp(1 - Math.abs(delta) * 1.15, 0, 1);

      el.style.transform = `translate3d(${xPx.toFixed(2)}px, 0, 0)`;
      el.style.setProperty('--focus', focus.toFixed(3));
      el.classList.toggle('is-focused', focus > 0.65);

      if (canvas) {
        const innerShift = clamp(-delta * parallaxFactor, -maxOverscan, maxOverscan);
        canvas.style.transform = `translate3d(${innerShift.toFixed(2)}px, 0, 0)`;
      }
    }
  }

  _onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this._clearAutoplayTimer();
    this._dragging = true;
    this._pointerId = e.pointerId;
    this._dragStartX = e.clientX;
    this._dragStartPos = this._pos;
    this._dragLastX = e.clientX;
    this._dragLastTime = performance.now();
    this._dragVelSlidesPerSec = 0;
    this._dragMoved = false;
    this._vel = 0;
    this._viewport.classList.add('is-dragging');
    try {
      this._viewport.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    this._startLoop();
  }

  _onPointerMove(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    const dx = e.clientX - this._dragStartX;
    if (Math.abs(dx) > 5) {
      this._dragMoved = true;
    }

    const now = performance.now();
    const dtSec = Math.max(0.004, (now - this._dragLastTime) / 1000);
    const stepDx = e.clientX - this._dragLastX;
    const instVel = -(stepDx / STEP_X) / dtSec;
    this._dragVelSlidesPerSec = this._dragVelSlidesPerSec * 0.45 + instVel * 0.55;
    this._dragLastX = e.clientX;
    this._dragLastTime = now;

    this._pos = this._dragStartPos - dx / STEP_X;
    this._renderLayout();
  }

  _onPointerUp(e) {
    if (!this._dragging || e.pointerId !== this._pointerId) return;
    this._dragging = false;
    this._pointerId = null;
    this._viewport.classList.remove('is-dragging');
    try {
      if (this._viewport.hasPointerCapture(e.pointerId)) {
        this._viewport.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (!this._dragMoved) {
      // Treat as crisp click on flanking peeking frame
      const rect = this._viewport.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const centerHalf = PILL_W * 0.48;
      const mid = rect.width * 0.5;
      if (relX < mid - centerHalf) {
        this._stepBy(-1, 'user');
        return;
      }
      if (relX > mid + centerHalf) {
        this._stepBy(1, 'user');
        return;
      }
      this._commitTarget(Math.round(this._pos), 'user');
      return;
    }

    // Apply gentle inertial throw and snap smoothly to nearest slide
    const projected = this._pos + clamp(this._dragVelSlidesPerSec * 0.16, -1.25, 1.25);
    this._vel = clamp(this._dragVelSlidesPerSec * 0.4, -6, 6);
    this._commitTarget(Math.round(projected), 'user');
  }

  _onKeyDown(e) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this._stepBy(1, 'user');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this._stepBy(-1, 'user');
    } else if (e.key === 'Home') {
      e.preventDefault();
      this._goToIndex(0, 'user');
    } else if (e.key === 'End') {
      e.preventDefault();
      this._goToIndex(COUNT - 1, 'user');
    }
  }

  _onPrevClick() {
    this._stepBy(-1, 'user');
  }

  _onNextClick() {
    this._stepBy(1, 'user');
  }

  _onAutoplayClick() {
    this._autoplay = !this._autoplay;
    this._syncControlUI();
    this._emitParam('autoplay', this._autoplay);
    if (this._autoplay) {
      this._scheduleAutoplay(AUTOPLAY_MS);
    } else {
      this._clearAutoplayTimer();
    }
  }
}

if (!customElements.get('pg-editorial-pill-frame-gallery')) {
  customElements.define('pg-editorial-pill-frame-gallery', PgEditorialPillFrameGallery);
}
