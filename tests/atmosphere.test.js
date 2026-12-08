const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'css/atmosphere.css'), 'utf8');

test('night scenes are local and do not require a media service', () => {
  const sources = [...css.matchAll(/url\("\.\.\/(img\/scenes\/[^"]+)"\)/g)].map(m => m[1]);
  assert.deepEqual(sources, ['img/scenes/depot-night.webp','img/scenes/platform-night.webp']);
  for (const f of sources) {
    const data = fs.readFileSync(path.join(root, f));
    assert.equal(data.subarray(0,4).toString(), 'RIFF');
    assert.equal(data.subarray(8,12).toString(), 'WEBP');
  }
  assert.doesNotMatch(css,/repeating-linear-gradient|https?:/);
});

test('scenery uses layered motion but the reduced-motion rule and quick opening remain available', () => {
  for (const name of ['depot-drift','depot-light','floor-light','stage-dust']) {
    assert.match(css,new RegExp('@keyframes '+name+'\\b'));
  }
  assert.match(css,/@media \(prefers-reduced-motion:reduce\)[\s\S]*animation:none!important/);
  const opening = fs.readFileSync(path.join(root,'js/opening.js'),'utf8');
  assert.match(opening, /G\.S\.settings\.fast \|\| window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
});
