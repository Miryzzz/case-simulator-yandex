/* =========================================================
   LOBBY: баттлы с игроками — создать комнату или войти в чужую.
   Сейчас комнаты и соперники симулируются. Для живого PvP на
   Яндекс Играх сюда подключается сервер матчмейкинга:
   G.LOBBY.fetchRooms / create / join — точки интеграции.
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;
  const NAMES = ['NeoVandal', 'Кибер_Волк', 'GlitchQueen', 'Хром_77', 'NightRunner', 'Нетраннер', 'Pixel_Ronin', 'ZeroDay', 'Сталкер_НС', 'VoltKid', 'Мираж', 'ShadowByte', 'Ронин_2077', 'KiraNet', 'Турбо', 'NullPtr', 'Синт_Лис', 'Arc_Light'];
  const pickName = (used) => { const pool = NAMES.filter(n => !used.includes(n)); return pool[Math.floor(Math.random() * pool.length)] || 'Игрок'; };
  const L = G.LOBBY = { rooms: [], sort: 'asc', at: 0 };

  function genRooms() {
    const pool = G.CASES.filter(c => !c.dia && c.price <= 30000);
    const n = 8 + Math.floor(Math.random() * 5);
    L.rooms = Array.from({ length: n }, (_, i) => {
      const len = 1 + Math.floor(Math.random() * 4);
      const chain = Array.from({ length: len }, () => pool[Math.floor(Math.pow(Math.random(), 1.8) * pool.length)].id);
      const max = 2 + Math.floor(Math.random() * 4);
      const joined = [];
      const cnt = 1 + Math.floor(Math.random() * (max - 1));
      for (let k = 0; k < cnt; k++) joined.push(pickName(joined));
      return { id: 'r' + Date.now() + i, chain, max, joined, cost: chain.reduce((s, id) => s + G.CASE[id].price, 0) };
    });
    L.at = Date.now();
  }
  L.fetchRooms = () => { if (!L.rooms.length || Date.now() - L.at > 45000) genRooms(); return L.rooms; };

  /* ---------- список комнат ---------- */
  G.openRooms = function () {
    if (G.opening) return;
    L.fetchRooms();
    const m = G.modal(`<h3>Комнаты</h3>
      <div class="room-tools"><select id="rmSort" aria-label="Сортировка"><option value="asc">Сначала дешёвые</option><option value="desc">Сначала дорогие</option></select>
        <button class="btn btn-ghost" id="rmRefresh">Обновить</button><button class="btn btn-blue" id="rmCreate">Создать баттл</button></div>
      <div class="rooms" id="rmList"></div>`, { wide: true });
    $('#rmSort', m).value = L.sort;
    const render = () => {
      const list = L.rooms.slice().sort((a, b) => L.sort === 'asc' ? a.cost - b.cost : b.cost - a.cost);
      $('#rmList', m).innerHTML = list.map(r => `<div class="room" data-id="${r.id}">
        <div class="rm-host">${G.icon('user')}<div><b>${G.esc(r.joined[0])}</b><small>${r.chain.length} ${r.chain.length === 1 ? 'кейс' : 'кейса'}</small></div></div>
        <div class="rm-cases">${r.chain.map(id => `<div class="rm-case" title="${G.esc(G.CASE[id].name)}">${G.caseArt(G.CASE[id], 'mini')}<span>${G.esc(G.CASE[id].name)}</span></div>`).join('')}</div>
        <div class="rm-slots">${Array.from({ length: r.max }, (_, i) => `<i class="${i < r.joined.length ? 'on' : ''}"></i>`).join('')}<small>${r.joined.length}/${r.max}</small></div>
        <div class="rm-cost">${G.coin(r.cost)}</div>
        <button class="btn btn-red" data-join="${r.id}">Войти</button></div>`).join('') || '<div class="empty">Открытых комнат нет — создайте свою</div>';
      $$('[data-join]', m).forEach(b => b.onclick = () => { const r = L.rooms.find(x => x.id === b.dataset.join); if (!G.canPay(r.cost)) { G.toast('Недостаточно баксов', 'bad'); return; } m.close(); join(r); });
    };
    $('#rmSort', m).onchange = (e) => { L.sort = e.target.value; render(); };
    $('#rmRefresh', m).onclick = () => { genRooms(); G.sfx.click(); render(); };
    $('#rmCreate', m).onclick = () => { m.close(); G.createRoom(); };
    render();
  };

  /* ---------- ожидание игроков ---------- */
  function waitRoom(chain, max, joined, isHost, onFull) {
    const cost = chain.reduce((s, id) => s + G.CASE[id].price, 0);
    const m = G.modal(`<h3>${isHost ? 'Ваша комната' : 'Комната'}</h3>
      <div class="rm-cases wait">${chain.map(id => `<div class="rm-case">${G.caseArt(G.CASE[id], 'mini')}<span>${G.esc(G.CASE[id].name)}</span></div>`).join('')}</div>
      <div class="wait-info">Вход: <b>${G.coin(cost)}</b> · игроков: <b id="wtCount"></b></div>
      <div class="wait-slots" id="wtSlots"></div>
      <div class="hint" id="wtHint" style="text-align:center">Ожидаем игроков…</div>
      <div class="row"><button class="btn btn-ghost" data-a="cancel">Покинуть комнату</button></div>`, { sticky: true });
    let done = false, timer = null;
    const render = () => {
      $('#wtCount', m).textContent = `${joined.length}/${max}`;
      $('#wtSlots', m).innerHTML = Array.from({ length: max }, (_, i) => {
        const n = joined[i];
        return `<div class="wslot ${n ? 'on' : ''} ${n === G.S.name ? 'me' : ''}">${G.icon('user')}<b>${n ? G.esc(n) : 'Свободно'}</b></div>`;
      }).join('');
    };
    const tick = () => {
      if (done) return;
      if (joined.length >= max) {
        done = true;
        $('#wtHint', m).textContent = 'Все на месте — старт!';
        G.sfx.cash();
        setTimeout(() => { m.remove(); onFull(joined.filter(n => n !== G.S.name)); }, 900);
        return;
      }
      timer = setTimeout(() => { joined.push(pickName(joined)); G.sfx.click(); render(); tick(); }, 900 + Math.random() * 2200);
    };
    $('[data-a=cancel]', m).onclick = () => { done = true; clearTimeout(timer); m.remove(); G.toast('Вы покинули комнату'); };
    $('.modal-x', m).onclick = $('[data-a=cancel]', m).onclick;
    render(); tick();
  }

  function join(r) {
    const joined = r.joined.slice(); joined.push(G.S.name);
    L.rooms = L.rooms.filter(x => x !== r);
    waitRoom(r.chain, r.max, joined, false, (opp) => G.startBattle({ mode: 'players', chain: r.chain, opponents: opp }));
  }

  G.createRoom = function () {
    if (G.opening) return;
    const B = G.S.battle;
    const chain = B.cases.filter(id => G.CASE[id]);
    if (!chain.length) { G.toast('Добавьте кейсы в цепочку', 'bad'); return; }
    const cost = chain.reduce((s, id) => s + G.CASE[id].price, 0);
    if (!G.canPay(cost)) { G.toast('Недостаточно баксов', 'bad'); return; }
    const max = Math.max(2, Math.min(5, B.size || 2));
    waitRoom(chain, max, [G.S.name], true, (opp) => G.startBattle({ mode: 'players', chain, opponents: opp }));
  };
})(window.G);
