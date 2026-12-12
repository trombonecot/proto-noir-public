// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-11
// A trial version, switched on from the menu: the case happens in places.
// There are two screens, switched at the top left: «Tauler» (the evidence and the questions) and
// the place where you are. A place fills the screen: what you found there on the left, what you
// can do there on the right. The map comes one level below: you open it from a place to leave.
// Nothing about how the case is played changes: every tool is one of actions(), with the same
// price. Places appear as the case discovers them, and the evidence of a place reaches the board
// the first time you go there. Going somewhere takes case minutes and plays a short film
// (travel.js).
'use strict';

const MAP_KEY = 'el-revolt-del-moli:mapa';
const MAPA = (() => {
  const q = new URLSearchParams(location.search).get('mapa');
  if (q !== null) return q === '1';
  try { return localStorage.getItem(MAP_KEY) === '1'; } catch (e) { return false; }
})();
/** Switches the map version on or off and reloads the same case. */
function toggleMap() {
  save();
  try { localStorage.setItem(MAP_KEY, MAPA ? '0' : '1'); } catch (e) { /* the address says it too */ }
  location.href = location.pathname + `?cas=${CASE_ID}&mapa=${MAPA ? 0 : 1}`;
}
/** Where to look for more, for the lines of text that send the player there. */
const lookWhere = () => MAPA ? 'als llocs del cas' : 'a «Eines»';

// The places, on the 820 x 560 sheet of the map. x, y is where the pin stands: a thread goes from it
// to the exact spot (assets/mapes.js), because some are a few streets apart. `lluny` is how far
// apart they count as, for the minutes a trip costs. «group» is which of the case's first cards
// wait there.
const MAP_PLACES = {
  port: {
    comissaria: { x: 325, y: 218, lluny: [468, 190], nom: 'Comissaria', sub: 'Ciutat Vella', shot: 'taula', group: 1 },
    escena: { x: 395, y: 408, lluny: [360, 335], nom: 'Moll de Sant Bertran', curt: 'El moll', sub: "L'escena del crim", shot: 'p_moll', group: 0 },
    drassana: { x: 590, y: 262, lluny: [520, 305], nom: 'Portal de la Pau', sub: 'Bar La Drassana', shot: 'p_placa' },
    benzinera: { x: 150, y: 445, lluny: [150, 435], nom: 'Benzinera Litoral', sub: 'Zona Franca', shot: 'p_benzinera' },
    casino: { x: 684, y: 122, lluny: [700, 175], nom: 'Casino', sub: 'Port Olímpic', shot: 'p_casino' },
  },
  moli: {
    comissaria: { x: 215, y: 104, lluny: [150, 130], nom: 'Comissaria', sub: 'Mossos · Moià', shot: 'taula' },
    benzinera: { x: 330, y: 318, lluny: [370, 280], nom: 'Benzinera', sub: 'Sortida de Castellterçol', shot: 'cam_nit' },
    escena: { x: 425, y: 458, lluny: [585, 385], nom: 'Revolt del Molí', sub: "L'escena de l'atropellament", shot: 'c_moli', group: 0 },
  },
};
// the station has too much for one list: three rooms
const ROOMS = [['intg', 'Interrogar', ['intg:']], ['arxiu', 'Arxiu', ['fitxa:', 'mat:']], ['lab', 'Laboratori', ['lab:', 'tel:', 'esc:', 'xar:']]];

// state.at is where the detective is (nowhere until the first trip), state.inside whether that
// place fills the screen, state.going a trip under way. state.tab 'tools' is the way out.
const spot = key => MAP_PLACES[CASE_ID][key];

/** The place where a tool is used. */
function placeOf(a) {
  if (a.id.startsWith('cerca:')) return a.id.slice(6);
  if (a.id.startsWith('rec:')) { const r = recording(a.id.slice(4)); return r ? r.cam.lloc : 'comissaria'; }
  return 'comissaria';
}
const mapGroups = () => C.grups ? C.grups.map(g => ({ cards: g.cards, slot: g.slot })) : [{ cards: C.inicialsTauler, slot: 0 }];
function waitingAt(key) { // the evidence still lying there
  const P = spot(key);
  if (P.group === undefined) return null;
  const g = mapGroups()[P.group];
  const left = g ? g.cards.filter(id => !onBoard(id) && !state.deds[id]) : [];
  return left.length ? { ...g, left } : null;
}
const forObjectiveNow = a => objDef(Math.min(state.obj, C.objectius.length - 1)).eines.some(p => a.id.startsWith(p)) && !(a.id === 'rec:06' && state.paid.has('rec:07'));
/** The places discovered so far, with what is left to do in each. */
function mapState() {
  const all = actions(), out = [];
  for (const [key, P] of Object.entries(MAP_PLACES[CASE_ID])) {
    const there = all.filter(a => placeOf(a) === key);
    if (key !== 'comissaria' && P.group === undefined && !there.length) continue; // not heard of yet
    const open = there.filter(a => !a.locked), todo = open.filter(a => !state.paid.has(a.id)), waiting = waitingAt(key);
    out.push({ key, P, waiting, now: !!waiting || todo.some(forObjectiveNow),
      shut: !waiting && key !== 'comissaria' && P.group === undefined && !open.length,
      fresh: !!waiting || todo.some(a => !state.toolSeen.has(a.id)) });
  }
  return out;
}
/** Says where a tool that has just appeared is. `before` holds the tool ids from a moment ago. */
function whereNew(before) {
  const a = actions().find(a => !before.has(a.id));
  return a ? `Eina nova a: ${spot(placeOf(a)).nom}.` : 'Hi ha una eina nova.';
}
// a place that opens is worth saying out loud
function watchPlaces() {
  const open = mapState().filter(s => !s.shut);
  if (!state.placesOpen) { state.placesOpen = new Set(open.map(s => s.key)); return; }
  for (const s of open) if (!state.placesOpen.has(s.key)) { state.placesOpen.add(s.key); state.dots.tools = true; toast(`Lloc nou al mapa: ${s.P.nom}.`, 'good'); sfx.pin(); }
}

/** Shows the map. */
function openMap() { state.tab = 'tools'; state.inside = false; state.going = null; sfx.click(); }
/** Shows the board. */
function openBoard() { state.tab = 'hyp'; state.going = null; state.dots.hyp = false; sfx.click(); }
/** Steps into a place. What lies there is either searched for (search.js) or handed over at once. */
function arrive(key) {
  if (state.at !== key) state.room = null;
  Object.assign(state, { tab: 'tools', at: key, inside: true, going: null });
  const g = waitingAt(key);
  if (!g) return;
  if (searchAt(key)) return startSearch(key);
  g.left.forEach((id, i) => { addCard(id, 0.2 + i * tune.stagger_s); const c = onBoard(id); if (c) Object.assign(c, slotPos(g.slot + g.cards.indexOf(id))); });
  toast(`Has recollit ${g.left.length} proves. Clica-les per llegir-les.`, 'good'); sfx.pin();
}
const unreadCards = () => state.cards.filter(c => !c.analysed && !c.trashed && !c.filed);

function cover(img, x, y, w, h) { // fills the box, cropping what spills
  if (!img) return;
  const k = Math.max(w / img.width, h / img.height);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k);
  ctx.restore();
}

/** The big area of the screen: the board, the map, or the place you have stepped into. */
function drawLeft() {
  if (!MAPA) return drawBoard();
  watchPlaces();
  if (state.tab !== 'tools') return drawBoard();
  if (state.inside && state.at) return drawPlace();
  drawMapArea(); drawPlaceList();
}
/** The two screens, always in the same corner: the board, and the place where you are. The map is
 *  not a third one: it is the way out of a place, so it counts as being in the second. */
function drawSwitch() {
  const out = state.tab === 'tools', unread = unreadCards().length, P = state.at && spot(state.at);
  btn(12, 8, 120, 33, 'Tauler', openBoard, out ? INK : PAPER, out ? PAPER : INK, false, 14);
  if (out && unread) { // evidence waiting to be read
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(129, 11, 10, 0, 7); ctx.fill();
    text(String(unread), 129, 12, 11.5, '#ffffff', 'center', DISPLAY);
  }
  const x = 140, w = 220, ink = out ? INK : PAPER;
  btn(x, 8, w, 33, '', () => { if (!state.at) return openMap(); arrive(state.at); sfx.click(); }, out ? PAPER : INK, ink, false, 14);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + 19, 21, 6.5, Math.PI * 0.82, Math.PI * 2.18); ctx.lineTo(x + 19, 34); ctx.fill(); // «you are here»
  ctx.fillStyle = out ? PAPER : INK; ctx.beginPath(); ctx.arc(x + 19, 21, 2.4, 0, 7); ctx.fill();
  const name = (P ? P.curt || P.nom : 'On vas?').toUpperCase(); let size = 14; ctx.font = `700 ${size}px ${DISPLAY}`;
  while (ctx.measureText(name).width > w - 44 && size > 9) ctx.font = `700 ${size -= 0.5}px ${DISPLAY}`;
  text(name, x + 34, 25.5, size, ink, 'left', DISPLAY);
  if (!out && mapState().some(s => s.fresh && !s.shut)) dot(x + w - 3, 11);
}
/** Inside a place: the way out, to the map. A red point says there is something to do elsewhere. */
function leaveButton(x, y) {
  btn(x, y, 240, 36, 'Marxar · anar al mapa ▸', openMap, INK, PAPER, false, 12);
  if (mapState().some(s => s.key !== state.at && s.now && !s.shut)) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + 238, y + 2, 7, 0, 7); ctx.fill(); }
}

// ---- The drawing of the land -------------------------------------------------------------------
function mapLine(points, width, colour, dash) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []);
  ctx.beginPath(); points.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](a, b)); ctx.stroke(); ctx.setLineDash([]);
}
const mapLabel = (s, x, y, size = 13, colour = '#8d8a83', turn = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); text(s, 0, 0, size, colour, 'center', DISPLAY); ctx.restore(); };

// the real maps, drawn by tools3d/mapes.py from OpenStreetMap
const MAP_IMG = Object.fromEntries(Object.entries(window.MAPS).map(([id, M]) => [id, Object.assign(new Image(), { src: M.img })]));
/** The land and its names. `zoom` is how big a unit of the sheet is on screen: past a point the
 *  names stop growing with it. */
function drawLand(zoom = 1.16) {
  const M = window.MAPS[CASE_ID], small = Math.min(1, 1.5 / zoom);
  ctx.fillStyle = '#0b0c0e'; ctx.fillRect(0, 0, 820, 560);
  if (MAP_IMG[CASE_ID].complete) ctx.drawImage(MAP_IMG[CASE_ID], 0, 0, 820, 560);
  ctx.save(); ctx.shadowColor = '#000000'; ctx.shadowBlur = 9;
  for (const [name, x, y, size, turn] of M.labels) mapLabel(name, x, y, size * small, '#c2beb2', turn);
  if (CASE_ID === 'moli') { // the road everything happens on, and how far the bend is from the pumps
    const [ax, ay] = M.at.benzinera, [bx, by] = M.at.escena;
    mapLabel('C-59', 405, 205, 13 * small, PAPER, 1.2);
    mapLabel('3,5 km', (ax + bx) / 2 + 34 * small, (ay + by) / 2 - 8, 12 * small, PAPER, Math.atan2(by - ay, bx - ax));
  }
  ctx.restore();
}
/** A thread from each pin to the very spot. `on` turns a point of the sheet into one of the screen. */
function drawThreads(places, on) {
  for (const s of places) {
    const [ax, ay] = on(window.MAPS[CASE_ID].at[s.key]), [px, py] = on([s.P.x, s.P.y]);
    if (Math.hypot(ax - px, ay - py) > 14) { mapLine([[px, py], [ax, ay]], 4, INK); mapLine([[px, py], [ax, ay]], 1.8, PAPER); }
    ctx.fillStyle = s.key === state.at ? RED : PAPER; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
}
/** The licence of the map data asks for this to be seen wherever the map is. */
function mapCredit(right, bottom) {
  ctx.font = `700 11px ${SANS}`;
  const w = ctx.measureText('© OpenStreetMap').width + 12;
  ctx.fillStyle = 'rgba(7,7,7,0.8)'; ctx.fillRect(right - w, bottom - 18, w, 18);
  text('© OpenStreetMap', right - 6, bottom - 8.5, 11, '#b5b2a9', 'right', SANS, '700');
}

function drawPin(s, x, y, selected) {
  const hov = !s.shut && mouse.x >= x - 55 && mouse.x <= x + 55 && mouse.y >= y - 26 && mouse.y <= y + 66;
  const pulse = s.now && !selected ? 4 + Math.sin(state.t * 5) * 2.5 : 0;
  if (pulse) { ctx.strokeStyle = RED; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, 25 + pulse, 0, 7); ctx.stroke(); }
  const r = hov ? 27 : 24;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(x + 4, y + 6, r, 0, 7); ctx.fill();
  ctx.fillStyle = selected ? RED : s.shut ? '#3a3935' : hov ? '#ffffff' : PAPER; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const ink = selected ? '#ffffff' : s.shut ? GREY : INK;
  if (s.shut) lockIcon(x, y, 18, ink); else typeIcon(s.key === 'comissaria' ? 'document' : s.waiting ? 'objecte' : 'foto', x, y, 23, ink);
  ctx.font = `700 13.5px ${DISPLAY}`; const nameW = ctx.measureText(s.P.nom.toUpperCase()).width;
  ctx.font = `700 12.5px ${SANS}`; const w = Math.max(nameW, ctx.measureText(s.P.sub).width, 96) + 24;
  ctx.fillStyle = s.shut ? '#2a2a28' : hov ? '#ffffff' : PAPER; ctx.fillRect(x - w / 2, y + 32, w, 40); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y + 32, w, 40);
  text(s.P.nom.toUpperCase(), x, y + 45, 13.5, s.shut ? GREY : INK, 'center', DISPLAY);
  text(s.shut ? 'Encara no' : s.P.sub, x, y + 61, 12.5, s.shut ? GREY : MUTED, 'center', SANS, '700');
  if (selected) { ctx.fillStyle = PAPER; ctx.fillRect(x - 36, y - 47, 72, 18); text('ETS AQUÍ', x, y - 37.5, 10, INK, 'center', DISPLAY); }
  else if (s.fresh && !s.shut) { ctx.fillStyle = RED; ctx.fillRect(x + 12, y - 38, 36, 16); text('NOU', x + 30, y - 29.5, 10, '#ffffff', 'center', DISPLAY); }
}
/** A place chosen on the map: you drive there (travel.js), or step back into the one you are in. */
function pick(s) {
  if (s.shut) return toast('Encara no hi pots fer res.');
  if (state.at === s.key) return arrive(s.key);
  travelTo(s.key);
}

// ---- The map on the table --------------------------------------------------------------
function drawMapArea() {
  const k = BH / 560, mx = BX + (BW - 820 * k) / 2, my = BY;
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip(); ctx.translate(mx, my); ctx.scale(k, k);
  drawLand(k);
  ctx.restore();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(BX, BY, BW, BH);
  const places = mapState(), on = ([x, y]) => [mx + x * k, my + y * k];

  drawThreads(places, on);
  mapCredit(BX + BW - 2, BY + BH - 2);
  for (const s of places) {
    const [px, py] = on([s.P.x, s.P.y]);
    drawPin(s, px, py, s.key === state.at);
    zone({ x: px - 55, y: py - 26, w: 110, h: 98, click: () => pick(s) });
  }

  drawMapName();
}
// the name of the land and what to do with it, in the corner of the map
function drawMapName() {
  const name = CASE_ID === 'port' ? 'BARCELONA' : 'EL MOIANÈS';
  ctx.font = `700 15px ${DISPLAY}`; const nw = ctx.measureText(name).width + 24;
  ctx.fillStyle = PAPER; ctx.fillRect(BX + 12, BY + 12, nw, 28); text(name, BX + 24, BY + 27, 15, INK, 'left', DISPLAY);
  const hint = state.at ? 'Clica un lloc per anar-hi. El camí també gasta temps.' : "Comença per l'escena del crim: clica-la.";
  ctx.font = `700 13px ${SANS}`; const hw = ctx.measureText(hint).width + 20;
  ctx.fillStyle = 'rgba(7,7,7,0.85)'; ctx.fillRect(BX + 12 + nw + 8, BY + 12, hw, 28); text(hint, BX + 22 + nw + 8, BY + 27, 13, PAPER, 'left', SANS, '700');
}

// the right of the map: the same places as a list, saying what waits in each
function placeStatus(s) {
  if (s.shut) return 'Encara no hi pots fer res';
  if (s.waiting) { const n = s.waiting.left.length; return `${n} ${n > 1 ? 'proves' : 'prova'} per ${searchAt(s.key) ? 'trobar' : 'recollir'}`; }
  const n = actions().filter(a => placeOf(a) === s.key && !a.locked && !state.paid.has(a.id)).length;
  return n ? `${n} ${n > 1 ? 'coses' : 'cosa'} per fer` : 'Res de nou';
}
function drawPlaceList() {
  ctx.fillStyle = INK; ctx.fillRect(PX, PY, PW, PH);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.strokeRect(PX + 1, PY + 1, PW - 2, PH - 2);
  const places = mapState(), here = places.find(s => s.key === state.at);
  let y = PY + 24;
  if (here) {
    text('ETS AQUÍ', PX + 16, y, 17, PAPER, 'left', DISPLAY); y += 22;
    const x = PX + 10, w = PW - 20;
    cover(RENDER_IMG[here.P.shot], x, y, w, 96);
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, 96);
    zone({ x, y, w, h: 96, click: () => pick(here) });
    y += 108;
    drawRich(layoutRich(here.P.nom, w - 8, 16, SANS, 'bold'), x + 2, y - 4, 20, 16, PAPER, SANS, null, 1, 'bold');
    text(placeStatus(here), x + 2, y + 27, 12.5, GREY, 'left', SANS, '700');
    y += 42;
    btn(x, y, w, 44, '◂ Tornar-hi', () => pick(here), RED, '#ffffff', false, 16);
    y += 76;
  }
  text(here ? 'ANAR A UN ALTRE LLOC' : 'ON VOLS ANAR?', PX + 16, y, 17, PAPER, 'left', DISPLAY);
  y += 24;
  const first = s => s.waiting && s.P.group === 0; // the scene of the crime heads the list until visited
  for (const s of places.filter(s => s !== here).sort((a, b) => !!first(b) - !!first(a) || b.now - a.now || a.shut - b.shut)) {
    const x = PX + 10, w = PW - 20, h = 78;
    const hov = !s.shut && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    const lit = s.now && !s.shut;
    ctx.fillStyle = lit ? (hov ? '#ffffff' : PAPER) : (hov ? '#2c2c2c' : INK); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = s.shut ? '#44423d' : lit ? INK : '#77746e'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
    ctx.globalAlpha = s.shut ? 0.3 : 1; cover(RENDER_IMG[s.P.shot], x + 8, y + 8, 96, h - 16); ctx.globalAlpha = 1;
    if (lit) { ctx.fillStyle = RED; ctx.fillRect(x, y, 6, h); }
    const min = travelMin(travelFrom(), s.key);
    if (!s.shut && min) { ctx.fillStyle = 'rgba(7,7,7,0.88)'; ctx.fillRect(x + 8, y + h - 28, 58, 20); text(`${min} min`, x + 37, y + h - 17.5, 11.5, PAPER, 'center', SANS, '700'); }
    const ink = lit ? INK : s.shut ? '#77746e' : PAPER;
    const name = layoutRich(s.P.nom, w - 122, 15, SANS, 'bold');
    const rows = Math.min(2, name.length), top = y + (h - rows * 18 - 20) / 2;
    drawRich(name, x + 114, top, 18, 15, ink, SANS, null, 2, 'bold');
    text(placeStatus(s), x + 114, top + rows * 18 + 11, 12.5, lit ? '#a50f07' : GREY, 'left', SANS, '700');
    if (!s.shut) zone({ x, y, w, h, click: () => pick(s) });
    y += h + 6;
  }
}

// ---- A place, filling the screen: what you found on the left, what you can do on the right ------
function drawPlace() {
  const key = state.at, P = spot(key), x = BX, w = 500;
  if (searching(key)) return drawSearch(key);
  ctx.fillStyle = INK; ctx.fillRect(BX, BY, W - BX * 2, BH);
  leaveButton(x, BY + 2);
  const py = BY + 48, ph = 270;
  cover(RENDER_IMG[P.shot], x, py, w, ph);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.strokeRect(x, py, w, ph);
  ctx.font = `700 22px ${DISPLAY}`; const nw = ctx.measureText(P.nom.toUpperCase()).width;
  ctx.font = `700 13px ${SANS}`; const boxW = Math.max(nw, ctx.measureText(P.sub).width) + 28;
  ctx.fillStyle = PAPER; ctx.fillRect(x + 12, py + ph - 66, boxW, 54);
  text(P.nom.toUpperCase(), x + 26, py + ph - 48, 22, INK, 'left', DISPLAY);
  text(P.sub, x + 26, py + ph - 25, 13, MUTED, 'left', SANS, '700');
  drawFound(x, py + ph + 16, w, key);
  drawDoings(530, BY, W - BX - 530, key);
}
function drawFound(x, y, w, key) {
  const found = state.cards.filter(c => c.lloc === key && !c.trashed && state.t >= c.born)
    .sort((a, b) => a.analysed - b.analysed || b.born - a.born);
  text('EL QUE HAS TROBAT AQUÍ', x + 2, y + 9, 15, PAPER, 'left', DISPLAY); y += 28;
  if (!found.length) return text('Encara res.', x + 2, y + 10, 13.5, GREY, 'left', SANS, '700');
  const shown = found.length > 7 ? found.slice(0, 6) : found;
  for (const c of shown) {
    const h = 36, fresh = !c.analysed;
    const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    ctx.fillStyle = fresh ? (hov ? '#ffffff' : PAPER) : (hov ? '#2c2c2c' : INK); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = fresh ? INK : '#77746e'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
    const ink = fresh ? INK : PAPER;
    typeIcon(def(c.id).tipus, x + 20, y + h / 2, 17, ink);
    ctx.font = `700 14px ${SANS}`; const full = plain(def(c.id).titol);
    let t = full; while (ctx.measureText(t).width > w - 130 && t.length > 4) t = t.slice(0, -2);
    text(t === full ? t : t + '…', x + 40, y + h / 2 + 1, 14, ink, 'left', SANS, '700');
    if (fresh) { ctx.fillStyle = RED; ctx.fillRect(x + w - 74, y + 7, 66, 22); text('LLEGIR', x + w - 41, y + 19, 11, '#ffffff', 'center', DISPLAY); }
    else checkMark(x + w - 26, y + 12, 12, GREY);
    zone({ x, y, w, h, found: c.id, click: () => openReader(c.id) });
    y += h + 4;
  }
  if (found.length > shown.length) btn(x, y, w, 34, `I ${found.length - shown.length} més al tauler ▸`, openBoard, INK, PAPER, false, 11);
}
function drawDoings(x, y, w, key) {
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.strokeRect(x, y + 1, w, BH - 2);
  const ix = x + 14, iw = w - 28;
  text('QUÈ VOLS FER AQUÍ?', ix, y + 26, 19, PAPER, 'left', DISPLAY);
  let yy = y + 50;
  const all = actions().filter(a => placeOf(a) === key);
  let list = all;
  if (key === 'comissaria') {
    const inRoom = ([, , starts]) => all.filter(a => starts.some(p => a.id.startsWith(p)));
    const waiting = r => inRoom(r).filter(a => !a.locked && !state.paid.has(a.id));
    if (!state.room) state.room = (ROOMS.find(r => waiting(r).some(forObjectiveNow)) || ROOMS.find(r => waiting(r).length) || ROOMS[0])[0];
    const bw = (iw - 20) / 3;
    ROOMS.forEach((r, i) => {
      const bx = ix + i * (bw + 10), on = state.room === r[0], n = waiting(r).length;
      btn(bx, yy, bw, 42, n ? `${r[1]} · ${n}` : r[1], () => { state.room = r[0]; sfx.click(); }, on ? PAPER : INK, on ? INK : PAPER, false, 13);
      if (!on && waiting(r).some(forObjectiveNow)) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(bx + bw - 3, yy + 3, 7, 0, 7); ctx.fill(); }
    });
    yy += 58;
    list = inRoom(ROOMS.find(r => r[0] === state.room));
  }
  const order = a => (a.locked ? 3 : state.paid.has(a.id) ? 2 : forObjectiveNow(a) ? 0 : 1);
  list = list.filter(a => !(a.id.startsWith('cerca:') && state.paid.has(a.id))).sort((a, b) => order(a) - order(b));
  const cols = list.length > 5 ? 2 : 1, h = list.length > 12 ? 50 : 62, cw = (iw - (cols - 1) * 10) / cols;
  list.forEach((a, i) => actionTile(a, ix + (i % cols) * (cw + 10), yy + Math.floor(i / cols) * (h + 8), cw, h));
  yy += Math.ceil(list.length / cols) * (h + 8);
  if (!list.length) {
    drawRich(layoutRich(key === 'comissaria' ? "Aquí encara no hi tens res. Anota les dades subratllades de les proves." : 'Aquí no hi ha res més a fer.', iw, 14, SANS), ix, yy, 20, 14, GREY, SANS);
  }
  drawNext(ix, y + BH - 62, iw, key, all);
}
// when this place has nothing left for the objective, say where to go: one click
function drawNext(x, y, w, key, all) {
  if (all.some(a => !a.locked && !state.paid.has(a.id) && forObjectiveNow(a))) return;
  const away = mapState().filter(s => s.key !== key && s.now && !s.shut), unread = unreadCards().length;
  text(away.length ? 'PER SEGUIR:' : 'ARA, CONNECTA EL QUE TENS:', x, y - 14, 12, GREY, 'left', DISPLAY);
  const bw = away.length ? (w - 10) / 2 : w;
  btn(x, y, bw, 46, unread ? `Anar al tauler · ${unread} per llegir` : 'Anar al tauler', openBoard, away.length ? INK : RED, '#ffffff', false, 13);
  if (away.length) btn(x + bw + 10, y, bw, 46, `Anar a ${away[0].P.nom} ▸`, () => travelTo(away[0].key), RED, '#ffffff', false, 13);
}
function actionTile(a, x, y, w, h) {
  if (!a.locked && !state.toolSeen.has(a.id)) { state.toolSeen.add(a.id); state.toolNew.add(a.id); }
  const paid = state.paid.has(a.id), hot = !a.locked && !paid && forObjectiveNow(a);
  const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = hot ? (hov ? '#ffffff' : PAPER) : (hov ? '#2c2c2c' : INK); ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = a.locked ? '#44423d' : hot ? INK : '#77746e'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  if (hot) { ctx.fillStyle = RED; ctx.fillRect(x, y, 6, h); }
  const ink = hot ? INK : a.locked ? '#77746e' : PAPER, mid = y + h / 2;
  const who = (a.id.match(/^(?:intg|fitxa|xar|esc):(\w+)$/) || [])[1];
  if (a.locked) lockIcon(x + 33, mid, 19, ink);
  else if (who && C.persones[who]) { ctx.fillStyle = PAPER; ctx.fillRect(x + 12, y + 5, 42, h - 10); mugshot(who, x + 12, y + 5, 42, h - 10); }
  else typeIcon(a.icon, x + 33, mid, 25, ink);
  const lines = layoutRich(a.label, w - 144, 15, SANS, 'bold');
  drawRich(lines, x + 66, mid - Math.min(2, lines.length) * 9, 18, 15, ink, SANS, null, 2, 'bold');
  if (!a.locked) text(paid ? 'Obrir' : `${a.cost} min`, x + w - 12, mid + 1, 13.5, paid ? GREY : ink, 'right', SANS, 'bold');
  if (!paid && !a.locked && state.toolNew.has(a.id)) { ctx.fillStyle = RED; ctx.fillRect(x + w - 42, y - 5, 36, 14); text('NOU', x + w - 24, y + 2.5, 9, '#fff', 'center', DISPLAY); }
  zone({ x, y, w, h, act: a.id, click: () => doAction(a) });
}
