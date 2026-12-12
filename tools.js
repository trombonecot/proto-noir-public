// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// The four tools that each play differently: the recording (scrub the time), the phone (browse
// its apps), the interview (ask, then show a piece of evidence) and the lab (match a fragment).
// Functions only; index.html calls them while an overlay is open. Every one ends the same way:
// a card from case.js reaches the board.

// A small pill that says a thing is already on the board.
function pinnedTag(x, y, id) {
  const c = onBoard(id), label = c && c.trashed ? 'Llençada' : c && c.filed ? 'Arxivada' : 'Al tauler';
  ctx.fillStyle = PAPER; ctx.fillRect(x, y, 92, 22); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x, y, 92, 22);
  checkMark(x + 9, y + 6, 10, INK);
  text(label, x + 53, y + 12, 12.5, INK, 'center', SANS, 'bold');
}

// ================================================================================
// 1. The recording: drag the time bar until something goes past, then freeze it
// ================================================================================
const CAM_PEOPLE = { '06:58': true, '07:13': true, '07:35': true }; // these stand or walk; the rest drive through
const camMinute = t => Number(t.slice(3));
const CAM_WINDOW = 0.8; // minutes either side of a moment in which it is on screen

function drawCamera(key) {
  const rec = recording(key), events = rec.events, hh = rec.hh, w = 900, h = 660, x = (W - w) / 2, y = (H - h) / 2;
  if (state.cam[key] === undefined) state.cam[key] = 0;
  const pos = state.cam[key];
  sheet(x, y, w, h, true);
  text(`GRAVACIÓ · ${rec.cam.codi} · ${rec.cam.nom}${rec.dia ? ' · ' + rec.dia : ''}`.toUpperCase(), x + 24, y + 26, 17, PAPER, 'left', DISPLAY);
  text('Arrossega la barra del temps. Quan passi alguna cosa, congela la imatge.', x + 24, y + 48, 14, GREY, 'left', SANS);

  // the screen
  const sx = x + 90, sy = y + 66, sw = 720, sh = 405;
  const ev = events.find(e => Math.abs(pos - camMinute(e.t)) <= CAM_WINDOW);
  const clock = `${hh}:${String(Math.min(59, Math.floor(pos))).padStart(2, '0')}`;
  const dawn = hh === '07' || pos >= 58;
  ctx.fillStyle = PAPER; ctx.fillRect(sx - 5, sy - 5, sw + 10, sh + 10);
  if (rec.cam.draw) rec.cam.draw(rec, ev, ev ? pos - camMinute(ev.t) : 0, sx, sy, sw, sh, ev ? ev.t : clock);
  else if (ev) {
    const shot = ev.t.replace(':', ''), d = pos - camMinute(ev.t);
    const dir = ev.t === '07:24' || ev.t === '07:27' || ev.t === '06:41' ? -1 : 1;
    camLive = state.t;
    drawFrame400(sx, sy, sw, sh, shot, ev.t, CAM_PEOPLE[ev.t] ? d * 25 : d * 170 * dir);
    camLive = null;
  } else {
    camLive = state.t; // an empty road is still a running tape
    drawFrame400(sx, sy, sw, sh, dawn ? 'buit07' : 'buit06', clock);
    camLive = null;
  }
  const flash = 1 - (state.t - state.camFlash) / 0.35;
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.8})`; ctx.fillRect(sx, sy, sw, sh); }

  // the time bar, with a mark wherever the camera detected movement
  const bx = sx, bw = sw, by = y + 502;
  ctx.fillStyle = '#3b3a38'; ctx.fillRect(bx, by, bw, 14);
  ctx.fillStyle = GREY; ctx.fillRect(bx, by, Math.max(4, bw * pos / 59.9), 14);
  for (const e of events) { const ex = bx + bw * camMinute(e.t) / 59.9; ctx.fillStyle = RED; ctx.fillRect(ex - 2.5, by - 8, 5, 30); }
  const hx = bx + bw * pos / 59.9;
  ctx.fillStyle = PAPER; ctx.fillRect(hx - 7, by - 12, 14, 38); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(hx - 7, by - 12, 14, 38); ctx.fillStyle = INK; ctx.fillRect(hx - 1, by - 5, 2, 24);
  for (const m of [0, 15, 30, 45, 59]) text(`${hh}:${String(m).padStart(2, '0')}`, bx + bw * m / 59.9, by + 38, 12, GREY, 'center', MONO);
  zone({ x: bx - 10, y: by - 16, w: bw + 20, h: 46, click: () => {}, scrub: mx => {
    let m = clamp((mx - bx) / bw * 59.9, 0, 59.9);
    const near = events.find(e => Math.abs(m - camMinute(e.t)) < 0.55); // the marks are magnetic
    state.cam[key] = near ? camMinute(near.t) : m;
  } });

  // buttons
  const jump = dir => {
    const list = events.map(e => camMinute(e.t)).filter(m => dir > 0 ? m > pos + 0.05 : m < pos - 0.05);
    if (!list.length) { toast(dir > 0 ? 'No hi ha més moviment fins al final de la gravació.' : 'No hi ha cap moviment abans.'); return; }
    state.cam[key] = dir > 0 ? Math.min(...list) : Math.max(...list); sfx.tick();
  };
  const yb = y + h - 56;
  btn(x + 90, yb, 170, 34, 'Moviment anterior', () => jump(-1), INK, PAPER, false, 11);
  btn(x + 270, yb, 170, 34, 'Moviment següent', () => jump(1), INK, PAPER, false, 11);
  const shot = ev ? [].concat(ev.card) : []; // one frame can show two things worth keeping
  if (ev && shot.every(onBoard)) pinnedTag(x + 480, yb + 6, shot[0]);
  else btn(x + 460, yb, 200, 34, 'Congela la imatge', () => {
    if (!ev) { toast('Ara no passa res: mou la barra fins a una marca vermella.'); return; }
    state.camFlash = state.t; sfx.stamp(); shot.filter(id => !onBoard(id)).forEach(sendToBoard);
  }, ev ? RED : '#3b3a38', ev ? '#ffffff' : GREY, false, 12.5);
  closeBtn(x + w - 116, yb + 2);
}

// ================================================================================
// 2. The phone: wait for the dump, then browse it like a phone
// ================================================================================
function appIcon(kind, x, y, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x + 5, y + 7, 84, 84); ctx.fillStyle = INK; ctx.fillRect(x, y, 84, 84); ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.strokeRect(x, y, 84, 84);
  ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  const cx = x + 42, cy = y + 42;
  if (kind === 'missatges') { rr(cx - 24, cy - 20, 48, 34, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 10, cy + 14); ctx.lineTo(cx - 18, cy + 26); ctx.lineTo(cx + 4, cy + 14); ctx.fill(); }
  else if (kind === 'trucades') { ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 17, cy - 17); ctx.quadraticCurveTo(cx - 17, cy + 17, cx + 17, cy + 17); ctx.stroke(); ctx.lineCap = 'butt'; }
  else if (kind === 'galeria') { rr(cx - 25, cy - 20, 50, 40, 5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 21, cy + 16); ctx.lineTo(cx - 6, cy - 4); ctx.lineTo(cx + 4, cy + 8); ctx.lineTo(cx + 11, cy); ctx.lineTo(cx + 22, cy + 16); ctx.fill(); }
  else if (kind === 'banc') { ctx.beginPath(); ctx.moveTo(cx - 26, cy - 8); ctx.lineTo(cx, cy - 26); ctx.lineTo(cx + 26, cy - 8); ctx.closePath(); ctx.stroke(); for (const dx of [-17, -6, 6, 17]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy - 2); ctx.lineTo(cx + dx, cy + 15); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(cx - 26, cy + 22); ctx.lineTo(cx + 26, cy + 22); ctx.stroke(); }
  else { ctx.beginPath(); ctx.ellipse(cx, cy - 10, 11, 13, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx - 22, cy + 24); ctx.quadraticCurveTo(cx, cy - 6, cx + 22, cy + 24); ctx.fill(); }
  text(label, cx, y + 100, 13, '#fff', 'center', SANS, 'bold');
  zone({ x, y, w: 84, h: 108, click: () => { phoneOpen()[1].app = kind; sfx.click(); } });
}

// The phone on screen, and where you were in it. A case with several keeps a place for each; it
// can also show other things on the same screen (a phone tap, a social profile) with C.aparell().
function phoneOpen() {
  if (!C.telefons) return [C.telefon, state.phone];
  const key = (state.overlay && state.overlay.tel) || Object.keys(C.telefons)[0];
  const T = C.telefons[key] || C.aparell(key);
  return [T, state.phones[key] || (state.phones[key] = { app: T.inici || 'home', thread: 0, photo: 0, loadedAt: null, scroll: 0 })];
}
// The id each line gets on the board
function phoneMsgId(f, i) { const [T] = phoneOpen(); return T.fils[f].missatges[i].prova || (T.clau ? `gen:tel:${T.clau}:${f}:${i}` : `tel:${f === 0 ? 's' : 'n'}:${i}`); }
function phoneCallId(i) { const [T] = phoneOpen(), K = T.trucades[i]; return K.prova || K.id || (T.clau ? `gen:tel:${T.clau}:t:${i}` : `tel:c:${i}`); }
function phonePhotoId(i) { const [T] = phoneOpen(), F = T.fotos[i]; return F.prova || F.id || `tel:f:${i}`; }
// every card on the board that came out of this phone
function fromPhone() {
  const [T] = phoneOpen(), ids = new Set();
  T.fils.forEach((F, f) => F.missatges.forEach((M, i) => { if (!M.esborrats) ids.add(phoneMsgId(f, i)); }));
  T.trucades.forEach((_, i) => ids.add(phoneCallId(i)));
  T.fotos.forEach((_, i) => ids.add(phonePhotoId(i)));
  if (T.banc) ids.add(T.banc.prova);
  if (T.clau) T.contactes.forEach((_, i) => ids.add(`gen:tel:${T.clau}:c:${i}`));
  return state.cards.filter(c => ids.has(c.id));
}

// ---- The bank app: «Quadra els comptes». Put each deposit on the week of cash takings it settles. ----
const eur = n => { const [i, d] = Math.abs(n).toFixed(2).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + d + ' €'; };
let bankHeld = null;
function drawBank(T, P, sx, sy, sw, sh) {
  const B = T.banc, bank = P.bank || (P.bank = { at: B.ingressos.map(() => -1), msg: '', msgT: -9 });
  const placed = bank.at.filter(v => v >= 0).length, need = B.ingressos.filter(d => d.setmana >= 0).length, done = placed === need;
  const say = s => { bank.msg = s; bank.msgT = state.t; };
  text(B.compte, sx + 12, sy + 12, 12.5, MUTED, 'left', SANS, 'bold');
  text('Vendes en efectiu', sx + 12, sy + 36, 13.5, INK, 'left', DISPLAY);
  text(done ? '' : 'Arrossega cada ingrés a la seva setmana', sx + sw - 10, sy + 36, 11.5, MUTED, 'right', SANS, 'bold');
  const rowH = 42, ry0 = sy + 50, slotX = sx + 150, slotW = sw - 160;
  const row = i => ry0 + i * (rowH + 4);
  B.setmanes.forEach((W5, i) => {
    const y = row(i), who = bank.at.indexOf(i), dep = who >= 0 ? B.ingressos[who] : null;
    ctx.fillStyle = '#fff'; rr(sx + 8, y, sw - 16, rowH, 6); ctx.fill();
    text(W5.nom, sx + 16, y + 13, 12.5, INK, 'left', SANS, 'bold'); text(W5.dies, sx + 16, y + 30, 11.5, MUTED, 'left', SANS);
    text(eur(W5.venut), slotX - 8, y + 21, 13.5, INK, 'right', SANS, 'bold');
    if (dep) {
      ctx.fillStyle = '#e9e6df'; rr(slotX, y + 4, slotW, rowH - 8, 5); ctx.fill();
      text(`${dep.data} · ${eur(dep.import)}`, slotX + 8, y + 15, 11.5, INK, 'left', SANS, 'bold');
      const gap = W5.venut - dep.import;
      text(gap ? `falten ${eur(gap)}` : 'quadra', slotX + 8, y + 30, 11.5, gap ? RED : '#55524d', 'left', SANS, 'bold');
    } else { ctx.setLineDash([4, 3]); ctx.strokeStyle = '#8b8882'; ctx.lineWidth = 1.5; rr(slotX, y + 4, slotW, rowH - 8, 5); ctx.stroke(); ctx.setLineDash([]); }
  });
  const ty = row(B.setmanes.length) + 6;
  if (!done) {
    text('Ingressos al banc', sx + 12, ty + 8, 13.5, INK, 'left', DISPLAY);
    const chipW = (sw - 26) / 2, chipH = 36;
    const home = i => [sx + 8 + (i % 2) * (chipW + 10), ty + 22 + Math.floor(i / 2) * (chipH + 6)];
    B.ingressos.forEach((d, i) => {
      if (bank.at[i] >= 0) return;
      const held = bankHeld && bankHeld.i === i, [hx, hy] = held ? [bankHeld.x, bankHeld.y] : home(i);
      if (held) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(hx + 4, hy + 6, chipW, chipH, 6); ctx.fill(); }
      ctx.fillStyle = '#262626'; rr(hx, hy, chipW, chipH, 6); ctx.fill();
      if (held || (mouse.x >= hx && mouse.x <= hx + chipW && mouse.y >= hy && mouse.y <= hy + chipH && !bankHeld)) { ctx.strokeStyle = RED; ctx.lineWidth = 2; rr(hx, hy, chipW, chipH, 6); ctx.stroke(); }
      text(`${d.data} · ${eur(d.import)}`, hx + 8, hy + 13, 12, PAPER, 'left', SANS, 'bold'); text(d.concepte || 'Ingrés en efectiu', hx + 8, hy + 28, 10.5, GREY, 'left', SANS);
      if (held) return;
      const grab = (mx, my) => {
        if (!grab.held) { grab.held = true; grab.dx = mx - hx; grab.dy = my - hy; bankHeld = { i, x: hx, y: hy }; return; }
        bankHeld.x = mx - grab.dx; bankHeld.y = my - grab.dy;
      };
      grab.end = (ex, ey) => {
        bankHeld = null;
        const r = B.setmanes.findIndex((_, k) => ey >= row(k) && ey <= row(k) + rowH && ex >= sx && ex <= sx + sw);
        if (r < 0 || bank.at.includes(r)) return;
        if (d.setmana < 0) { say("Això no és una venda en efectiu: és un abonament d'un proveïdor."); sfx.wrong(); }
        else if (d.setmana !== r) { say("Aquest ingrés és d'una altra setmana."); sfx.wrong(); }
        else { bank.at[i] = r; sfx.click(); if (bank.at.filter(v => v >= 0).length === need) { sfx.stamp(); } }
      };
      zone({ x: hx, y: hy, w: chipW, h: chipH, click: () => {}, scrub: grab });
    });
    if (bank.msg && state.t - bank.msgT < 3.5) text(bank.msg, sx + sw / 2, sy + sh - 14, 11.5, RED, 'center', SANS, 'bold');
  } else {
    const sold = B.setmanes.reduce((a, w) => a + w.venut, 0), paid = B.ingressos.filter(d => d.setmana >= 0).reduce((a, d) => a + d.import, 0);
    ctx.fillStyle = INK; rr(sx + 8, ty, sw - 16, 104, 8); ctx.fill();
    text('Efectiu (tiquets)', sx + 20, ty + 20, 13, PAPER, 'left', SANS, 'bold'); text(eur(sold), sx + sw - 20, ty + 20, 13, PAPER, 'right', SANS, 'bold');
    text('Ingressat al banc', sx + 20, ty + 44, 13, PAPER, 'left', SANS, 'bold'); text(eur(paid), sx + sw - 20, ty + 44, 13, PAPER, 'right', SANS, 'bold');
    ctx.fillStyle = PAPER; ctx.fillRect(sx + 20, ty + 56, sw - 40, 1.5);
    text('Diferència', sx + 20, ty + 80, 15, RED, 'left', DISPLAY); text(eur(sold - paid), sx + sw - 20, ty + 80, 15, RED, 'right', DISPLAY);
    const id = B.prova;
    if (onBoard(id)) pinnedTag(sx + sw / 2 - 46, ty + 120, id);
    else btn(sx + 30, ty + 118, sw - 60, 34, 'Clava els comptes al tauler', () => sendToBoard(id), RED, '#ffffff', false, 12);
  }
}

function drawPhone() {
  const [T, P] = phoneOpen(), w = 760, h = 660, x = (W - w) / 2, y = (H - h) / 2;
  sheet(x, y, w, h, true);
  if (P.app === 'home' && T.inici) P.app = T.inici; // a phone tap or a profile is one list: no home screen
  const px = x + 24, py = y + 16, pw = 360, ph = 628;
  ctx.fillStyle = INK; rr(px, py, pw, ph, 40); ctx.fill(); ctx.strokeStyle = PAPER; ctx.lineWidth = 3; rr(px, py, pw, ph, 40); ctx.stroke();
  const sx = px + 12, sy = py + 36, sw = pw - 24, sh = ph - 82;
  ctx.fillStyle = '#d8d5ce'; rr(sx, sy, sw, sh, 10); ctx.fill();
  ctx.fillStyle = '#3b3a38'; rr(px + pw / 2 - 34, py + 12, 68, 12, 6); ctx.fill();

  if (P.loadedAt === null) P.loadedAt = state.t;
  const load = tune.phone_load_s ? (state.t - P.loadedAt) / tune.phone_load_s : 1;
  if (load < 1) { // the dump
    ctx.fillStyle = SOOT; rr(sx, sy, sw, sh, 10); ctx.fill();
    text(T.carrega || 'Bolcant les dades…', sx + sw / 2, sy + 220, 18, PAPER, 'center', MONO, 'bold');
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(sx + 40, sy + 250, sw - 80, 18);
    ctx.fillStyle = PAPER; ctx.fillRect(sx + 43, sy + 253, (sw - 86) * load, 12);
    (T.passos || ['missatges', 'registre de trucades', 'galeria', 'contactes']).forEach((s, i) => { if (load > i * 0.24) text(`> ${s}`, sx + 50, sy + 300 + i * 24, 14, GREY, 'left', MONO); });
  } else if (P.app === 'home') {
    ctx.save(); rr(sx, sy, sw, sh, 10); ctx.clip(); photo('gotes', sx, sy, sw, sh); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(sx, sy, sw, sh); ctx.restore();
    text(T.data || 'DG 08/11', sx + sw / 2, sy + 66, 34, PAPER, 'center', DISPLAY);
    appIcon('missatges', sx + 50, sy + 130, 'Missatges'); appIcon('trucades', sx + 202, sy + 130, 'Trucades');
    if (T.fotos.length) appIcon('galeria', sx + 50, sy + 280, 'Galeria'); appIcon('contactes', sx + (T.fotos.length ? 202 : 50), sy + 280, 'Contactes');
    if (T.banc) appIcon('banc', sx + 50, sy + 430, 'Banc');
  } else {
    // header with a way back
    const inThread = P.app === 'fil', inPhoto = P.app === 'foto';
    const title = inThread ? T.fils[P.thread].amb : inPhoto ? T.fotos[P.photo].data : { missatges: 'Missatges', trucades: 'Trucades', galeria: 'Galeria', contactes: 'Contactes', banc: T.banc && T.banc.nom, ...T.titols }[P.app];
    ctx.fillStyle = INK; rr(sx, sy, sw, 40, [10, 10, 0, 0]); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + 22, sy + 12); ctx.lineTo(sx + 13, sy + 20); ctx.lineTo(sx + 22, sy + 28); ctx.stroke();
    text(title, sx + sw / 2, sy + 21, 15, '#fff', 'center', SANS, 'bold');
    zone({ x: sx, y: sy, w: 60, h: 40, click: () => { P.app = inThread ? 'missatges' : inPhoto ? 'galeria' : 'home'; sfx.click(); } });
    let yy = sy + 50;
    if (P.app === 'missatges') {
      T.fils.forEach((F, f) => {
        const last = F.missatges[F.missatges.length - 1];
        ctx.fillStyle = '#fff'; rr(sx + 8, yy, sw - 16, 62, 8); ctx.fill();
        text(F.amb, sx + 22, yy + 20, 15, INK, 'left', SANS, 'bold');
        drawRich(layoutRich(last.text, sw - 60, 13.5, SANS), sx + 22, yy + 33, 17, 13.5, MUTED, SANS, null, 1);
        zone({ x: sx + 8, y: yy, w: sw - 16, h: 62, click: () => { P.app = 'fil'; P.thread = f; P.scroll = 0; sfx.click(); } });
        yy += 70;
      });
    } else if (inThread) {
      const top = sy + 42, bottom = sy + sh - 4;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, top, sw, bottom - top); ctx.clip();
      yy -= P.scroll || 0;
      T.fils[P.thread].missatges.forEach((M, i) => {
        if (M.esborrats) { // gone from the phone; only the lab can say what they were
          ctx.strokeStyle = MUTED; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5; rr(sx + 40, yy, sw - 80, 40, 10); ctx.stroke(); ctx.setLineDash([]);
          text(`${M.esborrats} missatges esborrats · ${M.hora}`, sx + sw / 2, yy + 20, 12.5, MUTED, 'center', SANS, 'bold');
          yy += 45; return;
        }
        const mine = M.de === (T.propietari || 'Ramon'), L = layoutRich(M.text, 216, 13, SANS), bw = 238, bh = L.length * 16 + 24;
        const bx = mine ? sx + sw - bw - 8 : sx + 8, sent = !!onBoard(phoneMsgId(P.thread, i));
        const hov = mouse.x >= bx && mouse.x <= bx + bw && mouse.y >= yy && mouse.y <= yy + bh && mouse.y > top && mouse.y < bottom;
        ctx.fillStyle = mine ? '#262626' : '#ffffff'; rr(bx, yy, bw, bh, 10); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
        if (sent || hov) { ctx.strokeStyle = RED; ctx.lineWidth = sent ? 3 : 2; rr(bx, yy, bw, bh, 10); ctx.stroke(); }
        text(M.hora, bx + 10, yy + 10, 11, mine ? GREY : MUTED, 'left', SANS);
        drawRich(L, bx + 10, yy + 18, 16, 13, mine ? PAPER : INK, SANS);
        if (sent) pushpin(bx + bw - 4, yy + 4, RED);
        const zt = Math.max(yy, top), zb = Math.min(yy + bh, bottom);
        if (zb - zt > 8) zone({ x: bx, y: zt, w: bw, h: zb - zt, click: () => sendToBoard(phoneMsgCard(P.thread, i)) });
        yy += bh + 5;
      });
      ctx.restore();
      P.maxScroll = Math.max(0, yy + (P.scroll || 0) - bottom);
      if (P.maxScroll) { // a long thread: arrows (the wheel works too)
        const move = d => { P.scroll = clamp((P.scroll || 0) + d, 0, P.maxScroll); sfx.click(); };
        if (P.scroll > 0) btn(sx + sw - 44, top + 6, 36, 30, '▲', () => move(-180), INK, PAPER, false, 12);
        if ((P.scroll || 0) < P.maxScroll) btn(sx + sw - 44, bottom - 38, 36, 30, '▼', () => move(180), RED, '#ffffff', false, 12);
      }
    } else if (P.app === 'banc') {
      drawBank(T, P, sx, sy + 40, sw, sh - 40);
    } else if (P.app === 'trucades') {
      T.trucades.forEach((K, i) => {
        const sent = !!onBoard(phoneCallId(i));
        ctx.fillStyle = '#fff'; rr(sx + 8, yy, sw - 16, 54, 8); ctx.fill();
        if (sent) { ctx.strokeStyle = RED; ctx.lineWidth = 3; rr(sx + 8, yy, sw - 16, 54, 8); ctx.stroke(); pushpin(sx + sw - 18, yy + 6, RED); }
        let size = 15; ctx.font = `bold ${size}px ${SANS}`; while (ctx.measureText(K.amb).width > sw - 60 && size > 10.5) { size -= 0.5; ctx.font = `bold ${size}px ${SANS}`; }
        text(K.amb, sx + 22, yy + 18, size, K.durada === 'perduda' ? RED : INK, 'left', SANS, 'bold');
        text([K.hora, K.dir, K.durada].filter(v => v && v !== '—').join(' · '), sx + 22, yy + 38, 13, MUTED, 'left', SANS);
        zone({ x: sx + 8, y: yy, w: sw - 16, h: 54, click: () => sendToBoard(phoneCallCard(i)) });
        yy += 62;
      });
    } else if (P.app === 'galeria') {
      T.fotos.slice(0, 6).forEach((F, i) => {
        const fx = sx + 10 + (i % 2) * 162, fy = yy + Math.floor(i / 2) * 134;
        drawVignette('foto:' + F.foto, fx, fy, 154, 100);
        text(F.data, fx + 77, fy + 116, 12, INK, 'center', SANS);
        if (onBoard(phonePhotoId(i))) pushpin(fx + 146, fy + 6, RED);
        zone({ x: fx, y: fy, w: 154, h: 126, click: () => { P.app = 'foto'; P.photo = i; sfx.click(); } });
      });
    } else if (inPhoto) {
      const F = T.fotos[P.photo], id = phonePhotoId(P.photo);
      drawVignette('foto:' + F.foto, sx + 8, yy, sw - 16, 180); yy += 196;
      const L = layoutRich(plain(F.text), sw - 30, 14, SANS); drawRich(L, sx + 15, yy, 20, 14, INK, SANS); yy += L.length * 20 + 16;
      if (onBoard(id)) pinnedTag(sx + sw / 2 - 46, yy, id);
      else btn(sx + 50, yy, sw - 100, 34, 'Clava la foto al tauler', () => sendToBoard(phonePhotoCard(P.photo)), RED, '#ffffff', false, 12);
    } else {
      T.contactes.forEach((s, i) => { ctx.fillStyle = '#fff'; rr(sx + 8, yy, sw - 16, 42, 8); ctx.fill(); text(s, sx + 22, yy + 21, 14, INK, 'left', SANS); if (T.clau) zone({ x: sx + 8, y: yy, w: sw - 16, h: 42, click: () => sendToBoard(phoneContactCard(i)) }); yy += 50; });
    }
  }
  // the crack across the screen, and the home bar
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1; ctx.beginPath();
  ctx.moveTo(sx + sw, sy + 70); ctx.lineTo(sx + sw - 60, sy + 120); ctx.lineTo(sx + sw - 74, sy + 190); ctx.moveTo(sx + sw - 60, sy + 120); ctx.lineTo(sx + sw - 130, sy + 134); ctx.stroke();
  const homeY = py + ph - 34;
  ctx.fillStyle = '#cfd6dd'; rr(px + pw / 2 - 50, homeY + 10, 100, 8, 4); ctx.fill();
  zone({ x: px + pw / 2 - 70, y: homeY, w: 140, h: 30, click: () => { P.app = 'home'; sfx.click(); } });

  // beside the phone
  const ix = x + 410;
  text(T.capcalera || 'VOLCAT DEL MÒBIL', ix, y + 34, 19, PAPER, 'left', DISPLAY);
  let yy = y + 56;
  const para = (s, col = GREY, size = 14.5) => { const L = layoutRich(s, 320, size, SANS); drawRich(L, ix, yy, size + 6, size, col, SANS); yy += L.length * (size + 6) + 12; };
  para(T.desc);
  para(T.ajuda || 'Remena les aplicacions com si fos el teu. Toca un missatge o una trucada per clavar-la al tauler; les fotos, primer obre-les.', PAPER);
  const sentList = fromPhone();
  yy += 10; text(`Clavat al tauler: ${sentList.length}`, ix, yy, 14, PAPER, 'left', SANS, 'bold'); yy += 20;
  for (const c of sentList.slice(-9)) {
    ctx.font = `12px ${SERIF}`; let t = def(c.id).titol.replace(`${T.nom} · `, ''); while (ctx.measureText(t).width > 300 && t.length > 4) t = t.slice(0, -2);
    text(t, ix + 8, yy, 13, PAPER, 'left', SERIF); yy += 20;
  }
  if (sentList.length > 9) text(`…i ${sentList.length - 9} més, al tauler.`, ix + 8, yy, 13, GREY, 'left', SANS);
  closeBtn(x + w - 116, y + h - 46);
}

// ================================================================================
// 3. The interview: you choose what to ask, and you can put evidence on the table
// ================================================================================
function drawPortrait(x, y, w, h, who, mood) {
  framed(x, y, w, h, () => {
    photo('persiana', x, y, w, h, 0.5, 0.1); ctx.fillStyle = 'rgba(7,7,7,0.42)'; ctx.fillRect(x, y, w, h);
    const breathe = Math.sin(state.t * 1.8) * 2, shake = mood === 'caught' ? Math.sin(state.t * 40) * 2.5 : 0;
    const ax = x - 50 + shake, ay = y - 6 + breathe;
    art((ART[who] ? who : 'anonymous') + '_retall', ax, ay, 460, 552); // no backdrop: the blind shows behind
    const inked = THREE_D && RENDER_IMG.taula;          // the 3D table, and faces that sweat in small beads
    const drop = (dx, offset, k) => { const dy = (state.t * 30 + offset) % 60; ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx, y + 150 + dy); ctx.quadraticCurveTo(dx + 11 * k, y + 170 + dy, dx, y + 174 + dy); ctx.quadraticCurveTo(dx - 11 * k, y + 170 + dy, dx, y + 150 + dy); ctx.fill(); ctx.stroke(); };
    const bead = (bx, by, r, offset) => {
      const slid = (state.t * 7 + offset) % 30, top = by + slid + breathe;
      const shape = (ox, oy) => { ctx.beginPath(); ctx.moveTo(bx + ox, top + oy - r * 2.2); ctx.quadraticCurveTo(bx + ox + r * 1.5, top + oy + r * 0.6, bx + ox, top + oy + r); ctx.quadraticCurveTo(bx + ox - r * 1.5, top + oy + r * 0.6, bx + ox, top + oy - r * 2.2); };
      ctx.save(); ctx.globalAlpha = Math.min(1, (30 - slid) / 8);
      ctx.fillStyle = 'rgba(7,7,7,0.75)'; shape(1.6, 1.4); ctx.fill(); ctx.fillStyle = '#d9d7d0'; shape(0, 0); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx - r * 0.25, top + r * 0.15, r * 0.32, 0, 7); ctx.fill(); ctx.restore();
    };
    if (mood !== 'calm') { if (inked) { bead(x + 212, y + 146, 4.2, 0); bead(x + 199, y + 138, 2.6, 17); } else drop(x + w - 78, 0, 1); }
    if (mood === 'caught') { if (inked) { bead(x + 121, y + 148, 3.8, 9); bead(x + 214, y + 196, 3, 23); } else drop(x + 70, 28, 0.8); }
    const lamp = ctx.createRadialGradient(x + w / 2 - 40, y + 130, 40, x + w / 2, y + 220, h * 0.72);
    lamp.addColorStop(0, 'rgba(255,255,255,0.05)'); lamp.addColorStop(0.55, 'rgba(0,0,0,0)'); lamp.addColorStop(1, 'rgba(0,0,0,0.75)'); ctx.fillStyle = lamp; ctx.fillRect(x, y, w, h);
    // no table: the detail pieces looked bad; the shoulders sink into the dark instead
    const sink = ctx.createLinearGradient(0, y + h - 150, 0, y + h); sink.addColorStop(0, 'rgba(7,7,7,0)'); sink.addColorStop(0.8, 'rgba(7,7,7,0.96)'); sink.addColorStop(1, 'rgba(7,7,7,1)'); ctx.fillStyle = sink; ctx.fillRect(x, y + h - 150, w, 150);
  }, 3, PAPER);
}

function interviewState(who) {
  if (!state.interview[who]) state.interview[who] = { asked: [], cur: null, at: 0, picking: false, pickAt: 0, page: 0, reaction: null, caught: false };
  return state.interview[who];
}
// The questions of one interview, each with what is said back (sometimes more than one thing).
// `i` is the line of the first answer.
function exchanges(who) {
  const out = [];
  C.interrogatoris[who].linies.forEach((l, i) => {
    if (l.q) out.push({ q: l.q, parts: [] });
    else if (out.length && (l.a || (l.nota && l.prova))) out[out.length - 1].parts.push({ ...l, i });
  });
  return out.filter(e => e.parts.length).map(e => ({ ...e, i: e.parts[0].i }));
}
// The lies of the case: an answer, and the evidence that breaks it (case data, `mentides`)
const liesOf = who => (C.mentides && C.mentides[who]) || [];
// The answer you can put evidence against: the one on screen, or the first you have heard
function breakable(who) {
  const S = interviewState(who);
  if (S.caught && !S.broken) return null; // a game saved before there could be two lies
  const heard = exchanges(who).filter(e => S.asked.includes(e.i)).flatMap(e => e.parts.map(p => ({ e, p })))
    .filter(x => liesOf(who).some(m => m.prova === x.p.prova && !(S.broken || []).includes(m.prova)));
  return heard.find(x => x.e.i === S.cur) || heard[0] || null;
}

function confront(who, id) {
  const S = interviewState(who), target = breakable(who);
  S.picking = false; S.at = state.t;
  if (!target) return;
  const mine = liesOf(who).filter(m => m.prova === target.p.prova);
  const m = mine.find(m => m.trenca.some(t => expand(id).has(t)));
  S.cur = target.e.i; S.part = target.e.parts.findIndex(p => p.i === target.p.i);
  if (m) {
    S.caught = true; (S.broken || (S.broken = [])).push(m.prova); S.shut = m.tancat;
    S.reaction = m.reaccio;
    const statement = interrogCard(who, target.p.i);
    if (!onBoard(statement)) addCard(statement);
    onBoard(statement).analysed = true;
    delete onBoard(statement).trashed;
    const conn = C.connexions.find(c => c.id === m.conn);
    const via = viasOf(conn).find(v => v.peces.some(s => s.alt.includes(m.prova))) || viasOf(conn)[0], old = state.deds[conn.id];
    if (!old) {
      const was = onBoard(id).filed;
      addHyp(conn.hipotesi, true);
      prove(conn, via, [statement, id], conn.hipotesi);
      if (!was) delete onBoard(id).filed; // what you showed stays on the board: other hypotheses want it
      toast('L\'has enxampat: la seva declaració no s\'aguanta. Tens una deducció nova al tauler.', 'good');
    } else if (!old.def.text.includes(via.text || conn.text)) { // already proven the other way: this one adds to it
      old.def.text += ' ' + (via.text || conn.text);
      old.pieces.push(...[statement, id].filter(p => !old.pieces.includes(p) && !expand(p).has(conn.id)));
      const sc = onBoard(statement); if (!sc.filed) sc.filed = { at: state.t, into: conn.id };
      toast('L\'has enxampat. La contradicció s\'afegeix a la deducció que ja tenies.', 'good');
    }
  } else {
    S.reaction = mine.map(m => m.no && m.no[id]).find(Boolean) || '«I això què té a veure amb mi?»';
    state.wrong++; pay(tune.wrong_attempt_min, 'prova que no diu res'); sfx.wrong();
  }
}

function drawInterrog(who) {
  const I = C.interrogatoris[who], S = interviewState(who), list = exchanges(who), lie = breakable(who);
  const w = 1000, h = 640, x = (W - w) / 2, y = (H - h) / 2;
  sheet(x, y, w, h, true);
  text(`INTERROGATORI · ${I.nom.toUpperCase()}`, x + 24, y + 28, 17, PAPER, 'left', DISPLAY);
  text('Comissaria · sala 2', x + w - 24, y + 28, 12, GREY, 'right', MONO);
  const cur = list.find(e => e.i === S.cur), part = cur && (cur.parts[S.part || 0] || cur.parts[0]);
  const mood = S.caught ? 'caught' : lie && S.cur === lie.e.i ? 'nervous' : 'calm';
  drawPortrait(x + 24, y + 50, 360, 566, who, mood);
  const rx = x + 408, rw = 568;

  if (S.picking) {
    text('Quina prova li poses davant?', rx, y + 66, 19, PAPER, 'left', SERIF, 'bold');
    text(`Surten les fitxes que ja has llegit. Si la prova no diu res, perds ${tune.wrong_attempt_min} min.`, rx, y + 88, 14, GREY, 'left', SANS);
    const order = { foto: 0, deduccio: 1, registre: 2, laboratori: 3, objecte: 4, document: 5, missatge: 6 };
    const options = state.cards.filter(c => c.analysed && !c.trashed && def(c.id).tipus in order).sort((a, b) => order[def(a.id).tipus] - order[def(b.id).tipus]);
    const PER = 26, pages = Math.max(1, Math.ceil(options.length / PER));
    if (pages > 1) btn(rx + 170, y + h - 56, 220, 34, `Més fitxes (${S.page + 1}/${pages})`, () => { S.page = (S.page + 1) % pages; }, INK, PAPER, false, 11.5);
    options.slice(S.page * PER, (S.page + 1) * PER).forEach((c, i) => {
      const ox = rx + (i % 2) * 286, oy = y + 106 + Math.floor(i / 2) * 34;
      chip(ox, oy, 278, c.id);
      zones.length -= 1; zone({ x: ox, y: oy, w: 278, h: 28, click: () => { if (state.t - S.pickAt > 0.3) confront(who, c.id); } });
    });
    if (!options.length) text('Encara no has llegit cap prova.', rx, y + 130, 15, GREY, 'left', SANS);
    btn(rx, y + h - 56, 150, 34, 'Enrere', () => { S.picking = false; }, INK, PAPER, false, 12);
  } else {
    // what is being said
    paperBox(rx, y + 50, rw, 232, { drop: 8, amp: 2.5 });
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(rx + 3, y + 120); ctx.lineTo(rx - 22, y + 158); ctx.lineTo(rx + 3, y + 154); ctx.fill();
    if (!cur) {
      const L = layoutRich(`${I.qui} seu a l'altra banda de la taula i espera. Cada pregunta costa ${tune.question_min} min i ${tune.question_points} punts: pregunta només el que necessitis.`, rw - 48, 17, SERIF, 'italic');
      drawRich(L, rx + 24, y + 80, 25, 17, MUTED, SERIF, null, 99, 'italic');
    } else {
      const q = layoutRich(S.reaction ? 'Li poses la prova davant.' : cur.q, rw - 48, 14, SERIF, 'italic');
      drawRich(q, rx + 24, y + 66, 19, 14, MUTED, SERIF, null, 99, 'italic');
      const said = S.reaction || part.nota || `«${part.rich || part.a}»`;
      const A = layoutRich(said, rw - 48, 20, SANS, 'bold'), ay = y + 76 + q.length * 19;
      const shown = (state.t - S.at) * tune.type_cps / 52; // lines revealed so far
      const done = shown >= A.length;
      ctx.save(); ctx.beginPath();
      A.forEach((_, i) => { const f = clamp(shown - i, 0, 1); if (f > 0) ctx.rect(rx + 20, ay + i * 26, (rw - 36) * f, 26); });
      ctx.clip();
      drawRich(A, rx + 24, ay, 26, 20, INK, SANS, done && !S.reaction ? (part.prova || interrogId(who, part.i)) : null, 99, 'bold');
      ctx.restore();
      if (done && !S.reaction) {
        const id = part.prova || interrogId(who, part.i);
        if (onBoard(id)) pinnedTag(rx + 24, y + 244, id);
        else btn(rx + 24, y + 238, 250, 32, 'Clava la declaració al tauler', () => sendToBoard(interrogCard(who, part.i)), INK, PAPER, false, 10.5);
        if (part.rich) interrogCard(who, part.i); // its underlined data can be noted from here
        const n = cur.parts.length;
        if (n > 1) btn(rx + rw - 174, y + 238, 150, 32, `Segueix ${(S.part || 0) + 1}/${n} ▸`, () => { S.part = ((S.part || 0) + 1) % n; S.at = state.t; sfx.click(); }, RED, '#ffffff', false, 11.5);
      }
    }
    // the questions
    let yy = y + 300;
    list.forEach(e => {
      const asked = S.asked.includes(e.i);
      btn(rx, yy, rw, 40, '', () => { S.cur = e.i; S.part = 0; S.reaction = null; S.at = asked ? -99 : state.t; if (!asked) { S.asked.push(e.i); state.questions++; pay(tune.question_min, 'pregunta'); } sfx.click(); },
        e.i === S.cur ? PAPER : asked ? SOOT : INK, INK);
      const ink = e.i === S.cur ? INK : asked ? GREY : PAPER;
      text(e.q, rx + 16, yy + 21, 15.5, ink, 'left', SERIF, 'bold');
      if (asked) checkMark(rx + rw - 26, yy + 13, 13, ink);
      else text(`+${tune.question_min} min`, rx + rw - 14, yy + 21, 12.5, GREY, 'right', MONO);   // the price, before you ask
      yy += 46;
    });
    if (lie) btn(rx, yy + 6, rw, 40, 'Ensenya-li una prova que ho desmenteixi', () => { S.picking = true; S.pickAt = state.t; S.page = 0; sfx.click(); }, RED, '#ffffff', false, 13);
    else if (S.caught) { text(S.shut || `${I.qui} ha demanat un advocat. El que ja ha dit continua valent.`, rx, yy + 22, 15, PAPER, 'left', SANS, 'bold'); text("La contradicció ja és al tauler, entre les deduccions.", rx, yy + 46, 15, GREY, 'left', SANS, 'bold'); }
  }
  closeBtn(x + w - 116, y + h - 54);
}

// ================================================================================
// 4. The lab: hold the fragment against three samples and say which one it came from
// ================================================================================
// Headlight outlines, designed on 200x100. The middle one is the C-HR the case is about.
const LAMP_SHAPES = [
  { pts: [[14, 22], [160, 18], [188, 40], [184, 74], [40, 82], [12, 58]], lines: 'rings' },
  { pts: [[8, 62], [52, 38], [128, 24], [194, 6], [172, 46], [132, 72], [60, 84], [22, 80]], lines: 'twin' },
  { pts: [[12, 30], [188, 34], [150, 62], [118, 58], [96, 82], [30, 70]], lines: 'single' },
];
const LAMP_ANSWER = 1;

function lampPath(S, x, y, k) { ctx.beginPath(); S.pts.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); ctx.closePath(); }
function drawLamp(S, x, y, k) {
  if (DEPTH) { ctx.save(); ctx.translate(6 * k, 8 * k); lampPath(S, x, y, k); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill(); ctx.restore(); }
  lampPath(S, x, y, k); ctx.fillStyle = '#3b3a38'; ctx.fill();
  ctx.save(); lampPath(S, x, y, k); ctx.clip();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3 * k;
  if (S.lines === 'twin') for (const off of [0, 14]) { ctx.beginPath(); ctx.moveTo(x + 20 * k, y + (68 + off) * k); ctx.quadraticCurveTo(x + 110 * k, y + (30 + off) * k, x + 196 * k, y + (6 + off) * k); ctx.stroke(); }
  else if (S.lines === 'rings') for (const cx of [62, 128]) { ctx.beginPath(); ctx.ellipse(x + cx * k, y + 50 * k, 20 * k, 20 * k, 0, 0, 7); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x + 10 * k, y + 46 * k); ctx.lineTo(x + 190 * k, y + 44 * k); ctx.stroke(); }
  if (DEPTH) { // a domed lens: lit from the upper left, with one glint
    const dome = ctx.createLinearGradient(x + 30 * k, y, x + 130 * k, y + 100 * k);
    dome.addColorStop(0, 'rgba(255,255,255,0.38)'); dome.addColorStop(0.45, 'rgba(255,255,255,0)'); dome.addColorStop(1, 'rgba(0,0,0,0.7)');
    ctx.fillStyle = dome; ctx.fillRect(x, y, 200 * k, 100 * k);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x + 70 * k, y + 36 * k, 34 * k, 5 * k, -0.16, 0, 7); ctx.fill();
  }
  ctx.restore();
  lampPath(S, x, y, k); ctx.strokeStyle = GREY; ctx.lineWidth = 2.5; ctx.stroke();
}
// The recovered shard: the swept tail of the C-HR lamp, with a jagged break on its left side
function drawShard(x, y, k) {
  ctx.save(); ctx.beginPath();
  [[110, -10], [220, -10], [220, 90], [138, 90], [126, 62], [140, 52], [118, 40], [132, 30]].forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k));
  ctx.closePath(); ctx.clip(); drawLamp(LAMP_SHAPES[LAMP_ANSWER], x, y, k); ctx.restore();
}

// The first case's comparison: headlights. Other cases bring their own, one per sample (C.labProves).
const LAB_LAMPS = {
  pregunta: 'De quin far surt aquest fragment? Passa el ratolí per sobre per comparar-lo i fes clic al que encaixi.',
  safata: 'Fragment recollit al carril', etiqueta: 'FAR', resposta: LAMP_ANSWER, informe: 'ev_lab_restes',
  mostra: (i, x, y, k) => drawLamp(LAMP_SHAPES[i], x, y, k), fragment: (x, y, k) => drawShard(x, y, k),
};
// ---- The lab as a puzzle: the shard comes in pieces; put them back together in the right sample's frame ----
// Each sample is drawn on a 200x100 box, so any case's samples can be cut the same way.
const PZ_POLY = {
  tl: [[0, 0], [104, 0], [96, 24], [108, 50], [80, 58], [40, 44], [0, 52]],
  tr: [[104, 0], [200, 0], [200, 50], [170, 44], [150, 56], [108, 50], [96, 24]],
  bl: [[0, 52], [40, 44], [80, 58], [108, 50], [100, 74], [94, 100], [0, 100]],
  br: [[108, 50], [150, 56], [170, 44], [200, 50], [200, 100], [94, 100], [100, 74]],
};
const PZ_ORDER = ['br', 'tl', 'dec', 'bl', 'tr'], PZ_TURN = [-0.95, 0.8, 1.35, -0.5, 0.6], PZ_K = 1.4; // the tray order, how each lies at first, the scale
const PZ_FRAME = { y: 100 }, PZ_TRAY = { y: 262, h: 244 };
const pzMid = key => { const P = PZ_POLY[key === 'dec' ? 'tr' : key]; return [P.reduce((a, q) => a + q[0], 0) / P.length, P.reduce((a, q) => a + q[1], 0) / P.length]; };
function pzStart(sx, sy, L, answer) {
  const slot = i => [sx + 24 + (i + 0.5) * (892 / 5), sy + PZ_TRAY.y + PZ_TRAY.h / 2 + 8];
  L.pz = { sx, sy, p: PZ_ORDER.map((key, i) => ({ key, x: slot(i)[0], y: slot(i)[1], rot: PZ_TURN[i], on: false, home: slot(i), turn0: PZ_TURN[i] })) };
  if (L.solved) for (const q of L.pz.p) if (q.key !== 'dec') { const [cx, cy] = pzMid(q.key); q.on = true; q.rot = 0; q.x = sx + 24 + answer * 306 + cx * PZ_K; q.y = sy + PZ_FRAME.y + cy * PZ_K; } // a lab solved before the puzzle existed
}
function pzPiece(Q, p, ghost) {
  const [cx, cy] = pzMid(p.key), P = PZ_POLY[p.key === 'dec' ? 'tr' : p.key], k = PZ_K;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  if (DEPTH && !p.on) { ctx.save(); ctx.translate(5, 7); ctx.beginPath(); P.forEach(([a, b], j) => ctx[j ? 'lineTo' : 'moveTo']((a - cx) * k, (b - cy) * k)); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill(); ctx.restore(); }
  ctx.beginPath(); P.forEach(([a, b], j) => ctx[j ? 'lineTo' : 'moveTo']((a - cx) * k, (b - cy) * k)); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.fillStyle = '#3b3a38'; ctx.fillRect(-cx * k, -cy * k, 200 * k, 100 * k);
  Q.mostra(p.key === 'dec' ? (Q.resposta + 1) % 3 : Q.resposta, -cx * k, -cy * k, k); ctx.restore();
  ctx.beginPath(); P.forEach(([a, b], j) => ctx[j ? 'lineTo' : 'moveTo']((a - cx) * k, (b - cy) * k)); ctx.closePath(); // the samples drew their own paths meanwhile
  ctx.strokeStyle = ghost ? '#8b8882' : p.on ? 'rgba(244,242,236,0.35)' : PAPER; ctx.lineWidth = p.on ? 1 : 2; ctx.stroke();
  ctx.restore();
}
let labHeld = null;
window.labTurn = dy => { const L = state.overlay && state.overlay.kind === 'lab' && labState(); if (!L || !L.pz || L.solved) return; const p = labHeld || L.pz.p.slice().reverse().find(q => !q.on && Math.hypot(mouse.x - q.x, mouse.y - q.y) < 75); if (p) { p.rot += Math.sign(dy) * 0.26; sfx.click(); } };
const labState = () => { const s = state.overlay.sample; return C.labProves ? state.labs[s] || (state.labs[s] = { tried: [], solved: false }) : state.lab; };
function drawLab() {
  const sample = state.overlay.sample, Q = C.labProves ? C.labProves[sample] : LAB_LAMPS;
  const w = 940, h = 560, x = (W - w) / 2, y = (H - h) / 2;
  const L = labState();
  if (!L.pz || L.pz.sx !== x || L.pz.sy !== y) { const old = L.pz; pzStart(x, y, L, Q.resposta); if (old) L.pz.p.forEach((q, i) => { q.on = old.p[i].on; if (q.on) { q.rot = 0; const [cx, cy] = pzMid(q.key); q.x = x + 24 + Q.resposta * 306 + cx * PZ_K; q.y = y + PZ_FRAME.y + cy * PZ_K; } }); }
  const answer = Q.resposta, K = PZ_K;
  const say = s => { L.msg = s; L.msgT = state.t; };
  sheet(x, y, w, h, true);
  text('LABORATORI · POLICIA CIENTÍFICA', x + 24, y + 28, 17, PAPER, 'left', DISPLAY);
  text(L.solved ? 'Coincidència confirmada.' : Q.pregunta.replace(/ Passa el ratolí.*$/, ''), x + 24, y + 54, 15.5, PAPER, 'left', SERIF, 'bold');
  if (!L.solved) text('Arrossega els trossos al quadre que els correspongui; la roda del ratolí (o un clic) els gira.', x + 24, y + 74, 13.5, GREY, 'left', SANS);
  // the three samples, as frames
  const homeOf = (f, key) => { const [cx, cy] = pzMid(key); return [x + 24 + f * 306 + cx * K, y + PZ_FRAME.y + cy * K]; };
  for (let f = 0; f < 3; f++) {
    const fx = x + 24 + f * 306, fy = y + PZ_FRAME.y, tried = L.tried.includes(f), right = L.solved && f === answer;
    ctx.fillStyle = '#131313'; ctx.fillRect(fx, fy, 200 * K, 100 * K);
    ctx.save(); ctx.globalAlpha = tried ? 0.12 : right ? 0.9 : 0.3; Q.mostra(f, fx, fy, K); ctx.restore();
    ctx.save(); ctx.setLineDash(right ? [] : [7, 6]); ctx.strokeStyle = right ? RED : tried ? '#3b3a38' : '#77746e'; ctx.lineWidth = right ? 4 : 2; ctx.strokeRect(fx, fy, 200 * K, 100 * K); ctx.restore();
    text(`${Q.etiqueta} ${'ABC'[f]}`, fx, fy - 10, 13, tried ? GREY : PAPER, 'left', DISPLAY);
    if (tried) { crossMark(fx + 200 * K - 18, fy + 18, 9, GREY); text('No encaixa', fx + 200 * K - 34, fy - 10, 12.5, GREY, 'right', SANS, 'bold'); }
  }
  // the tray
  const ty = y + PZ_TRAY.y;
  ctx.fillStyle = SOOT; ctx.fillRect(x + 24, ty, w - 48, PZ_TRAY.h); ctx.strokeStyle = 'rgba(244,242,236,0.09)'; ctx.lineWidth = 1;
  for (let gx = x + 24; gx < x + w - 24; gx += 22) { ctx.beginPath(); ctx.moveTo(gx, ty); ctx.lineTo(gx, ty + PZ_TRAY.h); ctx.stroke(); }
  for (let gy = ty; gy < ty + PZ_TRAY.h; gy += 22) { ctx.beginPath(); ctx.moveTo(x + 24, gy); ctx.lineTo(x + w - 24, gy); ctx.stroke(); }
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(x + 24, ty, w - 48, PZ_TRAY.h);
  text(Q.safata, x + 40, ty + 22, 14, PAPER, 'left', SANS, 'bold');
  // the pieces: the placed ones first, then the tray's, the one being held on top
  const ordered = [...L.pz.p.filter(q => q.on), ...L.pz.p.filter(q => !q.on && q !== labHeld), ...(labHeld ? [labHeld] : [])];
  for (const p of ordered) {
    pzPiece(Q, p, L.solved && !p.on);
    if (p.on || L.solved) continue;
    const hov = Math.hypot(mouse.x - p.x, mouse.y - p.y) < 70 || p === labHeld;
    if (hov) { ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(0, 0, 74, 0, 7); ctx.stroke(); ctx.restore(); }
    const grab = (mx, my) => {
      if (!grab.held) { grab.held = true; grab.dx = mx - p.x; grab.dy = my - p.y; grab.moved = 0; labHeld = p; return; }
      const nx = clamp(mx - grab.dx, x + 40, x + w - 40), ny = clamp(my - grab.dy, y + 90, y + h - 40);
      grab.moved += Math.hypot(nx - p.x, ny - p.y); p.x = nx; p.y = ny;
    };
    grab.end = () => {
      labHeld = null;
      if (grab.moved < 6) { p.rot += 0.52; sfx.click(); return; } // a click turns it
      let rot = ((p.rot + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      for (let f = 0; f < 3; f++) {
        if (L.tried.includes(f)) continue;
        const [hx, hy] = homeOf(f, p.key);
        if (Math.hypot(p.x - hx, p.y - hy) > 48 || Math.abs(rot) > 0.42) continue;
        if (p.key !== 'dec' && f === answer) {
          p.on = true; p.x = hx; p.y = hy; p.rot = 0; sfx.click(); sfx.stamp();
          if (L.pz.p.filter(q => q.key !== 'dec').every(q => q.on)) { L.solved = true; sfx.proven(); sendToBoard(Q.informe); }
          return;
        }
        // it does not belong here: back to the tray, and it costs
        p.x = p.home[0]; p.y = p.home[1]; p.rot = p.turn0;
        if (p.key === 'dec') { if (!L.decoy) { L.decoy = true; state.wrong++; pay(tune.wrong_attempt_min, 'comparació fallida'); } say("Aquest tros no és d'aquest fragment: és d'una altra peça."); }
        else { L.tried.push(f); state.wrong++; pay(tune.wrong_attempt_min, 'comparació fallida'); say(`No encaixa amb ${Q.etiqueta.toLowerCase()} ${'ABC'[f]}.`); }
        sfx.wrong(); return;
      }
    };
    zone({ x: p.x - 70, y: p.y - 70, w: 140, h: 140, click: () => {}, scrub: grab });
  }
  if (L.solved) stampMark('ENCAIXA', x + 24 + answer * 306 + 100 * K, y + PZ_FRAME.y + 100 * K - 26, 20, -0.08);
  if (L.msg && !L.solved && state.t - L.msgT < 3.5) text(L.msg, x + w - 24, y + 28, 14, PAPER, 'right', SANS, 'bold');
  if (L.solved) btn(x + 24, y + h - 46, 240, 34, "Llegeix l'informe", () => openReader(Q.informe), RED, '#ffffff', false, 12);
  else text(`Cada error costa ${tune.wrong_attempt_min} min.`, x + 24, y + h - 26, 14, GREY, 'left', SANS);
  closeBtn(x + w - 116, y + h - 46);
}
