const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadGame() {
  const context = { window: { G: {} }, Math, Date, encodeURIComponent };
  context.G = context.window.G;
  vm.createContext(context);
  for (const file of ['js/catalog.js', 'js/ru.js', 'js/data.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  }
  const manifestPath = path.join(__dirname, '..', 'js/case-art-manifest.js');
  if (fs.existsSync(manifestPath)) {
    vm.runInContext(fs.readFileSync(manifestPath, 'utf8'), context, { filename: 'js/case-art-manifest.js' });
  }
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/cases-art.js'), 'utf8'), context, { filename: 'js/cases-art.js' });
  return context.G;
}

test('the paired manifest maps 135 cases to their in-case featured item and 126 shared drop PNGs', () => {
  const G = loadGame();
  const entries = G.CASE_ART && Object.entries(G.CASE_ART);

  assert.ok(entries, 'case-art manifest is loaded');
  assert.equal(entries.length, 135);
  assert.deepEqual(entries.map(([id]) => id).sort(), Array.from(G.CASES, c => c.id).sort());

  for (const c of G.CASES) {
    const art = G.CASE_ART[c.id];
    assert.equal(art.caseSrc, `img/cases-art/${c.id}-container.png`, `${c.id} container path`);
    const item = c.items.find(candidate => candidate.id === art.itemId);
    if (c.limited) {
      // The weekly rotation may no longer contain the planned manifest item.
      // The live renderer must always pick from this week's contents.
      assert.ok(c.items.includes(G.caseFeaturedItem(c)), `${c.id} uses this week's contents`);
    } else {
      assert.ok(item, `${c.id} featured item belongs to the case`);
    }
    assert.equal(G.CASE_DROPS[art.itemId].src, `img/case-drops/${art.itemId}.png`, `${c.id} drop path`);
    const eligible = c.items.filter(candidate => ['weapon', 'knife', 'glove'].includes(candidate.kind || candidate.type));
    if (eligible.length && item) assert.ok(['weapon', 'knife', 'glove'].includes(item.kind || item.type), `${c.id} prefers a weapon, knife, or glove`);
  }

  assert.equal(Object.keys(G.CASE_DROPS).length, 126);
  for (const itemId of new Set(entries.map(([, art]) => art.itemId))) {
    const matchingCases = G.CASES.filter(c => G.CASE_ART[c.id].itemId === itemId);
    assert.equal(new Set(matchingCases.map(c => G.CASE_DROPS[G.CASE_ART[c.id].itemId].src)).size, 1, `${itemId} reuses one drop image`);
  }
});

test('caseFeaturedItem honors a manifest override instead of choosing a different drop', () => {
  const G = loadGame();
  G.CASE_ART = G.CASE_ART || {};
  G.CASE_ART.fixture = { caseSrc: 'img/cases-art/fixture-container.png', itemId: 'knife-b' };
  const fixture = {
    id: 'fixture',
    items: [
      { id: 'rifle-a', kind: 'weapon' },
      { id: 'knife-b', kind: 'knife' },
    ],
  };

  assert.equal(G.caseFeaturedItem(fixture).id, 'knife-b');
});

test('caseFeaturedItem safely returns null for absent or empty contents', () => {
  const G = loadGame();

  assert.equal(G.caseFeaturedItem({ id: 'missing-items' }), null);
  assert.equal(G.caseFeaturedItem({ id: 'empty-items', items: [] }), null);
});

test('the layered pilot is ready only when its case-only and featured-drop PNGs exist', () => {
  const G = loadGame();
  const pilot = G.CASE_ART.t_fire;
  const casePath = path.join(__dirname, '..', pilot.caseSrc);
  const dropPath = path.join(__dirname, '..', G.CASE_DROPS[pilot.itemId].src);

  assert.equal(pilot.ready, G.CASE_DROPS[pilot.itemId].ready, 'a case pair cannot be half-ready');
  if (pilot.ready) {
    assert.equal(fs.existsSync(casePath), true);
    assert.equal(fs.existsSync(dropPath), true);
  }
});
