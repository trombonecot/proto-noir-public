// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-11
// What the security cameras see, as night tape. Nothing that moves is a clean photo laid on top:
// it is a shape of ink with an edge of light, a long shadow, a reflection on the wet ground and,
// when it moves, a trail. The whole picture, background included, goes through the same worn tape,
// and a frozen image gets an enlargement of the number plate.
'use strict';

const CCTV_W = 480, CCTV_H = 270; // the resolution of the tape: soft on purpose

// How each cut-out turns into ink. lo..hi: from which brightness something stays pale (a coat,
// white shoes, a reflective vest); pale: how bright it stays; detail: how much of the rest shows;
// rim: the edge of light.
const CCTV_TONES = [
  [/^s_alex/, { lo: 0.6, hi: 0.76, pale: 0.95, detail: 0.2, rim: 0.7 }],     // the pale coat
  [/^s_killer/, { lo: 0.8, hi: 0.92, pale: 1.05, detail: 0.15, rim: 0.85 }], // dark jacket, white shoes
  [/^woman/, { lo: 0.8, hi: 0.93, pale: 1.1, detail: 0.18, rim: 0.85 }],     // the stripes of the vest
  [/^toni/, { lo: 0.52, hi: 0.68, pale: 0.82, detail: 0.15, rim: 0.8 }],     // the bright jacket
  [/^(walker|dog)/, { lo: 0.92, hi: 1, pale: 0.8, detail: 0.16, rim: 0.95 }],
  [/^cyclist/, { lo: 0.72, hi: 0.9, pale: 0.82, detail: 0.22, rim: 0.7, thin: true }],
  [/^s_tesla/, { lo: 0.4, hi: 0.8, pale: 0.86, detail: 0.3, rim: 0.45 }],    // a white car stays white
  [/^truck/, { lo: 0.55, hi: 0.86, pale: 0.7, detail: 0.26, rim: 0.55 }],
  [/^(chr|rav)/, { lo: 0.7, hi: 0.95, pale: 0.96, detail: 0.78, rim: 0.65 }], // the case calls them grey: they stay grey
  [/^s_(seat|golf)/, { lo: 0.75, hi: 0.96, pale: 0.95, detail: 0.64, rim: 0.7 }],
  [/^s_audi/, { lo: 0.42, hi: 0.82, pale: 0.9, detail: 1.1, rim: 0.85 }],    // black, but still an Audi
  [/./, { lo: 0.82, hi: 0.98, pale: 0.9, detail: 0.4, rim: 0.7 }],           // the black BMW
];

const cctvSmooth = (a, b, v) => { const k = clamp01((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const cctvInked = new Map();

/** The cut-out as the camera shows it, lit from `side` (-1 left, 1 right, 0 from above). Cached. */
function cctvInk(key, side) {
  const id = key + '|' + side;
  if (cctvInked.has(id)) return cctvInked.get(id);
  const src = RENDER_IMG[key], w = src.width, h = src.height, tone = CCTV_TONES.find(([r]) => r.test(key))[1];
  const out = blank(w, h), g = out.getContext('2d');
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, w, h), d = img.data, body = new Float32Array(w * h);
  // the soft shadow baked into the cut-out is thrown away: the new one is drawn on the ground
  for (let i = 0; i < w * h; i++) body[i] = cctvSmooth(tone.thin ? 0.3 : 0.62, tone.thin ? 0.75 : 0.95, d[i * 4 + 3] / 255);
  const reach = Math.max(2, Math.round(w * (w < 300 ? 0.017 : 0.008))), soft = blurMap(body, w, h, reach * 0.6);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : soft[y * w + x];
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, j = i * 4;
    if (body[i] > 0.5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const l = (0.3 * d[j] + 0.59 * d[j + 1] + 0.11 * d[j + 2]) / 255;
    const k = cctvSmooth(tone.lo, tone.hi, l);
    let v = (0.025 + tone.detail * Math.pow(l, 1.5)) * (1 - k) + Math.min(1, l * tone.pale) * k;
    const flank = side ? clamp01((1 - at(x + side * reach * 2, y - reach)) * 1.7 - 0.35) : 0;
    const crown = clamp01((1 - at(x, y - reach * 2)) * 1.6 - 0.4);
    v = Math.min(1, v + Math.max(flank, crown * (side ? 0.7 : 1)) * tone.rim * body[i]);
    d[j] = v * 255; d[j + 1] = v * 253; d[j + 2] = v * 246; d[j + 3] = body[i] * 255;
  }
  g.putImageData(img, 0, 0);
  const shade = blank(w, h), s = shade.getContext('2d'); // the same shape, black and blurred, for the ground
  s.filter = `blur(${Math.max(2, w * 0.012)}px)`; s.drawImage(out, 0, 0); s.filter = 'none';
  s.globalCompositeOperation = 'source-in'; s.fillStyle = '#000000'; s.fillRect(0, 0, w, h);
  const made = { img: out, shade, box: [x0 / w, y0 / h, x1 / w, y1 / h] };
  cctvInked.set(id, made);
  return made;
}

let cctvSeen = []; // what the last picture showed, for the marks and the enlargements

function cctvGlow(x, y, rx, ry, strength, tint = '255,250,232') {
  ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${tint},${strength})`); g.addColorStop(0.3, `rgba(${tint},${strength * 0.4})`); g.addColorStop(1, `rgba(${tint},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
}

// one headlight that works: the beam on the road, the glare in the lens, the broken reflection below
function cctvLamp(lx, ly, size, ground, dir, moving, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const reach = size * 1.25;
  const beam = ctx.createLinearGradient(lx, 0, lx + dir * reach, 0);
  beam.addColorStop(0, 'rgba(255,248,225,0.34)'); beam.addColorStop(1, 'rgba(255,248,225,0)');
  ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + dir * reach, ly - size * 0.07); ctx.lineTo(lx + dir * reach, ground + size * 0.08); ctx.closePath(); ctx.fill();
  if (moving) { // the lamp smeared along where it has been
    const trail = ctx.createLinearGradient(lx, 0, lx - dir * size * 0.7, 0);
    trail.addColorStop(0, 'rgba(255,252,235,0.6)'); trail.addColorStop(1, 'rgba(255,252,235,0)');
    ctx.fillStyle = trail; ctx.fillRect(Math.min(lx, lx - dir * size * 0.7), ly - size * 0.005, size * 0.7, size * 0.01);
  }
  cctvGlow(lx, ly, size * 0.12, size * 0.12, 0.9);
  cctvGlow(lx, ly, size * 0.36, size * 0.009, 0.75);
  cctvGlow(lx, ly, size * 0.008, size * 0.15, 0.6);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx, ly, size * 0.026, 0, 7); ctx.fill();
  const beat = t === null ? 0 : Math.floor(t * 9);
  for (let i = 0; i < 9; i++) { // on the wet road it breaks into dashes
    const len = size * (0.05 + 0.09 * noise1(i * 31 + beat));
    ctx.fillStyle = `rgba(255,250,232,${0.5 * (1 - i / 9)})`;
    ctx.fillRect(lx - len / 2 + (noise1(i * 17 + beat) - 0.5) * size * 0.03, ground + size * (0.02 + i * 0.022), len, size * 0.007);
  }
  ctx.restore();
}

/**
 * Draws one thing the camera saw.
 * @param {string} key    the cut-out in RENDER_IMG
 * @param {object} o      left, top, w, h; ground (y of feet or wheels); feet (x); side (where the light
 *                        comes from); car; moving; dir (1 right, -1 left); lamps; tail (a red rear light);
 *                        plate (4 corners) and number; glare (the plate cannot be read); indoors; t
 */
function cctvFigure(key, o) {
  const ink = cctvInk(key, o.side), { left, top, w, h, ground, feet, t } = o;
  const size = o.car ? w : h;

  if (!o.indoors) {
    if (o.car) { ctx.save(); ctx.translate(feet, ground); ctx.scale(1, 0.15); cctvGlow(0, 0, w * 0.56, w * 0.56, 0.9, '0,0,0'); cctvGlow(0, 0, w * 0.42, w * 0.42, 0.9, '0,0,0'); ctx.restore(); }
    else { // a long shadow, thrown away from the lamp and towards the camera
      ctx.save(); ctx.globalAlpha = 0.62; ctx.translate(feet, ground); ctx.transform(1, 0, o.side * 1.05, -0.62, 0, 0);
      ctx.drawImage(ink.shade, left - feet, top - ground, w, h); ctx.restore();
    }
    // the reflection, in slices that ripple
    const img = ink.img, slice = Math.max(2, Math.round(img.height * 0.018)), footPx = (ground - top) / h * img.height;
    const beat = t === null ? 0 : t * 3;
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const sy = footPx - (i + 1) * slice; if (sy < 0) break;
      const dh = slice / img.height * h;
      ctx.globalAlpha = 0.34 * (1 - i / 22);
      ctx.drawImage(img, 0, sy, img.width, slice, left + Math.sin(i * 1.9 + beat) * size * 0.012, ground + i * dh * 0.8 + 1, w, dh * 0.72);
    }
    ctx.restore();
  }

  if (o.moving) { // the tape has not forgotten where it was a moment ago
    const step = w * (o.car ? 0.075 : 0.07);
    ctx.save();
    for (let k = 4; k >= 1; k--) { ctx.globalAlpha = 0.34 / k; ctx.drawImage(ink.img, left - o.dir * k * step, top, w, h); }
    ctx.restore();
  }

  ctx.save(); if (o.indoors) ctx.globalAlpha = 0.93; if (o.dim) ctx.filter = 'brightness(0.7)';
  ctx.drawImage(ink.img, left, top, w, h); ctx.restore();

  if (o.plate && o.number && !o.glare) portPlate(o.plate, o.number);
  for (const [lx, ly] of o.lamps || []) cctvLamp(lx, ly, o.lampSize || w, ground, o.dir, o.moving, t);
  if (o.tail) { // the only colour in the picture
    const [rx, ry] = o.tail;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (o.moving) { const g = ctx.createLinearGradient(rx, 0, rx - o.dir * h * 0.8, 0); g.addColorStop(0, 'rgba(255,30,15,0.9)'); g.addColorStop(1, 'rgba(255,30,15,0)'); ctx.fillStyle = g; ctx.fillRect(Math.min(rx, rx - o.dir * h * 0.8), ry - h * 0.012, h * 0.8, h * 0.024); }
    cctvGlow(rx, ry, h * 0.16, h * 0.16, 0.95, '255,40,20');
    ctx.restore();
    ctx.fillStyle = '#ff2a14'; ctx.beginPath(); ctx.arc(rx, ry, h * 0.028, 0, 7); ctx.fill();
  }

  const [bx0, by0, bx1, by1] = ink.box;
  cctvSeen.push({ key, left, top, w, h, car: !!o.car, plate: o.plate, number: o.number, glare: o.glare, lamps: o.lamps || [], box: [left + bx0 * w, top + by0 * h, left + bx1 * w, top + by1 * h] });
}

// ---- The tape --------------------------------------------------------------------------------
const cctvTapeCanvas = blank(CCTV_W, CCTV_H);
let cctvNoise = null;
function cctvGrainTiles() {
  return cctvNoise = cctvNoise || [0, 1, 2].map(n => {
    const c = blank(CCTV_W, CCTV_H), g = c.getContext('2d'), img = g.createImageData(CCTV_W, CCTV_H), d = img.data;
    for (let i = 0; i < CCTV_W * CCTV_H; i++) { // a fixed scramble: the same every run
      let a = Math.imul(i + 1 + n * 7919, 0x9E3779B1); a ^= a >>> 15; a = Math.imul(a, 0x85EBCA6B); a ^= a >>> 13;
      const v = 128 + ((a >>> 24) - 128) * 0.85;
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0); return c;
  });
}

// draws `paint` (in W x H units) onto the tape, then plays the tape onto the screen at 0,0,W,H
function cctvPlay(paint, W, H, t) {
  const tg = cctvTapeCanvas.getContext('2d');
  tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, CCTV_W, CCTV_H); tg.setTransform(CCTV_W / W, 0, 0, CCTV_H / H, 0, 0);
  const main = ctx; ctx = tg; cctvSeen = [];
  try { paint(); } finally { ctx = main; }
  const m = ctx.getTransform(), px = Math.hypot(m.a, m.b) * W / CCTV_W; // screen pixels per pixel of tape

  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.drawImage(cctvTapeCanvas, 0, 0, W, H);
  ctx.globalAlpha = 0.17; ctx.drawImage(cctvTapeCanvas, W * 0.008, 0, W, H); // an echo to the right
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.34; ctx.drawImage(cctvTapeCanvas, 0, 0, W, H); // blacks go to ink
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5; ctx.filter = `blur(${(4.5 * px).toFixed(1)}px) brightness(0.75) contrast(2.4)`;
  ctx.drawImage(cctvTapeCanvas, 0, 0, W, H); // the lights bleed
  ctx.filter = 'none';

  // the tape slips: for an instant when a clip starts over, and now and then
  const slip = t !== null && (loopCut(t) || t % 5.3 < 0.12);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const beat = t === null ? 3 : Math.floor(t * 14);
  if (slip) for (let i = 0; i < 4; i++) {
    const y = Math.floor(noise1(beat + i * 13) * (CCTV_H - 20)), bh = 3 + Math.floor(noise1(beat + i * 29) * 14), dx = (noise1(beat + i * 41) - 0.5) * W * 0.09;
    ctx.drawImage(cctvTapeCanvas, 0, y, CCTV_W, bh, dx, y * H / CCTV_H, W, bh * H / CCTV_H);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, y * H / CCTV_H, W, H / CCTV_H);
  }
  for (let i = 0; i < 6; i++) { // the torn strip every tape has along the bottom
    const y = CCTV_H - 9 + i * 1.5, dx = (noise1(beat + i * 7) - 0.3) * W * 0.028;
    ctx.drawImage(cctvTapeCanvas, 0, y, CCTV_W, 1.5, dx, y * H / CCTV_H, W, 1.5 * H / CCTV_H);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.42;
  ctx.drawImage(cctvGrainTiles()[t === null ? 0 : Math.floor(t * 12) % 3], 0, 0, W, H);
  ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; for (let i = 0; i < 112; i++) ctx.fillRect(0, i * H / 112, W, H / 270);
  const roll = ((t === null ? 3.1 : t) * 0.14) % 1.35 - 0.2; // a pale band that crawls down
  const band = ctx.createLinearGradient(0, roll * H, 0, (roll + 0.18) * H);
  band.addColorStop(0, 'rgba(255,255,255,0)'); band.addColorStop(0.5, 'rgba(255,255,255,0.065)'); band.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = band; ctx.fillRect(0, roll * H, W, H * 0.18);
  const edge = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.34, W / 2, H * 0.52, W * 0.62);
  edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = edge; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

const cctvStills = new Map();
/** A camera picture of W x H units at 0,0. `t` runs it live; null is a still, which is kept. */
function cctvShow(key, paint, W, H, t) {
  if (t !== null || !render3dReady()) { cctvPlay(paint, W, H, t); return; }
  let still = cctvStills.get(key);
  if (!still) {
    still = blank(CCTV_W * 2, CCTV_H * 2);
    const g = still.getContext('2d'); g.setTransform(CCTV_W * 2 / W, 0, 0, CCTV_H * 2 / H, 0, 0);
    const main = ctx; ctx = g; try { cctvPlay(paint, W, H, null); } finally { ctx = main; }
    cctvStills.set(key, still);
  }
  ctx.drawImage(still, 0, 0, W, H);
}

// ---- What the operator's software draws on top of a frozen image -----------------------------
function cctvCorners(x0, y0, x1, y1, k) {
  const a = Math.min(18 * k, (x1 - x0) * 0.25);
  ctx.beginPath();
  for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { ctx.moveTo(x + sx * a, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * a); }
  ctx.stroke();
}

/** Corner marks round what moved, and an enlargement of each number plate. Call right after the picture. */
function cctvMarks(W, H) {
  const k = W / 800, seen = cctvSeen;
  ctx.save();
  ctx.strokeStyle = 'rgba(244,242,236,0.8)'; ctx.lineWidth = 1.6 * k;
  for (const s of seen) cctvCorners(Math.max(4 * k, s.box[0] - 6 * k), Math.max(36 * k, s.box[1] - 6 * k), Math.min(W - 4 * k, s.box[2] + 6 * k), Math.min(H - 4 * k, s.box[3] + 6 * k), k);
  const cars = seen.filter(s => s.car && ((s.plate && s.number) || s.glare)).sort((a, b) => a.left - b.left).slice(0, 2);
  const bw = 226 * k, bh = 74 * k, y = 50 * k;
  cars.forEach((s, i) => {
    const onLeft = cars.length > 1 ? i === 0 : s.left + s.w / 2 < W / 2;
    const x = onLeft ? 14 * k : W - bw - 14 * k;
    const spot = s.glare ? s.lamps[0] : [s.plate.reduce((t, p) => t + p[0], 0) / 4, s.plate.reduce((t, p) => t + p[1], 0) / 4];
    if (!spot) return;
    const span = s.glare ? s.w * 0.56 : Math.hypot(s.plate[1][0] - s.plate[0][0], s.plate[1][1] - s.plate[0][1]) * 1.55;
    const zoom = bw / span;
    ctx.strokeStyle = 'rgba(244,242,236,0.85)'; ctx.lineWidth = 1.2 * k;
    ctx.beginPath(); ctx.moveTo(x + bw / 2, y + bh); ctx.lineTo(spot[0], spot[1]); ctx.stroke();
    ctx.strokeRect(spot[0] - span / 2, spot[1] - span * bh / bw / 2, span, span * bh / bw);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, bw, bh); ctx.clip();
    ctx.fillStyle = '#0a0a0a'; ctx.fillRect(x, y, bw, bh);
    ctx.translate(x + bw / 2, y + bh / 2); ctx.scale(zoom, zoom); ctx.translate(-spot[0], -spot[1]);
    ctx.drawImage(cctvInk(s.key, 0).img, s.left, s.top, s.w, s.h);
    if (s.glare) { ctx.globalCompositeOperation = 'lighter'; cctvGlow(spot[0], spot[1] + s.w * 0.025, s.w * 0.11, s.w * 0.06, 1); cctvGlow(spot[0], spot[1] + s.w * 0.025, s.w * 0.3, s.w * 0.006, 0.9); ctx.globalCompositeOperation = 'source-over'; }
    else portPlate(s.plate, s.number);
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, bw, bh); ctx.clip(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.5; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cctvGrainTiles()[1], x, y, bw * 1.6, bh * 2.4);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.25; ctx.fillStyle = '#000000';
    for (let r = y; r < y + bh; r += 4 * k) ctx.fillRect(x, r, bw, 1.4 * k);
    ctx.restore();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2.4 * k; ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = PAPER; ctx.fillRect(x, y + bh, bw, 17 * k);
    ctx.fillStyle = INK; ctx.font = `bold ${11 * k}px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s.glare ? 'AMPLIACIÓ · IL·LEGIBLE' : 'AMPLIACIÓ · MATRÍCULA', x + 8 * k, y + bh + 9 * k);
  });
  ctx.restore();
}
