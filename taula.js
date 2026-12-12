// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// One question, one table. A big case does not fit on a single board, so the board shows the open
// question's evidence (some of it no use: choosing is still the player's job), then what has just
// arrived, and keeps the rest in a folder. Only cases with `perPregunta` use it; the rules of play
// are the same either way.
'use strict';

// A big case always uses the table; any case does once the board holds more cards than `folders_from`
const tableOn = () => !!C.perPregunta || state.cards.filter(c => !c.trashed && !filedAway(c)).length > tune.folders_from;

// everything a question can be proven with, plus the case's red herrings for it
function tableFor(h) {
  const ids = new Set((C.perPregunta && C.perPregunta[h]) || []);
  for (const c of connsOf(h)) for (const v of viasOf(c)) {
    for (const s of v.peces) s.alt.forEach(a => ids.add(a));
    (v.opcionals || []).forEach(a => ids.add(a));
  }
  return ids;
}
// does proving something here move the current objective on?
function forObjective(h) {
  const want = objDef(Math.min(state.obj, C.objectius.length - 1)).fet.flat();
  return connsOf(h).some(c => want.includes(c.id) && !state.deds[c.id]);
}
const hasData = id => parseRich(def(id).text).some(s => s.tok && UNLOCK[s.tok.kind] && !known(tokKey(s.tok.kind, s.tok.val)));

// The cards still in play, split into: this question's, just arrived, and put away
function sortTable() {
  const live = state.cards.filter(c => !c.trashed && !filedAway(c));
  const accusing = state.tab === 'acc', h = accusing ? null : state.activeHyp;
  if (state.shownHyp !== h) { // moving to another question: what you have already read stops being new
    if (state.shownHyp !== undefined) for (const c of live) if (c.analysed) delete c.nova;
    state.shownHyp = h;
  }
  const ids = h ? tableFor(h) : null;
  const mine = [], news = [], away = [];
  for (const c of live) {
    const ded = state.deds[c.id];
    const relevant = h ? state.pieces[h].includes(c.id) || (ded && ded.hyp === h) || [...expand(c.id)].some(a => ids.has(a)) : !!ded;
    if (!c.analysed) news.push(c);
    else if (relevant || (accusing && state.accuse.pieces.includes(c.id))) mine.push(c);
    else if (c.nova || hasData(c.id)) news.push(c);
    else away.push(c);
  }
  const order = (a, b) => !!state.deds[a.id] - !!state.deds[b.id] || a.born - b.born || (a.id < b.id ? -1 : 1);
  return { h, accusing, mine: mine.sort(order), news: news.sort(order), away };
}

function moveCard(c, x, y) {
  const jump = !c.home || c.hidden || state.t < c.born + tune.card_drop_s; // appearing, not sliding across
  if (!c.home) c.home = { x: c.x, y: c.y }; // where it sits when every card is shown
  delete c.hidden;
  // it lands exactly: a click only counts if the card has not moved between press and release
  c.x = jump || Math.abs(x - c.x) < 2 ? x : c.x + (x - c.x) * 0.35;
  c.y = jump || Math.abs(y - c.y) < 2 ? y : c.y + (y - c.y) * 0.35;
}

// Places the cards and writes the two headings
function drawTable() {
  const T = sortTable(), top = BY + 6, bottom = BY + BH - 64, head = 30;
  for (const c of T.away) { if (!c.home) c.home = { x: c.x, y: c.y }; c.hidden = true; }
  const blocks = [{
    cards: T.mine,
    title: T.h ? hypDef(T.h).nom : 'El que has demostrat',
    note: T.h ? (answered(T.h) ? '' : 'Quines ho demostren? No totes serveixen.') : '',
    empty: T.h ? `Encara no has llegit res sobre això. Obre les que acaben d'arribar, o busca més proves ${lookWhere()}.` : `Ara no tens cap pregunta oberta. Busca proves noves ${lookWhere()}.`,
  }];
  if (T.news.length) blocks.push({ cards: T.news, title: 'Acabades d\'arribar', note: 'Llegeix-les i clica el que va en vermell.' });
  const end = layoutBlocks(blocks);
  drawCabinet(T.away, end);
}

// What is put away, as folders under the table, when there is room for them
function drawCabinet(away, y) {
  const room = BY + BH - 64 - y, folders = FOLDERS.map(f => ({ f, cs: away.filter(c => folderOf(c) === f) })).filter(k => k.cs.length);
  if (!folders.length || room < 150) return;
  ctx.font = `700 13px ${DISPLAY}`; const name = 'GUARDADES EN CARPETES', w = ctx.measureText(name).width + 22;
  ctx.fillStyle = '#8b8882'; ctx.fillRect(BX + 10, y + 4, w, 22); text(name, BX + 21, y + 16, 13, INK, 'left', DISPLAY);
  text('Clica una carpeta per veure-ho tot d’aquell tipus.', BX + w + 22, y + 16, 13, GREY, 'left', SANS, '700');
  const tileH = Math.min(124, room - 40 > 250 ? 124 : room - 40);
  folders.forEach(({ f, cs }, i) => drawFolderTile(f, cs, BX + 9 + (i % COLS) * CELLW + 4, y + 36 + Math.floor(i / COLS) * (tileH + 2), CELLW - 14, tileH - 8));
}

// Places blocks of cards one under the other, each with a paper label (the table, a folder, the sorted board)
function layoutBlocks(blocks) {
  const top = BY + 6, bottom = BY + BH - 64, head = 30;
  const rowsOf = b => Math.max(1, Math.ceil(b.cards.length / COLS));
  const rowH = Math.min(124, (bottom - top - blocks.length * head) / blocks.reduce((n, b) => n + rowsOf(b), 0));
  let y = top;
  for (const b of blocks) {
    ctx.font = `700 13px ${DISPLAY}`; const name = b.title.toUpperCase(), w = ctx.measureText(name).width + 22;
    ctx.fillStyle = PAPER; ctx.fillRect(BX + 10, y + 4, w, 22);
    text(name, BX + 21, y + 16, 13, INK, 'left', DISPLAY);
    if (b.note) text(b.note, BX + w + 22, y + 16, 13, GREY, 'left', SANS, '700');
    y += head;
    b.cards.forEach((c, i) => moveCard(c, BX + 9 + (i % COLS) * CELLW, y + 6 + Math.floor(i / COLS) * rowH));
    if (!b.cards.length) drawRich(layoutRich(b.empty, BW - 60, 14, SANS), BX + 21, y + 34, 20, 14, GREY, SANS);
    y += rowsOf(b) * rowH;
  }
  return y;
}


function showAll(all) {
  state.totes = all;
  if (all) for (const c of state.cards) { if (c.home) { c.x = c.home.x; c.y = c.home.y; delete c.home; } delete c.hidden; }
  sfx.flip();
}

// ---- Folders: every card is filed by what it is, so the board never turns into a heap ---------------
const FOLDERS = [
  { key: 'objecte', nom: 'Escena', types: ['objecte'] },
  { key: 'document', nom: 'Documents', types: ['document'] },
  { key: 'declaracio', nom: 'Declaracions', types: ['declaracio'] },
  { key: 'mobil', nom: 'Registres', types: ['missatge', 'registre'] },
  { key: 'foto', nom: 'Imatges', types: ['foto'] },
  { key: 'laboratori', nom: 'Laboratori', types: ['laboratori'] },
  { key: 'deduccio', nom: 'Deduccions', types: ['deduccio'] },
];
const folderOf = c => FOLDERS.find(f => f.types.includes(def(c.id).tipus));
const liveCards = () => state.cards.filter(c => !c.trashed && !filedAway(c));

/** How the board is laid out now: 'folder' (one type, picked on a tab), 'table' (a big case: this question's
 *  evidence, what has just arrived, and the rest as folders) or 'free' (a few cards, where you left them). */
function boardMode() {
  if (state.folder) { const f = FOLDERS.find(k => k.key === state.folder); if (f && liveCards().some(c => folderOf(c) === f)) return 'folder'; state.folder = null; } // an emptied folder closes
  return tableOn() ? 'table' : 'free';
}
function restoreHomes() {
  for (const c of state.cards) { if (c.home) { c.x = c.home.x; c.y = c.home.y; delete c.home; } delete c.hidden; }
}
function drawFolderTile(f, cs, x, y, w, h) {
  const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h, fresh = cs.some(c => c.nova), lift = hov ? -4 : 0;
  y += lift;
  // what is inside, sticking out of the top
  cs.slice(-3).forEach((c, i, all) => { const k = i - (all.length - 1) / 2; ctx.save(); ctx.translate(x + w / 2 + k * 22, y + 24); ctx.rotate(k * 0.07); ctx.fillStyle = '#d8d5ce'; ctx.fillRect(-w * 0.36, -14, w * 0.72, 40); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w * 0.28, 0, w * 0.44, 2); ctx.fillRect(-w * 0.28, 8, w * 0.3, 2); ctx.restore(); });
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(x + 6, y + 24, w, h - 22); // shadow
  ctx.fillStyle = '#8b8882'; ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x + w * 0.42, y + 20); ctx.lineTo(x + w * 0.48, y + 12); ctx.lineTo(x + w * 0.74, y + 12); ctx.lineTo(x + w * 0.8, y + 20); ctx.lineTo(x + w, y + 20); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill(); // the back and its tab
  ctx.fillStyle = PAPER; ctx.fillRect(x, y + 34, w, h - 34); // the front
  ctx.strokeStyle = hov ? RED : INK; ctx.lineWidth = hov ? 3 : 1.5; ctx.strokeRect(x, y + 34, w, h - 34);
  typeIcon(f.types[0], x + 24, y + 34 + (h - 34) / 2, 24, INK);
  ctx.font = `700 14px ${DISPLAY}`; let t = f.nom.toUpperCase(), tw = w - 76; while (ctx.measureText(t).width > tw && t.length > 4) t = t.slice(0, -2);
  text(t, x + 48, y + 34 + (h - 34) / 2 - 8, 14, INK, 'left', DISPLAY);
  text(`${cs.length} ${cs.length === 1 ? 'fitxa' : 'fitxes'}`, x + 48, y + 34 + (h - 34) / 2 + 12, 12.5, MUTED, 'left', SANS, '700');
  if (fresh) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + w - 10, y + 44, 6, 0, 7); ctx.fill(); }
  zone({ x, y: y - lift, w, h, hover: 'folder', click: () => { state.folder = f.key; sfx.flip(); } });
}
function drawFolderView() {
  const f = FOLDERS.find(k => k.key === state.folder), live = liveCards(), mine = live.filter(c => folderOf(c) === f);
  for (const c of state.cards) if (!mine.includes(c)) { if (!c.home) c.home = { x: c.x, y: c.y }; c.hidden = true; }
  const order = (a, b) => a.born - b.born || (a.id < b.id ? -1 : 1);
  layoutBlocks([{ cards: mine.sort(order), title: f.nom, note: `${mine.length} ${mine.length === 1 ? 'fitxa' : 'fitxes'} d'aquest tipus`, empty: 'Encara no hi ha res en aquesta carpeta.' }]);
}
/** F: through the folders that have cards, and back to the table. */
function cycleFolder() {
  const keys = [null, ...FOLDERS.filter(f => liveCards().some(c => folderOf(c) === f)).map(f => f.key)];
  state.folder = keys[(keys.indexOf(state.folder || null) + 1) % keys.length]; sfx.flip();
}
// The strip along the bottom of the board: the table, then one tab for each kind of card you have
function drawFolderTabs() {
  const live = liveCards(), tabs = [{ key: null, nom: tableOn() ? 'Taula' : 'Tot', n: live.length, icon: null }];
  for (const f of FOLDERS) {
    const cs = live.filter(c => folderOf(c) === f);
    if (cs.length) tabs.push({ key: f.key, nom: f.nom, n: cs.length, icon: f.types[0], fresh: cs.some(c => !c.analysed || c.nova) });
  }
  if (tabs.length < 3 || live.length < 5) return; // one kind of card, or hardly any: nothing to sort
  if (!state.tipFolders && !state.overlay) { state.tipFolders = true; toast('Les fitxes s’ordenen per carpetes, a sota del tauler (tecla F).', 'info'); }
  const y = BY + BH - 56, h = 44;
  let x = BX + 12, tip = null;
  for (const t of tabs) {
    const on = (state.folder || null) === t.key;
    ctx.font = `700 12px ${DISPLAY}`;
    const label = on || !t.icon ? t.nom.toUpperCase() : '', w = (t.icon ? 50 : 24) + (label ? ctx.measureText(label).width + 8 : 0) + 30;
    const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    ctx.fillStyle = on ? PAPER : hov ? '#2c2c2c' : INK; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? PAPER : '#77746e'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    let tx = x + 12;
    if (t.icon) { typeIcon(t.icon, x + 25, y + h / 2, 20, on ? INK : PAPER); tx = x + 44; }
    if (label) text(label, tx, y + h / 2 + 1, 12, on ? INK : PAPER, 'left', DISPLAY);
    const cx = x + w - 17; // the count
    ctx.fillStyle = on ? INK : '#3b3a38'; ctx.beginPath(); ctx.arc(cx, y + h / 2, 10, 0, 7); ctx.fill();
    text(String(t.n), cx, y + h / 2 + 1, 11, PAPER, 'center', SANS, '700');
    if (t.fresh && !on) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + w - 5, y + 6, 5, 0, 7); ctx.fill(); }
    if (hov && !label) tip = { s: t.nom.toUpperCase(), x: x + w / 2 };
    zone({ x, y, w, h, click: () => { state.folder = on ? null : t.key; sfx.flip(); } });
    x += w + 6;
  }
  if (tip) { ctx.font = `700 12px ${DISPLAY}`; const w = ctx.measureText(tip.s).width + 20; ctx.fillStyle = PAPER; ctx.fillRect(tip.x - w / 2, y - 28, w, 22); text(tip.s, tip.x, y - 16, 12, INK, 'center', DISPLAY); }
}
