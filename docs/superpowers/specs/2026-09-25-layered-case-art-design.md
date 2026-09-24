# Layered case artwork — design specification

## Status

- The user approved converting the complete 135-case catalog to the visual structure of “Корпорат”.
- The user approved separate raster layers for each open case and its featured drop, with the drop able to lift independently on hover.
- The user approved a two-stage rollout: validate the “Плазма” pilot in the catalog and case-detail view, then apply the pattern across the catalog.
- This specification supersedes the single-composite-image direction in `2026-09-25-raster-case-cover-art-design.md` for case-cover artwork. It does not replace the existing case/item data or game mechanics.

## Goal

Make every case cover follow the recognizable “Корпорат” composition: an individually themed, open case with a visible lower/front panel and one clearly readable featured drop floating in front. The case and drop are separate transparent raster images so the item can respond to hover independently from the container.

## Existing catalog facts

- The catalog contains 135 cases.
- Each case has one fixed featured item selected from its existing contents.
- The current 135-case featured-item manifest maps to 126 distinct item IDs: 65 weapons, 46 knives, 13 gloves, and 11 cosmetic items (sticker, agent, charm, music, patch, pin, or graffiti).
- Reuse one drop image when the same item ID is featured by multiple cases; do not create misleading variants of the same catalog item.
- Preserve all current case contents, featured-item identities, probabilities, prices, balances, navigation, and opening behavior.

## Visual and asset rules

- Produce one case-only transparent PNG for every case: 135 unique open-container artworks. It includes the raised lid, themed scene/art inside the lid, and the complete visible lower/front case. It contains no featured weapon or other drop.
- Produce one transparent raster PNG for every distinct featured item ID: 126 unique cutouts. Do not use SVG art for featured cover drops. Preserve real drop categories: weapons, knives, gloves, and the actual cosmetic type for cosmetic-only cases.
- Compose each cover from exactly two visual layers: the case-only art behind, then the separate featured drop in front. Do not flatten the pair into one cover image.
- Keep alpha transparent outside each object's silhouette; no square matte or panel behind the art. Internal art inside the open lid remains part of the case illustration.
- Use “Корпорат” only as the composition reference: open raised lid behind, one featured drop in front, complete lower/front panel visible. Do not copy its green/gold identity onto every case. Preserve each case's own visual theme, materials, and scene; for the “Плазма” pilot, the orange forge case in the user's latest reference is the authoritative case design.
- Keep the featured item the first read; the case does not obscure it, and its lower/front panel stays visible.
- Firearms retain the established muzzle-upper-left / stock-lower-right pose. Knives and gloves use silhouettes and poses appropriate to their categories; cosmetic items are presented clearly and separately.
- No text, prices, UI, watermark, invented item identity, extra drops, or cropped case fronts.

## Rendering and interaction

- Extend the static art manifest to pair each case ID with its existing featured item ID and case-only PNG path; map each distinct item ID to its transparent raster drop PNG.
- The shared `G.caseArt` renderer layers the case PNG and the selected item PNG in the correct z-order. Use it consistently in catalog cards, case-detail hero, case picker, battle slots, and lobby case summaries.
- On hover/focus, the card/case receives the already-approved subtle whole-card lift. The featured item receives a small additional independent upward movement while retaining its angle and silhouette; the case itself must not rotate. Respect the existing reduced-motion handling.
- During migration, retain a safe fallback for cases whose two assets are not ready. Final validation must fail if any manifest entry or either referenced PNG is missing, if an item is not in that case, or if any completed case still uses the old procedural/SVG cover path.
- Scope is case-cover artwork only. Existing prize-list icons, inventory images, and opening-reel rendering remain unchanged unless separately requested.

## Rollout and verification

1. Rework the “Плазма” pilot into a case-only transparent PNG plus a separate transparent raster for its featured Glock-18 “Оксидное пламя”.
2. Inspect the two-layer result in both the catalog card and case-detail hero; confirm transparency, item/case separation, visible lower front, recognizability, proportions, and independent hover movement.
3. After the pilot passes those checks, generate the remaining 134 case-only images and the remaining unique featured-item cutouts, reusing item art only for identical item IDs.
4. Record readiness by case and item ID. Do not silently substitute, recolor, or duplicate a different item's art to fill a gap.
5. Add automated checks for exact 135-case coverage, exact item membership, 126 unique drop IDs, resolvable image paths, correct raster layer ordering, and independent hover behavior.
6. Run the full test suite and visually inspect representative weapon, knife, glove, cosmetic-only, catalog, case-detail, picker, and battle-slot surfaces at desktop and mobile widths. Confirm the opening reel and game actions remain unchanged.

## Acceptance criteria

- All 135 cases use a distinct case-only transparent raster image and one featured drop layer tied to an item in that case.
- All 126 distinct featured items have a transparent raster cutout; repeated item IDs reuse the same cutout.
- No featured cover drop is rendered from SVG, and no finished cover is a single flattened case-plus-item image.
- The item can lift slightly on hover independently of the case while keeping the appropriate pose; reduced-motion behavior remains respected.
- Every case retains its original contents, prices, probabilities, and game behavior.
- Automated checks and full tests pass, with no missing layer assets or legacy-rendered cases in the completed catalog.
