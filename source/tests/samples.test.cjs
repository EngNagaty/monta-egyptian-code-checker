const {test}=require('node:test');const assert=require('node:assert/strict');
const projects=require('../fixtures/projects.cjs');const engine=require('../engine.js').createEngine(require('../rules.json'));
test('T11: illustrative samples, exempt gate measurements and eight-floor tower',()=>{
 for(const project of Object.values(projects))assert.equal(project.illustrative,true);
 const ok=engine.runCheck(projects.ok,{illustrative:true});assert.equal(ok.gate.exempt,true);
 assert.deepEqual(ok.gate.measured,{top_floor_m:12,largest_floor_m2:350,basement_depth_m:2,has_basement:true});
 assert.equal(ok.fire_executed,false);assert.equal(ok.violations.length,0);assert.equal(ok.reviews.length,0);
 assert.equal(projects.tower.floors,8);assert.equal(projects.tower.stairs[0].units_per_floor,4);
 const tower=engine.runCheck(projects.tower,{illustrative:true});assert.equal(tower.gate.exempt,false);assert.equal(tower.fire_executed,true);assert.equal(tower.violations.length,0);assert.equal(tower.reviews.length,0);
 const seeded=engine.runCheck(projects.bad,{illustrative:true});assert.equal(seeded.violations.length,19);
 assert.equal(new Set(seeded.violations.map(v=>v.element_unique_id)).size,19);
 assert(!seeded.violations.some(v=>v.rule_id==='EG-06'));
});
test('A 9 m basement alone makes the same small building ineligible for exemption', () => {
 const report = engine.runCheck(projects.deepBasement, {illustrative:true});
 assert.equal(report.gate.exempt, false);
 assert.deepEqual(report.gate.measured, {top_floor_m:12, largest_floor_m2:350, basement_depth_m:9, has_basement:true});
 assert.match(report.gate.message_ar, /^غير معفى/);
 assert.equal(report.fire_executed, true);
});
