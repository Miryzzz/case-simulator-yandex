/* =========================================================
   MAIN: загрузка, привязка событий, игровой цикл UI
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;

  G.refreshAll = function () {
    G.renderHeader();
    G.renderBattlePanel();
    if (G.view === 'home') G.renderCases();
    if (G.view === 'case') G.renderCasePage();
    if (G.view === 'profile') G.renderProfile();
    if (G.view === 'contracts') G.renderContracts();
    if (G.view === 'upgrade') G.renderUpgrade();
    if (G.view === 'bonus') G.renderBonus();
    if (G.view === 'crash') G.renderCrash();
    if (G.view === 'farm') G.renderFarm();
  };

  G.goDiaCases = function () {
    G.selectCatalogGroup('dia');
    G.go('home');
    requestAnimationFrame(() => { const s = $('#sec-dia'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  };

  function bind() {
    $$('#bnav [data-i]').forEach(s => s.innerHTML = G.icon(s.dataset.i));
    $$('.curslot[data-cur]').forEach(s => s.innerHTML = s.dataset.cur === 'coin' ? G.coinSVG : G.diaSVG);
    $('#lbBtn').innerHTML = G.icon('trophy');

    $$('#bnav button').forEach(b => b.onclick = () => { G.sfx.unlock(); G.sfx.click(); G.go(b.dataset.v); });
    $('#bpStart').onclick = () => G.startBattle();
    $('#bpRooms').onclick = () => G.openRooms();
    $('#soundBtn').onclick = () => { G.S.settings.sound = !G.S.settings.sound; G.save(); G.renderHeader(); G.sfx.unlock(); G.sfx.click(); };
    $('#lbBtn').onclick = () => G.showLeaderboard();
    $('#profileBtn').onclick = () => G.go('profile');
    $('#logoBtn').onclick = () => { G.selectCatalogGroup('all'); G.go('home'); };
    $('#balDias').onclick = () => G.goDiaCases();

    G.on('state', () => G.renderHeader());
    G.on('quests', () => { if (G.view === 'bonus') G.renderBonus(); G.renderHeader(); });
    G.on('view', () => G.refreshAll());
    G.on('dia', () => { const b = $('#balDias'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    G.on('nomoney', () => {
      if (G.S.coins < 100 && !G.S.inv.length) {
        const m = G.modal(`<h3>Баксы закончились</h3><div class="hint" style="font-size:14px">Посмотрите короткое видео и получите <b style="color:var(--price)">${G.fmt(G.adReward())}</b> $, или загляните за ежедневным бонусом.</div>
          <div class="row"><button class="btn btn-ghost" data-a="b">Бонусы</button><button class="btn btn-green" data-a="ad">🎬 Смотреть</button></div>`);
        $('[data-a=b]', m).onclick = () => { m.close(); G.go('bonus'); };
        $('[data-a=ad]', m).onclick = () => { m.close(); G.watchAdForCoins(); };
      }
    });
    G.on('pause', () => { G.paused = true; });
    G.on('resume', () => { G.paused = false; });
    window.addEventListener('pagehide', () => G.save(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(true); });
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('gesturestart', e => e.preventDefault());
    setInterval(() => G.tickCooldowns(), 1000);
  }

  async function boot() {
    await G.SDK.init();
    await G.loadState();
    bind();
    G.initCasePage(); G.initCrash(); G.initContracts(); G.initUpgrade(); G.initInventory(); G.initFarm();
    G.refreshAll();
    G.renderCases();
    $('#boot').classList.add('hide');
    setTimeout(() => $('#boot').remove(), 500);
    G.SDK.loadingReady();
    if (G.dailyAvailable()) {
      setTimeout(() => {
        const m = G.modal(`<h3>🎁 Ежедневный бонус готов!</h3><div class="hint" style="font-size:14px">Заходите каждый день — награды растут до 7-го дня.</div>
          <div class="row"><button class="btn btn-ghost" data-a="x">Позже</button><button class="btn btn-gold" data-a="go">Забрать</button></div>`);
        $('[data-a=x]', m).onclick = () => m.close();
        $('[data-a=go]', m).onclick = () => { m.close(); G.go('bonus'); };
      }, 600);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.G);
