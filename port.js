// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// «Nit al Port», the second case. It is played exactly like the first: this file turns the
// author's data (case-port.js) into the same shape as case.js. index.html calls buildPortCase()
// to make C. Its pictures are in port-art.js.
'use strict';

// hours, phone numbers and sums become data the player can note
const markData = s => String(s || '').replace(/\[|\]/g, '')
  .replace(/\b\d{3} \d{3} \d{3}\b|\b\d{1,3}(?:\.\d{3})*,\d{2} ?€|\b\d{1,2}:\d{2}\b/g, m => m.includes(':') ? `[[hora:${m}]]` : `[[dada:${m}]]`);
const prettyPlate = k => String(k).replace(/^(\d{4})([A-Z]+)$/, '$1 $2');

function fitxaCard(R, k) {
  const P = R.persones[k], r = R.registrePersones[k];
  const has = v => v && v !== '—';
  const vehicles = r.vehicles && r.vehicles.length ? r.vehicles.map(v => markData(v).replace(/\b\d{4} ?[A-Z]{3}\b/g, m => `[[matricula:${m}]]`)).join('; ') : 'cap';
  const priors = r.antecedents && r.antecedents.length ? r.antecedents.map(a => [has(a.data) && a.data, a.fet, has(a.estat) && `(${a.estat})`].filter(Boolean).join(' ')).join('; ') : 'cap';
  const camps = [
    ['EDAT', r.edat && `${r.edat} anys`], ['DNI', has(r.dni) ? r.dni : 'sense documentació'],
    ['ADREÇA', has(r.adreca) && r.adreca], ['ESTAT CIVIL', has(r.estatCivil) && r.estatCivil], ['PROFESSIÓ', has(r.professio) && r.professio],
    ['TELÈFON', P.tel && `[[dada:${P.tel}]]`], ['VEHICLES', vehicles], ['ANTECEDENTS', priors],
    ['NOTES', (r.fitxa || []).map(n => markData(n).replace(/\.?$/, '.')).join(' ')],
  ].filter(([, v]) => v);
  const text = [P.nom, ...camps.map(([label, v]) => `${label[0]}${label.slice(1).toLowerCase()}: ${v}`)].join(' · ');
  return { tipus: 'document', titol: `Fitxa policial · ${P.nom}`, text, camps, font: 'Fitxa policial' };
}

// ---- What the case adds so that it plays like the first one ----------------------------------
// A question appears when a card that makes it thinkable reaches the board. «Quan i on va morir»
// is the only one there at the start.
const PORT_APAREIX = {
  h_executor: ['ev_foto_executor', 'ev_cotxe_aparcat', 'ev_contracte_lloguer', 'ev_seat_sortidor', 'ev_foto_bar', 'fitxa:detingut'],
  h_trobada: ['ev_cotxe_gtr'],
  h_pagament: ['ev_empremtes_sobre'],
  h_avis: ['ev_trucada_cabina', 'ev_foto_cabina'],
  h_diners: ['ev_transferencies', 'ev_transf_2909', 'ev_transf_0610', 'ev_transf_1310', 'ev_cancelacio', 'ev_missatges_recuperats', 'ev_targeta_marc', 'ev_matricula_marc', 'ev_golf_2710', 'ev_golf_0311', 'ev_golf_1011'],
  h_numero: ['ev_ultima_trucada', 'ev_trucada_marc_roure', 'ev_trucada_roure_marc', 'ev_trucada_marc_roure_m', 'ev_trucada_roure_marc_m', 'ev_missatge_boch'],
  h_mentida: ['ev_decl_marc', 'ev_decl_marc_dijous', 'ev_decl_roure'],
  h_descartat: ['ev_decl_laia', 'ev_polissa', 'ev_tiquet_laia', 'ev_bmw_moll', 'ev_bmw_tornada', ...[0, 1, 2, 3].map(i => `gen:int:boch:${i}`), ...[0, 1, 2, 3, 4].map(i => `gen:int:laia:${i}`)],
  h_encarrec: ['f_pagament'],
  h_cas: 'o7',
};
// A question counts as answered once its main point is proven; more can still be added to it.
const PORT_PROU = {
  h_executor: ['f_roba', 'f_seat_moll'], h_trobada: ['f_trobada'], h_pagament: ['f_pagament'], h_avis: ['f_cadena'],
  h_numero: ['f_numero'], h_diners: ['f_deute'], h_mentida: ['f_contradiccio', 'f_mentida'], h_descartat: ['f_coartada'],
  h_encarrec: ['f_encarrec'], h_cas: ['f_cas'],
};
// What each objective opens, and which tools serve it.
const PORT_OBJECTIUS = {
  o1: { obre: ['cam:escena', 'intg:detingut', 'intg:laia'], eines: ['cerca:escena', 'rec:moll'],
    eines_buit: 'Llegeix les fitxes del tauler i clica les dades en vermell.' },
  o2: { obre: ['cam:benzinera', 'cam:drassana'], eines: ['fitxa:detingut', 'cerca:escena', 'rec:moll', 'mat:'],
    eines_buit: 'Busca dades en vermell a les fitxes: un lloc o una matrícula obren eines noves.' },
  o3: { obre: [], eines: ['cerca:benzinera', 'rec:benzinera', 'cerca:drassana', 'rec:drassana', 'mat:'],
    eines_buit: 'Els rebuts del detingut diuen on va ser aquella tarda: clica el nom del lloc.' },
  o4: { obre: ['intg:roure', 'lab'], eines: ['lab:ev_sobre', 'mat:5512', 'fitxa:roure', 'intg:roure'],
    eines_buit: "Els diners poden tenir empremtes: gira el sobre i envia'l al laboratori." },
  o5: { obre: ['telefon:victima', 'telefon:dona', 'cam:casino', 'intg:boch', 'intg:marc', 'xarxes'], eines: ['tel:', 'lab:ev_mobil_victima', 'intg:laia', 'intg:marc', 'cerca:casino', 'rec:casino', 'mat:2266', 'fitxa:marc', 'xar:marc'],
    eines_buit: 'Segueix els diners de la víctima: el seu mòbil, i el que expliqui la vídua.' },
  o6: { obre: ['esc:roure', 'esc:marc', 'esc:boch', 'esc:laia'], eines: ['esc:roure', 'esc:marc', 'fitxa:marc', 'fitxa:roure', 'intg:marc'],
    eines_buit: "Qui va pagar l'executor no treballava sol: el seu telèfon diu amb qui parlava." },
  o7: { obre: [], eines: [], eines_buit: 'Ja pots acusar. Les altres eines són per si vols lligar més caps.' },
};
// The author's hints, rewritten only where they name a screen this game does not have
const PORT_PISTES = {
  o1: ['Gira les fitxes del tauler i clica les dades en vermell.',
    "El rellotge et dona una hora. A «Eines», busca càmeres al moll i mira la gravació d'aquella hora; després prova «Quan i on va morir l'Àlex».",
    "Obre la gravació del moll de les 23 h i congela la imatge de les 23:41. A «Quan i on va morir l'Àlex», posa-hi el rellotge i la figura de la jaqueta fosca."],
  o3: ["Els rebuts del detingut diuen on va ser aquella tarda.",
    "Al rebut de benzina, clica el nom de la benzinera i busca-hi càmeres. Fixa't en qui hi ha al voltant del Seat («L'executor es va trobar amb algú»).",
    "Gravació de la benzinera de les 18 h: el cotxe del sortidor del costat. A «L'executor es va trobar amb algú», aquest cotxe i el rebut de benzina."],
  o5: ["La vídua parla d'unes sortides els dimarts. El mòbil de la víctima té els avisos del banc.",
    'Mira els pagaments dels dimarts: a qui van? Busca qui aparca al casino aquells dies i mira les seves xarxes («On anaven els diners de l\'Àlex»).',
    "Busca càmeres al casino, mira el dimarts 20/10 i consulta la matrícula del Golf. A les xarxes del titular hi ha una targeta del casino. A «On anaven els diners de l'Àlex», una ordre al casino i aquesta publicació."],
};
// What a deduction still needs, for the slots the author did not describe (one list per way in)
const PORT_FALTA = {
  f_sortidor: [['un paper que digui quin sortidor va fer servir', 'què va enregistrar la càmera en aquell sortidor']],
  f_sopar: [['un paper que digui on va sopar', 'què va enregistrar la càmera davant del bar']],
  f_cadena: [['la trucada des de la cabina', 'a qui van trucar just després']],
  f_numero: [['a qui pertany aquell número', 'on surt el número'], ['a qui pertany aquell número', 'una trucada amb aquell número']],
  f_tel_roure: [['a qui pertany aquell número', 'una trucada amb aquell número']],
  f_amant: [[], ['alguna cosa que els situï junts', 'què li escrivia aquell contacte']],
  f_golf: [['quin cotxe va al casino', 'de qui és aquell cotxe']],
  f_tall: [['els pagaments dels dimarts', "què en va fer l'Àlex"]],
  f_ultimatum: [["què s'havien escrit i després esborrat", 'de quins diners parlaven']],
  f_contradiccio: [['què diu ell sobre els diners', 'cap a on anaven de veritat'], ['què diu ell sobre els diners', "què li reclamava l'Àlex", 'de qui és el número']],
  f_albanes: [['què diu ell', 'alguna cosa que el lligui amb un albanès']],
  f_laia_tel: [['el registre de trucades de la vídua', 'què va passar just després del crim']],
  f_boch_tel: [['el registre de trucades del rival', 'què va passar just després del crim']],
};
// The answers that evidence can break, as with the first case's «A casa, dormint»
const PORT_MENTIDES = {
  marc: [
    { prova: 'ev_decl_marc_dijous', frase: [1], conn: 'f_mentida', trenca: ['ev_trucada_marc_roure_m', 'ev_trucada_roure_marc_m', 'ev_trucada_marc_roure', 'ev_trucada_roure_marc'],
      reaccio: '(Mira el paper i es queda blanc.) «Aquest número… No sé de qui és. Vull un advocat.»', tancat: 'Marc ha demanat un advocat. El que ja ha dit continua valent.' },
    { prova: 'ev_decl_marc_dijous', frase: [1], conn: 'f_mentida_alex', trenca: ['gen:int:marc:0', 'gen:int:marc:2'],
      reaccio: "(Triga a contestar.) «Era l'Àlex. Parlàvem cada dia, no hi he caigut.»", tancat: "Marc no vol dir res més d'aquell dia." },
    { prova: 'ev_decl_marc', frase: [0], conn: 'f_contradiccio', trenca: ['f_deute'],
      reaccio: '(Es passa la mà per la cara.) «Això era cosa entre ell i jo.»', tancat: 'Marc no vol dir res més dels diners.' },
  ],
  roure: [
    { prova: 'ev_decl_roure', frase: [0], conn: 'f_albanes', trenca: ['ev_contracte_lloguer', 'f_seat', 'f_seat_moll'],
      reaccio: '(Aparta el contracte amb dos dits.) «El meu advocat. Ara.»', tancat: 'Roure ha demanat el seu advocat. El que ja ha dit continua valent.' },
  ],
};
// The cameras: each recording is one hour, and each moment in it keeps one or two cards.
// `foto` names the frame port-art.js draws.
const moment = (t, card, foto) => ({ t, card, foto });
const recording1 = (id, hh, dia, label, ...events) => ({ id, hh, dia, label, events });
const PORT_CAMERES = [
  { lloc: 'escena', buscar: 'Buscar càmeres · moll', codi: 'CAM-03', nom: 'Moll de Sant Bertran', buit: 'moll', gravacions: [
    recording1('moll-22', '22', 'dj 12/11', 'Moll · dj 12/11 · 22 h', moment('22:14', 'ev_bmw_moll', 'moll-2214')),
    recording1('moll-23', '23', 'dj 12/11', 'Moll · dj 12/11 · 23 h', moment('23:06', 'ev_bmw_tornada', 'moll-2306'), moment('23:29', 'ev_victima_entra', 'moll-2329'), moment('23:41', ['ev_foto_executor', 'ev_cotxe_aparcat'], 'moll-2341')),
  ] },
  { lloc: 'benzinera', buscar: 'Buscar càmeres · benzinera', codi: 'CAM-07', nom: 'Benzinera Litoral ZF', buit: 'benzinera', gravacions: [
    recording1('benzinera-18', '18', 'dj 12/11', 'Benzinera · dj 12/11 · 18 h', moment('18:08', 'ev_seat_sortidor', 'benzinera-1808'), moment('18:11', 'ev_cotxe_gtr', 'benzinera-1811')),
  ] },
  { lloc: 'drassana', buscar: 'Buscar càmeres · Portal de la Pau', codi: 'CAM-05', nom: 'Portal de la Pau', buit: 'placa', gravacions: [
    recording1('drassana-21', '21', 'dj 12/11', 'Portal de la Pau · 21 h', moment('21:03', 'ev_foto_bar', 'placa-2103')),
    recording1('drassana-23', '23', 'dj 12/11', 'Portal de la Pau · 23 h', moment('23:52', 'ev_foto_cabina', 'placa-2352')),
  ] },
  { lloc: 'casino', buscar: 'Buscar càmeres · casino', codi: 'CAM-12', nom: 'Pàrquing del casino', buit: 'casino', gravacions: [
    recording1('casino-2010', '21', 'dt 20/10', 'Casino · dt 20/10 · 21 h', moment('21:08', ['ev_matricula_marc', 'ev_matricula_alex'], 'casino-2010')),
    recording1('casino-2710', '21', 'dt 27/10', 'Casino · dt 27/10 · 21 h', moment('21:10', 'ev_golf_2710', 'casino-2710')),
    recording1('casino-0311', '21', 'dt 03/11', 'Casino · dt 03/11 · 21 h', moment('21:06', 'ev_golf_0311', 'casino-0311')),
    recording1('casino-1011', '21', 'dt 10/11', 'Casino · dt 10/11 · 21 h', moment('21:12', 'ev_golf_1011', 'casino-1011')),
  ] },
];

// What happened, told once the case is closed (every line comes from the case's own texts)
const PORT_RELAT = [
  ['5 DE MAIG', "Marc es fa client del casino. Des d'aquell dia, una ordre del compte de l'Àlex li paga 1.500 € cada dimarts."],
  ["27 D'OCTUBRE", "L'Àlex cancel·la l'ordre."],
  ['5 DE NOVEMBRE', "Li reclama 38.000 €: «o divendres 13 ho sap tothom a l'empresa»."],
  ['DJ 12 · 09:12', 'Marc parla amb Joan Roure.'],
  ['DJ 12 · 18:12', "A la benzinera, Roure paga l'executor: 5.000 € en un sobre."],
  ['DJ 12 · 21:41', "Marc truca a l'Àlex per dir-li on es veuran."],
  ['DJ 12 · 23:47', "Al carreró del moll, el rellotge de l'Àlex s'atura."],
  ['DJ 12 · 23:52', "L'executor truca a Roure des de la cabina 93. Tres minuts després, Roure truca a Marc."],
];

// the number always shows; the name too, once that person is in the file
function wiretapWho(r) {
  const P = r.p && C.persones[r.p];
  if (!P) return r.amb || '';
  if (!P.tel) return known('persona:' + r.p) ? P.nom : r.amb || '';
  return known('persona:' + r.p) ? `${P.tel} (${P.nom.split(' ')[0]})` : P.tel;
}

// For each question, a few cards that look as if they belong and prove nothing about it
const PORT_SOROLL = {
  h_hora: ['ev_mobil_victima', 'ev_cartera', 'ev_bmw_moll', 'ev_rebut_restaurant'],
  h_executor: ['ev_sobre', 'ev_cotxe_gtr', 'ev_bmw_moll'],
  h_pagament: ['ev_sobre', 'ev_cotxe_gtr', 'ev_titular_roure'],
  h_trobada: ['ev_seat_sortidor', 'ev_cotxe_aparcat', 'ev_bmw_moll'],
  h_avis: ['ev_foto_bar', 'ev_rellotge', 'ev_ultima_trucada'],
  h_numero: ['fitxa:roure', 'fitxa:boch', 'fitxa:laia'],
  h_diners: ['ev_polissa', 'ev_prestec_banc', 'ev_sobre'],
  h_mentida: ['ev_decl_laia', 'ev_decl_boch', 'ev_ultima_trucada'],
  h_descartat: ['ev_decl_boch', 'ev_mobil_laia', 'fitxa:laia'],
  h_encarrec: ['ev_ultima_trucada', 'ev_empremtes_sobre', 'fitxa:boch'],
  h_cas: ['ev_polissa', 'ev_missatge_boch', 'ev_cotxe_gtr'],
};

function buildPortCase(R) {
  // the author's costs replace the first case's
  for (const k of Object.keys(CONFIG)) if (k.startsWith('port_')) CONFIG[k.slice(5)] = CONFIG[k];

  const cards = {};
  for (const [id, p] of Object.entries(R.proves)) cards[id] = { tipus: p.tipus, titol: p.titol, text: p.text, mostra: !!p.mostra, font: 'Expedient' };
  // what was on the ground and in the pockets keeps its picture
  const table = ['escena', 'efectes'].map(sk => R.esquemes[sk].zones.map(z => z.prova));
  table.forEach((ids, g) => ids.forEach(id => Object.assign(cards[id], { vinyeta: 'port:obj:' + id, font: g ? 'Del detingut' : 'Escena del crim' })));
  // and what a camera saw, its frame
  for (const cam of PORT_CAMERES) for (const r of cam.gravacions) for (const e of r.events) for (const id of [].concat(e.card)) {
    Object.assign(cards[id], { vinyeta: `port:frame:${e.foto}:${id}`, font: `${cam.codi} · ${cam.nom}` });
  }
  Object.assign(cards.ev_targeta_marc, { vinyeta: 'foto:post:targeta', font: 'Xarxes socials' });
  Object.assign(cards.ev_foto_congres, { vinyeta: 'foto:post:congres', font: 'Xarxes socials' });
  for (const k of Object.keys(R.persones)) if (R.registrePersones[k]) cards['fitxa:' + k] = fitxaCard(R, k);

  const matricules = {};
  for (const [k, m] of Object.entries(R.matricules)) {
    const id = m.prova || `gen:mat:${k}`;
    if (!cards[id]) cards[id] = { tipus: 'registre', titol: `Informe de titularitat · ${prettyPlate(k)}`, text: `${m.vehicle} · Titular: ${m.titular} · ${m.adreca}${m.extra ? ` · ${markData(m.extra)}` : ''}` };
    cards[id].font = 'DGT · consulta de matrícula';
    matricules[k] = id;
  }
  const laboratori = {};
  for (const [sample, r] of Object.entries(R.laboratori.resultats)) {
    const id = r.prova || `gen:lab:${sample}`;
    if (!cards[id]) cards[id] = { tipus: 'laboratori', titol: `Informe de laboratori · ${R.proves[sample].titol.toLowerCase()}`, text: markData(r.text) };
    cards[id].font = 'Laboratori · policia científica';
    laboratori[sample] = id;
  }

  const interrogatoris = {};
  for (const [k, I] of Object.entries(R.interrogatoris)) {
    const first = k === 'detingut' ? 'El detingut' : R.persones[k].nom.split(' ')[0];
    interrogatoris[k] = { qui: first, nom: R.persones[k].nom, requereix: I.requereix,
      linies: I.linies.map(l => l.qui === 'Inspectora' ? { q: l.text } : l.qui === 'Nota' ? { nota: l.text, prova: l.prova } : { a: l.text, prova: l.prova }) };
  }

  const telefons = {};
  for (const [k, t] of Object.entries(R.telefons)) telefons[k] = { ...t, clau: k, data: 'DV 13/11', fotos: [],
    fils: t.fils.map(f => ({ ...f, missatges: f.missatges.map(m => m.esborrats ? m : { ...m, text: markData(m.text) }) })) };

  // a line of a phone tap also counts as the whole log, where the case asks for the log
  const formaPart = {};
  for (const [who, E] of Object.entries(R.intervencions)) if (E.prova) E.registre.forEach((r, i) => { if (!r.prova) formaPart[`gen:int:${who}:${i}`] = E.prova; });

  const connexions = R.connexions.map(c => {
    const slots = (peces, way) => peces.map((s, i) => Array.isArray(s) ? { alt: s, falta: ((PORT_FALTA[c.id] || [])[way] || [])[i] || 'una altra peça' } : s);
    // every way in keeps the deduction's own title, text and extra pieces
    return c.vies ? { ...c, vies: c.vies.map((v, i) => ({ ...c, ...v, vies: undefined, peces: slots(v.peces, i) })) } : { ...c, peces: slots(c.peces, 0) };
  });
  const [correct, epilogue] = R.finals.correcte.text.split('[Epíleg]');

  return {
    id: 'port', dia: [2026, 10, 13],
    expedient: R.expedient, titol: R.titol, subtitol: R.subtitol,
    briefing: R.briefing, briefingBox: [36, 648],
    victima: { who: 'alex', label: 'À. FERRER' }, diari: 'EL DIARI DEL PORT',
    foto: { peu: 'MOLL DE SANT BERTRAN · BARCELONA', draw: (x, y, w, h) => portScreen(() => portFrame('moll'), x, y, w, h) },
    inicials: [...Object.keys(R.persones).filter(k => R.persones[k].inicial).map(k => 'persona:' + k), ...Object.keys(R.llocs).filter(k => R.llocs[k].inicial).map(k => 'lloc:' + k)],
    // two scenes, both on the table from the start: nothing to travel to
    inicialsTauler: [...table[0], ...table[1]],
    perPregunta: PORT_SOROLL, // too many cards for one board: one table per question (taula.js)
    grups: [
      { nom: "L'ESCENA DEL CRIM", desc: 'Carreró del moll', slot: 0, cards: table[0] },
      { nom: 'EL DETINGUT', desc: 'El que duia a sobre', slot: 5, cards: table[1] },
    ],
    persones: R.persones, llocs: R.llocs, cards, interrogatoris, mentides: PORT_MENTIDES,
    telefons, matricules, laboratori, formaPart,
    cameres: PORT_CAMERES.map(c => ({ ...c, draw: drawPortCamera })),
    // the bait questions of the original are left out: here every question has an answer
    hipotesis: R.hipotesis.filter(h => !h.esquer).map(h => ({ id: h.id, nom: h.nom, apareix: PORT_APAREIX[h.id], prou: PORT_PROU[h.id] })),
    connexions,
    objectius: R.objectius.map(o => ({ id: o.id, titol: o.titol, fet: o.fet, pistes: PORT_PISTES[o.id] || o.pistes, ...PORT_OBJECTIUS[o.id] })),
    acusacio: { ...R.acusacio, pregunta: 'Qui va encarregar el crim?' },
    finals: { ...R.finals, correcte: { ...R.finals.correcte, text: correct.trim(), epileg: (epilogue || '').trim() } },
    relat: PORT_RELAT,
    labProves: portLabs(laboratori),   // port-art.js
    cronoCorte: 6,                     // the night runs past midnight: before 06:00 is after 23:59 in the timeline
    vinyeta: drawPortVignette,         // port-art.js

    // The two things this case has and the first does not: phone taps and social profiles.
    // Both are read on the phone screen.
    eines() {
      const A = [];
      for (const who of Object.keys(R.intervencions)) if (known('persona:' + who)) A.push({ id: 'esc:' + who, icon: 'registre', label: `Intervenir el telèfon · ${R.persones[who].nom.split(' ')[0]}`, cost: tune.wiretap_min,
        locked: !state.opened.has('esc:' + who), lockKey: 'esc:' + who, run: () => { state.overlay = { kind: 'phone', tel: 'esc:' + who, t0: state.t }; } });
      if (state.opened.has('xarxes')) for (const [who, r] of Object.entries(R.registrePersones)) if (r.perfil && known('persona:' + who)) A.push({ id: 'xar:' + who, icon: 'foto', label: `Xarxes socials · ${R.persones[who].nom.split(' ')[0]}`, cost: tune.social_min,
        run: () => { state.overlay = { kind: 'phone', tel: 'xar:' + who, t0: state.t }; } });
      return A;
    },
    aparell(key) {
      const [kind, who] = key.split(':'), P = R.persones[who];
      if (kind === 'esc') return {
        clau: key, inici: 'trucades', capcalera: 'INTERVENCIÓ TELEFÒNICA', nom: `Escolta · ${P.nom.split(' ')[0]}`,
        desc: `Registre de l'operadora, amb ordre judicial. Línia ${P.tel}.`, ajuda: 'Toca una línia del registre per clavar-la al tauler.',
        titols: { trucades: 'Registre' }, carrega: 'Connectant…', passos: ['ordre judicial', 'operadora', 'registre'],
        fils: [], fotos: [], contactes: [],
        trucades: R.intervencions[who].registre.map((r, i) => ({ hora: r.hora, amb: wiretapWho(r), dir: r.tipus ? `${r.tipus} · ${r.dir}` : r.dir, durada: r.durada, prova: r.prova, id: `gen:int:${who}:${i}` })),
      };
      const pf = R.registrePersones[who].perfil;
      return {
        clau: key, inici: 'galeria', capcalera: 'XARXES SOCIALS', nom: pf.usuari, desc: `${pf.usuari} · ${pf.bio}`,
        ajuda: 'Obre una publicació i, si et serveix, clava-la al tauler.', titols: { galeria: pf.usuari }, galeria: 'Publicacions',
        carrega: 'Carregant el perfil…', passos: ['publicacions', 'fotos'],
        fils: [], trucades: [], contactes: [],
        fotos: pf.posts.map((p, i) => ({ data: p.data, foto: 'post:' + (p.prova === 'ev_targeta_marc' ? 'targeta' : p.foto + (p.foto === 'casino' ? ['', '2', '3'][pf.posts.slice(0, i).filter(q => q.foto === 'casino').length % 3] : '')), text: `${p.text} · ♥ ${p.likes}`, prova: p.prova, id: `gen:xar:${who}:${i}` })),
      };
    },
  };
}
