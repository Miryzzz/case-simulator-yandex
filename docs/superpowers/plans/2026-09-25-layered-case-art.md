# Layered Case Artwork Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert all 135 case covers into separate themed raster case art and independently animated transparent featured-item art.

**Architecture:** A static manifest maps every case to its existing featured item and its case-only PNG; a second static map resolves the 126 distinct featured item IDs to transparent PNG cutouts. The shared `G.caseArt(c, cls)` renderer composes case then item layers at every existing case-cover surface, while unready entries retain the current safe fallback until both assets are complete.

**Tech Stack:** Existing vanilla JavaScript/CSS, Node.js built-in test runner (`node --test`), built-in `image_gen`, transparent PNG artwork, running localhost browser.

**Spec:** `docs/superpowers/specs/2026-09-25-layered-case-art-design.md`

## Global Constraints

- The catalog contains exactly 135 cases and 126 distinct featured item IDs.
- Every case uses its current fixed featured item from its own case contents.
- “Корпорат” is a composition reference only; each case keeps its own theme. The latest user-supplied orange forge image is authoritative for “Плазма”.
- Generate 135 case-only PNGs and 126 unique featured-item PNGs; repeated item IDs reuse the same exact cutout.
- Use separate raster layers; do not flatten case and item into one cover or use SVG for featured cover drops.
- Preserve case contents, prices, probabilities, balances, navigation, and opening/game mechanics.
- Preserve the visible open-case lower/front panel and keep the featured item independently readable and movable.
- Retain alpha transparency outside each object; keep illustration inside each raised lid opaque as art.
- Preserve existing user changes and reference art. Do not commit: `.git` metadata is read-only in this checkout.

## Review Focus

- A case entry references an item absent from its contents: manifest tests pin exact membership in Task 1.
- A case has an empty/malformed contents list or an unknown item kind: renderer and manifest fixtures cover safe fallback in Task 1.
- A featured item is shared by several cases: global unique-item mapping test pins one shared asset path in Task 1.
- Only one of the paired PNG layers exists: validator tests name the missing case or item in Task 3.
- A focused or reduced-motion user receives a different/unsafe movement: hover and reduced-motion checks are included in Task 2 and Task 12.

---

### Task 1: Define the paired case/drop manifest

**Files:**
- Modify: `js/case-art-manifest.js`
- Modify: `tests/case-art-manifest.test.js`

**Interfaces:**
- Consumes: `G.CASES`, each case's `id` and `items`, plus the existing stable item selection.
- Produces: `G.CASE_ART[caseId] = { caseSrc, itemId, ready }` for all 135 cases and `G.CASE_DROPS[itemId] = { src, ready }` for the 126 distinct featured IDs. Paths are `img/cases-art/<caseId>-container.png` and `img/case-drops/<itemId>.png`.

- [ ] **Step 1: Add failing tests for the paired mapping**

Assert exact coverage of all 135 case IDs, 126 unique featured IDs, the exact path pattern, each featured ID's membership in its case, and one shared item path for repeated IDs. Keep the current fixed item assignment; do not recompute a different featured item at render time.

- [ ] **Step 2: Run the manifest test and verify the schema assertions fail**

Run: `node --test tests/case-art-manifest.test.js`

Expected: FAIL because the current manifest has only composite `src` entries and no per-item raster map.

- [ ] **Step 3: Implement the two static maps**

Preserve every existing `itemId`. Give each of the 135 cases its case-only path and `ready: false`; give every globally unique featured item one cutout path and `ready: false`. Do not mark any pair ready until the relevant PNGs exist.

- [ ] **Step 4: Run the targeted manifest and case-art tests**

Run: `node --test tests/case-art-manifest.test.js tests/cases-art.test.js`

Expected: PASS for 135 cases, 126 distinct drop IDs, and exact membership.

### Task 2: Compose two layers and animate the featured item independently

**Files:**
- Modify: `js/cases-art.js`
- Modify: `css/style.css`
- Modify: `tests/cases-art.test.js`

**Interfaces:**
- Consumes: `G.CASE_ART[caseId]`, `G.CASE_DROPS[itemId]`, and existing `G.CASE`, `G.caseFeaturedItem`, `G.caseStyle`, and `G.caseImg` behavior.
- Produces: `G.caseArt(c, cls)` returning an in-progress fallback when either asset is unready, or a `.case-art.st-layered` element containing a case `<img class="ca-back">` followed by a transparent item `<img class="ca-item">` when both are ready.

- [ ] **Step 1: Add failing renderer tests**

Assert that a ready pair renders exactly two images in case-then-item order, references the two manifest paths, and does not render the old SVG front/back or item URL. Assert that either unready layer keeps the existing safe fallback and that the manifest item remains the selected prize identity.

- [ ] **Step 2: Run `node --test tests/cases-art.test.js` and verify the paired-renderer tests fail**

- [ ] **Step 3: Implement the paired raster branch**

Add only the manifest-driven raster branch; leave item selection and all game state untouched. Keep the legacy renderer available only while an entry is not ready.

- [ ] **Step 4: Add CSS for the case-only and drop layers**

Keep the open case fully visible with `object-fit: contain`; place the separate item above it with a distinct shadow. Preserve item-specific pose variables: firearms muzzle-up-left, knives and gloves at their category-appropriate angle. Reuse the approved card lift, then add a small independent upward transform to `.ca-item` on hover and focus without rotating the case. Keep the existing `prefers-reduced-motion` override effective.

- [ ] **Step 5: Run targeted tests and confirm they pass**

Run: `node --test tests/cases-art.test.js tests/case-art-manifest.test.js`

Expected: PASS for layer count/order, unready fallback, featured item identity, item angle, independent lift, and reduced-motion behavior.

### Task 3: Add a catalog-art completeness validator

**Files:**
- Create: `scripts/validate-case-art.js`
- Create: `tests/validate-case-art.test.js`
- Modify: `tests/case-art-manifest.test.js`

**Interfaces:**
- Consumes: project root, the paired manifest, and referenced PNG paths.
- Produces: `validateCaseArt({ root, group })` plus a Node CLI that exits `0` and reports complete counts, or exits nonzero with every missing case/item ID and path. CLI syntax is `node scripts/validate-case-art.js [--root <directory>] [--group <serial|cosmetic|brand|arsenal|limited|official|dia>]`; omitted root means `process.cwd()`, omitted group means full catalog.

- [ ] **Step 1: Add failing tests for complete and incomplete fixtures**

Exercise a complete synthetic manifest, a missing case container, a missing featured-item PNG, a wrong item membership, and a repeated featured ID whose second case must reuse the same item path.

- [ ] **Step 2: Run `node --test tests/validate-case-art.test.js` and verify it fails because the validator does not exist**

- [ ] **Step 3: Implement the validator and its CLI arguments**

Implement `validateCaseArt({ root, group })` and parse only `--root <directory>` and `--group <name>` in the CLI. Load `js/catalog.js`, `js/ru.js`, `js/data.js`, and `js/case-art-manifest.js` from `root` in browser order in a VM. Validate exact IDs, membership, uniqueness, PNG signatures and positive dimensions, file existence, and readiness for the selected group. Print every failure with case/item ID and resolved path; return nonzero if any check fails.

- [ ] **Step 4: Run validator tests and the full Node suite**

Run: `node --test tests/validate-case-art.test.js tests/case-art-manifest.test.js`

Then run: `node --test`

Expected: PASS; the CLI must identify missing assets by case or item ID.

### Task 4: Rebuild and verify the “Плазма” pilot as two raster layers

**Files:**
- Create: `img/cases-art/t_fire-container.png`
- Create: `img/case-drops/glock_18_oxide_blaze.png`
- Modify: `js/case-art-manifest.js`
- Test: `tests/case-art-manifest.test.js`, `tests/cases-art.test.js`

**Interfaces:**
- Consumes: the current “Плазма” featured item `glock_18_oxide_blaze` and the user-approved “Корпорат” visual structure.
- Produces: a case-only open forge container plus a separately transparent Glock-18 “Оксидное пламя” cutout, both rendered by `G.caseArt`.

- [ ] **Step 1: Generate the case-only pilot from the latest “Плазма” reference with built-in `image_gen`**

Use the latest user-supplied orange forge “Плазма” reference for case identity, finish, and framing; use “Корпорат” only for open-case/drop composition, never as the Plasma palette/theme. Remove only the weapon. Keep the forge lid scene and the full lower/front panel visible; make only the exterior beyond the case silhouette transparent. Generate one asset only.

- [ ] **Step 2: Generate the featured Glock cutout with a separate built-in `image_gen` call**

Create one compact Glock-18 “Оксидное пламя” as a transparent isolated raster with the orange/black finish, muzzle pointing upper-left, no case/background/text, and clean silhouette margins.

- [ ] **Step 3: Copy each accepted source to its new non-overwriting project path**

Keep the existing composite `img/cases-art/t_fire.png` and every approved sample untouched. Inspect PNG dimensions and alpha at exterior pixels; reject a backdrop matte or any item/case overlap that hides the lower panel.

- [ ] **Step 4: Mark only the verified pilot entries ready and run the targeted tests**

Set `t_fire` and its drop asset to ready only after both paths resolve. Run: `node --test tests/case-art-manifest.test.js tests/cases-art.test.js`.

- [ ] **Step 5: Inspect the pilot in the running browser**

Check the catalog thumbnail and case-detail hero. Confirm the outer alpha blends into the site, the skin is visually independent from the case, the lower/front panel is unobstructed, the item alone lifts slightly on hover, and the case itself stays still. Do not open the case or spend demo balance.

### Task 5: Complete the remaining serial cases

**Files:**
- Create: 26 container PNGs under `img/cases-art/` and 26 first-seen drop PNGs under `img/case-drops/`, named from the static manifest.
- Modify: `js/case-art-manifest.js`
- Test: `tests/case-art-manifest.test.js`, `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: verified two-layer renderer and pilot prompt/QA rules.
- Produces: ready assets for the remaining 26 serial cases and their 26 distinct item IDs; `t_fire` is excluded.

- [ ] **Step 1: Generate one case-only raster per remaining serial case**

Walk serial cases in `G.CASES` order, read the exact name/theme and featured `itemId` from `G.CASE_ART`, and make one built-in `image_gen` call per case. Keep the user's case art direction, but give each case its own materials, scene, and palette. Save to the corresponding manifest path only after inspecting it.

- [ ] **Step 2: Generate one transparent drop raster per first-seen featured item ID**

Walk the same cases in order, skipping item IDs already generated for the pilot or an earlier case. Generate the exact catalog item and category with transparent exterior; do not render the case into the item cutout. There are 26 new item IDs in this batch.

- [ ] **Step 3: Mark verified serial entries ready and validate the batch**

Run: `node scripts/validate-case-art.js --group serial`

Expected: the 27 serial cases and their unique drops resolve, with no missing paths.

### Task 6: Complete cosmetic-only cases

**Files:**
- Create: 11 case-only PNGs and 10 first-seen transparent drop PNGs under manifest paths.
- Modify: `js/case-art-manifest.js`
- Test: `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: manifest and paired renderer.
- Produces: ready raster pairs for all 11 cosmetic cases, using only cosmetic items already in each case.

- [ ] **Step 1: Generate the 11 case-only containers**

Read each cosmetic case's existing theme/name and generate one separate open-container PNG per ID with transparent outer alpha and no drop.

- [ ] **Step 2: Generate the 10 globally first-seen cosmetic cutouts**

Generate the actual sticker/agent/charm/music/patch/pin/graffiti items selected by the manifest as isolated transparent raster art. Reuse a cutout only if the exact item ID is repeated.

- [ ] **Step 3: Mark the batch ready and verify category and membership**

Run: `node scripts/validate-case-art.js --group cosmetic`

Expected: 11 case pairs pass and every drop type belongs to its case contents.

### Task 7: Complete branded cases

**Files:**
- Create: 10 case-only PNGs and 10 first-seen drop PNGs.
- Modify: `js/case-art-manifest.js`
- Test: `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: manifest and existing case-theme metadata.
- Produces: ready two-layer raster art for all 10 brand cases.

- [ ] **Step 1: Generate one distinct case-only PNG for each brand case**

Follow manifest order; use the case's own supplied name/theme as art direction, no featured item in the case layer.

- [ ] **Step 2: Generate the 10 new featured item cutouts**

Use exact item identity/kind and an isolated transparent composition. Preserve the established firearm/knife/glove pose guidance.

- [ ] **Step 3: Mark the batch ready and run `node scripts/validate-case-art.js --group brand`**

Expected: all 10 branded case pairs and item assets resolve.

### Task 8: Complete arsenal cases

**Files:**
- Create: 39 case-only PNGs and 38 first-seen drop PNGs.
- Modify: `js/case-art-manifest.js`
- Test: `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: current catalog order, weapon/knife/glove case contents, and the approved two-layer template.
- Produces: ready raster art for all 39 arsenal cases and 38 new item IDs.

- [ ] **Step 1: Generate the 39 distinct case-only PNGs**

Use each exact case name/theme and a distinct material/scene; keep the open lower/front panel visible and leave the featured drop out of the container art.

- [ ] **Step 2: Generate 38 first-seen weapon, knife, or glove cutouts**

Use the selected item's model/name and kind from catalog data; preserve the required pose and isolated transparent silhouette.

- [ ] **Step 3: Mark the batch ready and run `node scripts/validate-case-art.js --group arsenal`**

Expected: all 39 case pairs pass; shared item IDs reuse the existing raster asset.

### Task 9: Complete limited-series cases

**Files:**
- Create: 3 case-only PNGs and 2 first-seen drop PNGs.
- Modify: `js/case-art-manifest.js`
- Test: `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: limited-series case names, theme metadata, and existing featured IDs.
- Produces: ready two-layer raster art for all 3 limited cases.

- [ ] **Step 1: Generate the three case-only PNGs from their exact manifest IDs and case themes**

For each limited case, generate one separate open-container raster with no featured item, transparent exterior, and a fully visible lower/front panel. Use the identity/theme already present in the catalog; do not invent a new item or alter its featured ID.

- [ ] **Step 2: Generate the two first-seen limited-series item cutouts**

Walk the three cases in catalog order, skip any featured item ID already present in earlier batches, and generate one transparent, isolated image per remaining unique item using its exact catalog name and kind. Keep the established weapon/knife/glove pose for that kind.

- [ ] **Step 3: Mark verified limited assets ready and validate**

Set readiness only after checking both files exist and have transparent exterior pixels. Run: `node scripts/validate-case-art.js --group limited`.

Expected: all 3 case pairs pass; the repeated featured item maps to one shared cutout.

### Task 10: Complete classic/official cases

**Files:**
- Create: 40 case-only PNGs and 34 first-seen drop PNGs.
- Modify: `js/case-art-manifest.js`
- Test: `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: official-case catalog metadata and all previously generated unique item art.
- Produces: ready two-layer raster art for all 40 official cases.

- [ ] **Step 1: Generate 40 distinct case-only open-container PNGs**

Use the exact official case identities as the theme source while keeping the same overall “Корпорат” framing and polished render language.

- [ ] **Step 2: Generate 34 first-seen featured-item cutouts**

Skip the exact item IDs already generated in earlier groups; create one isolated PNG for each remaining distinct ID.

- [ ] **Step 3: Mark ready and run `node scripts/validate-case-art.js --group official`**

Expected: all 40 case pairs pass and no duplicate item raster is generated for a repeated item ID.

### Task 11: Complete bonus cases

**Files:**
- Create: 5 case-only PNGs and 5 first-seen drop PNGs.
- Modify: `js/case-art-manifest.js`
- Test: `tests/validate-case-art.test.js`

**Interfaces:**
- Consumes: existing bonus-case contents and the verified renderer.
- Produces: ready two-layer raster art for all 5 bonus cases.

- [ ] **Step 1: Generate five bonus case-only containers from their catalog themes**

Generate one open-container transparent PNG per bonus case, with a unique case material and inner-lid scene; omit the featured item and keep the lower/front panel fully visible.

- [ ] **Step 2: Generate five exact featured-item cutouts as transparent rasters**

Use the fixed item IDs and kinds from the paired manifest; render one isolated cutout for each unique ID, not an SVG and not a composite with the case.

- [ ] **Step 3: Mark verified bonus assets ready and validate**

Set the case and item readiness flags only after both asset layers pass inspection. Run: `node scripts/validate-case-art.js --group dia`.

Expected: all five cases render their real selected item types, with no SVG cover fallback.

### Task 12: Final catalog validation and visual QA

**Files:**
- Modify only if needed: `js/cases-art.js`, `css/style.css`, `js/case-art-manifest.js`, and tests above.
- Validate: `img/cases-art/`, `img/case-drops/`

**Interfaces:**
- Consumes: complete manifests and all 261 distinct PNG assets.
- Produces: full catalog rendered as separate case/drop raster layers with verified legacy-free completion.

- [ ] **Step 1: Run the strict full-catalog validator**

Run: `node scripts/validate-case-art.js`

Expected: exactly 135 case containers and 126 distinct drop images resolve, every case-item relation is valid, all readiness flags are true, and no asset is missing.

- [ ] **Step 2: Run the full test suite**

Run: `node --test`

Expected: all existing view/action tests plus the paired-art, membership, completeness, hover, and reduced-motion tests pass.

- [ ] **Step 3: Visually inspect representative catalog and detail screens**

Check weapon, knife, glove, and cosmetic-only cases at desktop and narrow mobile sizes; include first and last catalog groups, “Корпорат”, and the “Плазма” pilot. Inspect the case picker, battle slot, and lobby summary where they use `G.caseArt`.

- [ ] **Step 4: Confirm the item moves independently and game mechanics remain unchanged**

Verify that hovering/focusing lifts only the featured item an additional small amount while preserving its category pose; reduced-motion users do not receive unnecessary motion. Open no cases during QA; compare catalog counts, prices, item lists, and balances before/after to ensure they are unchanged.

- [ ] **Step 5: Run the visual detector once on changed frontend files**

Run: `impeccable.cmd detect --json css/style.css js/cases-art.js tests/cases-art.test.js`

Report only findings relevant to this change; do not broaden into unrelated legacy cleanup.
