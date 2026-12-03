const {test}=require('node:test');const assert=require('node:assert/strict');
const rules=require('../rules.json');const engine=require('../engine.js').createEngine(rules);
test('T10: all 20 rules exist; Should and Could have no numeric thresholds',()=>{
 assert.equal(rules.length,20);assert.deepEqual(rules.slice(12).map(r=>r.parameters),Array.from({length:8},()=>({})));
 assert.equal(rules.find(r=>r.rule_id==='EG-19').status,'blocked');
});
test('T10: measured route has no legal threshold and no pass/fail; fire rating only checks data',()=>{
 assert.deepEqual(engine.measurePolyline([[0,0],[3,0],[3,4]]),{status:'measurement-only',distance_m:7});
 assert.equal(engine.measurePolyline([[0,0],[Infinity,1]]).status,'needs-review');
 const ratings=engine.checkFireRatingData([{unique_id:'wall',fire_rating:''},{unique_id:'door',fire_rating:'provided by engineer'}]);
 assert.deepEqual(ratings.map(r=>r.status),['data-missing','data-present-not-assessed']);
});
