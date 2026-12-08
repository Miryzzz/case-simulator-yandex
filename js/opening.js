/* =========================================================
   CASE PAGE + OPENING: страница кейса, рулетки x1…x10
   x10 → две колонки по 5 рулеток. Быстрая прокрутка — на странице кейса.
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;

  // рулетка показывает редкие предметы чаще, чем они реально выпадают (как в оригинале)
  function fillerItem(c, r = Math.random) {
    const W = {}; let tot = 0;
    for (const k in c.w) { W[k] = Math.pow(c.w[k], 0.55); tot += W[k]; }
    let x = r() * tot, acc = 0, rar = Object.keys(W)[0];
    for (const k in W) { acc += W[k]; if (x < acc) { rar = k; break; } }
    const pool = c.items.filter(i => i.rarity === rar);
    return pool[Math.floor(r() * pool.length)];
  }
  G.fillerItem = fillerItem;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4.2);
  G.easeOut = easeOut;

  const CV = { c: null, state: 'idle', wins: [], n: 1 };
  G.CV = CV;

  G.openCasePage = function (c) {
    if (CV.c !== c) { CV.state = 'idle'; CV.wins = []; }
    CV.c = c;
    G.go('case');
  };

  function cellHTML(it) {
    return `<div class="cell" style="--rc:${G.RAR[it.rarity].color}"><img src="${G.itemSrc(it)}" alt=""><div class="cn">${G.esc(it.weapon)} | ${G.esc(it.skin)}</div></div>`;
  }

  /* ---------- Рендер страницы кейса ---------- */
  G.renderCasePage = function () {
    const c = CV.c; if (!c) return;
    $('#cvName').textContent = c.name;
    const spinning = CV.state === 'spin';
    const stage = $('#cvStage');
    if (CV.state === 'idle') {
      stage.className = 'cv-stage';
      stage.innerHTML = `<div class="cv-art" style="--ch:${c.hue}">${G.caseArt(c, 'big')}</div>`;
    } else if (CV.state === 'result') renderResults();

    // множитель
    const mult = G.S.settings.mult;
    $('#cvMult').innerHTML = G.MULTS.map(m => `<button data-m="${m}" class="${mult === m ? 'on' : ''}" ${spinning ? 'disabled' : ''}>x${m}</button>`).join('');
    const t = $('#cvFast');
    t.classList.toggle('on', G.S.settings.fast);
    t.setAttribute('aria-pressed', String(G.S.settings.fast));
    $('.tg-state', t).textContent = G.S.settings.fast ? 'Да' : 'Нет';

    // действия
    const locked = !G.isUnlocked(c);
    const freeAt = (G.S.freeCase[c.id] || 0) + G.CFG.FREE_CASE_COOLDOWN;
    const freeReady = Date.now() >= freeAt;
    const acts = $('#cvActions');
    let html = '';
    if (CV.state === 'result') {
      const total = CV.wins.filter(w => G.findInv(w.uid)).reduce((s, w) => s + G.instPrice(w), 0);
      html += `<button class="btn ctrl-danger" data-a="sell" ${total ? '' : 'disabled'}>Продать всё · ${G.coin(total, true)}</button><button class="btn btn-ghost" data-a="take">В инвентарь</button>`;
    }
    html += `<button class="btn btn-blue btn-open" data-a="open" ${spinning ? 'disabled' : ''}>Открыть ${mult > 1 ? '×' + mult : ''} · ${G.casePriceHTML(c, mult)}</button>`;
    if (c.group === 'serial' || c.group === 'junk') html += `<button class="btn free" data-a="free" ${freeReady && !spinning ? '' : 'disabled'} title="Бесплатно за рекламу">${freeReady ? 'За рекламу' : `Доступно через <span data-cd="${freeAt}"></span>`}</button>`;
    acts.innerHTML = html;
    const b = (a) => $(`[data-a=${a}]`, acts);
    if (b('open')) b('open').onclick = () => G.startOpening(c, mult);
    if (b('free')) b('free').onclick = () => G.freeCase(c);
    if (b('sell')) b('sell').onclick = () => {
      const alive = CV.wins.filter(w => G.findInv(w.uid)).map(w => w.uid);
      const sum = G.sellInv(alive); G.sfx.coin(); G.toast('Продано на ' + G.fmt(sum) + ' $', 'good');
      closeResults();
    };
    if (b('take')) b('take').onclick = () => { G.sfx.click(); closeResults(); };

    // содержимое
    const grid = $('#cvItems');
    if (grid.dataset.case !== c.id) {
      grid.dataset.case = c.id; grid.innerHTML = '';
      const W = G.caseWeights(c), tot = Object.values(W).reduce((a, x) => a + x, 0);
      c.items.slice().sort((a, x) => x.base - a.base).forEach(it => {
        const card = G.itemCard(it, { short: true });
        const ch = W[it.rarity] / tot / c.count[it.rarity] * 100;
        card.insertAdjacentHTML('beforeend', `<span class="chance">${ch < 0.1 ? ch.toFixed(3) : ch.toFixed(2)}%</span>`);
        grid.appendChild(card);
      });
    }
    G.tickCooldowns();
  };

  function closeResults() {
    const big = CV.n >= 5;
    CV.state = 'idle'; CV.wins = [];
    G.save(); G.renderHeader(); G.renderCasePage();
    if (big) G.SDK.interstitial();
  }

  function renderResults() {
    const stage = $('#cvStage');
    stage.className = 'cv-stage res';
    const grid = G.h(`<div class="results ${CV.wins.length === 1 ? 'single' : ''}"></div>`);
    CV.wins.slice().sort((a, b) => G.instPrice(b) - G.instPrice(a)).forEach((w, i) => {
      const card = G.itemCard(w);
      if (!G.findInv(w.uid)) card.classList.add('dim');
      card.style.animationDelay = (i * 0.04) + 's';
      grid.appendChild(card);
    });
    stage.innerHTML = '';
    stage.appendChild(grid);
  }

  G.freeCase = async function (c) {
    const ok = await G.SDK.rewarded();
    if (!ok) { G.toast('Видео не досмотрено', 'bad'); return; }
    G.S.freeCase[c.id] = Date.now();
    G.save();
    G.startOpening(c, 1, { free: true });
  };

  /* ---------- Открытие ---------- */
  G.startOpening = function (c, n, opts = {}) {
    if (CV.state === 'spin') return;
    if (!opts.free) {
      if (c.dia ? !G.payDia(c.dia * n) : !G.pay(c.price * n)) return;
    }
    if (CV.state === 'result' && CV.n >= 5) G.SDK.interstitial();
    G.sfx.unlock(); G.sfx.open();
    const wins = [];
    for (let i = 0; i < n; i++) wins.push(G.rollCase(c.id));
    G.addInv(wins);
    G.S.stats.opened += n;
    G.addXP(G.xpForCase(c.price) * n);
    G.questProgress('open', n);
    const rareCnt = wins.filter(w => G.RAR[G.ITEMS[w.itemId].rarity].tier >= G.RAR.cls.tier).length;
    if (rareCnt) G.questProgress('rare', rareCnt);
    const total = wins.reduce((s, w) => s + G.instPrice(w), 0);
    if (!opts.free && !c.dia) G.consolation(c.price * n - total);
    G.S.settings.caseId = c.id;
    G.save();

    CV.c = c; CV.wins = wins; CV.n = n;
    const best = Math.max(...wins.map(w => G.RAR[G.ITEMS[w.itemId].rarity].tier));
    const finish = () => {
      CV.state = 'result'; G.lockNav = false; G.SDK.gameplayStop();
      G.feedPush(wins);
      G.sfx.win(best);
      if (best >= G.RAR.cov.tier) G.confetti(G.RARITIES[best].color, 70);
      G.renderHeader(); G.renderCasePage();
    };
    if (G.view !== 'case') G.go('case');
    if (G.S.settings.fast || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }

    CV.state = 'spin'; G.lockNav = true;
    G.SDK.gameplayStart();
    G.renderCasePage();
    const stage = $('#cvStage');
    const two = n > 5;
    stage.className = 'cv-stage spin' + (two ? ' two' : '');
    stage.innerHTML = '';
    const rows = two ? Math.ceil(n / 2) : n;
    const availH = Math.min(window.innerHeight * 0.58, 470);
    const sh = n === 1 ? 150 : Math.max(58, Math.min(130, Math.floor((availH - (rows - 1) * 8) / rows)));
    const compact = sh < 96;
    const cw = compact ? Math.round(sh * (two ? 1.05 : 1.25)) : Math.round(sh * 1.1);
    const CELLS = 58, WIN_AT = 50;
    const cols = two ? [G.h('<div class="strip-col"></div>'), G.h('<div class="strip-col"></div>')] : [G.h('<div class="strip-col"></div>')];
    cols.forEach(col => stage.appendChild(col));
    const strips = wins.map((w, si) => {
      const winItem = G.ITEMS[w.itemId];
      const items = [];
      for (let i = 0; i < CELLS; i++) items.push(i === WIN_AT ? winItem : fillerItem(c));
      const s = G.h(`<div class="strip ${compact ? 'compact' : ''}" style="--sh:${sh}px;--cw:${cw}px"><div class="track">${items.map(cellHTML).join('')}</div><div class="marker"></div></div>`);
      cols[two ? (si < rows ? 0 : 1) : 0].appendChild(s);
      return { el: s, track: $('.track', s), dur: 5200 + (si % 5) * 150 + Math.random() * 400, jitter: (Math.random() - 0.5) * cw * 0.8 };
    });

    let start = null, lastIdx = -1;
    const frame = (ts) => {
      if (start === null) start = ts;
      let allDone = true;
      strips.forEach((s, i) => {
        const Wd = s.el.clientWidth;
        const target = WIN_AT * cw + cw / 2 - Wd / 2 + s.jitter;
        const t = Math.min(1, (ts - start) / s.dur);
        if (t < 1) allDone = false;
        const x = target * easeOut(t);
        s.track.style.transform = `translate3d(${-x}px,0,0)`;
        if (i === 0) { const idx = Math.floor((x + Wd / 2) / cw); if (idx !== lastIdx) { lastIdx = idx; G.sfx.tick(); } }
      });
      if (!allDone) requestAnimationFrame(frame);
      else {
        strips.forEach(s => s.track.children[WIN_AT].classList.add('win'));
        setTimeout(finish, 900);
      }
    };
    requestAnimationFrame(frame);
  };

  G.initCasePage = function () {
    $('#cvBack').onclick = () => G.go('home');
    $('#cvMult').onclick = (e) => {
      const b = e.target.closest('[data-m]'); if (!b || CV.state === 'spin') return;
      G.S.settings.mult = +b.dataset.m; G.sfx.click(); G.save(); G.renderCasePage();
    };
    $('#cvFast').onclick = (e) => {
      e.preventDefault();
      G.S.settings.fast = !G.S.settings.fast; G.sfx.click(); G.save(); G.renderCasePage();
    };
  };
})(window.G);
