# Implementation record

[Dossier index](README.md). Implemented on `dev`: a playable regional raider loop with reduced cyborg health. Tactical specialist systems remain planned.

## Current implementation

| File | Responsibility |
| --- | --- |
| [`src/factions.ts`](../../../src/factions.ts) | Three gangs, six roster descriptions, shared human/cyborg stats, raider state, simultaneous combat resolver |
| [`src/game.ts`](../../../src/game.ts) | Announcements, troop assignment, truce purchases, extraction gating, casualties, finite theft, cooldowns, version-1 migration and version-2 validation |
| [`src/RaiderPanel.tsx`](../../../src/RaiderPanel.tsx) | Generated artwork, 100/70 health comparison, offers, exact defense forecasts, reports, and planned-unit labels |
| [`src/Map.tsx`](../../../src/Map.tsx) | Teal camp symbols, truce markers, incoming raid outline and source/target line |
| [`src/main.tsx`](../../../src/main.tsx) | Raiders tab, persistent warning banner, camp intelligence, paused extraction status, autosave |
| [`tests/raiders.test.ts`](../../../tests/raiders.test.ts) | Combat outcomes, protection timing, warnings, defense, theft, deterministic campaigns, malformed saves and migration |
| [`tests/game.test.ts`](../../../tests/game.test.ts) | Original economy checks plus a free opening route around camp extraction fees |

The existing `Tile.rival` flag still belongs to Redridge. Camps are separate content records and do not turn all unclaimed terrain into automaton territory. Player influence can coexist with a camp; a truce controls production there.

## Balance and timing

- Human health: **100**. Cyborg health: **70**. Both deal **10 damage per unit per round**. Health is the only combat-stat difference in this first pass.
- Raider formation: **60 Rivet Jacks**. Defense: at most **100 existing troops**. Damage is simultaneous; each side's surviving unit count determines its next volley. Casualties persist; surviving wounded units recover between battles.
- Protection: **30 data**, **3 collections**, per gang. The agreement cancels its active raid and permits camp extraction. Other gangs are unaffected.
- Raiders can announce attacks from **turn 8** on completed outposts within **3 hexes**. The capital is exempt. Every announcement grants one full response turn.
- A successful raid steals at most **60 materials**, capped by available reserves after income. No building destruction or power theft. Resolved and cancelled raids have a **6-turn** cooldown before another announcement.
- These are initial tuning values, not a claim of complete campaign balance.

## Persistence

State is version 2, retained under the original browser storage key so old saves can be found. Version-1 saves preserve resources, troops, structures, and queued projects. Camps with existing or queued extractors receive three free protected collections; migration delays possible raids by at least three turns and explains the change in dispatches.

Version-2 validation checks known gangs, bounded protection counters, legal outpost targets, raid strength, defense assignments, turn/ID consistency, and report bounds. Purchases and defense commands reject invalid input without mutating the prior state. The saved raid is cleared on payment or resolution, preventing duplicate losses or rewards after reload.

## Verification

Run from the repository root:

```sh
npm ci
npm test
npm run build
```

The 29 simulation tests include a one-on-one fight proving that reduced health changes survival, exact three-collection expiry, independent gangs, one-turn raid warnings, permanent human casualties, finite one-time theft, cancellation by truce, old-save migration, malformed-state rejection, a repeatable 100-turn campaign, and completion of all five opening objectives without paying protection.

Browser smoke checks cover desktop and mobile: artwork and stat display, selecting camps, completing an outpost, receiving a raid warning, assigning troops, resolving combat, persisting casualties, buying protection, pausing extraction on expiry, cancelling a raid, reloading, and avoiding horizontal overflow. Screenshots are local verification artifacts in the ignored `test-results/` directory.

## Still planned

- Specialist mechanics for Stitcher, Pallbearer, Choir Spine, Crackjaw, and The Foreclosed. Their art and descriptions are included, but they are explicitly marked planned in the interface.
- Movable formations, tactical orders, interception, camp assaults, salvage recovery, and retreat paths.
- Bespoke relay-repair and battlefield-recovery encounters.
- Redridge AI and economy, including equivalent raider interactions. The current rival remains a static landmark.
- Larger-scale playtesting and balance tuning.

## Open design decisions

The user set the rogue-raider identity and lower-health direction. The working name The Unfinished, specialist abilities, and long-term campaign pacing remain editable. Keep the raiders' independence and readable warnings when extending the system.
