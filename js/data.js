/* =========================================================
   DATA: редкости, износ, кейсы, каталог предметов, экономика
   Все цены генерируются детерминированно (seeded RNG), чтобы
   сохранения ссылались на стабильные itemId.
   ========================================================= */
window.G = window.G || {};

(function (G) {
  'use strict';

  /* ---------- Константы экономики ---------- */
  G.CFG = {
    RTP: 0.84,               // возврат большинства кейсов (чаще не окупаются)
    RTP_FAIR: 0.95,          // «честные» кейсы
    UPGRADE_EDGE: 0.94,      // множитель шанса апгрейда
    UPGRADE_MAX_CHANCE: 90,  // потолок шанса, %
    CRASH_EDGE: 0.94,        // P(краш ≥ x) = 0.94 / x
    CONTRACT_RTP: 0.905, // даёт фактический RTP ≈ 93% с учётом дискретного выбора
    DL_MIN_DONOR: 10000000,  // мин. сумма доноров для Dragon Lore Diamond
    TEST_MODE: true,         // ТЕСТ: при каждом запуске пополняет баланс. Перед релизом поставить false!
    TEST_COINS: 50000000,
    TEST_CHIPS: 100000,
    START_COINS: 3000,
    START_DIAMONDS: 10,
    AD_REWARD_BASE: 100,
    FREE_CASE_COOLDOWN: 30 * 60 * 1000,
    INTERSTITIAL_COOLDOWN: 65 * 1000,
    LEADERBOARD: 'inventoryValue',
    DIA_COIN: 250,           // 1 алмаз ≈ 100 монет (для баланса алмазных кейсов)
    CONSOLATION: 0.033,       // 5% проигранной суммы возвращается алмазами
    DIA_RTP: 0.95,
    USE_IMG_DIR: false,      // true → брать картинки из img/items/<id>.png (с запасным процедурным артом)
    IMG_DIR: 'img/items/',
    USE_MODEL_IMG: false,    // true → одна картинка на модель: img/models/<модель>.png (ak, awp, m4, deagle, k_karambit…)
    MODEL_DIR: 'img/models/',
    USE_CASE_ITEM_DIR: false, // true → предмет на обложке кейса из img/case-items/<id кейса>.png
    CASE_ITEM_DIR: 'img/case-items/'
  };

  /* ---------- Seeded RNG ---------- */
  function hashStr(s) {
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return (h >>> 0);
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  G.seeded = (s) => mulberry32(hashStr(String(s)));

  /* ---------- Редкости (как в CS2) ---------- */
  G.RARITIES = [
    { id: 'cons', name: 'Ширпотреб',          color: '#b0c3d9', base: 5 },
    { id: 'ind',  name: 'Промышленное',       color: '#5e98d9', base: 15 },
    { id: 'mil',  name: 'Армейское',          color: '#4b69ff', base: 70 },
    { id: 'res',  name: 'Запрещённое',        color: '#8847ff', base: 320 },
    { id: 'cls',  name: 'Засекреченное',      color: '#d32ce6', base: 1600 },
    { id: 'cov',  name: 'Тайное',             color: '#eb4b4b', base: 8500 },
    { id: 'gold', name: '★ Редкий особый',     color: '#e4ae39', base: 80000 },
    { id: 'leg',  name: 'Легендарная',        color: '#5ff3ff', base: 0 }
  ];
  G.RAR = {};
  G.RARITIES.forEach((r, i) => { r.tier = i; G.RAR[r.id] = r; });
  G.OFFICIAL_W = { mil: 79.92, res: 15.98, cls: 3.2, cov: 0.64, gold: 0.26 };
  G.MIXED_W = { cons: 100, ind: 60, mil: 32, res: 8, cls: 2, cov: 0.5, gold: 0.15 };

  /* ---------- Износ ---------- */
  G.WEARS = [
    { id: 'FN', name: 'Прямо с завода',        p: 0.10, m: 1.50 },
    { id: 'MW', name: 'Немного поношенное',    p: 0.25, m: 1.15 },
    { id: 'FT', name: 'После полевых',         p: 0.40, m: 0.95 },
    { id: 'WW', name: 'Поношенное',            p: 0.12, m: 0.80 },
    { id: 'BS', name: 'Закалённое в боях',     p: 0.13, m: 0.70 }
  ];
  G.WEAR = {}; G.WEARS.forEach(w => G.WEAR[w.id] = w);
  G.ST_CHANCE = 0.10; G.ST_MULT = 1.4;
  G.WEAR_MEAN = G.WEARS.reduce((s, w) => s + w.p * w.m, 0) * (1 + G.ST_CHANCE * (G.ST_MULT - 1));
  G.WEAR_ONLY = G.WEARS.reduce((s, w) => s + w.p * w.m, 0);
  G.hasWear = (it) => it.kind === 'weapon' || it.kind === 'knife' || it.kind === 'glove';
  G.canST = (it) => it.kind === 'weapon' || it.kind === 'knife';

  /* ---------- Каталог предметов ---------- */
  const R = G.RAW;
  G.ITEMS = {}; G.CATALOG = [];
  const slug = (s) => s.toLowerCase().replace(/★/g, '').replace(/[^a-z0-9а-яё]+/gi, '_').replace(/^_|_$/g, '');
  const jit = (key, lo, hi) => lo + G.seeded('p:' + key)() * (hi - lo);
  function add(it) {
    it.id = slug(it.en || it.name);
    if (G.ITEMS[it.id]) return G.ITEMS[it.id];
    G.ITEMS[it.id] = it; G.CATALOG.push(it);
    return it;
  }
  const RUW = (w) => G.RU.WEAPON[w] || w;
  const RUS = {}; G.RU.SKIN.split(';').forEach(x => { const i = x.indexOf('='); RUS[x.slice(0, i)] = x.slice(i + 1); });
  const RUF = {}; G.RU.FINISH.split(';').forEach(x => { const i = x.indexOf('='); RUF[x.slice(0, i)] = x.slice(i + 1); });
  function weaponSkin(weapon, skin, rarity) {
    const en = weapon + ' | ' + skin;
    const pop = Math.pow(R.WEAPON_POP[weapon] || 0.7, rarity === 'cons' || rarity === 'ind' ? 0.3 : 0.8);
    const base = Math.max(1, Math.round(G.RAR[rarity].base * pop * jit(en, 0.6, 1.6) * (R.FAMOUS[en] || 1)));
    const w = RUW(weapon), sk = RUS[skin] || skin;
    return add({ kind: 'weapon', wkey: weapon, weapon: w, orig: skin, skin: sk, en, name: w + ' | ' + sk, rarity, arch: R.WEAPON_ARCH[weapon] || 'ak', base });
  }
  const pairs = (str) => str.split(';').filter(Boolean).map(x => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });

  // Ножи
  const KNIVES = {};
  Object.keys(R.KNIFE_GROUPS).forEach(g => {
    const [types, fsets] = R.KNIFE_GROUPS[g];
    KNIVES[g] = [];
    types.forEach(t => {
      const [arch, tpop] = R.KNIFE_TYPES[t];
      fsets.forEach(fs => R.KNIFE_FINISH[fs].forEach(f => {
        const en = '★ ' + t + (f === 'Vanilla' ? '' : ' | ' + f);
        const base = Math.round(G.RAR.gold.base * tpop * (R.FINISH_POP[f] || 1) * jit(en, 0.75, 1.3));
        const w = '★ ' + RUW(t), sk = RUF[f] || f;
        KNIVES[g].push(add({ kind: 'knife', wkey: t, weapon: w, orig: f, skin: sk, en, name: f === 'Vanilla' ? w : w + ' | ' + sk, rarity: 'gold', arch: 'k_' + arch, base }));
      }));
    });
  });
  // Перчатки
  const GLOVES = [];
  Object.keys(R.GLOVES).forEach(t => R.GLOVES[t].forEach(f => {
    const en = '★ ' + t + ' | ' + f;
    const base = Math.round(G.RAR.gold.base * 0.85 * R.GLOVE_POP[t] * jit(en, 0.6, 1.5));
    const w = '★ ' + RUW(t), sk = RUF[f] || f;
    GLOVES.push(add({ kind: 'glove', wkey: t, weapon: w, orig: f, skin: sk, en, name: w + ' | ' + sk, rarity: 'gold', arch: t === 'Hand Wraps' ? 'wraps' : 'gloves', base }));
  }));
  KNIVES.gloves = GLOVES;
  G.KNIVES = KNIVES; G.GLOVES = GLOVES;

  // Официальные кейсы
  const RAR_ORDER = ['cov', 'cls', 'res', 'mil'];
  const official = [];
  R.CASES.trim().split('\n').forEach(line => {
    const [id, name, kg, body] = line.split('|');
    const items = [];
    body.split('/').forEach((sec, i) => pairs(sec).forEach(([w, sk]) => items.push(weaponSkin(w, sk, RAR_ORDER[i]))));
    official.push({ id, name, group: 'official', items: items.concat(KNIVES[kg] || []), w: G.OFFICIAL_W, rareLabel: kg === 'gloves' ? 'Перчатки' : 'Ножи' });
  });
  // Ширпотреб / промышленное
  pairs(R.CONSUMER).forEach(([w, sk]) => weaponSkin(w, sk, 'cons'));
  pairs(R.INDUSTRIAL).forEach(([w, sk]) => weaponSkin(w, sk, 'ind'));
  // Наклейки / агенты / брелки
  const RMAP = { m: 'mil', r: 'res', c: 'cls', v: 'cov' };
  function misc(kind, prefix, str, prices, arch) {
    return str.split(';').map(x => {
      const i = x.lastIndexOf(':'); const nm = x.slice(0, i), r = RMAP[x.slice(i + 1)];
      const name = prefix + ' | ' + nm;
      return add({ kind, weapon: prefix, skin: nm, orig: nm, en: name, name, rarity: r, arch, base: Math.round(prices[r] * 2.5 * jit(name, 0.6, 1.5)) });
    });
  }
  const STICKERS = misc('sticker', 'Наклейка', G.RU.STICKERS, { mil: 20, res: 110, cls: 650, cov: 4500 }, 'sticker');
  const AGENTS = misc('agent', 'Агент', G.RU.AGENTS, { mil: 60, res: 300, cls: 1400, cov: 6000 }, 'agent');
  const CHARMS = misc('charm', 'Брелок', G.RU.CHARMS, { mil: 40, res: 200, cls: 1000, cov: 4000 }, 'charm');
  const MUSIC = misc('music', 'Саундтрек', G.RU.MUSIC, { mil: 150, res: 450, cls: 1500, cov: 5000 }, 'music');
  const PATCHES = misc('patch', 'Нашивка', G.RU.PATCHES, { mil: 30, res: 150, cls: 800, cov: 3500 }, 'patch');
  const TPATCHES = misc('patch', 'Нашивка команды', G.RU.TEAM_PATCHES, { mil: 50, res: 220, cls: 900, cov: 3500 }, 'patch');
  const PINS = misc('pin', 'Значок', G.RU.PINS, { mil: 120, res: 450, cls: 1800, cov: 7000 }, 'pin');
  const GRAFFITI = misc('graffiti', 'Граффити', G.RU.GRAFFITI, { mil: 8, res: 40, cls: 200, cov: 1200 }, 'graffiti');

  const WEAPONS = G.CATALOG.filter(i => i.kind === 'weapon');
  const ALL_KNIVES = [].concat(...Object.keys(KNIVES).filter(k => k !== 'gloves').map(k => KNIVES[k]));
  const uniq = (arr) => Array.from(new Set(arr));

  /* ---------- Кейсы ---------- */
  const cases = [];
  const GEAR = WEAPONS.concat(ALL_KNIVES, GLOVES);
  const add1 = (o) => cases.push(o);

  // 1) СЕРИЙНЫЕ — тематические подборки по названию скина
  const THEME = [
    ['fire', 'Огненный', /fire|flame|blaze|inferno|hellfire|heat|magma|lava|burn|incinegator|elemental|serpent/i, 18],
    ['ice', 'Ледяной', /ice|arctic|winter|frost|snow|polar|cobalt|storm|glacier/i, 200],
    ['neon', 'Неоновый', /neon|hyper|vaporwave|disco|light|player two|nostalgia|lumen|glow/i, 290],
    ['dark', 'Тьма', /night|black|dark|obsidian|noir|shadow|midnight|nightwish|grim/i, 250],
    ['camo', 'Камуфляж', /ddpat|camo|mesh|forest|safari|boreal|woodland|sage|army|grassland|predator|contractor|spray|guerrilla/i, 90],
    ['gold', 'Золотой', /gold|golden|koi|royal|emperor|empress|imperial|paladin|bismuth|toof|crown|lore|bronze|luxe/i, 45],
    ['beast', 'Хищники', /tiger|wolf|snake|kraken|serpent|cobra|lion|beast|jaguar|griffin|basilisk|bengal|leopard|lionfish|gator/i, 30],
    ['legends', 'Легенды CS', /asiimov|redline|vulcan|bloodsport|fever dream|neo-noir|anubis|temukau|head shot|inheritance|nightwish|fire serpent|lightning strike|kill confirmed|dragon king|printstream|hyper beast/i, 0],
    ['toxic', 'Токсичный', /poison|toxic|acid|bio|atomic|contamin|emerald|jade|mint|goo|venom/i, 110],
    ['ocean', 'Океан', /ocean|sea|wave|water|aqua|coral|marina|tsunami|dive|oceanic|fish|whitefish|shark/i, 195],
    ['space', 'Космос', /space|galaxy|star|moon|orbit|nebula|cosmic|astro|off world|lunar|meteor|eclipse|syd mead/i, 240],
    ['retro', 'Ретро', /retro|8-bit|elite 1.6|nostalgia|cassette|arcade|analog|classic|commemoration|popdog|imprint/i, 320],
    ['blood', 'Кровавый', /blood|crimson|slaughter|red|ruby|hemoglobin|pressure|scarlet|wicked/i, 350],
    ['tech', 'Технологии', /mecha|cyber|circuit|tech|mainframe|protocol|digital|reboot|powercore|hybrid|block|kitbash|ventilator|autotronic|prototype|dev_texture/i, 180],
    ['nature', 'Природа', /leaf|leaves|flora|jungle|moss|wood|tree|grass|garden|lotus|flower|metal flowers|carnivora|hedge/i, 110],
    ['myth', 'Мифы и легенды', /anubis|dragon|djinn|phoenix|griffin|hydra|kraken|athena|kitsune|oni|basilisk|chantico|xiangliu|stymphalian|pandora/i, 40],
    ['horror', 'Хоррор', /skull|death|zombie|ghost|nightmare|spirit|necro|wraith|bone|grave|terror|abyss|mortis|yorick|memento|apparition|poultrygeist/i, 280],
    ['street', 'Улицы', /graffiti|urban|punk|swag|rebel|riot|monkey|calligraffiti|trigger|button masher|drop me|sakkaku|toybox/i, 300],
    ['military', 'Военный', /army|military|commando|tactical|soldier|guerrilla|desert|warbird|assault|sergeant|corporal|griffin|bullet|magnesium|oxide/i, 70],
    ['rainbow', 'Радуга', /fade|chromatic|prism|spectrum|marble|doppler|kaleidoscope|disco/i, 300],
    ['asia', 'Восток', /oni|kumicho|daimyo|samurai|fuji|bamboo|kimono|tengu|irezumi|saibā|sakkaku|koi|dragon king|xiangliu/i, 5],
    ['mono', 'Чёрно-белый', /black|white|stainless|graphite|carbon|ink|monochrome|black tie|leaded glass|night ops|polymer/i, 220],
    ['cartoon', 'Мультяшный', /kitty|puppy|cat|banana|toy|cocoa|snack|popdog|meow|llama|space cat|kiss|love|umbral rabbit|chicken|bunsen/i, 330],
    ['royal', 'Королевский', /royal|king|queen|emperor|empress|imperial|paladin|consorts|legion|crown|aristocrat|monarch/i, 50],
    ['steel', 'Сталь', /steel|damascus|titanium|metal|iron|chrome|stainless|forged|scaffold|slag|heavy metal|rust/i, 210],
    ['violet', 'Фиолетовый', /ultraviolet|purple|violet|amethyst|nightmare|dream|nebula|night terror|grape/i, 275],
    ['speed', 'Скорость', /racing|speed|grand prix|pole position|turbo|overtake|boost|rush|motorized|finish line|traction|slipstream/i, 25]
  ];
  THEME.forEach(([id, name, re, hue]) => {
    const items = GEAR.filter(i => re.test(i.orig));
    if (items.filter(i => i.rarity !== 'gold').length >= 5) add1({ id: 't_' + id, name, group: 'serial', items, w: G.MIXED_W, hue });
  });

  // 2) КОСМЕТИКА
  const TEAMS = /Нейро|Хром Кобры|Неон Ронины|Кибер Лисы|Глитч|Синт|Нуль|Облако/;
  add1({ id: 'j_stickers', name: 'Наклейки', group: 'cosmetic', items: STICKERS, w: G.OFFICIAL_W, hue: 330 });
  add1({ id: 'j_capsule', name: 'Капсула команд', group: 'cosmetic', items: STICKERS.filter(s => TEAMS.test(s.skin)), w: G.OFFICIAL_W, hue: 50 });
  add1({ id: 'j_holo', name: 'Голо-капсула', group: 'cosmetic', items: STICKERS.filter(s => /голо|фольга/.test(s.skin)).concat(STICKERS.filter(s => s.rarity === 'mil').slice(0, 6)), w: G.OFFICIAL_W, hue: 180 });
  add1({ id: 'j_agents', name: 'Агенты', group: 'cosmetic', items: AGENTS, w: G.OFFICIAL_W, hue: 150 });
  add1({ id: 'j_charms', name: 'Брелки', group: 'cosmetic', items: CHARMS, w: G.OFFICIAL_W, hue: 20 });
  add1({ id: 'j_music', name: 'Наборы музыки', group: 'cosmetic', items: MUSIC, w: { res: 80, cls: 18, cov: 2 }, hue: 270 });
  add1({ id: 'j_patches', name: 'Нашивки', group: 'cosmetic', items: PATCHES, w: G.OFFICIAL_W, hue: 100 });
  add1({ id: 'j_tpatches', name: 'Нашивки команд', group: 'cosmetic', items: TPATCHES, w: G.OFFICIAL_W, hue: 210 });
  add1({ id: 'j_pins', name: 'Значки', group: 'cosmetic', items: PINS, w: G.OFFICIAL_W, hue: 40 });
  add1({ id: 'j_graffiti', name: 'Граффити', group: 'cosmetic', items: GRAFFITI, w: G.OFFICIAL_W, hue: 120 });
  add1({ id: 'j_mix', name: 'Коллекционер', group: 'cosmetic', items: STICKERS.concat(AGENTS, CHARMS, MUSIC, PATCHES, PINS), w: G.OFFICIAL_W, hue: 300 });

  // 3) ФИРМЕННЫЕ (только в CASE DUEL)
  const bySkin = (re) => GEAR.filter(i => re.test(i.orig));
  const rnd = G.seeded('brand');
  const sample = (arr, n) => { const a = arr.slice(), o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return o; };
  add1({ id: 'b_start', name: 'Duel Starter', group: 'brand', items: WEAPONS.filter(i => ['cons', 'ind', 'mil'].includes(i.rarity)).concat(sample(WEAPONS.filter(i => i.rarity === 'cov'), 3)), w: { cons: 50, ind: 35, mil: 14, cov: 1 }, hue: 60, fair: true });
  add1({ id: 'b_nightcity', name: 'Night City', group: 'brand', items: bySkin(/neon|cyber|mecha|tech|glitch|vaporwave|digital|circuit|protocol|night|printstream|hyper|light|autotronic|gamma doppler/i), w: G.MIXED_W, hue: 55 });
  add1({ id: 'b_netrunner', name: 'Netrunner', group: 'brand', items: bySkin(/mainframe|digital|code|reboot|protocol|hybrid|kitbash|dev_texture|block|powercore|mecha|autotronic|cyber/i), w: G.MIXED_W, hue: 185 });
  add1({ id: 'b_chrome', name: 'Chrome Syndicate', group: 'brand', items: bySkin(/chrome|printstream|steel|stainless|white|silver|titanium|damascus|pearl/i), w: G.MIXED_W, hue: 200 });
  add1({ id: 'b_jackpot', name: 'Джекпот', group: 'brand', items: WEAPONS.filter(i => i.rarity === 'cons').concat(sample(ALL_KNIVES.filter(k => k.base > 50000), 6)), w: { cons: 99.2, gold: 0.8 }, hue: 45 });
  add1({ id: 'b_5050', name: '50 / 50', group: 'brand', items: sample(WEAPONS.filter(i => i.rarity === 'mil'), 3).concat(sample(WEAPONS.filter(i => i.rarity === 'cls'), 3)), w: { mil: 50, cls: 50 }, hue: 0, fair: true });
  add1({ id: 'b_allin', name: 'Всё или ничего', group: 'brand', items: WEAPONS.filter(i => i.rarity === 'ind').concat(sample(GLOVES, 8), sample(ALL_KNIVES, 8)), w: { ind: 97, gold: 3 }, hue: 350 });
  add1({ id: 'b_glitch', name: 'Glitch', group: 'brand', items: sample(GEAR, 40), w: G.MIXED_W, hue: 300 });
  add1({ id: 'b_toxic', name: 'Toxic Lab', group: 'brand', items: bySkin(/poison|toxic|acid|bio|atomic|contamin|emerald|jade|goo|venom|green/i), w: G.MIXED_W, hue: 110 });
  add1({ id: 'b_duel', name: 'Duel Premium', group: 'brand', items: WEAPONS.filter(i => i.rarity === 'cov').concat(sample(ALL_KNIVES, 20), sample(GLOVES, 10)), w: { cov: 92, gold: 8 }, hue: 50 });

  // 4) АРСЕНАЛ — редкость, оружие, перчатки, ножи
  const W = (names) => WEAPONS.filter(x => names.includes(x.wkey));
  const WW = { cons: 8, ind: 12, mil: 40, res: 26, cls: 9, cov: 3 };
  const K = (re) => ALL_KNIVES.filter(k => re.test(k.en));
  const ars = [
    ['r_cons', 'Ширпотреб', WEAPONS.filter(i => ['cons', 'ind'].includes(i.rarity)), G.MIXED_W, 210],
    ['r_mil', 'Армейское', WEAPONS.filter(i => i.rarity === 'mil'), G.MIXED_W, 228],
    ['r_res', 'Запрещённое', WEAPONS.filter(i => i.rarity === 'res'), G.MIXED_W, 262],
    ['r_cls', 'Засекреченное', WEAPONS.filter(i => i.rarity === 'cls'), G.MIXED_W, 295],
    ['r_cov', 'Только красное', WEAPONS.filter(i => i.rarity === 'cov'), G.MIXED_W, 0],
    ['r_milres', 'Мил-спек+', WEAPONS.filter(i => ['mil', 'res'].includes(i.rarity)), G.MIXED_W, 240],
    ['r_pinkred', 'Розовый и красный', WEAPONS.filter(i => ['cls', 'cov'].includes(i.rarity)), G.MIXED_W, 320],
    ['w_ak', 'AK-47', W(['AK-47']), WW, 20],
    ['w_awp', 'AWP', W(['AWP']), WW, 75],
    ['w_m4a4', 'M4A4', W(['M4A4']), WW, 130],
    ['w_m4a1', 'M4A1-S', W(['M4A1-S']), WW, 150],
    ['w_deagle', 'Desert Eagle', W(['Desert Eagle']), WW, 185],
    ['w_glock', 'Glock-18', W(['Glock-18']), WW, 240],
    ['w_usp', 'USP-S', W(['USP-S']), WW, 295],
    ['w_pistols', 'Пистолеты', W(['P250', 'Five-SeveN', 'Tec-9', 'CZ75-Auto', 'P2000', 'Dual Berettas', 'R8 Revolver', 'Zeus x27']), WW, 30],
    ['w_smg', 'Пистолеты-пулемёты', W(['MP9', 'MAC-10', 'MP7', 'MP5-SD', 'UMP-45', 'P90', 'PP-Bizon']), WW, 90],
    ['w_rifles', 'Штурмовые винтовки', W(['Galil AR', 'FAMAS', 'AUG', 'SG 553']), WW, 140],
    ['w_snipers', 'Снайперские', W(['AWP', 'SSG 08', 'G3SG1', 'SCAR-20']), WW, 200],
    ['w_heavy', 'Тяжёлое оружие', W(['Nova', 'XM1014', 'MAG-7', 'Sawed-Off', 'M249', 'Negev']), WW, 25],
    ['w_p90', 'P90', W(['P90']), WW, 60],
    ['w_mac10', 'MAC-10 и MP9', W(['MAC-10', 'MP9']), WW, 170],
    ['w_57tec', 'Five-SeveN и Tec-9', W(['Five-SeveN', 'Tec-9']), WW, 280],
    ['w_galil', 'Galil и FAMAS', W(['Galil AR', 'FAMAS']), WW, 100],
    ['w_ssg', 'SSG 08', W(['SSG 08']), WW, 160],
    ['g_all', 'Перчаточный кейс', GLOVES, G.MIXED_W, 35],
    ['g_sport', 'Спорт и драйв', GLOVES.filter(g => /Sport|Driver/.test(g.wkey)), G.MIXED_W, 150],
    ['g_spec', 'Специалист', GLOVES.filter(g => /Specialist/.test(g.wkey)), G.MIXED_W, 10],
    ['g_moto', 'Мото и обмотки', GLOVES.filter(g => /Moto|Wraps|Hydra|Broken|Bloodhound/.test(g.wkey)), G.MIXED_W, 90],
    ['k_karambit', 'Керамбиты', K(/Karambit/), G.MIXED_W, 280],
    ['k_butterfly', 'Бабочки', K(/Butterfly/), G.MIXED_W, 320],
    ['k_m9', 'Штыки', K(/Bayonet/), G.MIXED_W, 190],
    ['k_talon', 'Талон и Стилет', K(/Talon|Stiletto/), G.MIXED_W, 60],
    ['k_big', 'Тесаки', K(/Bowie|Huntsman|Falchion|Kukri|Survival|Ursus/), G.MIXED_W, 30],
    ['k_skeleton', 'Скелет и Классика', K(/Skeleton|Classic|Paracord|Nomad/), G.MIXED_W, 0],
    ['k_doppler', 'Допплеры', K(/Doppler|Marble Fade/), G.MIXED_W, 270],
    ['k_fade', 'Ножи Fade', K(/\| Fade|Tiger Tooth|Lore/), G.MIXED_W, 40],
    ['k_budget', 'Бюджетные ножи', ALL_KNIVES.filter(k => k.base < 20000), G.MIXED_W, 120],
    ['k_random', 'Нож наугад', ALL_KNIVES, G.MIXED_W, 40],
    ['k_st', 'СтатТрек™ ножи', K(/Karambit|Butterfly|M9/), G.MIXED_W, 15]
  ];
  ars.forEach(([id, name, items, w, hue]) => add1({ id, name, group: 'arsenal', items, w, hue, allST: id === 'k_st' }));

  // 5) ОГРАНИЧЕННАЯ СЕРИЯ — 3 кейса, состав меняется еженедельно
  G.weekId = () => { const d = new Date(); const t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((t / 86400000 + 3) / 7); };
  [['limited1', 'Limited: Apex', 45], ['limited2', 'Limited: Eclipse', 275], ['limited3', 'Limited: Vault', 170]].forEach(([id, name, hue], n) => {
    const r = G.seeded(id + ':' + G.weekId());
    const pick = (arr, k) => { const a = arr.slice(), out = []; while (out.length < k && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
    const items = pick(WEAPONS.filter(i => i.rarity === 'res'), 6).concat(pick(WEAPONS.filter(i => i.rarity === 'cls'), 4), pick(WEAPONS.filter(i => i.rarity === 'cov'), 4), pick(ALL_KNIVES.concat(GLOVES), 4 + n * 2));
    add1({ id, name, group: 'limited', items, w: [{ res: 70, cls: 22, cov: 6.5, gold: 1.5 }, { res: 55, cls: 30, cov: 11, gold: 4 }, { cls: 60, cov: 32, gold: 8 }][n], hue, limited: true });
  });

  // 6) ОФИЦИАЛЬНЫЕ — ниже; 7) БОНУСНЫЕ за чипы — в самом низу
  const byR = (rs) => WEAPONS.filter(i => rs.includes(i.rarity));
  const dia = [
    { id: 'd_crystal', name: 'Crystal Case', group: 'dia', items: byR(['res', 'cls', 'cov']), w: { res: 70, cls: 25, cov: 5 }, hue: 185 },
    { id: 'd_sapphire', name: 'Sapphire Case', group: 'dia', items: byR(['cls', 'cov']).concat(ALL_KNIVES.filter(k => /Doppler|Marble/.test(k.en))), w: { cls: 80, cov: 18, gold: 2 }, hue: 220 },
    { id: 'd_ruby', name: 'Ruby Case', group: 'dia', items: byR(['cls', 'cov']).concat(GLOVES), w: { cls: 70, cov: 26, gold: 4 }, hue: 350 },
    { id: 'd_emerald', name: 'Emerald Case', group: 'dia', items: byR(['cov']).concat(ALL_KNIVES.filter(k => k.base < 40000)), w: { cov: 90, gold: 10 }, hue: 140 },
    { id: 'd_legend', name: 'Legend Case', group: 'dia', items: ALL_KNIVES.filter(k => k.base >= 40000).concat(GLOVES.filter(g => g.base >= 30000)), w: { gold: 100 }, hue: 45 }
  ];

  G.CASES = cases.concat(official.map((c, i) => Object.assign(c, { hue: (i * 47) % 360 })), dia);
  G.GROUPS = [
    { g: 'serial', title: 'Серийные кейсы' },
    { g: 'cosmetic', title: 'Косметика' },
    { g: 'brand', title: 'Фирменные кейсы' },
    { g: 'arsenal', title: 'Арсенал' },
    { g: 'limited', title: 'Ограниченная серия' },
    { g: 'official', title: 'Классические кейсы' },
    { g: 'dia', title: 'Бонусные кейсы' }
  ];
  // «Честные» кейсы — окупаются заметно чаще
  const FAIR = ['t_legends', 't_rainbow', 'k_random', 'bravo', 'breakout', 'b_start', 'b_5050', 'w_ak', 'j_capsule', 'limited3', 'g_spec'];

  // Веса, цены (RTP), вспомогательные поля
  const sig3 = (x) => { if (x < 100) return Math.max(1, Math.round(x)); const p = Math.pow(10, Math.floor(Math.log10(x)) - 2); return Math.round(x / p) * p; };
  G.CASES.forEach(c => {
    c.items = uniq(c.items);
    c.count = {}; c.items.forEach(i => c.count[i.rarity] = (c.count[i.rarity] || 0) + 1);
    const w = {}; Object.keys(c.w).forEach(r => { if (c.count[r]) w[r] = c.w[r]; });
    c.w = w;
    const tot = Object.values(w).reduce((a, b) => a + b, 0);
    let ev = 0;
    c.items.forEach(i => { ev += (w[i.rarity] || 0) / tot / c.count[i.rarity] * i.base * (G.hasWear(i) ? (G.canST(i) ? (c.allST ? G.WEAR_ONLY * G.ST_MULT : G.WEAR_MEAN) : G.WEAR_ONLY) : 1); });
    c.ev = ev;
    c.lvl = 1;
    if (c.group === 'dia') { c.dia = Math.max(5, Math.round(ev / (G.CFG.DIA_RTP * G.CFG.DIA_COIN))); c.price = c.dia * G.CFG.DIA_COIN; }
    else {
      c.fair = c.fair || FAIR.includes(c.id);
      const rtp = c.fair ? G.CFG.RTP_FAIR : G.CFG.RTP - 0.04 + G.seeded('rtp:' + c.id)() * 0.08;
      c.rtp = rtp;
      c.price = sig3(ev / rtp);
    }
    const nonGold = c.items.filter(i => i.rarity !== 'gold');
    c.top = (nonGold.length && c.group !== 'dia' ? nonGold : c.items).slice().sort((a, b) => b.base - a.base)[0];
    c.icon = ['bolt', 'star', 'moon', 'gem', 'crown', 'skull', 'rune', 'heart'][Math.abs(c.id.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) % 8];
    c.hue2 = (c.hue + 120 + (c.id.length * 37) % 120) % 360;
  });
  G.CASES.forEach(c => { if (G.RU.CASE[c.id]) c.name = G.RU.CASE[c.id]; });
  G.CASE = {}; G.CASES.forEach(c => G.CASE[c.id] = c);
  G.caseWeights = (c) => c.w;

  /* ---------- Главный раритет ---------- */
  G.DL = { id: 'dl_diamond', kind: 'weapon', rarity: 'leg', wkey: 'AWP', weapon: 'АВП', arch: 'awp', orig: 'Dragon Lore Diamond', skin: 'Драконья легенда «Алмаз»', en: 'AWP | Dragon Lore Diamond', name: 'АВП | Драконья легенда «Алмаз»', base: 100000000, special: true };
  G.ITEMS[G.DL.id] = G.DL;
  G.CATALOG.push(G.DL);
  // Легендарная лестница — только через апгрейд (ступени к «Драконьей легенде»)
  [['leg_ak', 'АК-47', 'ak', 'Неоновый император «Алмаз»', 1500000],
   ['leg_m4', 'М4А4', 'm4', 'Хром-дракон «Платина»', 3000000],
   ['leg_kara', '★ Керамбит', 'k_karambit', 'Сверхновая «Алмаз»', 6000000],
   ['leg_bfly', '★ Бабочка', 'k_butterfly', 'Квантовый градиент', 12000000],
   ['leg_glove', '★ Спортивные перчатки', 'gloves', 'Кибер-корона', 25000000]
  ].forEach(([id, w, arch, sk, base]) => {
    const it = { id, kind: 'weapon', rarity: 'leg', wkey: w, weapon: w, arch, orig: sk, skin: sk, en: id, name: w + ' | ' + sk, base, special: true };
    G.ITEMS[id] = it; G.CATALOG.push(it);
  });
  G.CATALOG.sort((a, b) => a.base - b.base);

  /* ---------- Цена экземпляра ---------- */
  G.instPrice = function (inst) {
    const it = G.ITEMS[inst.itemId];
    if (!it) return 0;
    if (it.special || !G.hasWear(it)) return it.base;
    const w = G.WEAR[inst.wear] || G.WEAR.FT;
    return Math.max(1, Math.round(it.base * w.m * (inst.st ? G.ST_MULT : 1)));
  };

  /* ---------- Уровни ---------- */
  G.xpForLevel = (L) => Math.floor(300 * Math.pow(L, 1.8));
  G.xpForCase = (price) => Math.round(4 + Math.sqrt(price) * 0.6);

  /* ---------- Квесты ---------- */
  G.QUEST_POOL = [
    { id: 'open',     text: 'Открой {n} кейсов',              n: [10, 20, 30], reward: { coins: 800, diamonds: 1, xp: 120 } },
    { id: 'upgrade',  text: 'Сделай {n} апгрейда',            n: [3, 5],       reward: { coins: 1000, diamonds: 1, xp: 150 } },
    { id: 'battle',   text: 'Сыграй {n} кейс-баттла',          n: [2, 3],       reward: { coins: 1200, diamonds: 2, xp: 180 } },
    { id: 'crash2x',  text: 'Забери ставку в Краше на ×2+ {n} раз', n: [2, 3],  reward: { coins: 1000, diamonds: 1, xp: 150 } },
    { id: 'contract', text: 'Заключи {n} контракта',          n: [1, 2],       reward: { coins: 900, diamonds: 1, xp: 140 } },
    { id: 'sell',     text: 'Продай скинов на ${n}',      n: [5000, 15000], reward: { coins: 700, diamonds: 1, xp: 100 } },
    { id: 'rare',     text: 'Выбей {n} предмет Засекреченного+', n: [1],      reward: { coins: 1500, diamonds: 2, xp: 200 } }
  ];

  /* ---------- Ежедневный бонус (7-дневная серия) ---------- */
  G.DAILY = [
    { coins: 500 }, { coins: 800 }, { coins: 1200, diamonds: 1 }, { coins: 1800 },
    { coins: 2500, diamonds: 2 }, { coins: 3500 }, { coins: 8000, diamonds: 5 }
  ];

  /* ---------- Обмен алмазов ---------- */

  G.BOT_NAMES = ['Бот_1', 'Бот_2', 'Бот_3', 'Бот_4'];
})(window.G);
