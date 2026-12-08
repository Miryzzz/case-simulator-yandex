const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createArtContext() {
  const cases = [
    { id: 'rifle-case', group: 'official', items: [
      { id: 'rifle-a', type: 'weapon' }, { id: 'knife-a', type: 'knife' }, { id: 'sticker-a', type: 'sticker' }
    ], top: { id: 'fallback-rifle', type: 'weapon' } },
    { id: 'knife-case', group: 'limited', items: [{ id: 'knife-b', type: 'knife' }], top: { id: 'knife-b', type: 'knife' } },
    { id: 'glove-case', group: 'cosmetic', items: [{ id: 'glove-c', type: 'glove' }], top: { id: 'glove-c', type: 'glove' } },
    { id: 'fallback-case', group: 'serial', items: [{ id: 'sticker-b', type: 'sticker' }], top: { id: 'sticker-b', type: 'sticker' } }
  ];
  const G = {
    CASES: cases,
    CFG: {},
    itemSrc: item => `/skins/${item.id}.svg`
  };
  const context = { window: { G }, encodeURIComponent, Math };
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'cases-art.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { G, cases };
}

test('each case gets one stable featured drop from its contents, preferring weapon, knife, or gloves', () => {
  const { G, cases } = createArtContext();
  const first = G.caseFeaturedItem(cases[0]);
  assert.ok(['rifle-a', 'knife-a'].includes(first.id));
  assert.equal(G.caseFeaturedItem(cases[0]).id, first.id);
  assert.equal(G.caseFeaturedItem(cases[1]).id, 'knife-b');
  assert.equal(G.caseFeaturedItem(cases[2]).id, 'glove-c');
  assert.equal(G.caseFeaturedItem(cases[3]).id, 'sticker-b');
});

test('case art layers a visible drop between the themed background and the case front', () => {
  const { G, cases } = createArtContext();
  for (const item of cases) {
    const html = G.caseArt(item);
    assert.match(html, /class="case-art/);
    assert.equal((html.match(/<img\b/g) || []).length, 3);
    assert.ok(html.indexOf('ca-back') < html.indexOf('ca-item'));
    assert.ok(html.indexOf('ca-item') < html.indexOf('ca-front'));
    assert.match(html, new RegExp(`/skins/${G.caseFeaturedItem(item).id}\\.svg`));
  }
});

test('featured weapons tilt muzzle-up-left while knives and gloves keep their own pose', () => {
  const { G, cases } = createArtContext();
  assert.match(G.caseArt(cases[0]), /--drop-angle:20deg/);
  assert.match(G.caseArt(cases[1]), /--drop-angle:-8deg/);
  assert.match(G.caseArt(cases[2]), /--drop-angle:-4deg/);
});

test('different cases receive different understated case palettes', () => {
  const { G, cases } = createArtContext();
  const colors = cases.map(item => G.caseStyle(item).accent);
  assert.ok(new Set(colors).size >= 3);
  for (const item of cases) assert.ok(G.caseStyle(item).accent.startsWith('#'));
});

test('a case with a dedicated generated illustration uses that image while other cases keep their renderer', () => {
  const { G, cases } = createArtContext();
  const showcase = { id: 't_royal', name: 'Королевский', items: [{ id: 'ak_47_the_empress', kind: 'weapon' }] };
  const html = G.caseArt(showcase);
  assert.match(html, /img\/cases-art\/t_royal-base\.png/);
  assert.match(html, /img\/items\/ak_47_the_empress\.png/);
  assert.match(html, /--drop-angle:20deg/);
  assert.equal((html.match(/<img\b/g) || []).length, 2);
  assert.ok(html.indexOf('ca-back') < html.indexOf('ca-item'));
  assert.equal(G.caseFeaturedItem(showcase).id, 'ak_47_the_empress');
  assert.equal((G.caseArt(cases[0]).match(/<img\b/g) || []).length, 3);
});

test('a ready paired manifest renders case then isolated featured-item raster', () => {
  const { G, cases } = createArtContext();
  const item = G.caseFeaturedItem(cases[0]);
  G.CASE_ART = {
    [cases[0].id]: { caseSrc: 'img/cases-art/rifle-case-container.png', itemId: item.id, ready: true },
  };
  G.CASE_DROPS = { [item.id]: { src: `img/case-drops/${item.id}.png`, ready: true } };

  const html = G.caseArt(cases[0], 'big');

  assert.match(html, /class="case-art st-layered st-item-weapon big"/);
  assert.match(html, /<img class="ca-back" src="img\/cases-art\/rifle-case-container\.png"/);
  assert.match(html, new RegExp(`<img class="ca-item" src="img/case-drops/${item.id}\\.png"`));
  assert.equal((html.match(/<img\b/g) || []).length, 2);
  assert.ok(html.indexOf('ca-back') < html.indexOf('ca-item'));
  assert.doesNotMatch(html, /ca-front|\.svg/);
  assert.equal(G.caseFeaturedItem(cases[0]).id, item.id);
});

test('either unready raster layer keeps the safe existing renderer until the pair is ready', () => {
  const { G, cases } = createArtContext();
  const item = G.caseFeaturedItem(cases[0]);
  G.CASE_ART = {
    [cases[0].id]: { caseSrc: 'img/cases-art/rifle-case-container.png', itemId: item.id, ready: false },
  };
  G.CASE_DROPS = { [item.id]: { src: `img/case-drops/${item.id}.png`, ready: true } };

  const html = G.caseArt(cases[0]);

  assert.equal((html.match(/<img\b/g) || []).length, 3);
  assert.match(html, /class="ca-back"/);
  assert.match(html, /class="ca-front"/);

  G.CASE_ART[cases[0].id].ready = true;
  G.CASE_DROPS[item.id].ready = false;
  assert.match(G.caseArt(cases[0]), /class="ca-front"/);
});

test('a featured generated skin uses its detailed image and all other skins keep the normal fallback', () => {
  const { G } = createArtContext();
  assert.equal(G.itemSrc({ id: 'ak_47_the_empress' }), 'img/items/ak_47_the_empress.png');
  assert.equal(G.itemSrc({ id: 'other-skin' }), '/skins/other-skin.svg');
});

test('generated showcase weapon sits higher over the case without changing its angle', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.match(css, /\.case-art\.st-generated \.ca-item\s*\{[^}]*top:\s*15%[^}]*rotate\(var\(--drop-angle, 20deg\)\)/s);
});

test('paired item lifts independently on hover and focus while reduced motion removes the lift transition', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.match(css, /\.case-card:hover \.case-art\.st-layered \.ca-item\s*\{[^}]*translateY\(-/s);
  assert.match(css, /\.case-card:focus-visible \.case-art\.st-layered \.ca-item\s*\{[^}]*translateY\(-/s);
  assert.match(css, /prefers-reduced-motion:\s*reduce\)[^{]*\{[^}]*\.case-art\.st-layered/s);
});

test('every case cover, including raster art, receives the shared card hover lift and shadow', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  const hoverRule = css.match(/\.case-card:hover \.cimg img\s*\{([^}]*)\}/s)?.[1] || '';
  const rasterBaseRule = css.match(/\.case-art\.st-raster \.ca-cover\s*\{([^}]*)\}/s)?.[1] || '';
  const rasterHoverRule = css.match(/\.case-card:hover \.case-art\.st-raster \.ca-cover\s*\{([^}]*)\}/s)?.[1] || '';

  assert.match(hoverRule, /transform:\s*translateY\(-6px\) scale\(1\.06\)/);
  assert.match(hoverRule, /filter:\s*drop-shadow\(/);
  assert.doesNotMatch(rasterBaseRule, /transform:\s*none\s*!important|filter:\s*none\s*!important/);
  assert.equal(rasterHoverRule, '', 'raster covers must inherit the same hover behavior instead of suppressing it');
});


test('ready drop art is reused in inventory and opening views, preserving custom overrides', () => {
  const { G } = createArtContext();
  const item = { id: 'my-skin' };
  G.CASE_DROPS = { [item.id]: { src: 'img/case-drops/my-skin.png', ready: true } };
  assert.equal(G.itemSrc(item), 'img/case-drops/my-skin.png');
  G.CFG.USE_IMG_DIR = true;
  assert.equal(G.itemSrc(item), '/skins/my-skin.svg');
  G.CFG.USE_IMG_DIR = false;
  G.CASE_DROPS[item.id].ready = false;
  assert.equal(G.itemSrc(item), '/skins/my-skin.svg');
});

test('an explicitly ready container uses its own raster while the in-case item keeps its fallback', () => {
  const { G, cases } = createArtContext();
  const c = cases[0], item = G.caseFeaturedItem(c);
  G.CASE_ART = { [c.id]: { caseSrc: 'img/cases-art/rifle-case-container.png', itemId: item.id, containerReady: true, ready: false } };
  const art = G.caseArt(c);
  assert.match(art, /st-layered/);
  assert.match(art, /img\/cases-art\/rifle-case-container\.png/);
  assert.ok(art.includes(`/skins/${item.id}.svg`));
  assert.doesNotMatch(art, /ca-front/);
});
