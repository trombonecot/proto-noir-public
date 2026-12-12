// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// Depth for the drawings: light from the upper left on every edge, a backlight on the far side,
// a shadow cast behind, and the tones-and-dots finish the photos have. Open the game with
// ?filtres=0 to see the flat drawings.
'use strict';
const DEPTH = new URLSearchParams(location.search).get('filtres') !== '0';
const PEOPLE_ART = ['ramon', 'sergi', 'nuria', 'toni', 'anonymous'];

const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// three box blurs, which is close to a gaussian
function blurMap(src, w, h, radius) {
  const r = Math.max(1, Math.round(radius)), a = Float32Array.from(src), b = new Float32Array(w * h), span = 2 * r + 1;
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      const row = y * w; let sum = 0;
      for (let x = -r; x <= r; x++) sum += a[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { b[row + x] = sum / span; sum += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { a[y * w + x] = sum / span; sum += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; }
    }
  }
  return a;
}

// Reads a flat drawing as if its shapes were rounded, and lights them.
function relief(canvas, { round = 0.07, rim = 0.75, key = 0.55, dots = 0.55, pitch = 7, solid = 0.9, strength = 1 } = {}) {
  const w = canvas.width, h = canvas.height, out = blank(w, h), g = out.getContext('2d');
  g.drawImage(canvas, 0, 0);
  const img = g.getImageData(0, 0, w, h), d = img.data, n = w * h;
  const mask = new Float32Array(n), lum = new Float32Array(n);
  for (let i = 0; i < n; i++) { const j = i * 4; mask[i] = d[j + 3] >= solid * 255 ? 1 : 0; lum[i] = (0.3 * d[j] + 0.59 * d[j + 1] + 0.11 * d[j + 2]) / 255; }
  const R = w * round, body = blurMap(mask, w, h, R / 1.7), detail = blurMap(lum, w, h, w * 0.014);
  const height = new Float32Array(n);
  for (let i = 0; i < n; i++) height[i] = body[i] + detail[i] * 0.2;
  const step = 3, K = R / (2 * step) * 1.15, lx = -0.66, ly = -0.5, lz = 0.56, turn = Math.PI * 2 / pitch;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, j = i * 4; if (!d[j + 3]) continue;
    const gx = height[y * w + Math.min(w - 1, x + step)] - height[y * w + Math.max(0, x - step)];
    const gy = height[Math.min(h - 1, y + step) * w + x] - height[Math.max(0, y - step) * w + x];
    let nx = -gx * K, ny = -gy * K; const len = Math.hypot(nx, ny, 1); nx /= len; ny /= len;
    const diff = nx * lx + ny * ly + lz / len - lz;
    const fall = clamp01(x / w * 0.9 + y / h * 0.45 - 0.42);               // the lamp is up and to the left
    const shade = Math.max(0.12, (1 + diff * (diff < 0 ? 0.95 : 0.4) * strength) * (1.1 - key * fall));
    const back = mask[i] * clamp01((nx - 0.28) * 2.6) * rim;                // a thin light from behind, on the far edge
    let r = d[j] * shade, gr = d[j + 1] * shade, b = d[j + 2] * shade;
    const red = d[j] > 90 && d[j] > d[j + 1] * 1.7 && d[j] > d[j + 2] * 1.7;
    if (red) { r += (255 - r) * back * 0.5; }
    else {
      let l = clamp01((0.3 * r + 0.59 * gr + 0.11 * b) / 255 + Math.max(0, diff) * 0.2);
      l += (0.93 - l) * back;
      const u = (x + y) * 0.7071, v = (x - y) * 0.7071;
      const screen = Math.cos(u * turn) * Math.cos(v * turn) * 0.5 + 0.5;
      l += (clamp01((l - screen) * 2.6 + 0.5) - l) * dots * 4 * l * (1 - l);   // dots in the half tones only
      r = l * 255; gr = l * 253; b = l * 246;
    }
    const grain = (((x * 73856093) ^ (y * 19349663)) >>> 3) % 17 - 8;
    d[j] = r + grain; d[j + 1] = gr + grain; d[j + 2] = b + grain;
  }
  g.putImageData(img, 0, 0);
  return out;
}

// the shadow a cut-out throws on whatever is behind it
function castShadow(canvas, dx, dy, soft, strength, solid = 0.9) {
  const w = canvas.width, h = canvas.height, out = blank(w, h), g = out.getContext('2d');
  const d = canvas.getContext('2d').getImageData(0, 0, w, h).data, mask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = d[i * 4 + 3] >= solid * 255 ? 1 : 0;
  const m = blurMap(mask, w, h, soft), img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = x - dx, sy = y - dy;
    if (sx >= 0 && sy >= 0 && sx < w && sy < h) img.data[(y * w + x) * 4 + 3] = m[sy * w + sx] * strength * 255;
  }
  g.putImageData(img, 0, 0); g.drawImage(canvas, 0, 0);
  return out;
}

// a person against the interview-room wall: a pool of light, the bars of a blind, then their shadow
function onWall(figure) {
  const w = figure.width, h = figure.height, out = blank(w, h), g = out.getContext('2d');
  const wall = g.createRadialGradient(w * 0.3, h * 0.28, w * 0.05, w * 0.45, h * 0.45, w * 0.95);
  wall.addColorStop(0, '#7c7a74'); wall.addColorStop(0.55, '#34332f'); wall.addColorStop(1, '#0b0b0b');
  g.fillStyle = wall; g.fillRect(0, 0, w, h);
  g.filter = 'blur(5px)'; g.fillStyle = 'rgba(0,0,0,0.5)';
  for (let y = -h * 0.2; y < h * 1.3; y += h * 0.155) { g.beginPath(); g.moveTo(-20, y + h * 0.19); g.lineTo(w + 20, y - h * 0.06); g.lineTo(w + 20, y + h * 0.015); g.lineTo(-20, y + h * 0.265); g.fill(); }
  g.filter = 'none';
  g.drawImage(castShadow(figure, Math.round(w * 0.09), Math.round(h * 0.035), w * 0.02, 0.82), 0, 0);
  return out;
}

// Turns one baked drawing into its deep version and files it in ART. Called by theme.js.
function deepen(name, canvas, art) {
  if (FACES_3D && window.RENDERS['bust_' + name.replace('_retall', '')]) return;   // that face comes from 3D
  if (PEOPLE_ART.includes(name)) return;                     // built below, from the cut-out
  if (name.endsWith('_retall')) {
    const figure = relief(canvas);
    art[name] = castShadow(figure, Math.round(canvas.width * 0.09), Math.round(canvas.height * 0.035), canvas.width * 0.02, 0.75);
    art[name.slice(0, -7)] = onWall(figure);
  } else if (name === 'bici' || name === 'restes') {
    art[name] = castShadow(relief(canvas, { round: 0.022, rim: 0.4, key: 0.3, dots: 0.4, pitch: 6 }), 16, 24, 7, 0.7);
  } else if (name === 'esmorzar') art[name] = relief(canvas, { round: 0.03, rim: 0.3, key: 0.5, pitch: 6 });
  else art[name] = canvas;
}

// ---- The camera: the same figures, lit by the canopy, with a shadow and a reflection on the wet road
let figureLayer = null;
function deepFigure(paint, x, ground, size, upright, shift) {
  figureLayer = figureLayer || blank(800, 450);
  const l = figureLayer.getContext('2d');
  l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, 800, 450); l.setTransform(2, 0, 0, 2, 0, 0); l.translate(shift, 0);
  const main = ctx; ctx = l; try { paint(); } finally { ctx = main; }
  const tall = upright ? size : size * 0.52;
  l.setTransform(2, 0, 0, 2, 0, 0); l.globalCompositeOperation = 'source-atop';
  const light = l.createLinearGradient(0, ground - tall, 0, ground);
  light.addColorStop(0, 'rgba(255,255,255,0.45)'); light.addColorStop(0.4, 'rgba(255,255,255,0)'); light.addColorStop(1, 'rgba(0,0,0,0.7)');
  l.fillStyle = light; l.fillRect(-200, 0, 800, 225);
  const side = l.createLinearGradient(x + shift - size / 2, 0, x + shift + size / 2, 0);
  side.addColorStop(0, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,0.38)');
  l.fillStyle = side; l.fillRect(-200, 0, 800, 225); l.globalCompositeOperation = 'source-over';

  const reach = size * (upright ? 0.42 : 0.62);
  ctx.save(); ctx.translate(x + shift, ground); ctx.scale(1, 0.13);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
  shadow.addColorStop(0, 'rgba(0,0,0,0.95)'); shadow.addColorStop(0.7, 'rgba(0,0,0,0.7)'); shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow; ctx.beginPath(); ctx.arc(0, 0, reach, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.3; ctx.translate(0, ground * 1.5 + 1); ctx.scale(1, -0.5); ctx.drawImage(figureLayer, 0, 0, 400, 225); ctx.restore();
  ctx.drawImage(figureLayer, 0, 0, 400, 225);
}

// ---- The 3D pictures (modelled and rendered in Blender: tools3d/). ?3d=0 goes back to the drawings.
const THREE_D = DEPTH && !!window.RENDERS && new URLSearchParams(location.search).get('3d') !== '0';
const RENDER_IMG = {};
const FACES_3D = THREE_D && new URLSearchParams(location.search).get('cares') !== '0';   // ?cares=0 keeps the drawn faces
let rendersLeft = THREE_D ? Object.keys(window.RENDERS).length : -1;
// once every script has run: a face is hung with things the later ones define
if (THREE_D) addEventListener('DOMContentLoaded', () => { for (const [name, url] of Object.entries(window.RENDERS)) {
  const img = new Image(); img.onload = () => { RENDER_IMG[name] = img; rendersLeft--; if (FACES_3D && name.startsWith('bust_')) hang(name.slice(5), img); }; img.src = url;
} });

// a 3D face takes the place of the drawn one: cut out for the interview, and against the wall elsewhere
function hang(who, img) {
  const c = blank(img.width, img.height); c.getContext('2d').drawImage(img, 0, 0);
  ART[who + '_retall'] = castShadow(c, Math.round(c.width * 0.09), Math.round(c.height * 0.035), c.width * 0.02, 0.75);
  ART[who] = onWall(c);
}
const render3dReady = () => rendersLeft === 0;

// which render stands for a figure of the 2D frame, and how big it is next to the 3D station
function figure3d([kind, x, y, size, a, b, c]) {
  const onForecourt = y < 160;                       // further away than the road, so smaller, and placed by the new station
  if (kind === 'rav4' && onForecourt) return { name: 'rav_r', x: 147, y: 155, size: size * 0.74 };     // stopped at pump 2
  if (kind === 'chr') return { name: a > 0 ? 'chr2_r' : 'chr1_l', x, y: y + 2, size: size * 1.04 };
  if (kind === 'rav4') return { name: a > 0 ? 'rav_r' : 'rav_l', x, y: y + 1, size: size * 1.04 };
  if (kind === 'van') return { name: 'truck_l', x, y: y + 3, size };
  if (kind === 'cyclist') return { name: 'cyclist_r', x, y: y + 1, size };
  if (kind === 'dog') return { name: 'dog_l', x, y, size: size * 1.1 };
  const name = c ? 'woman' : a === '#e8761c' ? 'toni' : 'walker';
  if (name === 'toni') return { name, x: 192, y: 156, size: size * 0.98 };
  if (name === 'woman') return { name, x: 292, y: 151, size: size * 0.98 };
  return { name, x, y: y + 2, size: size * 1.35 };
}

// ---- People on a camera move: a few frames on a loop, like a gif --------------------------------
let camLive = null; // seconds, set while a camera screen is being drawn; null means a still picture
const GESTURES = { phone: ['_t0', '_t1'], idle: ['', '_i1'] };
/** Which picture of a person to draw, and how far along their walk (in seconds either side of the middle). */
function liveFrame(base, pose, t) {
  const has = n => RENDER_IMG[n] ? n : base;
  if (pose) return { name: has(base + GESTURES[pose][t === null ? 0 : Math.floor(t / tune.cam_gesture_s) % 2]), walked: 0 };
  if (t === null) return { name: base, walked: 0 };
  return { name: has(base + ['', '_w1', '_w2', '_w3'][Math.floor(t * tune.cam_walk_fps) % 4]), walked: t % tune.cam_loop_s - tune.cam_loop_s / 2 };
}
const loopCut = t => t % tune.cam_loop_s < 0.09; // the instant the clip jumps back to its start
const WALKS = { woman: 1, walker: -1 };          // which way each one is facing

// where each station car carries its number plate, as fractions of its cut-out
const MOLI_PLATES = {
  chr2_r: [[0.866, 0.612], [0.961, 0.600], [0.961, 0.670], [0.866, 0.682]], chr1_l: [[0.039, 0.600], [0.134, 0.612], [0.134, 0.682], [0.039, 0.670]],
  rav_r: [[0.785, 0.615], [0.905, 0.605], [0.905, 0.680], [0.785, 0.690]], rav_l: [[0.095, 0.605], [0.215, 0.615], [0.215, 0.690], [0.095, 0.680]],
};

function drawStation3d(F, shift) {
  ctx.drawImage(RENDER_IMG[F.lights ? 'cam_dia' : 'cam_nit'], 0, 0, 400, 225);
  const all = F.figs.map(figure3d);
  // far things first
  for (const f of [...all].sort((p, q) => p.y - q.y)) {
    let name = f.name, dx = 0, dy = 0;
    if (camLive !== null) {
      if (WALKS[f.name]) { const a = liveFrame(f.name, null, camLive); name = a.name; dx = a.walked * f.size * tune.cam_walk_speed * WALKS[f.name]; }
      else if (f.name === 'toni') name = liveFrame('toni', 'idle', camLive).name;
      else if (f.name === 'dog_l') { // trots alongside its owner, at the owner's pace
        const owner = all.find(g => g.name === 'walker') || f;
        dx = liveFrame('walker', null, camLive).walked * owner.size * tune.cam_walk_speed * WALKS.walker; dy = Math.floor(camLive * tune.cam_walk_fps) % 2 ? -1.2 : 0;
      }
      else if (f.name === 'cyclist_r') dy = Math.floor(camLive * tune.cam_walk_fps) % 2 ? -0.8 : 0;
    }
    const m = window.RENDER_META[name];
    const w = m.units * f.size, h = w * m.ratio, left = f.x + shift + dx - m.origin[0] * w, top = f.y + dy - m.origin[1] * h;
    const place = ([u, v]) => [left + u * w, top + v * h];
    const car = /^(chr|rav|truck)/.test(f.name), parked = car && f.y < 160;   // stopped at the pump
    const glare = !!F.glare && f.name === 'chr1_l';
    cctvFigure(name, {
      left, top, w, h, ground: f.y + dy, feet: f.x + shift + dx, car, t: camLive, dim: !F.lights, glare,
      side: f.x < 300 ? 1 : -1,                                                 // the shop window is the lamp
      moving: car ? !parked : f.name !== 'toni', dir: WALKS[f.name] || m.forward,
      lamps: m.lamps.map(place),
      tail: f.name === 'cyclist_r' ? place([0.22, 0.46]) : null,
      plate: !glare && F.plate && MOLI_PLATES[f.name] ? MOLI_PLATES[f.name].map(place) : null, number: F.plate,
    });
  }
}

// painted over the camera's dot screen, so it can be read
function roadSign3d() {
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(282, 205, 112, 14);
  ctx.fillStyle = '#e8e6df'; ctx.font = `700 9px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('C-59 → SANT QUIRZE', 338, 215);
}

// what the bike computer still shows, as a label over the picture
function computerReadout(x, y) {
  ctx.save();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 40, y + 50); ctx.lineTo(292, 124); ctx.stroke(); // to the handlebars in the photo
  ctx.fillStyle = INK; ctx.fillRect(x, y, 112, 50); ctx.strokeRect(x, y, 112, 50);
  text('CICLOCOMPUTADOR', x + 56, y + 11, 9, GREY, 'center', SANS, '700');
  text('0 km/h', x + 56, y + 28, 19, PAPER, 'center', DISPLAY, '900');
  text('PAUSA · 07:18', x + 56, y + 43, 10, PAPER, 'center', MONO);
  ctx.restore();
}
