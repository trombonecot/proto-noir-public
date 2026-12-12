// PROTOTYPE - NOT FOR PRODUCTION
// Question: Can the player shape the sound (music on or off, which track, volumes) without leaving the game?
// Date: 2026-12-12
//
// The settings, for now only sound: music on/off, its volume and which track (or all in order), and
// the sound effects on/off with their volume. They are kept in the browser (localStorage) and apply at
// once. The screen opens from the title menu and from the pause screen.
const SETTINGS_KEY = 'el-revolt-del-moli:ajustos';
const settings = (() => {
  const d = { music: true, musicVol: 1, sfx: true, sfxVol: 1, track: -1 };    // track -1: all of them, in order
  try { Object.assign(d, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch (e) { /* a fresh browser */ }
  return d;
})();
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* private window */ } }

let cfgBack = 'title', cfgDrag = null, cfgDown = false, cfgSliders = [];
function openConfig(from) { cfgBack = from; cfgDrag = null; cfgDown = false; scene = 'config'; }
function closeConfig() { saveSettings(); cfgDown = false; if (cfgBack === 'pause') pauseDown = false; else menuDown = false; scene = cfgBack; }

const CFG = { x: 290, y: 44, w: 700, h: 632 };
const sliderAt = p => cfgSliders.find(s => p.x >= s.x - 12 && p.x <= s.x + s.w + 12 && p.y >= s.y - 16 && p.y <= s.y + 16);
function setSlider(s, px) { settings[s.key] = clamp(Math.round((px - s.x) / s.w * 20) / 20, 0, 1); applyAudio(); }

function drawSlider(key, label, x, y, w, enabled) {
  text(label, CFG.x + 32, y, 16, enabled ? PAPER : GREY, 'left', SANS, 'bold');
  const v = settings[key];
  ctx.fillStyle = '#2c2c2c'; ctx.fillRect(x, y - 3, w, 6);
  ctx.fillStyle = enabled ? RED : '#55524d'; ctx.fillRect(x, y - 3, w * v, 6);
  const hov = cfgDrag && cfgDrag.key === key;
  ctx.fillStyle = enabled ? PAPER : '#8a877f'; ctx.fillRect(x + w * v - 7, y - 12, 14, 24);
  if (hov) { ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.strokeRect(x + w * v - 8, y - 13, 16, 26); }
  text(Math.round(v * 100) + ' %', x + w + 48, y, 15, GREY, 'right', MONO);
  cfgSliders.push({ key, x, y, w });
}
function drawToggle(label, on, y, fn) {
  text(label, CFG.x + 32, y, 16, PAPER, 'left', SANS, 'bold');
  btn(CFG.x + CFG.w - 32 - 120, y - 17, 120, 34, on ? 'Sí' : 'No', fn, on ? RED : INK, on ? '#ffffff' : PAPER, false, 14);
}

const configScene = {
  update() {
    for (const ev of inputQ.splice(0)) {
      if (ev.t === 'down') { cfgDown = true; const s = sliderAt(ev); if (s) { cfgDrag = s; setSlider(s, ev.x); } }
      else if (ev.t === 'move' && cfgDrag) setSlider(cfgDrag, ev.x);
      else if (ev.t === 'up') {
        const was = cfgDrag; cfgDrag = null;
        if (was) { saveSettings(); if (was.key === 'sfxVol') sfx.click(); }
        else if (cfgDown) { const z = zoneAt(ev.x, ev.y); if (z && z.click) { sfx.click(); z.click(); } }
        cfgDown = false;
      }
    }
    if (pressed('Escape') || pressed('Backspace')) closeConfig();
  },
  draw() {
    if (cfgBack === 'pause') { scenes.play.draw(); ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0, 0, W, H); }
    else { ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H); drawCoverScene(); ctx.fillStyle = 'rgba(7,7,7,0.86)'; ctx.fillRect(0, 0, W, H); rain(0, 0, W, H, 120, clock.now(), 0.12); }
    zones = []; cfgSliders = [];
    const { x, y, w, h } = CFG;
    sheet(x, y, w, h, true);
    text('CONFIGURACIÓ', x + 32, y + 40, 22, PAPER, 'left', DISPLAY);
    const sec = (t, yy) => { text(t, x + 32, yy, 13, GREY, 'left', DISPLAY); ctx.fillStyle = '#55524d'; ctx.fillRect(x + 32, yy + 12, w - 64, 1.5); };

    sec('MÚSICA', y + 86);
    drawToggle('Música', settings.music, y + 128, () => { settings.music = !settings.music; applyAudio(); saveSettings(); });
    drawSlider('musicVol', 'Volum', x + 200, y + 178, w - 200 - 32 - 76, settings.music);
    text('Pista', x + 32, y + 222, 16, settings.music ? PAPER : GREY, 'left', SANS, 'bold');
    const rows = [{ i: -1, t: 'Totes, en ordre', by: '' }, ...music.tracks.map((tr, i) => ({ i, t: tr.title, by: tr.by }))];
    rows.forEach((r, k) => {
      const ry = y + 240 + k * 34, on = settings.track === r.i, hov = mouse.x >= x + 200 && mouse.x <= x + w - 32 && mouse.y >= ry && mouse.y <= ry + 30;
      ctx.fillStyle = on ? PAPER : hov ? '#1d1d1d' : INK; ctx.fillRect(x + 200, ry, w - 232, 30);
      ctx.strokeStyle = on ? PAPER : '#55524d'; ctx.lineWidth = 1.6; ctx.strokeRect(x + 200, ry, w - 232, 30);
      text(r.t, x + 214, ry + 16, 15, on ? INK : PAPER, 'left', SANS, 'bold');
      if (r.by) text(r.by, x + w - 46, ry + 16, 13, on ? '#55524d' : GREY, 'right', SANS);
      if (on) { ctx.fillStyle = RED; ctx.fillRect(x + 200, ry, 5, 30); }
      zone({ x: x + 200, y: ry, w: w - 232, h: 30, click: () => { settings.track = r.i; music.select(r.i); saveSettings(); } });
    });

    sec('EFECTES DE SO', y + 438);
    drawToggle('Efectes', settings.sfx, y + 480, () => { settings.sfx = !settings.sfx; applyAudio(); saveSettings(); });
    drawSlider('sfxVol', 'Volum', x + 200, y + 530, w - 200 - 32 - 76, settings.sfx);

    btn(x + 32, y + h - 52, 150, 36, 'Enrere', closeConfig, RED, '#ffffff', false, 14);
    text('Esc: enrere · M: silencia tot', x + w - 32, y + h - 34, 13, GREY, 'right', SANS);
    canvas.style.cursor = zoneAt(mouse.x, mouse.y) || sliderAt(mouse) ? 'pointer' : 'default';
  },
};
