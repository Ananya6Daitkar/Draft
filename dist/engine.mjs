export const ROLES = ['Top','Jungle','Mid','Bot','Support'];
const unique = xs => [...new Set(xs)];
export const clone = x => JSON.parse(JSON.stringify(x));
export const fixture = {
  name:'Cloud9 prep exercise', opponent:'Practice opponent', source:'Synthetic / illustrative', game:3,
  pools:{Top:['Atlas','Bramble','Flint'],Jungle:['Orion','Rune','Cedar','Nimbus'],Mid:['Sable','Ember','Flint'],Bot:['Aurora','Vesper','Talon'],Support:['Marigold','Lotus','Bramble']},
  reserves:{Top:['Quartz'],Jungle:['Kestrel','Morrow'],Mid:['Zephyr'],Bot:['Coral'],Support:['Solstice']},
  history:[
    {game:1, own:['Aster','Orion','Lyric','Nova','Pearl'],opp:['Ash','Fable','Glint','Echo','Wisp']},
    {game:2, own:['Wren','Rune','Dusk','Iris','Fern'],opp:['Drift','Haze','Onyx','Pike','Thorn']}
  ],
  targets:['Cedar','Nimbus','Flint','Bramble','Sable','Aurora','Marigold'],
  weights:{Cedar:18,Nimbus:15,Flint:10,Bramble:9,Sable:8,Aurora:6,Marigold:4}
};
export function validatePlan(p){
  if(!p||typeof p!=='object'||!p.pools||!p.reserves||!Array.isArray(p.history)||!Array.isArray(p.targets))throw Error('Invalid plan schema');
  if(!Number.isInteger(p.game)||p.game<1||p.game>5||p.history.length!==p.game-1)throw Error('History must contain exactly the preceding games.');
  const seen=new Set();
  for(let i=0;i<p.history.length;i++){
    const h=p.history[i];if(h.game!==i+1||!Array.isArray(h.own)||!Array.isArray(h.opp)||h.own.length!==5||h.opp.length!==5)throw Error('Each prior game needs five picks from each team.');
    for(const id of [...h.own,...h.opp]){if(typeof id!=='string'||!id.trim()||seen.has(id))throw Error('Prior-game picks must be nonempty and unique under Hard Fearless.');seen.add(id);}
  }
  for(const r of ROLES)for(const key of ['pools','reserves']){
    const a=p[key][r];if(!Array.isArray(a)||a.length>24||a.some(x=>typeof x!=='string'||!x.trim()||x.length>65)||unique(a).length!==a.length)throw Error('Invalid '+key+' for '+r);
  }
  if(p.targets.length>20||p.targets.some(x=>typeof x!=='string'||!x.trim()||x.length>65)||unique(p.targets).length!==p.targets.length)throw Error('Use up to 20 unique opponent candidates.');
  return p;
}
export function locks(p){return p.history.flatMap(h=>[...h.own,...h.opp].map(champion=>({id:champion,reason:'Game '+h.game+' pick',kind:'history'})))}
export function scenarios(p){
  validatePlan(p);const base=locks(p), locked=new Set(base.map(x=>x.id));
  const targets=unique(p.targets).filter(x=>!locked.has(x));
  const out=[{id:'baseline',label:'No additional restrictions',actions:[],weight:1}];
  for(const ban of targets)for(const pick of targets)if(ban!==pick){
    const w=x=>{const v=Number(p.weights?.[x]);return Number.isFinite(v)&&v>0?v:1};
    out.push({id:'S'+String(out.length).padStart(2,'0'),label:ban+' banned · '+pick+' opponent pick',actions:[{id:ban,reason:'Current opponent ban',kind:'ban'},{id:pick,reason:'Current opponent pick',kind:'pick'}],weight:w(ban)*w(pick)})
  }
  return out.sort((a,b)=>b.weight-a.weight||a.id.localeCompare(b.id));
}
// Exact bipartite matching via exhaustive backtracking in smallest-domain order.
// A champion may occupy at most one role; no locked champion is assigned.
export function assign(pools,unavailable){
  const forbidden=new Set(unavailable.map(x=>typeof x==='string'?x:x.id));
  const avail=Object.fromEntries(ROLES.map(r=>[r,unique(pools[r]||[]).filter(x=>!forbidden.has(x))]));
  const order=[...ROLES].sort((a,b)=>avail[a].length-avail[b].length);
  const chosen={}, used=new Set();
  function visit(i){if(i===order.length)return true;const r=order[i];for(const c of avail[r]){
    if(used.has(c))continue;used.add(c);chosen[r]=c;if(visit(i+1))return true;used.delete(c);delete chosen[r];
  }return false;}
  return {ok:visit(0),assignment:chosen,available:avail};
}
export function evaluate(p, suite=scenarios(p)){
  const base=locks(p);
  const results=suite.map(s=>{const all=[...base,...s.actions];const a=assign(p.pools,all);return {...s,...a,unavailable:all}});
  const passed=results.filter(r=>r.ok).length;
  return {results,passed,failed:results.length-passed,total:results.length,rate:results.length?passed/results.length:0};
}
// Inclusion-minimal deletion-based conflict, conditional on fixed coach pools.
// Not necessarily minimum-cardinality. A zero-element core means pools alone already conflict.
export function explain(p,result){
  if(result.ok)return {core:[],emptyRoles:[],message:'A distinct champion is available for each role.'};
  let core=[...result.unavailable];
  for(let i=0;i<core.length;){const reduced=core.filter((_,j)=>j!==i);if(!assign(p.pools,reduced).ok)core=reduced;else i++;}
  const emptyRoles=ROLES.filter(r=>!result.available[r].length);
  return {core,emptyRoles,message:emptyRoles.length?'No approved legal choice remains for '+emptyRoles.join(', ')+'.':'The remaining role pools conflict: distinct champions cannot be assigned to all five roles.'};
}
export function addRepairs(p,changes){const revised=clone(p);for(const {role,champion} of changes){if(!revised.reserves[role].includes(champion))throw Error('Change not coach approved');revised.pools[role]=unique([...revised.pools[role],champion]);}return revised;}
export function repair(p,suite=scenarios(p),maxChanges=2){
  const before=evaluate(p,suite), candidates=ROLES.flatMap(role=>p.reserves[role].filter(champion=>!p.pools[role].includes(champion)).map(champion=>({role,champion})));
  // Bound combinatorial search. User is told if candidate list is truncated.
  const limited=candidates.slice(0,18);let best={changes:[],after:before,plan:clone(p),before,trials:0,truncated:candidates.length>18};
  const previousPassed=new Set(before.results.filter(x=>x.ok).map(x=>x.id));
  function tryChanges(changes){
    best.trials++;const plan=addRepairs(p,changes),after=evaluate(plan,suite);
    const regression=after.results.some(x=>previousPassed.has(x.id)&&!x.ok);
    if(!regression&&(after.passed>best.after.passed||(after.passed===best.after.passed&&changes.length<best.changes.length))){
      best={...best,changes:[...changes],plan,after};
    }
  }
  function search(start,chosen){if(chosen.length)tryChanges(chosen);if(chosen.length>=maxChanges)return;
    for(let i=start;i<limited.length;i++)search(i+1,[...chosen,limited[i]]);
  }
  if(before.failed>0)search(0,[]);
  return best;
}
export function certificate(p,suite,before,after,changes){
  return {product:'DraftCI',schema:1,generatedAt:new Date().toISOString(),source:p.source,scope:'Partial Game checkpoint projection: prior picks locked; one hypothetical opposing ban and pick; distinct approved own role lineup. Not full draft or win prediction.',plan:clone(p),scenarioCount:suite.length,before:{passed:before.passed,total:before.total},after:{passed:after.passed,total:after.total},changes,results:after.results.map(r=>({id:r.id,label:r.label,ok:r.ok,assignment:r.ok?r.assignment:null,conflict:r.ok?null:explain(p,r)})),limitations:['No exhaustive legal turn-order game simulation','Coach-approved pools are assumptions','Weights are frequency heuristics, not joint probabilities','Unmodeled opponent actions remain unknown']};
}
// Hall's marriage theorem: an infeasible role graph contains a role subset
// whose distinct available champion neighborhood is smaller than that subset.
export function hallWitness(available){
  let best=null;
  for(let mask=1;mask<1<<ROLES.length;mask++){
    const roles=ROLES.filter((r,i)=>mask&(1<<i)),champions=unique(roles.flatMap(r=>available[r]||[]));
    if(champions.length<roles.length&&(!best||roles.length<best.roles.length))best={roles,champions,deficit:roles.length-champions.length};
  }
  return best;
}
