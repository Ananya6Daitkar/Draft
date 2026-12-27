import {ROLES,locks,clone,addRepairs,validatePlan} from './engine.mjs';
export const ORDER = [
...['B','R','B','R','B','R'].map(side=>({side,kind:'ban',phase:1})),
...['B','R','R','B','B','R'].map(side=>({side,kind:'pick',phase:1})),
...['R','B','R','B'].map(side=>({side,kind:'ban',phase:2})),
...['R','B','B','R'].map(side=>({side,kind:'pick',phase:2}))
];
const unique=xs=>[...new Set(xs)];
const fictional=Array.from({length:28},(_,i)=>'Practice '+String(i+1).padStart(2,'0'));
const real=['Ashe','Aphelios','Vayne','Caitlyn','Draven','Miss Fortune','LeBlanc','Ryze','Annie','Akali','Galio','Jayce','Camille','Fiora','Jax','Kennen','Irelia','Viego','Maokai','Kindred','Nidalee','Poppy','Briar','Elise','Nami','Soraka','Janna','Taric','Zyra','Milio','Braum','Seraphine','Karma','Ziggs','Senna','Graves'];
export function defaultRoster(p){return unique([...p.targets,...ROLES.flatMap(r=>[...p.pools[r],...p.reserves[r]]),...(p.source?.startsWith('Synthetic')?fictional:real)])}
export const MODES=['Frequency-first','Disrupt scarce roles','Disrupt flex picks','Reverse priority'];
// A valid matching must include every already-picked allied champion. 
// Subsets are pruned if a required champion cannot fit any remaining role.
export function constrainedMatch(pools,blocked,required=[]){
  const deny=new Set(blocked),must=new Set(required);
  if(must.size!==required.length||required.some(c=>deny.has(c))||must.size>5)return null;
  const a=Object.fromEntries(ROLES.map(r=>[r,unique(pools[r]||[]).filter(c=>!deny.has(c))]));
  const roles=[...ROLES].sort((x,y)=>a[x].length-a[y].length);
  const used=new Set(),out={};
  function go(i){
    const pending=required.filter(c=>!used.has(c));
    if(pending.length>5-i||pending.some(c=>!roles.slice(i).some(r=>a[r].includes(c))))return false;
    if(i===5)return pending.length===0;
    const role=roles[i],opts=[...a[role]].sort((x,y)=>Number(must.has(y))-Number(must.has(x)));
    for(const c of opts){if(used.has(c))continue;used.add(c);out[role]=c;if(go(i+1))return true;used.delete(c);delete out[role]}
    return false;
  }
  return go(0)?out:null;
}
export function validateOpponentPools(pools){
  if(pools===null||pools===undefined)return null;
  if(!pools||typeof pools!=='object'||Array.isArray(pools))throw Error('Opponent pools must define all five roles.');
  for(const role of ROLES){const a=pools[role];if(!Array.isArray(a)||a.length>30||a.some(x=>typeof x!=='string'||!x.trim()||x.length>65)||unique(a).length!==a.length)throw Error('Opponent '+role+' needs up to 30 distinct champion names.');}
  return pools;
}
// Match mandatory picks first, then augment unmatched roles while preserving every
// matched champion. The two teams must use ten globally distinct champions.
export function jointMatch(own,opponent,ownBlocked,oppBlocked,allied=[],enemy=[]){
  const required=[...allied,...enemy];
  if(new Set(required).size!==required.length)return null;
  const domains=new Map();
  for(const [team,pools,blocked] of [['own',own,ownBlocked],['opp',opponent,oppBlocked]]){
    const deny=new Set([...blocked,...(team==='own'?enemy:allied)]);
    for(const role of ROLES)domains.set(team+':'+role,unique(pools[role]||[]).filter(c=>!deny.has(c)));
  }
  const byRole=new Map(),byChamp=new Map();
  function placeChampion(c,seen){
    for(const [role,choices] of domains){
      if(seen.has(role)||!choices.includes(c))continue;
      seen.add(role);const old=byRole.get(role);
      if(old===undefined||placeChampion(old,seen)){byRole.set(role,c);byChamp.set(c,role);return true}
    }
    return false;
  }
  for(const c of required)if(!placeChampion(c,new Set()))return null;
  function fillRole(role,seen){
    for(const c of domains.get(role)){
      if(seen.has(c))continue;
      seen.add(c);const old=byChamp.get(c);
      if(old===undefined||fillRole(old,seen)){byRole.set(role,c);byChamp.set(c,role);return true}
    }
    return false;
  }
  for(const role of domains.keys())if(!byRole.has(role)&&!fillRole(role,new Set()))return null;
  return {own:Object.fromEntries(ROLES.map(r=>[r,byRole.get('own:'+r)])),opponent:Object.fromEntries(ROLES.map(r=>[r,byRole.get('opp:'+r)]))};
}
export function inspect(p,actions=[],side='B',roster=defaultRoster(p),opponentPools=null){
  validatePlan(p);if(!['B','R'].includes(side))throw Error('Invalid team side.');
  if(!Array.isArray(actions)||actions.length>20)throw Error('A draft has at most 20 turns.');
  opponentPools=validateOpponentPools(opponentPools);
  const blocked=locks(p).map(x=>x.id),opponentBlocked=[...blocked],used=new Set(blocked),allied=[],enemy=[],legalSet=new Set(roster);
  let ownFailure=null,opponentFailure=null,match=constrainedMatch(p.pools,blocked,allied),opponentMatch=opponentPools?constrainedMatch(opponentPools,opponentBlocked,enemy):null;
  let joint=opponentPools?jointMatch(p.pools,opponentPools,blocked,opponentBlocked,allied,enemy):null,jointFailure=null;
  if(!match)ownFailure=0;if(opponentPools&&!opponentMatch)opponentFailure=0;if(opponentPools&&!joint)jointFailure=0;
  for(let i=0;i<actions.length;i++){
    const c=actions[i],turn=ORDER[i];
    if(typeof c!=='string'||!legalSet.has(c))throw Error('Turn '+(i+1)+': champion is not in the configured roster.');
    if(used.has(c))throw Error('Turn '+(i+1)+': champion already picked, banned or Fearless locked.');
    used.add(c);
    if(turn.kind==='ban'){blocked.push(c);opponentBlocked.push(c)}
    else if(turn.side===side){allied.push(c);opponentBlocked.push(c)}
    else{enemy.push(c);blocked.push(c)}
    match=constrainedMatch(p.pools,blocked,allied);
    if(!match&&ownFailure===null)ownFailure=i+1;
    if(opponentPools){opponentMatch=constrainedMatch(opponentPools,opponentBlocked,enemy);if(!opponentMatch&&opponentFailure===null)opponentFailure=i+1; joint=jointMatch(p.pools,opponentPools,blocked,opponentBlocked,allied,enemy);if(!joint&&jointFailure===null)jointFailure=i+1}
  }
  const opponentStatus=opponentPools?(opponentMatch?'feasible':'infeasible'):'unknown',fullyFeasible=opponentPools?!!joint:null;
  const failures=[ownFailure,opponentFailure,jointFailure].filter(x=>x!==null),failure=failures.length?Math.min(...failures):null;
  const legal=roster.filter(c=>!used.has(c));
  return {turns:actions.length,complete:actions.length===20,feasible:!!match,assignment:joint?.own||match,opponentFeasible:opponentPools?!!opponentMatch:null,opponentAssignment:joint?.opponent||opponentMatch,opponentStatus,fullyFeasible,firstFailure:failure,ownFirstFailure:ownFailure,opponentFirstFailure:opponentFailure,jointFirstFailure:jointFailure,allied,enemy,legal,blocked,opponentBlocked,used:[...used],ok:actions.length===20&&(opponentPools?fullyFeasible:!!match)};
}
function score(p,c,blocked,mode,pools=p.pools){
  const roles=ROLES.filter(r=>pools[r].includes(c));
  const freq=Number(p.weights?.[c])||0;
  const scarcity=roles.reduce((n,r)=>n+1/(pools[r].filter(x=>!blocked.includes(x)).length||1),0);
  return mode===1?scarcity*100+freq/100:mode===2?roles.length*100+freq/100:mode===3?-freq:freq;
}
export function nextChoice(p,actions,side,roster,mode=0,opponentPools=null){
  const state=inspect(p,actions,side,roster,opponentPools);if(state.complete||!state.legal.length)return null;
  const t=ORDER[actions.length],actingPools=t.side===side?p.pools:opponentPools;
  const scoreBlocked=t.side!==side&&opponentPools?state.opponentBlocked:state.blocked;
  const sorted=[...state.legal].sort((a,b)=>score(p,b,scoreBlocked,mode,actingPools||p.pools)-score(p,a,scoreBlocked,mode,actingPools||p.pools));
  if(t.side!==side){
    if(t.kind==='pick'&&opponentPools){
      const possible=sorted.filter(c=>ROLES.some(r=>opponentPools[r].includes(c)));
      return possible.find(c=>constrainedMatch(opponentPools,state.opponentBlocked,[...state.enemy,c]))||possible[0]||null;
    }
    return sorted[0];
  }
  if(t.kind==='pick'){
    const possible=sorted.filter(c=>ROLES.some(r=>actingPools[r].includes(c)));
    // Choose a legal approved pick retaining at least one complete matching, otherwise surface the breach.
    return possible.find(c=>constrainedMatch(p.pools,state.blocked,[...state.allied,c]))||possible[0]||sorted[0];
  }
  const enemyFirst=[...sorted].sort((a,b)=>Number(ROLES.some(r=>p.pools[r].includes(a)))-Number(ROLES.some(r=>p.pools[r].includes(b))));
  return enemyFirst.find(c=>constrainedMatch(p.pools,[...state.blocked,c],state.allied))||enemyFirst[0];
}
export function simulate(p,side='B',roster=defaultRoster(p),mode=0,prefix=[],opponentPools=null){
  const actions=[...prefix];inspect(p,actions,side,roster,opponentPools);
  while(actions.length<20){const c=nextChoice(p,actions,side,roster,mode,opponentPools);if(!c)break;actions.push(c)}
  return {side,mode,actions,...inspect(p,actions,side,roster,opponentPools)};
}
export function sequenceSuite(p,roster=defaultRoster(p),opponentPools=null){
  const results=['B','R'].flatMap(side=>MODES.map((_,mode)=>simulate(p,side,roster,mode,[],opponentPools)));
  return {results,total:results.length,passed:results.filter(x=>x.ok).length,opponentStatus:opponentPools?'modeled':'unknown'};
}
export function sequenceRepair(p,roster=defaultRoster(p),opponentPools=null){
  const before=sequenceSuite(p,roster,opponentPools);
  const candidates=ROLES.flatMap(role=>p.reserves[role].filter(champion=>!p.pools[role].includes(champion)&&roster.includes(champion)).map(champion=>({role,champion})));
  let best={before,after:before,plan:clone(p),changes:[],trials:0,truncated:candidates.length>18};
  const cap=candidates.slice(0,18),trySet=changes=>{
    best.trials++;const plan=addRepairs(p,changes),after=sequenceSuite(plan,roster,opponentPools);
    if(after.passed>best.after.passed&&before.results.every((r,i)=>!r.ok||after.results[i].ok))best={...best,after,plan,changes};
  };
  if(before.passed<before.total){for(const c of cap)trySet([c]);for(let i=0;i<cap.length;i++)for(let j=i+1;j<cap.length;j++)trySet([cap[i],cap[j]])}
  return best;
}
