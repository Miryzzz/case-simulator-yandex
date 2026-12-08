/* =========================================================
   FARM: кликер «Взлом терминала» + реклама за небольшую награду.
   Энергия ограничивает фарм: 1 клик = 1 энергия, восстановление 1 / 2 сек.
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$;
  const REGEN_MS = 2000;
  const maxEnergy = () => 100 + Math.min(200, G.S.level * 5);
  const perClick = () => 1;

  function F() {
    if (!G.S.farm) G.S.farm = { energy: maxEnergy(), last: Date.now(), total: 0 };
    const f = G.S.farm, now = Date.now();
    const gained = Math.floor((now - f.last) / REGEN_MS);
    if (gained > 0) { f.energy = Math.min(maxEnergy(), f.energy + gained); f.last += gained * REGEN_MS; }
    if (f.energy >= maxEnergy()) f.last = now;
    return f;
  }

  G.renderFarm = function () {
    const f = F(), m = maxEnergy();
    $('#farmEnergy').style.width = (f.energy / m * 100) + '%';
    $('#farmEnergyText').textContent = `${f.energy} / ${m}`;
    $('#farmPer').innerHTML = '+' + G.coin(perClick());
    $('#farmAd').innerHTML = 'Смотреть · +' + G.coin(G.adReward());
    $('#farmTotal').innerHTML = G.coin(f.total);
    $('#farmBtn').disabled = f.energy <= 0;
  };

  function floatText(x, y, txt) {
    const el = G.h(`<div class="farm-float">${txt}</div>`);
    el.style.left = x + 'px'; el.style.top = y + 'px';
    document.body.appendChild(el);
    el.animate([{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-70px)', opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => el.remove();
  }

  let saveT = null;
  G.initFarm = function () {
    $('#farmBtn').addEventListener('click', (e) => {
      const f = F();
      if (f.energy <= 0) { G.toast('Энергия закончилась', 'bad'); return; }
      f.energy--; const v = perClick();
      G.addCoins(v); f.total += v;
      G.sfx.tick();
      floatText(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, '+' + G.coin(v));
      G.renderFarm(); G.renderHeader();
      clearTimeout(saveT); saveT = setTimeout(() => G.save(), 1500);
    });
    $('#farmAd').onclick = () => G.watchAdForCoins();
    $('#farmRefill').onclick = async () => {
      const ok = await G.SDK.rewarded();
      if (!ok) { G.toast('Видео не досмотрено', 'bad'); return; }
      const f = F(); f.energy = maxEnergy(); f.last = Date.now(); G.save(); G.renderFarm();
      G.toast('Энергия восполнена', 'good');
    };
    setInterval(() => { if (G.view === 'farm') G.renderFarm(); }, 1000);
  };
})(window.G);
