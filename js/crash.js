/* =========================================================
   CRASH: растущий множитель, Cash Out до подрыва.
   P(краш ≥ x) = 0.94 / x  → RTP 94%
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;
  const K = 0.00011; // скорость роста: m(t) = e^(K·t)

  const C = { state: 'idle', mode: 'coins', bet: 0, skin: null, crashAt: 1, t0: 0, m: 1, cashed: false, pts: [], raf: 0 };
  G.CRASH = C;

  function genCrash() {
    const u = Math.random();
    const x = Math.floor(100 * G.CFG.CRASH_EDGE / (1 - u)) / 100;
    return Math.max(1, Math.min(1000, x));
  }

  let cv, ctx, W = 0, H = 0;
  function resize() {
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw(boom) {
    if (!ctx || !W) return;
    ctx.clearRect(0, 0, W, H);
    const t = boom ? C.tEnd : C.state === 'idle' ? 0 : (performance.now() - C.t0);
    const tMax = Math.max(8000, t * 1.15);
    const mMax = Math.max(2, C.m * 1.25);
    const padL = 46, padB = 28, padT = 40, padR = 16;
    const X = (tt) => padL + (tt / tMax) * (W - padL - padR);
    const Y = (m) => H - padB - ((m - 1) / (mMax - 1)) * (H - padB - padT);
    // grid
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.font = '600 11px system-ui'; ctx.lineWidth = 1;
    const stepM = niceStep((mMax - 1) / 4);
    for (let m = 1; m <= mMax + 0.001; m += stepM) {
      const y = Y(m); ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillText(m.toFixed(m < 10 ? 1 : 0) + '×', 6, y + 4);
    }
    const stepT = niceStep(tMax / 1000 / 5);
    for (let s = 0; s <= tMax / 1000; s += stepT) { const x = X(s * 1000); ctx.fillText(Math.round(s) + 'с', x - 6, H - 8); }
    if (C.state === 'idle' && !boom) return;
    // curve
    const n = 80, pts = [];
    for (let i = 0; i <= n; i++) { const tt = t * i / n; pts.push([X(tt), Y(Math.exp(K * tt))]); }
    const col = boom ? '#ff3d5a' : (C.cashed ? '#f5b83d' : '#22e39a');
    const g = ctx.createLinearGradient(0, padT, 0, H - padB);
    g.addColorStop(0, col + '66'); g.addColorStop(1, col + '00');
    ctx.beginPath(); ctx.moveTo(pts[0][0], H - padB);
    pts.forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.lineTo(pts[n][0], H - padB); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.stroke(); ctx.shadowBlur = 0;
    const e = pts[n];
    ctx.beginPath(); ctx.arc(e[0], e[1], boom ? 10 : 7, 0, Math.PI * 2); ctx.fillStyle = boom ? '#ff3d5a' : '#fff'; ctx.fill();
    if (boom) {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2, r1 = 14, r2 = 30 + Math.random() * 16;
        ctx.beginPath(); ctx.moveTo(e[0] + Math.cos(a) * r1, e[1] + Math.sin(a) * r1); ctx.lineTo(e[0] + Math.cos(a) * r2, e[1] + Math.sin(a) * r2);
        ctx.strokeStyle = i % 2 ? '#ffb13d' : '#ff3d5a'; ctx.lineWidth = 3; ctx.stroke();
      }
    }
  }
  function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(Math.max(x, 0.01)))); const f = x / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }

  function setStatus(s) { $('#crStatus').textContent = s; }
  function renderMult(cls) { const el = $('#crMult'); el.textContent = C.m.toFixed(2) + '×'; el.className = 'crash-mult ' + (cls || ''); }

  function renderHist() {
    $('#crHist').innerHTML = (G.S.crashHist || []).map(x => `<span class="${x < 2 ? 'lo' : x < 10 ? 'mid' : 'hi'}">${x.toFixed(2)}×</span>`).join('');
  }

  function renderBtn() {
    const b = $('#crBtn');
    if (C.state === 'running' && !C.cashed) {
      b.className = 'btn btn-big cashout ctrl-primary';
      b.innerHTML = 'Забрать · ' + G.coin(Math.floor(C.bet * C.m), true);
    } else if (C.state === 'running') {
      b.className = 'btn btn-big btn-ghost'; b.textContent = 'Показать результат';
    } else { b.className = 'btn btn-big ctrl-primary'; b.textContent = 'Сделать ставку'; }
    b.disabled = false;
  }

  function renderSkin() {
    if (C.skin && !G.findInv(C.skin)) C.skin = null;
    const grid = $('#crSkins'); if (!grid) return;
    const sel = C.skin && G.findInv(C.skin);
    $('#crSkinSel').innerHTML = sel ? G.coin(G.instPrice(sel), true) : '';
    grid.innerHTML = '';
    const inv = G.S.inv.filter(x => x.itemId !== G.DL.id).sort((a, b) => G.instPrice(b) - G.instPrice(a));
    if (!inv.length) { grid.innerHTML = '<div class="empty">Инвентарь пуст</div>'; return; }
    inv.slice(0, 120).forEach(inst => {
      const c = G.itemCard(inst, { short: true });
      if (inst.uid === C.skin) c.classList.add('sel');
      c.onclick = () => { if (C.state === 'running') return; C.skin = C.skin === inst.uid ? null : inst.uid; G.sfx.click(); renderSkin(); };
      grid.appendChild(c);
    });
  }

  /* Каталог всех вариантов скинов (предмет × износ × StatTrak), по возрастанию цены */
  let VAR = null;
  function variants() {
    if (VAR) return VAR;
    VAR = [];
    G.CATALOG.forEach(it => {
      if (it.special) return;
      if (!G.hasWear(it)) { VAR.push({ itemId: it.id, wear: 'FN', st: false, price: it.base }); return; }
      G.WEARS.forEach(w => {
        VAR.push({ itemId: it.id, wear: w.id, st: false, price: G.instPrice({ itemId: it.id, wear: w.id }) });
        if (G.canST(it)) VAR.push({ itemId: it.id, wear: w.id, st: true, price: G.instPrice({ itemId: it.id, wear: w.id, st: true }) });
      });
    });
    VAR.sort((a, b) => a.price - b.price);
    return VAR;
  }
  function bestUnder(v) {
    const list = variants();
    let lo = 0, hi = list.length - 1, best = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (list[mid].price <= v) { best = mid; lo = mid + 1; } else hi = mid - 1; }
    return best < 0 ? null : list[best];
  }
  /** Выигрыш скинами: самые дорогие подходящие скины (до 5 шт.), остаток — баксами */
  G.skinForValue = function (v) {
    const insts = []; let left = v;
    for (let i = 0; i < 5; i++) {
      const p = bestUnder(left);
      if (!p || p.price < v * 0.02) break;
      insts.push(G.makeInst(p.itemId, p.wear, p.st));
      left -= p.price;
    }
    return { insts, change: Math.floor(left) };
  };

  function start() {
    if (C.state === 'running') {
      if (C.cashed) { cancelAnimationFrame(C.raf); C.m = C.crashAt; crash(); } else cashOut();
      return;
    }
    let bet = 0;
    if (C.mode === 'coins') {
      bet = Math.floor(+$('#crBet').value || 0);
      if (bet < 10) { G.toast('Минимальная ставка — 10', 'bad'); return; }
      if (!G.pay(bet)) return;
    } else {
      const inst = C.skin && G.findInv(C.skin);
      if (!inst) { G.toast('Выберите скин из инвентаря', 'bad'); return; }
      bet = G.instPrice(inst);
      G.removeInv([inst.uid]);
      C.skin = null; renderSkin();
    }
    C.skinBet = C.mode === 'skin';
    G.sfx.unlock();
    C.bet = bet; C.crashAt = genCrash(); C.cashed = false; C.m = 1;
    C.auto = G.S.settings.autoOn ? Math.max(1.01, +$('#crAuto').value || 0) : Infinity;
    C.state = 'running'; C.t0 = performance.now();
    G.S.stats.crashes++;
    G.addXP(Math.min(500, Math.round(bet / 25)));
    G.save();
    G.SDK.gameplayStart();
    $$('#crMode button').forEach(b => b.disabled = true);
    setStatus('Ставка: $' + G.fmt(bet) + (isFinite(C.auto) ? ' · автовывод на ' + C.auto.toFixed(2) + '×' : ' · без автовывода'));
    renderBtn();
    loop();
  }

  let lastBeep = 1;
  function loop() {
    const t = performance.now() - C.t0;
    C.m = Math.exp(K * t);
    if (C.m >= C.crashAt) { C.m = C.crashAt; return crash(); }
    if (!C.cashed && C.m >= C.auto) { C.m = C.auto; cashOut(); }
    if (C.m - lastBeep > 0.25) { lastBeep = C.m; if (G.view === 'crash') G.sfx.tick(); }
    renderMult(C.cashed ? 'cashed' : '');
    if (!C.cashed) renderBtn();
    draw();
    C.raf = requestAnimationFrame(loop);
  }

  function cashOut() {
    if (C.state !== 'running' || C.cashed) return;
    C.cashed = true;
    const win = Math.floor(C.bet * C.m);
    if (C.m >= 2) G.questProgress('crash2x', 1);
    G.sfx.cash();
    if (C.skinBet) {
      const r = G.skinForValue(win);
      if (r.insts.length) G.addInv(r.insts);
      if (r.change > 0) G.addCoins(r.change);
      const names = r.insts.map(i => G.ITEMS[i.itemId].name + ' (' + G.fmtShort(G.instPrice(i)) + ')');
      G.toast(`${C.m.toFixed(2)}× = ${G.coin(win)}: ` + (names.length ? names.map(G.esc).join(', ') : '') + (r.change > 0 ? ` + ${G.coin(r.change)}` : ''), 'good');
      setStatus(`Выигрыш: ${G.fmt(win)} монет · ${r.insts.length} скин(а)` + (r.change > 0 ? ` + ${G.fmtShort(r.change)} монет` : ''));
      renderSkin();
    } else {
      G.addCoins(win);
      G.toast(`Забрал ${C.m.toFixed(2)}× · +${G.coin(win)}`, 'good');
      setStatus('Вы забрали ' + G.fmt(win) + ' на ' + C.m.toFixed(2) + '×');
    }
    G.save();
    renderBtn();
  }

  function crash() {
    cancelAnimationFrame(C.raf);
    C.tEnd = Math.log(C.crashAt) / K;
    C.state = 'idle'; lastBeep = 1;
    if (G.view === 'crash') G.sfx.boom();
    renderMult('boom');
    draw(true);
    if (!C.cashed) { setStatus('💥 Краш на ' + C.crashAt.toFixed(2) + '× — ставка сгорела'); G.sfx.lose(); G.consolation(C.bet); }
    G.S.crashHist = [C.crashAt].concat(G.S.crashHist || []).slice(0, 14);
    renderHist();
    G.save();
    G.SDK.gameplayStop();
    $$('#crMode button').forEach(b => b.disabled = false);
    C.stateAfter = true;
    renderBtn();
    G.renderHeader();
  }

  function renderAuto() {
    const on = !!G.S.settings.autoOn;
    const t = $('#crAutoToggle'); t.classList.toggle('on', on); t.setAttribute('aria-pressed', String(on)); $('.tg-state', t).textContent = on ? 'Да' : 'Нет';
    $('#crAutoBox').hidden = !on;
  }
  G.initCrash = function () {
    $('#crAutoToggle').onclick = (e) => { e.preventDefault(); G.S.settings.autoOn = !G.S.settings.autoOn; G.sfx.click(); G.save(); renderAuto(); };
    renderAuto();
    cv = $('#crCanvas'); ctx = cv.getContext('2d');
    window.addEventListener('resize', resize);
    G.on('view', v => { if (v === 'crash') requestAnimationFrame(resize); });
    $('#crBtn').onclick = start;
    $$('#crMode button').forEach(b => b.onclick = () => {
      C.mode = b.dataset.m;
      $$('#crMode button').forEach(x => x.classList.toggle('on', x === b));
      $('#crCoinsBox').hidden = C.mode !== 'coins';
      $('#crSkinBox').hidden = C.mode !== 'skin';
      renderSkin();
    });
    $$('#crCoinsBox [data-b]').forEach(b => b.onclick = () => {
      const inp = $('#crBet'); let v = Math.floor(+inp.value || 0);
      if (b.dataset.b === 'half') v = Math.floor(v / 2);
      if (b.dataset.b === 'x2') v = v * 2;
      if (b.dataset.b === 'max') v = G.S.coins;
      inp.value = Math.max(10, Math.min(v, Math.max(10, G.S.coins)));
    });
    renderHist(); renderBtn();
  };
  G.renderCrash = function () { renderSkin(); renderHist(); resize(); };
})(window.G);
