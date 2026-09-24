/* =========================================================
   BATTLE: Игрок против 1–4 соперников, цепочка до 5 кейсов.
   Режимы: «С ботами» (при проигрыше можно забрать весь лут за 5 реклам)
   и «С игроками» (пока соперники симулируются — сюда подключится
   мультиплеер Яндекс Игр; кнопки «лут за рекламу» нет).
   Горизонтальные ленты у каждого участника, дроп — строкой под лентой.
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;
  const SPIN_MS = 7000, SPIN_FAST_MS = 1400, PAUSE_MS = 1300;
  const ADS_FOR_LOOT = 5;

  /** opts: { mode, chain: [caseId], opponents: [имена] } — без opts баттл с ботами по панели */
  G.startBattle = async function (opts) {
    if (G.opening) return;
    const B = G.S.battle;
    if (!opts && B.mode === 'players') { G.createRoom(); return; }
    const mode = opts ? opts.mode : 'bots';
    const chain = (opts ? opts.chain : B.cases).map(id => G.CASE[id]).filter(Boolean);
    if (!chain.length) { G.toast('Добавьте кейсы в цепочку', 'bad'); return; }
    const cost = chain.reduce((s, c) => s + c.price, 0);
    if (!G.pay(cost)) return;
    G.sfx.unlock(); G.sfx.open();
    G.save();
    G.opening = true;
    G.SDK.gameplayStart();

    const players = [{ name: G.S.name, me: true, drops: [], sum: 0 }];
    if (opts && opts.opponents) opts.opponents.forEach(name => players.push({ name, me: false, drops: [], sum: 0 }));
    else for (let i = 0; i < B.bots; i++) players.push({ name: G.BOT_NAMES[i], me: false, drops: [], sum: 0 });

    const ov = G.h(`<div class="open-screen">
      <div class="os-head"><h3>Кейс-баттл · ${mode === 'bots' ? 'с ботами' : 'с игроками'}</h3><div class="bt-round">Раунд <b id="btR">1</b> / ${chain.length} · <span id="btCase"></span></div></div>
      <div class="os-body bt-body"><div class="bt-rows"></div></div></div>`);
    document.body.appendChild(ov);
    const rows = $('.bt-rows', ov);
    players.forEach(p => {
      p.row = G.h(`<div class="bt-row ${p.me ? 'me' : ''}">
        <div class="bt-rhead"><div class="bt-who">${G.icon(p.me ? 'user' : (mode === 'bots' ? 'bot' : 'user'))}<span>${G.esc(p.name)}</span></div><div class="bt-sum">${G.coin(0, true)}</div></div>
        <div class="strip bt-strip"><div class="track"></div><div class="marker"></div></div>
        <div class="bt-drops"></div></div>`);
      rows.appendChild(p.row);
    });

    const fast = G.S.settings.fast;
    for (let r = 0; r < chain.length; r++) {
      const c = chain[r];
      $('#btR', ov).textContent = r + 1;
      $('#btCase', ov).textContent = c.name;
      const rolls = players.map(() => G.rollCase(c.id));
      await spinRound(players, c, rolls, fast ? SPIN_FAST_MS : SPIN_MS);
      players.forEach((p, i) => {
        const inst = rolls[i], it = G.ITEMS[inst.itemId];
        p.drops.push(inst);
        p.sum += G.instPrice(inst);
        $('.bt-drops', p.row).appendChild(G.h(`<div class="bt-drop" style="--rc:${G.RAR[it.rarity].color}" title="${G.esc(it.name)}"><img src="${G.itemSrc(it)}" alt=""><div><div class="n">${G.esc(it.skin)}</div><div class="p">${G.coin(G.instPrice(inst), true)}</div></div></div>`));
        $('.bt-sum', p.row).innerHTML = G.coin(p.sum, true);
      });
      const best = Math.max(...rolls.map(x => G.RAR[G.ITEMS[x.itemId].rarity].tier));
      G.sfx.win(Math.min(best, 4));
      await wait(fast ? 300 : PAUSE_MS);
    }

    // ---- Итог ----
    const max = Math.max(...players.map(p => p.sum));
    const tied = players.filter(p => p.sum === max);
    const winner = tied[Math.floor(Math.random() * tied.length)];
    const pot = players.reduce((s, p) => s + p.sum, 0);
    const allItems = players.flatMap(p => p.drops);
    players.forEach(p => p.row.classList.add(p === winner ? 'win' : 'lose'));
    G.S.stats.battles++;
    G.questProgress('battle', 1);
    G.addXP(chain.reduce((s, c) => s + G.xpForCase(c.price), 0));
    if (winner.me) {
      G.addInv(allItems);
      G.S.stats.battlesWon++;
      G.sfx.win(6); G.confetti('#f5b83d', 90);
    } else { G.sfx.lose(); G.consolation(cost); }
    G.save(true);

    const canBuyout = !winner.me && mode === 'bots';
    const banner = G.h(`<div class="bt-banner ${winner.me ? 'win' : 'lose'}">
      <h2>${winner.me ? 'ПОБЕДА!' : 'ПОРАЖЕНИЕ'}</h2>
      <div class="hint" style="font-size:14px">${winner.me ? 'Вы забираете весь лут:' : 'Победитель: <b>' + G.esc(winner.name) + '</b> забирает'} <b style="color:var(--price)">$${G.fmt(pot)}</b></div>
      ${canBuyout ? `<button class="btn btn-green btn-big" data-a="ads" style="margin-top:12px">🎬 Весь лут за рекламу <span data-n>0</span>/${ADS_FOR_LOOT}</button>` : ''}
      <div class="row" style="display:flex;gap:8px;margin-top:14px">
        ${winner.me ? `<button class="btn btn-gold" data-a="sell">Продать всё</button>` : ''}
        <button class="btn btn-ghost" data-a="close">${winner.me ? 'Забрать' : 'Закрыть'}</button>
        <button class="btn btn-red" data-a="again">${mode === 'bots' ? 'Ещё баттл' : 'К комнатам'}</button></div></div>`);
    $('.os-body', ov).appendChild(banner);
    const close = (after) => {
      ov.remove(); G.opening = false; G.SDK.gameplayStop(); G.refreshAll();
      G.SDK.interstitial().then(() => after && after());
    };
    $('[data-a=close]', banner).onclick = () => close();
    $('[data-a=again]', banner).onclick = () => close(() => mode === 'bots' ? G.startBattle() : G.openRooms());
    const sb = $('[data-a=sell]', banner);
    if (sb) sb.onclick = () => { const s = G.sellInv(allItems.map(w => w.uid)); G.sfx.coin(); G.toast('Продано на $' + G.fmt(s), 'good'); G.save(); close(); };

    // Выкуп лута за рекламу (только режим с ботами)
    const ab = $('[data-a=ads]', banner);
    if (ab) {
      let watched = 0, claimed = false;
      ab.onclick = async () => {
        if (claimed || ab.disabled) return;
        ab.disabled = true;
        const ok = await G.SDK.rewarded();
        ab.disabled = false;
        if (!ok) { G.toast('Видео не досмотрено — не засчитано', 'bad'); return; }
        watched++;
        $('[data-n]', ab).textContent = watched;
        if (watched >= ADS_FOR_LOOT) {
          claimed = true;
          G.addInv(allItems);
          G.save(true);
          G.sfx.win(6); G.confetti('#05ffa1', 80);
          G.toast('Весь лут ваш: $' + G.fmt(pot), 'good');
          ab.disabled = true; ab.innerHTML = '✓ Лут забран';
          players.forEach(p => p.row.classList.toggle('win', p.me));
          G.renderHeader();
        }
      };
    }
  };

  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  function spinRound(players, c, rolls, dur) {
    const CELLS = 46, WIN_AT = 40;
    const strips = players.map((p, i) => {
      const track = $('.track', p.row);
      const items = [];
      for (let k = 0; k < CELLS; k++) items.push(k === WIN_AT ? G.ITEMS[rolls[i].itemId] : G.fillerItem(c));
      track.innerHTML = items.map(it => `<div class="cell" style="--rc:${G.RAR[it.rarity].color}"><img src="${G.itemSrc(it)}" alt=""><div class="cn">${G.esc(it.skin)}</div></div>`).join('');
      track.style.transform = 'translate3d(0,0,0)';
      const cw = track.firstElementChild.offsetWidth || 120;
      const W = $('.bt-strip', p.row).clientWidth;
      return { track, cw, W, jitter: (Math.random() - 0.5) * cw * 0.7, dur: dur + i * 120 };
    });
    return new Promise(res => {
      let start = null, last = -1;
      const frame = (ts) => {
        if (start === null) start = ts;
        let done = true;
        strips.forEach((s, i) => {
          const t = Math.min(1, (ts - start) / s.dur);
          if (t < 1) done = false;
          const target = WIN_AT * s.cw + s.cw / 2 - s.W / 2 + s.jitter;
          const x = target * G.easeOut(t);
          s.track.style.transform = `translate3d(${-x}px,0,0)`;
          if (i === 0) { const idx = Math.floor((x + s.W / 2) / s.cw); if (idx !== last) { last = idx; G.sfx.tick(); } }
        });
        if (!done) requestAnimationFrame(frame);
        else { strips.forEach(s => s.track.children[WIN_AT].classList.add('win')); res(); }
      };
      requestAnimationFrame(frame);
    });
  }
})(window.G);
