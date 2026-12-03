const {test}=require('node:test');const assert=require('node:assert/strict');
const engine=require('../engine.js').createEngine(require('../rules.json'));
const projects=require('../fixtures/projects.cjs');const {markdown}=require('../report.js');
test('T08: seeded report and downloadable Markdown contain 19 individual violations and disclaimer',()=>{
 const report=engine.runCheck(projects.bad,{illustrative:true});
 assert.equal(report.violations.length,19);assert.equal(report.reviews.length,0);
 const text=markdown(report);assert.equal((text.match(/^## EG-/gm)||[]).length,19);
 assert.match(text,/لا شهادة امتثال/);assert.match(text,/لإعادة التحقق على نص 2026/);
 for(const violation of report.violations){assert(text.includes(violation.element_unique_id));assert(text.includes(violation.code_citation));}
});
test('T08: importing real projects cannot bypass engineer approval and planning remains unavailable',()=>{
 const report=engine.runCheck({...projects.bad,illustrative:false});
 assert.equal(report.blocked,true);assert.equal(report.violations.length,0);assert.equal(report.gate,null);
 assert.match(markdown(report),/الفحص محجوب/);assert.equal(report.planning,'unavailable');
});
test('Readable measurements and single fire citations appear in both Markdown languages',()=>{
 const report=engine.runCheck(projects.bad,{illustrative:true});
 for(const violation of report.violations.filter(v=>/^EG-(07|08|09|10)$/.test(v.rule_id))){
   assert.equal(violation.code_citation.match(/ECP 305/g).length,1);
   assert.equal(violation.code_citation_en.match(/ECP 305/g).length,1);
 }
 for(const language of ['ar','en']){
   const text=markdown(report,language);
   assert.match(text,/35%/);
   const measurements=text.split('\n').filter(line=>/^(المقاس|Measured):/.test(line));
   assert.doesNotMatch(measurements.join('\n'),/\b(fraction|count|boolean)\b/);
   assert.match(text,language==='ar'?/15 درجة/:/15 steps/);
 }
});
test('Roof checks start only when roof data is supplied and retain the seeded roof violation',()=>{
 const project=structuredClone(projects.bad);
 delete project.roof_services;
 const report=engine.runCheck(project,{illustrative:true});
 assert.equal(report.blocked,undefined);
 assert(![...report.violations,...report.reviews].some(v=>v.rule_id==='EG-12'));
 project.roof_services={unique_id:'roof-placeholder'};
 assert(!engine.runCheck(project,{illustrative:true}).reviews.some(v=>v.rule_id==='EG-12'));
 project.roof_services=structuredClone(projects.bad.roof_services);
 assert(engine.runCheck(project,{illustrative:true}).violations.some(v=>v.rule_id==='EG-12'));
});
