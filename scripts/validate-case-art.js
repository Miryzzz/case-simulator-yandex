#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SCRIPT_ORDER = ['js/catalog.js', 'js/ru.js', 'js/data.js', 'js/case-art-manifest.js'];

function loadCatalog(root) {
  const context = { window: { G: {} }, Math, Date, encodeURIComponent };
  context.G = context.window.G;
  vm.createContext(context);
  for (const relative of SCRIPT_ORDER) {
    const file = path.join(root, relative);
    if (!fs.existsSync(file)) throw new Error(`Required file is missing: ${relative}`);
    vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: relative });
  }
  return context.G;
}

function pngInfo(file) {
  if (!fs.existsSync(file)) return { error: 'file is missing' };
  const header = Buffer.alloc(24);
  const fd = fs.openSync(file, 'r');
  let read;
  try { read = fs.readSync(fd, header, 0, header.length, 0); }
  finally { fs.closeSync(fd); }
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (read < 24 || !header.subarray(0, 8).equals(signature) || header.toString('ascii', 12, 16) !== 'IHDR') {
    return { error: 'invalid PNG signature or truncated IHDR' };
  }
  const width = header.readUInt32BE(16);
  const height = header.readUInt32BE(20);
  if (!width || !height) return { error: `invalid PNG dimensions ${width}x${height}` };
  return { width, height };
}

function resolveAsset(root, relative, label, errors) {
  if (typeof relative !== 'string' || !relative) {
    errors.push(`${label}: asset path is empty or invalid`);
    return null;
  }
  const file = path.resolve(root, relative);
  const rel = path.relative(root, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    errors.push(`${label}: asset path escapes project root: ${relative}`);
    return null;
  }
  const info = pngInfo(file);
  if (info.error) errors.push(`${label} ${relative}: ${info.error}`);
  return info.error ? null : file;
}

function validateCaseArt({ root = process.cwd(), group } = {}) {
  root = path.resolve(root);
  const errors = [];
  let G;
  try { G = loadCatalog(root); }
  catch (error) { return { ok: false, errors: [error.message], caseCount: 0, dropCount: 0 }; }

  const cases = Array.isArray(G.CASES) ? G.CASES : [];
  const caseArt = G.CASE_ART || {};
  const caseDrops = G.CASE_DROPS || {};
  if (!cases.length) errors.push('Catalog has no cases');
  if (group && !cases.some(c => c.group === group)) errors.push(`Unknown or empty case group: ${group}`);

  const caseIds = cases.map(c => c.id);
  const actualCaseIds = Object.keys(caseArt);
  for (const id of caseIds) if (!caseArt[id]) errors.push(`Case ${id}: manifest entry is missing`);
  for (const id of actualCaseIds) if (!caseIds.includes(id)) errors.push(`Manifest case ${id}: case is absent from catalog`);

  const expectedDropIds = [...new Set(cases.map(c => caseArt[c.id]?.itemId).filter(Boolean))];
  for (const id of expectedDropIds) if (!caseDrops[id]) errors.push(`Item ${id}: drop manifest entry is missing`);
  for (const id of Object.keys(caseDrops)) if (!expectedDropIds.includes(id)) errors.push(`Drop ${id}: item is not featured by any catalog case`);
  const sourceOwners = new Map();
  for (const [id, entry] of Object.entries(caseDrops)) {
    if (sourceOwners.has(entry.src)) errors.push(`Drop items ${sourceOwners.get(entry.src)} and ${id}: must use separate PNG paths`);
    else sourceOwners.set(entry.src, id);
    if (entry.src !== `img/case-drops/${id}.png`) errors.push(`Item ${id}: expected path img/case-drops/${id}.png, got ${entry.src}`);
  }

  const selectedCases = group ? cases.filter(c => c.group === group) : cases;
  const selectedDropIds = new Set();
  for (const c of selectedCases) {
    const entry = caseArt[c.id];
    if (!entry) continue;
    if (entry.caseSrc !== `img/cases-art/${c.id}-container.png`) errors.push(`Case ${c.id}: expected path img/cases-art/${c.id}-container.png, got ${entry.caseSrc}`);
    if (!entry.ready) errors.push(`Case ${c.id}: case container is not marked ready (${entry.caseSrc})`);
    resolveAsset(root, entry.caseSrc, `Case ${c.id}`, errors);
    const itemId = entry.itemId;
    const item = Array.isArray(c.items) && c.items.find(candidate => candidate && candidate.id === itemId);
    if (!item) errors.push(`Case ${c.id}: featured item ${itemId || '(empty)'} is not in case contents`);
    if (!itemId) continue;
    selectedDropIds.add(itemId);
    const drop = caseDrops[itemId];
    if (!drop) continue;
    if (!drop.ready) errors.push(`Item ${itemId}: drop image is not marked ready (${drop.src})`);
    resolveAsset(root, drop.src, `Item ${itemId}`, errors);
  }

  return { ok: errors.length === 0, errors, caseCount: selectedCases.length, dropCount: selectedDropIds.size };
}

function parseArgs(argv) {
  const options = { root: process.cwd() };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root' && argv[i + 1]) options.root = argv[++i];
    else if (argv[i] === '--group' && argv[i + 1]) options.group = argv[++i];
    else throw new Error(`Unknown or incomplete argument: ${argv[i]}`);
  }
  return options;
}

if (require.main === module) {
  try {
    const result = validateCaseArt(parseArgs(process.argv.slice(2)));
    if (result.ok) console.log(`PASS: ${result.caseCount} case pairs and ${result.dropCount} unique drop images are complete.`);
    else {
      for (const error of result.errors) console.error(`FAIL: ${error}`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { validateCaseArt };
