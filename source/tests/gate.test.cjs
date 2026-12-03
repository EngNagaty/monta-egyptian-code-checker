const {test}=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const base={use:'residential',top_floor_m:12,largest_floor_m2:350,has_basement:true,basement_depth_m:2};
test('T02: all three conditions required; three acceptance cases',()=>{
  assert.equal(engine.checkExemption(base).exempt,true);
  assert.equal(engine.checkExemption({...base,largest_floor_m2:450}).exempt,false);
  assert.equal(engine.checkExemption({...base,top_floor_m:17}).exempt,false);
  assert.equal(engine.checkExemption({...base,basement_depth_m:3.01}).exempt,false);
});
test('T02: inclusive boundaries, every floor including basement, no basement is explicit',()=>{
  assert.equal(engine.checkExemption({...base,top_floor_m:16,largest_floor_m2:400,basement_depth_m:3}).exempt,true);
  assert.equal(engine.checkExemption({...base,floor_areas_m2:[350,401,300]}).exempt,false);
  const gate=engine.checkExemption({...base,has_basement:false,basement_depth_m:undefined});
  assert.equal(gate.exempt,true);assert.equal(gate.measured.basement_depth_m,null);
});
test('T02: no exemption from missing, malformed, negative, nonfinite or out-of-scope data',()=>{
  for(const key of ['top_floor_m','largest_floor_m2','basement_depth_m']){
    for(const value of [undefined,null,'12',NaN,Infinity,-1])assert.equal(engine.checkExemption({...base,[key]:value}).exempt,null);
  }
  assert.equal(engine.checkExemption({...base,use:'unknown'}).exempt,null);
  assert.equal(engine.checkExemption({...base,floor_areas_m2:[350,null]}).exempt,null);
});
