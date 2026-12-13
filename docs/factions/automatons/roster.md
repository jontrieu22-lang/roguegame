# Rogue cyborg raider roster

Status: Rivet Jacks are playable enemies in regional raids. The other five specialist units remain concept designs and are marked planned in the game. [Dossier index](README.md).

Every chassis carries stolen plates, gang markings, and improvised organic repairs. Current per-unit stats: **human health 100, cyborg health 70, damage 10 for either side**. Sixty Rivet Jacks form each regional raid; up to 100 human troops can defend. The lower-health difference is used by the battle calculation. Specialist abilities, action points, and strategic movement remain future work. See the [labeled lineup](images/raider-lineup.png).

| ID / name | Original job | Body and personality | Role | Readable weakness |
| --- | --- | --- | --- | --- |
| `rivet-jack` / **Rivet Jack** | Factory assembly | Narrow worker frame, one oversized rivet arm, exposed tendon winch; constantly straightens stolen objects | Scrap raider: common assault unit that boards convoys and strips machinery | A visible pressure wind-up precedes its committed strike; reposition before it lands |
| `stitcher` / **Stitcher** | Emergency surgery | Folded surgical spider, porcelain face, sealed tissue sleeve; addresses gang members as “patient” | Gang patcher: repairs raiders in the field and maintains the chop shop | Must unfold and remain stationary during repair; separate it from the frontline |
| `pallbearer` / **Pallbearer** | Casualty transport | Heavy crawler carrying a ribbed loot cage; carefully counts every stolen component twice | Loot hauler: armored carrier for stolen cargo and disabled raiders | Limited turning and protected frontal approach; flank or deny the escape route |
| `choir-spine` / **Choir Spine** | Communications | Tall antenna rack with several mismatched speaker throats; voices finish each other's sentences | Raid caller: coordinates ambushes and broadcasts demands | A sustained broadcast reveals its position; disrupt the source to remove coordination benefits |
| `crackjaw` / **Crackjaw** | Structural demolition | Low four-legged breaker with a hydraulic jaw and muscle-wrapped pistons; tests walls by tapping them | Heavy breacher that breaks cover and opens routes | Plants its feet and marks its impact line before striking; exploit its recovery period |
| `the-foreclosed` / **The Foreclosed** | Mobile reconstruction plant | Rare walking workshop, crane spine, furnace chest, many small repair arms; classifies whole settlements as salvage | War rig: late-campaign raider stronghold and mobile repair site | Exposed support machinery creates staged objectives; defeating it cannot require only a larger health bar |

## Composition and escalation

- **Scrap raiders:** Rivet Jacks with a Pallbearer. Ambush exposed cargo, take finite loot, and retreat to camp; also strip abandoned wrecks.
- **Chop-shop crew:** a Stitcher with Rivet Jack escorts. Keeps a raid going but withdraws when repair supplies run low.
- **Signal pack:** a Choir Spine coordinating raiders. Disrupting the caller changes their coordination; it does not automatically kill or recruit them.
- **Breach crew:** a Crackjaw with support. Attacks barricades and exposed outposts after a visible preparation phase.
- **The Foreclosed:** a unique authored encounter, deferred until ordinary formations and recovery mechanics are proven.

## Shared tactical identity

The tactical roles and counters below are design targets, not active abilities. Current battles use simultaneous damage rounds and permanent casualties; survivors recover between battles. There is no in-battle repair or salvage reward yet.

Tools become weapons. Their toughest formation should have a service dependency or positioning weakness, not just more armor. A damaged unit may attempt recovery instead of fighting to the death.

Recovery is not infinite resurrection: a disabled machine can be recovered only once per encounter, consumes a finite repair charge, and cannot produce repeat salvage rewards. These are proposed limits to implement and test with combat.

## Template for another unit

Copy this section when expanding the roster:

- **Stable ID and display name:**
- **Original job / current directive:**
- **One-sentence silhouette:**
- **Mechanical structure / organic graft:**
- **Noncombat behavior and provocation:**
- **Battlefield role:**
- **Tell / player counterplay:**
- **Resource or support dependency:**
- **Encounter and implementation stage:**

A unit is ready for implementation planning when its role differs from an existing unit and the player can recognize its threat before suffering it.
