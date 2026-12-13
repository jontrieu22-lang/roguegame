# Ashfall — The Iron Frontier

A browser-playable, turn-based city-state strategy prototype set in an industrial post-AI wasteland. Built with TypeScript, React, Phaser, and Vite.

## Run

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Vite listens on port 3000. Open the URL printed in your local terminal. In Codex Cloud, use a configured HTTP preview or supported SSH forwarding; Cloud localhost is not your computer's localhost.

```sh
npm test
npm run build
```

Production files are emitted to `dist/` and can be served by any static host.

## Play the first slice

1. Commission a foundry upgrade, extraction research, troops, or a generator from the city panel. Costs are charged immediately; at most four projects run simultaneously.
2. Select map hexes by clicking them or using the accessible sector selector.
3. Construct extractors on controlled deposits for materials, supplies, or data. Raider camp deposits require a protection agreement to produce; ordinary deposits are free.
4. Establish outposts within three hexes of your capital or a completed outpost. They claim adjacent hexes. Outposts never become cities.
5. End turns to collect production and advance projects. Completed projects begin contributing income on the following turn.
6. Complete the five “First Foothold” objectives, then continue developing the region.

For a free opening, place an outpost at `3,5` and extract materials at Cinder salvage (`3,4`). The Iron graveyard (`4,4`) is now a raider camp.

## The Unfinished: rogue cyborg raiders

Open **Raiders** to inspect three independent gangs, buy protection, and respond to incoming raids. The concept art and six-unit roster are included in the game; Rivet Jacks are the first active combat unit. The five specialist designs are clearly marked as planned.

| Unit | Health per unit | Damage per round |
| --- | --- | --- |
| Human soldier | 100 | 10 |
| Cyborg raider | 70 | 10 |

Lower health is the only combat-stat difference. It affects the battle calculation, not just the displayed numbers.

- From turn 8, gangs can raid completed outposts within three hexes of their camp. Ironhaven cannot be raided in this version. Only one regional raid can be active at a time.
- A raid announces 60 Rivet Jacks and its target for a full planning turn. Before ending that turn, deploy up to 100 existing troops or buy the attacking gang's protection.
- Combat resolves automatically in simultaneous rounds. Human casualties permanently reduce troop count; survivors recover after battle. The defense panel previews the exact result. Unassigned troops do not fight.
- Surviving raiders withdraw with up to 60 materials from frontier shipments, capped by available reserves after that turn's production. Resolved or paid-off raids have a six-turn cooldown; losses cannot repeat on reload.
- A 30-data agreement covers three end-turn collections, enables extraction at that gang's camp, and prevents that gang from raiding your outposts. It cancels its active raid immediately. Other gangs remain independent. Agreements cannot overlap or auto-renew.
- Buildings remain after protection expires; camp extraction pauses until renewal. Income forecasts use the same access rule as actual production.

Version-1 saves migrate automatically using the existing local-storage key. Investments and projects are preserved. Existing or queued camp extractors receive three turns of free access, and raids cannot begin for at least three turns after migration. New saves use version 2.

Recruitment reserves 100 civilians at commissioning and adds 100 troops at completion. Every 100 troops consumes 10 supplies per turn; each outpost consumes 5. Power is operating capacity, with pending construction reserving its future requirements. Cancelling a project refunds its full cost and reserved civilians. Local browser storage autosaves every action; the save button explicitly saves, and New Campaign asks before replacing it.

## Current scope

Implemented: handcrafted hex map, terrain and resource deposits, one capital, outposts and influence, extraction, investments, research levels, recruitment, power capacity, work orders, production forecasts, event log, introductory objectives, local save/load, and the regional raider/defense loop described above.

The Redridge empire remains a static map landmark. Army movement and customization, tactical battle controls, Redridge strategic AI, conquest, city integration, and victory/defeat are **not implemented yet**. Raiders currently target player outposts because Redridge has no simulated economy or armies. The code does not allow founding additional cities; future cities will only come from conquest.

No account, backend, analytics, external font service, or server-side save is required. The map uses procedural Canvas/CSS; the faction panel bundles generated concept images. Typography is bundled locally. Concept illustrations are not 3D game models.

## Architecture

- `src/game.ts`: pure simulation rules and versioned save serialization. No rendering dependencies.
- `src/factions.ts`: gang and unit definitions, shared health/damage values, and deterministic combat resolution.
- `src/RaiderPanel.tsx`: faction art, combat comparison, protection offers, defense orders, and raid reports.
- `src/Map.tsx`: Phaser world-map presentation and selection events.
- `src/main.tsx`: React management interface, commands, and local persistence.
- `src/style.css`: responsive industrial visual system.
- `tests/game.test.ts`: economic, territorial, and persistence tests.
- `tests/raiders.test.ts`: lower-health combat outcomes, warnings, defense, truce timing, bounded theft, migration, and deterministic campaigns.

UI commands call the simulation's validation rules; the same rules determine whether an action is available. The React state is the source of truth, with Phaser only rendering it and sending selection events.

## Validation

`npm test` runs 29 tests covering the economy and raider rules. `npm run build` includes strict TypeScript checking.

The raider implementation is also checked in headless Chromium at desktop and mobile sizes: defense and casualties, raid cancellation, extraction expiry, persistence, image loading, and horizontal overflow. Phaser retains its existing bundle-size advisory (~340 KB gzip for the engine).

## Next milestones

1. Persistent formations, equipment and transport options, terrain-aware routes, and army splitting; the slowest formation limits strategic movement.
2. Formation-scale turn-based combat with cover, action points, overwatch, retreats, and persistent casualties.
3. Rival strategic AI, empire conquest, captured-city integration, and a complete short campaign.

## Faction design

The [rogue automaton raider dossier](docs/factions/automatons/README.md) organizes
the third party's identity, cyborg roster, behavior, encounters, concept images,
and implementation milestones. **The Unfinished** is its working name. The
[implementation record](docs/factions/automatons/implementation.md) separates the
playable first pass from specialist units and tactical systems planned for later.
