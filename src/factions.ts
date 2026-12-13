/** Shared combat values: cyborgs hit as hard as humans, but have 30% less health. */
export const UNIT_STATS = {
  human: { name: 'Human soldier', health: 100, damage: 10 },
  automaton: { name: 'Cyborg raider', health: 70, damage: 10 },
} as const;

export const RAIDER_CAMPS = [
  { id: 'sorting-yards', name: 'Sorting Yards', tile: '4,4', boss: 'Foreman Rivet', directive: 'Your machinery is our next repair.', role: 'Scrap raiders' },
  { id: 'relay-choir', name: 'Relay Choir', tile: '5,3', boss: 'The Many-Voiced', directive: 'Your next shipment has been reassigned.', role: 'Signal pirates' },
  { id: 'mercy-works', name: 'Mercy Works', tile: '7,4', boss: 'Chief Stitch', directive: 'The gang requires replacement parts.', role: 'Chop-shop scavengers' },
] as const;
export type CampId = typeof RAIDER_CAMPS[number]['id'];
export const campAt = (tile: string) => RAIDER_CAMPS.find(camp => camp.tile === tile);
export const campById = (id: CampId) => RAIDER_CAMPS.find(camp => camp.id === id)!;

export const RAIDER_ROSTER = [
  { name: 'Rivet Jack', role: 'Scrap raider', description: 'A stolen-plate chassis with a pneumatic rivet gun and grafted tendon winch.', available: true },
  { name: 'Stitcher', role: 'Gang patcher', description: 'A surgical spider that keeps the gang moving with scavenged grafts.', available: false },
  { name: 'Pallbearer', role: 'Loot hauler', description: 'An armored crawler with chained cargo and a ribbed recovery cage.', available: false },
  { name: 'Choir Spine', role: 'Raid caller', description: 'A tower of mismatched voices, antennae, and stolen signal equipment.', available: false },
  { name: 'Crackjaw', role: 'Breacher', description: 'A four-legged demolition machine with a hydraulic crushing jaw.', available: false },
  { name: 'The Foreclosed', role: 'War rig', description: 'A walking factory that classifies entire settlements as salvage.', available: false },
] as const;

export const TRUCE_COST = 30;
export const TRUCE_TURNS = 3;
export const RAID_SIZE = 60;
export const RAID_LOOT = 60;
export const RAID_INTERVAL = 6;
export const RAID_RADIUS = 3;
export const DEFENSE_LIMIT = 100;

export type Raid = {
  id: number;
  camp: CampId;
  target: string;
  announcedTurn: number;
  strength: number;
  defenders: number;
};
export type BattleResult = {
  humanSurvivors: number;
  raiderSurvivors: number;
  humanLosses: number;
  raiderLosses: number;
  rounds: number;
};
export type RaidReport = {
  id: number;
  camp: CampId;
  target: string;
  turn: number;
  outcome: 'repelled' | 'looted' | 'truce';
  stolen: number;
  humanLosses: number;
  raiderLosses: number;
};
export type RaiderState = {
  truces: Record<CampId, number>;
  active: Raid | null;
  nextRaidTurn: number;
  nextId: number;
  lastReport: RaidReport | null;
};
export function initialRaiders(turn = 1): RaiderState {
  return { truces: { 'sorting-yards': 0, 'relay-choir': 0, 'mercy-works': 0 }, active: null, nextRaidTurn: Math.max(8, turn + 3), nextId: 1, lastReport: null };
}

/** Simultaneous volleys; surviving wounded units recover after this abstract battle. */
export function resolveSkirmish(humans: number, raiders: number): BattleResult {
  if (![humans, raiders].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 10000)) throw new Error('Invalid formation size.');
  let humanHP = humans * UNIT_STATS.human.health;
  let raiderHP = raiders * UNIT_STATS.automaton.health;
  let rounds = 0;
  while (humanHP > 0 && raiderHP > 0) {
    const humanDamage = Math.ceil(humanHP / UNIT_STATS.human.health) * UNIT_STATS.human.damage;
    const raiderDamage = Math.ceil(raiderHP / UNIT_STATS.automaton.health) * UNIT_STATS.automaton.damage;
    humanHP = Math.max(0, humanHP - raiderDamage);
    raiderHP = Math.max(0, raiderHP - humanDamage);
    rounds++;
  }
  const humanSurvivors = Math.ceil(humanHP / UNIT_STATS.human.health);
  const raiderSurvivors = Math.ceil(raiderHP / UNIT_STATS.automaton.health);
  return { humanSurvivors, raiderSurvivors, humanLosses: humans - humanSurvivors, raiderLosses: raiders - raiderSurvivors, rounds };
}
