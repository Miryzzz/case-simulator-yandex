/* Shared case art: subdued illustrated shell with one clear, case-specific drop. */
(function (G) {
  'use strict';
  const uri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const cache = {};
  const hash = value => {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const PALETTE = ['#c28b55', '#6f9aa0', '#a96c61', '#81905e', '#8b79a4', '#b29a55', '#6584a1', '#9b765a', '#718e7e', '#a66c87'];
  const GENERATED_COVERS = { t_royal: 'img/cases-art/t_royal-base.png' };
  const GENERATED_CASE_DROPS = { t_royal: 'ak_47_the_empress' };
  const GENERATED_SKINS = { ak_47_the_empress: 'img/items/ak_47_the_empress.png' };
  const itemSrcFallback = G.itemSrc;
  if (itemSrcFallback) {
    G.itemSrc = function (item) {
      const customImages = G.CFG && (G.CFG.USE_IMG_DIR || G.CFG.USE_MODEL_IMG);
      const raster = G.CASE_DROPS && G.CASE_DROPS[item.id];
      const localArt = raster && raster.ready ? raster.src : GENERATED_SKINS[item.id];
      return !customImages && localArt || itemSrcFallback(item);
    };
  }

  G.caseStyle = function (c) {
    if (c._style) return c._style;
    const seed = hash(c.id || c.name || 'case');
    c._style = { body: 'crate', bg: 'illustrated', accent: PALETTE[seed % PALETTE.length], serial: String(seed % 90000 + 10000) };
    return c._style;
  };

  G.caseFeaturedItem = function (c) {
    const contents = Array.isArray(c.items) ? c.items : [];
    const manifestItemId = G.CASE_ART && G.CASE_ART[c.id] && G.CASE_ART[c.id].itemId;
    if (manifestItemId) {
      const featured = contents.find(item => item && item.id === manifestItemId);
      if (featured) return featured;
    }
    const configuredDrop = GENERATED_CASE_DROPS[c.id];
    if (configuredDrop) {
      const featured = contents.find(item => item && item.id === configuredDrop);
      if (featured) return featured;
    }
    const eligible = contents.filter(item => item && ['weapon', 'knife', 'glove'].includes(item.kind || item.type));
    const candidates = eligible.length ? eligible : contents;
    if (!candidates.length) return c.top || null;
    return candidates[hash(c.id || c.name || 'case') % candidates.length];
  };

  function crateParts(c) {
    const st = G.caseStyle(c);
    const hue = Number.isFinite(c.hue) ? c.hue : 190;
    const secondary = Number.isFinite(c.hue2) ? c.hue2 : (hue + 42) % 360;
    const crest = c.icon === 'crown' ? 'M85 105 82 91l13 7 9-14 9 14 13-7-3 14z'
      : c.icon === 'bolt' ? 'm101 86-12 14h9l-4 14 18-20h-10l5-8z'
      : c.icon === 'moon' ? 'M105 85a17 17 0 1 0 15 29 14 14 0 1 1-15-29z'
      : c.icon === 'gem' ? 'm100 84 15 7-2 17-13 9-13-9-2-17z'
      : c.icon === 'skull' ? 'M100 85a15 15 0 0 0-15 15q0 7 6 11v6h18v-6q6-4 6-11a15 15 0 0 0-15-15zm-6 15h1m10 0h1'
      : c.icon === 'heart' ? 'M100 114 85 100q-8-12 3-16 8-2 12 6 4-8 12-6 11 4 3 16z'
      : 'M100 84 116 101 100 118 84 101z M100 90v22 M90 101h20';
    const back = `<defs>
      <linearGradient id="shell-${st.serial}" x2="0" y2="1"><stop stop-color="hsl(${hue} 18% 34%)"/><stop offset="1" stop-color="hsl(${hue} 22% 13%)"/></linearGradient>
      <linearGradient id="lid-${st.serial}" x2="0" y2="1"><stop stop-color="hsl(${hue} 20% 27%)"/><stop offset="1" stop-color="hsl(${hue} 24% 15%)"/></linearGradient>
      <linearGradient id="trim-${st.serial}"><stop stop-color="${st.accent}"/><stop offset=".48" stop-color="hsl(${secondary} 38% 72%)"/><stop offset="1" stop-color="${st.accent}"/></linearGradient>
      <linearGradient id="depth-${st.serial}" x2="0" y2="1"><stop stop-color="hsl(${hue} 27% 10%)"/><stop offset="1" stop-color="hsl(${hue} 40% 22%)"/></linearGradient>
      <pattern id="grain-${st.serial}" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 11 11 0M6 12 12 6" stroke="${st.accent}" stroke-opacity=".12" stroke-width="1"/></pattern>
      </defs>
      <ellipse cx="120" cy="166" rx="92" ry="8" fill="#080b0b" opacity=".42"/>
      <path d="M42 65 53 39q2-5 8-5h118q6 0 8 5l11 26v75H42z" fill="url(#shell-${st.serial})" stroke="#0a1010" stroke-width="4"/>
      <path d="m44 64 12-22h128l12 22v8H44z" fill="url(#lid-${st.serial})" stroke="url(#trim-${st.serial})" stroke-width="2"/>
      <path d="M51 73h138v59H51z" fill="url(#depth-${st.serial})" stroke="#0a1010" stroke-width="3"/>
      <path d="M55 77h130v51H55z" fill="url(#grain-${st.serial})"/>
      <path d="M59 121 86 83h28l39 39v3H59z" fill="hsl(${hue} 30% 55%)" opacity=".16"/>
      <path d="M59 77v49m122-49v49M68 82h104" stroke="url(#trim-${st.serial})" stroke-opacity=".48" stroke-width="2"/>
      <path d="M75 93h50v30H75z" fill="#111918" fill-opacity=".64" stroke="${st.accent}" stroke-opacity=".58"/>
      <path d="${crest}" fill="${st.accent}" fill-opacity=".76" stroke="#efe6ce" stroke-opacity=".48" stroke-width="1.5"/>
      <path d="M91 42v-9q0-5 5-5h28q5 0 5 5v9m-76 27h144" fill="none" stroke="url(#trim-${st.serial})" stroke-width="4"/>
      <path d="M48 51h8v26h-8m136-26h8v26h-8M47 111h9v19h-9m137-19h9v19h-9" fill="url(#shell-${st.serial})" stroke="url(#trim-${st.serial})" stroke-width="2"/>
      <path d="M49 134h142" stroke="#080d0e" stroke-width="5"/>`;
    const front = `<path d="M34 117h172v35q0 7-8 7H42q-8 0-8-7z" fill="url(#shell-${st.serial})" stroke="#080d0e" stroke-width="3"/>
      <path d="M40 121h160v8H40z" fill="url(#trim-${st.serial})"/>
      <path d="M45 132h150v17H45z" fill="#18201f" stroke="${st.accent}" stroke-opacity=".58" stroke-width="1.5"/>
      <path d="M51 135h13v12H51zm125 0h13v12h-13z" fill="#323b38" stroke="#8a8e7e" stroke-width="1.5"/>
      <path d="M56 137h3v8h-3m125-8h3v8h-3" fill="${st.accent}"/>
      <path d="M80 131h40v19H80zM120 131h40v19h-40z" fill="hsl(${hue} 18% 21%)" stroke="url(#trim-${st.serial})" stroke-width="1.5"/>
      <path d="M100 133 113 140 100 148 87 140z" fill="${st.accent}" fill-opacity=".82" stroke="#f0e6cf" stroke-opacity=".55"/>
      <path d="M38 155h164M73 121v29m94-29v29" stroke="#080d0e" stroke-width="3"/>
      <path d="M42 126h8v5h-8m148 0h8v-5h-8" fill="#b6b8ac"/>
      <text x="120" y="145" text-anchor="middle" font-family="Arial,sans-serif" font-size="5" font-weight="700" letter-spacing="1.2" fill="#ddd4bd">CASE ${st.serial}</text>
      <circle cx="43" cy="120" r="1.7" fill="#d7cba9"/><circle cx="197" cy="120" r="1.7" fill="#d7cba9"/>`;
    return { back, front };
  }

  G.caseImg = function (c, part = 'back') {
    const key = `${c.id}:${part}`;
    if (cache[key]) return cache[key];
    const p = crateParts(c);
    return (cache[key] = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">${part === 'back' ? p.back : p.front}</svg>`));
  };

  G.caseItemSrc = function (c) {
    if (G.CFG && G.CFG.USE_CASE_ITEM_DIR) return G.CFG.CASE_ITEM_DIR + c.id + '.png';
    const item = G.caseFeaturedItem(c);
    return item && G.itemSrc ? G.itemSrc(item) : '';
  };

  function dropAngle(kind) {
    return kind === 'knife' ? '-8deg' : kind === 'glove' ? '-4deg' : '20deg';
  }

  G.caseArt = function (c, cls = '') {
    const item = G.caseFeaturedItem(c);
    const kind = item && (item.kind || item.type) || 'weapon';
    const rasterCase = G.CASE_ART && G.CASE_ART[c.id];
    const rasterDrop = item && G.CASE_DROPS && G.CASE_DROPS[item.id];
    const paired = rasterCase && rasterCase.ready && rasterDrop && rasterDrop.ready;
    if (paired || (rasterCase && rasterCase.containerReady && item)) {
      // A verified shell can ship while its matching item keeps the existing illustration.
      const itemSrc = paired ? rasterDrop.src : G.caseItemSrc(c);
      return `<div class="case-art st-layered st-item-${kind} ${cls}" style="--drop-angle:${dropAngle(kind)}"><img class="ca-back" src="${rasterCase.caseSrc}" alt="" draggable="false"><img class="ca-item" src="${itemSrc}" alt="" data-case="${c.id}" draggable="false"></div>`;
    }
    const generatedCover = GENERATED_COVERS[c.id];
    if (generatedCover) {
      return `<div class="case-art st-generated ${cls}" style="--case-accent:${G.caseStyle(c).accent};--drop-angle:${dropAngle(kind)}"><img class="ca-back" src="${generatedCover}" alt="" draggable="false"><img class="ca-item" src="${G.caseItemSrc(c)}" alt="" data-case="${c.id}" draggable="false"></div>`;
    }
    const style = G.caseStyle(c);
    return `<div class="case-art st-crate ${cls}" style="--case-accent:${style.accent};--drop-kind:${kind};--drop-angle:${dropAngle(kind)}"><img class="ca-back" src="${G.caseImg(c, 'back')}" alt="" draggable="false"><img class="ca-item" src="${G.caseItemSrc(c)}" alt="" data-case="${c.id}" draggable="false"><img class="ca-front" src="${G.caseImg(c, 'front')}" alt="" draggable="false"></div>`;
  };
})(window.G);
