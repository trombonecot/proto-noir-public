// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// The case is kept in the browser, so reloading the page picks it up where it was.
// index.html calls restore() once at the start, then keepSaving().
'use strict';
const SAVE_KEY = CASE_ID === 'port' ? 'el-revolt-del-moli:port' : 'el-revolt-del-moli:partida'; // one save per case
const SAVE_VERSION = 1;   // raise it when an old save can no longer be read

function save() {
  if (!playing && solvedStars === null) return;   // nothing started yet
  // what is half-way under the mouse, and the little messages, are not worth keeping
  const kept = { ...state, drag: null, ptr: null, scrub: null, toasts: [], floaters: [] };
  const data = { v: SAVE_VERSION, scene: scene === 'pause' ? 'play' : scene, seed, playing, solvedStars, muted, state: kept };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data, (k, v) => v instanceof Set ? { __set: [...v] } : v)); }
  catch (e) { /* storage full or blocked: the game goes on, it just won't remember */ }
}

// true when a saved case was put back
function restore() {
  let d;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY), (k, v) => v && v.__set ? new Set(v.__set) : v); }
  catch (e) { return false; }
  if (!d || d.v !== SAVE_VERSION || !d.state) return false;
  const s = d.state;
  // a save made before the case changed may name cards or questions that are gone
  const exists = id => C.cards[id] || (s.gen && s.gen[id]) || (s.deds && s.deds[id]);
  if (!Array.isArray(s.cards) || !s.cards.every(c => exists(c.id)) || !s.hyps.every(h => hypDef(h))) return false;
  Object.assign(state, s);
  seed = d.seed; playing = d.playing; solvedStars = d.solvedStars; setMuted(d.muted);
  scene = d.scene;
  return true;
}

function keepSaving() {
  setInterval(save, 1000);
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
}

// ---- Starting over asks twice ---------------------------------------------------------------
let askedNewAt = -99;
const sureAboutNew = () => clock.now() - askedNewAt < 4;
function askNewCase() {
  if (!sureAboutNew()) { askedNewAt = clock.now(); return; }
  askedNewAt = -99; newCase(); save();
}
