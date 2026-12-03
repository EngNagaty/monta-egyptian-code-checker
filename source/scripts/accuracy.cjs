const fs=require('node:fs');const path=require('node:path');
const groundTruth=require('../fixtures/seeded-ground-truth.json');
function metrics(actual,expected){
  const expectedIds=new Set(expected.map(row=>row.id)),seen=new Set();let tp=0,fp=0;
  for(const id of actual){if(expectedIds.has(id)&&!seen.has(id)){tp++;seen.add(id);}else fp++;}
  const missing=expected.filter(row=>!seen.has(row.id));
  return {expected:expected.length,reported:actual.length,true_positive:tp,false_positive:fp,false_negative:missing.length,
    precision:actual.length?tp/actual.length:null,recall:expected.length?tp/expected.length:null,
    missed_critical:missing.filter(row=>row.severity==='critical').length,missing:missing.map(row=>row.id)};
}
module.exports={metrics};
if(require.main===module){
 const engine=require('../engine.js').createEngine(require('../rules.json'));
 const report=engine.runCheck(require('../fixtures/projects.cjs').bad,{illustrative:true});
 const result={scope:'synthetic fixture only; not evidence of real-model or legal accuracy',engineer_approved:false,
   ...metrics(report.violations.map(v=>v.violation_id),groundTruth.expected),real_model_precision:null,real_model_recall:null};
 fs.mkdirSync(path.join(__dirname,'../artifacts'),{recursive:true});
 fs.writeFileSync(path.join(__dirname,'../artifacts/accuracy.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result,null,2));
 process.exitCode=result.recall>=0.95&&result.precision>=0.90&&result.missed_critical===0?0:1;
}
