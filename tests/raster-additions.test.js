const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const root = path.join(__dirname, '..');
function raster(relative) {
  const b = fs.readFileSync(path.join(root, relative));
  assert.equal(b.subarray(12, 16).toString(), 'IHDR', relative);
  assert.equal(b[25], 6, 'PNG should preserve its RGBA cutout: ' + relative);
  assert.ok(b.readUInt32BE(16) > 0 && b.readUInt32BE(20) > 0, relative);
  return b;
}
test('currency artwork consists of distinct transparent rasters', () => {
  assert.notDeepEqual(raster('img/ui/coin.png'), raster('img/ui/chip.png'));
});
test('new case artwork references the original in-case drop, not a substituted item', () => {
  const ctx = { window:{G:{}}, Math, Date };
  ctx.G = ctx.window.G;
  for (const f of ['catalog','ru','data','case-art-manifest','cases-art']) {
    vm.runInNewContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),ctx);
  }
  for (const [id, item] of [['t_myth','sport_gloves_pandora_s_box'],['j_charms','брелок_чашечка']]) {
    const { G } = ctx;
    const c=G.CASE[id], caseArt=G.CASE_ART[id], skinArt=G.CASE_DROPS[item];
    assert.equal(G.caseFeaturedItem(c).id,item,id);
    assert.ok(caseArt.ready && skinArt.ready,id);
    assert.notDeepEqual(raster(caseArt.caseSrc),raster(skinArt.src));
    assert.match(G.caseArt(c),/st-layered/);
  }
});
