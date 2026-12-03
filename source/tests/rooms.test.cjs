const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const room={unique_id:'illustrative-room',use:'living',clear_height_m:2.55,area_m2:6,smallest_dimension_m:2.4};
test('T03: living height and area give two element-level violations with exact deficits',()=>{
  const height=engine.checkRoomHeights([room]),size=engine.checkRoomSizes([room]);
  assert.equal(height.violations.length,1);assert.equal(size.violations.length,1);
  assert.equal(height.violations[0].evidence[0].deficit,0.15);
  assert.equal(size.violations[0].evidence[0].deficit,1.5);
  for(const violation of [...height.violations,...size.violations]){
    assert(violation.code_citation);assert.equal(violation.element_unique_id,room.unique_id);assert(violation.proposed_fix.ar);
  }
});
test('T03: bathroom exception and undersized kitchen',()=>{
  assert.equal(engine.checkRoomHeights([{...room,use:'bathroom',clear_height_m:2.40}]).violations.length,0);
  const kitchen={...room,use:'kitchen',clear_height_m:2.7,area_m2:2.2,smallest_dimension_m:1.4};
  assert.equal(engine.checkRoomHeights([kitchen]).violations.length,0);
  assert.equal(engine.checkRoomSizes([kitchen]).violations.length,1);
});
test('T03: exact minimums, missing classification and measurement are not passes',()=>{
  const exact={...room,clear_height_m:2.70,area_m2:7.5,smallest_dimension_m:2.5};
  assert.equal(engine.checkRoomHeights([exact]).violations.length,0);
  assert.equal(engine.checkRoomSizes([exact]).violations.length,0);
  const unknown={...exact,use:null};assert.equal(engine.checkRoomHeights([unknown]).reviews.length,1);
  assert.equal(engine.checkRoomSizes([unknown]).reviews.length,1);
  assert(engine.checkRoomSizes([{...exact,area_m2:null}]).reviews.length);
  assert.equal(engine.checkRoomHeights([{...exact,sloped_fraction:0.26,is_top_floor:true}]).violations.length,1);
});
