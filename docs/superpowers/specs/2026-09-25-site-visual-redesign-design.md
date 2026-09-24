# Site visual redesign — design spec

## Status

- Selected direction: “Match Lobby” (the first of the three concepts shown on 2026-09-25).
- The user approved this spec on 2026-09-25. Implementation remains gated on review of the written plan and selection of an execution method.
- The generated concept is a visual reference, not a source of product copy, navigation, or features. It contains invented header links and labels; those must not be copied.

## Product truth

Cyber Battle is a Russian-language CS case simulator. Players browse cases, open them, manage their inventory, combine items in contracts, attempt upgrades, play Crash, collect bonuses, use Farm, and configure case battles. The main success is quickly finding a case, understanding its contents and price, then recognizing the action to open it or add it to a battle.

## Audience and use scene

Players familiar with CS weapon skins use the site as a game interface. They scan many cases and item images quickly, often in a dense desktop catalog, and need the primary actions, balances, rarity, and cost to remain easy to distinguish. The visual tone should feel like a polished competitive-game client, not a toy, a cyberpunk terminal, or a marketing landing page.

## Approved visual direction: Match Lobby

- A restrained competitive-shooter client: matte graphite and charcoal surfaces, clear neutral typography, fine separators, and a limited warm amber accent for the main action and currency.
- Rarity hues belong primarily to the skin artwork; the application shell stays quiet so the item is the first read.
- Replace flat, cartoon-like vector treatment in the surrounding interface with deliberate, crisp, game-grade material presentation. Avoid decorative neon, glow, cyberpunk motifs, fake HUD elements, and unnecessary gradients.
- Keep case selection scanable and the opening/battle actions visible without adding visual clutter. Desktop may retain the current catalog-and-battle-panel relationship; responsive layouts must keep the same functions accessible.
- The selected concept image is a mood/composition reference only. Its invented top-level links, headings, and extra controls are not approved product changes.

## Locked case-art template

The attached case reference is a separate, higher-priority visual constraint and must be followed across the catalog:

- Use the established detailed, polished CS-style rendered case composition shown in `assets/case-art-reference-royal.png`.
- Keep a themed case/backdrop behind one prominent weapon, knife, or glove skin. The item floats diagonally across the case; rifles point muzzle upper-left and stock lower-right.
- The skin must remain the focal object and readable at catalog-thumbnail size. Do not let it bury the case's lower/front panel; preserve enough of the case to read its theme and construction.
- Keep the composition and render language consistent from case to case, while varying the case theme, its material/palette, and the featured skin. Cases must not all collapse into one shared color.
- Do not replace this template with plain crates, flat vector icons, or unrelated illustrations. If any generated mock detail conflicts with the user's attached template, the attached template wins.

## Product and interaction invariants

Preserve the existing screens, navigation labels, actions, content, prices, balances, state, and mechanics. In particular, the existing header (brand/profile/currencies/leaderboard/sound), bottom navigation (Главная, Профиль, Апгрейд, Контракты, Краш, Бонус, Фарм), case catalog, case detail/opening controls, case battle builder, inventory, contracts, upgrade, Crash, bonus, and Farm remain functionally intact. Do not introduce the mockup's “FAQ”, support, top-level section links, or any other invented functionality. Do not silently remove or rename existing controls.

## Scope and sequencing

1. Redesign the shared UI shell and the main catalog in the selected direction while retaining the current behavior.
2. Verify the existing sample case against the locked case-art template; do not replace its composition with the UI concept image.
3. After the user reviews the written spec and approves it, prepare an implementation plan. Then implement the shared shell across existing views, preserving all UI behavior, and extend the approved case-art template to the remaining catalog entries.
4. Verify desktop and narrow/mobile layouts and check that every existing navigation target/action remains reachable and unchanged.

## References

- Selected Match Lobby concept: `assets/match-client-direction.png`.
- Locked case artwork/template supplied by the user: `assets/case-art-reference-royal.png`.
- Existing application structure: `index.html`; shared visual rules: `css/style.css`; case artwork renderer: `js/cases-art.js` and `js/ui.js`.

## Acceptance criteria for the later implementation

- The app reads as a clean competitive-game client rather than a cyberpunk or cartoon interface.
- The case art follows the locked template and gives the weapon/skin visual priority, while keeping the container's lower front visible.
- Each case remains visually distinct in theme and color, with consistent composition and material quality.
- Existing navigation, labels, balances, content, and mechanics continue to work; no invented controls are introduced.
- The interface remains scanable and responsive, and the important case-open and case-battle actions are easy to find.
