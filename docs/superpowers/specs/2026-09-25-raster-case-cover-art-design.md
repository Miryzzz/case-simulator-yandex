# Raster case-cover artwork — design spec

## Status

- Visual direction approved: option 1, the forest-green and antique-gold royal case with a prominent rifle, matching the user's selected example.
- Scope approved: 135 unique case-cover illustrations, one featured drop per case.
- This document records the approved design. It is not approval to start the full production batch; implementation planning follows user review of this file.

## Goal

Replace the procedural SVG case-cover presentation with individual, polished raster illustrations in the selected reference style. Each catalog case gets its own themed open container and one recognizable featured item displayed clearly in front of it. The cover should read at small catalog size, retain the visible lower/front of the case, and feel like a coherent CS case-art collection rather than a repeated template recolored 135 times.

## Catalog facts and featured-drop rule

Current project data contains 135 cases and 1,267 catalog items. 124 cases contain at least one weapon, knife, or glove; 11 are cosmetic-only cases. Every case receives exactly one featured item selected from that case's existing contents:

- Prefer a weapon, knife, or glove where the case contains one.
- For cosmetic-only cases, use a representative item type that actually belongs to the case (for example sticker, agent, charm, music kit, patch, pin, or graffiti).
- Do not add, remove, rename, or change case contents, probabilities, prices, or item identities to accommodate artwork.
- Record the featured item explicitly per case; do not rely on a changing/random choice during rendering.

## Artwork rules

- Produce one full-composition PNG per case, for 135 PNGs total. Artwork is a single raster image, not an SVG, HTML illustration, or a repeated master case with a recolored skin.
- Use option 1 and `assets/case-art-reference-royal.png` as the visual guide: ornate open hard-shell case, coherent scene/backdrop inside the raised lid, detailed lower case front, one separate featured item in front.
- Keep the drop visually dominant and easy to recognize. For rifles, angle the muzzle upper-left and the stock lower-right. Knives and gloves use poses appropriate to their silhouettes.
- Give every case a distinct theme, palette, and supporting environment while retaining consistent finish, lighting quality, framing, and visual scale across the set. The case should not overpower the item.
- Generate the intended featured item for that case, using its catalog identity and weapon/item type as production guidance. Images are stylized game-art interpretations, not guaranteed pixel-accurate reproductions of official CS2 inventory renders; visual QA must reject wrong item categories, unreadable silhouettes, and obviously mismatched palettes.
- Use a square composition sized for the existing case-card art slot. Keep the complete case and featured item inside the frame with safe margins. Use a dark neutral surrounding field compatible with the app's current charcoal background.
- No text, prices, UI, watermarks, invented brand marks, extra drops, or cropped case fronts.

## Integration and behavior boundaries

- Add a manifest mapping every case ID to exactly one PNG path and featured item ID.
- Update the case-cover renderer to use the mapped raster cover for the catalog, mini case thumbnails, and case detail hero. Keep a safe legacy fallback for unmapped IDs during staged production, but the release acceptance check must fail if any of the 135 cases lacks a valid mapped image.
- Do not replace item images used in the opening reel, inventory, contracts, upgrades, or battle results; this request is for case-cover compositions and their representative showcase drop.
- Do not change screen navigation, case-opening logic, item selection probabilities, balances, prices, or any other game state/mechanics.
- Retain source images; do not overwrite the approved reference or current sample assets.

## Production sequence

1. Create one raster pilot for a representative weapon case, register it through the manifest, and inspect it in both catalog-card and case-detail sizes.
2. Review the pilot for item identity/category, pose, separation from case, visibility of the lower case, theme uniqueness, and compatibility with the charcoal interface.
3. Only after pilot approval, produce the remaining 134 assets in controlled batches, preserving the same art direction without duplicating compositions.
4. Run automated checks that every case has one manifest entry, every path resolves, every featured item belongs to that case, and no case is silently rendered with procedural SVG in the completed catalog.
5. Visually sample all batches and check desktop/mobile catalog rendering plus existing opening flow to verify that covers do not affect mechanics.

## Acceptance criteria

- Exactly 135 case IDs resolve to 135 individual raster cover files.
- Each cover shows one item that matches the manifest and belongs to that case.
- Covers follow the selected royal game-art direction but have distinct case themes and featured drops.
- At thumbnail size, the featured item is the first read and remains visually distinct from the container; the full lower/front panel remains visible.
- No procedural SVG cover is used for a case once the full set is accepted.
- Existing catalog, case detail, opening reel, navigation, economics, item state, and all game actions remain unchanged.

## References

- User-selected royal case reference: `assets/case-art-reference-royal.png`.
- The three-option visual comparison generated during this discussion; option 1 was selected as the art direction.
- Integration points: `js/cases-art.js`, `js/ui.js`, and the relevant styles in `css/style.css`.
