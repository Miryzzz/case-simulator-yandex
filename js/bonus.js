/* =========================================================
   BONUS: ежедневный бонус, квесты, обмен алмазов, статистика
   ========================================================= */
(function (G) {
  'use strict';
  const $ = G.$, $$ = G.$$;

  function rewardHTML(rw) {
    return `<span>${G.coin(rw.coins, true)}</span>${rw.diamonds ? `<span class="d">${G.dia(rw.diamonds)}</span>` : ''}`;
  }

  G.renderBonus = function () {
    G.ensureQuests();
    const S = G.S;
    // --- daily
    const avail = G.dailyAvailable();
    const y = new Date(Date.now() - 86400000);
    const yStr = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    const base = avail ? (S.daily.last === yStr ? S.daily.streak % 7 : 0) : S.daily.streak;
    $('#daily').innerHTML = G.DAILY.map((rw, i) => {
      const isDone = i < base;
      const isNow = avail && i === base;
      return `<div class="dday ${isDone ? 'done' : ''} ${isNow ? 'now' : ''}"><div class="dn">День ${i + 1}</div><div class="dr">${rewardHTML(rw)}</div></div>`;
    }).join('');
    const now = $('#daily .dday.now');
    if (now) now.onclick = () => {
      const rw = G.claimDaily();
      if (!rw) return;
      G.sfx.coin(); G.confetti('#f5b83d', 40);
      G.toast(`🎁 Бонус дня ${S.daily.streak}: +$${G.fmt(rw.coins)}` + (rw.diamonds ? ` +${rw.diamonds} чипов` : ''), 'gold');
      G.refreshAll();
    };

    // --- quests
    $('#quests').innerHTML = S.quests.list.map((q, i) => {
      const d = G.questDef(q.id);
      const pct = Math.min(100, q.p / q.n * 100);
      const ready = !q.claimed && q.p >= q.n;
      return `<div class="quest ${q.claimed ? 'claimed' : ''}">
        <div class="qt"><div class="qn">${d.text.replace('{n}', G.fmt(q.n))}</div><div class="qbar"><i style="width:${pct}%"></i></div><div class="qp">${G.fmt(q.p)} / ${G.fmt(q.n)}</div></div>
        <div class="qr"><span>${G.coin(d.reward.coins, true)}</span><span style="color:#8ff6ff">${G.dia(d.reward.diamonds)}</span></div>
        <button class="btn ${ready ? 'btn-green' : 'btn-ghost'}" data-q="${i}" ${ready ? '' : 'disabled'}>${q.claimed ? '✓' : 'Забрать'}</button></div>`;
    }).join('');
    $$('#quests [data-q]').forEach(b => b.onclick = () => {
      const rw = G.claimQuest(+b.dataset.q);
      if (rw) { G.sfx.coin(); G.toast(`Награда: +$${G.fmt(rw.coins)}, +${rw.diamonds} чипов, +${rw.xp} XP`, 'good'); G.refreshAll(); }
    });

  };
})(window.G);
