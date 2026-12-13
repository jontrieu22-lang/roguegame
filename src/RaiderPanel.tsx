import { Shield, Skull, Radio, Crosshair } from 'lucide-react';
import { assignDefense, buyTruce, truceBlocked, type State } from './game';
import { campById, DEFENSE_LIMIT, RAIDER_CAMPS, RAIDER_ROSTER, RAID_LOOT, TRUCE_COST, TRUCE_TURNS, UNIT_STATS, resolveSkirmish } from './factions';
import raidArt from '../docs/factions/automatons/images/wasteland-raid.png';
import lineupArt from '../docs/factions/automatons/images/raider-lineup.png';

type Props = { state: State; onChange: (next: State) => void; onSelect: (id: string) => void };
export function RaiderPanel({ state, onChange, onSelect }: Props) {
  const raid = state.raiders.active;
  const report = state.raiders.lastReport;
  const defenders = Math.min(DEFENSE_LIMIT, state.troops);
  const forecast = raid ? resolveSkirmish(raid.defenders, raid.strength) : null;
  return <section className="raider-panel" id="raider-command" aria-label="Raider command">
    <div className="raider-art"><img src={raidArt} alt="Cyborg raiders stripping a convoy beneath a walking factory"/><div><small>ROGUE AUTOMATON GANGS</small><h2>The Unfinished</h2></div></div>
    <div className="raider-content">
      <p className="raider-intro">Stolen armor. Grafted muscle. No allegiance. These gangs raid frontier shipments and sell temporary protection.</p>
      <table className="unit-stats"><caption>Per-unit combat stats</caption><thead><tr><th scope="col">Unit</th><th scope="col">Health</th><th scope="col">Damage</th></tr></thead><tbody><tr><th scope="row">Human soldier</th><td>{UNIT_STATS.human.health}</td><td>{UNIT_STATS.human.damage}</td></tr><tr><th scope="row">Cyborg raider</th><td className="raider-health">{UNIT_STATS.automaton.health}</td><td>{UNIT_STATS.automaton.damage}</td></tr></tbody></table>
      <p className="raider-note">Cyborgs have 30% less health. Both sides deal the same damage each round.</p>
      {raid && <section className="raid-response" aria-label="Active raid">
        <div className="raider-eyebrow"><Radio size={14}/> INCOMING RAID · #{raid.id}</div>
        <h3>{campById(raid.camp).name}</h3>
        <button className="sector-link" onClick={() => onSelect(raid.target)}>Inspect target · sector {raid.target} <Crosshair size={13}/></button>
        <p>{raid.strength} Rivet Jacks attack when you end this turn. Up to {RAID_LOOT} materials from frontier shipments are at risk.</p>
        <p><strong>{raid.defenders} troops assigned</strong> / {state.troops} total. At most {DEFENSE_LIMIT} can defend this raid.</p>
        <div className="raider-actions"><button disabled={defenders === 0 || raid.defenders === defenders} onClick={() => onChange(assignDefense(state, raid.id, defenders))}><Shield size={14}/> Deploy {defenders} troops</button><button disabled={raid.defenders === 0} onClick={() => onChange(assignDefense(state, raid.id, 0))}>Recall</button></div>
        <p className="battle-forecast">{forecast?.raiderSurvivors === 0 ? `Forecast: raid repelled, ${forecast.humanLosses} human casualties.` : `Forecast: raid succeeds${raid.defenders ? `, ${forecast?.humanLosses} human casualties` : ' without resistance'}.`}</p>
        <p className="raider-note">Or buy this gang's protection below to cancel the raid. Casualties are permanent; surviving troops recover after battle.</p>
      </section>}
      {report && <section className="raid-report" aria-label="Last raid report"><small>LAST RAID · TURN {report.turn}</small><h3>{report.outcome === 'repelled' ? 'Raid repelled' : report.outcome === 'truce' ? 'Raid cancelled by truce' : 'Raiders withdrew with loot'}</h3><p>{report.humanLosses} human casualties · {report.raiderLosses} raiders destroyed · {report.stolen} materials stolen</p></section>}
      <div className="raider-eyebrow"><Skull size={14}/> LOCAL GANGS</div>
      <p className="raider-note">Raids begin from turn 8 once an outpost is within 3 hexes of a camp. Ironhaven is safe. Every raid gives one full planning turn to respond.</p>
      {RAIDER_CAMPS.map(camp => {
        const remaining = state.raiders.truces[camp.id], reason = truceBlocked(state, camp.id);
        return <article className="gang-card" key={camp.id}>
          <div className="gang-heading"><h3>{camp.name}</h3><span className={remaining ? 'truce-badge' : raid?.camp === camp.id ? 'hostile-badge' : ''}>{remaining ? 'TRUCE' : raid?.camp === camp.id ? 'RAIDING' : 'ROGUE'}</span></div>
          <p>{camp.boss} · {camp.role}</p><blockquote>“{camp.directive}”</blockquote>
          <button className="sector-link" onClick={() => onSelect(camp.tile)}>Inspect camp · {camp.tile} <Crosshair size={13}/></button>
          <p>{remaining ? `${remaining} protected collection${remaining === 1 ? '' : 's'} remaining.` : `${TRUCE_COST} data buys ${TRUCE_TURNS} collections of camp extraction access and protection from this gang.`}</p>
          <button className="truce-button" disabled={!!reason} title={reason || 'Cancel this gang’s current raid and buy temporary protection'} onClick={() => onChange(buyTruce(state, camp.id))} aria-label={`Buy ${camp.name} protection`}>{remaining ? `Protected · ${remaining} turns` : `Buy protection · ${TRUCE_COST} data`}</button>
          {reason && !remaining && <p className="reason">{reason}</p>}
        </article>;
      })}
      <p className="raider-note">A deal covers only the named gang. Constructing at a camp is allowed, but its extractor pauses when protection expires. Other deposits stay free.</p>
      <details className="raider-roster"><summary>Raider roster & concept art</summary><a href={lineupArt} target="_blank" rel="noreferrer"><img src={lineupArt} alt="Concept lineup of six cyborg automaton raider designs" loading="lazy"/>View full-size lineup</a>{RAIDER_ROSTER.map(unit => <article key={unit.name}><h3>{unit.name} <small>{unit.available ? 'IN RAIDS' : 'PLANNED'}</small></h3><strong>{unit.role}</strong><p>{unit.description}</p></article>)}</details>
    </div>
  </section>;
}
