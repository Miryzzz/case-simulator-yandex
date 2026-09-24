/* =========================================================
   AUDIO: синтезированные звуки (WebAudio, без файлов)
   ========================================================= */
(function (G) {
  'use strict';
  let ctx = null, master = null, paused = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended' && !paused) ctx.resume();
    return ctx;
  }
  const enabled = () => G.S && G.S.settings.sound && !paused;

  function tone(freq, dur, type = 'square', vol = 0.3, slide = 0, delay = 0) {
    if (!enabled()) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.4, freq = 800) {
    if (!enabled()) return;
    const c = ac(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }

  let lastTick = 0;
  G.sfx = {
    unlock: () => ac(),
    tick() { const n = performance.now(); if (n - lastTick < 28) return; lastTick = n; tone(1400 + Math.random() * 200, 0.035, 'square', 0.12); },
    click() { tone(600, 0.05, 'triangle', 0.2); },
    open() { tone(220, 0.18, 'sawtooth', 0.15, 440); },
    coin() { tone(988, 0.08, 'square', 0.15); tone(1319, 0.14, 'square', 0.15, 0, 0.07); },
    win(tier = 0) {
      tier = Math.max(0, tier - 2); // тиры редкостей CS2: 2 = армейское
      const base = [523, 587, 659, 784, 880, 1046][Math.min(5, tier)];
      [0, 4, 7, 12].forEach((s, i) => tone(base * Math.pow(2, s / 12), 0.25 + tier * 0.05, 'triangle', 0.22, 0, i * 0.08));
      if (tier >= 3) setTimeout(() => [0, 7, 12, 19].forEach((s, i) => tone(base * 2 * Math.pow(2, s / 12), 0.4, 'sine', 0.18, 0, i * 0.06)), 320);
    },
    lose() { tone(330, 0.35, 'sawtooth', 0.18, -200); },
    boom() { noise(0.7, 0.6, 600); tone(90, 0.5, 'sine', 0.4, -60); },
    cash() { tone(1200, 0.06, 'square', 0.15); tone(1600, 0.1, 'square', 0.15, 0, 0.06); tone(2000, 0.16, 'triangle', 0.15, 0, 0.12); },
    whoosh() { noise(0.25, 0.15, 2500); },
    level() { [0, 4, 7, 12, 16].forEach((s, i) => tone(523 * Math.pow(2, s / 12), 0.3, 'square', 0.12, 0, i * 0.09)); }
  };

  G.on('pause', () => { paused = true; if (ctx && ctx.state === 'running') ctx.suspend(); });
  G.on('resume', () => { paused = false; if (ctx && ctx.state === 'suspended') ctx.resume(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (ctx && ctx.state === 'running') ctx.suspend(); }
    else if (!paused && ctx) ctx.resume();
  });
})(window.G);
