const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const src = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('navigation and formerly icon-only actions use explicit text labels', () => {
  const html = src('index.html');
  const nav = html.match(/<nav class="bnav"[\s\S]*?<\/nav>/)[0];
  assert.equal(Array.from(nav.matchAll(/<button[^>]+data-v=/g)).length, 7);
  assert.doesNotMatch(nav, /<svg|data-i=/);
  assert.match(html, /id="lbBtn"[^>]*>Лидеры<\/button>/);
  assert.match(html, /id="soundBtn"[^>]+aria-pressed=/);
  assert.match(src('js/ui.js'), /class="modal-x ctrl-subtle">Закрыть<\/button>/);
  assert.match(src('js/ui.js'), /\? 'Сменить' : 'Добавить'/);
  assert.match(src('js/ui.js'), />Убрать<\/button>/);
});

test('both currencies share the named raster markup from the header to inline prices', () => {
  const art = src('js/art.js');
  assert.match(art, /const coinPath = 'img\/ui\/coin\.png'/);
  assert.match(art, /const chipPath = 'img\/ui\/chip\.png'/);
  assert.match(art, /G\.coinIcon = `<img[^>]+alt="Монеты:"/);
  assert.match(art, /G\.chipIcon = `<img[^>]+alt="Чипы:"/);
  assert.match(src('js/main.js'), /G\.coinIcon : G\.chipIcon/);
  assert.match(src('js/ui.js'), /G\.casePriceHTML = .*G\.dia.*G\.coin/);
  assert.doesNotMatch(src('js/opening.js'), /G\.icon\('video'\)/);
});
