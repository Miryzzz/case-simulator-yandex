/* =========================================================
   ART: процедурная графика предметов CS2.
   Каждая модель оружия — отдельный силуэт из слоёв:
   s = окрашенные детали (скин), m = воронёный металл/пластик.
   Раскраска подбирается по названию скина (Fade, Doppler, камуфляж,
   Asiimov, огонь, лёд и т.д.).
   Свои PNG: положите файлы в img/items/<id>.png и включите G.CFG.USE_IMG_DIR.
   ========================================================= */
(function (G) {
  'use strict';

  const A = {
    ak: [
      ['s', 'M6 44 L56 38 L62 40 L62 54 L52 58 L10 67 L5 62 Z'],
      ['s', 'M60 36 L150 36 L152 32 L162 32 L162 46 L134 46 L128 50 L66 50 L60 48 Z'],
      ['s', 'M162 34 L204 34 L204 46 L162 46 Z'],
      ['s', 'M108 50 L128 50 Q132 66 148 80 L133 89 Q114 73 108 50 Z'],
      ['m', 'M86 50 L100 50 L94 75 L80 73 Z'],
      ['m', 'M162 30 L208 30 L208 34 L162 34 Z'],
      ['m', 'M204 38 L244 38 L244 42 L204 42 Z'],
      ['m', 'M226 29 L231 29 L232 38 L225 38 Z'],
      ['m', 'M240 36 L252 36 L252 44 L240 44 Z'],
      ['m', 'M138 31 L148 31 L148 36 L138 36 Z'],
      ['d', 'M100 50 Q104 61 113 57 M70 42 L130 42']
    ],
    m4: [
      ['s', 'M6 40 L44 38 L48 36 L60 38 L60 54 L44 54 L10 61 Z'],
      ['s', 'M58 36 L148 36 L148 50 L118 50 L112 54 L60 54 Z'],
      ['s', 'M148 34 L200 34 L200 50 L148 50 Z'],
      ['s', 'M114 54 L132 54 L137 81 L119 83 Z'],
      ['m', 'M70 29 L146 29 L146 36 L70 36 Z'],
      ['m', 'M84 54 L98 54 L90 79 L76 77 Z'],
      ['m', 'M200 39 L240 39 L240 44 L200 44 Z'],
      ['m', 'M204 25 L210 25 L210 34 L204 34 Z'],
      ['m', 'M236 37 L252 37 L252 46 L236 46 Z'],
      ['d', 'M152 38 L196 38 M152 42 L196 42 M152 46 L196 46 M98 54 Q102 62 110 58']
    ],
    m4s: [
      ['s', 'M6 40 L44 38 L48 36 L60 38 L60 54 L44 54 L10 61 Z'],
      ['s', 'M58 36 L148 36 L148 50 L118 50 L112 54 L60 54 Z'],
      ['s', 'M148 34 L190 34 L190 50 L148 50 Z'],
      ['s', 'M114 54 L132 54 L135 78 L117 80 Z'],
      ['m', 'M70 29 L146 29 L146 36 L70 36 Z'],
      ['m', 'M84 54 L98 54 L90 79 L76 77 Z'],
      ['s', 'M190 36 L252 36 L252 48 L190 48 Z'],
      ['d', 'M200 36 L200 48 M244 36 L244 48 M98 54 Q102 62 110 58']
    ],
    awp: [
      ['s', 'M4 44 L52 38 L70 42 L70 58 L60 60 L52 52 L40 52 L36 61 L8 67 Z'],
      ['s', 'M68 40 L150 40 L150 52 L112 52 L104 58 L70 58 Z'],
      ['s', 'M150 42 L198 42 L198 51 L150 51 Z'],
      ['m', 'M112 52 L127 52 L127 65 L112 65 Z'],
      ['m', 'M80 22 L140 22 Q146 22 146 28 Q146 34 140 34 L80 34 Q74 34 74 28 Q74 22 80 22 Z'],
      ['m', 'M68 19 L82 19 L82 37 L68 37 Z'],
      ['m', 'M138 18 L154 18 L154 38 L138 38 Z'],
      ['m', 'M92 34 H100 V40 H92 Z M120 34 H128 V40 H120 Z'],
      ['m', 'M198 43 L244 43 L244 48 L198 48 Z'],
      ['m', 'M240 40 L254 40 L254 51 L240 51 Z'],
      ['g', 'M154 22 L156 22 L156 34 L154 34 Z']
    ],
    ssg: [
      ['s', 'M6 46 L60 40 L68 42 L68 55 L56 55 L12 63 Z'],
      ['s', 'M66 40 L142 40 L142 50 L66 50 Z'],
      ['m', 'M84 26 L130 26 Q134 26 134 30 Q134 34 130 34 L84 34 Q80 34 80 30 Q80 26 84 26 Z'],
      ['m', 'M76 24 L86 24 L86 36 L76 36 Z M128 23 L138 23 L138 37 L128 37 Z M96 34 H102 V40 H96 Z M114 34 H120 V40 H114 Z'],
      ['m', 'M86 50 L98 50 L94 66 L82 66 Z'],
      ['m', 'M142 43 L250 43 L250 47 L142 47 Z'],
      ['s', 'M142 41 L180 41 L180 49 L142 49 Z']
    ],
    auto: [
      ['s', 'M6 42 L56 38 L56 56 L10 61 Z'],
      ['s', 'M56 36 L160 36 L160 52 L56 52 Z'],
      ['s', 'M160 36 L208 36 L208 52 L160 52 Z'],
      ['s', 'M110 52 L128 52 L128 77 L110 77 Z'],
      ['m', 'M80 52 L94 52 L88 76 L74 74 Z'],
      ['m', 'M84 20 L140 20 Q146 20 146 26 Q146 32 140 32 L84 32 Q78 32 78 26 Q78 20 84 20 Z M100 32 H108 V36 H100 Z M122 32 H130 V36 H122 Z'],
      ['m', 'M208 40 L246 40 L246 46 L208 46 Z M242 38 L252 38 L252 48 L242 48 Z']
    ],
    famas: [
      ['s', 'M20 40 L200 40 L200 56 L150 56 L140 62 L60 62 L20 56 Z'],
      ['m', 'M60 24 L170 24 L170 30 L154 30 L154 40 L80 40 L80 30 L60 30 Z'],
      ['m', 'M150 56 L164 56 L158 80 L144 78 Z'],
      ['s', 'M104 62 L120 62 L118 83 L102 83 Z'],
      ['m', 'M200 45 L246 45 L246 50 L200 50 Z'],
      ['m', 'M204 50 L208 50 L218 70 L214 70 Z']
    ],
    aug: [
      ['s', 'M10 44 L60 38 L180 38 L186 48 L180 56 L120 56 L110 62 L60 62 L10 56 Z'],
      ['m', 'M100 22 H150 Q156 22 156 28 Q156 34 150 34 H100 Q94 34 94 28 Q94 22 100 22 Z M112 34 H120 V38 H112 Z M132 34 H140 V38 H132 Z'],
      ['m', 'M150 56 L162 56 L156 80 L142 78 Z'],
      ['m', 'M170 56 L182 56 L180 77 L170 77 Z'],
      ['s', 'M72 62 L90 62 L88 85 L70 85 Z'],
      ['m', 'M186 44 L242 44 L242 50 L186 50 Z']
    ],
    deagle: [
      ['s', 'M40 30 L200 30 L200 50 L40 50 Z'],
      ['m', 'M60 50 L180 50 L180 56 L122 56 L116 62 L104 62 L100 56 Z'],
      ['s', 'M64 54 L96 54 L108 90 L78 94 Z'],
      ['m', 'M196 33 L208 33 L208 47 L196 47 Z'],
      ['d', 'M60 36 L190 36 M104 56 Q108 66 118 62 M70 60 L100 60']
    ],
    pistol: [
      ['s', 'M48 34 L196 34 L196 52 L48 52 Z'],
      ['m', 'M60 52 L186 52 L186 58 L120 58 L114 64 L102 64 L98 58 Z'],
      ['s', 'M64 56 L96 56 L106 91 L76 93 Z'],
      ['d', 'M150 34 L150 52 M156 34 L156 52 M162 34 L162 52 M102 58 Q106 68 116 64']
    ],
    usp: [
      ['s', 'M48 34 L176 34 L176 52 L48 52 Z'],
      ['m', 'M60 52 L172 52 L172 58 L120 58 L114 64 L102 64 L98 58 Z'],
      ['s', 'M64 56 L96 56 L106 91 L76 93 Z'],
      ['s', 'M176 36 L250 36 L250 50 L176 50 Z'],
      ['d', 'M186 36 L186 50 M240 36 L240 50 M102 58 Q106 68 116 64']
    ],
    tec9: [
      ['s', 'M58 36 L180 36 L180 50 L58 50 Z'],
      ['m', 'M180 38 L232 38 L232 48 L180 48 Z'],
      ['s', 'M68 50 L92 50 L98 85 L74 85 Z'],
      ['m', 'M110 50 L125 50 L125 93 L110 93 Z'],
      ['d', 'M186 38 L186 48 M194 38 L194 48 M202 38 L202 48 M210 38 L210 48']
    ],
    revolver: [
      ['s', 'M58 34 L140 34 L140 56 L58 56 Z'],
      ['s', 'M140 36 L224 36 L224 48 L140 48 Z'],
      ['m', 'M94 29 L138 29 L138 59 L94 59 Z'],
      ['s', 'M60 50 L88 52 L98 93 L66 93 Q52 70 60 50 Z'],
      ['d', 'M94 39 L138 39 M94 49 L138 49']
    ],
    zeus: [
      ['s', 'M50 36 L170 36 L184 44 L170 52 L110 52 L100 60 L96 52 L60 52 Z'],
      ['s', 'M64 52 L90 52 L98 86 L72 88 Z'],
      ['m', 'M170 38 L198 38 L198 50 L170 50 Z'],
      ['g', 'M198 40 L206 40 L206 48 L198 48 Z']
    ],
    smg: [
      ['s', 'M40 36 L170 36 L170 52 L140 52 L134 58 L60 58 L40 52 Z'],
      ['m', 'M8 40 L40 40 L40 45 L14 45 L14 54 L8 54 Z'],
      ['s', 'M78 56 L92 56 L88 83 L74 81 Z'],
      ['m', 'M110 56 L123 56 L121 91 L108 91 Z'],
      ['m', 'M170 40 L214 40 L214 47 L170 47 Z'],
      ['m', 'M150 52 L161 52 L161 73 L150 73 Z']
    ],
    mac10: [
      ['s', 'M60 32 L170 32 L170 54 L60 54 Z'],
      ['s', 'M92 54 L112 54 L114 95 L94 95 Z'],
      ['m', 'M170 38 L202 38 L202 47 L170 47 Z'],
      ['m', 'M20 38 L60 38 L60 43 L20 43 Z M20 38 L24 38 L24 54 L20 54 Z'],
      ['d', 'M70 38 L160 38']
    ],
    ump: [
      ['s', 'M4 38 L32 36 L32 54 L8 61 Z'],
      ['s', 'M30 36 L176 36 L176 54 L148 54 L140 60 L70 60 L60 54 L30 52 Z'],
      ['s', 'M78 58 L94 58 L90 84 L74 82 Z'],
      ['s', 'M112 58 L128 58 L130 93 L114 93 Z'],
      ['m', 'M176 41 L216 41 L216 48 L176 48 Z'],
      ['d', 'M12 44 L28 42 L28 50 L14 54 Z']
    ],
    p90: [
      ['s', 'M16 60 Q10 40 34 36 L176 32 Q196 32 196 42 L196 52 L170 54 L150 71 L120 71 L110 58 L60 62 L40 71 Q20 71 16 60 Z'],
      ['m', 'M60 25 L182 25 L182 32 L60 34 Z'],
      ['m', 'M196 40 L228 40 L228 46 L196 46 Z'],
      ['d', 'M122 60 Q130 66 142 60 M40 50 Q48 60 60 56']
    ],
    bizon: [
      ['s', 'M6 44 L56 38 L62 40 L62 54 L52 58 L10 66 Z'],
      ['s', 'M60 36 L160 36 L160 48 L60 48 Z'],
      ['m', 'M84 48 L98 48 L92 74 L78 72 Z'],
      ['s', 'M112 50 L214 50 Q222 56 214 63 L112 63 Z'],
      ['m', 'M160 38 L240 38 L240 43 L160 43 Z'],
      ['d', 'M122 50 L118 63 M136 50 L132 63 M150 50 L146 63 M164 50 L160 63 M178 50 L174 63 M192 50 L188 63']
    ],
    shotgun: [
      ['s', 'M4 46 L60 38 L66 40 L66 54 L56 56 L10 65 Z'],
      ['s', 'M64 38 L132 38 L132 53 L64 53 Z'],
      ['m', 'M132 38 L250 38 L250 43 L132 43 Z'],
      ['m', 'M132 45 L214 45 L214 50 L132 50 Z'],
      ['s', 'M150 44 L198 44 L198 55 L150 55 Z'],
      ['d', 'M156 44 L156 55 M162 44 L162 55 M168 44 L168 55 M174 44 L174 55 M180 44 L180 55']
    ],
    mag7: [
      ['s', 'M40 34 L200 34 L200 54 L40 54 Z'],
      ['m', 'M70 54 L86 54 L82 82 L66 80 Z'],
      ['s', 'M104 54 L120 54 L120 81 L104 81 Z'],
      ['m', 'M150 54 L166 54 L166 77 L150 77 Z'],
      ['m', 'M200 38 L234 38 L234 49 L200 49 Z']
    ],
    sawed: [
      ['s', 'M18 52 Q14 70 34 76 L56 58 L64 44 L44 42 Z'],
      ['s', 'M50 40 L112 40 L112 54 L56 54 Z'],
      ['m', 'M112 40 L212 40 L212 46 L112 46 Z'],
      ['s', 'M130 46 L172 46 L172 57 L130 57 Z'],
      ['m', 'M112 47 L130 47 L130 52 L112 52 Z']
    ],
    mg: [
      ['s', 'M4 42 L40 38 L44 55 L8 61 Z'],
      ['s', 'M40 34 L160 34 L160 56 L40 56 Z'],
      ['s', 'M88 56 L130 56 L130 85 L88 85 Z'],
      ['m', 'M62 56 L76 56 L72 80 L58 78 Z'],
      ['m', 'M160 36 L198 36 L198 52 L160 52 Z'],
      ['m', 'M198 40 L246 40 L246 46 L198 46 Z'],
      ['m', 'M210 46 L214 46 L224 73 L220 73 Z M214 46 L218 46 L206 73 L202 73 Z']
    ],
    // ---- ножи ----
    k_karambit: [
      ['m', 'M40 56 L124 47 L130 60 L46 71 Z'],
      ['m', 'M34 49 A13 13 0 1 0 34.1 49 Z M34 56 A6 6 0 1 1 33.9 56 Z'],
      ['s', 'M120 49 Q150 10 208 20 Q178 25 160 43 Q142 60 128 61 Z'],
      ['d', 'M56 60 L120 53']
    ],
    k_bayonet: [
      ['m', 'M18 44 L98 42 L100 58 L18 58 Q10 51 18 44 Z'],
      ['m', 'M98 34 L108 34 L108 66 L98 66 Z'],
      ['s', 'M108 42 L220 42 Q240 44 252 50 Q234 56 220 58 L108 58 Z'],
      ['d', 'M120 49 L206 49 M30 46 L30 56 M44 46 L44 56 M58 46 L58 56 M72 46 L72 56']
    ],
    k_flip: [
      ['m', 'M18 46 L110 44 L110 58 L24 60 Q12 53 18 46 Z'],
      ['s', 'M110 44 L200 40 Q232 44 246 52 L200 58 L110 58 Z'],
      ['d', 'M122 48 L196 46']
    ],
    k_gut: [
      ['m', 'M18 46 L106 44 L106 58 L22 60 Q10 53 18 46 Z'],
      ['s', 'M106 44 L200 44 Q236 46 246 56 L216 58 Q212 50 202 52 L198 58 L106 58 Z']
    ],
    k_butterfly: [
      ['m', 'M8 42 L108 45 L108 50 L8 49 Z'],
      ['m', 'M8 55 L108 52 L108 57 L8 62 Z'],
      ['s', 'M108 44 L210 44 Q238 48 250 52 L108 58 Z'],
      ['d', 'M20 45 L96 47 M20 58 L96 55']
    ],
    k_bowie: [
      ['m', 'M16 46 L96 44 L96 60 L20 62 Q8 54 16 46 Z'],
      ['m', 'M94 34 L102 34 L102 68 L94 68 Z'],
      ['s', 'M102 40 L200 40 L226 35 Q246 44 246 52 L200 63 L102 63 Z'],
      ['d', 'M112 46 L196 46']
    ],
    k_falchion: [
      ['m', 'M16 48 L102 46 L102 60 L20 62 Q8 55 16 48 Z'],
      ['s', 'M102 45 Q180 36 246 48 Q212 60 102 61 Z']
    ],
    k_daggers: [
      ['m', 'M40 28 L60 28 L60 72 L40 72 Z'],
      ['m', 'M60 44 L80 44 L80 56 L60 56 Z'],
      ['s', 'M80 41 L180 45 L212 50 L180 55 L80 59 Z']
    ],
    k_stiletto: [
      ['m', 'M18 46 L110 46 L110 56 L18 56 Z'],
      ['m', 'M108 42 L114 42 L114 60 L108 60 Z'],
      ['s', 'M114 46 L246 50 L114 56 Z']
    ],
    k_classic: [
      ['m', 'M16 46 L98 46 L98 58 L16 58 Z M28 49 A3 3 0 1 0 28.1 49 Z'],
      ['m', 'M96 40 L104 40 L104 64 L96 64 Z'],
      ['s', 'M104 44 L210 44 Q240 48 248 54 L104 59 Z']
    ],
    k_kukri: [
      ['m', 'M14 48 L100 45 L100 58 L18 62 Q6 55 14 48 Z'],
      ['s', 'M100 44 L178 40 Q228 42 244 66 Q222 76 202 62 L100 58 Z']
    ],
    gloves: [
      ['s', 'M100 90 L96 56 L104 20 L114 20 L114 50 L122 12 L134 12 L132 50 L144 16 L155 18 L150 52 L162 28 L172 32 L162 66 L182 56 L192 62 L160 90 Z'],
      ['m', 'M96 84 L162 84 L160 98 L96 98 Z'],
      ['d', 'M114 50 L118 70 M132 50 L134 70 M150 52 L150 70']
    ],
    wraps: [
      ['s', 'M100 92 L96 56 L104 20 L114 20 L114 50 L122 12 L134 12 L132 50 L144 16 L155 18 L150 52 L162 28 L172 32 L162 66 L182 56 L192 62 L160 92 Z'],
      ['d', 'M96 60 L164 50 M96 70 L170 60 M98 80 L166 72 M100 88 L162 82']
    ],
    // ---- прочее ----
    sticker: [['s', 'M128 6 A44 44 0 1 0 128.1 6 Z']],
    agent: [
      ['s', 'M76 100 Q78 68 110 60 L146 60 Q178 68 180 100 Z'],
      ['k', 'M128 18 A20 22 0 1 0 128.1 18 Z'],
      ['s', 'M106 36 Q106 12 128 12 Q150 12 150 36 L150 30 Q128 24 106 30 Z'],
      ['m', 'M110 40 L146 40 L146 48 L110 48 Z']
    ],
    music: [
      ['s', 'M60 8 L144 8 L144 92 L60 92 Z'],
      ['m', 'M168 14 A36 36 0 1 0 168.1 14 Z M168 44 A6 6 0 1 1 167.9 44 Z'],
      ['d', 'M72 72 L132 72 M72 80 L116 80']
    ],
    patch: [['m', 'M128 4 L176 26 L176 74 L128 96 L80 74 L80 26 Z'], ['s', 'M128 10 L170 29 L170 71 L128 90 L86 71 L86 29 Z']],
    pin: [['m', 'M128 6 A42 42 0 1 0 128.1 6 Z'], ['s', 'M128 12 A36 36 0 1 0 128.1 12 Z'], ['d', 'M110 38 L146 38 M104 50 L152 50 M110 62 L146 62']],
    graffiti: [['s', 'M92 30 Q100 8 124 18 Q140 4 156 20 Q182 16 176 42 Q196 58 172 70 Q170 94 146 84 Q128 98 112 84 Q84 92 86 68 Q62 54 84 42 Q74 28 92 30 Z']],
    charm: [
      ['m', 'M128 4 A10 10 0 1 0 128.1 4 Z M128 9 A5 5 0 1 1 127.9 9 Z'],
      ['m', 'M127 24 L129 24 L129 44 L127 44 Z'],
      ['s', 'M128 44 A26 26 0 1 0 128.1 44 Z']
    ]
  };
  /* ---------- v6: детальные модели ----------
     s — окрашенная часть (скин), m — воронёная сталь, p — чёрный полимер,
     g — стекло, h — вырез/тень, d — тёмная гравировка, l — светлый блик */
  Object.assign(A, {
    ak: [
      ['s', 'M3 41 L22 38 L58 36.5 L64 38.5 L64 52 L57 55.5 L30 60 L8 67 L3 64 Z'],
      ['m', 'M1 40.5 L5 40 L5 65.5 L1 64 Z'],
      ['s', 'M62 35.5 L147 35.5 L147 48 L129 48 L125 51.5 L90 51.5 L85 48 L62 48 Z'],
      ['m', 'M137 30.5 L150 30.5 L150 35.5 L137 35.5 Z'],
      ['s', 'M150 30.5 L197 30.5 L197 36.5 L150 36.5 Z'],
      ['s', 'M146 37.5 L201 37.5 L198 47.5 L146 48 Z'],
      ['m', 'M196 29.5 L205 29.5 L205 44.5 L196 44.5 Z'],
      ['m', 'M205 38.5 L239 38.5 L239 42.5 L205 42.5 Z'],
      ['m', 'M205 32 L232 32 L232 35.5 L205 35.5 Z'],
      ['m', 'M225 26 L230.5 26 L233 38.5 L223 38.5 Z'],
      ['m', 'M236 36.5 L251 36.5 L251 44.5 L236 44.5 Z'],
      ['p', 'M85 49.5 L100 49.5 L96 60 L92.5 77 L77 74.5 L83 58 Z'],
      ['s', 'M106 50.5 L126.5 50.5 Q130.5 64 147 80 L132.5 90.5 Q112 74 106 50.5 Z'],
      ['h', 'M100 51.5 Q103 61 116 58.5 L116 55 Q106 58 104 51.5 Z'],
      ['d', 'M66 42 L128 42 M152 40 L152 46 M160 40 L160 46 M168 40 L168 46 M176 40 L176 46 M184 40 L184 46 M113 57 Q119 70 131 81 M110 53 Q115 66 127 77 M20 45 L58 42'],
      ['l', 'M64 37 L145 37 M151 31.5 L195 31.5 M8 64 L28 58']
    ],
    m4: [
      ['p', 'M3 43 L10 40.5 L44 38.5 L50 36.5 L60 36.5 L60 54 L50 56 L15 62.5 L3 62.5 Z M12 47 L44 45 L44 51 L14 55 Z'],
      ['m', 'M50 40 L64 40 L64 46 L50 46 Z'],
      ['s', 'M60 34 L150 34 L150 50 L120 50 L114 56.5 L64 56.5 L60 50 Z'],
      ['m', 'M67 27.5 L147 27.5 L147 34 L67 34 Z'],
      ['s', 'M150 33.5 L203 33.5 L203 50.5 L150 50.5 Z'],
      ['h', 'M156 38 L166 38 L166 41 L156 41 Z M170 38 L180 38 L180 41 L170 41 Z M184 38 L194 38 L194 41 L184 41 Z M156 44 L166 44 L166 47 L156 47 Z M170 44 L180 44 L180 47 L170 47 Z M184 44 L194 44 L194 47 L184 47 Z'],
      ['m', 'M199 21.5 L206 21.5 L208.5 33.5 L199 33.5 Z'],
      ['m', 'M203 39 L239 39 L239 44 L203 44 Z'],
      ['m', 'M236 36.5 L252 36.5 L252 46.5 L236 46.5 Z'],
      ['p', 'M81 54 L96 54 L90.5 81 L75.5 78.5 Z'],
      ['s', 'M116 54 L134 54 L138.5 83 L120.5 85 Z'],
      ['h', 'M96 55.5 Q99 64 112 61 L112 58 Q102 60 100 55.5 Z'],
      ['d', 'M70 30.5 L146 30.5 M74 27.5 L74 34 M82 27.5 L82 34 M90 27.5 L90 34 M98 27.5 L98 34 M106 27.5 L106 34 M114 27.5 L114 34 M122 27.5 L122 34 M130 27.5 L130 34 M138 27.5 L138 34 M64 45 L148 45 M240 38.5 L240 45 M244 38.5 L244 45 M248 38.5 L248 45'],
      ['l', 'M62 35.5 L148 35.5 M152 35 L201 35']
    ],
    m4s: [
      ['p', 'M3 43 L10 40.5 L44 38.5 L50 36.5 L60 36.5 L60 54 L50 56 L15 62.5 L3 62.5 Z M12 47 L44 45 L44 51 L14 55 Z'],
      ['m', 'M50 40 L64 40 L64 46 L50 46 Z'],
      ['s', 'M60 34 L150 34 L150 50 L120 50 L114 56.5 L64 56.5 L60 50 Z'],
      ['m', 'M67 27.5 L147 27.5 L147 34 L67 34 Z'],
      ['s', 'M150 33.5 L192 33.5 L192 50.5 L150 50.5 Z'],
      ['s', 'M191 35 L253 35 Q255 35 255 37 L255 47 Q255 49 253 49 L191 49 Z'],
      ['p', 'M81 54 L96 54 L90.5 81 L75.5 78.5 Z'],
      ['s', 'M116 54 L134 54 L137 80 L119 82 Z'],
      ['h', 'M96 55.5 Q99 64 112 61 L112 58 Q102 60 100 55.5 Z'],
      ['d', 'M70 30.5 L146 30.5 M200 35 L200 49 M204 35 L204 49 M244 35 L244 49 M248 35 L248 49 M64 45 L148 45'],
      ['l', 'M62 35.5 L148 35.5 M193 36.5 L253 36.5']
    ],
    awp: [
      ['s', 'M3 43 L50 36 L73 40 L73 58 L63 60 L55 54 L45 54 L39 62 L10 68.5 L3 66 Z M47 44 L64 44 L62 50 L49 50 Z'],
      ['s', 'M71 38 L153 38 L153 52.5 L112 52.5 L106 58.5 L73 58.5 Z'],
      ['m', 'M121 36 L126 36 L133 29.5 L137.5 32 L130.5 38 Z'],
      ['m', 'M80 20.5 H143 Q149 20.5 149 26.5 Q149 32.5 143 32.5 H80 Q74 32.5 74 26.5 Q74 20.5 80 20.5 Z'],
      ['m', 'M65 18.5 L80 18.5 L80 34.5 L65 34.5 Z'],
      ['m', 'M140 16 L159 16 L159 37 L140 37 Z'],
      ['m', 'M105 14 H117 V20.5 H105 Z'],
      ['g', 'M157 18 L160 18 L160 35 L157 35 Z'],
      ['m', 'M92 32.5 H100 V38 H92 Z M122 32.5 H130 V38 H122 Z'],
      ['m', 'M112 52.5 L128 52.5 L128 67 L112 67 Z'],
      ['s', 'M153 40 L201 40 L201 51.5 L153 51.5 Z'],
      ['m', 'M201 42.5 L241 43 L241 48 L201 48 Z'],
      ['m', 'M239 40 L254 40 L254 51 L239 51 Z'],
      ['h', 'M242 42 L245 42 L245 49 L242 49 Z M248 42 L251 42 L251 49 L248 49 Z'],
      ['d', 'M80 26.5 L143 26.5 M76 45 L150 45 M160 45.5 L198 45.5'],
      ['l', 'M72 39.5 L151 39.5 M81 22 L142 22 M154 41.5 L199 41.5']
    ],
    deagle: [
      ['s', 'M44 26 Q44 21 49 21 L194 21 L210 26 L210 44 Q210 48 206 48 L44 48 Z'],
      ['s', 'M58 47.5 L190 47.5 L190 56 L134 56 L128 66 L110 66 L106 56 L58 56 Z'],
      ['p', 'M64 54 L104 54 L118 96 Q118 99 114 99 L86 99 Q81 99 80 95 Z'],
      ['m', 'M204 28 L214 28 L214 42 L204 42 Z'],
      ['m', 'M42 16 L52 16 L52 22 L42 22 Z'],
      ['h', 'M108 57 Q111 69 126 65 L126 60 Q114 63 112 57 Z'],
      ['d', 'M50 26 L50 44 M54 26 L54 44 M58 26 L58 44 M62 26 L62 44 M66 34 L200 34 M78 64 L106 64 M81 72 L109 72 M84 80 L112 80 M86 88 L114 88'],
      ['l', 'M47 23 L196 23 M60 49 L188 49']
    ],
    pistol: [
      ['s', 'M58 28 Q58 24 62 24 L190 24 Q196 24 196 30 L196 46 Q196 50 192 50 L58 50 Z'],
      ['p', 'M66 49.5 L188 49.5 L188 57 L136 57 L130 67 L112 67 L108 57 Z'],
      ['s', 'M68 55 L106 55 L119 96 Q119 99 115 99 L88 99 Q84 99 83 95 Z'],
      ['m', 'M190 33 L199 33 L199 43 L190 43 Z'],
      ['h', 'M110 58 Q113 70 128 66 L128 61 Q116 64 114 58 Z'],
      ['d', 'M152 26 L152 48 M157 26 L157 48 M162 26 L162 48 M167 26 L167 48 M62 38 L192 38 M80 66 L108 66 M83 74 L111 74 M86 82 L114 82 M88 90 L116 90'],
      ['l', 'M61 26 L192 26']
    ],
    usp: [
      ['s', 'M58 28 Q58 24 62 24 L178 24 L178 50 L58 50 Z'],
      ['p', 'M66 49.5 L174 49.5 L174 57 L136 57 L130 67 L112 67 L108 57 Z'],
      ['s', 'M68 55 L106 55 L119 96 Q119 99 115 99 L88 99 Q84 99 83 95 Z'],
      ['s', 'M177 29 L250 29 Q254 29 254 33 L254 45 Q254 49 250 49 L177 49 Z'],
      ['h', 'M110 58 Q113 70 128 66 L128 61 Q116 64 114 58 Z'],
      ['d', 'M140 26 L140 48 M145 26 L145 48 M150 26 L150 48 M188 29 L188 49 M192 29 L192 49 M242 29 L242 49 M80 66 L108 66 M83 74 L111 74 M86 82 L114 82'],
      ['l', 'M61 26 L176 26 M179 31 L250 31']
    ],
    k_karambit: [
      ['p', 'M42 55.5 L125 46.5 Q130 47 131 52 L130.5 58.5 L48 70.5 Q42 70 41.5 63 Z'],
      ['m', 'M34 48 A14 14 0 1 0 34.1 48 Z M34 55 A7 7 0 1 1 33.9 55 Z'],
      ['m', 'M123 44 L133 42 L135 60 L126 62 Z'],
      ['s', 'M129 47.5 Q152 8 210 18 Q182 23.5 163 42 Q147 59.5 131 60.5 Z'],
      ['d', 'M140 44 Q160 24 196 20 M56 60 L122 51.5 M60 64 L64 57 M76 62 L80 55 M92 60 L96 53 M108 58 L112 51'],
      ['l', 'M133 47 Q156 13 206 19']
    ],
    k_butterfly: [
      ['m', 'M6 41.5 L108 44.5 L108 50.5 L6 49.5 Z M18 44 L28 44.5 L28 47.5 L18 47 Z M40 44.8 L50 45 L50 48 L40 47.8 Z M62 45.3 L72 45.5 L72 48.5 L62 48.3 Z M84 45.8 L94 46 L94 49 L84 48.8 Z'],
      ['m', 'M6 55 L108 52 L108 57.5 L6 62.5 Z M18 56 L28 55.6 L28 58.5 L18 59.2 Z M40 55 L50 54.6 L50 57.5 L40 58 Z M62 54.2 L72 53.9 L72 56.8 L62 57.2 Z M84 53.5 L94 53.2 L94 56 L84 56.4 Z'],
      ['m', 'M104 43 L112 43 L112 58.5 L104 58.5 Z'],
      ['s', 'M111 44 L212 43.5 Q240 47.5 252 52 L226 55 L111 58.5 Z'],
      ['d', 'M118 50.5 L220 49 M4 50 L4 55'],
      ['l', 'M113 45 L212 44.5 Q236 48 248 51.5']
    ],
    k_bayonet: [
      ['p', 'M17 43.5 L97 41.5 L99 58.5 L17 59 Q9 51 17 43.5 Z'],
      ['m', 'M97 33 L108 33 L108 67 L97 67 Z'],
      ['m', 'M8 45 L17 44 L17 58.5 L8 57.5 Z'],
      ['s', 'M108 41.5 L221 41.5 Q241 43.5 254 50 Q235 56.5 221 58.5 L108 58.5 Z'],
      ['h', 'M112 41.5 L180 41.5 L180 43.5 L112 43.5 Z'],
      ['d', 'M120 50 L208 50 M114 41.5 L118 38.5 L122 41.5 L126 38.5 L130 41.5 L134 38.5 L138 41.5 L142 38.5 L146 41.5 L150 38.5 L154 41.5 L158 38.5 L162 41.5 L166 38.5 L170 41.5 L174 38.5 L178 41.5 M30 46 L30 56 M44 46 L44 56 M58 46 L58 56 M72 46 L72 56 M86 46 L86 56'],
      ['l', 'M110 56 L220 56.5 Q236 54 250 50.5']
    ],
    gloves: [
      ['s', 'M98 91 L94 57 L101 22 Q106 16 112 20 L114 49 L120 14 Q127 8 133 13 L133 49 L143 17 Q150 12 156 18 L150 51 L161 29 Q167 25 173 31 L163 66 L181 56 Q188 53 193 60 L160 91 Z'],
      ['p', 'M94 84 L163 84 L161 99 L94 99 Z'],
      ['p', 'M104 44 L152 44 L150 60 L104 60 Z'],
      ['d', 'M106 30 L112 30 M123 24 L132 24 M144 28 L153 29 M162 38 L170 40 M114 49 L118 70 M133 49 L134 70 M150 51 L150 70 M110 52 L146 52 M96 88 L161 88 M96 94 L160 94'],
      ['l', 'M100 24 Q106 18 111 21 M120 15 Q126 10 131 14 M144 18 Q150 13 154 18 M162 30 Q167 26 171 31']
    ]
  });

  G.ARCH = A;

  /* ---------- Раскраска по названию скина ---------- */
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function blobs(r, cols, n, rmin, rmax) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = r() * 256, y = r() * 100, rx = rmin + r() * (rmax - rmin), ry = rx * (0.5 + r() * 0.6);
      out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${(r() * 180) | 0} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${cols[i % cols.length]}"/>`;
    }
    return out;
  }
  function stripes(r, col, n, w, ang) {
    let out = '';
    for (let i = 0; i < n; i++) out += `<rect x="${(i * 256 / n + r() * 8) - 40}" y="-60" width="${w + r() * w}" height="220" fill="${col}" transform="rotate(${ang} 128 50)"/>`;
    return out;
  }
  const lin = (id, stops, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;

  /** Возвращает { defs, body } — заливка окрашенных деталей */
  function finish(it) {
    const O = it.orig || it.skin, E = it.en || it.name;
    const n = (O + ' ' + (it.kind === 'knife' && O === 'Vanilla' ? 'vanilla' : '')).toLowerCase();
    const r = rng(hash(E));
    const H = (hash(E) % 360), H2 = (H + 60 + (hash(O) % 180)) % 360;
    let base = `hsl(${H},55%,45%)`, pat = '', defs = '';
    const grad = (stops, x2, y2) => { defs += lin('fg', stops, x2, y2); base = 'url(#fg)'; };
    if (it.special) { grad(['#fff6c2', '#e4ae39', '#7ff6ff', '#e4ae39', '#fff'], 1, 0); pat = Array.from({ length: 18 }, (_, i) => `<path d="M${(i * 29) % 256} ${(i * 17) % 100} l4 -8 l4 8 l-4 8z" fill="#fff" opacity=".8"/>`).join(''); }
    else if (['sticker', 'charm', 'music', 'patch', 'pin', 'graffiti'].includes(it.kind)) { grad([`hsl(${H},85%,60%)`, `hsl(${H2},85%,45%)`], 1, 1); pat = blobs(r, [`hsla(${H2},90%,70%,.5)`, 'rgba(255,255,255,.35)'], 6, 8, 22); if (/foil|holo/.test(n)) pat += stripes(r, 'rgba(255,255,255,.35)', 10, 4, 30); }
    else if (it.kind === 'agent') { const c = /фбр|спецназ|морской|штурм|жандарм|снайпер/.test(n) ? ['#24364d', '#3d5a80'] : /сабля|профи|бригада|феникс|партизан|синдикат/.test(n) ? ['#3b2f23', '#6b5236'] : ['#2f3b2a', '#56663f']; grad(c, 0, 1); pat = blobs(r, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.08)'], 8, 6, 16); }
    else if (/vanilla/.test(n)) grad(['#d8dde4', '#8e969f', '#e9edf1', '#7d858e'], 1, 0.3);
    else if (/gamma doppler|emerald/.test(n)) { grad(['#0f4f3a', '#18d68a', '#0a7a5c', '#6bffcf'], 1, 0.4); pat = blobs(r, ['rgba(0,40,30,.45)', 'rgba(160,255,220,.35)'], 14, 4, 12); }
    else if (/marble fade/.test(n)) { grad(['#ffd23f', '#ff3b3b', '#3b6bff', '#ffd23f'], 1, 0.2); }
    else if (/doppler/.test(n)) { grad(['#12052e', '#6b1fd1', '#ff3fa4', '#2a0a6b'], 1, 0.5); pat = blobs(r, ['rgba(255,120,220,.35)', 'rgba(20,0,60,.5)'], 16, 4, 14); }
    else if (/fade/.test(n)) grad(['#ffd84a', '#ff6ac1', '#8a5cff', '#3f7dff'], 1, 0);
    else if (/tiger/.test(n)) { grad(['#ff9d1a', '#e06a00'], 1, 1); pat = stripes(r, '#1a1206', 16, 4, 70); }
    else if (/crimson|web/.test(n)) { grad(['#b3001e', '#6a000f'], 1, 1); pat = Array.from({ length: 8 }, (_, i) => `<path d="M${i * 36} 0 Q${i * 36 + 18} 50 ${i * 36} 100 M0 ${i * 14} Q128 ${i * 14 + 10} 256 ${i * 14}" stroke="#0a0000" stroke-width="1.6" fill="none"/>`).join(''); }
    else if (/slaughter/.test(n)) { grad(['#ff5a6e', '#b0122c'], 1, 1); pat = blobs(r, ['rgba(255,220,225,.55)', 'rgba(110,0,20,.5)'], 12, 6, 18); }
    else if (/case hardened|bismuth|patina/.test(n)) { grad(['#3c6fd6', '#b8912c', '#6a4bb3'], 1, 1); pat = blobs(r, ['rgba(210,170,60,.55)', 'rgba(40,80,200,.5)', 'rgba(120,70,160,.45)'], 18, 6, 16); }
    else if (/lore|gold|golden|koi|toof|royal|emperor|empress|imperial|kumicho|chantico|bronze|paladin/.test(n)) { grad(['#fff0a8', '#e2a623', '#8a5a0d', '#f2c94c'], 1, 0.4); pat = stripes(r, 'rgba(120,70,0,.35)', 8, 2, 20); }
    else if (/asiimov|mecha|momentum|containment/.test(n)) { grad(['#f4f4f0', '#dcdcd6'], 0, 1); pat = `<rect x="150" y="0" width="120" height="100" fill="#ff6a00"/><rect x="0" y="62" width="256" height="40" fill="#1b1b1b"/><rect x="140" y="0" width="6" height="100" fill="#1b1b1b"/>`; }
    else if (/printstream|chrome|pearl/.test(n)) { grad(['#ffffff', '#e8e4ee', '#cfc8da'], 1, 1); pat = stripes(r, 'rgba(0,0,0,.75)', 12, 1.2, 20); }
    else if (/redline|red laminate|head shot|bloodsport/.test(n)) { grad(['#141414', '#262626'], 0, 1); pat = stripes(r, '#d6001c', 5, 3, 0).replace(/rotate\(0/g, 'rotate(90'); }
    else if (/dragon|fire|flame|blaze|inferno|hellfire|heat|magma|lava|phoenix|burn|incinegator|elemental|serpent|wildfire/.test(n)) { grad(['#3b0000', '#d61f00', '#ff8c00', '#ffd54a'], 1, 0.2); pat = Array.from({ length: 9 }, () => { const x = r() * 256; return `<path d="M${x} 100 Q${x - 10} 60 ${x + 6} 40 Q${x + 16} 60 ${x + 20} 100 Z" fill="rgba(255,220,80,.45)"/>`; }).join(''); }
    else if (/\bice\b|arctic|winter|frost|snow|polar|white|ivory|stainless/.test(n)) { grad(['#ffffff', '#cfefff', '#8fd3f4'], 1, 1); pat = blobs(r, ['rgba(120,190,230,.35)', 'rgba(255,255,255,.6)'], 10, 5, 14); }
    else if (/water|ocean|aqua|wave|oceanic|blue|cobalt|sapphire|storm/.test(n)) { grad(['#063a6b', '#1e7fd6', '#6fd3ff'], 1, 0.5); pat = Array.from({ length: 7 }, (_, i) => `<path d="M0 ${i * 16 + 6} Q32 ${i * 16} 64 ${i * 16 + 6} T128 ${i * 16 + 6} T192 ${i * 16 + 6} T256 ${i * 16 + 6}" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/>`).join(''); }
    else if (/ddpat|camo|mesh|forest|boreal|woodland|jungle|safari|grassland|predator|sage|army|guerrilla|spruce|olive|contractor|gator/.test(n)) {
      const cols = /urban|night|winter|polar/.test(n) ? ['#6b6f74', '#3a3d41', '#a3a7ab'] : /sand|desert|safari|dune|dashed/.test(n) ? ['#c9b183', '#8f7a52', '#e3d3ae'] : ['#4f5b32', '#2e3520', '#7d7446'];
      grad([cols[0], cols[0]]); pat = blobs(r, [cols[1], cols[2]], 26, 5, 16);
    }
    else if (/sand|desert|dune|mudder/.test(n)) { grad(['#d3bb8a', '#a78c5c']); pat = blobs(r, ['rgba(120,90,40,.35)'], 14, 5, 14); }
    else if (/night|black|dark|obsidian|noir|shadow|carbon|midnight|oni|death|skull|wraith|grim|ops/.test(n)) { grad(['#0d0d10', '#23242a', '#0d0d10'], 1, 1); pat = stripes(r, `hsla(${H},80%,55%,.35)`, 4, 2, 25); }
    else if (/neon|hyper|cyber|vapor|disco|glitch|light|nostalgia|player two|toy|candy|pop/.test(n)) { grad([`hsl(${H},100%,55%)`, `hsl(${H2},100%,55%)`, `hsl(${(H + 180) % 360},100%,60%)`], 1, 0.3); pat = blobs(r, ['rgba(0,0,0,.35)', 'rgba(255,255,255,.35)'], 10, 5, 14); }
    else if (/rust|stained|corinthian|antique|heirloom/.test(n)) { grad(['#7a4a25', '#b3743f', '#4d2d15'], 1, 1); pat = blobs(r, ['rgba(40,20,5,.4)', 'rgba(220,160,90,.35)'], 16, 4, 12); }
    else if (/steel|damascus|metal|titanium|scorched|night/.test(n)) { grad(['#9aa3ad', '#5c646d', '#b6bec6'], 1, 0.3); pat = stripes(r, 'rgba(0,0,0,.2)', 14, 1.5, 15); }
    else if (/ultraviolet|purple|violet|amethyst/.test(n)) grad(['#2a0f4a', '#6a2cb3', '#2a0f4a'], 1, 1);
    else {
      grad([`hsl(${H},70%,52%)`, `hsl(${H2},75%,42%)`], 1, 1);
      const k = hash(O) % 4;
      pat = k === 0 ? stripes(r, `hsla(${(H2 + 40) % 360},90%,65%,.45)`, 9, 4, 35)
        : k === 1 ? blobs(r, [`hsla(${H2},90%,65%,.45)`, 'rgba(0,0,0,.3)'], 14, 5, 16)
          : k === 2 ? Array.from({ length: 6 }, () => `<path d="M${r() * 256} ${r() * 100} l${30 + r() * 60} ${-20 + r() * 40} l${-10 + r() * 20} ${20 + r() * 20} z" fill="rgba(255,255,255,.25)"/>`).join('')
            : `<path d="M0 70 Q60 30 128 60 T256 40 V100 H0Z" fill="hsla(${H2},90%,60%,.5)"/><path d="M0 30 Q80 0 160 30 T256 20" stroke="rgba(255,255,255,.4)" stroke-width="3" fill="none"/>`;
    }
    return { defs, base, pat };
  }

  const cache = {};
  const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  /** Тело SVG предмета (без обёртки) — используется и в карточках, и в арте кейсов */
  function itemSVG(it) {
    const parts = A[it.arch] || A.ak;
    const f = finish(it);
    const pick = (t) => parts.filter(p => p[0] === t);
    const sPaths = pick('s').map(p => p[1]).join(' ');
    const seed = hash(it.id || it.name) % 97;
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const label = (it.kind === 'sticker' || it.kind === 'patch' || it.kind === 'pin' || it.kind === 'graffiti') ? `<text x="128" y="56" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${Math.max(9, 17 - it.skin.length * 0.35)}" fill="#fff" stroke="rgba(0,0,0,.55)" stroke-width="2.5" paint-order="stroke">${esc(it.skin.replace(/\s*\(.*\)/, '')).slice(0, 16)}</text>` : '';
    const body = `
      <g filter="url(#sh)"><g filter="url(#bv)">
        ${pick('p').map(p => `<path d="${p[1]}" fill="url(#pl)" fill-rule="evenodd"/>`).join('')}
        <path d="${sPaths}" fill="${f.base}" fill-rule="evenodd"/>
        <g clip-path="url(#sc)">${f.pat}
          <rect width="256" height="100" filter="url(#nz)" opacity=".28"/>
          <rect width="256" height="100" fill="url(#hl)"/>
          <rect width="256" height="100" fill="url(#sp)"/>
        </g>
        ${pick('m').map(p => `<path d="${p[1]}" fill="url(#mt)" fill-rule="evenodd"/>`).join('')}
        ${pick('k').map(p => `<path d="${p[1]}" fill="#c99a74"/>`).join('')}
        ${pick('g').map(p => `<path d="${p[1]}" fill="url(#gl)"/>`).join('')}
        ${pick('h').map(p => `<path d="${p[1]}" fill="#07080b"/>`).join('')}
      </g>
      <path d="${sPaths}" fill="none" stroke="rgba(0,0,0,.75)" stroke-width="1" fill-rule="evenodd"/>
      ${pick('m').concat(pick('p')).map(p => `<path d="${p[1]}" fill="none" stroke="#050607" stroke-width=".9" fill-rule="evenodd"/>`).join('')}
      ${pick('d').map(p => `<path d="${p[1]}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width=".9"/>`).join('')}
      ${pick('l').map(p => `<path d="${p[1]}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1" stroke-linecap="round"/>`).join('')}
      ${label}
      </g>`;
    const defs = `${f.defs}
      <linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a939e"/><stop offset=".25" stop-color="#4a525c"/><stop offset=".6" stop-color="#23282e"/><stop offset="1" stop-color="#121417"/></linearGradient>
      <linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3e45"/><stop offset=".5" stop-color="#1c1e22"/><stop offset="1" stop-color="#0d0e10"/></linearGradient>
      <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff3ff"/><stop offset="1" stop-color="#1c6d8c"/></linearGradient>
      <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <linearGradient id="sp" x1="0" y1="0" x2="1" y2=".35"><stop offset=".28" stop-color="#fff" stop-opacity="0"/><stop offset=".36" stop-color="#fff" stop-opacity=".28"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".66" stop-color="#fff" stop-opacity=".14"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="sc"><path d="${sPaths}" clip-rule="evenodd"/></clipPath>
      <filter id="nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 -.35"/></filter>
      <filter id="bv" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="b"/><feSpecularLighting in="b" surfaceScale="2.4" specularConstant=".8" specularExponent="20" lighting-color="#ffffff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".55" k4="0"/></filter>
      <filter id="sh" x="-10%" y="-25%" width="120%" height="160%"><feDropShadow dx="0" dy="3.5" stdDeviation="2.6" flood-color="#000" flood-opacity=".7"/></filter>`;
    return { defs, body };
  }

  G.itemImg = function (it) {
    if (cache[it.id]) return cache[it.id];
    const { defs, body } = itemSVG(it);
    let inner = body;
    if (it.arch === 'duals') inner = `<g transform="translate(-6 -10) scale(.92)">${body}</g><g transform="translate(22 12) scale(.92)">${body}</g>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 100"><defs>${defs}</defs>${inner}</svg>`;
    return (cache[it.id] = uri(svg));
  };
  A.duals = A.pistol;

  /** Источник изображения: свой PNG (если включено) или процедурный арт */
  G.itemSrc = function (it) {
    if (G.CFG.USE_IMG_DIR) return G.CFG.IMG_DIR + it.id + '.png';
    if (G.CFG.USE_MODEL_IMG) return G.CFG.MODEL_DIR + it.arch + '.png';
    return G.itemImg(it);
  };
  // Цепочка запасных вариантов: свой PNG предмета → PNG модели → процедурный арт
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    const src = t.getAttribute('src') || '';
    const m = src.match(/([^\/]+)\.png$/);
    if (!m) return;
    if (G.CFG.CASE_ITEM_DIR && src.indexOf(G.CFG.CASE_ITEM_DIR) >= 0) {
      const c = G.CASE[t.dataset.case];
      if (c && c.top) t.src = G.CFG.USE_IMG_DIR || G.CFG.USE_MODEL_IMG ? G.itemSrc(c.top) : G.itemImg(c.top);
      return;
    }
    if (src.indexOf(G.CFG.IMG_DIR) >= 0) {
      const it = G.ITEMS[decodeURIComponent(m[1])];
      if (!it) return;
      t.src = G.CFG.USE_MODEL_IMG ? G.CFG.MODEL_DIR + it.arch + '.png#' + it.id : G.itemImg(it);
    } else if (src.indexOf(G.CFG.MODEL_DIR) >= 0) {
      const id = decodeURIComponent((src.split('#')[1] || ''));
      const it = G.ITEMS[id] || G.CATALOG.find(i => i.arch === m[1]);
      if (it) t.src = G.itemImg(it);
    }
  }, true);


  const EMBLEM = {
    bolt: 'M104 60 L84 94 L98 94 L92 122 L118 84 L103 84 L112 60 Z',
    star: 'M100 62 L108 84 L131 84 L113 98 L120 120 L100 107 L80 120 L87 98 L69 84 L92 84 Z',
    moon: 'M110 62 A30 30 0 1 0 128 110 A24 24 0 1 1 110 62 Z',
    sakura: 'M100 90 m0 -26 q10 12 0 24 q-10 -12 0 -24 M100 90 m24 -8 q-4 16 -22 10 q8 -14 22 -10 M100 90 m15 22 q-16 2 -16 -16 q14 4 16 16 M100 90 m-15 22 q-2 -14 16 -16 q2 16 -16 16 M100 90 m-24 -8 q14 -4 22 10 q-18 6 -22 -10',
    chip: 'M80 72 H120 V112 H80 Z M88 80 V104 H112 V80 Z M72 78 H80 M72 88 H80 M72 98 H80 M72 106 H80 M120 78 H128 M120 88 H128 M120 98 H128 M120 106 H128',
    heart: 'M100 118 C60 92 72 62 92 70 Q100 74 100 82 Q100 74 108 70 C128 62 140 92 100 118 Z',
    rune: 'M100 62 L124 90 L100 120 L76 90 Z M100 74 V108 M88 90 H112',
    gem: 'M78 72 H122 L134 88 L100 124 L66 88 Z M78 72 L90 88 H110 L122 72 M66 88 H134 M90 88 L100 124 L110 88',
    crown: 'M68 116 L64 76 L84 92 L100 66 L116 92 L136 76 L132 116 Z',
    skull: 'M100 64 C80 64 74 78 76 92 C77 100 82 102 84 108 H116 C118 102 123 100 124 92 C126 78 120 64 100 64 Z M88 86 A6 6 0 1 0 88.1 86 Z M112 86 A6 6 0 1 0 112.1 86 Z M92 112 H108 V120 H92 Z'
  };

  /** Кейс: открытый оружейный ящик, из которого «вылезает» главный предмет */
  /** Кейс: открытый оружейный ящик, из которого «вылезает» главный предмет */
  /** Фон кейса без предмета: part = 'back' (сияние, крышка, внутренность) или 'front' (передняя стенка) */
  G.caseImg = function (c, part = 'back') {
    const k = 'case:' + c.id + ':' + part;
    if (cache[k]) return cache[k];
    const h = c.hue, h2 = c.hue2;
    const top = c.top;
    const rays = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2, a2 = a + 0.13;
      return `<path d="M120 80 L${120 + Math.cos(a) * 170} ${80 + Math.sin(a) * 170} L${120 + Math.cos(a2) * 170} ${80 + Math.sin(a2) * 170}Z"/>`;
    }).join('');
    const stripes = Array.from({ length: 16 }, (_, i) => `<path d="M${30 + i * 14} 166 l10 -20 h7 l-10 20z"/>`).join('');
    const sparks = Array.from({ length: 9 }, (_, i) => `<circle cx="${30 + (i * 53) % 185}" cy="${14 + (i * 37) % 70}" r="${1 + (i % 3) * 0.7}" fill="hsl(${h2},100%,85%)"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><defs>
      <radialGradient id="glow" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="hsl(${h},100%,62%)" stop-opacity=".85"/><stop offset=".55" stop-color="hsl(${h2},100%,50%)" stop-opacity=".25"/><stop offset="1" stop-color="hsl(${h},100%,50%)" stop-opacity="0"/></radialGradient>
      <linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},25%,34%)"/><stop offset="1" stop-color="hsl(${h},30%,12%)"/></linearGradient>
      <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},30%,22%)"/><stop offset="1" stop-color="hsl(${h},25%,38%)"/></linearGradient>
      <linearGradient id="inner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},60%,8%)"/><stop offset="1" stop-color="hsl(${h},90%,40%)"/></linearGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="hsl(${h},100%,70%)" stop-opacity=".2"/><stop offset=".5" stop-color="hsl(${h2},100%,80%)"/><stop offset="1" stop-color="hsl(${h},100%,70%)" stop-opacity=".2"/></linearGradient>
      <filter id="wf" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="hsl(${h2},100%,60%)" flood-opacity=".9"/></filter>
      <radialGradient id="mg" cx=".5" cy=".45" r=".5"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="rm"><rect width="240" height="180" fill="url(#mg)"/></mask>
      <clipPath id="fc"><path d="M34 106 H206 L198 168 H42 Z"/></clipPath>
    </defs>
${part === 'back' ? `    <ellipse cx="120" cy="84" rx="112" ry="82" fill="url(#glow)"/>
    <g fill="hsl(${h2},100%,70%)" opacity=".14" mask="url(#rm)">${rays}</g>
    <ellipse cx="120" cy="170" rx="86" ry="8" fill="#000" opacity=".55"/>
    <path d="M52 86 L66 34 H176 L190 86 Z" fill="url(#lid)" stroke="hsl(${h},40%,50%)" stroke-width="1.5"/>
    <path d="M70 40 H172" stroke="url(#rim)" stroke-width="2"/>
    <path d="M78 46 L72 80 M164 46 L170 80" stroke="hsl(${h},30%,55%)" stroke-width="5" opacity=".7"/>
    <path d="M46 88 H194 L206 106 H34 Z" fill="url(#inner)"/>
` : `    <path d="M34 106 H206 L198 168 H42 Z" fill="url(#front)" stroke="hsl(${h},35%,48%)" stroke-width="1.5"/>
    <g clip-path="url(#fc)"><rect x="30" y="146" width="180" height="24" fill="hsl(${h},90%,50%)"/><g fill="#0d0e14" opacity=".75">${stripes}</g></g>
    <path d="M34 106 H206" stroke="url(#rim)" stroke-width="3"/>
    <rect x="68" y="116" width="104" height="22" rx="3" fill="#0d0e14" stroke="hsl(${h},100%,60%)" stroke-width="1.5"/>
    <text x="120" y="132" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-style="italic" font-size="12" fill="hsl(${h},100%,72%)">CYBER·BATTLE</text>
    <g fill="hsl(${h},20%,65%)"><circle cx="44" cy="114" r="2.4"/><circle cx="196" cy="114" r="2.4"/><circle cx="48" cy="140" r="2.4"/><circle cx="192" cy="140" r="2.4"/></g>
    <g transform="translate(58 106) scale(.3) translate(-100 -90)"><path d="${EMBLEM[c.icon] || EMBLEM.star}" fill="hsl(${h2},100%,70%)" fill-rule="evenodd"/></g>
    <g transform="translate(182 106) scale(.3) translate(-100 -90)"><path d="${EMBLEM[c.icon] || EMBLEM.star}" fill="hsl(${h2},100%,70%)" fill-rule="evenodd"/></g>
`}
    ${part === 'back' ? sparks : ''}
    </svg>`;
    return (cache[k] = uri(svg));
  };

  /** Картинка предмета на кейсе — отдельный слой (можно заменить своей) */
  G.caseItemSrc = function (c) {
    if (G.CFG.USE_CASE_ITEM_DIR) return G.CFG.CASE_ITEM_DIR + c.id + '.png';
    return c.top ? G.itemSrc(c.top) : '';
  };
  /** Кейс из трёх слоёв: фон → предмет → передняя стенка */
  G.caseArt = function (c, cls = '') {
    return `<div class="case-art ${cls}" style="--ch:${c.hue};--ch2:${c.hue2}"><img class="ca-back" src="${G.caseImg(c, 'back')}" alt="" draggable="false"><img class="ca-item" src="${G.caseItemSrc(c)}" alt="" data-case="${c.id}" draggable="false"><img class="ca-front" src="${G.caseImg(c, 'front')}" alt="" draggable="false"></div>`;
  };

  /* ---------- UI-иконки (inline SVG) ---------- */
  const I = {
    home: '<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>',
    bag: '<path d="M7 8V6a5 5 0 0 1 10 0v2h3l-1 13H5L4 8zm2 0h6V6a3 3 0 0 0-6 0z"/>',
    scroll: '<path d="M6 3h11a3 3 0 0 1 3 3v2h-3v11a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3v-2h3zm3 5v2h6V8zm0 4v2h6v-2z"/>',
    chart: '<path d="M3 3h2v16h16v2H3zm4 12 4-5 3 3 5-7 2 1.5-6.6 9.2L11 13l-2.4 3z"/>',
    gift: '<path d="M4 10h16v4H4zm1 5h6v6H5zm8 0h6v6h-6zM11 10h2v11h-2zM12 9C9 9 6 8 7 5.5S11 5 12 9c1-4 4-6 5-3.5S15 9 12 9z"/>',
    video: '<path d="M3 5h13a2 2 0 0 1 2 2v2.5l4-2.5v10l-4-2.5V17a2 2 0 0 1-2 2H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm5 3v8l6-4z"/>',
    up: '<path d="M12 2 20 11h-5v6H9v-6H4zM6 19h12v3H6z"/>',
    sword: '<path d="M20 2l2 2-11 11-2-2zM3 15l3-1 4 4-1 3-2-2-3 2-1-1 2-3z"/>',
    sound: '<path d="M4 9h4l5-5v16l-5-5H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/>',
    mute: '<path d="M4 9h4l5-5v16l-5-5H4zm12.6.1 1.4-1.4 2 2 2-2 1.4 1.4-2 2 2 2-1.4 1.4-2-2-2 2-1.4-1.4 2-2z"/>',
    trophy: '<path d="M6 2h12v2h4v3a5 5 0 0 1-5 5 6 6 0 0 1-4 3.5V19h4v3H7v-3h4v-3.5A6 6 0 0 1 7 12a5 5 0 0 1-5-5V4h4zm-2 4v1a3 3 0 0 0 2 2.8V6zm16 0h-2v3.8A3 3 0 0 0 20 7z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    user2: '<path d="M4 4h16v16H4z" fill="none"/>',
    close: '<path d="M5 6.4 6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12z"/>',
    lock: '<path d="M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10zm2 0h6V7a3 3 0 0 0-6 0z"/>',
    plus: '<path d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z"/>',
    bot: '<path d="M11 2h2v3h4a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h4zM8.5 10a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM8 15v2h8v-2z"/>',
    user: '<path d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-8 20a8 8 0 0 1 16 0z"/>'
  };
  G.icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  // Валюты: неоновый доллар и нейрочип
  G.coinSVG = '<svg class="cur coin" viewBox="0 0 24 24"><path d="M7 2h10l5 5v10l-5 5H7l-5-5V7z" fill="#1a1a06" stroke="#fcee0a" stroke-width="1.8"/><path d="M15.2 8.4c-.6-.9-1.7-1.4-3.2-1.4-1.9 0-3.2 1-3.2 2.4 0 3.2 6.6 1.7 6.6 4.8 0 1.5-1.4 2.6-3.4 2.6-1.6 0-2.8-.6-3.4-1.6M12 5v14" stroke="#fcee0a" stroke-width="2" fill="none" stroke-linecap="square"/></svg>';
  G.diaSVG = '<svg class="cur dia" viewBox="0 0 24 24"><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" stroke="#00f0ff" stroke-width="1.8"/><path d="M6 4h10l4 4v12H4V6z" fill="#0a1a24" stroke="#00f0ff" stroke-width="1.8"/><path d="M8.5 8.5h7v7h-7z" fill="#ff2a6d"/><path d="M8.5 12h7M12 8.5v7" stroke="#0a1a24" stroke-width="1.2"/></svg>';
})(window.G);

