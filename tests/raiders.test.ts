import { describe, expect, it } from 'vitest';
import { assignDefense, buyTruce, deserialize, endTurn, income, initialState, serialize, startJob, truceBlocked, type State } from '../src/game';
import { DEFENSE_LIMIT, initialRaiders, RAIDER_CAMPS, RAID_INTERVAL, RAID_LOOT, RAID_SIZE, resolveSkirmish, TRUCE_COST, UNIT_STATS, type CampId } from '../src/factions';

function frontier(): State {
  const s = initialState();
  s.turn = 7;
  s.outposts = ['4,4'];
  return s;
}
function campExtractor(): State {
  const s = initialState();
  s.outposts = ['4,4'];
  s.extractors = ['4,4'];
  return s;
}

describe('cyborg durability', () => {
  it('gives raiders less health and the same damage as humans', () => {
    expect(UNIT_STATS.automaton.health).toBe(70);
    expect(UNIT_STATS.human.health).toBe(100);
    expect(UNIT_STATS.automaton.damage).toBe(UNIT_STATS.human.damage);
    // In a one-on-one duel lower health changes who survives, not just a UI label.
    expect(resolveSkirmish(1, 1)).toEqual({ humanSurvivors: 1, raiderSurvivors: 0, humanLosses: 0, raiderLosses: 1, rounds: 7 });
  });
  it('resolves empty and outnumbered formations without phantom casualties', () => {
    expect(resolveSkirmish(0, 60)).toMatchObject({ humanLosses: 0, raiderSurvivors: 60, rounds: 0 });
    expect(resolveSkirmish(0, 0)).toMatchObject({ humanLosses: 0, raiderLosses: 0 });
    expect(resolveSkirmish(1, 60).humanSurvivors).toBe(0);
    expect(() => resolveSkirmish(-1, 60)).toThrow();
    expect(() => resolveSkirmish(1.5, 60)).toThrow();
    expect(() => resolveSkirmish(10001, 60)).toThrow();
  });
});

describe('local protection and extraction', () => {
  it('charges once, blocks overlapping purchases, and leaves unaffordable state unchanged', () => {
    const s = initialState();
    const paid = buyTruce(s, 'sorting-yards');
    expect(paid.stock.data).toBe(s.stock.data - TRUCE_COST);
    expect(s.raiders.truces['sorting-yards']).toBe(0);
    expect(buyTruce(paid, 'sorting-yards')).toBe(paid);
    const poor = initialState(); poor.stock.data = TRUCE_COST - 1;
    expect(truceBlocked(poor, 'sorting-yards')).toMatch(/Requires/);
    expect(buyTruce(poor, 'sorting-yards')).toBe(poor);
    expect(buyTruce(s, 'invalid' as CampId)).toBe(s);
  });
  it('covers exactly three collections, then pauses production without removing infrastructure', () => {
    let s = campExtractor();
    expect(income(s).materials).toBe(55);
    s = buyTruce(s, 'sorting-yards');
    for (let i = 0; i < 3; i++) {
      const before = s.stock.materials;
      expect(income(s).materials).toBe(80);
      s = endTurn(s);
      expect(s.stock.materials - before).toBe(80);
      s = deserialize(serialize(s));
    }
    expect(s.raiders.truces['sorting-yards']).toBe(0);
    expect(s.extractors).toEqual(['4,4']);
    expect(income(s).materials).toBe(55);
    expect(endTurn(s).stock.materials - s.stock.materials).toBe(55);
    expect(income(buyTruce(s, 'sorting-yards')).materials).toBe(80);
  });
  it('keeps ordinary deposits free and construction independent of access', () => {
    const s = endTurn(startJob(initialState(), 'extractor', '3,4'));
    expect(income(s).materials).toBe(80);
    const camp = frontier(); camp.turn = 3;
    expect(startJob(camp, 'extractor', '4,4').jobs).toHaveLength(1);
  });
  it('does not let one gang sell protection against the others', () => {
    const s = buyTruce(frontier(), 'sorting-yards');
    const n = endTurn(s);
    expect(n.raiders.active?.camp).toBe('relay-choir');
    expect(n.raiders.truces['mercy-works']).toBe(0);
  });
});

describe('announced raids and defense', () => {
  it('gives a complete planning turn before any casualties or theft', () => {
    const s = frontier();
    const n = endTurn(s);
    expect(n.turn).toBe(8);
    expect(n.raiders.active).toMatchObject({ announcedTurn: 8, strength: RAID_SIZE, defenders: 0, target: '4,4' });
    expect(n.stock.materials).toBe(s.stock.materials + income(s).materials);
    expect(n.troops).toBe(s.troops);
    expect(n.raiders.lastReport).toBeNull();
    expect(s.raiders.active).toBeNull();
  });
  it('does not raid the capital, distant outposts, or the first seven turns', () => {
    let s = initialState();
    for (let i = 0; i < 20; i++) s = endTurn(s);
    expect(s.raiders.active).toBeNull();
    const distant = frontier(); distant.outposts = ['0,1'];
    expect(endTurn(distant).raiders.active).toBeNull();
    const early = frontier(); early.turn = 5;
    expect(endTurn(endTurn(early)).raiders.active).toBeNull();
  });
  it('does not use newly recruited troops unless they were available when assigned', () => {
    const s = endTurn(frontier());
    s.jobs = [{ id: s.nextId++, kind: 'recruit', remaining: 1, total: 2, cost: { materials: 70, supplies: 120, data: 0 } }];
    const assigned = assignDefense(s, s.raiders.active!.id, 100);
    const result = resolveSkirmish(100, RAID_SIZE);
    const n = endTurn(assigned);
    expect(n.troops).toBe(200 - result.humanLosses);
    expect(n.raiders.lastReport?.humanLosses).toBe(result.humanLosses);
  });
  it('makes defending cost real troops and preserves the result through reload', () => {
    const s = endTurn(frontier());
    const assigned = assignDefense(s, s.raiders.active!.id, DEFENSE_LIMIT);
    expect(s.raiders.active?.defenders).toBe(0);
    const n = endTurn(deserialize(serialize(assigned)));
    const result = resolveSkirmish(DEFENSE_LIMIT, RAID_SIZE);
    expect(result.humanLosses).toBeGreaterThan(0);
    expect(n.troops).toBe(s.troops - result.humanLosses);
    expect(n.raiders.active).toBeNull();
    expect(n.raiders.lastReport).toMatchObject({ outcome: 'repelled', stolen: 0, raiderLosses: RAID_SIZE });
    expect(n.stock.materials).toBe(s.stock.materials + income(s).materials);
    expect(deserialize(serialize(n))).toEqual(n);
  });
  it('rejects invalid defense orders and permits recall before combat', () => {
    const s = endTurn(frontier()), id = s.raiders.active!.id;
    for (const count of [-1, 0.5, 101, Infinity]) expect(assignDefense(s, id, count)).toBe(s);
    expect(assignDefense(s, id + 1, 100)).toBe(s);
    const deployed = assignDefense(s, id, 100);
    expect(assignDefense(deployed, id, 0).raiders.active?.defenders).toBe(0);
  });
  it('steals finite available materials exactly once and waits before another raid', () => {
    const s = endTurn(frontier()); s.stock.materials = 0;
    const n = endTurn(s);
    expect(n.raiders.lastReport?.stolen).toBe(55); // Today's production is all that is available.
    expect(n.stock.materials).toBe(0);
    expect(n.raiders.lastReport?.stolen).toBeLessThanOrEqual(RAID_LOOT);
    const restored = deserialize(serialize(n));
    const next = endTurn(restored);
    expect(next.stock.materials).toBe(55);
    expect(next.raiders.active).toBeNull();
    expect(next.raiders.nextRaidTurn).toBe(n.turn + RAID_INTERVAL);
    expect(next.raiders.lastReport).toEqual(n.raiders.lastReport);
  });
  it('cancels an announced raid when its gang is paid and never also takes loot', () => {
    const s = endTurn(frontier()), gang = s.raiders.active!.camp;
    const paid = buyTruce(assignDefense(s, s.raiders.active!.id, 100), gang);
    expect(paid.raiders.active).toBeNull();
    expect(paid.raiders.lastReport).toMatchObject({ outcome: 'truce', stolen: 0, humanLosses: 0 });
    const n = endTurn(deserialize(serialize(paid)));
    expect(n.troops).toBe(s.troops);
    expect(n.stock.materials).toBe(paid.stock.materials + income(paid).materials);
  });
  it('honors the final protected collection before announcing a later raid', () => {
    let s = frontier();
    for (const camp of RAIDER_CAMPS) s = buyTruce(s, camp.id);
    for (let i = 0; i < 3; i++) { s = endTurn(s); expect(s.raiders.active).toBeNull(); }
    const announced = endTurn(s);
    expect(announced.raiders.active).not.toBeNull();
    expect(announced.raiders.lastReport).toBeNull();
  });
  it('keeps a long campaign deterministic and resource balances nonnegative', () => {
    function campaign() {
      let s = frontier();
      for (let i = 0; i < 100; i++) {
        if (s.raiders.active && s.troops) s = assignDefense(s, s.raiders.active.id, Math.min(s.troops, 100));
        s = endTurn(s);
        expect(Object.values(s.stock).every(n => n >= 0)).toBe(true);
        expect(s.troops).toBeGreaterThanOrEqual(0);
        s = deserialize(serialize(s));
      }
      return s;
    }
    expect(campaign()).toEqual(campaign());
  });
});

describe('versioned raider saves', () => {
  it('migrates version 1 without losing investments or queuing an instant attack', () => {
    const legacy = { ...campExtractor(), version: 1, turn: 40 } as Record<string, unknown>;
    delete legacy.raiders;
    const migrated = deserialize(JSON.stringify(legacy));
    expect(migrated.version).toBe(2);
    expect(migrated.stock).toEqual(legacy.stock);
    expect(migrated.outposts).toEqual(legacy.outposts);
    expect(migrated.extractors).toEqual(legacy.extractors);
    expect(migrated.raiders).toMatchObject({ active: null, nextRaidTurn: 43, truces: { 'sorting-yards': 3 } });
    expect(deserialize(serialize(migrated))).toEqual(migrated);
  });
  it('gives queued legacy camp extractors temporary access', () => {
    const s = initialState(); s.outposts = ['4,4'];
    const legacy = { ...startJob(s, 'extractor', '4,4'), version: 1 };
    const migrated = deserialize(JSON.stringify(legacy));
    expect(migrated.jobs).toEqual(legacy.jobs);
    const completed = endTurn(migrated);
    expect(completed.raiders.truces['sorting-yards']).toBe(2);
    expect(income(completed).materials).toBe(80);
  });
  it('rejects damaged or forged raid state', () => {
    const s = endTurn(frontier());
    const cases = [
      { ...s, raiders: undefined },
      { ...s, raiders: { ...s.raiders, truces: {} } },
      { ...s, raiders: { ...s.raiders, nextId: 1 } },
      { ...s, raiders: { ...s.raiders, active: { ...s.raiders.active, camp: 'unknown' } } },
      { ...s, raiders: { ...s.raiders, active: { ...s.raiders.active, target: '99,99' } } },
      { ...s, raiders: { ...s.raiders, active: { ...s.raiders.active, defenders: 101 } } },
      { ...s, raiders: { ...s.raiders, active: { ...s.raiders.active, announcedTurn: 1 } } },
      { ...s, raiders: { ...s.raiders, truces: { ...s.raiders.truces, [s.raiders.active!.camp]: 3 } } },
      { ...s, raiders: { ...s.raiders, lastReport: {} } },
    ];
    for (const bad of cases) expect(() => deserialize(JSON.stringify(bad))).toThrow();
    expect(() => deserialize('null')).toThrow();
    expect(initialRaiders(40).nextRaidTurn).toBe(43);
  });
});
