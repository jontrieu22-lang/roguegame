# The Unfinished

> “YOUR CONVOY HAS BEEN RECLASSIFIED AS SPARE PARTS.”

**Ashfall's rogue raiders: self-rebuilding automatons with grotesque cyborg bodies, stolen armor, and industrial weapons.** Their independent gangs ambush convoys, strip battlefields, extort frontier settlements, and raid both Ironhaven and Redridge. You can bargain for a temporary truce, defend against a raid, or take the fight to their scrap forts. They do not join either empire.

## Status and direction

- **User direction:** a third-party faction of wild cyborg automatons, now explicitly the world's rogue raiders. Neutral describes political independence, not peaceful behavior.
- **Working design:** the name The Unfinished, their history, and specialist units remain editable. The user requested implementation on `dev`, with lower health than human troops.
- **Implemented today:** three gang camps, artwork, Rivet Jack raids, troop defense, local protection, extraction access, and save migration. Cyborgs have 70 health versus humans' 100, with 10 damage each. See the [root README](../../../README.md) for exact playable rules.

## Read the dossier

| File | Purpose |
| --- | --- |
| [Identity](identity.md) | Origin, motives, enclave organization, and relations with the human powers |
| [Roster](roster.md) | Six recognizable cyborg unit concepts, roles, tells, and counterplay |
| [Behavior and encounters](encounters.md) | Current raid/truce rules and future authored encounters |
| [Art direction](art-direction.md) | Silhouettes, materials, movement, sound, and usable concept briefs |
| [Implementation record](implementation.md) | Implemented mechanics, validation, and remaining systems |

## Concept images

Generated concept art for the raider direction; these are visual references, not in-game sprites.

![Six cyborg raider designs with names and roles](images/raider-lineup.png)

![The raiders looting an industrial highway checkpoint](images/wasteland-raid.png)

## The faction in five rules

1. **Machine first, flesh grafted on.** Old automatons incorporate cultured muscle, nerve bundles, and salvaged prosthetics into industrial chassis. The original machine remains recognizable.
2. **Every monster once had a job.** Surgery, demolition, freight, salvage, or communications becomes an obsession that explains its behavior.
3. **Independent and predatory.** They raid for parts, supplies, and data, choosing targets by opportunity rather than allegiance. Local deals buy bounded protection.
4. **Strange behavior has readable causes.** A warning, stance, sound, or map marker precedes a dangerous change. Unpredictable personality must not become arbitrary punishment.
5. **Rival gangs, shared identity.** Scrap-fort enclaves have competing bosses. There is no global leader or instant faction-wide hostility. A deal with one gang does not buy another.

## First playable encounter

Meet a raider gang at the Iron Graveyard. See its claim and temporary protection offer. Buy access or expand elsewhere. From turn 8, camps can announce raids on nearby outposts. Assign human troops or buy a truce before ending the warned turn; the regional battle resolves automatically.

Keep new entries grounded in the existing materials / supplies / data economy. Unit names are content identifiers, not promises of a finished combat system. Record future design decisions in [the implementation plan](implementation.md#open-design-decisions).
