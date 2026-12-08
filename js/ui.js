/* =========================================================
   UI: общие компоненты, header, витрина, модалки, тосты
   ========================================================= */
(function (G) {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  G.$ = $; G.$$ = $$;
  G.h = function (html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  G.esc = esc;
  G.coin = (n, short) => `<span class="curslot">${G.coinSVG}</span>${short ? G.fmtShort(n) : G.fmt(n)}`;
  G.dia = (n) => `<span class="curslot">${G.diaSVG}</span>${G.fmt(n)}`;

  /* ---------- Карточка предмета ---------- */
  G.itemCard = function (inst, opts = {}) {
    const it = G.ITEMS[inst.itemId || inst.id];
    const R = G.RAR[it.rarity];
    const price = inst.itemId ? G.instPrice(inst) : it.base;
    const WR = { FN: 'ПЗ', MW: 'НП', FT: 'ПП', WW: 'ПН', BS: 'ЗБ' };
    const wear = inst.wear && G.hasWear(it) ? `<span class="wear" title="${G.WEAR[inst.wear].name}">${WR[inst.wear]}</span>` : '';
    const el = G.h(`<div class="item ${it.rarity === 'leg' ? 'leg' : ''}" style="--rc:${R.color}" ${inst.uid ? `data-uid="${inst.uid}"` : ''} data-id="${it.id}">
      ${wear}<img src="${G.itemSrc(it)}" alt="" loading="lazy">
      <div class="iw">${inst.st ? '<span class="st">СтатТрек™ </span>' : ''}${esc(it.weapon)}</div>
      <div class="in">${esc(it.skin)}</div>
      <div class="ip">${G.coin(price, opts.short)}</div>
    </div>`);
    return el;
  };

  G.feedPush = () => {};

  /* ---------- Тосты ---------- */
  G.toast = function (msg, type = '') {
    const box = $('#toasts');
    const t = G.h(`<div class="toast ${type}">${msg}</div>`);
    box.appendChild(t);
    while (box.children.length > 4) box.firstElementChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2600);
  };

  /* ---------- Модалки ---------- */
  G.modal = function (html, opts = {}) {
    const m = G.h(`<div class="modal"><div class="modal-box ${opts.wide ? 'wide' : ''}"><button class="modal-x">${G.icon('close')}</button>${html}</div></div>`);
    const close = () => { m.remove(); opts.onClose && opts.onClose(); };
    m.addEventListener('click', e => { if (e.target === m && !opts.sticky) close(); });
    $('.modal-x', m).onclick = close;
    $('#modals').appendChild(m);
    m.close = close;
    return m;
  };
  G.confirm = function (title, text, okText, okClass = 'btn-blue') {
    return new Promise(res => {
      const m = G.modal(`<h3>${title}</h3><div class="hint" style="font-size:14px">${text}</div>
        <div class="row"><button class="btn btn-ghost" data-a="no">Отмена</button><button class="btn ${okClass}" data-a="ok">${okText}</button></div>`,
        { onClose: () => res(false) });
      $('[data-a=no]', m).onclick = () => { m.remove(); res(false); };
      $('[data-a=ok]', m).onclick = () => { m.remove(); res(true); };
    });
  };

  /* ---------- Конфетти ---------- */
  G.confetti = function (color = '#f5b83d', n = 60) {
    const cols = [color, '#fff', '#2f8cff', '#9b5cff', '#ff3d5a', '#22e39a'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'confetti';
      p.style.background = cols[i % cols.length];
      p.style.left = (window.innerWidth / 2) + 'px';
      p.style.top = (window.innerHeight / 2.5) + 'px';
      document.body.appendChild(p);
      const a = Math.random() * Math.PI * 2, v = 200 + Math.random() * 380;
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 250;
      p.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px,${dy + 600}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }
      ], { duration: 1400 + Math.random() * 800, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => p.remove();
    }
  };

  /* ---------- Header ---------- */
  let lastCoins = null;
  G.renderHeader = function () {
    const S = G.S;
    $('#pName').textContent = S.name;
    $('#pLvl').textContent = S.level;
    const need = G.xpForLevel(S.level);
    $('#xpFill').style.width = Math.min(100, S.xp / need * 100) + '%';
    $('#xpText').textContent = G.fmt(S.xp) + ' / ' + G.fmt(need) + ' XP';
    $('#coinVal').textContent = G.fmt(S.coins);
    $('#diaVal').textContent = G.fmt(S.diamonds);
    if (lastCoins !== null && S.coins > lastCoins) { const b = $('#balCoins'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    lastCoins = S.coins;
    $('#soundBtn').innerHTML = G.icon(S.settings.sound ? 'sound' : 'mute');
    $('#bonusDot').classList.toggle('on', G.dailyAvailable() || G.questsReady() > 0);
  };

  /* ---------- Навигация ---------- */
  G.view = 'home';
  G.go = function (v) {
    if (G.lockNav) { G.toast('Дождитесь окончания прокрутки', 'bad'); return; }
    G.view = v;
    $$('.view').forEach(s => s.classList.toggle('active', s.id === 'view-' + v));
    const navV = v === 'case' ? 'home' : v;
    $$('#bnav button').forEach(b => {
      const current = b.dataset.v === navV;
      b.classList.toggle('on', current);
      if (current) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    $('#main').scrollTop = 0;
    G.emit('view', v);
  };

  G.watchAdForCoins = async function () {
    const amount = G.adReward();
    const ok = await G.SDK.rewarded();
    if (ok) { G.addCoins(amount); G.save(); G.sfx.coin(); G.toast('🎬 +$' + G.fmt(amount) + ' за просмотр', 'good'); }
    else G.toast('Видео не досмотрено — награда не начислена', 'bad');
  };

  G.MULTS = [1, 2, 3, 5, 10];
  G.casePriceHTML = (c, n = 1) => c.dia ? G.dia(c.dia * n) : G.coin(c.price * n);

  /* ---------- Витрина кейсов ---------- */
  const fmtLeft = (ms) => { const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60; return d ? `${d}д ${h}ч` : `${h}ч ${m}м`; };
  G.fmtLeft = fmtLeft;
  let catalogGroup = 'all';
  const categoryLabel = {
    all: 'Все кейсы', serial: 'Серийные', cosmetic: 'Косметика', brand: 'Фирменные',
    arsenal: 'Арсенал', limited: 'Лимитированные', official: 'Классика', dia: 'Бонусные'
  };
  const nCases = n => new Intl.NumberFormat('ru').format(n) + ' ' + (
    n % 100 >= 11 && n % 100 <= 14 ? 'кейсов' : n % 10 === 1 ? 'кейс' :
    n % 10 >= 2 && n % 10 <= 4 ? 'кейса' : 'кейсов'
  );
  function openCatalogCase(c) { G.sfx.unlock(); G.sfx.click(); G.openCasePage(c); }

  function renderFeaturedCase() {
    const featured = G.CASE.t_neon || G.CASES[0];
    const art = $('#featuredArt');
    if (!featured || art.dataset.case === featured.id) return;
    art.dataset.case = featured.id;
    // The existing chip shortcut scrolls after re-rendering Home. Include its group first.
    $('#balDias').addEventListener('click', () => { catalogGroup = 'dia'; }, { capture: true });
    art.innerHTML = G.caseArt(featured, 'big');
    $('#featuredName').textContent = featured.name;
    const cta = $('#featuredOpen');
    cta.setAttribute('aria-label', 'Смотреть кейс «' + featured.name + '»');
    cta.disabled = false;
    cta.onclick = () => openCatalogCase(featured);
  }

  G.renderCases = function () {
    renderFeaturedCase();
    const box = $('#caseSections');
    const filters = $('#catalogFilters');
    const battle = $('#battleDrawer');
    const battleJump = $('#battleJump');
    battleJump.onclick = () => {
      battle.open = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      battle.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      $('summary', battle).focus({ preventScroll: true });
    };
    battle.ontoggle = () => battleJump.setAttribute('aria-expanded', String(battle.open));

    const groups = G.GROUPS.filter(sec => G.CASES.some(c => c.group === sec.g));
    const show = group => {
      catalogGroup = group;
      const list = G.CASES.filter(c => group === 'all' || c.group === group);
      $('#catalogCount').textContent = nCases(list.length);
      $$('#catalogFilters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
      box.innerHTML = '';
      groups.filter(sec => group === 'all' || sec.g === group).forEach(sec => {
        const cases = list.filter(c => c.group === sec.g);
        const wrap = G.h(`<section class="case-sec" id="sec-${sec.g}"><h3 class="case-group-title">${sec.title}</h3>${sec.sub ? `<div class="sec-sub">${sec.sub}</div>` : ''}<div class="case-grid"></div></section>`);
        const grid = $('.case-grid', wrap);
        cases.forEach((c, i) => {
          const card = G.h(`<div class="case-card ${c.dia ? 'dia' : ''} ${c.limited ? 'lim' : ''}" style="--ch:${c.hue}" role="button" tabindex="0">
            <div class="card-eyebrow"><span>${String(i + 1).padStart(2, '0')} / ${esc(categoryLabel[sec.g] || sec.title)}</span><span class="arcade-arrow" aria-hidden="true"></span></div>
            <div class="cimg">${G.caseArt(c)}</div>
            <div class="card-foot"><div class="card-identity"><div class="cname">${esc(c.name)}</div>
            <div class="ccount">Предметов: ${c.items.length}</div></div>
            <div class="cprice">${G.casePriceHTML(c)}</div></div></div>`);
          card.onclick = () => openCatalogCase(c);
          card.onkeydown = e => {
            if (e.target !== card || e.repeat || !['Enter', ' '].includes(e.key)) return;
            e.preventDefault();
            card.click();
          };
          grid.appendChild(card);
        });
        box.appendChild(wrap);
      });
    };
    filters.replaceChildren();
    ['all', ...groups.map(sec => sec.g)].forEach(group => {
      const label = categoryLabel[group] || groups.find(sec => sec.g === group).title;
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.group = group; b.textContent = label;
      b.setAttribute('aria-controls', 'caseSections');
      b.onclick = () => show(group);
      filters.appendChild(b);
    });
    show(groups.some(s => s.g === catalogGroup) ? catalogGroup : 'all');
  };
  G.tickCooldowns = function () {
    $$('[data-cd]').forEach(s => {
      const left = +s.dataset.cd - Date.now();
      if (left <= 0) { G.renderCasePage && G.renderCasePage(); return; }
      const m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60;
      s.textContent = m + ':' + String(sec).padStart(2, '0');
    });
  };

  /* ---------- Панель баттлов ---------- */
  G.renderBattlePanel = function () {
    const B = G.S.battle;
    B.cases = B.cases.filter(id => G.CASE[id] && !G.CASE[id].dia);
    const vs = $('#bpVs');
    const pl = B.mode === 'players';
    let html = `<div class="seg bp-mode"><button data-mode="bots" class="${pl ? '' : 'on'}">С ботами</button><button data-mode="players" class="${pl ? 'on' : ''}">С игроками</button></div>`;
    if (pl) {
      const size = Math.max(2, Math.min(5, B.size || 2));
      html += `<div class="bp-sub">Игроков в комнате</div><div class="seg bp-size">${[2, 3, 4, 5].map(n => `<button data-size="${n}" class="${n === size ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    } else {
      html += `<div class="bp-row me">${G.icon('user')}<b>${esc(G.S.name)}</b><small>Вы</small></div><div class="bp-vsx">VS</div>`;
      G.BOT_NAMES.forEach((n, i) => {
        const on = i < B.bots;
        html += `<div class="bp-row bot ${on ? '' : 'off'}" data-bot="${i}">${G.icon('bot')}<b>${n}</b><small>${on ? 'в игре' : 'нажмите, чтобы добавить'}</small></div>`;
      });
    }
    html += `<div class="bp-note">${pl ? 'Создайте баттл и ждите соперников — или войдите в открытую комнату' : 'Проиграли ботам? Весь лут можно забрать за 5 реклам'}</div>`;
    vs.innerHTML = html;
    $$('[data-mode]', vs).forEach(b => b.onclick = () => { B.mode = b.dataset.mode; G.sfx.click(); G.save(); G.renderBattlePanel(); });
    $$('[data-size]', vs).forEach(b => b.onclick = () => { B.size = +b.dataset.size; G.sfx.click(); G.save(); G.renderBattlePanel(); });
    $('#bpStart').textContent = pl ? 'СОЗДАТЬ БАТТЛ' : 'НАЧАТЬ БАТТЛ';
    $('#bpRooms').hidden = !pl;
    $$('[data-bot]', vs).forEach(r => r.onclick = () => {
      const i = +r.dataset.bot;
      B.bots = i < B.bots ? Math.max(1, i) : i + 1;
      if (i === 0) B.bots = 1;
      G.sfx.click(); G.save(); G.renderBattlePanel();
    });
    const chain = $('#bpChain');
    chain.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const id = B.cases[i];
      const c = id && G.CASE[id];
      const s = G.h(`<div class="bp-slot ${c ? 'filled' : ''}" title="${c ? esc(c.name) : 'Добавить кейс'}">${c ? `${G.caseArt(c, 'mini')}<span class="x">×</span>` : G.icon('plus')}</div>`);
      s.onclick = (e) => {
        if (c && e.target.classList.contains('x')) { B.cases.splice(i, 1); G.save(); G.renderBattlePanel(); return; }
        G.pickCase(pc => { if (i < B.cases.length) B.cases[i] = pc.id; else B.cases.push(pc.id); G.save(); G.renderBattlePanel(); });
      };
      chain.appendChild(s);
    }
    const cost = B.cases.reduce((s, id) => s + G.CASE[id].price, 0);
    $('#bpCost').innerHTML = G.coin(cost);
    $('#bpStart').disabled = !B.cases.length;
  };

  G.pickCase = function (cb) {
    const groups = G.GROUPS.filter(g => g.g !== 'dia');
    const m = G.modal(`<h3>Выберите кейс</h3>
      <div class="pick-tools"><input type="search" id="pkSearch" placeholder="Поиск кейса…" aria-label="Поиск кейса">
        <select id="pkGroup" aria-label="Раздел"><option value="">Все разделы</option>${groups.map(g => `<option value="${g.g}">${g.title}</option>`).join('')}</select>
        <select id="pkSort" aria-label="Сортировка"><option value="">По разделам</option><option value="asc">Сначала дешёвые</option><option value="desc">Сначала дорогие</option></select></div>
      <div class="pick-grid" id="pkGrid"></div>`, { wide: true });
    const render = () => {
      const q = $('#pkSearch', m).value.trim().toLowerCase(), g = $('#pkGroup', m).value, so = $('#pkSort', m).value;
      let list = G.CASES.filter(c => !c.dia && (!g || c.group === g) && (!q || c.name.toLowerCase().includes(q)));
      if (so) list = list.slice().sort((a, b) => so === 'asc' ? a.price - b.price : b.price - a.price);
      const grid = $('#pkGrid', m);
      grid.innerHTML = list.length ? list.map(c => `<div class="pick-case" data-id="${c.id}">${G.caseArt(c, 'mini')}<b>${esc(c.name)}</b><small>${G.coin(c.price, true)}</small></div>`).join('') : '<div class="empty">Ничего не найдено</div>';
      $$('.pick-case', grid).forEach(p => p.onclick = () => { m.remove(); cb(G.CASE[p.dataset.id]); });
    };
    ['#pkSearch', '#pkGroup', '#pkSort'].forEach(sel => $(sel, m).oninput = render);
    render();
    setTimeout(() => { const i = $('#pkSearch', m); if (i && window.innerWidth > 760) i.focus(); }, 50);
  };


  /* ---------- Лидерборд ---------- */
  G.showLeaderboard = async function () {
    const m = G.modal(`<h3>🏆 Топ по стоимости инвентаря</h3><div id="lbList"><div class="hint">Загрузка…</div></div>`);
    let rows = await G.SDK.getLeaderboard();
    if (!rows || !rows.length) {
      const my = G.invValue();
      const r = G.seeded('lb');
      rows = Array.from({ length: 9 }, (_, i) => ({ name: ['xX_Sniper_Xx', 'AnimeKing', 'Kira', 'Ronin228', 'NeonCat', 'Shadow', 'Makima', 'Taro', 'ProGamer'][i], score: Math.floor(250e6 / Math.pow(1.9, i) * (0.8 + r() * 0.4)) }));
      rows.push({ name: G.S.name, score: my, me: true });
      rows.sort((a, b) => b.score - a.score);
      rows.forEach((x, i) => x.rank = i + 1);
      $('#lbList', m).insertAdjacentHTML('beforebegin', `<div class="hint" style="margin-bottom:10px">Демо-таблица (вне Яндекс Игр)</div>`);
    }
    $('#lbList', m).innerHTML = rows.map(x => `<div class="lb-row ${x.me ? 'me' : ''}"><span class="r">#${x.rank}</span><span class="n">${esc(x.name)}</span><span class="s">${G.coin(x.score, true)}</span></div>`).join('');
  };

  /* ---------- Level up ---------- */
  G.on('levelup', (d) => {
    G.sfx.level();
    G.confetti('#2f8cff', 50);
    G.toast(`⬆ Уровень ${d.level}! +$${G.fmt(d.coins)}, +${d.dia} чипов` + (d.unlocked.length ? `<br>🔓 Открыт: ${d.unlocked.join(', ')}` : ''), 'gold');
    G.renderCases();
  });
})(window.G);
