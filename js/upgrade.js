/* =========================================================
   UPGRADE: донор(ы) → цель. Шанс = донор/цель × 94%.
   Единственный путь к AWP | Dragon Lore Diamond.
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;
  const U = { donors: [], target: null, spinning: false, angle: 0, sectorStart: 0, coins: 0 };
  G.UPG = U;

  const targetInst = (id) => G.makeInst(id, 'FN', false);
  const targetPrice = (id) => G.instPrice(targetInst(id));
  const donorSum = () => U.donors.reduce((s, u) => { const x = G.findInv(u); return s + (x ? G.instPrice(x) : 0); }, 0);

  G.upgradeChance = function (sum, tprice) {
    if (!tprice) return 0;
    return Math.min(G.CFG.UPGRADE_MAX_CHANCE, sum / tprice * 100 * G.CFG.UPGRADE_EDGE);
  };
  // Сколько баксов можно добавить: не больше баланса и так, чтобы шанс не превысил максимум
  function maxCoins() {
    if (!U.target) return 0;
    const tp = targetPrice(U.target);
    return Math.max(0, Math.min(G.S.coins, Math.floor(tp * G.CFG.UPGRADE_MAX_CHANCE / 100 / G.CFG.UPGRADE_EDGE - donorSum())));
  }
  function updateChanceUI() {
    const skins = donorSum();
    U.coins = Math.min(U.coins, maxCoins());
    const sum = skins + U.coins, tp = U.target ? targetPrice(U.target) : 0;
    const chance = (U.target && !dlBlocked(skins)) ? G.upgradeChance(sum, tp) : 0;
    $('#upCoinsVal').textContent = '$' + G.fmt(U.coins);
    const r = $('#upCoins'); r.max = maxCoins(); r.value = U.coins; r.disabled = U.spinning || !U.target || !+r.max;
    $('#upChance').textContent = chance ? (chance < 1 ? chance.toFixed(2) : chance.toFixed(1)) + '%' : '0%';
    $('#upGo').disabled = U.spinning || !chance || (!U.donors.length && !U.coins) || tp <= sum;
    $$('#upBal [data-q]').forEach(b => { b.disabled = r.disabled; });
    if (!U.spinning) drawWheel(chance);
  }
  function dlBlocked(sum) { return U.target === G.DL.id && sum < G.CFG.DL_MIN_DONOR; }

  function drawWheel(chance) {
    const svg = $('#upSvg');
    const R = 96, cx = 110, cy = 110;
    const a0 = U.sectorStart, a1 = a0 + chance / 100 * 360;
    const pt = (a, r) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
    const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R);
    const large = (a1 - a0) > 180 ? 1 : 0;
    const sector = chance >= 99.99 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#ug)" stroke-width="16"/>`
      : chance > 0 ? `<path d="M${x0} ${y0} A${R} ${R} 0 ${large} 1 ${x1} ${y1}" fill="none" stroke="url(#ug)" stroke-width="16" stroke-linecap="butt"/>` : '';
    const ticks = Array.from({ length: 60 }, (_, i) => { const [a, b] = pt(i * 6, 80), [c, d] = pt(i * 6, i % 5 ? 76 : 72); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="rgba(255,255,255,${i % 5 ? .12 : .3})" stroke-width="2"/>`; }).join('');
    svg.innerHTML = `<defs><linearGradient id="ug" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5ef91"/><stop offset="1" stop-color="#69cdb1"/></linearGradient>
      <radialGradient id="uc"><stop offset="0" stop-color="#2b483c"/><stop offset="1" stop-color="#102426"/></radialGradient></defs>
      <circle cx="${cx}" cy="${cy}" r="108" fill="url(#uc)" stroke="rgba(158,236,191,.44)" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(146,190,166,.27)" stroke-width="16"/>
      ${sector}${ticks}
      <g id="upArrow" style="transform-origin:110px 110px;transform:rotate(${U.angle}deg)">
        <path d="M110 6 L118 26 L110 22 L102 26 Z" fill="#dbf2a0" style="filter:drop-shadow(0 0 5px #bde596)"/>
        <line x1="110" y1="24" x2="110" y2="56" stroke="#dbf2a0" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      </g>`;
  }

  function pickButton(box, label, head) {
    const button = G.h(`<button class="upgrade-pick" type="button" aria-controls="${head}">${label}</button>`);
    button.onclick = () => {
      const node = $('#' + head), main = $('#main');
      const top = node.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 12;
      main.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      node.focus({ preventScroll: true });
    };
    box.appendChild(button);
  }

  G.renderUpgrade = function () {
    U.donors = U.donors.filter(u => G.findInv(u));
    if (!U.donors.length) U.k = 0;
    const sum = donorSum();
    // донор
    const dBox = $('#upDonor'); dBox.innerHTML = '';
    if (!U.donors.length) pickButton(dBox, 'Выбрать до 6 скинов', 'upInventoryHead');
    U.donors.forEach(u => {
      const c = G.itemCard(G.findInv(u), { short: true });
      if (U.donors.length > 1) c.classList.add('mini');
      c.onclick = () => { if (U.spinning) return; U.donors = U.donors.filter(x => x !== u); G.renderUpgrade(); };
      dBox.appendChild(c);
    });
    $('#upDonorSum').innerHTML = sum ? G.coin(sum, true) : '';
    // цель
    const tBox = $('#upTarget'); tBox.innerHTML = '';
    const tp = U.target ? targetPrice(U.target) : 0;
    if (U.target) {
      const c = G.itemCard(targetInst(U.target));
      c.onclick = () => { if (U.spinning) return; U.target = null; G.renderUpgrade(); };
      tBox.appendChild(c);
      if (dlBlocked(sum)) tBox.appendChild(G.h(`<div class="hint" style="width:100%;text-align:center;color:var(--red)">Нужно сжечь скины на сумму от ${G.fmtShort(G.CFG.DL_MIN_DONOR)}</div>`));
    } else pickButton(tBox, 'Выбрать цель', 'upTargetsHead');
    G.$$('#upMult button').forEach(b => { b.classList.toggle('on', +b.dataset.k === U.k); b.disabled = U.spinning; });
    updateChanceUI();

    // инвентарь
    const inv = $('#upInv'); inv.innerHTML = '';
    const items = G.S.inv.slice().sort((a, b) => G.instPrice(b) - G.instPrice(a));
    if (!items.length) inv.innerHTML = '<div class="empty">Инвентарь пуст</div>';
    items.forEach(inst => {
      if (inst.itemId === G.DL.id) return;
      const c = G.itemCard(inst, { short: true });
      if (U.donors.includes(inst.uid)) c.classList.add('sel');
      c.onclick = () => {
        if (U.spinning) return;
        const i = U.donors.indexOf(inst.uid);
        if (i >= 0) U.donors.splice(i, 1);
        else if (U.donors.length < 6) U.donors.push(inst.uid);
        else G.toast('Максимум 6 доноров', 'bad');
        G.sfx.click(); G.renderUpgrade();
      };
      inv.appendChild(c);
    });

    // каталог целей
    const q = ($('#upSearch').value || '').trim().toLowerCase();
    const cat = $('#upCat'); cat.innerHTML = '';
    // Фильтр целей: от «донор × множитель» и дороже (по возрастанию цены)
    const minP = U.k ? sum * U.k : Math.max(sum * 1.05, 1);
    const list = G.CATALOG.map(it => [it, targetPrice(it.id)])
      .filter(([it, p]) => p >= minP && (!q || it.name.toLowerCase().includes(q)))
      .sort((a, b) => a[1] - b[1]).slice(0, 120).map(x => x[0]);
    if (!list.length) cat.innerHTML = '<div class="empty">Нет подходящих целей</div>';
    list.forEach(it => {
      const c = G.itemCard(targetInst(it.id), { short: true });
      if (U.target === it.id) c.classList.add('sel');
      c.onclick = () => { if (!U.spinning) { U.target = it.id; G.sfx.click(); G.renderUpgrade(); } };
      cat.appendChild(c);
    });
  };

  async function go() {
    if (U.spinning) return;
    const skins = donorSum(), coins = Math.min(U.coins, maxCoins()), tp = targetPrice(U.target);
    if (dlBlocked(skins)) return;
    const sum = skins + coins;
    const chance = G.upgradeChance(sum, tp);
    if (!chance || (!U.donors.length && !coins)) return;
    if (U.target === G.DL.id || sum > G.S.coins * 5 && sum > 100000) {
      const ok = await G.confirm('Рискнуть?', `Шанс успеха <b>${chance.toFixed(2)}%</b>. При неудаче ставка $${G.fmt(sum)} сгорит.`, 'Апгрейд', 'btn-blue');
      if (!ok) return;
    }
    if (coins && !G.pay(coins)) return;
    U.coins = 0;
    U.spinning = true;
    G.SDK.gameplayStart();
    G.sfx.unlock();
    const donors = U.donors.slice(), target = U.target;
    const win = Math.random() * 100 < chance;
    // выгружаем доноров сразу (защита от перезагрузки)
    G.removeInv(donors);
    let inst = null;
    if (win) { inst = targetInst(target); G.addInv([inst]); G.S.stats.upgradesWon++; }
    G.S.stats.upgrades++;
    G.questProgress('upgrade', 1);
    G.save(true);
    $('#upGo').disabled = true;

    const span = chance / 100 * 360;
    const margin = Math.min(span * 0.15, 3);
    let local = win ? U.sectorStart + margin + Math.random() * Math.max(0.01, span - 2 * margin)
      : U.sectorStart + span + margin + Math.random() * Math.max(0.01, 360 - span - 2 * margin);
    const from = U.angle;
    const to = from - (from % 360) + 360 * 6 + (local % 360);
    const arrow = $('#upArrow');
    const dur = 4200;
    await new Promise(res => {
      let t0 = null, lastSeg = -1;
      const f = (ts) => {
        if (t0 === null) t0 = ts;
        const t = Math.min(1, (ts - t0) / dur);
        U.angle = from + (to - from) * G.easeOut(t);
        arrow.style.transform = `rotate(${U.angle}deg)`;
        const seg = Math.floor(U.angle / 12); if (seg !== lastSeg) { lastSeg = seg; G.sfx.tick(); }
        if (t < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
    U.angle = U.angle % 360;
    U.spinning = false;
    G.SDK.gameplayStop();
    U.donors = [];
    if (win && target === G.DL.id) {
      G.legendScreen(inst);
      U.target = null;
    } else if (win) {
      G.sfx.win(6); G.confetti('#22e39a', 100);
      const m = G.modal(`<h3>Апгрейд успешен!</h3><div style="max-width:240px;margin:0 auto" id="upRes"></div>
        <div class="row"><button class="btn btn-ghost" data-a="ok">Отлично</button></div>`);
      $('#upRes', m).appendChild(G.itemCard(inst));
      if (typeof G.feedPush === 'function') G.feedPush([inst]);
      $('[data-a=ok]', m).onclick = () => m.close();
      U.target = null;
    } else {
      G.sfx.lose();
      G.toast('💥 Апгрейд не удался — скины сгорели', 'bad');
      G.consolation(sum);
    }
    U.sectorStart = Math.floor(Math.random() * 360);
    G.refreshAll();
  }

  /** Кнопки x1.5…x10 — фильтруют список целей: от «донор × k» и дороже */
  function setMult(k) {
    if (U.spinning) return;
    if (!donorSum()) { G.toast('Сначала выберите свой скин', 'bad'); return; }
    U.k = U.k === k ? 0 : k;
    if (U.target && U.k && targetPrice(U.target) < donorSum() * U.k) U.target = null;
    G.sfx.click(); G.renderUpgrade();
    const cat = $('#upCat'); if (cat) cat.scrollTop = 0;
  }

  /** Экран-ачивка за «Драконью легенду» */
  G.legendScreen = function (inst) {
    const S = G.S;
    const first = !S.achievements || !S.achievements.dragon;
    S.achievements = S.achievements || {};
    if (first) S.achievements.dragon = { date: Date.now(), upgrades: S.stats.upgrades, opened: S.stats.opened };
    G.save(true);
    const a = S.achievements.dragon;
    const d = new Date(a.date);
    const ov = G.h(`<div class="legend-screen">
      <div class="lg-rays"></div><div class="lg-grid"></div>
      <div class="lg-box">
        <div class="lg-kicker">ДОСТИЖЕНИЕ ОТКРЫТО</div>
        <h2 class="lg-title" data-text="ДРАКОНИЙ ЛОРД">ДРАКОНИЙ ЛОРД</h2>
        <div class="lg-item"><img src="${G.itemSrc(G.DL)}" alt=""></div>
        <div class="lg-name">${G.esc(G.DL.name)}</div>
        <div class="lg-price">${G.coin(G.DL.base)}</div>
        <div class="lg-stats">
          <div><small>Апгрейдов</small><b>${G.fmt(a.upgrades)}</b></div>
          <div><small>Кейсов открыто</small><b>${G.fmt(a.opened)}</b></div>
          <div><small>Дата</small><b>${d.toLocaleDateString('ru-RU')}</b></div>
        </div>
        <div class="lg-badge">${G.icon('trophy')} Значок «Драконий лорд» добавлен в профиль</div>
        <button class="btn btn-gold btn-big" data-a="ok">ЗАБРАТЬ ЛЕГЕНДУ</button>
      </div></div>`);
    document.body.appendChild(ov);
    G.sfx.win(7); setTimeout(() => G.sfx.level(), 500); setTimeout(() => G.sfx.win(7), 1100);
    const box = G.$('.lg-box', ov);
    const burst = () => { G.confetti('#fcee0a', 90); G.confetti('#00f0ff', 70); G.confetti('#ff2a6d', 60); document.querySelectorAll('body > .confetti').forEach(el => ov.insertBefore(el, box)); };
    burst(); const t1 = setTimeout(burst, 900), t2 = setTimeout(burst, 1900);
    $('[data-a=ok]', ov).onclick = () => { clearTimeout(t1); clearTimeout(t2); ov.classList.add('out'); setTimeout(() => ov.remove(), 400); G.refreshAll(); };
  };

  G.initUpgrade = function () {
    $('#upGo').onclick = go;
    $('#upCoins').oninput = (e) => { U.coins = +e.target.value; updateChanceUI(); };
    $$('#upBal [data-q]').forEach(b => b.onclick = () => { if (U.spinning) return; U.coins = Math.floor(maxCoins() * +b.dataset.q); G.sfx.click(); updateChanceUI(); });
    $('#upMult').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) setMult(+b.dataset.k); };
    $('#upSearch').oninput = () => G.renderUpgrade();
  };
  G.upgradeWith = function (uids) { if (U.spinning) return; U.donors = uids.slice(0, 6); U.k = 0; G.go('upgrade'); };
})(window.G);
