# Karma CCG

A browser based 2.5D card game prototype built with Vite, vanilla ES modules, and Three.js.

## Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for deterministic rules tests and `npm run build` for a production build.

## Folders

- `src/game/Game.js`: deterministic rules engine, separate from rendering.
- `src/game/abilities.js`: ability metadata keyed by card id.
- `src/game/ai.js`: simple opponent turn behavior.
- `src/game/Board.js`, `CardMesh.js`, `Backdrop.js`: Three.js game board and visual objects.
- `src/core/Engine.js`: renderer, camera, resize, and input picking.
- `src/assets/AssetManager.js`: JSON fetching with a safe missing data fallback.
- `public/data/`: source card, rules, intent, keyword, and realm JSON.
- `public/assets/`: art and other asset folders with `manifest.json`.
- `tests/`: Node test runner tests for game rules.

## Add a card

Add a unique card object to `public/data/cards.json`, including `id`, `name`, `type`, `cost`, and any stats and ability text. Keep all printed card stats and rules in JSON. If it has a special implemented effect, add the card id to the ability handling in `src/game/Game.js` and add a test in `tests/`.

## Add card art

Save a PNG as `public/assets/cards/art/<id>.png` using the card id from `cards.json`. Update the asset manifest if adding other asset categories. The current card face renderer uses generated fallback art, so missing art does not break the game.

## Current scope

Casual vs AI is playable as a prototype. Story, Ranked, and Events are placeholders. Uncertain mechanics and chosen defaults are listed in `docs/OPEN_QUESTIONS.md`.
