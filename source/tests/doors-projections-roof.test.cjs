const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const door={unique_id:'door-example',serves_use:'living',clear_width_m:0.70};
const projection={unique_id:'projection-example',type:'balcony',depth_m:1.50,height_m:4,neighbor_distance_m:1.5,railing_m:0.90,floor_above_pavement:2,intrudes_courtyard_or_setback:false};
const roof={unique_id:'roof-example',classification:'service',area_m2:35,ground_floor_m2:100,forms_residential_unit:false};
test('T06: five acceptance cases',()=>{
  assert.equal(engine.checkDoors([door]).violations[0].evidence[0].required,0.80);
  assert.equal(engine.checkDoors([{...door,serves_use:'kitchen',clear_width_m:0.60}]).violations[0].evidence[0].required,0.70);
  assert.equal(engine.checkProjections([projection],20).violations[0].evidence[0].required,1.25);
  assert.equal(engine.checkRoofServices(roof).violations[0].evidence[0].required,0.25);
  assert(engine.checkRoofServices({...roof,classification:'residential',area_m2:20}).violations.some(v=>v.check==='residential-use'));
});
test('T06: exact limits, missing data, no guessed classifications',()=>{
  assert.equal(engine.checkDoors([{...door,clear_width_m:0.80}]).violations.length,0);
  assert(engine.checkDoors([{...door,clear_width_m:null}]).reviews.length);
  assert(engine.checkDoors([{...door,serves_use:null}]).reviews.length);
  assert(engine.checkRoofServices({...roof,classification:null}).reviews.length);
  assert.equal(engine.checkRoofServices({...roof,area_m2:25}).violations.length,0);
  assert.equal(engine.checkProjections([{...projection,depth_m:1.25}],20).violations.length,0);
  assert(engine.checkProjections([projection],null).reviews.length);
});
test('T06: tower ratio, cornice band and railing increments use separate scopes',()=>{
  assert.equal(engine.checkProjections([{...projection,type:'tower',depth_m:0.6}],10).violations[0].evidence[0].required,0.5);
  const cornice={unique_id:'cornice',type:'cornice',is_ground_floor:true,depth_m:0.2,height_m:2.5};
  assert.equal(engine.checkProjections([cornice],10).violations.length,1);
  assert.equal(engine.checkProjections([cornice],11).violations.length,0);
  assert(engine.checkProjections([{...projection,depth_m:1,floor_above_pavement:6}],20).violations[0].evidence.some(e=>e.field==='railing_m'&&Math.abs(e.required-0.95)<1e-10));
});
