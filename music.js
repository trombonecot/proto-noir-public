// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a clean noir jazz bed make the one-shot feel like a finished game?
// Date: 2026-12-12
//
// Four CC0 noir-jazz recordings (see assets/provenance.yaml) play one after the other, each fading in and
// out, on every screen: the title, the board, interrogations, the torch search, the ending. A little lower
// during interrogations and the search, never off. A plain <audio> element, so it works from file://.
// It starts when the page opens. If the browser refuses sound before a click, it plays muted and the first
// click or key turns the sound on.
//   music.boot()    at page load
//   music.start()   first click or key (startAudio calls it)
//   music.mood(n)   'calm' | 'interview' | 'search' | 'end'  (how loud, set every step from the screen)
//   music.tick(dt)  every step: follows the mood, fades, mute, and moves on when a track ends
//   music.next()    the N key: the next track
const music = (() => {
  const TRACKS = [
    { file: 'assets/musica/moil.mp3',      title: 'Moil',           by: 'Ruskerdax' },
    { file: 'assets/musica/saloon.mp3',    title: 'Drunken Saloon', by: 'iamoneabe' },
    { file: 'assets/musica/passenger.mp3', title: 'Passenger',      by: 'Pro Sensory' },
    { file: 'assets/musica/bringiton.mp3', title: 'Bring It On',    by: 'Pro Sensory' },
  ];
  const LEVEL = { calm: 1, interview: 0.8, search: 0.65, end: 1 };
  const FADE = 3;                       // seconds of fade at each end of a track
  const el = new Audio(); el.preload = 'auto'; el.volume = 0;
  const saved = typeof settings !== 'undefined' ? settings.track : -1;
  let idx = saved >= 0 && saved < TRACKS.length ? saved : 0, only = idx === saved ? saved : -1, target = 1, level = 1, silent = false, booted = false;

  el.src = TRACKS[idx].file;
  const playIt = () => { const p = el.play(); if (p && p.catch) p.catch(() => {}); };
  function load(i, announce) {
    idx = (i + TRACKS.length) % TRACKS.length;
    el.src = TRACKS[idx].file; el.currentTime = 0; level = 0; playIt();
    if (announce && typeof toast === 'function') toast(`♪ ${TRACKS[idx].title} · ${TRACKS[idx].by}`, 'info');
  }
  el.addEventListener('ended', () => load(only >= 0 ? only : idx + 1, only < 0));
  document.addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); else playIt(); });

  return {
    boot() {
      if (booted) return; booted = true;
      const p = el.play(); if (p && p.catch) p.catch(() => { silent = true; el.muted = true; playIt(); });
    },
    start() { silent = false; if (el.paused) playIt(); },
    mood(name) { if (LEVEL[name] !== undefined) target = LEVEL[name]; },
    tick(dt) {
      level += (target - level) * Math.min(1, dt * 1.2);
      const d = el.duration, t = el.currentTime;
      const fade = !isFinite(d) ? 1 : Math.max(0, Math.min(1, t / (idx === 0 && t < FADE ? 0.5 : FADE), (d - t) / FADE));
      const on = settings.music;
      el.muted = silent || !on || (typeof muted !== 'undefined' && muted);
      el.volume = Math.max(0, Math.min(1, tune.music_volume * settings.musicVol * level * fade));
      if (el.paused && !document.hidden && el.readyState > 0 && !el.ended) playIt();
    },
    next() { only = -1; settings.track = -1; load(idx + 1, true); },
    /** The settings screen: -1 plays them all in order, 0.. loops that one track. */
    select(i) { only = i; if (i >= 0) load(i, false); },
    get tracks() { return TRACKS; },
    get track() { return TRACKS[idx]; },
    get playing() { return !el.paused; },
    get waiting() { return silent; },                // true until the first click or key lets the browser play sound
    get info() { return { vol: +el.volume.toFixed(3), t: +el.currentTime.toFixed(1), muted: el.muted, silent, err: el.error && el.error.code }; },
  };
})();
music.boot();
for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, () => music.start(), { capture: true });
