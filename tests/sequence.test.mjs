import test from 'node:test';import assert from 'node:assert/strict';
import {fixture,clone,hallWitness,assign} from '../dist/engine.mjs';
import {historicalExercise} from '../dist/profiles.mjs';
import {ORDER,defaultRoster,inspect,constrainedMatch,simulate,nextChoice,sequenceSuite,sequenceRepair} from '../dist/sequence.mjs';
import {sequencePage} from '../dist/sequence-ui.mjs';
test('20 tournament turns follow standard split draft',()=>{assert.equal(ORDER.length,20);assert.equal(ORDER.map(x=>x.side).join(''),'BRBRBRBRRBBRRBRBRBBR');for(const side of ['B','R'])for(const kind of ['pick','ban'])assert.equal(ORDER.filter(t=>t.side===side&&t.kind===kind).length,5)});
test('locked history and duplicate actions are rejected',()=>{const roster=[...defaultRoster(fixture),'Aster'];assert.throws(()=>inspect(fixture,['Aster'],'B',roster),/locked/);assert.throws(()=>inspect(fixture,['Cedar','Cedar'],'B',roster),/locked/)});
test('out-of-catalog action rejected',()=>assert.throws(()=>inspect(fixture,['Not configured']),/roster/));
test('required allied picks must fit a distinct approved role',()=>{assert.equal(constrainedMatch(fixture.pools,[],['Not approved']),null);const m=constrainedMatch(fixture.pools,[],['Flint','Bramble']);assert.ok(m);assert.ok(Object.values(m).includes('Flint'));assert.ok(Object.values(m).includes('Bramble'))});
test('Hall witness proves shared role conflict',()=>{const p={Top:['X'],Jungle:['X'],Mid:['Y'],Bot:['Z'],Support:['W']};const a=assign(p,[]);assert.equal(a.ok,false);const w=hallWitness(a.available);assert.deepEqual(w.roles,['Top','Jungle']);assert.equal(w.deficit,1)});
test('Hall witness is absent for a viable matching',()=>{assert.equal(hallWitness(assign(fixture.pools,[]).available),null)});
test('full paths have 20 actions, no duplicates, all previous picks excluded',()=>{for(const r of sequenceSuite(historicalExercise).results){assert.equal(r.actions.length,20);assert.equal(new Set(r.actions).size,20);assert.equal(r.allied.length,5);assert.equal(r.enemy.length,5);assert.ok(!r.actions.some(c=>historicalExercise.history.flatMap(h=>[...h.own,...h.opp]).includes(c)));if(r.ok)assert.deepEqual(new Set(Object.values(r.assignment)),new Set(r.allied))}});
test('manual prefix remains intact and exact turn replay matches',()=>{const a=simulate(fixture,'R',defaultRoster(fixture),3);const b=simulate(fixture,'R',defaultRoster(fixture),3,a.actions.slice(0,9));assert.deepEqual(a.actions,b.actions);assert.deepEqual(a.assignment,b.assignment)});
test('failure turn is first infeasible prefix',()=>{for(const r of sequenceSuite(historicalExercise).results){if(r.firstFailure!==null){assert.equal(inspect(historicalExercise,r.actions.slice(0,r.firstFailure),r.side).feasible,false);if(r.firstFailure>0)assert.equal(inspect(historicalExercise,r.actions.slice(0,r.firstFailure-1),r.side).feasible,true)}}});
test('limited roster yields incomplete run rather than pass',()=>{const r=simulate(fixture,'B',['Cedar','Nimbus']);assert.equal(r.complete,false);assert.equal(r.ok,false);assert.equal(r.turns,2)});
test('historical sequence result and regression-safe improvement are reproducible',()=>{const p=clone(historicalExercise),r=sequenceRepair(p);assert.equal(r.before.passed,2);assert.equal(r.after.passed,4);assert.deepEqual(r.changes,[{role:'Top',champion:'Ornn'}]);assert.ok(r.before.results.every((q,i)=>!q.ok||r.after.results[i].ok));assert.deepEqual(p,historicalExercise)});
const opponentPools={Top:['OppFlex','OppTop'],Jungle:['OppFlex','OppJungle'],Mid:['OppMid'],Bot:['OppBot'],Support:['OppSupport']};
const opponentPrefix=(bluePick,redPick)=>['Ban 1','Ban 2','Ban 3','Ban 4','Ban 5','Ban 6',bluePick,redPick];
const sequenceRoster=(...champions)=>[...new Set([...defaultRoster(fixture),...champions])];
test('opponent-aware inspection finds exact assignments for both teams and their required flex picks',()=>{
 const state=inspect(fixture,opponentPrefix('Flint','OppFlex'),'B',sequenceRoster('Ban 1','Ban 2','Ban 3','Ban 4','Ban 5','Ban 6','OppFlex'),opponentPools);
 assert.equal(state.feasible,true);assert.equal(state.opponentStatus,'feasible');assert.equal(state.fullyFeasible,true);
 assert.ok(Object.values(state.assignment).includes('Flint'));assert.ok(Object.values(state.opponentAssignment).includes('OppFlex'));
 assert.equal(new Set(Object.values(state.opponentAssignment)).size,5);
});
test('impossible opponent shared-flex pools are reported independently of own feasibility',()=>{
 const impossible={Top:['OppFlex'],Jungle:['OppFlex'],Mid:['OppMid'],Bot:['OppBot'],Support:['OppSupport']};
 const state=inspect(fixture,[],'B',defaultRoster(fixture),impossible);
 assert.equal(state.feasible,true);assert.equal(state.opponentStatus,'infeasible');assert.equal(state.opponentFirstFailure,0);
 assert.equal(state.fullyFeasible,false);assert.equal(state.firstFailure,0);
});
test('valid shared opponent flex is assigned to one role while both roles stay distinct',()=>{
 const state=inspect(fixture,[],'B',defaultRoster(fixture),opponentPools);
 assert.equal(state.opponentStatus,'feasible');assert.equal(new Set(Object.values(state.opponentAssignment)).size,5);
 assert.ok(['Top','Jungle'].includes(Object.keys(state.opponentAssignment).find(r=>state.opponentAssignment[r]==='OppFlex')));
});
test('an opponent pick outside its configured role pools breaks only the modeled opponent lineup',()=>{
 const actions=opponentPrefix('Cedar','Not an opponent pick');
 const state=inspect(fixture,actions,'B',sequenceRoster(...actions),opponentPools);
 assert.equal(state.feasible,true);assert.equal(state.opponentStatus,'infeasible');assert.equal(state.opponentFirstFailure,8);
});
test('opponent pools respect Hard Fearless locks from earlier games',()=>{
 const locked={...opponentPools,Top:['Orion']};
 const state=inspect(fixture,[],'B',defaultRoster(fixture),locked);
 assert.equal(state.opponentStatus,'infeasible');assert.equal(state.opponentFirstFailure,0);
 assert.throws(()=>inspect(fixture,['Orion'],'B',sequenceRoster('Orion'),locked),/locked/);
});
test('legacy sequence calls keep own-team results and mark opponent feasibility unknown',()=>{
 const legacy=inspect(fixture,[],'B',defaultRoster(fixture));
 assert.equal(legacy.feasible,true);assert.equal(legacy.opponentStatus,'unknown');assert.equal(legacy.opponentAssignment,null);
 assert.equal(legacy.fullyFeasible,null);
 const suite=sequenceSuite(fixture);
 assert.equal(suite.results[0].opponentStatus,'unknown');assert.equal(suite.passed,suite.results.filter(r=>r.ok).length);
});
test('modeled opponent picks are chosen from its approved role pools',()=>{
 const bans=['Ban 1','Ban 2','Ban 3','Ban 4','Ban 5','Ban 6'];
 const roster=sequenceRoster(...bans,'OppFlex','OppTop','OppJungle','OppMid','OppBot','OppSupport');
 const choice=nextChoice(fixture,[...bans,'Cedar'],'B',roster,0,opponentPools);
 assert.ok(Object.values(opponentPools).some(pool=>pool.includes(choice)));
});
test('rehearsal UI calls unmodeled opponent feasibility unknown and exposes pool inputs',()=>{
 const page=sequencePage(fixture);
 assert.match(page,/OPPONENT UNKNOWN/);assert.match(page,/unknown \(no pools supplied\)/);
 assert.match(page,/Opponent role pools · optional/);assert.match(page,/Exact matches are conditional on the supplied role pools/);
});
test('joint verifier rejects a champion required by both otherwise feasible teams',()=>{
 const p=clone(fixture);p.game=1;p.history=[];
 p.pools={Top:['Shared'],Jungle:['J1'],Mid:['M1'],Bot:['B1'],Support:['S1']};
 const opp={Top:['Shared'],Jungle:['J2'],Mid:['M2'],Bot:['B2'],Support:['S2']};
 const state=inspect(p,[],'B',defaultRoster(p),opp);
 assert.equal(state.feasible,true);assert.equal(state.opponentFeasible,true);
 assert.equal(state.fullyFeasible,false);assert.equal(state.jointFirstFailure,0);
});
test('joint verifier reassigns an overlapping flex champion to produce ten distinct names',()=>{
 const p=clone(fixture);p.game=1;p.history=[];
 p.pools={Top:['Shared','Alt'],Jungle:['J1'],Mid:['M1'],Bot:['B1'],Support:['S1']};
 const opp={Top:['Shared'],Jungle:['J2'],Mid:['M2'],Bot:['B2'],Support:['S2']};
 const state=inspect(p,[],'B',defaultRoster(p),opp);
 assert.equal(state.fullyFeasible,true);assert.equal(state.assignment.Top,'Alt');
 assert.equal(new Set([...Object.values(state.assignment),...Object.values(state.opponentAssignment)]).size,10);
});
test('joint earliest failure detects a ban that removes the only cross-team alternative',()=>{
 const p=clone(fixture);p.game=1;p.history=[];
 p.pools={Top:['Shared','Alt'],Jungle:['J1'],Mid:['M1'],Bot:['B1'],Support:['S1']};
 const opp={Top:['Shared'],Jungle:['J2'],Mid:['M2'],Bot:['B2'],Support:['S2']};
 const state=inspect(p,['Alt'],'B',defaultRoster(p),opp);
 assert.equal(state.feasible,true);assert.equal(state.opponentFeasible,true);
 assert.equal(state.firstFailure,1);assert.equal(state.jointFirstFailure,1);
 assert.equal(state.fullyFeasible,false);
});
