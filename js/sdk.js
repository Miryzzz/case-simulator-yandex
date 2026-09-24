/* =========================================================
   YANDEX GAMES SDK WRAPPER
   Работает и без SDK (локальный запуск / превью): сохранения
   уходят в localStorage, реклама эмулируется.
   ========================================================= */
(function (G) {
  'use strict';

  const LS_KEY = 'csb_save_v1';
  const SDK = {
    ysdk: null, player: null, ready: false, isYandex: false,
    lastInterstitial: 0, adPlaying: false,
    lang: 'ru'
  };
  G.SDK = SDK;

  function lsGet() { try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; } }
  function lsSet(d) { try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch (e) {} }

  SDK.init = async function () {
    if (typeof window.YaGames === 'undefined') {
      console.info('[SDK] YaGames не найден — локальный режим');
      return false;
    }
    try {
      SDK.ysdk = await window.YaGames.init();
      SDK.isYandex = true;
      try { SDK.lang = SDK.ysdk.environment.i18n.lang || 'ru'; } catch (e) {}
      try { SDK.player = await SDK.ysdk.getPlayer({ scopes: false }); } catch (e) { console.warn('[SDK] getPlayer', e); }
      // Пауза/возобновление от платформы
      try {
        SDK.ysdk.on && SDK.ysdk.on('game_api_pause', () => G.emit && G.emit('pause'));
        SDK.ysdk.on && SDK.ysdk.on('game_api_resume', () => G.emit && G.emit('resume'));
      } catch (e) {}
      return true;
    } catch (e) {
      console.warn('[SDK] init failed', e);
      return false;
    }
  };

  /** Сообщить платформе, что игра загружена (LoadingAPI.ready) */
  SDK.loadingReady = function () {
    try { SDK.ysdk && SDK.ysdk.features.LoadingAPI && SDK.ysdk.features.LoadingAPI.ready(); } catch (e) {}
  };
  SDK.gameplayStart = function () { try { SDK.ysdk && SDK.ysdk.features.GameplayAPI && SDK.ysdk.features.GameplayAPI.start(); } catch (e) {} };
  SDK.gameplayStop = function () { try { SDK.ysdk && SDK.ysdk.features.GameplayAPI && SDK.ysdk.features.GameplayAPI.stop(); } catch (e) {} };

  SDK.playerInfo = function () {
    const p = SDK.player;
    let name = '', photo = '';
    try {
      if (p && (!p.isAuthorized || p.isAuthorized())) { name = p.getName() || ''; photo = p.getPhoto('medium') || ''; }
    } catch (e) {}
    return { name, photo };
  };

  /* ---------- Облачные сохранения ---------- */
  SDK.load = async function () {
    let cloud = null;
    if (SDK.player) {
      try { const d = await SDK.player.getData(['save']); cloud = d && d.save ? d.save : null; } catch (e) { console.warn('[SDK] getData', e); }
    }
    const local = lsGet();
    // выбираем более свежее
    if (cloud && local) return (cloud.t || 0) >= (local.t || 0) ? cloud : local;
    return cloud || local;
  };

  let saveTimer = null, pending = null;
  SDK.save = function (data, immediate) {
    data.t = Date.now();
    lsSet(data);
    pending = data;
    if (!SDK.player) return;
    clearTimeout(saveTimer);
    const flush = () => {
      if (!pending) return;
      const d = pending; pending = null;
      SDK.player.setData({ save: d }, true).catch(e => console.warn('[SDK] setData', e));
    };
    if (immediate) flush(); else saveTimer = setTimeout(flush, 2500);
  };

  /* ---------- Реклама ---------- */
  function fakeAd(label, ms) {
    return new Promise(res => {
      const el = document.createElement('div');
      el.className = 'fake-ad';
      el.innerHTML = '<div class="fake-ad-box"><div class="fake-ad-t">' + label + '</div><div class="fake-ad-s">Эмуляция рекламы (вне Яндекс Игр)</div><div class="fake-ad-bar"><i></i></div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(() => el.querySelector('i').style.transitionDuration = ms + 'ms');
      requestAnimationFrame(() => requestAnimationFrame(() => el.querySelector('i').style.width = '100%'));
      setTimeout(() => { el.remove(); res(true); }, ms);
    });
  }

  /** Rewarded Video. Возвращает Promise<boolean> — выдавать ли награду */
  SDK.rewarded = function () {
    if (SDK.adPlaying) return Promise.resolve(false);
    SDK.adPlaying = true;
    G.emit && G.emit('pause');
    const done = (v) => { SDK.adPlaying = false; G.emit && G.emit('resume'); return v; };
    if (!SDK.ysdk) return fakeAd('🎬 Rewarded Video', 1800).then(done);
    return new Promise(res => {
      let rewarded = false;
      SDK.ysdk.adv.showRewardedVideo({
        callbacks: {
          onRewarded: () => { rewarded = true; },
          onClose: () => res(done(rewarded)),
          onError: () => res(done(false))
        }
      });
    });
  };

  /** Interstitial (межстраничная). Соблюдаем кулдаун. */
  SDK.interstitial = function () {
    const now = Date.now();
    if (SDK.adPlaying || now - SDK.lastInterstitial < G.CFG.INTERSTITIAL_COOLDOWN) return Promise.resolve(false);
    SDK.lastInterstitial = now;
    SDK.adPlaying = true;
    G.emit && G.emit('pause');
    const done = (v) => { SDK.adPlaying = false; G.emit && G.emit('resume'); return v; };
    if (!SDK.ysdk) return fakeAd('📺 Interstitial', 1200).then(done);
    return new Promise(res => {
      SDK.ysdk.adv.showFullscreenAdv({
        callbacks: {
          onClose: (shown) => res(done(!!shown)),
          onError: () => res(done(false)),
          onOffline: () => res(done(false))
        }
      });
    });
  };

  /* ---------- Лидерборды ---------- */
  SDK.setScore = function (value) {
    if (!SDK.ysdk) return;
    const v = Math.max(0, Math.min(2147483647, Math.floor(value)));
    try {
      if (SDK.ysdk.leaderboards && SDK.ysdk.leaderboards.setScore) {
        SDK.ysdk.leaderboards.setScore(G.CFG.LEADERBOARD, v).catch(() => {});
      } else if (SDK.ysdk.getLeaderboards) {
        SDK.ysdk.getLeaderboards().then(lb => lb.setLeaderboardScore(G.CFG.LEADERBOARD, v)).catch(() => {});
      }
    } catch (e) {}
  };

  SDK.getLeaderboard = async function () {
    if (!SDK.ysdk) return null;
    try {
      const opts = { quantityTop: 10, includeUser: true, quantityAround: 2 };
      let res;
      if (SDK.ysdk.leaderboards && SDK.ysdk.leaderboards.getEntries) res = await SDK.ysdk.leaderboards.getEntries(G.CFG.LEADERBOARD, opts);
      else { const lb = await SDK.ysdk.getLeaderboards(); res = await lb.getLeaderboardEntries(G.CFG.LEADERBOARD, opts); }
      return (res.entries || []).map(e => ({
        rank: e.rank, score: e.score,
        name: (e.player && e.player.publicName) || 'Игрок',
        me: res.userRank === e.rank
      }));
    } catch (e) { console.warn('[SDK] leaderboard', e); return null; }
  };
})(window.G);
