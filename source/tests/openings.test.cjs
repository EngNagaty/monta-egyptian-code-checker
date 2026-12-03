const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const window={unique_id:'window-example',area_m2:1,exposure:'street',sill_m:0.90,has_railing:false};
const room={unique_id:'room-example',use:'living',area_m2:20,openings:[window]};
test('T04: four acceptance cases',()=>{
  let result=engine.checkOpenings([room]);assert.equal(result.violations.length,1);
  assert.equal(result.violations[0].evidence[0].deficit,0.03);
  assert.equal(engine.checkOpenings([{...room,use:'bathroom',openings:[]}]).violations.length,1);
  assert.equal(engine.checkOpenings([{...room,area_m2:8,openings:[{...window,sill_m:0.80}]}]).violations.length,1);
  result=engine.checkOpenings([{...room,area_m2:4.444444444444445,openings:[{...window,area_m2:0.40}]}]);
  assert.equal(result.violations.length,1);assert.equal(result.violations[0].evidence[0].field,'single_opening_m2');
});
test('T04: exact bounds and guarded low sill, no invented exposure or mechanical result',()=>{
  const exact={...room,area_m2:12.5};assert.equal(engine.checkOpenings([exact]).violations.length,0);
  const guarded={...exact,openings:[{...window,sill_m:0.8,has_railing:true,railing_height_m:0.90}]};
  assert.equal(engine.checkOpenings([guarded]).violations.length,0);
  assert(engine.checkOpenings([{...guarded,openings:[{...window,exposure:'unknown'}]}]).reviews.length);
  assert(engine.checkOpenings([{...room,mechanical_ventilation:true}]).reviews.length);
  assert.equal(engine.checkOpenings([{...room,openings:[{...window,mechanical_only:true}]}]).violations.length,1);
});
