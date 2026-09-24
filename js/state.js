/* =========================================================
   STATE: состояние игрока, события, экономика, XP, квесты
   ========================================================= */
(function (G) {
  'use strict';

  /* ---------- Мини-шина событий ---------- */
  const handlers = {};
  G.on = (ev, fn) => { (handlers[ev] = handlers[ev] || []).push(fn); };
  G.emit = (ev, data) => { (handlers[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); };

  /* ---------- Утилиты ---------- */
  G.fmt = (n) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  G.fmtShort = (n) => {
    n = Math.floor(n);
    if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace('.0', '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + 'M';
    if (n >= 1e4) return (n / 1e3).toFixed(0) + 'K';
    return G.fmt(n);
  };
  G.today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  G.rand = Math.random;
  G.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];

  /* ---------- Состояние по умолчанию ---------- */
  function defaults() {
    return {
      v: 1,
      name: 'PlayerOne', photo: '',
      coins: G.CFG.START_COINS, diamonds: G.CFG.START_DIAMONDS, diaFrac: 0,
      level: 1, xp: 0,
      inv: [], uidSeq: 1,
      stats: { opened: 0, battles: 0, battlesWon: 0, upgrades: 0, upgradesWon: 0, contracts: 0, crashes: 0, best: 0, bestItem: null, earned: 0 },
      quests: { day: '', list: [] },
      daily: { last: '', streak: 0 },
      freeCase: {},
      settings: { fast: false, mult: 1, sound: true, caseId: 'kilowatt' },
      fav: [],
      battle: { cases: ['kilowatt'], bots: 4 },
      crashHist: []
    };
  }

  G.S = defaults();

  G.loadState = async function () {
    const d = await G.SDK.load();
    if (d && d.v === 1) {
      const def = defaults();
      G.S = Object.assign(def, d);
      G.S.stats = Object.assign(defaults().stats, d.stats || {});
      G.S.settings = Object.assign(defaults().settings, d.settings || {});
      G.S.battle = Object.assign(defaults().battle, d.battle || {});
      // чистим ссылки на несуществующие предметы
      G.S.inv = (G.S.inv || []).filter(x => G.ITEMS[x.itemId]);
      G.S.battle.cases = (G.S.battle.cases || []).filter(id => G.CASE[id] && !G.CASE[id].dia);
      if (!G.S.battle.cases.length) G.S.battle.cases = ['kilowatt'];
    }
    if (G.CFG.TEST_MODE) {
      G.S.coins = Math.max(G.S.coins, G.CFG.TEST_COINS);
      G.S.diamonds = Math.max(G.S.diamonds, G.CFG.TEST_CHIPS);
    }
    const info = G.SDK.playerInfo();
    if (info.name) G.S.name = info.name;
    if (info.photo) G.S.photo = info.photo;
    G.ensureQuests();
  };

  let lbTimer = null;
  G.save = function (immediate) {
    G.SDK.save(G.S, immediate);
    clearTimeout(lbTimer);
    lbTimer = setTimeout(() => G.SDK.setScore(G.invValue()), 4000);
    G.emit('state');
  };

  /* ---------- Валюта ---------- */
  G.canPay = (n) => G.S.coins >= n;
  G.payDia = function (n) {
    if (G.S.diamonds < n) { G.toast('Недостаточно чипов', 'bad'); return false; }
    G.S.diamonds -= n; return true;
  };
  /** Утешительные алмазы: часть проигранной суммы возвращается алмазами */
  G.consolation = function (lossCoins) {
    if (!(lossCoins > 0)) return 0;
    G.S.diaFrac = (G.S.diaFrac || 0) + lossCoins * G.CFG.CONSOLATION / G.CFG.DIA_COIN;
    const whole = Math.floor(G.S.diaFrac);
    if (whole > 0) {
      G.S.diaFrac -= whole; G.S.diamonds += whole;
      G.toast('+' + whole + ' чипов за проигрыш', 'dia');
      G.emit('dia', whole);
    }
    return whole;
  };
  G.pay = function (n) {
    if (G.S.coins < n) { G.toast('Недостаточно баксов', 'bad'); G.emit('nomoney'); return false; }
    G.S.coins -= n; return true;
  };
  G.addCoins = function (n) { G.S.coins += Math.floor(n); G.S.stats.earned += Math.max(0, n); };

  /* ---------- Инвентарь ---------- */
  function rollWear(r) {
    let x = r(), acc = 0;
    for (const w of G.WEARS) { acc += w.p; if (x < acc) return w.id; }
    return 'FT';
  }
  function rollRarity(r, W) {
    const tot = Object.values(W).reduce((a, b) => a + b, 0);
    let x = r() * tot, acc = 0;
    for (const k in W) { acc += W[k]; if (x < acc) return k; }
    return 'mil';
  }
  /** Выпадение предмета из кейса. Dragon Lore Diamond — никогда (Drop Rate 0%). */
  G.rollCase = function (caseId, r = Math.random) {
    const c = G.CASE[caseId];
    const rar = rollRarity(r, G.caseWeights(c));
    const pool = c.items.filter(i => i.rarity === rar);
    const it = pool[Math.floor(r() * pool.length)];
    return G.makeInst(it.id, rollWear(r), (c.allST || r() < G.ST_CHANCE) && G.canST(it));
  };
  G.makeInst = function (itemId, wear, st) {
    const inst = { uid: 0, itemId, wear: wear || 'FT', st: !!st };
    inst.price = G.instPrice(inst);
    return inst;
  };
  G.addInv = function (insts) {
    insts.forEach(i => {
      i.uid = G.S.uidSeq++;
      i.price = G.instPrice(i);
      G.S.inv.push(i);
      if (i.price > G.S.stats.best) { G.S.stats.best = i.price; G.S.stats.bestItem = { itemId: i.itemId, wear: i.wear, st: i.st }; }
    });
  };
  G.findInv = (uid) => G.S.inv.find(x => x.uid === uid);
  G.removeInv = function (uids) {
    const set = new Set(uids);
    G.S.inv = G.S.inv.filter(x => !set.has(x.uid));
  };
  G.sellInv = function (uids) {
    const set = new Set(uids);
    let sum = 0;
    G.S.inv.forEach(x => { if (set.has(x.uid)) sum += G.instPrice(x); });
    G.removeInv(uids);
    G.addCoins(sum);
    if (sum > 0) G.questProgress('sell', sum);
    return sum;
  };
  G.invValue = () => G.S.inv.reduce((s, x) => s + G.instPrice(x), 0);

  /* ---------- Опыт и уровни ---------- */
  G.addXP = function (n) {
    G.S.xp += Math.floor(n);
    let ups = 0;
    while (G.S.xp >= G.xpForLevel(G.S.level)) {
      G.S.xp -= G.xpForLevel(G.S.level);
      G.S.level++; ups++;
      const coins = 300 * G.S.level, dia = 1;
      G.addCoins(coins); G.S.diamonds += dia;
      const unlocked = [];
      G.emit('levelup', { level: G.S.level, coins, dia, unlocked });
    }
    return ups;
  };
  G.isUnlocked = () => true;

  /* ---------- Квесты ---------- */
  G.ensureQuests = function () {
    const day = G.today();
    if (G.S.quests.day === day && G.S.quests.list.length) return;
    const r = G.seeded(day + ':' + (G.S.name || ''));
    const pool = G.QUEST_POOL.slice();
    const list = [];
    for (let i = 0; i < 3; i++) {
      const q = pool.splice(Math.floor(r() * pool.length), 1)[0];
      list.push({ id: q.id, n: q.n[Math.floor(r() * q.n.length)], p: 0, claimed: false });
    }
    G.S.quests = { day, list };
  };
  G.questDef = (id) => G.QUEST_POOL.find(q => q.id === id);
  G.questProgress = function (id, amount = 1) {
    G.ensureQuests();
    let changed = false;
    G.S.quests.list.forEach(q => {
      if (q.id === id && !q.claimed && q.p < q.n) {
        q.p = Math.min(q.n, q.p + amount); changed = true;
        if (q.p >= q.n) G.toast('✅ Квест выполнен: ' + G.questDef(id).text.replace('{n}', q.n), 'good');
      }
    });
    if (changed) G.emit('quests');
  };
  G.claimQuest = function (idx) {
    const q = G.S.quests.list[idx];
    if (!q || q.claimed || q.p < q.n) return false;
    const rw = G.questDef(q.id).reward;
    q.claimed = true;
    G.addCoins(rw.coins); G.S.diamonds += rw.diamonds || 0; G.addXP(rw.xp || 0);
    G.save();
    return rw;
  };
  G.questsReady = () => G.S.quests.list.filter(q => !q.claimed && q.p >= q.n).length;

  /* ---------- Ежедневный бонус ---------- */
  G.dailyAvailable = () => G.S.daily.last !== G.today();
  G.claimDaily = function () {
    if (!G.dailyAvailable()) return null;
    const y = new Date(Date.now() - 86400000);
    const yStr = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    G.S.daily.streak = (G.S.daily.last === yStr) ? (G.S.daily.streak % 7) + 1 : 1;
    G.S.daily.last = G.today();
    const rw = G.DAILY[G.S.daily.streak - 1];
    G.addCoins(rw.coins); G.S.diamonds += rw.diamonds || 0;
    G.save(true);
    return rw;
  };

  /* ---------- Реклама за монеты ---------- */
  G.adReward = () => G.CFG.AD_REWARD_BASE;
})(window.G);
