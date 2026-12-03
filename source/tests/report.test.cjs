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
