const {test}=require('node:test');const assert=require('node:assert/strict');
const {metrics}=require('../scripts/accuracy.cjs');const expected=require('../fixtures/seeded-ground-truth.json').expected;
const {createLog,verify}=require('../audit.js');
test('T12: 19 independent expectations; measure actual predictions, no missing critical',()=>{
 const engine=require('../engine.js').createEngine(require('../rules.json'));
 const actual=engine.runCheck(require('../fixtures/projects.cjs').bad,{illustrative:true}).violations.map(v=>v.violation_id);
 const result=metrics(actual,expected);assert.equal(result.precision,1);assert.equal(result.recall,1);assert.equal(result.missed_critical,0);
 const missing=metrics(actual.filter(id=>!id.startsWith('EG-07|escape-door')),expected);
 assert.equal(missing.missed_critical,1);assert(missing.recall<1);
 const duplicates=metrics([...actual,actual[0],'invented'],expected);assert.equal(duplicates.false_positive,2);assert(duplicates.precision<1);
});
test('T12: hash-linked append-only log is isolated from edits; tampering and reordering detected',async()=>{
 const persisted=[];const log=createLog([],entries=>persisted.push(entries));
 await log.append({type:'check_run',actor:'Illustrative operator',at:new Date().toISOString(),rules_version:'0.1.0'});
 await log.append({type:'fix_approved',actor:'Illustrative operator',at:new Date().toISOString(),element_unique_id:'door-a'});
 const entries=await log.snapshot();assert.equal((await verify(entries)).valid,true);
 entries[0].event.actor='tampered';assert.equal((await verify(entries)).valid,false);
 assert.equal((await verify(await log.snapshot())).valid,true);
 assert.equal((await verify((await log.snapshot()).reverse())).valid,false);
 const restored=createLog(persisted.at(-1));await restored.ready;assert.equal((await restored.snapshot()).length,2);
 await assert.rejects(createLog(entries).ready);
});
