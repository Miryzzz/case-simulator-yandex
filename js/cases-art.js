/* =========================================================
   CASES-ART: разные «корпуса» кейсов.
   Каждый кейс = фон (back) → предмет (отдельный слой, меняется
   на свою картинку) → передняя часть (front).
   8 корпусов × 5 фонов × цвет → кейсы заметно отличаются.
   ========================================================= */
(function (G) {
  'use strict';
  const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const cache = {};
  const hsh = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  const STYLES = ['crate', 'brief', 'pod', 'vault', 'holo', 'chest', 'ammo', 'orb'];
  const GROUP_STYLES = {
    official: ['crate', 'crate', 'ammo', 'brief'],
    serial: ['pod', 'holo', 'chest', 'vault', 'brief', 'crate', 'ammo', 'orb'],
    cosmetic: ['orb', 'holo', 'pod', 'orb'],
    brand: ['brief', 'vault', 'holo', 'pod', 'chest'],
    arsenal: ['ammo', 'brief', 'vault', 'crate', 'chest'],
    limited: ['vault', 'chest', 'holo'],
    dia: ['holo', 'orb', 'vault', 'pod', 'chest']
  };
  const BGS = ['rays', 'hex', 'rings', 'circuit', 'city'];

  /** Какой корпус и фон у кейса (стабильно по id) */
  G.caseStyle = function (c) {
    if (c._style) return c._style;
    const list = GROUP_STYLES[c.group] || STYLES;
    const idx = G.CASES.filter(x => x.group === c.group).indexOf(c);
    const h = hsh(c.id);
    c._style = { body: list[(idx < 0 ? h : idx) % list.length], bg: BGS[(h >> 3) % BGS.length], v: h % 3 };
    return c._style;
  };

  /* ---------- фоны ---------- */
  function background(kind, h, h2, v) {
    const c1 = `hsl(${h},100%,60%)`, c2 = `hsl(${h2},100%,65%)`;
    let g = `<radialGradient id="bgg" cx=".5" cy=".48" r=".55"><stop offset="0" stop-color="${c1}" stop-opacity=".75"/><stop offset=".6" stop-color="${c2}" stop-opacity=".18"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
      <radialGradient id="fade" cx=".5" cy=".48" r=".5"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="fm"><rect width="240" height="180" fill="url(#fade)"/></mask>`;
    let body = `<ellipse cx="120" cy="86" rx="114" ry="84" fill="url(#bgg)"/>`;
    let deco = '';
    if (kind === 'rays') deco = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2 + v, b = a + 0.12; return `<path d="M120 84 L${120 + Math.cos(a) * 170} ${84 + Math.sin(a) * 170} L${120 + Math.cos(b) * 170} ${84 + Math.sin(b) * 170}Z" fill="${c2}"/>`; }).join('');
    else if (kind === 'hex') { for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) { const cx = x * 24 + (y % 2) * 12, cy = y * 21 + 8; deco += `<path d="M${cx} ${cy - 11} l9.5 5.5 v11 l-9.5 5.5 l-9.5 -5.5 v-11z" fill="none" stroke="${c2}" stroke-width="1"/>`; } }
    else if (kind === 'rings') deco = [30, 50, 70, 92, 116].map((r, i) => `<circle cx="120" cy="84" r="${r}" fill="none" stroke="${i % 2 ? c1 : c2}" stroke-width="${i % 2 ? 1 : 2}" stroke-dasharray="${i % 2 ? '4 6' : '28 10'}"/>`).join('');
    else if (kind === 'circuit') deco = Array.from({ length: 12 }, (_, i) => { const y = 12 + i * 13, x = (i * 37) % 90; return `<path d="M0 ${y} H${40 + x} l10 10 H${150 + x / 2} l8 -8 H240" fill="none" stroke="${c2}" stroke-width="1.2"/><circle cx="${40 + x}" cy="${y}" r="2.2" fill="${c1}"/>`; }).join('');
    else if (kind === 'city') { let x = 0; while (x < 240) { const w = 10 + ((x * 7) % 18), hgt = 30 + ((x * 13) % 70); deco += `<rect x="${x}" y="${150 - hgt}" width="${w}" height="${hgt}" fill="${c1}" opacity=".55"/>`; for (let wy = 150 - hgt + 5; wy < 145; wy += 8) deco += `<rect x="${x + 3}" y="${wy}" width="2" height="3" fill="${c2}"/>`; x += w + 3; } }
    body += `<g opacity=".32" mask="url(#fm)">${deco}</g>`;
    return { defs: g, body };
  }

  /* ---------- корпуса: back / front / место предмета [x, y, w, h, поворот] ---------- */
  function shapes(style, h, h2) {
    const dark = `hsl(${h},30%,12%)`, mid = `hsl(${h},30%,24%)`, lite = `hsl(${h},45%,46%)`, neon = `hsl(${h},100%,62%)`, neon2 = `hsl(${h2},100%,68%)`;
    const defs = `<linearGradient id="bodyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <linearGradient id="metG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".5" stop-color="#4a525c"/><stop offset="1" stop-color="#1b1e22"/></linearGradient>
      <linearGradient id="inG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050508"/><stop offset="1" stop-color="${neon}"/></linearGradient>
      <linearGradient id="glassG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="${neon2}" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/></linearGradient>
      <linearGradient id="goldG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#e4ae39"/><stop offset="1" stop-color="#7a4d0c"/></linearGradient>`;
    const shadow = `<ellipse cx="120" cy="170" rx="88" ry="8" fill="#000" opacity=".6"/>`;
    const label = (x, y, w, fs = 11) => `<rect x="${x}" y="${y}" width="${w}" height="18" fill="#07070c" stroke="${neon}" stroke-width="1.2"/><text x="${x + w / 2}" y="${y + 13}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-style="italic" font-size="${fs}" fill="${neon}">CYBER·BATTLE</text>`;
    const stripes = (x, y, w, hh) => `<g clip-path="url(#stc)"><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${neon}"/>${Array.from({ length: Math.ceil(w / 12) + 2 }, (_, i) => `<path d="M${x + i * 12 - 6} ${y + hh} l${hh / 2} -${hh} h6 l-${hh / 2} ${hh}z" fill="#0b0b10" opacity=".8"/>`).join('')}</g><clipPath id="stc"><rect x="${x}" y="${y}" width="${w}" height="${hh}"/></clipPath>`;
    switch (style) {
      case 'brief': return {
        defs, place: [30, 30, 180, 66, -6],
        back: `${shadow}<path d="M40 88 L56 22 H184 L200 88 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M52 84 L64 30 H176 L188 84 Z" fill="url(#inG)" opacity=".85"/><path d="M60 80 L70 36 H170 L180 80 Z" fill="none" stroke="${neon2}" stroke-width=".8" stroke-dasharray="3 4" opacity=".6"/>`,
        front: `<path d="M30 92 H210 L204 160 Q204 166 198 166 H42 Q36 166 36 160 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M30 92 H210" stroke="${neon}" stroke-width="3"/><rect x="100" y="84" width="40" height="8" rx="2" fill="url(#metG)"/><rect x="58" y="96" width="16" height="10" rx="2" fill="url(#metG)"/><rect x="166" y="96" width="16" height="10" rx="2" fill="url(#metG)"/><path d="M36 128 H204" stroke="${neon2}" stroke-width="1" opacity=".5"/>${label(78, 132, 84)}`
      };
      case 'pod': return {
        defs, place: [34, 46, 172, 62, 0],
        back: `${shadow}<path d="M26 110 Q26 44 70 38 H170 Q214 44 214 110 Q214 150 170 154 H70 Q26 150 26 110 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M40 106 Q40 56 76 52 H164 Q200 56 200 106 Q200 138 164 142 H76 Q40 138 40 106 Z" fill="url(#inG)"/>`,
        front: `<path d="M40 106 Q40 56 76 52 H164 Q200 56 200 106 Q200 138 164 142 H76 Q40 138 40 106 Z" fill="url(#glassG)" stroke="${neon2}" stroke-width="1.5"/><path d="M58 64 Q70 56 96 56" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/><rect x="18" y="98" width="14" height="24" rx="3" fill="url(#metG)"/><rect x="208" y="98" width="14" height="24" rx="3" fill="url(#metG)"/><circle cx="120" cy="150" r="4" fill="${neon}"/>${label(84, 156, 72, 9)}`
      };
      case 'vault': return {
        defs, place: [44, 50, 152, 58, -24],
        back: `${shadow}<circle cx="120" cy="86" r="72" fill="url(#bodyG)" stroke="${lite}" stroke-width="2"/><circle cx="120" cy="86" r="58" fill="url(#inG)"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<rect x="${120 + Math.cos(a) * 64 - 3}" y="${86 + Math.sin(a) * 64 - 3}" width="6" height="6" fill="url(#metG)"/>`; }).join('')}`,
        front: `<circle cx="120" cy="86" r="58" fill="none" stroke="${neon}" stroke-width="3"/><circle cx="120" cy="86" r="68" fill="none" stroke="${neon2}" stroke-width="1" stroke-dasharray="6 5"/><path d="M186 60 A70 70 0 0 1 190 112" stroke="url(#goldG)" stroke-width="8" fill="none"/><rect x="176" y="80" width="26" height="12" rx="3" fill="url(#goldG)"/>${label(84, 150, 72, 9)}`
      };
      case 'holo': return {
        defs, place: [36, 24, 168, 64, -12],
        back: `${shadow}<path d="M120 20 L190 50 L190 118 L120 148 L50 118 L50 50 Z" fill="${neon}" opacity=".07"/><path d="M78 150 L120 94 L162 150 Z" fill="${neon2}" opacity=".18"/><path d="M50 50 L120 80 L190 50 M120 80 V148" fill="none" stroke="${neon2}" stroke-width="1" opacity=".5"/>`,
        front: `<path d="M120 20 L190 50 L190 118 L120 148 L50 118 L50 50 Z" fill="none" stroke="${neon}" stroke-width="1.8"/><path d="M120 20 L120 30 M50 50 L58 54 M190 50 L182 54" stroke="${neon2}" stroke-width="2"/><ellipse cx="120" cy="154" rx="54" ry="10" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><ellipse cx="120" cy="150" rx="40" ry="6" fill="${neon}" opacity=".8"/><rect x="72" y="156" width="96" height="14" fill="url(#bodyG)"/>${label(82, 154, 76, 9)}`
      };
      case 'chest': return {
        defs, place: [34, 22, 172, 66, -20],
        back: `${shadow}<path d="M40 90 Q40 22 120 18 Q200 22 200 90 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M52 90 Q54 34 120 30 Q186 34 188 90 Z" fill="url(#inG)"/><path d="M60 40 Q120 16 180 40" stroke="url(#goldG)" stroke-width="5" fill="none"/>`,
        front: `<rect x="34" y="92" width="172" height="72" rx="6" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><rect x="30" y="88" width="180" height="10" rx="3" fill="url(#goldG)"/><rect x="30" y="156" width="180" height="10" rx="3" fill="url(#goldG)"/><rect x="58" y="88" width="10" height="78" fill="url(#goldG)"/><rect x="172" y="88" width="10" height="78" fill="url(#goldG)"/><path d="M110 104 H130 V128 L120 136 L110 128 Z" fill="url(#goldG)" stroke="#5a3a08"/><circle cx="120" cy="116" r="5" fill="${neon2}"/>${label(82, 138, 76, 9)}`
      };
      case 'ammo': return {
        defs, place: [22, 44, 196, 60, -4],
        back: `${shadow}<path d="M20 100 L28 62 H212 L220 100 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M30 98 L36 68 H204 L210 98 Z" fill="url(#inG)"/><path d="M28 62 L40 30 H200 L212 62 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.2" opacity=".85"/>`,
        front: `<path d="M16 100 H224 L218 162 H22 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M16 100 H224" stroke="${neon}" stroke-width="3"/>${stripes(22, 144, 196, 14)}<rect x="20" y="108" width="10" height="30" fill="url(#metG)"/><rect x="210" y="108" width="10" height="30" fill="url(#metG)"/><text x="34" y="126" font-family="Consolas,monospace" font-size="8.5" fill="${neon2}" opacity=".8">7.62×39 · CB-01</text>${label(132, 112, 76, 9)}`
      };
      case 'orb': return {
        defs, place: [52, 40, 136, 58, -15],
        back: `${shadow}<circle cx="120" cy="88" r="64" fill="url(#bodyG)"/><path d="M56 88 A64 64 0 0 1 184 88 Z" fill="url(#inG)"/><circle cx="120" cy="88" r="64" fill="none" stroke="${lite}" stroke-width="1.5"/>`,
        front: `<path d="M56 88 A64 64 0 0 0 184 88 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M52 88 H188" stroke="${neon}" stroke-width="4"/><circle cx="120" cy="88" r="64" fill="url(#glassG)" opacity=".5"/><path d="M76 50 Q96 34 124 32" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/><circle cx="120" cy="120" r="10" fill="url(#metG)"/><circle cx="120" cy="120" r="4" fill="${neon2}"/>${label(84, 156, 72, 9)}`
      };
      default: return { // crate
        defs, place: [30, 18, 184, 72, -18],
        back: `${shadow}<path d="M52 86 L66 34 H176 L190 86 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/><path d="M78 46 L72 80 M164 46 L170 80" stroke="${lite}" stroke-width="5" opacity=".7"/><path d="M46 88 H194 L206 106 H34 Z" fill="url(#inG)"/>`,
        front: `<path d="M34 106 H206 L198 168 H42 Z" fill="url(#bodyG)" stroke="${lite}" stroke-width="1.5"/>${stripes(40, 148, 160, 16)}<path d="M34 106 H206" stroke="${neon}" stroke-width="3"/>${label(70, 118, 100)}<g fill="${lite}"><circle cx="44" cy="114" r="2.4"/><circle cx="196" cy="114" r="2.4"/><circle cx="48" cy="140" r="2.4"/><circle cx="192" cy="140" r="2.4"/></g>`
      };
    }
  }

  /** Фон / передняя часть кейса (data-URI SVG) */
  G.caseImg = function (c, part = 'back') {
    const k = c.id + ':' + part;
    if (cache[k]) return cache[k];
    const st = G.caseStyle(c);
    const sh = shapes(st.body, c.hue, c.hue2);
    let inner;
    if (part === 'back') { const bg = background(st.bg, c.hue, c.hue2, st.v); inner = `<defs>${bg.defs}${sh.defs}</defs>${bg.body}${sh.back}`; }
    else inner = `<defs>${sh.defs}</defs>${sh.front}`;
    return (cache[k] = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">${inner}</svg>`));
  };

  /** Кейс из трёх слоёв; положение предмета зависит от корпуса */
  G.caseArt = function (c, cls = '') {
    const st = G.caseStyle(c);
    const [x, y, w, h, r] = shapes(st.body, c.hue, c.hue2).place;
    const pos = `left:${(x / 240 * 100).toFixed(2)}%;top:${(y / 180 * 100).toFixed(2)}%;width:${(w / 240 * 100).toFixed(2)}%;height:${(h / 180 * 100).toFixed(2)}%;--r:${r}deg`;
    return `<div class="case-art st-${st.body} ${cls}" style="--ch:${c.hue};--ch2:${c.hue2}"><img class="ca-back" src="${G.caseImg(c, 'back')}" alt="" draggable="false"><img class="ca-item" style="${pos}" src="${G.caseItemSrc(c)}" alt="" data-case="${c.id}" draggable="false"><img class="ca-front" src="${G.caseImg(c, 'front')}" alt="" draggable="false"></div>`;
  };
})(window.G);
