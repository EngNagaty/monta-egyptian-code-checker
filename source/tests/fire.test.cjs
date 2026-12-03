const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const project={use:'residential',top_floor_m:17,largest_floor_m2:450,has_basement:false,
 escape_elements:[{unique_id:'exit-example',kind:'exit_door',clear_width_m:0.80,headroom_m:2.10}],
 exit_floors:[{unique_id:'floor-example',exit_count:1}],
 unit_travel:[{unique_id:'unit-example',use:'residential',distance_m:18,path_verified:true}],
 stair_ventilation:[{unique_id:'vent-example',method:'natural',exposure:'street',stairwell_area_m2:10,openings_m2:0}]};
test('T07: four fire acceptance cases, every alert visibly tagged for re-verification',()=>{
 const result=engine.checkFire(project);assert.equal(result.executed,true);
 assert.deepEqual(result.violations.map(v=>v.rule_id),['EG-07','EG-08','EG-09','EG-10']);
 for(const violation of result.violations){assert.equal(violation.rule_status,'pending-2026-reverification');assert.match(violation.status_note_ar,/لإعادة التحقق على نص 2026/);assert(violation.status_note_en);}
});
test('T07: exempt and undetermined gates never execute any fire rule',()=>{
 for(const update of [{top_floor_m:12,largest_floor_m2:350},{top_floor_m:null}]){
   const result=engine.checkFire({...project,...update});assert.equal(result.executed,false);assert.equal(result.violations.length,0);assert.equal(result.reviews.length,0);
 }
});
test('T07: no straight-line travel claim, mechanical ventilation referred, allowances need evidence',()=>{
 assert(engine.checkFire({...project,unit_travel:[{...project.unit_travel[0],path_verified:false}]}).reviews.some(r=>r.rule_id==='EG-09'));
 assert(engine.checkFire({...project,stair_ventilation:[{...project.stair_ventilation[0],method:'mechanical'}]}).reviews.some(r=>r.rule_id==='EG-10'));
 const corridor={unique_id:'corridor-example',kind:'corridor',clear_width_m:1.05,headroom_m:2.10};
 assert(engine.checkFire({...project,escape_elements:[corridor]}).violations.some(v=>v.rule_id==='EG-07'));
 assert(!engine.checkFire({...project,escape_elements:[{...corridor,designed_width_m:1.10,encroachment_m:0.05,encroachment_cause:'handrail'}]}).violations.some(v=>v.rule_id==='EG-07'));
});
test('T07: leaf bounds, occupancy exception and uncertain swing exception',()=>{
 const double={unique_id:'double',kind:'double_door',leaf_widths_m:[0.60,1.20],headroom_m:2.10};
 assert(!engine.checkFire({...project,escape_elements:[double]}).violations.some(v=>v.rule_id==='EG-07'));
 const door={unique_id:'swing',escape_direction:'against',is_residential_unit:false,occupant_load:60};
 assert(!engine.checkFire({...project,escape_doors:[door]}).violations.some(v=>v.check==='door-swing'));
 assert(engine.checkFire({...project,escape_doors:[{...door,occupant_load:61}]}).violations.some(v=>v.check==='door-swing'));
 assert(engine.checkFire({...project,escape_doors:[{...door,occupant_load:null}]}).reviews.some(v=>v.rule_id==='EG-08'));
});
