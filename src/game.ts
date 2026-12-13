import { campAt, campById, initialRaiders, RAIDER_CAMPS, TRUCE_COST, TRUCE_TURNS, RAID_SIZE, RAID_LOOT, RAID_INTERVAL, RAID_RADIUS, DEFENSE_LIMIT, resolveSkirmish, type CampId, type RaiderState } from './factions';

export type Resource = 'materials' | 'supplies' | 'data';
export type Stock = Record<Resource, number>;
export type JobKind = 'factory' | 'research' | 'recruit' | 'generator' | 'outpost' | 'extractor';
export type Tile = { id: string; q: number; r: number; terrain: 'waste' | 'ridge' | 'ruins' | 'water'; resource?: Resource; name?: string; rival?: boolean };
export type Job = { id: number; kind: JobKind; tile?: string; remaining: number; total: number; cost: Stock };
export type State = { version: 2; turn: number; stock: Stock; factory: number; tech: number; generators: number; civilians: number; troops: number; outposts: string[]; extractors: string[]; jobs: Job[]; nextId: number; log: string[]; raiders: RaiderState };
export const CAPITAL = '2,4';
export const RIVAL = '9,2';
export const tiles: Tile[] = Array.from({ length: 80 }, (_, i) => {
  const q = i % 10, r = Math.floor(i / 10), id = `${q},${r}`;
  const ridge = ['4,0', '4,1', '5,1', '6,6', '7,6', '7,7', '0,0'].includes(id);
  const water = ['0,6', '0,7', '1,7', '9,6', '9,7'].includes(id);
  const resources: Record<string, Resource> = { '3,4': 'materials', '1,4': 'supplies', '2,3': 'data', '4,4': 'materials', '5,3': 'data', '3,6': 'supplies', '6,2': 'materials', '7,4': 'supplies', '8,5': 'data', '1,1': 'materials', '7,1': 'data', '5,6': 'materials' };
  const names: Record<string, string> = { [CAPITAL]: 'Ironhaven', [RIVAL]: 'Redridge', '3,4': 'Cinder salvage', '1,4': 'Old reservoir', '2,3': 'Archive Nine', '4,4': 'Iron graveyard', '5,3': 'Silent relay', '3,6': 'Lowland wells', '6,2': 'Blackrock seam', '7,4': 'Ashwater basin' };
  return { id, q, r, terrain: ridge ? 'ridge' : water ? 'water' : resources[id] === 'data' ? 'ruins' : 'waste', resource: resources[id], name: names[id], rival: q >= 8 && r <= 3 };
});
export const tileById = (id: string) => tiles.find(t => t.id === id)!;
export const distance = (a: Tile, b: Tile) => Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r));
export function influence(s: State, t: Tile) { return !t.rival && [CAPITAL, ...s.outposts].some(id => distance(tileById(id), t) <= 1); }
export function initialState(): State { return { version: 2, turn: 1, stock: { materials: 480, supplies: 520, data: 100 }, factory: 1, tech: 0, generators: 1, civilians: 800, troops: 100, outposts: [], extractors: [], jobs: [], nextId: 1, log: ['Your council awaits orders. Rebuild Ironhaven. Claim the frontier.'], raiders: initialRaiders() }; }
export const titles: Record<JobKind, string> = { factory: 'Upgrade foundry', research: 'Research extraction', recruit: 'Train 100 troops', generator: 'Build generator', outpost: 'Establish outpost', extractor: 'Build extractor' };
export function quote(s: State, kind: JobKind): { cost: Stock; turns: number } {
  const amounts: Record<JobKind, [number, number, number, number]> = { factory: [180 + (s.factory - 1) * 90, 0, 0, 2], research: [60, 0, 80 + s.tech * 40, 3], recruit: [70, 120, 0, 2], generator: [160, 30, 0, 2], outpost: [140, 70, 0, 2], extractor: [90, 0, 0, 1] };
  const [materials, supplies, data, turns] = amounts[kind]; return { cost: { materials, supplies, data }, turns };
}
export const power = (s: State) => ({ used: 20 + s.factory * 15 + s.extractors.length * 5, capacity: s.generators * 80 });
export function extractionAllowed(s: State, id: string) { const camp = campAt(id); return !camp || s.raiders.truces[camp.id] > 0; }
export function income(s: State): Stock {
  const rate: Stock = { materials: 35 + s.factory * 20, supplies: 65 - Math.ceil(s.troops / 10) - s.outposts.length * 5, data: 12 };
  for (const id of s.extractors) { const t = tileById(id); if (influence(s, t) && t.resource && extractionAllowed(s, id)) rate[t.resource] += 25 + s.tech * 10; }
  return rate;
}
export function blocked(s: State, kind: JobKind, id?: string): string | null {
  const { cost } = quote(s, kind);
  if (s.jobs.length >= 4) return 'All four project crews are occupied.';
  if (kind !== 'recruit' && kind !== 'outpost' && kind !== 'extractor' && s.jobs.some(j => j.kind === kind)) return 'This project is already underway.';
  if (kind === 'factory' && s.factory >= 4) return 'Foundry is at maximum level.';
  if (kind === 'research' && s.tech >= 3) return 'Extraction research is complete.';
  if (kind === 'recruit' && s.civilians < 100) return 'Requires 100 available civilians.';
  const p = power(s), reserved = s.jobs.reduce((n, j) => n + (j.kind === 'factory' ? 15 : j.kind === 'extractor' ? 5 : 0), 0);
  if ((kind === 'factory' || kind === 'extractor') && p.used + reserved + (kind === 'factory' ? 15 : 5) > p.capacity) return 'Insufficient power. Build a generator first.';
  if (kind === 'outpost' || kind === 'extractor') {
    const t = tiles.find(t => t.id === id);
    if (!t) return 'Select a map sector first.';
    if (t.rival) return 'Rival territory. Conquest arrives in a later milestone.';
    if (t.terrain === 'ridge' || t.terrain === 'water') return 'This terrain cannot support construction.';
    if (s.jobs.some(j => j.tile === id)) return 'Construction is already underway here.';
    if (kind === 'outpost') {
      if (id === CAPITAL || s.outposts.includes(id!)) return 'This sector already has a settlement.';
      if (![CAPITAL, ...s.outposts].some(home => distance(tileById(home), t) <= 3)) return 'Build within 3 hexes of a city or completed outpost.';
    } else {
      if (!t.resource) return 'This sector has no resource deposit.';
      if (!influence(s, t)) return 'Establish influence over this deposit first.';
      if (s.extractors.includes(id!)) return 'An extractor is already operating here.';
    }
  }
  for (const key of Object.keys(cost) as Resource[]) if (s.stock[key] < cost[key]) return `Requires ${cost[key]} ${key}.`;
  return null;
}
export function startJob(s: State, kind: JobKind, tile?: string): State {
  if (blocked(s, kind, tile)) return s;
  const next = structuredClone(s), { cost, turns } = quote(s, kind);
  for (const key of Object.keys(cost) as Resource[]) next.stock[key] -= cost[key];
  if (kind === 'recruit') next.civilians -= 100;
  next.jobs.push({ id: next.nextId++, kind, tile, remaining: turns, total: turns, cost });
  next.log = [`${titles[kind]} commissioned${tile ? ` at ${tileById(tile).name || `sector ${tile}`}` : ''}.`, ...next.log].slice(0, 30);
  return next;
}
export function cancelJob(s: State, id: number): State {
  const job = s.jobs.find(j => j.id === id); if (!job) return s;
  const n = structuredClone(s); n.jobs = n.jobs.filter(j => j.id !== id);
  for (const key of Object.keys(job.cost) as Resource[]) n.stock[key] += job.cost[key];
  if (job.kind === 'recruit') n.civilians += 100;
  n.log = [`${titles[job.kind]} cancelled. Resources refunded.`, ...n.log].slice(0, 30); return n;
}

export function truceBlocked(s: State, id: CampId): string | null {
  if (!RAIDER_CAMPS.some(c => c.id === id)) return 'Unknown gang.';
  if (s.raiders.truces[id] > 0) return 'Protection is already active.';
  if (s.stock.data < TRUCE_COST) return `Requires ${TRUCE_COST} data.`;
  return null;
}
export function buyTruce(s: State, id: CampId): State {
  if (truceBlocked(s, id)) return s;
  const n = structuredClone(s);
  n.stock.data -= TRUCE_COST;
  n.raiders.truces[id] = TRUCE_TURNS;
  const raid = n.raiders.active;
  if (raid?.camp === id) {
    n.raiders.lastReport = { id: raid.id, camp: id, target: raid.target, turn: n.turn, outcome: 'truce', stolen: 0, humanLosses: 0, raiderLosses: 0 };
    n.raiders.active = null;
    n.raiders.nextRaidTurn = n.turn + RAID_INTERVAL;
  }
  n.log = [`${campById(id).name}: ${TRUCE_TURNS} turns of protection and camp extraction access purchased for ${TRUCE_COST} data.${raid?.camp === id ? ' Raid cancelled; defenders returned.' : ''}`, ...n.log].slice(0, 30);
  return n;
}
export function assignDefense(s: State, raidId: number, count: number): State {
  if (!s.raiders.active || s.raiders.active.id !== raidId || !Number.isSafeInteger(count) || count < 0 || count > Math.min(s.troops, DEFENSE_LIMIT)) return s;
  const n = structuredClone(s);
  n.raiders.active!.defenders = count;
  return n;
}

/** One regional raid at a time. New announcements never resolve on the same turn. */
function advanceRaiders(s: State, n: State, messages: string[]) {
  const raid = s.raiders.active;
  if (raid) {
    if (s.raiders.truces[raid.camp] > 0) throw new Error('An active raid cannot target a protected faction.');
    const defenders = Math.min(raid.defenders, s.troops);
    const result = resolveSkirmish(defenders, raid.strength);
    const repelled = result.raiderSurvivors === 0;
    const stolen = repelled ? 0 : Math.min(RAID_LOOT, n.stock.materials);
    n.troops -= result.humanLosses;
    n.stock.materials -= stolen;
    n.raiders.lastReport = { id: raid.id, camp: raid.camp, target: raid.target, turn: n.turn, outcome: repelled ? 'repelled' : 'looted', stolen, humanLosses: result.humanLosses, raiderLosses: result.raiderLosses };
    n.raiders.active = null;
    n.raiders.nextRaidTurn = n.turn + RAID_INTERVAL;
    messages.push(`${campById(raid.camp).name} raid ${repelled ? 'repelled' : `withdrew with ${stolen} materials from frontier shipments`}. ${result.humanLosses} human troops lost; ${result.raiderLosses} raiders destroyed.`);
  } else if (n.turn >= s.raiders.nextRaidTurn) {
    // Existing outposts only: completed construction cannot be attacked without warning.
    const candidates = RAIDER_CAMPS.filter(c => s.raiders.truces[c.id] === 0).flatMap(camp => s.outposts
      .filter(id => distance(tileById(id), tileById(camp.tile)) <= RAID_RADIUS)
      .map(target => ({ camp, target, distance: distance(tileById(target), tileById(camp.tile)) })))
      .sort((a, b) => a.distance - b.distance || a.camp.id.localeCompare(b.camp.id) || a.target.localeCompare(b.target));
    const next = candidates[0];
    if (next) {
      n.raiders.active = { id: n.raiders.nextId++, camp: next.camp.id, target: next.target, announcedTurn: n.turn, strength: RAID_SIZE, defenders: 0 };
      messages.push(`${next.camp.name}: ${RAID_SIZE} Rivet Jacks preparing to raid sector ${next.target}. Assign defenders or buy protection before ending this turn. Up to ${RAID_LOOT} materials at risk.`);
    }
  }
  for (const camp of RAIDER_CAMPS) {
    n.raiders.truces[camp.id] = Math.max(0, s.raiders.truces[camp.id] - 1);
    if (s.raiders.truces[camp.id] === 1) messages.push(`${camp.name}: protection expired after this turn's collection.`);
  }
}
export function endTurn(s: State): State {
  const n = structuredClone(s), rate = income(s), messages: string[] = [];
  n.turn++;
  for (const key of Object.keys(rate) as Resource[]) n.stock[key] = Math.max(0, n.stock[key] + rate[key]);
  if (s.stock.supplies + rate.supplies < 0) messages.push('Supply shortage: recruitment is constrained until reserves recover.');
  for (const job of n.jobs) {
    job.remaining--;
    if (job.remaining > 0) continue;
    if (job.kind === 'factory') n.factory++;
    if (job.kind === 'research') n.tech++;
    if (job.kind === 'generator') n.generators++;
    if (job.kind === 'recruit') n.troops += 100;
    if (job.kind === 'outpost') n.outposts.push(job.tile!);
    if (job.kind === 'extractor') n.extractors.push(job.tile!);
    messages.push(`${titles[job.kind]} complete.`);
  }
  n.jobs = n.jobs.filter(j => j.remaining > 0);
  advanceRaiders(s, n, messages);
  n.log = [`Turn ${n.turn}: ${messages.join(' ') || 'Production collected. The frontier holds.'}`, ...n.log].slice(0, 30);
  return n;
}
export function serialize(s: State) { return JSON.stringify(s); }
export function deserialize(raw: string): State {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('This save is incompatible or damaged.');
  const legacy = (parsed as { version?: number }).version === 1;
  const s = parsed as State;
  const integer = (n: unknown, min = 0) => Number.isSafeInteger(n) && (n as number) >= min;
  const ids = (a: unknown) => Array.isArray(a) && new Set(a).size === a.length && a.every(id => typeof id === 'string' && tiles.some(t => t.id === id && !t.rival && t.terrain !== 'water' && t.terrain !== 'ridge'));
  if ((!legacy && s.version !== 2) || !integer(s.turn, 1) || !s.stock || !['materials', 'supplies', 'data'].every(k => integer(s.stock[k as Resource])) || !integer(s.factory, 1) || s.factory > 4 || !integer(s.tech) || s.tech > 3 || !integer(s.generators, 1) || !integer(s.civilians) || !integer(s.troops) || !integer(s.nextId, 1) || !ids(s.outposts) || s.outposts.includes(CAPITAL) || !ids(s.extractors) || !s.extractors.every(id => tileById(id).resource && influence(s, tileById(id))) || !Array.isArray(s.jobs) || s.jobs.length > 4 || !Array.isArray(s.log) || !s.log.every(x => typeof x === 'string')) throw new Error('This save is incompatible or damaged.');
  if (!s.jobs.every(j => j && Object.hasOwn(titles, j.kind) && integer(j.id, 1) && j.id < s.nextId && integer(j.total, 1) && integer(j.remaining, 1) && j.remaining <= j.total && j.cost && ['materials', 'supplies', 'data'].every(k => integer(j.cost[k as Resource])) && (!['outpost', 'extractor'].includes(j.kind) || typeof j.tile === 'string' && tiles.some(t => t.id === j.tile && !t.rival && t.terrain !== 'water' && t.terrain !== 'ridge')))) throw new Error('This save contains invalid projects.');
  if (legacy) {
    s.version = 2;
    s.raiders = initialRaiders(s.turn);
    for (const camp of RAIDER_CAMPS) {
      if (s.extractors.includes(camp.tile) || s.jobs.some(j => j.kind === 'extractor' && j.tile === camp.tile)) s.raiders.truces[camp.id] = TRUCE_TURNS;
    }
    s.log = ['The Unfinished have appeared. Existing camp extractors receive 3 turns of free access; future access costs 30 data. Raids cannot begin for at least 3 turns.', ...s.log].slice(0, 30);
  }
  const r = s.raiders;
  const validCamp = (id: unknown): id is CampId => RAIDER_CAMPS.some(c => c.id === id);
  if (!r || !r.truces || !RAIDER_CAMPS.every(c => integer(r.truces[c.id]) && r.truces[c.id] <= TRUCE_TURNS) || Object.keys(r.truces).length !== RAIDER_CAMPS.length || !integer(r.nextRaidTurn, 1) || !integer(r.nextId, 1)) throw new Error('This save contains invalid raider state.');
  if (r.active !== null) {
    const a = r.active;
    if (!a || !integer(a.id, 1) || a.id >= r.nextId || !validCamp(a.camp) || r.truces[a.camp] !== 0 || !s.outposts.includes(a.target) || distance(tileById(a.target), tileById(campById(a.camp).tile)) > RAID_RADIUS || a.announcedTurn !== s.turn || a.strength !== RAID_SIZE || !integer(a.defenders) || a.defenders > Math.min(s.troops, DEFENSE_LIMIT)) throw new Error('This save contains an invalid raid.');
  }
  if (r.lastReport !== null) {
    const p = r.lastReport;
    if (!p || !integer(p.id, 1) || p.id >= r.nextId || (r.active && p.id >= r.active.id) || !validCamp(p.camp) || !s.outposts.includes(p.target) || !integer(p.turn, 1) || p.turn > s.turn || !['repelled', 'looted', 'truce'].includes(p.outcome) || !integer(p.stolen) || p.stolen > RAID_LOOT || (p.outcome !== 'looted' && p.stolen !== 0) || !integer(p.humanLosses) || p.humanLosses > DEFENSE_LIMIT || !integer(p.raiderLosses) || p.raiderLosses > RAID_SIZE || (p.outcome === 'truce' && (p.humanLosses !== 0 || p.raiderLosses !== 0))) throw new Error('This save contains an invalid raid report.');
  }
  return s;
}
