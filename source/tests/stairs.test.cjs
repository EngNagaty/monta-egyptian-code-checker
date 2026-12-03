const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const stair={unique_id:'stair-example',construction:'component',tread_m:0.27,riser_m:0.17,consecutive_steps:14,handrail_m:0.90,headroom_m:2.10,width_m:1.10,units_per_floor:4,landing_present:true,landing_length_m:1.08};
test('T05: steps, handrail and widths acceptance cases',()=>{
  assert.equal(engine.checkStairs([{...stair,consecutive_steps:15,landing_present:false}]).violations.length,1);
  assert.equal(engine.checkStairs([{...stair,handrail_m:0.80}]).violations[0].severity,'major');
  const wider=engine.checkStairs([{...stair,units_per_floor:5}]);
  assert.equal(wider.violations[0].severity,'critical');assert.equal(wider.violations[0].evidence[0].required,1.30);
  assert.equal(engine.checkStairs([stair]).violations.length,0);
});
test('T05: sketch and unknown stairs require review, never a pass; missing measurements',()=>{
  for(const construction of ['sketch',null]){
    const result=engine.checkStairs([{...stair,construction,width_m:0.1}]);
    assert.equal(result.violations.length,0);assert.equal(result.reviews.length,1);
  }
  assert(engine.checkStairs([{...stair,handrail_m:null}]).reviews.length);
  assert.equal(engine.checkStairs([{...stair,landing_length_m:1}]).violations.length,1);
});
test('A missing required landing is reported explicitly, including with excessive steps',()=>{
  const atLimit=engine.checkStairs([{...stair,landing_present:false}]).violations;
  assert.equal(atLimit.length,1);
  assert.equal(atLimit[0].check,'landing-missing');
  assert.deepEqual(atLimit[0].evidence,[{field:'landing_present',measured:false,required:true,unit:'boolean'}]);
  const overLimit=engine.checkStairs([{...stair,consecutive_steps:15,landing_present:false}]).violations;
  assert.equal(overLimit.length,1);
  assert(overLimit[0].evidence.some(item=>item.field==='landing_present'));
  assert.equal(engine.checkStairs([{...stair,consecutive_steps:8,landing_present:false,landing_required:true}]).violations[0].check,'landing-missing');
});
test('T05: independently detect critical width and headroom violations',()=>{
  for(const mutation of [{width_m:1.09},{headroom_m:2.09}]){
    const result=engine.checkStairs([{...stair,...mutation}]);
    assert.equal(result.violations.length,1);assert.equal(result.violations[0].severity,'critical');
    assert.equal(result.violations[0].fix.id_loss_warning,true);
  }
});
