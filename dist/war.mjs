import {ROLES,clone,locks,validatePlan,addRepairs,assign,scenarios,evaluate} from './engine.mjs';
import {ORDER,defaultRoster,constrainedMatch,inspect,nextChoice} from './sequence.mjs';
const uniq=a=>[...new Set(a)];
export function opponentDefaults(p){
  const fictional=String(p.source).startsWith('Synthetic');
  if(fictional)return Object.fromEntries(ROLES.map((r,i)=>[r,uniq([...p.targets,...Array.from({length:5},(_,j)=>'Practice '+String(i*5+j+1).padStart(2,'0'))])]));
  const pools={Top:['Rumble','Renekton','Sion','Jayce','Camille','Fiora','Jax','Kennen','Irelia','Gnar'],Jungle:['Xin Zhao','Pantheon','Viego','Maokai','Kindred','Nidalee','Poppy','Briar','Elise','Graves'],Mid:['Neeko','Azir','Taliyah','LeBlanc','Ryze','Annie','Akali','Galio','Jayce','Ziggs'],Bot:['Ezreal',"Kai'Sa",'Ashe','Aphelios','Vayne','Caitlyn','Draven','Miss Fortune','Jinx','Varus'],Support:['Rakan','Rell','Neeko','Nami','Soraka','Janna','Taric','Zyra','Milio','Seraphine','Karma','Senna']};
  return pools;
}
export function warRoster(p,opp=null){return uniq([...defaultRoster(p),...(opp?ROLES.flatMap(r=>opp[r]||[]):[])])}
export function validateOpponent(opp){if(!opp)return null;for(const r of ROLES){if(!Array.isArray(opp[r])||opp[r].length>30||opp[r].some(c=>typeof c!=='string'||!c.trim()||c.length>65)||uniq(opp[r]).length!==opp[r].length)throw Error('Opponent '+r+' needs up to 30 distinct champion names.')}return opp}
function getState(p,actions,side,roster,opp){
  const state=inspect(p,actions,side,roster);
  if(!opp)return {...state,opponentFeasible:null,opponentAssignment:null};
  const deny=[...locks(p).map(x=>x.id),...actions.filter((_,i)=>ORDER[i].kind==='ban'||ORDER[i].side===side)];
  const assignment=constrainedMatch(opp,deny,state.enemy);
  return {...state,opponentFeasible:!!assignment,opponentAssignment:assignment};
}
function pressure(p,s,c,mode){
  const roles=ROLES.filter(r=>p.pools[r].includes(c));
  const frequency=Number(p.weights?.[c])||0;
  const score=roles.reduce((a,r)=>a+1/(p.pools[r].filter(x=>!s.blocked.includes(x)).length||1),0);
  return mode==='frequency'?frequency*10+score:score*100+frequency/100;
}
function enemyOptions(p,actions,side,roster,opp,mode){
  const s=getState(p,actions,side,roster,opp),t=ORDER[actions.length];
  const ranked=[...s.legal].sort((a,b)=>pressure(p,s,b,mode)-pressure(p,s,a,mode)||a.localeCompare(b));
  if(!opp)return ranked;
  const blocked=[...locks(p).map(x=>x.id),...actions.filter((_,i)=>ORDER[i].kind==='ban'||ORDER[i].side===side)];
  const legal=ranked.filter(c=>t.kind==='pick'?constrainedMatch(opp,blocked,[...s.enemy,c]):constrainedMatch(opp,[...blocked,c],s.enemy));
  // A branch without a viable opponent model remains visible as excluded evidence.
  return legal.length?legal:ranked;
}
export function replayWar(p,options={}){
  validatePlan(p);
  const side=options.side||'B',mode=options.mode||'scarcity',depth=Number(options.depth??4),width=Number(options.width??2),opp=validateOpponent(options.opponentPools||null),roster=options.roster||warRoster(p,opp);
  if(!['B','R'].includes(side)||!['frequency','scarcity'].includes(mode)||!Number.isInteger(depth)||depth<1||depth>4||!Number.isInteger(width)||width<2||width>3)throw Error('Search requires side, policy, depth 1–4 and width 2–3.');
  if(roster.length>240||uniq(roster).length!==roster.length)throw Error('Roster must be unique and at most 240 champions.');
  let nodes=0;const results=[],tree=[];
  const initial=options.prefix||[];getState(p,initial,side,roster,opp);
  function visit(actions,choices,branches){
    nodes++;
    const state=getState(p,actions,side,roster,opp);
    if(actions.length===20||!state.legal.length){
      const eligible=state.opponentFeasible!==false,ok=eligible&&state.complete&&state.feasible;
      results.push({id:choices.length?choices.join('.'):'base',actions:[...actions],branches:clone(branches),...state,eligible,ok});return;
    }
    const turn=ORDER[actions.length];
    if(turn.side!==side){
      const candidates=enemyOptions(p,actions,side,roster,opp,mode);
      const split=choices.length<depth,opts=split?candidates.slice(0,width):candidates.slice(0,1);
      for(let j=0;j<opts.length;j++){
        const champion=opts[j],branch=split?{turn:actions.length+1,kind:turn.kind,champion,rank:j+1}:null;
        if(branch)tree.push({parent:choices.join('.')||'root',id:[...choices,j+1].join('.'),...branch});
        visit([...actions,champion],branch?[...choices,j+1]:choices,branch?[...branches,branch]:branches);
      }
    }else{
      const c=nextChoice(p,actions,side,roster,mode==='frequency'?0:1);
      if(c)visit([...actions,c],choices,branches);
      else results.push({id:choices.join('.')||'base',actions:[...actions],branches:clone(branches),...state,eligible:state.opponentFeasible!==false,ok:false});
    }
  }
  visit([...initial],[],[]);
  const eligible=results.filter(r=>r.eligible),passed=eligible.filter(r=>r.ok).length;
  return {side,mode,depth,width,results,tree,nodes,leaves:results.length,eligible:eligible.length,passed,excluded:results.length-eligible.length,failed:eligible.length-passed,coverage:eligible.length?passed/eligible.length:null};
}
export function compareWar(p,options={}){
  const before=replayWar(p,options), expanded=clone(p);
  const changes=ROLES.flatMap(role=>p.reserves[role].filter(c=>!p.pools[role].includes(c)).map(champion=>({role,champion})));
  const newPlan=addRepairs(expanded,changes),after=replayWar(newPlan,options);
  const prior=new Map(before.results.map(r=>[r.id,r]));
  const paired=after.results.filter(r=>prior.has(r.id)&&r.eligible&&prior.get(r.id).eligible);
  const improved=paired.filter(r=>r.ok&&!prior.get(r.id).ok).length,regressed=paired.filter(r=>!r.ok&&prior.get(r.id).ok).length;
  return {before,after,changes,improved,regressed,paired:paired.length,conditional:true};
}
export function projectSeries(p,{end=5,side='B',mode='scarcity',includeReserves=false,opponentPools=null}={}){
  let current=clone(p);
  if(includeReserves){const c=ROLES.flatMap(role=>current.reserves[role].map(champion=>({role,champion})));current=addRepairs(current,c)}
  if(!Number.isInteger(end)||end<current.game||end>5)throw Error('End game must be between current game and five.');
  const games=[],roster=warRoster(current,opponentPools);
  for(let game=current.game;game<=end;game++){
    const actualSide=(game-p.game)%2===0?side:side==='B'?'R':'B';
    const test=replayWar(current,{side:actualSide,mode,depth:4,width:2,opponentPools,roster});
    const result=test.results.find(r=>r.eligible&&r.ok)||test.results.find(r=>r.eligible)||test.results[0];
    const locked=locks(current).map(x=>x.id);
    games.push({game,side:actualSide,locked:locked.length,available:Object.fromEntries(ROLES.map(r=>[r,current.pools[r].filter(c=>!locked.includes(c)).length])),pathCount:test.leaves,passed:test.passed,eligible:test.eligible,ok:!!result?.ok,chosen:result||null});
    if(!result?.ok)break;
    current={...current,game:game+1,history:[...current.history,{game,own:result.allied,opp:result.enemy}]};
  }
  return {games,completed:games.filter(g=>g.ok).length,requested:end-p.game+1,includeReserves,assumption:'Select first feasible path (otherwise first modeled path); alternate sides for illustrative scenario. Subsequent games conditional on selected prior picks, not series forecast.'};
}
export function greedyBenchmark(p){
  const suite=scenarios(p),exact=evaluate(p,suite),rows=exact.results.map(r=>{
    const unavailable=new Set(r.unavailable.map(c=>c.id)),used=new Set(),assignment={};
    for(const role of ROLES){const c=(p.pools[role]||[]).find(x=>!used.has(x)&&!unavailable.has(x));if(c===undefined)return {id:r.id,greedy:false,exact:r.ok};used.add(c);assignment[role]=c}
    return {id:r.id,greedy:true,exact:r.ok};
  });
  return {scenarios:rows.length,greedyPassed:rows.filter(r=>r.greedy).length,exactPassed:rows.filter(r=>r.exact).length,greedyFalseNegatives:rows.filter(r=>!r.greedy&&r.exact).length,rows,scope:'Algorithmic baseline only: fixed role-order first available assignment, not a measured spreadsheet or coach workflow.'}
}
