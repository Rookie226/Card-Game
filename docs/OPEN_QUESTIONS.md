# Open questions and defaults

- **Karma payment:** The files do not define Neutral payment or whether costs are deducted. Default: pay from matching pools; each Neutral point costs one Good and one Bad. Defined in `public/data/rules.json`.
- **Permanent karma increase:** The DOCX says karma decreases when used but also keeps increasing permanently. Default: spent values decrease, each turn adds one Good and one Bad, and pools have no cap.
- **Damage/counterattack:** Combat counter-damage is unspecified. Default: attacker deals attack damage; if defender survives, defender returns attack damage.
- **Five-card draw:** “Draw 5 cards at the start of each turn” is ambiguous between five new cards and drawing to five. Default: draw up to five new cards, capped by hand limit.
- **One row vs row movement:** There is one row per side, but several abilities move a card to a different row. Default: treat as repositioning into an empty slot; if no slot is available, effect does not move it.
- **Karma awarded:** The document lists earning categories without amounts or timing. Default: award one matching karma per qualifying action/event, recorded in rules data.
- **Defending / sacrifice:** Meaning and triggers are unclear. Default: successful defense without counterattacking awards Good; sacrifice is not implemented absent a card effect.
- **Incomplete intents:** Cure and Nullify descriptions are blank; several intent labels/columns are malformed. Keep source values in reference JSON; no executable behavior.
- **Realms, intents, keywords:** Spreadsheet mechanics appear unfinished. Feature flags are off by default; card faction types still work from the DOCX.
- **Abilities:** Some ability targets or duration details are underspecified. Defaults are implemented in the ability registry and can be changed there.

- **New realm roster:** Six five-card starter rosters were added on request. Their realm labels are thematic classifications only; the spreadsheet realm feature flag remains off, and card text uses already implemented effects. Realm-specific extra victory points, discard, scaling, resource drain, and resurrection remain unimplemented.

