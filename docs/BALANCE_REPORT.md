# Realm roster balance pass

## Run

`npm run balance -- 120` runs 120 seeded games per each of the 21 realm matchups, with seat order alternated. The simulation uses a fixed heuristic: summon the best affordable unit by attack/life/cost, use the highest-value legal spell, attack ready units, and end turn. Each roster has two copies of its five realm units and the same six basic spells.

## Results after tuning

| Realm | Aggregate win rate |
|---|---:|
| Deva | 53.9% |
| Asura | 44.9% |
| Human Realm | 56.9% |
| Animal Realm | 49.9% |
| Ghost/Preta Realm | 43.2% |
| Hell Realm | 50.6% |

The aggregate combines the 120 games from all six pairings involving each realm, counting draws as half a win. Across 2,520 games, aggregate rates are within 43.2–56.9%. This is a useful first pass, not a claim of competitive balance: results depend on the scripted heuristic, the small fixed deck lists, and current combat rules. Pair specific matchup results can vary more than aggregate values.

## Changes made

Deva costs were lowered to let their support units enter play earlier. Ghost/Preta units gained attack while keeping their original higher Neutral/Bad costs. Hell units lost some attack or life to reduce their endurance and efficiency. Other rosters stayed unchanged during this pass.

The realm feature flag remains off. The roster labels are active as deck groupings for simulation and future deck selection; they do not unlock extra realm rules.
