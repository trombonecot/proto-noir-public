// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-12
// Searching the scene: it is a wide picture (1920 x 1080, much bigger than the screen) seen in the dark.
// You move a torch about and keep it still over what looks important until a ring fills; WASD, the
// arrows, the edge of the screen or a drag move the view. The UV light (U) is a second way of looking:
// it shows the traces that lead to what is left, and drains the battery faster. The battery runs
// out; new cells cost case time. A small map shows what you have gone over. Nothing is marked.
'use strict';

// Where each thing lies on the wide picture, in its pixels: x, y and half the side of its target.
// The numbers are the ones tools3d/escena_crim.py writes next to each render. `start` is where the view
// begins: far from the things.
const SEARCH = {
  port: { escena: { img: 'c_moll', start: [420, 760], things: {
    ev_rellotge: { at: [1034, 419, 18] },
    ev_mobil_victima: { at: [842, 383, 21] },
    ev_cartera: { at: [1179, 311, 33] },
  } } },
  moli: { escena: { img: 'c_moli', start: [1500, 700], things: {
    ev_bici: { at: [830, 309, 60] },
    ev_restes: { at: [1105, 466, 60] },
    ev_atestat: { at: [765, 502, 43] },
  } } },
};
const searchAt = key => (SEARCH[CASE_ID] || {})[key];
/** True while the place still shows the scene to search (and for a moment after the last find). */
function searching(key) {
  if (!searchAt(key)) return false;
  const m = state.search;
  return !!waitingAt(key) || !!(m && m.key === key && m.done && state.t - m.done < tune.search_done_s);
}
// the canvases and the made-once drawings: not part of the case, so not saved with it
const SCV = { key: null, dark: null, seen: null, mini: null, stains: null, traces: {} };
function startSearch(key) {
  const m = state.search;
  if (m && m.key === key) { Object.assign(m, { last: state.t, got: null, done: 0, tick: null }); return; }   // back from the map: the same torch, the same ground gone over
  const S = searchAt(key);
  state.search = { key, last: state.t, got: null, done: 0, tick: null, x: S.start[0], y: S.start[1], torch: 1, uv: false, hold: {}, on: null, pan: false, overPan: false };
}

// U switches the UV light (it is read here, as the key goes down: the frame that draws comes after the one that clears the keys)
addEventListener('keydown', e => {
  if (e.code !== 'KeyU' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (state.search && state.inside && !state.overlay && searchAt(state.at) && searching(state.at)) state.search.uv = !state.search.uv;
});

function takeEvidence(key, id, wx, wy) {
  const g = mapGroups()[spot(key).group];
  if (onBoard(id)) return;
  addCard(id);
  const c = onBoard(id); if (c) Object.assign(c, slotPos(g.slot + g.cards.indexOf(id)));
  Object.assign(state.search, { last: state.t, got: { id, wx, wy, t0: state.t }, done: waitingAt(key) ? 0 : state.t });
  sfx.pin(); tone(660, 0.12, 'triangle', 0.18); tone(990, 0.18, 'triangle', 0.18, 0.08);
}

// ---- The traces the UV light shows -------------------------------------------------------------
// the same ones every time: they come from the name of the thing they lead to
const uvSeed = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
function uvTraces(id, at) {
  const h = uvSeed(id), a = noise1(h) * 6.28, out = [];
  const far = 520 + noise1(h + 3) * 160;
  for (let i = 0; i < 11; i++) {
    const d = far * (1 - i / 11) + 46, side = i % 2 ? 1 : -1;
    const wob = (noise1(h + i * 7.3) - 0.5) * 70;
    const ca = a + Math.sin(i * 0.5 + h) * 0.28;
    out.push({ x: at[0] + Math.cos(ca) * d - Math.sin(ca) * (side * 9 + wob * 0.5), y: at[1] + Math.sin(ca) * d + Math.cos(ca) * (side * 9 + wob * 0.5), turn: ca + Math.PI });
  }
  return out;
}
function uvStains(img, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push({ x: 60 + noise1(i * 3.7 + 1) * (img.width - 120), y: 60 + noise1(i * 5.9 + 2) * (img.height - 120), r: 6 + noise1(i * 8.3) * 16, k: noise1(i * 2.1) });
  return out;
}
function drawUV(m, S, left, ox, oy) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const img = RENDER_IMG[S.img];
  SCV.stains = SCV.stains || uvStains(img, 26);
  for (const s of SCV.stains) {
    const x = ox + s.x, y = oy + s.y; if (x < BX - 40 || x > W - BX + 40 || y < BY - 40 || y > BY + BH + 40) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, s.r * 1.6); g.addColorStop(0, `rgba(190,205,255,${0.34 + s.k * 0.2})`); g.addColorStop(0.6, 'rgba(120,130,255,0.2)'); g.addColorStop(1, 'rgba(90,70,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, s.r * 1.6, s.r * (0.7 + s.k * 0.5), s.k * 6, 0, 7); ctx.fill();
  }
  for (const id of left) {
    const at = S.things[id].at;
    const tr = SCV.traces[id] = SCV.traces[id] || uvTraces(id, at);
    for (const p of tr) {
      const x = ox + p.x, y = oy + p.y;
      if (x < BX - 30 || x > W - BX + 30 || y < BY - 30 || y > BY + BH + 30) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.turn + Math.PI / 2);
      ctx.fillStyle = 'rgba(200,215,255,0.5)'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(130,140,255,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 17, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    const x = ox + at[0], y = oy + at[1];
    const g = ctx.createRadialGradient(x, y, 0, x, y, at[2] * 1.6); g.addColorStop(0, 'rgba(170,190,255,0.34)'); g.addColorStop(1, 'rgba(120,120,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, at[2] * 1.6, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function twinkle(x, y, t) {
  const k = 0.5 + 0.5 * Math.sin(t * 5), r = 9 + k * 9;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + k * 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.moveTo(x - r * 0.6, y + r * 0.6); ctx.lineTo(x + r * 0.6, y - r * 0.6); ctx.stroke();
  ctx.restore();
}

function drawSearch(key) {
  const S = searchAt(key), P = spot(key), g = mapGroups()[P.group];
  if (!state.search || state.search.key !== key) startSearch(key);
  const m = state.search, img = RENDER_IMG[S.img];
  const vx = BX, vy = BY, vw = W - BX * 2, vh = BH;
  if (!img || !img.width) { ctx.fillStyle = '#050505'; ctx.fillRect(BX, BY, W - BX * 2, BH); leaveButton(BX + 12, BY + 12); return; }   // not decoded yet
  const dt = clamp(state.t - (m.tick == null ? state.t : m.tick), 0, 0.1); m.tick = state.t;
  const left = g.cards.filter(id => !onBoard(id));

  // ---- the view: keys, the edge of the screen, a drag
  const idle = !state.overlay;
  let mx = (down.has('KeyD') || down.has('ArrowRight') ? 1 : 0) - (down.has('KeyA') || down.has('ArrowLeft') ? 1 : 0);
  let my = (down.has('KeyS') || down.has('ArrowDown') ? 1 : 0) - (down.has('KeyW') || down.has('ArrowUp') ? 1 : 0);
  if (idle && m.overPan && !m.pan) {      // (the last frame's zones: this frame's are not drawn yet)
    const e = tune.search_edge_px;
    mx += clamp((mouse.x - (vx + vw - e)) / e, 0, 1) - clamp((vx + e - mouse.x) / e, 0, 1);
    my += clamp((mouse.y - (vy + vh - e)) / e, 0, 1) - clamp((vy + e - mouse.y) / e, 0, 1);
  }
  const place = (x, y) => { m.x = clamp(x, vw / 2, img.width - vw / 2); m.y = clamp(y, vh / 2, img.height - vh / 2); };
  place(m.x + mx * tune.search_pan_speed * dt, m.y + my * tune.search_pan_speed * dt);
  const cx = m.x - vw / 2, cy = m.y - vh / 2, ox = vx - cx, oy = vy - cy;   // the world, on the screen: screen = world + (ox, oy)
  zone({ x: vx, y: vy, w: vw, h: vh, pan: true, scrub: (() => {
    let last = null;
    const f = (x, y) => { m.pan = true; if (last) place(m.x - (x - last[0]), m.y - (y - last[1])); last = [x, y]; };
    f.end = () => { m.pan = false; last = null; };
    return f;
  })() });
  const wx = mouse.x - ox, wy = mouse.y - oy;                              // where the torch points, in the world

  // ---- the picture
  ctx.save(); ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
  ctx.fillStyle = '#050505'; ctx.fillRect(vx, vy, vw, vh);
  if (img) ctx.drawImage(img, cx, cy, vw, vh, vx, vy, vw, vh);
  for (const id of g.cards) if (onBoard(id)) {                            // taken: it is not there any more
    const gone = RENDER_IMG[`${S.img}_sense_${id}`];
    if (gone) ctx.drawImage(gone, cx, cy, vw, vh, vx, vy, vw, vh);
  }
  if (m.uv) { ctx.fillStyle = 'rgba(30,14,110,0.52)'; ctx.fillRect(vx, vy, vw, vh); drawUV(m, S, left, ox, oy); }

  // ---- the torch, and the dark everywhere else
  const on = m.torch > 0, flick = 1 + Math.sin(state.t * 31) * 0.012 + Math.sin(state.t * 7.3) * 0.01;
  const R = tune.torch_r * (m.uv ? 0.82 : 1) * (on ? 0.55 + 0.45 * clamp(m.torch / 0.18, 0, 1) : 0.2) * flick;
  const inView = idle && mouse.x > vx && mouse.x < vx + vw && mouse.y > vy && mouse.y < vy + vh;
  if (SCV.key !== key || !SCV.dark) {
    const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    Object.assign(SCV, { key, dark: cv(vw, vh), seen: cv(Math.ceil(img.width / 8), Math.ceil(img.height / 8)), mini: cv(200, Math.round(200 * img.height / img.width)), stains: null, traces: {} });
  }
  if (inView && on) {                                                       // what the beam has gone over stays a little lit
    const s = SCV.seen.getContext('2d'), gr = s.createRadialGradient(wx / 8, wy / 8, 0, wx / 8, wy / 8, R / 8 * 0.9);
    gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    s.fillStyle = gr; s.fillRect(wx / 8 - R / 8, wy / 8 - R / 8, R / 4, R / 4);
  }
  const d = SCV.dark.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, vw, vh);
  d.fillStyle = m.uv ? 'rgba(3,2,14,0.975)' : 'rgba(2,3,6,0.975)'; d.fillRect(0, 0, vw, vh);
  d.globalCompositeOperation = 'destination-out';
  d.globalAlpha = 0.2; d.drawImage(SCV.seen, cx / 8, cy / 8, vw / 8, vh / 8, 0, 0, vw, vh); d.globalAlpha = 1;
  if (inView) {
    const bx = mouse.x - vx, by = mouse.y - vy, gr = d.createRadialGradient(bx, by, R * 0.1, bx, by, R);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = gr; d.beginPath(); d.arc(bx, by, R, 0, 7); d.fill();
  }
  ctx.drawImage(SCV.dark, vx, vy);
  if (inView && on) {                                                       // the warm (or violet) spill of the lamp
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const gr = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, R);
    gr.addColorStop(0, m.uv ? 'rgba(120,100,255,0.16)' : 'rgba(255,238,205,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(mouse.x - R, mouse.y - R, R * 2, R * 2); ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.strokeRect(vx, vy, vw, vh);

  // ---- the battery
  if (inView && on) m.torch = Math.max(0, m.torch - dt / tune.torch_s * (m.uv ? tune.uv_drain : 1));

  // ---- examining: keep the beam on a thing and a ring fills
  let target = null;
  const stuck = state.t - m.last - tune.search_glint_s;
  const hint = stuck > 0 && left.length ? left[Math.floor(stuck / 9) % left.length] : null;
  for (const id of left) {
    const [fx, fy, fr] = S.things[id].at, sx = fx + ox, sy = fy + oy;
    const seen = sx > vx && sx < vx + vw && sy > vy && sy < vy + vh;
    const close = inView && on && Math.hypot(wx - fx, wy - fy) <= Math.max(fr, 22) * tune.search_reach + 6;
    if (close && !m.pan) target = id;
    m.hold[id] = clamp((m.hold[id] || 0) + (close && !m.pan ? dt / tune.examine_s : -dt * 1.4), 0, 1);
    if (m.hold[id] > 0.02 && seen) {
      const p = m.hold[id], r = 26;
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = RED; ctx.beginPath(); ctx.arc(sx, sy, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
      text('EXAMINANT…', sx, sy + r + 18, 11.5, PAPER, 'center', DISPLAY);
    }
    if (m.hold[id] >= 1) takeEvidence(key, id, fx, fy);
    else if (id === hint && seen && state.t % 4 < 1.6) twinkle(sx, sy, state.t);
    else if (id === hint && !seen && stuck > 14) {                          // the way to it, once it has taken very long
      const a = Math.atan2(sy - (vy + vh / 2), sx - (vx + vw / 2)), px = clamp(vx + vw / 2 + Math.cos(a) * 9999, vx + 30, vx + vw - 30), py = clamp(vy + vh / 2 + Math.sin(a) * 9999, vy + 30, vy + vh - 30);
      const k = 0.5 + 0.5 * Math.sin(state.t * 4);
      ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.globalAlpha = 0.35 + k * 0.5; ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  if (target && m.on !== target) { tone(220, 0.5, 'sine', 0.12); tone(330, 0.7, 'sine', 0.07, 0.08); }   // a low breath
  m.on = target;

  // ---- the find: its name rising from where it lay
  if (m.got && state.t - m.got.t0 < 1.8) {
    const p = (state.t - m.got.t0) / 1.8, sx = m.got.wx + ox, sy = m.got.wy + oy;
    const name = plain(def(m.got.id).titol).toUpperCase(); ctx.font = `700 15px ${DISPLAY}`;
    const nw = ctx.measureText(name).width + 28, nx = clamp(sx - nw / 2, BX + 8, W - BX - nw - 8), ny = clamp(sy - 34 - ease(Math.min(1, p * 1.5)) * 34, BY + 120, BY + BH - 80);
    ctx.globalAlpha = Math.min(1, p * 8, (1 - p) * 4);
    ctx.fillStyle = PAPER; ctx.fillRect(nx, ny, nw, 30); ctx.fillStyle = RED; ctx.fillRect(nx, ny, 6, 30);
    text(name, nx + nw / 2 + 3, ny + 16, 15, INK, 'center', DISPLAY);
    ctx.globalAlpha = 1;
  }

  // ---- the furniture
  leaveButton(BX + 12, BY + 12);
  const bx = W - BX - 482;
  ctx.fillStyle = PAPER; ctx.fillRect(bx, BY + 12, 470, 72);
  text(`BUSCA PROVES · ${P.nom.toUpperCase()}`, bx + 16, BY + 31, 15, INK, 'left', DISPLAY);
  text("Fes servir la llanterna: aguanta-la quieta on sembli que hi ha res.", bx + 16, BY + 51, 13, MUTED, 'left', SANS, '700');
  text("WASD, vores o arrossegar: desplaça't · U: llum UV", bx + 16, BY + 69, 12, MUTED, 'left', SANS, '700');

  // the small map: the ground gone over
  const mw = 200, mh = Math.round(mw * img.height / img.width), mxp = W - BX - mw - 12, myp = BY + 98;
  ctx.fillStyle = 'rgba(7,7,7,0.9)'; ctx.fillRect(mxp - 3, myp - 3, mw + 6, mh + 6);
  const q = SCV.mini.getContext('2d');
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, mw, mh); q.drawImage(img, 0, 0, mw, mh);
  q.globalCompositeOperation = 'destination-in'; q.drawImage(SCV.seen, 0, 0, mw, mh);
  ctx.globalAlpha = 0.9; ctx.drawImage(SCV.mini, mxp, myp); ctx.globalAlpha = 1;
  ctx.strokeStyle = PAPER; ctx.lineWidth = 1.5; ctx.strokeRect(mxp - 3, myp - 3, mw + 6, mh + 6);
  ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.strokeRect(mxp + cx * mw / img.width, myp + cy * mh / img.height, vw * mw / img.width, vh * mh / img.height);
  zone({ x: mxp, y: myp, w: mw, h: mh, scrub: (() => { const f = (x, y) => { m.pan = true; place((x - mxp) / mw * img.width, (y - myp) / mh * img.height); }; f.end = () => { m.pan = false; }; return f; })() });

  // the battery and the UV switch
  const sy0 = BY + BH - 56;
  ctx.fillStyle = 'rgba(7,7,7,0.88)'; ctx.fillRect(BX + 12, sy0, 190, 44); ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(BX + 12, sy0, 190, 44);
  text('PILES', BX + 26, sy0 + 23, 12, PAPER, 'left', DISPLAY);
  ctx.fillStyle = '#3b3a38'; ctx.fillRect(BX + 80, sy0 + 14, 108, 16); ctx.fillStyle = m.torch > 0.2 ? PAPER : RED; ctx.fillRect(BX + 80, sy0 + 14, 108 * m.torch, 16);
  btn(BX + 210, sy0, 130, 44, m.uv ? 'LLUM UV · ON' : 'LLUM UV · U', () => { m.uv = !m.uv; }, m.uv ? PAPER : '#070707', m.uv ? INK : PAPER, false, 12);
  if (m.torch <= 0) {                                                       // out of cells: the van has more, at a price
    const w2 = 380, x2 = W / 2 - w2 / 2, y2 = BY + BH / 2 - 40;
    ctx.fillStyle = PAPER; ctx.fillRect(x2, y2, w2, 84); ctx.fillStyle = RED; ctx.fillRect(x2, y2, 8, 84);
    text("LA LLANTERNA S'HA APAGAT", x2 + 24, y2 + 24, 15, INK, 'left', DISPLAY);
    btn(x2 + 24, y2 + 40, w2 - 48, 34, `Tornar a la furgoneta per piles · ${tune.torch_swap_min} min`, () => { pay(tune.torch_swap_min, 'piles de la llanterna'); m.torch = 1; m.last = state.t; sfx.pin(); }, RED, '#fff', false, 13);
  }

  // one slot for each thing there is to find
  const sw = 190, gap = 8, sx = W - BX - 12 - g.cards.length * sw - (g.cards.length - 1) * gap;
  g.cards.forEach((id, i) => {
    const x = sx + i * (sw + gap), found = !!onBoard(id);
    ctx.fillStyle = found ? PAPER : 'rgba(7,7,7,0.82)'; ctx.fillRect(x, sy0, sw, 44);
    ctx.strokeStyle = found ? INK : PAPER; ctx.lineWidth = 2; if (!found) ctx.setLineDash([6, 5]); ctx.strokeRect(x, sy0, sw, 44); ctx.setLineDash([]);
    if (!found) return text('?', x + sw / 2, sy0 + 23, 20, PAPER, 'center', DISPLAY);
    typeIcon(def(id).tipus, x + 18, sy0 + 22, 17, INK);
    ctx.font = `700 12.5px ${SANS}`; const full = plain(def(id).titol);
    let t = full; while (ctx.measureText(t).width > sw - 98 && t.length > 4) t = t.slice(0, -2);
    text(t === full ? t : t + '…', x + 34, sy0 + 23, 12.5, INK, 'left', SANS, '700');
    if (!onBoard(id).analysed) { ctx.fillStyle = RED; ctx.fillRect(x + sw - 58, sy0 + 11, 52, 22); text('LLEGIR', x + sw - 32, sy0 + 23, 10, '#ffffff', 'center', DISPLAY); }
    else checkMark(x + sw - 26, sy0 + 16, 12, MUTED);
    zone({ x, y: sy0, w: sw, h: 44, click: () => openReader(id) });
  });
  const topZone = idle ? zoneAt(mouse.x, mouse.y) : null; m.overPan = !!(topZone && topZone.pan);
  if (!left.length) slab('HO TENS TOT', W / 2, BY + BH / 2 - 30, 34, { pad: 22, skew: 10, align: 'center' });
}
