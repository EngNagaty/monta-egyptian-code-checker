(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EgyptWorkflow=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const clone=value=>JSON.parse(JSON.stringify(value));
 const uid=()=>globalThis.crypto.randomUUID();
 function createSession(initial,engine,{illustrative=false,onEvent=()=>{}}={}){
   let project=clone(initial),report,pending=new Map();const events=[],undo=[];
   function append(type,payload,actor){
     const event={event_id:uid(),type,at:new Date().toISOString(),actor:actor||'local-session',rules_version:'0.1.0',project_id:project.project_id||null,...clone(payload)};
     events.push(event);onEvent(clone(event),clone(project));
   }
   function run(actor){
     report=engine.runCheck(project,{illustrative});pending.clear();
     append('check_run',{blocked:!!report.blocked,violation_count:report.violations.length,illustrative},actor);return clone(report);
   }
   function preview(violationId){
     const violation=report.violations.find(v=>v.violation_id===violationId);
     if(!violation)throw Error('Finding is unavailable');
     const reviewOnly=!violation.fix;
     const fix=violation.fix||{unique_id:violation.element_unique_id,id_loss_warning:false,
       changes:violation.evidence.map(item=>({field:item.field,before:item.measured,after:item.required,unit:item.unit}))};
     const token=uid(),proposal={token,violation_id:violationId,rule_id:violation.rule_id,...clone(fix),reviewOnly,
       element_ar:violation.element_description,element_en:violation.element_description_en,level:violation.level,
       illustrative,requires_approval:true};
     for(const change of proposal.changes){
       change.unit ??= violation.evidence.find(item=>item.field===change.field)?.unit || (change.field==='area_m2'?'m²':'m');
     }
     pending.set(token,proposal);append('fix_preview',{rule_id:proposal.rule_id,element_unique_id:proposal.unique_id,violation_id:violationId,proposal:proposal.changes,review_only:reviewOnly});
     return clone(proposal);
   }
   function approve(token,actor){
     if(typeof actor!=='string'||!actor.trim())throw Error('Actor required');
     if(!illustrative||report.blocked)throw Error('Model editing unavailable');
     const proposal=pending.get(token);if(!proposal)throw Error('Preview missing or stale');
     if(proposal.reviewOnly){
       pending.delete(token);
       append('fix_approved',{rule_id:proposal.rule_id,element_unique_id:proposal.unique_id,violation_id:proposal.violation_id,
         decision:'approved',review_only:true,changes:proposal.changes},actor.trim());
       return clone(report);
     }
     const candidate=clone(project),collection=candidate[proposal.collection];
     const target=Array.isArray(collection)?collection.find(el=>el.unique_id===proposal.unique_id):collection;
     if(!target||target.unique_id!==proposal.unique_id)throw Error('Element no longer exists');
     for(const change of proposal.changes){
       if(!Object.hasOwn(target,change.field)||target[change.field]!==change.before||!Number.isFinite(change.after))throw Error('Stale or invalid proposal');
       target[change.field]=change.after;
     }
     const transactionId=uid();undo.push({before:clone(project),transactionId});project=candidate;pending.clear();
     append('fix_approved',{transaction_id:transactionId,rule_id:proposal.rule_id,element_unique_id:proposal.unique_id,violation_id:proposal.violation_id,changes:proposal.changes,decision:'approved',
       id_loss_warning:proposal.id_loss_warning,applied_to:'illustrative-json-only'},actor.trim());
     append('change_applied',{transaction_id:transactionId,element_unique_id:proposal.unique_id,changes:proposal.changes},actor.trim());
     run(actor.trim());return clone(report);
   }
   function decline(token,actor){
     const proposal=pending.get(token);if(!proposal)throw Error('Preview missing or stale');
     if(typeof actor!=='string'||!actor.trim())throw Error('Actor required');
     pending.delete(token);append('fix_declined',{rule_id:proposal.rule_id,element_unique_id:proposal.unique_id,violation_id:proposal.violation_id,decision:'declined',review_only:proposal.reviewOnly},actor.trim());
   }
   function undoLast(actor){
     if(typeof actor!=='string'||!actor.trim())throw Error('Actor required');
     const previous=undo.pop();if(!previous)return false;
     project=previous.before;append('change_undone',{transaction_id:previous.transactionId},actor.trim());run(actor.trim());return true;
   }
   run();
   return {run,preview,approve,decline,undoLast,snapshot:()=>clone(project),report:()=>clone(report),events:()=>clone(events),canUndo:()=>undo.length>0,
     clearHistory(){events.length=0;pending.clear();}};
 }
 return {createSession};
});
