// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// The main menu: two cases can be played; the others are announced.
// index.html runs it as its 'title' scene.
'use strict';
let playing = false;   // a case is half done: the menu offers to go on with it
let solvedStars = null; // stars of the best time the case was closed
let menuDown = false;  // a click counts only if it started on the menu

// Which case this page is running: ?cas=port in the address, or the last one picked.
const CASE_KEY = 'el-revolt-del-moli:cas';
const CASE_ID = (new URLSearchParams(location.search).get('cas') || (() => { try { return localStorage.getItem(CASE_KEY); } catch (e) { return null; } })()) === 'port' ? 'port' : 'moli';
const COVERS = {
  moli: { num: 1, title: 'EL REVOLT', slab: 'DEL MOLÍ', name: 'El revolt del Molí', photo: 'finestra', lines: ['Un ciclista mort en un revolt de la C-59.', 'El cotxe que el va envestir no hi és.'], meta: 'Castellterçol · uns 15 minuts' },
  port: { num: 2, title: 'NIT AL', slab: 'PORT', name: 'Nit al Port', photo: 'cas2', lines: ['Un empresari mort de nit en un carreró del port.', "L'executor ja el tenim. Falta qui ho va muntar."], meta: 'Barcelona · difícil · una hora llarga' },
};
// Each case keeps its own save, so changing case is just loading the page again as the other one.
function switchCase(id) {
  save();
  try { localStorage.setItem(CASE_KEY, id); } catch (e) { /* the address says it too */ }
  location.href = location.pathname + (id === 'port' ? '?cas=port' : '?cas=moli');
}

function toMenu() { menuDown = false; scene = 'title'; }
function newCase() { reset(); playing = true; scene = 'play'; }
function openCase() { if (playing) scene = 'play'; else newCase(); }

// The cases, in a row at the bottom right: the two you can play and two still to come.
const NEXT_W = 168, NEXT_H = 150, NEXT_Y = 540, nextX = i => 520 + i * (NEXT_W + 16);
const COVER_SHOT = { moli: 'cam_nit', port: 'p_moll' };
function drawClosedFile(i) {
  const x = nextX(i), y = NEXT_Y;
  ctx.fillStyle = 'rgba(7,7,7,0.94)'; ctx.fillRect(x, y, NEXT_W, NEXT_H);
  ctx.save(); ctx.globalAlpha = 0.45; photo('cas' + (i + 1), x + 8, y + 8, NEXT_W - 16, 92); ctx.restore();
  ctx.strokeStyle = '#8a877f'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.strokeRect(x, y, NEXT_W, NEXT_H); ctx.setLineDash([]);
  lockIcon(x + NEXT_W / 2, y + 56, 24, PAPER);
  text(`CAS 0${i + 1}`, x + 10, y + 115, 13, PAPER, 'left', DISPLAY);
  text('PRÒXIMAMENT…', x + 10, y + 135, 14, GREY, 'left', SANS, '700');
}
function drawCaseCard(i, id) {
  const V = COVERS[id], x = nextX(i), y = NEXT_Y, open = id === CASE_ID;
  const hov = mouse.x >= x && mouse.x <= x + NEXT_W && mouse.y >= y && mouse.y <= y + NEXT_H, up = open || hov ? 8 : 0;
  ctx.fillStyle = INK; ctx.fillRect(x, y - up, NEXT_W, NEXT_H);
  const shot = typeof RENDER_IMG !== 'undefined' && RENDER_IMG[COVER_SHOT[id]];
  ctx.save(); ctx.globalAlpha = open || hov ? 1 : 0.75;
  if (shot) ctx.drawImage(shot, x + 8, y + 8 - up, NEXT_W - 16, 92); else photo(V.photo, x + 8, y + 8 - up, NEXT_W - 16, 92);
  ctx.restore();
  ctx.strokeStyle = open ? RED : hov ? PAPER : '#8a877f'; ctx.lineWidth = open || hov ? 3 : 2; ctx.strokeRect(x, y - up, NEXT_W, NEXT_H);
  text(`CAS 0${V.num}`, x + 10, y + 115 - up, 13, PAPER, 'left', DISPLAY);
  text(V.name, x + 10, y + 135 - up, 14, PAPER, 'left', SANS, '700');
  zone({ x, y: y - 8, w: NEXT_W, h: NEXT_H + 8, click: () => { if (open) openCase(); else switchCase(id); } });
}
// What is behind the title: the window blind of the first case, the dock at night of the second.
function drawCoverScene() {
  const dock = CASE_ID === 'port' && typeof RENDER_IMG !== 'undefined' && RENDER_IMG.p_moll;
  if (!dock) { photo('finestra', 260, 0, 1020, 720); return; }
  cctvShow('menu:dock', () => { // the camera that saw him, still running
    ctx.drawImage(dock, 0, 0, 1280, 720);
    const m = window.RENDER_META.s_killer;
    if (!RENDER_IMG.s_killer) return;
    const w = 430 * m.units, h = w * m.ratio;
    cctvFigure('s_killer', { left: 650 - w * m.origin[0], top: 575 - h * m.origin[1], w, h, ground: 575, feet: 650, side: -1, car: false, moving: false, dir: 1, t: state.t });
  }, 1280, 720, state.t);
}

// The case that is open: its title, big, and the way in.
function drawOpenCase() {
  const V = COVERS[CASE_ID];
  text('EXPEDIENT ' + C.expedient, 72, 80, 15, GREY, 'left', MONO);
  text(V.title, 68, 150, 84, PAPER, 'left', DISPLAY);
  slab(V.slab, 76, 200, 72, { pad: 18, skew: 11 });
  ctx.fillStyle = RED; ctx.fillRect(70, 332, 380, 7);
  V.lines.forEach((s, i) => text(s, 70, 374 + i * 30, 22, PAPER, 'left', SANS, '700'));
  text(V.meta, 70, 438, 15, GREY, 'left', SANS, '700');
  if (playing) {
    btn(70, 466, 210, 54, 'Continua', openCase, RED, '#ffffff', false, 17);
    btn(296, 466, 190, 54, sureAboutNew() ? 'Segur? Clica-hi' : 'Comença de nou', askNewCase, sureAboutNew() ? RED : INK, sureAboutNew() ? '#ffffff' : PAPER, false, 13);
  } else btn(70, 466, 250, 54, solvedStars === null ? 'Obre el cas' : 'Torna-hi', newCase, RED, '#ffffff', false, 17);
  if (solvedStars !== null) {
    for (let i = 0; i < 3; i++) star(340 + i * 26, 437, 10, i < solvedStars);
    stampMark('RESOLT', 480, 270, 22, -0.14);
  }
}

const menuScene = {
  update() {
    for (const ev of inputQ.splice(0)) {
      if (ev.t === 'down') menuDown = true;
      else if (ev.t === 'up' && menuDown) { menuDown = false; const z = zoneAt(ev.x, ev.y); if (z && z.click) { sfx.click(); z.click(); return; } }
    }
    if (pressed('Enter') || pressed('Space')) openCase();
  },
  draw() {
    const t = clock.now();
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    drawCoverScene();
    const side = ctx.createLinearGradient(260, 0, 880, 0); side.addColorStop(0, 'rgba(7,7,7,1)'); side.addColorStop(0.45, 'rgba(7,7,7,0.6)'); side.addColorStop(1, 'rgba(7,7,7,0)'); ctx.fillStyle = side; ctx.fillRect(260, 0, 620, H);
    const floor = ctx.createLinearGradient(0, H - 260, 0, H); floor.addColorStop(0, 'rgba(7,7,7,0)'); floor.addColorStop(1, 'rgba(7,7,7,0.92)'); ctx.fillStyle = floor; ctx.fillRect(0, H - 260, W, 260);
    rain(0, 0, W, H, 120, t, 0.12);
    drawOpenCase();
    drawCaseCard(0, 'moli'); drawCaseCard(1, 'port'); drawClosedFile(2); drawClosedFile(3);
    CONTROLS.forEach((c, i) => { ctx.fillStyle = GREY; ctx.fillRect(72, 582 + i * 26, 6, 6); text(c, 90, 585 + i * 26, 14, GREY, 'left', SANS); });
    btn(W - 162, 40, 122, 36, muted ? 'So: no' : 'So: sí', () => setMuted(!muted), INK, PAPER, false, 12);
    btn(W - 362, 40, 184, 36, MAPA ? 'Amb mapa: sí' : 'Amb mapa: no', toggleMap, MAPA ? RED : INK, MAPA ? '#ffffff' : PAPER, false, 12);
    if (music.waiting) { ctx.save(); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 3); text('♪  Clica o prem una tecla per activar la música', 70, 548, 15, PAPER, 'left', SANS, 'bold'); ctx.restore(); }
    text("Mapes © col·laboradors d'OpenStreetMap (ODbL) · Música: Ruskerdax, iamoneabe i Pro Sensory (CC0)", 70, 704, 11, GREY, 'left', SANS);
    vignette(0.35); filmGrain(t);
    const z = zoneAt(mouse.x, mouse.y); canvas.style.cursor = z && z.click ? 'pointer' : 'default';
  },
};
