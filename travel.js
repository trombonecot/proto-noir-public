// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-11
// Going from one place to another (map version) is one slow noir camera move: the map you were
// looking at opens up to fill the screen as the night closes in, a light crosses it along the real
// streets while the case clock runs, and as it gets near everything fades to black. Then the name of
// the place, and the place fades in. No words on the way. The trip costs case minutes, more the
// further it is. A click or a key skips it.
'use strict';

const PLACE_FADE_S = 1; // setting off from inside a place, it goes dark first

const travelFrom = () => state.at || 'comissaria'; // the case starts at the station
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = u => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); }; // no jolt at either end
const black = alpha => { if (alpha > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, alpha)})`; ctx.fillRect(0, 0, W, H); } };

/** The case minutes a trip takes, from how far apart the two places are on the map. */
function travelMin(from, to) {
  if (from === to) return 0;
  const a = spot(from).lluny, b = spot(to).lluny, far = Math.hypot(a[0] - b[0], a[1] - b[1]) / 100;
  return Math.round((tune.travel_base_min + far * tune.travel_min_per_100px) / 5) * 5;
}
/** The hours added to the case's reference time, for the driving the map version asks for. */
const travelAllowance = () => MAPA ? tune.travel_allow_hours : 0;

/** Sets off for a place: the clock is charged now, the trip plays, then you are there. */
function travelTo(key) {
  if (state.going) return;
  const from = travelFrom();
  if (from === key) return arrive(key);
  const min = travelMin(from, key), start = state.caseMin;
  const fromMap = state.tab === 'tools' && !state.inside && !state.overlay; // then the film grows out of that map
  state.caseMin = start + min;
  Object.assign(state, { overlay: null, drag: null, going: { from, key, t0: state.t, start, min, fromMap } });
  sfx.click();
}
function endTravel(skipped = true) {
  const key = state.going.key;
  travelSound(false, skipped ? 0.1 : 0.5);
  arrive(key); // clears state.going
  state.shownMin = state.caseMin;
  state.arrived = { key, t0: state.t, s: skipped ? 0.8 : tune.travel_arrive_s, title: !skipped };
  tone(62, 0.4, 'sine', 0.22, 0, -20); // the car door, far off
}

// ---- The sound of the drive: soft rain, an engine, a slow bass ---------------------------------
let driving = null;
function travelSound(on, release = 0.3) {
  if (!on) {
    if (!driving) return;
    const t = audio.ac.currentTime;
    driving.gain.gain.cancelScheduledValues(t); driving.gain.gain.setTargetAtTime(0.0001, t, release);
    for (const s of driving.sources) s.stop(t + release * 5);
    driving = null;
    return;
  }
  if (driving || !audio || muted) return;
  const ac = audio.ac, t = ac.currentTime, gain = ac.createGain(), sources = [];
  gain.gain.setValueAtTime(0.0001, t); gain.gain.setTargetAtTime(1, t, 0.9); gain.connect(audio.out);
  const wire = (source, type, freq, vol) => {
    const f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = type; f.frequency.value = freq; g.gain.value = vol;
    source.connect(f).connect(g).connect(gain); source.start(t); sources.push(source);
  };
  const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buffer.getChannelData(0);
  let s = 131; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 2147483647 * 2 - 1; }
  const rainNoise = ac.createBufferSource(); rainNoise.buffer = buffer; rainNoise.loop = true;
  wire(rainNoise, 'bandpass', 2200, 0.05);
  for (const hz of [43, 43.8]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; wire(o, 'lowpass', 105, 0.07); }
  [110, 130.8, 146.8, 155.6, 146.8, 130.8, 123.5, 110].forEach((hz, i) => { // a slow walk down the stairs
    const o = ac.createOscillator(), g = ac.createGain(), at = t + 0.9 + i * 1.3;
    o.type = 'triangle'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.18, at + 0.08); g.gain.exponentialRampToValueAtTime(0.001, at + 1.6);
    o.connect(g).connect(gain); o.start(at); o.stop(at + 1.7);
  });
  driving = { gain, sources };
}

// ---- What is seen ------------------------------------------------------------------------------
/** When each part of a trip happens, in seconds from setting off. The parts overlap, so the camera
 *  never stops: opening up, the light's way, the dark closing in as it gets near, the title. */
function travelTimes() {
  const open = tune.travel_zoom_s, leaves = open * 0.75, there = leaves + tune.travel_s;
  const dim = there - tune.travel_fade_s * 0.72, title = dim + tune.travel_fade_s;
  return { open, leaves, there, dim, title, end: title + tune.travel_title_s };
}

/** Drawn over everything. While a trip is on, nothing underneath can be clicked. */
function drawTravel() {
  const G = state.going;
  if (!G) { travelSound(false); return drawArrival(); }
  const e = state.t - G.t0, K = travelTimes();
  if (e >= K.end) { endTravel(false); return drawArrival(); }
  travelSound(scene === 'play' && e < K.title, 0.7);
  zones = [];
  zone({ x: 0, y: 0, w: W, h: H, skip: true, click: () => { if (state.t - G.t0 > 0.4) endTravel(); } });

  if (e >= K.title) { black(1); return placeTitle(G.key, smooth((e - K.title) / 1.6), (e - K.title) / tune.travel_title_s); }
  if (!G.fromMap && e < PLACE_FADE_S) return black(smooth(e / PLACE_FADE_S));
  black(G.fromMap ? smooth(e / (K.open * 0.6)) : 1); // the buttons and the list go; the map stays
  travelMap(G, e, K);
  travelCaptions(G, e, K);
  if (!G.fromMap) black(1 - smooth((e - PLACE_FADE_S) / 1.5));
  black(smooth((e - K.dim) / tune.travel_fade_s)); // slowly, from well before getting there
}
// the name of the place alone on the black, growing very slightly while a red rule opens under it
function placeTitle(key, alpha, along) {
  if (alpha <= 0) return;
  const P = spot(key), grow = 1 + 0.05 * along, rule = 150 * smooth(along * 1.4);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(grow, grow);
  ctx.globalAlpha = alpha;
  text(P.nom.toUpperCase(), 0, -20, 48, PAPER, 'center', DISPLAY);
  ctx.fillStyle = RED; ctx.fillRect(-rule / 2, 18, rule, 3);
  text(P.sub, 0, 52, 19, GREY, 'center', SANS, '700');
  text(fmtClock(state.caseMin), 0, 88, 15, '#77746e', 'center', SANS, '700');
  ctx.restore();
}
// the title goes, then the place comes up out of the black
function drawArrival() {
  const A = state.arrived;
  if (!A) return;
  const p = (state.t - A.t0) / A.s;
  if (p >= 1) { state.arrived = null; return; }
  black(1 - smooth((p - 0.25) / 0.75));
  if (A.title) placeTitle(A.key, 1 - smooth(p / 0.45), 1);
}

// the way between two places, by the real roads (assets/mapes.js has it for every pair)
function wayBetween(from, to) {
  const R = window.MAPS[CASE_ID].routes;
  const pts = R[`${from}|${to}`] || [...R[`${to}|${from}`]].reverse();
  const run = [0]; // how far along each point is
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = u => {
    const d = u * run[run.length - 1];
    let i = 1; while (i < pts.length - 1 && run[i] < d) i++;
    const f = clamp((d - run[i - 1]) / (run[i] - run[i - 1] || 1), 0, 1);
    return { x: lerp(pts[i - 1][0], pts[i][0], f), y: lerp(pts[i - 1][1], pts[i][1], f) };
  };
  const upTo = u => { const p = at(u); return [...pts.filter((_, i) => run[i] < u * run[run.length - 1]), [p.x, p.y]]; };
  return { pts, at, upTo };
}

// a small light crossing the dark map, the view drifting after it
function travelMap(G, e, K) {
  const spots = window.MAPS[CASE_ID].at, point = key => ({ x: spots[key][0], y: spots[key][1] });
  const a = point(G.from), b = point(G.key), way = wayBetween(G.from, G.key);
  const u = smooth((e - K.leaves) / (K.there - K.leaves)), car = way.at(u);
  const opened = G.fromMap ? smooth(e / K.open) : 1; // 0: as the map screen has it. 1: the whole screen
  const night = G.fromMap ? opened : 1;
  const shown = G.fromMap ? smooth((e - K.open * 0.3) / (K.open * 0.7)) : 1;

  // the camera: from the map screen, to the whole way, to close on the destination, and into it
  const framed = (x, y, k) => ({ k, x: clamp(W / 2 - x * k, W - 820 * k, 0), y: clamp(H / 2 - y * k, H - 560 * k, 0) });
  const blend = (p, q, w) => ({ k: lerp(p.k, q.k, w), x: lerp(p.x, q.x, w), y: lerp(p.y, q.y, w) });
  const sk = BH / 560, onScreen = { k: sk, x: BX + (BW - 820 * sk) / 2, y: BY };
  const xs = way.pts.map(p => p[0]), ys = way.pts.map(p => p[1]);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), foot = Math.max(...ys);
  const fit = clamp(Math.min(W * 0.62 / (right - left || 1), (H - 300) / (foot - top || 1)), W / 820 * 1.02, 2.8); // the whole way, as close as it goes
  const wide = framed((left + right) / 2, (top + foot) / 2, fit), near = framed((a.x + 3 * b.x) / 4, (a.y + 3 * b.y) / 4, Math.min(3.2, fit * 1.3));
  let cam = blend(blend(onScreen, wide, opened), near, smooth((e - K.open * 0.5) / (K.there - K.open * 0.5)));
  const dive = smooth((e - K.dim) / tune.travel_fade_s); // sinking a little into the destination as it darkens
  if (dive > 0) {
    const k = cam.k * Math.pow(1.55, dive), sx = lerp(cam.x + b.x * cam.k, W / 2, dive), sy = lerp(cam.y + b.y * cam.k, H / 2, dive);
    cam = { k, x: sx - b.x * k, y: sy - b.y * k };
  }
  // the light never leaves the picture: if the camera would lose it, or put it under the black bars, the camera moves after it
  const room = { l: 170, r: W - 170, t: 92 + 110, b: H - 92 - 110 }, frame = { l: BX, r: BX + BW, t: BY, b: BY + BH };
  const safe = {}; for (const k in room) safe[k] = lerp(frame[k], room[k], opened); // from the map's own frame to the room between the bars
  const seen = { x: cam.x + car.x * cam.k, y: cam.y + car.y * cam.k };
  cam.x += clamp(seen.x, safe.l, safe.r) - seen.x;
  cam.y += clamp(seen.y, safe.t, safe.b) - seen.y;
  G.light = [cam.x + car.x * cam.k, cam.y + car.y * cam.k]; // where the light is on the screen (the checks read it)
  const on = p => [cam.x + p.x * cam.k, cam.y + p.y * cam.k];

  // the frame of the map grows until there is no frame
  const vx = lerp(BX, 0, opened), vy = lerp(BY, 0, opened), vw = lerp(BW, W, opened), vh = lerp(BH, H, opened);
  ctx.save(); ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
  ctx.fillStyle = INK; ctx.fillRect(vx, vy, vw, vh);
  ctx.save(); ctx.translate(cam.x, cam.y); ctx.scale(cam.k, cam.k);
  drawLand(cam.k);
  ctx.globalAlpha = shown;
  const px = 1 / cam.k; // one pixel of the screen, in the map's own units
  ctx.lineCap = 'round';
  mapLine(way.pts, 2.4 * px, 'rgba(244,242,236,0.45)', [5 * px, 9 * px]);
  if (u > 0) { mapLine(way.upTo(u), 9 * px, 'rgba(5,5,5,0.7)'); mapLine(way.upTo(u), 5 * px, RED); }
  for (const [key, P, there] of [[G.from, a, false], [G.key, b, true]]) {
    ctx.fillStyle = there ? RED : PAPER; ctx.beginPath(); ctx.arc(P.x, P.y, 8 * px, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5 * px; ctx.stroke();
    ctx.save(); ctx.shadowColor = '#000000'; ctx.shadowBlur = 10; mapLabel(spot(key).nom.toUpperCase(), P.x, P.y + 27 * px, 17 * px, '#ffffff'); ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // the dark closes round the light
  const [sx, sy] = on(car);
  ctx.globalAlpha = night;
  const dim = ctx.createRadialGradient(sx, sy, 60, sx, sy, 620);
  dim.addColorStop(0, 'rgba(0,0,0,0)'); dim.addColorStop(0.45, 'rgba(0,0,0,0.45)'); dim.addColorStop(1, 'rgba(0,0,0,0.82)');
  ctx.fillStyle = dim; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = shown;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 46 + Math.sin(e * 1.7) * 4);
  glow.addColorStop(0, 'rgba(255,246,220,0.95)'); glow.addColorStop(0.2, 'rgba(255,246,220,0.4)'); glow.addColorStop(1, 'rgba(255,246,220,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 60, sy - 60, 120, 120);
  ctx.restore();
  ctx.globalAlpha = 1;
  if (night > 0) { rain(0, 0, W, H, 90, e * 0.5, 0.11 * night, 26); vignette(0.6 * night); }
  ctx.restore();

  if (opened < 1) {
    ctx.globalAlpha = 1 - opened; ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.strokeRect(vx, vy, vw, vh);
    ctx.globalAlpha = 1 - smooth(e / (K.open * 0.55)); // the pins of the map screen melt into small dots
    if (ctx.globalAlpha > 0.01) { const places = mapState(); drawThreads(places, ([x, y]) => on({ x, y })); for (const s of places) drawPin(s, ...on(s.P), s.key === state.at); drawMapName(); }
    ctx.globalAlpha = 1;
  }
}

// where you are going above, with the clock beside it
function travelCaptions(G, e, K) {
  const bars = smooth((e - (G.fromMap ? K.open * 0.45 : 0)) / (K.open * 0.8));
  ctx.fillStyle = '#030303'; ctx.fillRect(0, 0, W, 92 * bars); ctx.fillRect(0, H - 92 * bars, W, 92 * bars);
  const clockMin = G.start + G.min * smooth((e - K.leaves) / (K.there - K.leaves));
  ctx.globalAlpha = smooth((e - K.open * 0.9) / 1.4);
  text(`${spot(G.from).nom.toUpperCase()}  ▸`, 48, 32, 13, '#77746e', 'left', DISPLAY);
  text(spot(G.key).nom.toUpperCase(), 48, 60, 25, PAPER, 'left', DISPLAY);
  text(fmtClock(clockMin), W - 48, 40, 27, PAPER, 'right', DISPLAY);
  text(`+${fmtDur(G.min)} de camí`, W - 48, 68, 13, '#77746e', 'right', SANS, '700');
  ctx.globalAlpha = 1;
  ctx.globalAlpha = smooth((e - K.open - 1) / 1.5);
  text('Clica per saltar ▸', W - 48, H - 20, 12, '#55524d', 'right', SANS, '700');
  text('Mapa © OpenStreetMap', 48, H - 20, 11, '#55524d', 'left', SANS, '700');
  ctx.globalAlpha = 1;
}
