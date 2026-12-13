# Raider behavior and encounters

[ Dossier index ](README.md). This document distinguishes the implemented regional encounter from future tactical designs.

## Current rules on dev

The Unfinished are independent rogue gangs. They can initiate raids without player provocation. Relations are local to each gang: **Rogue**, **Truce**, or **Raiding**. Inspecting a sector is harmless. Expiring protection makes future raids possible; it never causes immediate damage.

| Gang | Camp | Boss |
| --- | --- | --- |
| Sorting Yards | Iron graveyard, `4,4` | Foreman Rivet |
| Relay Choir | Silent relay, `5,3` | The Many-Voiced |
| Mercy Works | Ashwater basin, `7,4` | Chief Stitch |

There is one active regional raid at a time. Starting at turn 8, an unprotected gang can target a completed outpost within three hexes. Candidates are sorted by distance, then stable gang and sector identifiers. Ironhaven is excluded. A newly completed outpost cannot be selected until a later turn. Redridge has no simulated economy or army yet, so symmetry with Redridge is a future requirement.

## The Scrap Tithe: playable raid loop

1. **Warning:** sixty Rivet Jacks announce the target. A map marker, top banner, and dispatch identify the gang. No damage or theft occurs on announcement.
2. **Full planning turn:** deploy up to 100 available human troops, recall that assignment, or pay the gang for protection. The forecast displays the exact combat outcome. Unassigned troops do not fight.
3. **Resolution:** ending the warned turn resolves simultaneous combat rounds. Humans have 100 health, cyborgs 70; both deal 10 damage per living unit per round. Casualties permanently reduce the human troop count. Wounded survivors recover after the battle.
4. **Withdrawal:** if any raiders survive, they take up to 60 materials from frontier shipments, capped by the stock available after production. They do not damage buildings, kidnap civilians, or steal power capacity. If all raiders are destroyed, nothing is stolen.
5. **Cooldown:** the raid is removed, its report persists, and the next announcement is delayed six turns. Each raid has a saved unique ID. Reload cannot repeat its loot or casualties.

This is an abstract regional battle, not controllable tactical combat. There are no physical convoy units, interception paths, wreck objects, or evacuation orders yet. The route line on the map identifies the camp and target rather than simulating movement.

## Local protection

Thirty data buys three end-turn collections of protection from one gang. It cancels that gang's announced raid immediately and releases assigned defenders without casualties. It also permits resource collection at that gang's camp. Other gangs remain free to raid.

A purchase on turn T covers collections ending T, T+1, and T+2. Access is checked before production; the counter decreases afterward. The last protected collection cannot also start a raid by that gang. Later announcements still grant a complete planning turn.

Protection can be bought before constructing anything, including solely to cancel a raid. The price and remaining duration are visible. Overlapping purchases are rejected; renewal becomes available after expiration and charges again. There is no automatic renewal.

Construction follows ordinary influence and terrain rules, even at a camp. Extractors at camp sectors pause without protection; their infrastructure remains. The forecast and actual collection use the same access check. Ordinary deposits remain free.

## Iron Graveyard: playable camp encounter

Stolen armored plates form a checkpoint. A Rivet Jack removes an Ironhaven survey flag, flattens it, and files it under SHEET METAL. Its Foreman demands data for access.

- Inspect the camp and view its gang, boss, concept art, unit stats, and offer.
- Build there under ordinary rules and purchase protection when extraction is ready.
- Use a free alternative: materials at `3,4` and an outpost at `3,5` can complete the five opening objectives without buying an agreement.
- Defend against its announced raid or pay for protection. Attacking or clearing the camp itself is not implemented.

Version-1 saves preserve structures and queued jobs. Existing or queued camp extractors receive three free protected collections, and no raid can begin for at least three turns after migration.

## Future encounter: A Voice at the Silent Relay

The Relay Choir uses a seized station to broadcast toll demands over an old distress message. Its camp and standard protection offer exist now. A bespoke relay-repair quest is future content: exchange a disclosed materials cost for a finite agreement, or fight for access once camp assaults exist. Record completion once so re-entering cannot farm rewards.

## Future encounter: The Recovery Procession

A Pallbearer, Stitcher, and Rivet Jacks arrive after a future tactical battle and claim recoverable machinery from either side. Yield wreckage, purchase a specific wreck, or contest the convoy. Every wreck must be consumed once when sold, recovered, or destroyed. Requires persistent battlefield wreckage and specialist units; it is not active in the current build.

## Later tactical requirements

Raids should eventually support approach routes, interception, evacuation, gang retaliation, limited pursuit, finite repair charges, and actual loot-hauler withdrawal. Active truces must remain trustworthy. Both human factions must obey equivalent raid and agreement rules once Redridge has a working simulation.
