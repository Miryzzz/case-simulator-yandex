const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');

test('all current views and bottom-navigation destinations remain present', () => {
  for (const view of ['home', 'case', 'profile', 'contracts', 'crash', 'upgrade', 'farm', 'bonus']) {
    assert.match(html, new RegExp(`id="view-${view}"`));
  }
  const nav = html.match(/<nav class="bnav"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.deepEqual(Array.from(nav.matchAll(/data-v="([^"]+)"/g), match => match[1]),
    ['home', 'profile', 'upgrade', 'contracts', 'crash', 'bonus', 'farm']);
});

test('existing game actions remain present', () => {
  for (const id of ['bpStart', 'cvBack', 'cvMult', 'cvFast', 'cvActions', 'invGrid',
    'ctGo', 'crBtn', 'upGo', 'farmBtn', 'farmAd', 'farmRefill', 'daily', 'quests']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test('shared theme exposes semantic Match Lobby surface and action tokens', () => {
  const roots = Array.from(css.matchAll(/:root\s*\{([\s\S]*?)\}/g));
  const root = roots.map(match => match[1]).join('\n');
  for (const token of ['--surface-canvas', '--surface-raised', '--text-primary', '--action-primary']) {
    assert.match(root, new RegExp(`${token}\\s*:`));
  }
});

test('narrow mobile navigation reserves two rows so all seven labels can remain readable', () => {
  assert.match(css, /@media\s*\(max-width:\s*420px\)[\s\S]*?\.bnav\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
});

test('desktop horizontal nav, mobile nav and personal drop rail do not duplicate routes', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'css', 'ui-refresh.css'), 'utf8');
  assert.match(html, /<\/header>\s*<nav class="bnav"[^>]+id="bnav"/);
  assert.equal(Array.from(html.matchAll(/id="bnav"/g)).length, 1);
  assert.match(ui, /@media \(min-width:\s*901px\)[\s\S]*?\.bnav\s*\{[^}]*flex-direction:\s*row/);
  assert.match(html, /<aside[^>]+id="recentRail"/);
});

test('catalog search and battle drawer reuse existing destinations', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui.js'), 'utf8');
  assert.match(html, /id="battleJump"[^>]+aria-controls="battleDrawer"/);
  assert.match(html, /<details[^>]+id="battleDrawer"/);
  for (const id of ['catalogSearch', 'catalogFilters', 'catalogCount', 'caseSections', 'recentDrops']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(ui, /normalizeCaseText\(c.name\).includes\(query\)/);
  assert.match(ui, /G.S.inv.filter/);
  assert.doesNotMatch(html, /featuredOpen|arcade-hero/);
});

test('brand art is a raster lockup and the catalog does not use a background grid', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'css', 'ui-refresh.css'), 'utf8');
  assert.match(html, /<title>Дропная/);
  assert.match(html, /id="logoBtn"[^>]+aria-label="Дропная, все кейсы"/);
  assert.equal(Array.from(html.matchAll(/<img class="brand-mark" src="img\/brand\/dropnaya-lockup.png"/g)).length, 2);
  assert.doesNotMatch(html, /<svg class="brand-mark"/);
  assert.doesNotMatch(ui, /repeating-linear-gradient|hero-coordinate/);
});
