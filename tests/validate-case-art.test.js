const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { validateCaseArt } = require('../scripts/validate-case-art.js');

function pngHeader(width = 8, height = 8) {
  const png = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png, 0);
  png.write('IHDR', 12, 'ascii');
  png.writeUInt32BE(width, 16);
  png.writeUInt32BE(height, 20);
  return png;
}

function makeFixture({ includeAssets = true, itemMembership = true, sharedDropPath = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'case-art-check-'));
  fs.mkdirSync(path.join(root, 'js'), { recursive: true });
  const cases = [
    { id: 'serial-a', group: 'serial', items: [{ id: 'drop-a', kind: 'weapon' }] },
    { id: 'serial-b', group: 'serial', items: [{ id: 'drop-a', kind: 'weapon' }] },
  ];
  const featured = { 'serial-a': 'drop-a', 'serial-b': itemMembership ? 'drop-a' : 'not-in-case' };
  const manifest = Object.fromEntries(Object.entries(featured).map(([id, itemId]) => [id, {
    caseSrc: `img/cases-art/${id}-container.png`, itemId, ready: true,
  }]));
  const drops = { 'drop-a': { src: sharedDropPath ? 'img/case-drops/shared.png' : 'img/case-drops/drop-a.png', ready: true } };
  fs.writeFileSync(path.join(root, 'js/catalog.js'), `window.G.CASES = ${JSON.stringify(cases)};`);
  fs.writeFileSync(path.join(root, 'js/ru.js'), '');
  fs.writeFileSync(path.join(root, 'js/data.js'), '');
  fs.writeFileSync(path.join(root, 'js/case-art-manifest.js'), `window.G.CASE_ART=${JSON.stringify(manifest)};window.G.CASE_DROPS=${JSON.stringify(drops)};`);
  if (includeAssets) {
    fs.mkdirSync(path.join(root, 'img/cases-art'), { recursive: true });
    fs.mkdirSync(path.join(root, 'img/case-drops'), { recursive: true });
    for (const id of ['serial-a', 'serial-b']) fs.writeFileSync(path.join(root, `img/cases-art/${id}-container.png`), pngHeader());
    fs.writeFileSync(path.join(root, drops['drop-a'].src), pngHeader());
  }
  return root;
}

test('validator accepts complete case pairs and one shared drop image', () => {
  const root = makeFixture();
  const result = validateCaseArt({ root, group: 'serial' });
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.equal(result.caseCount, 2);
  assert.equal(result.dropCount, 1);
});

test('validator reports each missing case and drop asset with its identifier and path', () => {
  const root = makeFixture({ includeAssets: false });
  const result = validateCaseArt({ root, group: 'serial' });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.includes('serial-a') && error.includes('serial-a-container.png')));
  assert.ok(result.errors.some(error => error.includes('drop-a') && error.includes('drop-a.png')));
});

test('validator rejects a featured item absent from its case contents', () => {
  const root = makeFixture({ itemMembership: false });
  const result = validateCaseArt({ root, group: 'serial' });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.includes('serial-b') && error.includes('not-in-case')));
});

test('validator rejects invalid PNG signatures and dimensions', () => {
  const root = makeFixture();
  const target = path.join(root, 'img/cases-art/serial-a-container.png');
  fs.writeFileSync(target, Buffer.alloc(24));
  const result = validateCaseArt({ root, group: 'serial' });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.includes('serial-a') && error.includes('PNG')));
});
