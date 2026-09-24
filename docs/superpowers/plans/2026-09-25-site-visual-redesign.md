# Site Visual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the site's cyber/neon and flat-vector visual treatment with the approved Match Lobby direction while preserving the current CS case template, every existing screen, label, action, and game mechanic.

**Architecture:** Keep the vanilla HTML/JavaScript behavior and page structure. Establish one coherent visual system in the existing stylesheet, then restyle the catalog/case view and the remaining existing views through their current selectors and components. Extend the shared case-art renderer through explicit per-case art mapping so all catalog covers use the user's approved case-plus-skin composition, with stable fallback behavior during rollout.

**Tech Stack:** Existing HTML, CSS, browser-native JavaScript, Node.js built-in `node:test`; no package manager or new runtime dependency.

**Spec:** `docs/superpowers/specs/2026-09-25-site-visual-redesign-design.md`

## Global Constraints

- Preserve the existing screens, navigation labels, actions, content, prices, balances, state, and mechanics.
- Do not introduce the mockup's “FAQ”, support, top-level section links, or any other invented functionality.
- Keep the attached case image as the locked art template; the featured skin stays prominent, rifles point muzzle upper-left / stock lower-right, the lower case front stays visible, and each case has a distinct theme and palette.
- Keep the application shell restrained and easy to scan; no cyberpunk, neon glow, fake HUD elements, or flat cartoon-like case/skin replacements.
- Preserve all current custom image configuration switches and generated-image fallbacks.
- Do not activate case opening, ads, purchases, bets, or other state-changing controls during browser QA.

## Review Focus

- **Legacy CSS cascade:** Existing late overrides can silently defeat the new tokens. Test every representative screen after the final theme section is applied and inspect computed styles for header, buttons, cards, and navigation.
- **Case drop category:** Weapon, knife, glove, and empty/fallback cases must render a sensible featured object and retain their current angle rules. Exercise all four fixture types in `tests/cases-art.test.js`.
- **Custom-image precedence:** `USE_IMG_DIR`, `USE_MODEL_IMG`, and `USE_CASE_ITEM_DIR` must continue to win over built-in art maps. Pin each precedence branch in the case-art unit tests.
- **Catalog coverage:** Every catalog case must resolve a unique themed art assignment and a valid featured drop without falling back to the generic illustrated crate. Add a coverage test over `G.CASES` and the generated-asset manifest.
- **Narrow layouts and long labels:** At 760px and 380px, bottom navigation, case title, costs, and primary actions must remain visible and usable without horizontal overflow. Check with the browser at both widths using long Russian case names and the existing seven-item navigation.

---

### Task 1: Pin the existing UI contract and visual baselines

**Files:**
- Create: `tests/ui-contract.test.js`
- Modify: `tests/cases-art.test.js`
- Read: `index.html`, `js/ui.js`, `js/main.js`, `css/style.css`

**Interfaces:**
- Consumes: existing DOM IDs and `data-v` navigation destinations in `index.html`.
- Produces: regression checks that fail if the redesign drops or renames an existing view/navigation destination or changes generated art precedence.

- [ ] **Step 1: Add a regression test for the view and navigation contract**

```js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
test('all existing views and bottom-navigation destinations remain present', () => {
  for (const view of ['home', 'case', 'profile', 'contracts', 'crash', 'upgrade', 'farm', 'bonus']) {
    assert.match(html, new RegExp(`id="view-${view}"`));
  }
  const nav = html.match(/<nav class="bnav"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.deepEqual(Array.from(nav.matchAll(/data-v="([^"]+)"/g), match => match[1]),
    ['home', 'profile', 'upgrade', 'contracts', 'crash', 'bonus', 'farm']);
});
```

- [ ] **Step 2: Run the focused test and confirm it passes on the current baseline**

Run: `node --test tests/ui-contract.test.js`
Expected: PASS for all eight views and the seven existing navigation entries.

- [ ] **Step 3: Capture current screenshots before styling**

Capture the catalog and case-detail page at desktop width, plus the catalog at 760px and 380px. Record each current screen's visible controls and do not activate state-changing buttons. These captures are comparison baselines, not visual targets.

- [ ] **Step 4: Run the whole current suite**

Run: `node --test`
Expected: all existing case-art tests and the new UI contract test pass.

### Task 2: Establish the Match Lobby shell and shared component language

**Files:**
- Modify: `css/style.css`
- Test: `tests/ui-contract.test.js`

**Interfaces:**
- Consumes: existing `.hdr`, `.body-row`, `.main`, `.bnav`, `.btn`, `.bal`, `.icon-btn`, `.view-head`, `.modal`, and `.toast` elements.
- Produces: shared shell styling only; no HTML IDs, navigation destinations, or behavior changes.

- [ ] **Step 1: Add a theme-contract assertion before changing the stylesheet**

Add this test to `tests/ui-contract.test.js`; it intentionally fails until the Match Lobby tokens are defined in the final theme layer:

```js
const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
test('shared theme exposes semantic Match Lobby surface and action tokens', () => {
  const root = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] || '';
  for (const token of ['--surface-canvas', '--surface-raised', '--text-primary', '--action-primary']) {
    assert.match(root, new RegExp(`${token}\\s*:`));
  }
});
```

- [ ] **Step 2: Run the focused test and confirm the theme assertion fails**

Run: `node --test tests/ui-contract.test.js`
Expected: FAIL because the current active theme still contains the old neon/cyber declarations.

- [ ] **Step 3: Replace the shared theme layer in `css/style.css`**

Consolidate the currently duplicated late theme overrides into one clearly marked final Match Lobby section. Define the shell palette once; apply it consistently to page background, header, balance controls, buttons, focus states, modal/toast surfaces, typography, borders, and bottom navigation. Remove contradictory active neon shadows and decorative grid/glow treatment while preserving all selectors and responsive rules.

- [ ] **Step 4: Verify the shell contract and baseline suite**

Run: `node --test`
Expected: PASS. In the browser inspect the header, currency balances, primary/secondary/disabled buttons, focus-visible state, modal/toast styles, and bottom navigation. Confirm the same labels and navigation targets are present.

### Task 3: Restyle the case catalog, case detail, and item presentation

**Files:**
- Modify: `css/style.css`
- Modify: `js/cases-art.js` only if a visual class or per-case art hook is required; keep its public functions stable.
- Test: `tests/cases-art.test.js`

**Interfaces:**
- Consumes: `G.caseArt(c, cls)`, `G.caseFeaturedItem(c)`, `G.caseStyle(c)`, existing `.case-card`, `.case-art`, `.cv-stage`, `.cv-panel`, `.item-grid`, and `.item` elements.
- Produces: consistent scanable case cards and case-opening presentation without changing prices, selection, drop odds, or opening actions.

- [ ] **Step 1: Add a regression test for the pinned case-art composition**

Extend the existing generated-sample test in `tests/cases-art.test.js` with these assertions. Keep the earlier three-layer check scoped to the default renderer; the approved generated sample uses its full case base plus a separate skin layer.

```js
assert.match(html, /img\/cases-art\/t_royal-base\.png/);
assert.match(html, /img\/items\/ak_47_the_empress\.png/);
assert.match(html, /--drop-angle:20deg/);
assert.equal((html.match(/<img\b/g) || []).length, 2);
```

- [ ] **Step 2: Run the focused test and verify the baseline**

Run: `node --test tests/cases-art.test.js`
Expected: the existing sample and orientation assertions pass before CSS work; keep the test pinned to the agreed visible contract, not implementation trivia.

- [ ] **Step 3: Restyle catalog and detail selectors**

In `css/style.css`, update the existing case cards, prices, item rarity indicators, case stage, multiplier controls, fast-open toggle, action row, and item list. Use neutral shell colors, small separators, a clear primary open action, and rarity color only where it describes an item. Keep the `.ca-item` angle/placement rule and the approved sample's foreground/background layering; do not change any case interaction handler.

- [ ] **Step 4: Verify case interactions and appearance**

Run: `node --test tests/cases-art.test.js`
Expected: all case renderer tests pass. In the browser open the “Корпорат” detail view without activating “Открыть”; confirm the case art, cost, multiplier choices, quick-open state, and item list remain visible and correctly ordered.

### Task 4: Carry the shared style through every existing game view

**Files:**
- Modify: `css/style.css`
- Modify: `index.html` only when an existing semantic class is insufficient; never add a new product action or rename an existing ID.
- Test: `tests/ui-contract.test.js`

**Interfaces:**
- Consumes: existing profile/inventory, contracts, Crash, upgrade, bonus, farm, case-battle, modal, form, empty-state, loading, and disabled-state DOM.
- Produces: one consistent shell and component language across all current destinations; existing JS continues to own state and behavior.

- [ ] **Step 1: Add a view coverage test for required controls**

Add the following check to `tests/ui-contract.test.js` to protect the current core controls:

```js
test('existing game actions remain in the document', () => {
  for (const id of ['bpStart', 'cvBack', 'cvMult', 'cvFast', 'cvActions', 'invGrid',
    'ctGo', 'crBtn', 'upGo', 'farmBtn', 'farmAd', 'farmRefill', 'daily', 'quests']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});
```

- [ ] **Step 2: Run the focused test before styling**

Run: `node --test tests/ui-contract.test.js`
Expected: PASS on the current DOM. If any ID has already moved, inspect `index.html` and pin the actual existing ID rather than inventing a new one.

- [ ] **Step 3: Apply Match Lobby styling to the existing screen families**

Restyle `.prof-card`, `.inv-tools`, `.contract-box`, `.crash-stage`, `.crash-ctrl`, `.upg-wrap`, `.upg-slot`, `.farm-wrap`, `.daily`, `.quests`, `.battle-panel`, `.bp-row`, `.bp-slot`, and their shared controls in the same final theme section. Preserve information, button text, state-dependent disabled/loading styles, and the current view routing.

- [ ] **Step 4: Verify all view destinations without changing game state**

Run: `node --test`
Expected: PASS. Navigate to each bottom-nav view in the browser and check one desktop and one narrow viewport. Do not place a bet, open a paid case, sell inventory, submit a contract, run an upgrade, or claim an ad reward as part of visual QA.

### Task 5: Extend the approved case-art template to the complete case catalog

**Files:**
- Modify: `js/cases-art.js`
- Create: `img/cases-art/<case-id>-base.png` for every case not already covered by an approved detailed case illustration.
- Create/modify: `img/items/<featured-item-id>.png` only when a separate reusable item cutout is needed by the current layered renderer.
- Modify: `tests/cases-art.test.js`

**Interfaces:**
- Consumes: normalized cases and contents from `G.CASES`, the current custom-image flags, and the locked case template at `docs/superpowers/specs/assets/case-art-reference-royal.png`.
- Produces: an explicit stable case-base lookup per case and one featured drop per case; `G.caseArt`, `G.caseFeaturedItem`, and `G.caseItemSrc` keep their current signatures.

- [ ] **Step 1: Add a failing manifest-coverage test**

Load `js/catalog.js`, `js/ru.js`, and `js/data.js` in a Node `vm` context before `js/cases-art.js`, then assert the actual catalog's assignments and files. A coverage loop should follow this shape:

```js
for (const item of G.CASES) {
  const html = G.caseArt(item);
  const cover = html.match(/class="ca-back" src="([^"]+)"/)?.[1];
  assert.equal(cover, `img/cases-art/${item.id}-base.png`);
  assert.ok(fs.existsSync(path.join(ROOT, cover)), `missing case art: ${item.id}`);
  assert.ok(G.caseFeaturedItem(item), `missing featured drop: ${item.id}`);
}
```

Add fixtures for cases with a weapon, knife, glove, and no eligible equipment. Also assert the expected current catalog count (135) so additions/removals force an intentional manifest update.

- [ ] **Step 2: Run the focused test and confirm the catalog coverage fails**

Run: `node --test tests/cases-art.test.js`
Expected: FAIL while only `t_royal` has a dedicated image assignment.

- [ ] **Step 3: Generate case art in reviewable batches**

Use the attached approved case image as the reference for each batch. Produce original case-base artwork for each case, plus transparent featured-item cutouts where no usable item image exists. Keep the same case/item composition, vary case themes/palettes, keep the agreed rifle direction, and preserve a visible lower case front. Use case IDs for base filenames and item IDs for skin filenames; track assignments in a checked manifest. Do not substitute a shared colored box or repeat one weapon image across unrelated cases. Review each batch visually before mapping it. Keep the approved `t_royal` sample unchanged.

- [ ] **Step 4: Add explicit stable case-to-art and case-to-drop mappings**

Update `js/cases-art.js` so each catalog ID maps to its `img/cases-art/<case-id>-base.png` cover and intended featured item; item cutouts resolve through `img/items/<item-id>.png`. Preserve `USE_IMG_DIR`, `USE_MODEL_IMG`, and `USE_CASE_ITEM_DIR` precedence exactly. Keep deterministic fallback behavior for unknown/custom cases.

In the existing unit-test context, set each of the three custom-image flags to `true` in turn and assert the matching caller-provided path is returned before the new built-in map is consulted.

- [ ] **Step 5: Run case-art and full test suites**

Run: `node --test tests/cases-art.test.js`
Expected: PASS with complete 135-case coverage, unique assignments, valid assets, preserved custom-image precedence, and stable weapon/knife/glove angles.

Run: `node --test`
Expected: all tests PASS.

### Task 6: Final responsive and visual verification

**Files:**
- Verify: `css/style.css`, `index.html`, `js/cases-art.js`, `tests/ui-contract.test.js`, `tests/cases-art.test.js`, generated assets under `img/cases-art/` and `img/items/`.

**Interfaces:**
- Consumes: the final theme, all existing view routes, and full case-art manifest.
- Produces: verified desktop/mobile UI with no behavior, navigation, or image-mapping regressions.

- [ ] **Step 1: Run automated checks**

Run: `node --test`
Expected: PASS with all UI contract and complete catalog-art tests.

- [ ] **Step 2: Inspect desktop and mobile renders in one browser pass**

At desktop width inspect the catalog, a case detail, profile/inventory, contracts, Crash, upgrade, farm, and bonus. At 760px and 380px inspect the catalog, a case detail, and bottom navigation. Use long case titles and a mixture of rifle/knife/glove images. Confirm no overflow, no clipped controls, and clear contrast.

- [ ] **Step 3: Check browser output and asset load failures**

Confirm all generated artwork requests return successfully, no broken images or console errors are present, and every existing navigation entry remains accessible. Verify the browser is left on the catalog without spending in-game currency.

## Execution Notes

- This repository has no `package.json`; use Node's built-in test runner (`node --test`) and the current local web server for visual inspection.
- The current checkout's `.git` directory is read-only in this environment. Do not stage or commit files unless Git write access is explicitly available later; preserve unrelated working-tree changes.
- Keep implementation focused on the accepted Match Lobby direction. The selected screenshot is inspiration, not a new navigation/content specification.
