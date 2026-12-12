// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// The look, «Tinta i foto»: black, white and grey cut paper, heavy capitals, hard shadows,
// and free-licence photos turned to ink (assets/photos.js).
// Red is kept for what must stand out: the string, the stamps, the main button, the clue itself.
// Everything here only draws.
'use strict';
const INK = '#070707', PAPER = '#f4f2ec', RED = '#d3140a', MUTED = '#55524d', GREY = '#9b978f', SOOT = '#1b1b1b';
const DISPLAY = "'Noir Black', 'Arial Black', sans-serif";

// ---- Pictures: textures, and the SVG art baked once into canvases ------------------------
const TEX = {}, ART = {}, patterns = {};
for (const [k, src] of Object.entries(window.TEXTURES || {})) { TEX[k] = new Image(); TEX[k].src = src; }
for (const [k, src] of Object.entries(window.ART_SVG || {})) {
  const img = new Image();
  img.onload = () => { const c = document.createElement('canvas'), s = k === 'title' ? 2 : 2.5; c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); if (!DEPTH) { ART[k] = c; return; } try { deepen(k, c, ART); } catch (e) { console.warn('filtres:', e.message); ART[k] = c; } };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
}
const PHOTO = {};
for (const [k, src] of Object.entries(window.PHOTOS || {})) { PHOTO[k] = new Image(); PHOTO[k].src = src; }
// a photo filling the box, cropped to keep its shape; `fx` and `fy` pick which part survives (0 to 1)
function photo(name, x, y, w, h, fx = 0.5, fy = 0.5) {
  const p = PHOTO[name]; if (!p || !p.complete || !p.naturalWidth) { ctx.fillStyle = SOOT; ctx.fillRect(x, y, w, h); return; }
  const k = Math.max(w / p.naturalWidth, h / p.naturalHeight), sw = w / k, sh = h / k;
  ctx.drawImage(p, (p.naturalWidth - sw) * fx, (p.naturalHeight - sh) * fy, sw, sh, x, y, w, h);
}
function art(name, x, y, w, h) { if (ART[name]) ctx.drawImage(ART[name], x, y, w, h); else { ctx.fillStyle = SOOT; ctx.fillRect(x, y, w, h); } }
// fills the box keeping the picture's shape; `fy` picks which part survives the crop (0 top, 1 bottom)
function artCover(name, x, y, w, h, fy = 0.5) {
  const a = ART[name]; if (!a) { ctx.fillStyle = SOOT; ctx.fillRect(x, y, w, h); return; }
  const k = Math.max(w / a.width, h / a.height), sw = w / k, sh = h / k;
  ctx.drawImage(a, (a.width - sw) / 2, (a.height - sh) * fy, sw, sh, x, y, w, h);
}
function texFill(name, fallback) {
  const i = TEX[name];
  if (i && i.complete && i.naturalWidth) ctx.fillStyle = patterns[name] || (patterns[name] = ctx.createPattern(i, 'repeat'));
  else ctx.fillStyle = fallback;
}

// ---- Cut paper -----------------------------------------------------------------------------
const noise1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // visual only, not rng()
const hashOf = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
// a rectangle cut by hand: the same `seed` always gives the same edge
function jagPath(x, y, w, h, amp = 2, seed = 1) {
  ctx.beginPath(); let first = true;
  const side = (x0, y0, x1, y1, k) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 38));
    for (let i = 0; i < n; i++) {
      const t = i / n, j = i ? (noise1(seed + k * 97 + i) - 0.5) * 2 * amp : 0;
      const px = x0 + (x1 - x0) * t + (k % 2 ? j : 0), py = y0 + (y1 - y0) * t + (k % 2 ? 0 : j);
      ctx[first ? 'moveTo' : 'lineTo'](px, py); first = false;
    }
  };
  side(x, y, x + w, y, 0); side(x + w, y, x + w, y + h, 1); side(x + w, y + h, x, y + h, 2); side(x, y + h, x, y, 3);
  ctx.closePath();
}
function paperBox(x, y, w, h, { fill = PAPER, drop = 8, amp = 2, seed = Math.round(w * 7 + h * 3), edge = null, edgeW = 3 } = {}) {
  if (drop) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; jagPath(x + drop * 0.8, y + drop, w, h, amp, seed); ctx.fill(); }
  jagPath(x, y, w, h, amp, seed); ctx.fillStyle = fill; ctx.fill();
  if (fill === PAPER) { ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; texFill('paper', '#fff'); ctx.fillRect(x - amp, y - amp, w + amp * 2, h + amp * 2); ctx.restore(); }
  if (edge) { jagPath(x, y, w, h, amp, seed); ctx.strokeStyle = edge; ctx.lineWidth = edgeW; ctx.stroke(); }
}
// a slanted block of colour with a word in it; returns its width
function slab(label, x, y, size, { bg = PAPER, fg = INK, pad = 12, skew = 6, align = 'left' } = {}) {
  ctx.font = `${size}px ${DISPLAY}`; const w = ctx.measureText(label).width + pad * 2, h = Math.round(size * 1.5);
  const left = align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(left + skew, y); ctx.lineTo(left + w + skew, y); ctx.lineTo(left + w - skew, y + h); ctx.lineTo(left - skew, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, left + pad, y + h / 2 + 1);
  return w;
}
// a stamp: a solid block with a thin inner rule
function stampMark(label, x, y, size, angle, col = RED, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.globalAlpha *= alpha;
  ctx.font = `${size}px ${DISPLAY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(label).width + size * 1.1, h = size * 1.65;
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = PAPER; ctx.lineWidth = Math.max(1, size * 0.07); const i = Math.max(2.5, size * 0.17); ctx.strokeRect(-w / 2 + i, -h / 2 + i, w - i * 2, h - i * 2);
  ctx.fillStyle = PAPER; ctx.fillText(label, 0, size * 0.07);
  ctx.restore();
}
function framed(x, y, w, h, draw, line = 2.5, col = INK) { // a comic panel around whatever `draw` paints
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); draw(); ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = line; ctx.strokeRect(x, y, w, h);
}
// Under 70 px the whole bust turns to noise, so a small portrait is the face alone, shrunk by halves
// so that the printed dots melt into greys.
const FACES_SMALL = new WeakMap();
function smallFace(a) {
  if (!FACES_SMALL.has(a)) {
    const sw = a.width * 0.56, sh = sw * 1.2;
    let c = offscreen(256, 307, g => { g.imageSmoothingQuality = 'high'; g.drawImage(a, a.width * 0.2, a.height * 0.06, sw, sh, 0, 0, 256, 307); });
    for (const k of [0.5, 0.6]) { const from = c; c = offscreen(Math.round(from.width * k), Math.round(from.height * k), g => { g.imageSmoothingQuality = 'high'; g.filter = 'contrast(1.12) brightness(1.12)'; g.drawImage(from, 0, 0, g.canvas.width, g.canvas.height); }); }
    FACES_SMALL.set(a, c);
  }
  return FACES_SMALL.get(a);
}
function mugshot(who, x, y, w, h, line = 1.5, col = INK) {
  framed(x, y, w, h, () => {
    if (w >= 70 || !ART[who]) return artCover(who, x, y, w, h, 0.25);
    const f = smallFace(ART[who]), k = Math.max(w / f.width, h / f.height), sw = w / k, sh = h / k;
    ctx.drawImage(f, (f.width - sw) / 2, (f.height - sh) / 2, sw, sh, x, y, w, h);
  }, line, col);
}

// ---- Weather and light ---------------------------------------------------------------------
function rain(x, y, w, h, count, t, alpha = 0.22, len = 22) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = `rgba(244,242,236,${alpha})`; ctx.lineWidth = 1.3; ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const speed = 560 + noise1(i) * 340, l = len * (0.6 + noise1(i + 7));
    const py = y + ((noise1(i + 3) * (h + 80) + t * speed) % (h + 80)) - 40;
    const px = x + ((noise1(i + 1) * (w + 120) - (py - y) * 0.26) % (w + 120) + w + 120) % (w + 120) - 40;
    ctx.moveTo(px, py); ctx.lineTo(px - l * 0.26, py + l);
  }
  ctx.stroke(); ctx.restore();
}
// hard bars of light through a window blind
function blinds(x, y, w, h, alpha = 0.075) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = `rgba(244,242,236,${alpha})`;
  const lean = h * 0.55;
  for (let i = 0; i < 3; i++) { const left = x + w * 0.06 + i * 96; ctx.beginPath(); ctx.moveTo(left + lean, y); ctx.lineTo(left + lean + 52, y); ctx.lineTo(left + 52, y + h); ctx.lineTo(left, y + h); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function offscreen(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c; }
const GRAIN = offscreen(180, 180, g => {
  const d = g.createImageData(180, 180);
  for (let i = 0; i < 180 * 180; i++) { const v = noise1(i * 1.37) * 255; d.data.set([v, v, v, 255], i * 4); }
  g.putImageData(d, 0, 0);
});
let grainPattern = null;
function filmGrain(t, alpha = 0.04) {
  grainPattern = grainPattern || ctx.createPattern(GRAIN, 'repeat');
  const f = Math.floor(t * 12), ox = Math.floor(noise1(f) * 180), oy = Math.floor(noise1(f + 50) * 180);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = alpha * 2; ctx.translate(-ox, -oy); ctx.fillStyle = grainPattern; ctx.fillRect(0, 0, W + 180, H + 180); ctx.restore();
}
function vignette(strength = 0.6) {
  const g = ctx.createRadialGradient(W * 0.45, H * 0.42, H * 0.35, W * 0.5, H * 0.5, W * 0.68);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${strength})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
