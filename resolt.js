// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a proven deduction feel like a moment, and does the player know what to do next?
// Date: 2026-12-12
//
// Every time a deduction is proven: first an animated title (DEMOSTRAT stamped in, then what was proven,
// written out), and then a small modal that says what to do next: the objective and the open questions.
// `state.resolt` waits until the stamp on the board has landed and no other window is open; then it
// becomes the overlay {kind: 'resolt'}. A click, Enter or Space skips the title; the modal closes with its
// button, Enter, or by choosing a question (which opens it in the panel).

/** Called by prove(): what to show later. `before` is the objective the player was on. */
function queueResolt(c, d, h, before) {
  if (!tune.resolt_modal) return;
  const last = C.objectius.length - 1;
  const done = [];
  for (let i = before; i < state.obj && i <= last; i++) done.push(objDef(i).titol);
  state.resolt = { at: state.t + tune.resolt_delay_s, id: c.id, titol: d.titol, hyp: h, done };
}
/** Every step of the play scene: opens the sequence when it is time. */
function tickResolt() {
  const R = state.resolt;
  if (!R || state.t < R.at || state.overlay || state.drag || (MAPA && state.going)) return;
  state.overlay = { kind: 'resolt', t0: state.t, id: R.id, titol: R.titol, hyp: R.hyp, done: R.done, p2: 0, thud: false };
  state.resolt = null;
}
function resoltNext() {
  const O = state.overlay; if (!O || O.kind !== 'resolt') return;
  if (!O.p2) { O.p2 = state.t; return; }
  state.overlay = null;
}
const resoltEase = p => 1 - Math.pow(1 - clamp(p, 0, 1), 3);

function drawResolt(O) {
  const T = tune.resolt_title_s, t = state.t - O.t0;
  if (!O.p2 && t >= T) O.p2 = state.t;
  if (!O.p2) return drawResoltTitle(O, t);
  drawResoltNext(O, state.t - O.p2);
}

// ---- 1. the animated title ----
function drawResoltTitle(O, t) {
  rain(0, 0, W, H, 90, clock.now(), 0.14);
  const cy = H / 2 - 40;
  // what kind of thing it is, small, above
  const a0 = resoltEase((t - 0.1) / 0.4);
  ctx.save(); ctx.globalAlpha = a0;
  text(`DEDUCCIÓ · ${hypDef(O.hyp).nom.toUpperCase()}`, W / 2, cy - 150 + (1 - a0) * 10, 16, GREY, 'center', MONO);
  ctx.restore();
  // the stamp: big, then it lands
  const k = 2.4 - resoltEase(t / 0.45) * 1.4, ang = -0.1 + resoltEase(t / 0.45) * 0.06;
  if (t > 0.42 && !O.thud) { O.thud = true; sfx.stamp(); }
  ctx.save(); ctx.translate(W / 2, cy - 50); ctx.rotate(ang); ctx.scale(k, k);
  stampMark('DEMOSTRAT', 0, 0, 76, 0, RED, clamp(t / 0.2, 0, 1));
  ctx.restore();
  if (t > 0.42 && t < 0.62) { ctx.fillStyle = `rgba(244,242,236,${0.16 * (1 - (t - 0.42) / 0.2)})`; ctx.fillRect(0, 0, W, H); } // the flash of the thud
  // a red rule that draws itself
  const rw = 560 * resoltEase((t - 0.6) / 0.5);
  ctx.fillStyle = RED; ctx.fillRect(W / 2 - rw / 2, cy + 30, rw, 5);
  // what was proven, written out line by line
  const L = layoutRich(O.titol, 880, 38, SANS, 'bold'), lh = 50;
  const shown = clamp((t - 1.0) / 1.2, 0, 1) * L.length;
  ctx.save(); ctx.beginPath();
  L.forEach((_, i) => { const f = clamp(shown - i, 0, 1); if (f > 0) ctx.rect(W / 2 - 450, cy + 56 + i * lh, 900 * f, lh); });
  ctx.clip();
  L.forEach((line, i) => {
    const wline = line.length ? line[line.length - 1].x + line[line.length - 1].w : 0;
    drawRich([line], W / 2 - wline / 2, cy + 56 + i * lh, lh, 38, PAPER, SANS, null, 99, 'bold');
  });
  ctx.restore();
  if (t > 2.0) { ctx.save(); ctx.globalAlpha = 0.5 + 0.4 * Math.sin(clock.now() * 3); text('Clic per continuar', W / 2, H - 56, 15, GREY, 'center', SANS, 'bold'); ctx.restore(); }
}

// ---- 2. the modal: what to do now ----
function drawResoltNext(O, t) {
  const open = state.hyps.filter(h => !answered(h));
  const first = open.filter(forObjective), side = open.filter(h => !first.includes(h));
  const rows = [...first, ...side].slice(0, 6), more = open.length - rows.length;
  const oi = Math.min(state.obj, C.objectius.length - 1), ready = accuseReady();
  const goal = ready ? "Ja pots presentar l'acusació: prem «Acusar», a dalt." : objDef(oi).titol;
  const w = 760, doneH = O.done.length * 26, goalL = layoutRich(goal, w - 100, 24, SANS, 'bold');
  const qh = rows.length ? 34 + rows.length * 40 + (more > 0 ? 22 : 0) : 54;
  const h = 126 + doneH + goalL.length * 30 + 56 + qh + 64, x = (W - w) / 2, y = Math.max(30, (H - h) / 2);
  const slide = (1 - resoltEase(t / 0.35)) * 24;
  ctx.save(); ctx.globalAlpha = resoltEase(t / 0.3); ctx.translate(0, slide);
  sheet(x, y, w, h, true);
  text('I ARA, QUÈ?', x + 36, y + 42, 22, PAPER, 'left', DISPLAY);
  let yy = y + 78;
  O.done.forEach(s => { checkMark(x + 36, yy - 9, 13, PAPER); text(`Objectiu complert: ${s}`, x + 60, yy, 15, PAPER, 'left', SANS, 'bold'); yy += 26; });
  yy += 6;
  ctx.fillStyle = '#55524d'; ctx.fillRect(x + 36, yy, w - 72, 1.5); yy += 20;
  text(ready ? 'ARA' : 'OBJECTIU', x + 36, yy, 13, GREY, 'left', DISPLAY); yy += 14;
  ctx.fillStyle = RED; ctx.fillRect(x + 36, yy + 2, 6, goalL.length * 30);
  drawRich(goalL, x + 56, yy, 30, 24, PAPER, SANS, null, 99, 'bold'); yy += goalL.length * 30 + 30;
  text(rows.length ? 'PREGUNTES OBERTES' : 'PREGUNTES', x + 36, yy, 13, GREY, 'left', DISPLAY); yy += 14;
  if (!rows.length) {
    const L = layoutRich(ready ? 'Ja has respost totes les preguntes.' : 'Ara no en tens cap d\'oberta. Busca proves noves ' + lookWhere() + ": n'apareixeran més.", w - 72, 15, SANS);
    drawRich(L, x + 36, yy, 22, 15, GREY, SANS);
  }
  rows.forEach((hq, i) => {
    const ry = yy + i * 40, hov = mouse.x >= x + 36 && mouse.x <= x + w - 36 && mouse.y >= ry && mouse.y <= ry + 34, now = forObjective(hq);
    ctx.fillStyle = hov ? '#2c2c2c' : '#161616'; ctx.fillRect(x + 36, ry, w - 72, 34);
    ctx.strokeStyle = hov ? PAPER : '#55524d'; ctx.lineWidth = 1.6; ctx.strokeRect(x + 36, ry, w - 72, 34);
    if (now) { ctx.fillStyle = RED; ctx.fillRect(x + 36, ry, 6, 34); }
    text(hypDef(hq).nom, x + 56, ry + 18, 16, PAPER, 'left', SANS, 'bold');
    text(now ? 'ARA' : 'ALTRES PISTES', x + w - 52, ry + 18, 11, now ? PAPER : GREY, 'right', DISPLAY);
    zone({ x: x + 36, y: ry, w: w - 72, h: 34, click: () => { state.overlay = null; state.tab = 'hyp'; state.activeHyp = hq; } });
  });
  if (more > 0) text(`… i ${more} més`, x + 40, yy + rows.length * 40 + 8, 13, GREY, 'left', SANS);
  btn(x + w - 36 - 190, y + h - 56, 190, 38, 'Continua', () => { state.overlay = null; }, RED, '#ffffff', false, 14);
  text('Enter: continua', x + 36, y + h - 37, 13, GREY, 'left', SANS);
  ctx.restore();
}
