/* =========================================================
   CONTRACTS: 3–10 любых предметов → 1 новый предмет.
   Формула: цель = сумма вклада × 0.88 × случайный множитель
   (логнормальный, σ = 0.7; бонус +1% за каждый предмет сверх трёх).
   Из каталога берётся предмет, ближайший к цели по цене.
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;
  const MIN = 3, MAX = 10, BASE = 0.88, SIGMA = 0.7;
  let sel = [];

  const pool = () => G.CATALOG.filter(i => !i.special && (i.kind === 'weapon' || i.kind === 'knife' || i.kind === 'glove'));
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const factor = (n) => BASE * (1 + Math.max(0, n - MIN) * 0.01);

  /** Результат контракта */
  G.contractRoll = function (sum, n) {
    const V = sum * factor(n) * Math.exp(SIGMA * gauss() - SIGMA * SIGMA / 2);
    let best = null, bd = Infinity, bw = 'FT';
    pool().forEach(it => G.WEARS.forEach(w => {
      const p = it.base * w.m;
      const d = Math.abs(Math.log(p) - Math.log(V)) + Math.random() * 0.08;
      if (d < bd) { bd = d; best = it; bw = w.id; }
    }));
    return G.makeInst(best.id, bw, false);
  };

  G.renderContracts = function () {
    sel = sel.filter(uid => G.findInv(uid));
    const slots = $('#ctSlots'); slots.innerHTML = '';
    for (let i = 0; i < MAX; i++) {
      const uid = sel[i];
      if (uid) {
        const inst = G.findInv(uid), it = G.ITEMS[inst.itemId];
        const s = G.h(`<div class="cslot f" style="--rc:${G.RAR[it.rarity].color}"><img src="${G.itemSrc(it)}" alt=""><small>${G.fmtShort(G.instPrice(inst))}</small></div>`);
        s.onclick = () => { sel.splice(i, 1); G.sfx.click(); G.renderContracts(); };
        slots.appendChild(s);
      } else slots.appendChild(G.h(`<div class="cslot">${i + 1}</div>`));
    }
    const sum = sel.reduce((s, u) => s + G.instPrice(G.findInv(u)), 0);
    $('#ctCount').textContent = `${sel.length} / ${MAX}`;
    $('#ctSum').innerHTML = G.coin(sum);
    $('#ctRange').innerHTML = sel.length >= MIN ? `${G.coin(sum * 0.25, true)} — ${G.coin(sum * 3, true)}` : `минимум ${MIN} предмета`;
    $('#ctGo').disabled = sel.length < MIN;

    const grid = $('#ctInv'); grid.innerHTML = '';
    const inv = G.S.inv.filter(x => x.itemId !== G.DL.id).sort((a, b) => G.instPrice(b) - G.instPrice(a));
    if (!inv.length) grid.innerHTML = '<div class="empty">Инвентарь пуст</div>';
    inv.slice(0, 300).forEach(inst => {
      const c = G.itemCard(inst, { short: true });
      if (sel.includes(inst.uid)) c.classList.add('sel');
      else if (sel.length >= MAX) c.classList.add('dim');
      c.onclick = () => {
        const i = sel.indexOf(inst.uid);
        if (i >= 0) sel.splice(i, 1); else if (sel.length < MAX) sel.push(inst.uid);
        G.sfx.click(); G.renderContracts();
      };
      grid.appendChild(c);
    });
  };

  G.initContracts = function () {
    $('#ctGo').onclick = () => {
      if (sel.length < MIN) return;
      const sum = sel.reduce((s, u) => s + G.instPrice(G.findInv(u)), 0);
      const res = G.contractRoll(sum, sel.length);
      G.removeInv(sel); sel = [];
      G.addInv([res]);
      G.S.stats.contracts++;
      G.questProgress('contract', 1);
      G.addXP(Math.min(1500, Math.round(sum / 20)));
      G.consolation(sum - G.instPrice(res));
      G.save(true);
      G.sfx.whoosh();
      $$('#ctSlots .cslot.f').forEach(s => s.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.2) rotate(180deg)', opacity: 0 }], { duration: 600, fill: 'forwards' }));
      setTimeout(() => {
        const R = G.RAR[G.ITEMS[res.itemId].rarity];
        G.sfx.win(R.tier);
        if (R.tier >= G.RAR.cov.tier) G.confetti(R.color);
        const m = G.modal(`<h3>Контракт выполнен</h3><div style="max-width:240px;margin:0 auto" id="ctRes"></div>
          <div class="hint" style="text-align:center;margin-top:10px">Вклад: ${G.fmt(sum)} → <b style="color:${G.instPrice(res) >= sum ? 'var(--green)' : 'var(--red)'}">${G.fmt(G.instPrice(res))}</b></div>
          <div class="row"><button class="btn ctrl-danger" data-a="sell">Продать</button><button class="btn btn-ghost" data-a="ok">Забрать</button></div>`);
        $('#ctRes', m).appendChild(G.itemCard(res));
        $('[data-a=ok]', m).onclick = () => m.close();
        $('[data-a=sell]', m).onclick = () => { G.sellInv([res.uid]); G.sfx.coin(); G.save(); m.close(); G.refreshAll(); };
        G.refreshAll();
      }, 650);
    };
  };
})(window.G);
