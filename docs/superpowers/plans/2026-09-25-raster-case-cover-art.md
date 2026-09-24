# Raster Case-Cover Art Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all 135 case-cover illustrations with distinct raster PNG compositions in the user-approved royal game-art direction, one fixed in-case featured drop per case.

**Architecture:** A static JavaScript manifest maps each case ID to its PNG path and an item ID already present in that case. The shared case-cover renderer uses a single composite raster for mapped cases, while existing item renderers and opening/game mechanics remain unchanged. Each image is generated as a distinct asset, first one pilot, then the remaining 134 after explicit user review of the pilot.

**Tech Stack:** Existing vanilla JavaScript app, Node.js built-in test runner (`node --test`), built-in `image_gen`, PNG assets.

**Spec:** `docs/superpowers/specs/2026-09-25-raster-case-cover-art-design.md`

## Global Constraints

- Exactly 135 case IDs resolve to 135 individual raster cover files.
- Each case shows one item that matches the manifest and belongs to that case.
- For cases with weapons, knives, or gloves, prefer one of those; cosmetic-only cases show a representative item actually contained in the case.
- Do not change case contents, probabilities, prices, item identities, navigation, balances, opening logic, or other game mechanics.
- Keep the user-approved royal case composition: open ornate case, visible lower/front panel, prominent separate featured item, rifle muzzle upper-left and stock lower-right.
- Do not overwrite the approved reference or existing sample art; use stable new filenames under `img/cases-art/`.
- Generate distinct assets with one built-in image-generation call per case; do not use a shared sprite sheet or duplicate/recolored master image.
- Current checkout has read-only `.git` metadata; preserve all existing changes and do not attempt commits or destructive Git operations.

## Review Focus

- Cosmetic-only cases (11 IDs) must select an item from their real contents rather than an invented weapon; the manifest/item-membership test in Task 1 covers this.
- Case items may be absent or malformed in a fixture; selection must fall back safely without throwing; Task 1 covers this.
- A manifest path may be missing while a batch is incomplete; development rendering may use the existing fallback, but completed-catalog validation must fail; Task 4 and Task 5 cover these states.
- Raster covers must not inherit weapon hover rotation or be hidden by the case-front layer; Task 2 covers CSS and rendered ordering.
- Existing case opening must keep using the current item renderer and reel, not the composite cover as a prize; Task 2 and Task 5 cover this.

---

### Task 1: Add and pin the featured-item manifest contract

**Files:**
- Create: `tests/case-art-manifest.test.js`
- Modify: `tests/cases-art.test.js`
- Create: `js/case-art-manifest.js`
- Modify: `index.html`
- Modify: `js/cases-art.js`

**Interfaces:**
- Consumes: `window.G.CASES`, whose case entries have `id` and `items`.
- Produces: `G.CASE_ART[caseId] = { src: 'img/cases-art/<caseId>.png', itemId: '<existing item id>' }` for all 135 cases, plus tests pinning coverage and membership.

- [x] **Step 1: Add failing manifest tests**

Test that the completed manifest has the same 135 IDs as `G.CASES`; each `itemId` resolves in that case's `items`; each `src` is `img/cases-art/<caseId>.png`; eligible cases select a weapon, knife, or glove; cosmetic-only cases select an item actually in the case; missing and empty item lists do not throw in the selection helper.

- [x] **Step 2: Run the targeted test and verify it fails because the manifest contract is not implemented**

Run: `node --test tests/case-art-manifest.test.js`

Expected: FAIL because `G.CASE_ART` is not yet defined.

- [x] **Step 3: Implement the explicit manifest and load it before the case-art renderer**

Use the same deterministic preference as the existing featured-item rule: weapon, knife, or glove when present; otherwise select a stable item actually in that cosmetic case. Write literal item IDs and `img/cases-art/<caseId>.png` paths for every case. Add the manifest after `js/data.js` and before `js/cases-art.js`; do not reorder unrelated scripts.

- [x] **Step 4: Run the targeted test again**

Use a VM context that loads `js/catalog.js`, `js/ru.js`, and `js/data.js` in browser script order, then load the manifest script. Assert exact case/item membership, not only array lengths.

Run: `node --test tests/case-art-manifest.test.js tests/cases-art.test.js`

Expected: PASS for all 135 case IDs and item memberships; image-file existence is not asserted until all generation is complete.

### Task 2: Generate and integrate the pilot cover

**Files:**
- Create: `img/cases-art/t_fire.png`
- Modify: `js/cases-art.js`
- Modify: `css/style.css`
- Modify: `tests/cases-art.test.js`

**Interfaces:**
- Consumes: `G.CASE_ART.t_fire` from Task 1.
- Produces: `G.caseArt(case, cls)` rendering a single raster cover when the case has a mapped raster file, while retaining a safe fallback during incomplete production.

- [x] **Step 1: Add failing tests for the pilot raster branch**

Assert that `G.caseArt(G.CASE.t_fire)` emits one `img.ca-cover` with `img/cases-art/t_fire.png`, emits no `.ca-back`, `.ca-item`, or `.ca-front` SVG layers for this mapped case, and leaves unmapped cases on the existing fallback.

- [x] **Step 2: Run `node --test tests/cases-art.test.js` and verify the pilot test fails**

- [x] **Step 3: Generate one pilot image using built-in `image_gen`**

Use the user-selected option 1 and `docs/superpowers/specs/assets/case-art-reference-royal.png` as the art-direction reference. Prompt for the case named “Плазма” and the exact featured item ID from `G.CASE_ART.t_fire`; render one square, full-composition raster with an open, individually themed case and one correctly categorized prominent drop, no text/logo/price/UI, the complete case front visible, and safe margins. Copy the selected generated result to the new path `img/cases-art/t_fire.png`; do not modify `t_royal-base.png` or `ak_47_the_empress.png`.

- [x] **Step 4: Implement the mapped-raster branch and style it without rotating the whole cover on hover**

Add `st-raster` and `img.ca-cover` styles; preserve the square aspect ratio and contain the full composition at card, mini, and detail sizes. `G.caseFeaturedItem` must return the manifest's `itemId` when valid, then retain its prior fallback for unmapped cases.

- [x] **Step 5: Run targeted tests and inspect the pilot in the browser**

Run: `node --test tests/cases-art.test.js tests/case-art-manifest.test.js`

Inspect `Плазма` in catalog-thumbnail and case-detail layouts at desktop and narrow width. Check the weapon/knife/glove type against the manifest, rifle angle, item/case separation, readable lower case front, and no clipping.

- [ ] **Step 6: Stop for explicit user review of the pilot image**

Present the actual pilot in the browser or inline and wait for approval or requested revisions. Do not start the remaining 134 generation calls until the user approves this pilot.

### Task 3: Produce the remaining 134 individual raster covers

**Files:**
- Create: one PNG for each case ID not covered by `t_fire`, named `img/cases-art/<caseId>.png`
- Modify: `js/case-art-manifest.js` only if pilot review changes a featured item ID or filename

**Interfaces:**
- Consumes: the approved pilot, the frozen `G.CASE_ART` item IDs, the app case/item records, and the royal-style reference.
- Produces: one distinct, reviewed PNG for every remaining manifest entry.

- [ ] **Step 1: Generate each remaining asset with an individual built-in `image_gen` call**

Process the 134 case IDs in `G.CASES` order, skipping `t_fire`. For each ID, construct an asset-specific prompt from its Russian case name, group/theme, hue, icon, exact manifest item ID, item type, weapon/model, and skin finish. Maintain the selected royal render language and case/item composition, but give each case its own environmental scene, case ornament/material treatment, palette, and item finish. Make one call per case; do not request a multi-panel sheet, reuse the pilot, or recolor a shared case.

- [ ] **Step 2: Save each accepted generated result under its exact manifest filename**

Copy the generated image from the built-in output location to `img/cases-art/<caseId>.png`, leaving the source generation file intact. Do not overwrite existing files; if a filename unexpectedly exists, stop and inspect it before deciding how to proceed.

- [ ] **Step 3: Visually inspect every output before marking it complete**

Reject and regenerate an image if it has the wrong item category/model, an unreadable or merged drop, a hidden/cropped lower case front, duplicate-looking case art, text/logo/watermark, or a composition inconsistent with the approved pilot.

- [ ] **Step 4: Track completion by manifest ID**

After each accepted image, verify its path and pixel dimensions, then record the case ID as complete in the task checklist. Do not report the catalog as complete while any ID is missing or awaiting review.

### Task 4: Make complete-catalog rendering fail closed in validation

**Files:**
- Modify: `js/cases-art.js`
- Modify: `tests/case-art-manifest.test.js`
- Modify: `tests/cases-art.test.js`

**Interfaces:**
- Consumes: the full 135-entry `G.CASE_ART` manifest and generated PNG files.
- Produces: production validation that detects absent/invalid case covers and tests that all case art surfaces choose raster covers once the catalog is complete.

- [ ] **Step 1: Add failing completeness checks for exact case-ID coverage and every referenced file**

Run the checks against the local filesystem in Node tests; verify a missing manifest key, wrong item ID, or missing PNG causes a descriptive failure naming the affected case.

- [ ] **Step 2: Verify all 135 generated files and manifest entries**

Run: `node --test tests/case-art-manifest.test.js`

Expected: PASS only when every case ID has exactly one resolvable PNG and valid in-case featured item.

- [ ] **Step 3: Verify renderer output across catalog, mini, and detail usages**

Run: `node --test tests/cases-art.test.js`

Expected: every mapped cover renders as a raster image, no mapped case uses procedural SVG layers, and unmapped-fixture fallback behavior remains covered.

### Task 5: End-to-end visual and behavior verification

**Files:**
- Modify only if required: `css/style.css`, `js/cases-art.js`, tests above

**Interfaces:**
- Consumes: all raster covers and the completed manifest.
- Produces: a visually checked catalog and detail experience with the existing game behavior intact.

- [ ] **Step 1: Run the full test suite**

Run: `node --test`

Expected: all tests pass, including catalog screen/action contracts and new manifest/art coverage.

- [ ] **Step 2: Inspect representative content groups in the running browser**

Check at least a weapon case, knife case, glove case, and each cosmetic-only type; check the first/last catalog rows and the `Плазма` pilot. Inspect desktop and narrow/mobile views. Confirm prices, counts, click targets, battle slots, and case-opening reel are unchanged.

- [ ] **Step 3: Check failed-image behavior**

In a test fixture only, use one missing PNG path and confirm the completed-catalog validation identifies it; do not remove or rename any actual project asset.

- [ ] **Step 4: Report exact completed and deferred counts**

State the number of accepted PNGs out of 135, test results, any remaining image-quality caveats, and paths to the manifest and asset directory. Do not claim completion unless all 135 entries pass.
