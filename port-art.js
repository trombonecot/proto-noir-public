// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// The pictures of «Nit al Port»: what its cameras saw, the things on the table, the social posts
// and what goes under the lab's lens. The Blender renders are used when they are there
// (assets/render3d.js); the plain drawings below stand in when they are not.
'use strict';

const portImg = name => (typeof THREE_D === 'undefined' || THREE_D) && RENDER_IMG[name];

// ---- Camera frames, on an 800 x 450 picture --------------------------------------------------
// car: [sprite, centre x, ground y, width, plate, drift]; person: [sprite, centre x, ground y, height, '', drift]
// drift is how far it moves per minute of tape
const PORT_FRAMES = {
  'moll-2214': { bg: 'moll', items: [['bmw_r', 560, 425, 335, '1109 LAS', 170]] },
  'moll-2306': { bg: 'moll', items: [['bmw_l', 480, 425, 335, '1109 LAS', -170]] },
  'moll-2329': { bg: 'moll', items: [['alex', 395, 358, 158, '', 22]] },
  'moll-2341': { bg: 'moll', items: [['seat_r', 190, 434, 340, '4821 KAM', 0], ['killer', 465, 368, 164, '', 22]] },
  'benzinera-1808': { bg: 'benzinera', items: [['seat_r', 230, 412, 345, '4821 KAM', 0], ['killer', 440, 392, 160, '', 10]] },
  'benzinera-1811': { bg: 'benzinera', items: [['seat_r', 195, 412, 335, '4821 KAM', 0], ['killer', 400, 385, 150, '', 14], ['audi_l', 605, 420, 345, '5512 GAR', 0]] },
  'placa-2103': { bg: 'placa', items: [['killer', 225, 402, 172, '', 28]] },
  'placa-2352': { bg: 'placa', items: [['killer', 455, 372, 146, '', 4, 'phone']] }, // in the booth, calling
  'casino-2010': { bg: 'casino', items: [['tesla_r', 230, 415, 315, '7390 HAF', 0], ['golf_l', 575, 412, 295, '2266 JAC', 0]] },
  'casino-2710': { bg: 'casino', items: [['golf_l', 570, 412, 295, '2266 JAC', 0]] },
  'casino-0311': { bg: 'casino', items: [['golf_l', 400, 418, 300, '2266 JAC', 0]] },
  'casino-1011': { bg: 'casino', items: [['golf_l', 540, 408, 290, '2266 JAC', 0]] },
};
// which thing in the frame each card is about
const PORT_FOCUS = { ev_foto_executor: 1, ev_cotxe_gtr: 2, ev_matricula_marc: 1 };
const isCar = s => /_(r|l)$/.test(s);

function portBackdrop(bg) {
  const img = portImg('p_' + bg);
  if (img) { ctx.drawImage(img, 0, 0, 800, 450); return; }
  const sky = ctx.createLinearGradient(0, 0, 0, 450); sky.addColorStop(0, '#0b0b0b'); sky.addColorStop(0.55, '#2e2e2e'); sky.addColorStop(1, '#111111');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 800, 450);
  ctx.fillStyle = '#1b1b1b';
  if (bg === 'moll') { ctx.fillRect(0, 40, 290, 300); ctx.fillRect(520, 60, 280, 280); ctx.fillStyle = '#050505'; ctx.fillRect(290, 90, 230, 250); }
  else if (bg === 'benzinera') { ctx.fillStyle = '#4a4a4a'; ctx.fillRect(60, 70, 620, 24); for (const px of [90, 360, 650]) ctx.fillRect(px, 94, 12, 250); for (const px of [330, 440]) { ctx.fillStyle = '#5d5d5d'; ctx.fillRect(px, 250, 34, 90); } }
  else if (bg === 'placa') { ctx.fillRect(40, 80, 280, 260); ctx.fillStyle = PAPER; ctx.fillRect(130, 190, 130, 150); text('BAR LA DRASSANA', 180, 150, 20, PAPER, 'center', DISPLAY); ctx.fillStyle = 'rgba(244,242,236,0.2)'; ctx.fillRect(415, 175, 90, 225); text('CABINA 93', 460, 160, 14, PAPER, 'center', DISPLAY); }
  else { ctx.fillRect(80, 60, 640, 200); text('CASINO PORT OLÍMPIC', 400, 130, 34, PAPER, 'center', DISPLAY); }
  ctx.fillStyle = '#161616'; ctx.fillRect(0, 340, 800, 110); ctx.fillStyle = '#6a6a6a'; ctx.fillRect(0, 340, 800, 2);
}

// Letters the number onto the car's own plate, following the angle it is photographed at.
function portPlate(quad, number) {
  const cx = quad.reduce((t, p) => t + p[0], 0) / 4, cy = quad.reduce((t, p) => t + p[1], 0) / 4;
  // a touch larger than life, or a security camera could not be read
  const [a, b, , d] = quad.map(([px, py]) => [cx + (px - cx) * 1.2, cy + (py - cy) * 1.2]);
  const W = 104, H = 24;
  ctx.save();
  ctx.transform((b[0] - a[0]) / W, (b[1] - a[1]) / W, (d[0] - a[0]) / H, (d[1] - a[1]) / H, a[0], a[1]);
  ctx.fillStyle = '#d9d7d0'; rr(0, 0, W, H, 3); ctx.fill();
  ctx.fillStyle = '#4c5666'; ctx.fillRect(1, 1, 10, H - 2);
  ctx.strokeStyle = '#111111'; ctx.lineWidth = 2; rr(0, 0, W, H, 3); ctx.stroke();
  ctx.fillStyle = '#101010'; ctx.font = `800 20px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(number, (W + 10) / 2, H / 2 + 1.5, W - 16);
  ctx.restore();
}

// where the lamp is in each place, and where the headlamps are on the one car that drives
const PORT_LIGHT = { moll: 238, benzinera: 400, placa: 190, casino: 400 };
const PORT_LAMPS = { s_bmw_r: [[0.50, 0.47], [0.925, 0.475]], s_bmw_l: [[0.50, 0.47], [0.075, 0.475]] };

function portSprite([name, x, y, size, plateText, drift, pose], t = null, bg = 'moll') {
  let key = 's_' + name;
  if (!isCar(name)) { // a person: standing at something, or walking when the camera is running
    const a = liveFrame(key, pose, t), far = a.walked * size * tune.cam_walk_speed;
    key = a.name; x += far; y += far * 0.12;
  }
  const img = portImg(key), m = img && window.RENDER_META[key];
  if (img) { // the sheet says how wide it is for a size of 1, and where its wheels or feet are
    const w = size * m.units, h = w * m.ratio, left = x - w * m.origin[0], top = y - h * m.origin[1];
    const place = ([u, v]) => [left + u * w, top + v * h], car = isCar(name), indoors = pose === 'phone' && bg === 'placa';
    cctvFigure(key, {
      left, top, w, h, ground: y, feet: x, car, t, indoors,
      side: indoors ? 0 : (PORT_LIGHT[bg] > x ? 1 : -1),
      moving: car ? !!drift : !pose, dir: car ? m.forward : 1,
      lamps: (car && PORT_LAMPS[key] || []).map(place), lampSize: w * 0.72,
      plate: plateText && m.plate && m.plate.length ? m.plate.map(place) : null, number: plateText,
    });
    return;
  }
  if (isCar(name)) {
    const k = size / 160, left = x - size / 2;
    ctx.fillStyle = name.startsWith('tesla') ? '#d8d6d0' : name.startsWith('audi') ? '#2a2a2a' : '#77746e';
    ctx.beginPath(); ctx.moveTo(left + 28 * k, y - 46 * k); ctx.lineTo(left + 50 * k, y - 72 * k); ctx.lineTo(left + 112 * k, y - 72 * k); ctx.lineTo(left + 134 * k, y - 46 * k); ctx.closePath(); ctx.fill();
    rr(left, y - 50 * k, size, 38 * k, 10 * k); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#050505'; for (const wx of [34, 126]) { ctx.beginPath(); ctx.arc(left + wx * k, y - 13 * k, 14 * k, 0, 7); ctx.fill(); }
  } else FIG.person(x, y, size * 0.86, name === 'alex' ? '#d8d6d0' : '#55524d');
  if (plateText) portPlate([[x - 30, y - 30], [x + 30, y - 30], [x + 30, y - 16], [x - 30, y - 16]], plateText);
}

function portFrame(id, shift = 0, t = null) { // draws on an 800 x 450 space; t runs the people
  const F = PORT_FRAMES[id] || { bg: id, items: [] };
  const paint = () => {
    portBackdrop(F.bg);
    for (const it of F.items) { const moved = [...it]; moved[1] += shift * (it[5] || 0); portSprite(moved, t, F.bg); }
  };
  if (portImg('p_' + F.bg)) cctvShow(`port:${id}:${shift}`, paint, 800, 450, t);
  else paint();
}

function portScreen(draw, x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(w / 800, h / 450); draw(); ctx.restore(); }

// What the camera screen shows: called by the same time bar the first case uses.
function drawPortCamera(rec, ev, d, x, y, w, h, stamp) {
  portScreen(() => {
    const id = ev ? ev.foto : rec.cam.buit;
    portFrame(id, ev ? d : 0, state.t);
    if (ev) cctvMarks(800, 450);
    ctx.fillStyle = 'rgba(7,7,7,0.75)'; ctx.fillRect(0, 0, 800, 32);
    text(`${rec.cam.codi}  ${rec.dia.slice(3)}  ${stamp}`, 14, 17, 18, '#ffffff', 'left', MONO, 'bold');
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(732, 16, 7, 0, 7); ctx.fill(); text('REC', 748, 17, 18, '#ffffff', 'left', MONO, 'bold');
  }, x, y, w, h);
}

// ---- The things from the two scenes ----------------------------------------------------------
function portTable(sk) {
  const img = portImg('p_' + sk);
  if (img) { ctx.drawImage(img, 0, 0, 800, 450); return; }
  const E = window.CASE_PORT.esquemes[sk];
  ctx.fillStyle = '#242424'; ctx.fillRect(0, 0, 800, 450);
  for (const z of E.zones) {
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    if (z.prova === 'ev_rellotge') { ctx.beginPath(); ctx.arc(z.x + z.w / 2, z.y + z.h / 2, 28, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(z.x + z.w / 2 - 14, z.y + z.h / 2 + 8); ctx.lineTo(z.x + z.w / 2, z.y + z.h / 2); ctx.lineTo(z.x + z.w / 2 - 6, z.y + z.h / 2 - 22); ctx.stroke(); }
    else { rr(z.x, z.y, z.w, z.h, 8); ctx.fill(); ctx.stroke(); text(z.nom.toUpperCase(), z.x + z.w / 2, z.y + z.h / 2, 13, INK, 'center', DISPLAY); }
  }
}

function drawPortVignette(v, x, y, w, h) {
  if (v.startsWith('foto:post:')) { drawPostPic(v.slice(10), x, y, w, h); return true; }
  if (!v.startsWith('port:')) return false;
  const [, kind, a, b] = v.split(':');
  if (kind === 'obj' && portImg('fitxa_' + a)) { cover(portImg('fitxa_' + a), x, y, w, h); return true; } // found in the scene: its photo is the scene
  let crop, draw;
  if (kind === 'obj') {
    const [sk, z] = Object.entries(window.CASE_PORT.esquemes).flatMap(([k, E]) => (E.zones || []).map(z => [k, z])).find(([, z]) => z.prova === a);
    crop = { cx: z.x + z.w / 2, cy: z.y + z.h / 2, w: Math.max(z.w * 1.25, z.h * 1.2 * w / h) };
    draw = () => portTable(sk);
  } else {
    const F = PORT_FRAMES[a], it = F.items[PORT_FOCUS[b] || 0], car = isCar(it[0]);
    crop = { cx: it[1], cy: it[2] - (car ? it[3] * 0.17 : it[3] * 0.5), w: car ? it[3] * 1.3 : it[3] * 1.2 * w / h };
    draw = () => portFrame(a);
  }
  const cw = Math.min(800, crop.w), ch = cw * h / w, cx = clamp(crop.cx - cw / 2, 0, 800 - cw), cy = clamp(crop.cy - ch / 2, 0, Math.max(0, 450 - ch));
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(w / cw, w / cw); ctx.translate(-cx, -cy); draw(); ctx.restore();
  return true;
}

// ---- The lab: the same «which of the three» as the first case --------------------------------
// All drawn in a 200 x 100 box, so the fragment lies exactly over the sample it came from.
function printShape(pattern, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.ellipse(100, 46, 56, 48, 0, 0, 7); ctx.fillStyle = '#3b3a38'; ctx.fill(); ctx.clip();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2.4;
  if (pattern === 0) for (let r = 4; r < 66; r += 7) { ctx.beginPath(); ctx.ellipse(104 - r * 0.08, 44 + r * 0.1, r, r * 0.72, 0.5, 0.25, 6.1); ctx.stroke(); } // whorl
  else if (pattern === 1) for (let r = 5; r < 80; r += 7) { ctx.beginPath(); ctx.moveTo(100 - r * 1.5, 104); ctx.bezierCurveTo(100 - r * 0.2, 60 - r * 0.7, 118 + r * 0.9, 36 - r * 0.8, 100 + r * 0.5, 104); ctx.stroke(); } // loop
  else for (let r = -2; r < 15; r++) { ctx.beginPath(); ctx.moveTo(30, r * 8 + 18); ctx.bezierCurveTo(78, r * 8 + 12, 84, r * 8 - 28, 104, r * 8 - 24); ctx.bezierCurveTo(126, r * 8 - 20, 130, r * 8 + 16, 172, r * 8 + 20); ctx.stroke(); } // arch
  ctx.restore();
}
function blockShape(seedAt, x, y, k) { // a block of recovered memory
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = '#3b3a38'; ctx.fillRect(10, 4, 180, 82);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) if (noise1(seedAt * 97 + r * 19 + c * 7) > 0.52) { ctx.fillStyle = PAPER; ctx.fillRect(15 + c * 11.5, 10 + r * 15, 8, 10); }
  ctx.restore();
}
function torn(draw, x, y, k) { // only a piece from the middle of it survived
  const P = [[66, 18], [86, 7], [106, 13], [128, 9], [139, 26], [131, 44], [140, 62], [128, 77], [108, 73], [88, 80], [69, 71], [73, 52], [61, 36]];
  const at = i => [x + P[i % P.length][0] * k, y + P[i % P.length][1] * k];
  const mid = i => { const a = at(i), b = at(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const outline = () => { ctx.beginPath(); ctx.moveTo(...mid(0)); for (let i = 1; i <= P.length; i++) ctx.quadraticCurveTo(...at(i), ...mid(i)); ctx.closePath(); };
  ctx.save(); outline(); ctx.clip(); ctx.fillStyle = '#3b3a38'; ctx.fillRect(x, y, 200 * k, 100 * k); draw(x, y, k); ctx.restore();
  outline(); ctx.strokeStyle = '#9d9a92'; ctx.lineWidth = 2; ctx.stroke();
}
function portLabs(results) {
  const prints = (sample, pregunta, safata, resposta) => ({
    pregunta, safata, etiqueta: 'MOSTRA', resposta, informe: results[sample],
    mostra: (i, x, y, k) => printShape(i, x, y, k), fragment: (x, y, k) => torn((a, b, c) => printShape(resposta, a, b, c), x, y, k),
  });
  const labs = {
    ev_sobre: prints('ev_sobre', "Al sobre hi ha una empremta que no és del detingut. A quina mostra de l'arxiu correspon?", 'Empremta revelada al sobre', 2),
    ev_rellotge: prints('ev_rellotge', "A quina mostra correspon l'empremta de l'esfera del rellotge?", "Empremta a l'esfera", 0),
    ev_cartera: prints('ev_cartera', "A quina mostra correspon l'empremta de la cartera?", 'Empremta al cuir', 1),
    ev_clau_lloguer: prints('ev_clau_lloguer', "A quina mostra correspon l'empremta de la clau?", 'Empremta a la clau', 1),
    ev_mobil_victima: {
      pregunta: 'Hi ha missatges esborrats. De quin bloc de memòria és aquest tros?', safata: 'Tros recuperat del mòbil', etiqueta: 'BLOC', resposta: 0, informe: results.ev_mobil_victima,
      mostra: (i, x, y, k) => blockShape(i + 1, x, y, k), fragment: (x, y, k) => torn((a, b, c) => blockShape(1, a, b, c), x, y, k),
    },
  };
  return labs;
}

// ---- Social posts -----------------------------------------------------------------------------
// A photograph, with what the case needs to be seen in it drawn on top.
// «casino» is posted again and again: each time another corner of the table
const POST_CROPS = { casino2: ['casino', 2.1, 0.42, 0.2], casino3: ['targeta', 1.5, 0.7, 0.6] };

function postPhoto(kind, img) {
  const [, zoom, fx, fy] = POST_CROPS[kind] || [kind, 1, 0.5, 0.5];
  const k = Math.max(200 / img.width, 112 / img.height) * zoom, pw = img.width * k, ph = img.height * k;
  ctx.drawImage(img, (200 - pw) * fx, (112 - ph) * fy, pw, ph);
  if (kind === 'targeta') { // the membership card, held up over the chips
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, 0, 200, 112);
    ctx.save(); ctx.translate(100, 58); ctx.rotate(-0.09);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(-66, -36, 140, 82, 8); ctx.fill();
    ctx.fillStyle = PAPER; rr(-70, -41, 140, 82, 8); ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(-70, -28, 140, 13);
    text('CASINO PORT OLÍMPIC', 0, -1, 10.5, INK, 'center', DISPLAY); text('CLIENT 30418', 0, 21, 17, INK, 'center', MONO, 'bold'); ctx.restore();
  } else if (kind === 'congres') { // the two of them side by side, his badge in plain view
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, 200, 112);
    for (const [who, cx] of [['laia', 72], ['boch', 132]]) {
      const bust = RENDER_IMG['bust_' + who];
      if (bust) { const bh = 108, bw = bh * bust.width / bust.height; ctx.drawImage(bust, cx - bw / 2, 112 - bh, bw, bh); }
    }
    ctx.save(); ctx.translate(142, 96); ctx.rotate(0.05);
    ctx.fillStyle = PAPER; ctx.fillRect(-29, -9, 58, 19); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(-29, -9, 58, 19);
    text('TRANSPORTS', 0, -3.5, 7.5, INK, 'center', DISPLAY); text('LLEVANT', 0, 5, 7.5, INK, 'center', DISPLAY); ctx.restore();
  }
}

function drawPostPic(kind, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(w / 200, h / 112);
  const photo = portImg('post_' + (POST_CROPS[kind] ? POST_CROPS[kind][0] : kind));
  if (photo) { postPhoto(kind, photo); ctx.restore(); return; }
  const g = ctx.createLinearGradient(0, 0, 200, 112); g.addColorStop(0, '#4a4843'); g.addColorStop(1, '#0d0d0d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 200, 112);
  ctx.strokeStyle = PAPER; ctx.fillStyle = PAPER; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  const line = (...p) => { ctx.beginPath(); p.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](a, b)); ctx.stroke(); };
  const disc = (a, b, r, fill = PAPER) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); };
  if (kind === 'targeta') {
    ctx.save(); ctx.translate(100, 54); ctx.rotate(-0.09); ctx.fillStyle = PAPER; rr(-70, -40, 140, 80, 8); ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(-70, -26, 140, 12);
    text('CASINO PORT OLÍMPIC', 0, 0, 10, INK, 'center', DISPLAY); text('CLIENT 30418', 0, 22, 17, INK, 'center', MONO, 'bold'); ctx.restore();
    ctx.fillStyle = '#9d9a92'; ctx.beginPath(); ctx.ellipse(52, 104, 34, 22, -0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(66, 88, 9, 20, 0.6, 0, 7); ctx.fill();
  } else if (kind === 'casino') {
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? PAPER : INK; ctx.beginPath(); ctx.moveTo(76, 62); ctx.arc(76, 62, 44, i * Math.PI / 8, (i + 1) * Math.PI / 8); ctx.fill(); }
    disc(76, 62, 20, '#3b3a38'); disc(76, 62, 5); disc(104, 32, 4, RED);
    for (const [a, b] of [[150, 80], [162, 68], [146, 58]]) { disc(a, b, 15, PAPER); disc(a, b, 9, INK); disc(a, b, 5); }
  } else if (kind === 'magatzem') {
    for (let r = 0; r < 3; r++) { line([20, 38 + r * 30], [180, 38 + r * 30]); for (let i = 0; i < 6; i++) if ((i + r) % 4) { ctx.fillStyle = i % 2 ? '#c9c6be' : '#8d8a83'; ctx.fillRect(26 + i * 26, 18 + r * 30, 20, 19); } }
  } else if (kind === 'padel') {
    ctx.beginPath(); ctx.ellipse(80, 46, 28, 34, -0.5, 0, 7); ctx.stroke(); line([96, 72], [118, 100]); for (let i = 0; i < 9; i++) disc(68 + (i % 3) * 11, 34 + Math.floor(i / 3) * 11, 2.5); disc(145, 40, 11);
  } else if (kind === 'sopar') {
    for (const a of [70, 128]) { ctx.beginPath(); ctx.arc(a, 38, 20, 0, Math.PI); ctx.closePath(); ctx.stroke(); line([a, 58], [a, 88]); line([a - 15, 88], [a + 15, 88]); } disc(99, 18, 3); disc(92, 26, 2);
  } else if (kind === 'oficina' || kind === 'arquitectura') {
    for (const [a, b, c] of [[30, 40, 46], [84, 18, 40], [132, 52, 38]]) { ctx.strokeRect(a, b, c, 100 - b); for (let j = b + 8; j < 92; j += 14) for (let i = a + 7; i < a + c - 6; i += 12) { ctx.fillStyle = kind === 'oficina' && (i + j) % 3 ? PAPER : '#77746e'; ctx.fillRect(i, j, 6, 7); } }
    line([10, 100], [190, 100]); if (kind === 'arquitectura') { ctx.setLineDash([5, 4]); line([30, 40], [107, 8], [170, 52]); ctx.setLineDash([]); }
  } else if (kind === 'congres') {
    FIG.person(72, 104, 70, '#c9c6be'); FIG.person(106, 104, 66, '#8d8a83'); line([135, 104], [135, 70], [175, 70], [175, 104]); line([20, 22], [180, 22]); text('CONGRÉS', 100, 13, 11, PAPER, 'center', DISPLAY);
  } else if (kind === 'platja') {
    disc(140, 36, 18); for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let i = 0; i <= 200; i += 5) ctx.lineTo(i, 68 + r * 12 + Math.sin(i / 11 + r) * 3); ctx.stroke(); }
  } else if (kind === 'camio') {
    FIG.van(100, 92, 130, 1); line([10, 94], [190, 94]);
  } else if (kind === 'port') {
    for (const a of [44, 118]) { line([a, 96], [a + 12, 20], [a + 24, 96]); line([a - 14, 30], [a + 66, 30]); line([a + 56, 30], [a + 56, 58]); ctx.strokeRect(a + 48, 58, 16, 10); } line([0, 96], [200, 96]);
  } else if (kind === 'festa') {
    for (let r = 0; r < 2; r++) { ctx.beginPath(); ctx.moveTo(0, 18 + r * 22); ctx.quadraticCurveTo(100, 50 + r * 22, 200, 14 + r * 22); ctx.stroke(); for (let i = 1; i < 9; i++) disc(i * 22, 24 + r * 22 + Math.sin(i / 9 * 3.14) * 15, 4); }
    for (const a of [55, 90, 128, 160]) FIG.person(a, 108, 36, '#8d8a83');
  }
  ctx.restore();
}
