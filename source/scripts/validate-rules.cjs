const fs=require('node:fs');
const path=require('node:path');
const schema=require('../rules.schema.json');
function validate(value,spec,at='$',errors=[]){
  const type=value===null?'null':Array.isArray(value)?'array':typeof value;
  if(spec.type && ![].concat(spec.type).includes(type)){errors.push(`${at}: expected ${spec.type}`);return errors;}
  if(spec.enum && !spec.enum.includes(value))errors.push(`${at}: invalid enum`);
  if(type==='string'){
    if(spec.minLength && value.trim().length<spec.minLength)errors.push(`${at}: empty string`);
    if(spec.pattern && !new RegExp(spec.pattern).test(value))errors.push(`${at}: invalid pattern`);
  }
  if(type==='array'){
    if(value.length<(spec.minItems??0)||value.length>(spec.maxItems??Infinity))errors.push(`${at}: invalid item count`);
    if(spec.items)value.forEach((item,i)=>validate(item,spec.items,`${at}[${i}]`,errors));
  }
  if(type==='object'){
    for(const key of spec.required||[])if(!Object.hasOwn(value,key))errors.push(`${at}.${key}: required`);
    for(const key of Object.keys(value)){
      if(spec.properties?.[key])validate(value[key],spec.properties[key],`${at}.${key}`,errors);
      else if(spec.additionalProperties===false)errors.push(`${at}.${key}: unexpected`);
    }
  }
  return errors;
}
function validateRules(rules){
  const errors=validate(rules,schema);
  if(!Array.isArray(rules))return errors;
  const ids=new Set();
  rules.forEach(rule=>{
    if(!rule || typeof rule!=='object')return;
    if(ids.has(rule.rule_id))errors.push(`${rule.rule_id}: duplicate`);ids.add(rule.rule_id);
    const number=Number(rule.rule_id?.slice(3));
    if(number>=13 && Object.keys(rule.parameters||{}).length)errors.push(`${rule.rule_id}: thresholds forbidden in structure-only rule`);
    if(number>=7&&number<=10&&rule.status!=='pending-2026-reverification')errors.push(`${rule.rule_id}: fire re-verification status required`);
    if(number>=13&&rule.status!=='blocked')errors.push(`${rule.rule_id}: unavailable rule must remain blocked`);
    if(rule.status==='approved'&&!approvalReady(rule))errors.push(`${rule.rule_id}: engineer approval missing or invalid`);
  });
  return errors;
}
function approvalReady(rule){
  return rule.status==='approved' && typeof rule.approved_by==='string' && rule.approved_by.trim().length>0 &&
    !/[\[\]<>]|placeholder|اسم المهندس/i.test(rule.approved_by) &&
    typeof rule.approved_at==='string' && /^\d{4}-\d{2}-\d{2}$/.test(rule.approved_at) &&
    Number.isFinite(Date.parse(rule.approved_at)) && new Date(rule.approved_at).toISOString().slice(0,10)===rule.approved_at;
}
module.exports={validateRules,approvalReady};
if(require.main===module){
  const rules=JSON.parse(fs.readFileSync(process.argv[2]||path.join(__dirname,'../rules.json'),'utf8'));
  const errors=validateRules(rules);
  console.log(JSON.stringify({structural_passed:errors.length===0,rules:rules.length,runtime_approved:rules.filter(approvalReady).length,errors},null,2));
  process.exitCode=errors.length?1:0;
}
