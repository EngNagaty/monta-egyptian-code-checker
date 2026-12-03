const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const project=require('../fixtures/projects.cjs').bad;
const {createSession}=require('../workflow.js');
test('T09: preview makes no change; explicit approval changes exactly one door; one undo restores it',()=>{
 const session=createSession(project,engine,{illustrative:true});const before=session.snapshot();
 const violation=session.report().violations.find(v=>v.rule_id==='EG-05');
 const proposal=session.preview(violation.violation_id);assert.deepEqual(session.snapshot(),before);
 assert.throws(()=>session.approve(proposal.token,''));assert.deepEqual(session.snapshot(),before);
 session.approve(proposal.token,'Illustrative operator');
 const expected=structuredClone(before);expected.doors.find(d=>d.unique_id===violation.element_unique_id).clear_width_m=0.80;
 assert.deepEqual(session.snapshot(),expected);
 assert.equal(session.events().filter(e=>e.type==='fix_approved').length,1);
 assert.throws(()=>session.approve(proposal.token,'Illustrative operator'));
 assert.equal(session.undoLast('Illustrative operator'),true);assert.deepEqual(session.snapshot(),before);
});
test('T09: stair ID warning precedes approval; decline has no model effect and remains auditable',()=>{
 const session=createSession(project,engine,{illustrative:true});const before=session.snapshot();
 const violation=session.report().violations.find(v=>v.rule_id==='EG-04');
 const proposal=session.preview(violation.violation_id);assert.equal(proposal.id_loss_warning,true);
 session.decline(proposal.token,'Illustrative operator');assert.deepEqual(session.snapshot(),before);
 assert.equal(session.events().filter(e=>e.type==='fix_declined').length,1);
 assert.equal(session.events().filter(e=>e.type==='change_applied').length,0);
 const events=session.events();events[0].actor='mutated';assert.notEqual(session.events()[0].actor,'mutated');
});
