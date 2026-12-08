/* =========================================================
   PROFILE: карточка профиля сверху + инвентарь снизу
   (продажа скинов, выбор, отправка в апгрейд)
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$;
  let sel = new Set();

  function sorted() {
    const mode = $('#invSort').value;
    const inv = G.S.inv.slice();
    if (mode === 'price-desc') inv.sort((a, b) => G.instPrice(b) - G.instPrice(a));
    if (mode === 'price-asc') inv.sort((a, b) => G.instPrice(a) - G.instPrice(b));
    if (mode === 'new') inv.sort((a, b) => b.uid - a.uid);
    if (mode === 'rarity') inv.sort((a, b) => G.RAR[G.ITEMS[b.itemId].rarity].tier - G.RAR[G.ITEMS[a.itemId].rarity].tier || G.instPrice(b) - G.instPrice(a));
    return inv;
  }

  function updateTools() {
    sel.forEach(u => { if (!G.findInv(u)) sel.delete(u); });
    const sum = [...sel].reduce((s, u) => s + G.instPrice(G.findInv(u)), 0);
    const sb = $('#invSellSel');
    sb.disabled = !sel.size;
    sb.innerHTML = sel.size ? `Продать (${sel.size}) · ${G.fmtShort(sum)}` : 'Продать выбранные';
    $('#invUpgradeSel').disabled = !sel.size || sel.size > 6;
    $('#invSelAll').textContent = sel.size ? 'Снять выбор' : 'Выбрать все';
  }

  function renderCard() {
    const S = G.S, st = S.stats;
    const need = G.xpForLevel(S.level);
    const bestHTML = st.bestItem ? G.itemCard(Object.assign({ uid: 0 }, st.bestItem)).outerHTML : '<div class="empty small">Пока нет</div>';
    const av = S.photo ? `style="background-image:url('${S.photo}')"` : '';
    $('#profCard').innerHTML = `
      <div class="pc-main">
        <div class="pc-info">
          <div class="pc-name">${G.esc(S.name)} <b class="lvl"><i>LVL</i>${S.level}</b>${S.achievements && S.achievements.dragon ? `<span class="pc-ach" title="Получена «Драконья легенда»">${G.icon('trophy')} Драконий лорд</span>` : ''}</div>
          <div class="xpbar big"><i style="width:${Math.min(100, S.xp / need * 100)}%"></i><span>${G.fmt(S.xp)} / ${G.fmt(need)} XP</span></div>
          <div class="pc-bal"><span>${G.coin(S.coins)}</span><span class="d">${G.dia(S.diamonds)}</span></div>
        </div>
        <button class="btn btn-ghost" id="pcLb">${G.icon('trophy')} Лидеры</button>
      </div>
      <div class="pc-stats">
        <div class="stat"><small>Кейсов открыто</small><b>${G.fmt(st.opened)}</b></div>
        <div class="stat"><small>Баттлы / победы</small><b>${st.battles} / ${st.battlesWon}</b></div>
        <div class="stat"><small>Апгрейды / успешно</small><b>${st.upgrades} / ${st.upgradesWon}</b></div>
        <div class="stat"><small>Контракты</small><b>${st.contracts}</b></div>
        <div class="stat"><small>Раунды краша</small><b>${st.crashes}</b></div>
        <div class="stat"><small>Инвентарь</small><b>${G.coin(G.invValue(), true)}</b></div>
      </div>
      <div class="pc-best"><small>Лучший дроп</small>${bestHTML}</div>`;
    $('#pcLb').onclick = () => G.showLeaderboard();
  }

  G.renderProfile = function () { renderCard(); G.renderInventory(); };

  G.renderInventory = function () {
    $('#invCount').textContent = G.S.inv.length;
    $('#invValue').innerHTML = G.coin(G.invValue());
    const grid = $('#invGrid'); grid.innerHTML = '';
    const inv = sorted();
    $('#invTools').hidden = !inv.length;
    $('#invEmpty').hidden = Boolean(inv.length);
    grid.hidden = !inv.length;
    const frag = document.createDocumentFragment();
    inv.slice(0, 400).forEach(inst => {
      const c = G.itemCard(inst);
      c.classList.toggle('sel', sel.has(inst.uid));
      c.setAttribute('role', 'button');
      c.setAttribute('aria-pressed', String(sel.has(inst.uid)));
      c.tabIndex = 0;
      c.onkeydown = e => {
        if (e.target !== c || e.repeat || !['Enter', ' '].includes(e.key)) return;
        e.preventDefault(); c.click();
      };
      c.onclick = () => {
        if (sel.has(inst.uid)) sel.delete(inst.uid); else sel.add(inst.uid);
        c.classList.toggle('sel', sel.has(inst.uid));
        c.setAttribute('aria-pressed', String(sel.has(inst.uid)));
        G.sfx.click(); updateTools();
      };
      frag.appendChild(c);
    });
    grid.appendChild(frag);
    if (inv.length > 400) grid.appendChild(G.h(`<div class="empty">Показаны 400 из ${inv.length}. Продайте дешёвые скины, чтобы увидеть остальные.</div>`));
    updateTools();
  };

  G.initInventory = function () {
    $('#invOpenCase').onclick = () => { if (G.selectCatalogGroup) G.selectCatalogGroup('all'); G.go('home'); };
    $('#invSort').onchange = () => G.renderInventory();
    $('#invSelAll').onclick = () => {
      if (sel.size) sel.clear(); else G.S.inv.forEach(x => { if (x.itemId !== G.DL.id) sel.add(x.uid); });
      G.renderInventory();
    };
    $('#invSellSel').onclick = async () => {
      const uids = [...sel];
      const sum = uids.reduce((s, u) => s + G.instPrice(G.findInv(u)), 0);
      if (uids.length > 1 || sum > 50000) {
        const ok = await G.confirm('Продать скины?', `${uids.length} шт. за <b>$${G.fmt(sum)}</b>`, 'Продать', 'btn-gold');
        if (!ok) return;
      }
      G.sellInv(uids); sel.clear();
      G.sfx.coin(); G.toast('Продано на ' + G.fmt(sum) + ' $', 'good');
      G.save(); G.renderProfile();
    };
    $('#invUpgradeSel').onclick = () => { const u = [...sel]; sel.clear(); G.upgradeWith(u); };
  };
})(window.G);
