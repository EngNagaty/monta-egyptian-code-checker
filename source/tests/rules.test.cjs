const {test}=require('node:test');
const assert=require('node:assert/strict');
const rules=require('../rules.json');
const {validateRules,approvalReady}=require('../scripts/validate-rules.cjs');
test('T01: 20/20 structurally valid draft rules, none falsely approved',()=>{
  assert.deepEqual(validateRules(rules),[]);
  assert.equal(rules.length,20);
  assert.equal(rules.filter(approvalReady).length,0);
  assert.deepEqual(['Must','Should','Could'].map(p=>rules.filter(r=>r.priority===p).length),[12,5,3]);
});
test('T01: missing approved_by is rejected for every rule',()=>{
  for(let i=0;i<rules.length;i++){
    const altered=structuredClone(rules);delete altered[i].approved_by;
    assert(validateRules(altered).some(error=>error.includes('approved_by')));
  }
});
test('T01: missing fields, duplicates, illegal states and hidden thresholds rejected',()=>{
  for(const key of ['code','edition','status','severity','parameters','pass_logic','fix_template','approved_at','version']){
    const altered=structuredClone(rules);delete altered[0][key];assert(validateRules(altered).length);
  }
  const altered=structuredClone(rules);altered[19].parameters={invented:1};assert(validateRules(altered).length);
  altered[19].parameters={};altered[1].rule_id=altered[0].rule_id;assert(validateRules(altered).length);
  const unapproved=structuredClone(rules);unapproved[0].status='approved';assert(validateRules(unapproved).length);
});
