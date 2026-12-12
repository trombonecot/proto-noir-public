// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the interview feel like a duel when you read the answer sentence by sentence?
// Date: 2026-12-12
// The interview. Four ideas on top of the old question list, all driven by case data that both
// cases already have (`interrogatoris`, `mentides`):
//   1. every answer is read sentence by sentence: click one to press it (Insisteix) or to put a
//      piece of evidence against it (Presenta). A lie names its sentences in `mentides[..].frase`.
//   3. any card you have read can be dragged onto the suspect; each one gets a reaction in character.
//   5. a polygraph monitor: the line jumps while the suspect says a sentence that is a lie, but
//      some true sentences make it jump too.
//   10. the sergeant at the side comments, and gives a hint for the price of a hint.

// ---- State and data ------------------------------------------------------------------
function interviewState(who) {
  if (!state.interview[who]) state.interview[who] = { asked: [], cur: null, at: 0, picking: false, pickAt: 0, page: 0, reaction: null, caught: false };
  const S = state.interview[who];
  if (S.sel === undefined) { S.sel = null; S.target = null; S.rx = null; S.rkind = null; S.rlabel = null; S.advice = null; }
  return S;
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
// The lies of the case: an answer (`prova`), the sentence(s) of it that are false (`frase`: the
// first is the main one), and the evidence that breaks it (`trenca`).
const liesOf = who => (C.mentides && C.mentides[who]) || [];
const frasesOf = m => m.frase === undefined ? [0] : [].concat(m.frase);
function openLies(who, part) {
  const S = interviewState(who);
  return part && part.prova ? liesOf(who).filter(m => m.prova === part.prova && !(S.broken || []).includes(m.prova)) : [];
}
// every unbroken lie in what has been heard so far
function heardLies(who) {
  const S = interviewState(who);
  return exchanges(who).filter(e => S.asked.includes(e.i)).flatMap(e => e.parts.flatMap(p => openLies(who, p).map(m => ({ e, p, m }))));
}
const curPart = (who, S) => { const e = exchanges(who).find(e => e.i === S.cur); return e ? { e, p: e.parts[S.part || 0] || e.parts[0] } : null; };

// An answer cut into sentences, red data intact. The first opens the quote, the last closes it.
function splitSentences(src) {
  const out = []; let cur = '', depth = 0;
  for (let i = 0; i < src.length; i++) {
    if (src.startsWith('[[', i)) { depth++; cur += '[['; i++; continue; }
    if (src.startsWith(']]', i)) { depth = Math.max(0, depth - 1); cur += ']]'; i++; continue; }
    const ch = src[i]; cur += ch;
    if (!depth && /[.?!…]/.test(ch) && (i + 1 >= src.length || /\s/.test(src[i + 1]))) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  if (out.length) { out[0] = '«' + out[0]; out[out.length - 1] += '»'; }
  return out;
}
const partSentences = part => part.a || part.rich ? splitSentences(part.rich || part.a) : null; // a note ("demana un advocat") has none

// How much the polygraph jumps for a sentence: a lie most, its other sentences less, and some
// true sentences (numbers, data, money) a little too, so the line does not give it away alone.
function sentAmp(who, part, k, s) {
  for (const m of liesOf(who)) if (m.prova && m.prova === part.prova) { const f = frasesOf(m); if (f.includes(k)) return f[0] === k ? 0.92 : 0.68; }
  const hh = hashOf(`${who}:${part.i}:${k}`), sensitive = /\d|\[\[|diners|advocat|nit |cotxe|mort|pagar|devia/i.test(s);
  return sensitive ? 0.3 + (hh % 30) / 100 : 0.07 + (hh % 10) / 100;
}

// ---- What the suspects say back ------------------------------------------------------
const pickBy = (arr, key) => arr[hashOf(key) % arr.length];
const PRESS_LIE = [
  "(Es mou a la cadira.) «Ja ho he dit. No sé què més vol que li expliqui.»",
  "(Mira cap a la porta un segon.) «Per què insisteix en això? És el que va passar.»",
  "«Ho repeteixo? Doncs ho repeteixo: és així. Passem a una altra cosa.»",
];
const PRESS_TRUE = [
  "(Es recolza al respatller, tranquil.) «Ho repeteixo les vegades que calgui. És així.»",
  "«Això li ho puc explicar tantes vegades com vulgui.»",
  "(Aixeca les espatlles.) «No hi ha res més a afegir.»",
];
const WRONG_SENT = [
  "(Mira el que li ensenyes i nega amb el cap.) «Això no té res a veure amb el que acabo de dir. Miri-s'ho bé.»",
  "«Amb aquesta frase? No. Si té alguna cosa, busqui bé on posar-la.»",
];
const SHOWN_LIE = [
  "(Es queda quiet una estona. Se li mou una cella.) «No sé què vol que hi vegi.»",
  "(Aparta la vista de la fitxa massa de pressa.) «Això... no és res.»",
];
const SHOWN = {
  foto: ["«Una foto? Ho veig borrós, inspector. Pot ser qualsevol.»", "(Se la mira amb la mandíbula tensa.) «I què se suposa que hi he de veure?»", "«Cada dia es fan mil fotos. Això no demostra res.»"],
  registre: ["«Números i hores. Jo no m'hi fixo, en aquestes coses.»", "(Passa el dit per la llista.) «Això ho pot haver fet qualsevol.»", "«Aquest paper el podria haver escrit qualsevol, no?»"],
  missatge: ["«Això són coses privades. Té permís per llegir-ho?»", "(Fa una mitja rialla.) «Els missatges ja se sap: sempre sembla pitjor del que és.»", "«Si ho vaig escriure jo, no volia dir això.»"],
  document: ["«Paperassa. Se'n fa tanta... No ho recordo.»", "(Gira el full.) «Això ho vaig signar sense mirar, com tothom.»", "«Això és vell. No hi ha res que no pugui explicar.»"],
  objecte: ["«Una cosa així la té tothom a casa.»", "(Arrufa les celles.) «I què vol, que li digui que és meu? Pot ser de qualsevol.»", "«No l'havia vist mai. I si l'he vist, no me'n recordo.»"],
  laboratori: ["«Els papers del laboratori diuen el que els convé, ja se sap.»", "(Es mira el full sense llegir-lo.) «Tecnicismes. No hi entenc.»", "«Això demostra el que vostè vol que demostri.»"],
  deduccio: ["(Calla un moment.) «Ho ha lligat vostè tot sol? Té molta imaginació.»", "«Això són teories, inspector. Jo vull fets.»", "(Aguanta la mirada.) «I això ho té escrit en algun lloc, suposo.»"],
};
const reactionFor = (who, id) => { const t = (def(id) || {}).tipus, pool = SHOWN[t] || SHOWN.document; return pickBy(pool, who + id); };
const SORT = { foto: 0, deduccio: 1, registre: 2, laboratori: 3, objecte: 4, document: 5, missatge: 6 };
const KIND_OF = { foto: 'una foto', registre: 'un registre', missatge: 'un missatge', document: 'un document', objecte: 'un objecte', laboratori: "un informe de laboratori", deduccio: 'una deducció' };

function setReaction(S, text, amp, label, kind) {
  S.reaction = text; S.rx = { t: state.t, amp }; S.rlabel = label; S.rkind = kind; S.advice = null; S.picking = false; S.target = null;
}

// ---- Actions ---------------------------------------------------------------------------
function pressSentence(who, k) {
  const S = interviewState(who), cp = curPart(who, S); if (!cp) return;
  const sents = partSentences(cp.p), ms = openLies(who, cp.p).filter(m => frasesOf(m).includes(k));
  pay(tune.press_min, 'insistir');
  if (ms.length) setReaction(S, ms[0].insisteix || pickBy(PRESS_LIE, who + cp.p.i + k), frasesOf(ms[0])[0] === k ? 0.95 : 0.7, 'Hi insisteixes.', 'press-lie');
  else setReaction(S, pickBy(PRESS_TRUE, who + cp.p.i + k), Math.min(0.5, sentAmp(who, cp.p, k, sents[k])), 'Hi insisteixes.', 'press-true');
  S.sel = k; sfx.click();
}
function openPicker(who, k) { const S = interviewState(who); S.picking = true; S.target = k; S.pickAt = state.t; S.page = 0; sfx.click(); }

// A card put on the suspect with no sentence in mind: a reaction in character; a small clue if it
// is the one that breaks something he said.
function showCard(who, id) {
  const S = interviewState(who), hit = heardLies(who).find(x => x.m.trenca.some(t => expand(id).has(t)));
  pay(tune.press_min, 'ensenyar una fitxa');
  if (hit) { setReaction(S, hit.m.no && hit.m.no[id] || pickBy(SHOWN_LIE, who + id), 0.8, 'Li ensenyes una fitxa.', 'shown-hit'); toast("Ha reaccionat. Alguna frase seva no hi encaixa: presenta-la a la frase exacta.", 'info'); }
  else setReaction(S, reactionFor(who, id), 0.3, 'Li ensenyes una fitxa.', 'shown-miss');
  sfx.flip();
}

// A piece of evidence put against a sentence
function confront(who, id) {
  const S = interviewState(who), k = S.target, cp = curPart(who, S);
  if (k === null || k === undefined || !cp) { S.picking = false; S.target = null; return showCard(who, id); }
  const mine = openLies(who, cp.p), ex = expand(id), hit = mine.find(m => m.trenca.some(t => ex.has(t)));
  S.picking = false; S.target = null;
  if (hit && frasesOf(hit).includes(k)) return breakLie(who, S, cp.e, cp.p, hit, id);
  state.wrong++; pay(tune.wrong_attempt_min, 'prova que no diu res'); sfx.wrong();
  setReaction(S, hit ? pickBy(WRONG_SENT, who + id) : (mine.map(m => m.no && m.no[id]).find(Boolean) || reactionFor(who, id)), 0.5, 'Li poses la prova davant.', 'wrong');
}
function breakLie(who, S, e, part, m, id) {
  S.cur = e.i; S.part = e.parts.findIndex(p => p.i === part.i);
  S.caught = true; (S.broken || (S.broken = [])).push(m.prova); S.shut = m.tancat;
  setReaction(S, m.reaccio, 1, 'Li poses la prova davant.', 'caught');
  const statement = interrogCard(who, part.i);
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
    toast("L'has enxampat: la seva declaració no s'aguanta. Tens una deducció nova al tauler.", 'good');
  } else if (!old.def.text.includes(via.text || conn.text)) { // already proven the other way: this one adds to it
    old.def.text += ' ' + (via.text || conn.text);
    old.pieces.push(...[statement, id].filter(p => !old.pieces.includes(p) && !expand(p).has(conn.id)));
    const sc = onBoard(statement); if (!sc.filed) sc.filed = { at: state.t, into: conn.id };
    toast("L'has enxampat. La contradicció s'afegeix a la deducció que ja tenies.", 'good');
  }
}

// ---- The sergeant -------------------------------------------------------------------
function adviceFor(who) {
  const S = interviewState(who), heard = heardLies(who), x = heard.find(x => x.e.i === S.cur) || heard[0];
  if (x) {
    const sents = partSentences(x.p) || [''], k = frasesOf(x.m)[0], d = x.m.trenca.map(t => (def(t) || {}).tipus).find(t => KIND_OF[t]);
    const where = x.e.i === S.cur ? 'Aquesta resposta' : `La resposta a «${x.e.q}»`;
    return `${where}: ${sents.length > 1 ? `la frase ${k + 1} no me la crec.` : 'no me la crec.'} Busca ${d ? KIND_OF[d] : 'alguna prova'} entre el que has llegit i presenta-li.`;
  }
  if (liesOf(who).some(m => !(S.broken || []).includes(m.prova))) return "Encara no ha dit el que importa. Segueix preguntant-li.";
  return "Aquí ja no en trauràs res més. Torna al tauler.";
}
function askSergent(who) {
  const S = interviewState(who);
  pay(tune.hint_min, 'consell de la sergent'); state.hintsUsed++;
  S.advice = adviceFor(who); sfx.note();
}
function sergentSays(who, ampNow) {
  const S = interviewState(who);
  if (S.advice) return S.advice;
  if (S.rkind === 'caught') return "Ja el tens. Que calli o que parli: la contradicció ja és al tauler.";
  if (S.rkind === 'wrong') return "No encaixa. Mira bé quina frase toques, i amb què.";
  if (S.rkind === 'shown-hit') return "La fitxa li ha pesat. Alguna cosa del que ha dit no hi encaixa.";
  if (S.rkind === 'shown-miss') return "Això no el mou. Prova amb una altra.";
  if (S.rkind === 'press-lie') return "Ha esquivat la mirada. Aquí hi ha alguna cosa.";
  if (S.rkind === 'press-true') return "Ho ha repetit sense dubtar. Potser no és per aquí.";
  if (!S.asked.length) return "Comença per on vulguis. Jo miraré les mans.";
  if (ampNow > 0.6) return "Has vist el monitor? Aquí s'ha disparat.";
  if (S.sel === null && !S.picking) return "Clica una frase per insistir-hi o per ensenyar-li una prova.";
  return "Pren-te el temps. Cada pregunta costa minuts.";
}

// ---- Drawing ---------------------------------------------------------------------------
// The monitor. `ampFn(u)` is how excited the suspect is at time u.
function drawPolygraph(x, y, w, h, ampFn) {
  const now = state.t, win = 5, avg = u => (ampFn(u) + ampFn(u - 0.12) + ampFn(u - 0.24) + ampFn(u - 0.36)) / 4, cur = avg(now);
  ctx.fillStyle = '#06100a'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#2b4a39'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, w - 2, h - 2); ctx.clip();
  ctx.strokeStyle = 'rgba(80,160,110,0.16)'; ctx.lineWidth = 1;
  const off = (now * 12) % 16;
  for (let gx = x + 16 - off; gx < x + w; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (let gy = y + h / 4; gy < y + h; gy += h / 4) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  const mid = y + h * 0.5, A = h * 0.34, mid2 = y + h * 0.86;
  ctx.lineJoin = 'round'; ctx.strokeStyle = cur > 0.55 ? '#ff6a5b' : '#7dd9a8'; ctx.lineWidth = 2; ctx.beginPath();
  for (let px = 0; px <= w; px += 2) {
    const u = now - win * (1 - px / w), a = avg(u), ph = (u * (1.1 + a * 1.3)) % 1;
    const beat = Math.exp(-(((ph - 0.2) / 0.025) ** 2)) - 0.28 * Math.exp(-(((ph - 0.27) / 0.04) ** 2)) + 0.14 * Math.exp(-(((ph - 0.55) / 0.09) ** 2));
    const v = beat * (0.3 + a * 1.05) + Math.sin(u * 17) * 0.025 + Math.sin(u * 53) * 0.2 * Math.max(0, a - 0.45) ** 1.2;
    px ? ctx.lineTo(x + px, mid - v * A) : ctx.moveTo(x + px, mid - v * A);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(125,217,168,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let px = 0; px <= w; px += 3) { const u = now - win * (1 - px / w), a = avg(u), v = Math.sin(u * 1.4 + Math.sin(u * 0.45)) * (0.1 + a * 0.16); px ? ctx.lineTo(x + px, mid2 - v * h) : ctx.moveTo(x + px, mid2 - v * h); }
  ctx.stroke(); ctx.restore();
  text('POLÍGRAF', x + 8, y + 10, 10, '#6fbf93', 'left', MONO);
  text(`${Math.round(68 + cur * 52)} BPM`, x + w - 8, y + 10, 11, cur > 0.55 ? '#ff6a5b' : '#7dd9a8', 'right', MONO);
}

function drawSergent(who, x, y, w, h, ampNow) {
  const S = interviewState(who);
  ctx.fillStyle = '#1a1714'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#6b6256'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  // her, small: shoulders and head in a ring, with the cap
  const ax = x + 34, ay = y + 34;
  ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, 24, 0, 7); ctx.clip();
  ctx.fillStyle = '#3d3934'; ctx.fillRect(ax - 24, ay - 24, 48, 48);
  ctx.fillStyle = '#6a655d'; ctx.beginPath(); ctx.ellipse(ax, ay + 26, 22, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9c4b8'; ctx.beginPath(); ctx.ellipse(ax, ay - 2, 9, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#242220'; ctx.fillRect(ax - 11, ay - 14, 22, 6); ctx.fillRect(ax - 7, ay - 19, 14, 6);
  ctx.restore(); ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax, ay, 24, 0, 7); ctx.stroke();
  text((C.sergent || 'LA SERGENT') + ' · AL MARGE', x + 68, y + 12, 10.5, '#ff6a5b', 'left', MONO);
  const L = layoutRich(sergentSays(who, ampNow), w - 82, 12.5, SANS, 'italic');
  drawRich(L, x + 68, y + 24, 15, 12.5, PAPER, SANS, null, 4, 'italic');
  const left = state.wrong >= 0 ? true : true;
  btn(x + w - 164, y + h - 24, 154, 18, `Demana consell · ${tune.hint_min} min`, () => askSergent(who), INK, PAPER, !left, 9.5);
}

function drawInterrog(who) {
  const I = C.interrogatoris[who], S = interviewState(who), list = exchanges(who);
  const w = 1000, h = 640, x = (W - w) / 2, y = (H - h) / 2, rx = x + 408, rw = 568, px = x + 24;
  sheet(x, y, w, h, true);
  text(`INTERROGATORI · ${I.nom.toUpperCase()}`, x + 24, y + 28, 17, PAPER, 'left', DISPLAY);
  text('Comissaria · sala 2', x + w - 24, y + 28, 12, GREY, 'right', MONO);
  const cur = list.find(e => e.i === S.cur), part = cur && (cur.parts[S.part || 0] || cur.parts[0]);
  const sents = part ? partSentences(part) : null;
  const sz0 = 19;

  // layout of the answer (also gives the polygraph its timing)
  const qLay = cur ? layoutRich(S.reaction ? S.rlabel || 'Li poses la prova davant.' : cur.q, rw - 48, 14, SERIF, 'italic') : null;
  const ay = y + 76 + (qLay ? qLay.length * 19 : 0), avail = y + 232 - ay;
  let sz = sz0, lh = 25, lay = null;
  if (sents && !S.reaction) {
    const build = s => sents.map(t => ({ t, L: layoutRich(t, rw - 60, s, SANS, 'bold') }));
    lay = build(sz); if (lay.reduce((a, b) => a + b.L.length * lh + 6, 0) > avail) { sz = 16.5; lh = 21; lay = build(sz); }
  }
  const amps = sents ? sents.map((t, k) => sentAmp(who, part, k, t)) : [], lens = lay ? lay.map(a => a.L.length) : sents ? sents.map(() => 1) : [];
  const starts = []; lens.reduce((a, n) => (starts.push(a), a + n), 0);
  const ampFn = u => {
    let a = 0.06;
    if (sents && S.at >= 0) { const pos = (u - S.at) * tune.type_cps / 52; if (pos >= 0) for (let k = amps.length - 1; k >= 0; k--) if (pos >= starts[k] && pos < starts[k] + lens[k] + 1) { a = amps[k]; break; } }
    if (S.rx && u >= S.rx.t) { const d = u - S.rx.t; a = Math.max(a * Math.exp(-d), S.rx.amp * Math.exp(-d / 1.8)); }
    return a;
  };
  const ampNow = (ampFn(state.t) + ampFn(state.t - 0.12) + ampFn(state.t - 0.24)) / 3;
  const mood = S.caught ? 'caught' : ampNow > 0.5 ? 'nervous' : 'calm';

  // left: the suspect, the monitor, the sergeant
  drawPortrait(px, y + 50, 360, 382, who, mood);
  if (S.picking || (state.drag && state.drag.moved && state.drag.from === 'tray')) {
    ctx.save(); ctx.strokeStyle = state.drag && state.drag.moved ? RED : PAPER; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.strokeRect(px + 8, y + 58, 344, 366); ctx.setLineDash([]); ctx.restore();
    text('DEIXA-HI LA FITXA', px + 180, y + 410, 12, state.drag && state.drag.moved ? '#ff6a5b' : PAPER, 'center', MONO);
    zone({ x: px, y: y + 50, w: 360, h: 382, drop: id => { if (state.t - S.pickAt > 0.1) confront(who, id); } });
  }
  drawPolygraph(px, y + 438, 360, 68, ampFn);
  drawSergent(who, px, y + 512, 360, 104, ampNow);

  if (S.picking) {
    const k = S.target, tgt = k !== null && k !== undefined && sents ? plain(sents[k] || '') : null;
    text(tgt ? 'Quina prova li poses a aquesta frase?' : 'Quina fitxa li ensenyes?', rx, y + 66, 19, PAPER, 'left', SERIF, 'bold');
    if (tgt) text(tgt.length > 78 ? tgt.slice(0, 76) + '…' : tgt, rx, y + 88, 14, GREY, 'left', SERIF, 'italic');
    text(`Arrossega una fitxa fins al retrat, o fes-hi clic. Si no diu res, perds ${tune.wrong_attempt_min} min.`, rx, y + (tgt ? 108 : 88), 13, GREY, 'left', SANS);
    const options = state.cards.filter(c => c.analysed && !c.trashed && def(c.id).tipus in SORT).sort((a, b) => SORT[def(a.id).tipus] - SORT[def(b.id).tipus]);
    const PER = 22, pages = Math.max(1, Math.ceil(options.length / PER)), top = y + (tgt ? 126 : 108);
    if (pages > 1) btn(rx + 170, y + h - 56, 220, 34, `Més fitxes (${S.page + 1}/${pages})`, () => { S.page = (S.page + 1) % pages; }, INK, PAPER, false, 11.5);
    options.slice(S.page * PER, (S.page + 1) * PER).forEach((c, i) => {
      const ox = rx + (i % 2) * 286, oy = top + Math.floor(i / 2) * 34;
      chip(ox, oy, 278, c.id);
      zones.length -= 1; zone({ x: ox, y: oy, w: 278, h: 28, drag: c.id, dragFrom: 'tray', hover: 'card:' + c.id, click: () => { if (state.t - S.pickAt > 0.3) confront(who, c.id); } });
    });
    if (!options.length) text('Encara no has llegit cap fitxa.', rx, top + 20, 15, GREY, 'left', SANS);
    btn(rx, y + h - 56, 150, 34, 'Enrere', () => { S.picking = false; S.target = null; }, INK, PAPER, false, 12);
  } else {
    // what is being said
    paperBox(rx, y + 50, rw, 232, { drop: 8, amp: 2.5 });
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(rx + 3, y + 120); ctx.lineTo(rx - 22, y + 158); ctx.lineTo(rx + 3, y + 154); ctx.fill();
    const base = S.reaction ? S.rx.t : S.at;
    if (!cur && !S.reaction) {
      const L = layoutRich(`${I.qui} seu a l'altra banda de la taula i espera. Cada pregunta costa ${tune.question_min} min: pregunta només el que necessitis.`, rw - 48, 17, SERIF, 'italic');
      drawRich(L, rx + 24, y + 80, 25, 17, MUTED, SERIF, null, 99, 'italic');
    } else {
      const ql = qLay || layoutRich(S.rlabel || 'Li ensenyes una fitxa.', rw - 48, 14, SERIF, 'italic');
      drawRich(ql, rx + 24, y + 66, 19, 14, MUTED, SERIF, null, 99, 'italic');
      const top = y + 76 + ql.length * 19;
      const total = S.reaction ? 0 : lay ? lay.reduce((a, b) => a + b.L.length, 0) : 0;
      let done;
      if (S.reaction || !lay) { // a reaction, or a note: one block of text
        const A = layoutRich(S.reaction || (part && part.nota) || '', rw - 48, 20, SANS, 'bold');
        const shown = (state.t - base) * tune.type_cps / 52; done = shown >= A.length;
        ctx.save(); ctx.beginPath(); A.forEach((_, i) => { const f = clamp(shown - i, 0, 1); if (f > 0) ctx.rect(rx + 20, top + i * 26, (rw - 36) * f, 26); }); ctx.clip();
        drawRich(A, rx + 24, top, 26, 20, INK, SANS, null, 99, 'bold'); ctx.restore();
      } else { // the sentences: click one to press it or to put a piece of evidence against it
        const shown = (state.t - base) * tune.type_cps / 52; done = shown >= total;
        const id = part.prova || interrogId(who, part.i);
        let ly = top, off = 0;
        lay.forEach((it, k) => {
          const hgt = it.L.length * lh, sel = S.sel === k, hov = done && mouse.x >= rx + 14 && mouse.x <= rx + rw - 14 && mouse.y >= ly - 3 && mouse.y <= ly + hgt + 3;
          if (done) {
            if (sel) { ctx.fillStyle = 'rgba(211,20,10,0.13)'; ctx.fillRect(rx + 14, ly - 3, rw - 28, hgt + 6); ctx.fillStyle = RED; ctx.fillRect(rx + 14, ly - 3, 5, hgt + 6); }
            else if (hov) { ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(rx + 14, ly - 3, rw - 28, hgt + 6); }
            zone({ x: rx + 14, y: ly - 3, w: rw - 28, h: hgt + 6, click: () => { S.sel = S.sel === k ? null : k; sfx.click(); } });
          }
          ctx.save(); ctx.beginPath(); it.L.forEach((_, i) => { const f = clamp(shown - (off + i), 0, 1); if (f > 0) ctx.rect(rx + 20, ly + i * lh, (rw - 36) * f, lh); }); ctx.clip();
          drawRich(it.L, rx + 28, ly, lh, sz, INK, SANS, done ? id : null, 99, 'bold'); ctx.restore();
          ly += hgt + 6; off += it.L.length;
        });
      }
      if (done) {
        const by = y + 238;
        if (S.reaction) btn(rx + 24, by, 200, 32, 'Torna a la declaració', () => { S.reaction = null; S.sel = null; S.rlabel = null; sfx.click(); }, RED, '#ffffff', false, 11);
        else if (lay) {
          const id = part.prova || interrogId(who, part.i), n = cur.parts.length;
          if (S.sel !== null && S.sel !== undefined && lay[S.sel]) {
            btn(rx + 24, by, 128, 32, `Insisteix · ${tune.press_min} min`, () => pressSentence(who, S.sel), INK, PAPER, false, 10.5);
            btn(rx + 160, by, 128, 32, 'Presenta una prova', () => openPicker(who, S.sel), RED, '#ffffff', false, 10.5);
          } else text('Clica una frase per insistir-hi o presentar-hi una prova.', rx + 24, by + 17, 12, MUTED, 'left', SANS, 'bold');
          let rxx = rx + rw - 24;
          if (n > 1) { rxx -= 112; btn(rxx, by, 112, 32, `Segueix ${(S.part || 0) + 1}/${n} ▸`, () => { S.part = ((S.part || 0) + 1) % n; S.at = state.t; S.sel = null; S.rx = null; S.rkind = null; sfx.click(); }, INK, PAPER, false, 10.5); rxx -= 8; }
          if (onBoard(id)) pinnedTag(rxx - 92, by + 5, id); else btn(rxx - 124, by, 124, 32, 'Clava-ho al tauler', () => sendToBoard(interrogCard(who, part.i)), INK, PAPER, false, 10.5);
          if (part.rich) interrogCard(who, part.i); // its red data can be noted from here
        }
      }
    }
    // the questions
    let yy = y + 300;
    list.forEach(e => {
      const asked = S.asked.includes(e.i);
      btn(rx, yy, rw, 40, '', () => { S.cur = e.i; S.part = 0; S.reaction = null; S.rx = null; S.sel = null; S.rkind = null; S.rlabel = null; S.advice = null; S.at = asked ? -99 : state.t; if (!asked) { S.asked.push(e.i); state.questions++; pay(tune.question_min, 'pregunta'); } sfx.click(); },
        e.i === S.cur && !S.reaction ? PAPER : asked ? SOOT : INK, INK);
      const ink = e.i === S.cur && !S.reaction ? INK : asked ? GREY : PAPER;
      text(e.q, rx + 16, yy + 21, 15.5, ink, 'left', SERIF, 'bold');
      if (asked) checkMark(rx + rw - 26, yy + 13, 13, ink);
      else text(`+${tune.question_min} min`, rx + rw - 14, yy + 21, 12.5, GREY, 'right', MONO);   // the price, before you ask
      yy += 46;
    });
    btn(rx, yy + 6, rw, 40, 'Ensenya-li una fitxa del tauler', () => openPicker(who, null), INK, PAPER, false, 13);
    if (S.caught) text(S.shut || `${I.qui} ha demanat un advocat. El que ja ha dit continua valent.`, rx, yy + 66, 14, PAPER, 'left', SANS, 'bold');
  }
  closeBtn(x + w - 116, y + h - 54);
}
