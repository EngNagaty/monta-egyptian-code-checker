'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {createReviewSession,prepareOfficeIndex,approveOfficeIndex} = require('../revit/review-core.cjs');
const catalogue = require('../rules.json');
const {bad} = require('../fixtures/projects.cjs');

function mockHost() {
  const document = {documentId:'fixture-document',revision:'1'};
  let width = 0.70;
  const transactions = [];
  return {
    document,
    transactions,
    context:()=>document,
    readParameter:()=>width,
    changeWidth(value){width=value;},
    applyInTransaction(changes, context) {
      transactions.push({changes,context});
      width=changes[0].after;
      return {committed:true};
    }
  };
}

const change = {uniqueId:'fixture-door-unique-id',parameter:'fixture-width',before:0.70,after:0.80};
const confirm = plan => ({token:plan.token,actor:'Fixture reviewer',confirmed:true});
function makeRulesForMockTransaction() {
  return catalogue.map(rule=>({...rule,status:'approved',approved_by:'Synthetic test only',approved_at:'2026-01-01'}));
}

test('The native bridge core respects the rule approval gate for real projects',()=>{
  const host=mockHost();
  const session=createReviewSession(host);
  const plan=session.preview({changes:[change]});
  assert.equal(session.inspect(bad).blocked,true);
  assert.throws(()=>session.apply(plan.token,confirm(plan)),/engineer approval/);
  assert.equal(host.transactions.length,0);
});

test('Preview is immutable and one matching approval delegates one atomic edit',()=>{
  const host=mockHost();
  const session=createReviewSession(host,makeRulesForMockTransaction());
  const proposal={changes:[{...change}]};
  const preview=session.preview(proposal);
  assert.equal(host.transactions.length,0);
  assert.throws(()=>{preview.changes[0].after=1;},TypeError);
  proposal.changes[0].after=1;
  assert.throws(()=>session.apply(preview.token,{...confirm(preview),token:'other'}),/Confirm/);
  assert.equal(session.apply(preview.token,confirm(preview)).committed,true);
  assert.equal(host.transactions.length,1);
  assert.equal(host.readParameter(),0.80);
  assert.throws(()=>session.apply(preview.token,confirm(preview)),/Confirm/);
});

test('Declined, stale and replacement previews do not write to the host',()=>{
  const host=mockHost();
  const session=createReviewSession(host,makeRulesForMockTransaction());
  const declined=session.preview({changes:[change]});
  session.decline(declined.token);
  assert.throws(()=>session.apply(declined.token,confirm(declined)),/Confirm/);
  const stale=session.preview({changes:[change]});
  host.document.revision='2';
  assert.throws(()=>session.apply(stale.token,confirm(stale)),/active model changed/);
  const edited=session.preview({changes:[change]});
  host.changeWidth(0.75);
  assert.throws(()=>session.apply(edited.token,confirm(edited)),/affected value changed/);
  const replacement=session.preview({changes:[change],replacements:[{uniqueId:change.uniqueId,elementId:'fixture-id',reason:'Fixture removal'}]});
  assert.equal(replacement.replacements[0].elementId,'fixture-id');
  assert.throws(()=>session.apply(replacement.token,confirm(replacement)),/Recreating elements/);
  assert.equal(host.transactions.length,0);
});

test('An office index needs source references and explicit approval tied to this revision',()=>{
  const input={officeId:'fixture-office',version:'1',types:[{uniqueId:'fixture-family-type',category:'Doors',name:'Fixture door',sourceRef:'Fixture template'}]};
  const draft=prepareOfficeIndex(input);
  assert.throws(()=>approveOfficeIndex(draft,{confirmed:true,actor:'Fixture reviewer',digest:'other'}),/exact index revision/);
  assert.throws(()=>prepareOfficeIndex({...input,types:[...input.types,...input.types]}),/distinct UniqueId/);
  const approved=approveOfficeIndex(draft,{confirmed:true,actor:'Fixture reviewer',digest:draft.digest});
  assert.equal(approved.index.digest,draft.digest);
  assert.throws(()=>{approved.index.types[0].name='different';},TypeError);
  assert.notEqual(prepareOfficeIndex({...input,version:'2'}).digest,draft.digest);
});
