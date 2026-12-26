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
export function inspect(p,actions=[],side='B',roster=defaultRoster(p)){
  validatePlan(p);if(!['B','R'].includes(side))throw Error('Invalid team side.');
  if(!Array.isArray(actions)||actions.length>20)throw Error('A draft has at most 20 turns.');
  const blocked=locks(p).map(x=>x.id),used=new Set(blocked),allied=[],enemy=[],legalSet=new Set(roster);
  let failure=null,match=constrainedMatch(p.pools,blocked,allied);
  if(!match)failure=0;
  for(let i=0;i<actions.length;i++){
    const c=actions[i],turn=ORDER[i];
    if(typeof c!=='string'||!legalSet.has(c))throw Error('Turn '+(i+1)+': champion is not in the configured roster.');
    if(used.has(c))throw Error('Turn '+(i+1)+': champion already picked, banned or Fearless locked.');
    used.add(c);
    if(turn.kind==='pick'&&turn.side===side)allied.push(c);else{blocked.push(c);if(turn.kind==='pick')enemy.push(c)}
    match=constrainedMatch(p.pools,blocked,allied);
    if(!match&&failure===null)failure=i+1;
  }
  const legal=roster.filter(c=>!used.has(c));
  return {turns:actions.length,complete:actions.length===20,feasible:!!match,assignment:match,firstFailure:failure,allied,enemy,legal,blocked,used:[...used],ok:actions.length===20&&!!match};
}
function score(p,c,blocked,mode){
  const roles=ROLES.filter(r=>p.pools[r].includes(c));
  const freq=Number(p.weights?.[c])||0;
  const scarcity=roles.reduce((n,r)=>n+1/(p.pools[r].filter(x=>!blocked.includes(x)).length||1),0);
  return mode===1?scarcity*100+freq/100:mode===2?roles.length*100+freq/100:mode===3?-freq:freq;
}
export function nextChoice(p,actions,side,roster,mode=0){
  const state=inspect(p,actions,side,roster);if(state.complete||!state.legal.length)return null;
  const t=ORDER[actions.length];const sorted=[...state.legal].sort((a,b)=>score(p,b,state.blocked,mode)-score(p,a,state.blocked,mode));
  if(t.side!==side)return sorted[0];
  if(t.kind==='pick'){
    const possible=sorted.filter(c=>ROLES.some(r=>p.pools[r].includes(c)));
    // Choose a legal approved pick retaining at least one complete matching, otherwise surface the breach.
    return possible.find(c=>constrainedMatch(p.pools,state.blocked,[...state.allied,c]))||possible[0]||sorted[0];
  }
  const enemyFirst=[...sorted].sort((a,b)=>Number(ROLES.some(r=>p.pools[r].includes(a)))-Number(ROLES.some(r=>p.pools[r].includes(b))));
  return enemyFirst.find(c=>constrainedMatch(p.pools,[...state.blocked,c],state.allied))||enemyFirst[0];
}
export function simulate(p,side='B',roster=defaultRoster(p),mode=0,prefix=[]){
  const actions=[...prefix];inspect(p,actions,side,roster);
  while(actions.length<20){const c=nextChoice(p,actions,side,roster,mode);if(!c)break;actions.push(c)}
  return {side,mode,actions,...inspect(p,actions,side,roster)};
}
export function sequenceSuite(p,roster=defaultRoster(p)){
  const results=['B','R'].flatMap(side=>MODES.map((_,mode)=>simulate(p,side,roster,mode)));
  return {results,total:results.length,passed:results.filter(x=>x.ok).length};
}
export function sequenceRepair(p,roster=defaultRoster(p)){
  const before=sequenceSuite(p,roster);
  const candidates=ROLES.flatMap(role=>p.reserves[role].filter(champion=>!p.pools[role].includes(champion)&&roster.includes(champion)).map(champion=>({role,champion})));
  let best={before,after:before,plan:clone(p),changes:[],trials:0,truncated:candidates.length>18};
  const cap=candidates.slice(0,18),trySet=changes=>{
    best.trials++;const plan=addRepairs(p,changes),after=sequenceSuite(plan,roster);
    if(after.passed>best.after.passed&&before.results.every((r,i)=>!r.ok||after.results[i].ok))best={...best,after,plan,changes};
  };
  if(before.passed<before.total){for(const c of cap)trySet([c]);for(let i=0;i<cap.length;i++)for(let j=i+1;j<cap.length;j++)trySet([cap[i],cap[j]])}
  return best;
}
