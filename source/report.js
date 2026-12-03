(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EgyptReport=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const messages={ar:{title:'تقرير فحص مقابل الكود المصري',disclaimer:'فحص مقابل الكود — لا شهادة امتثال — القرار النهائي للمهندس المسؤول',draft:'محاكاة مسودات على بيانات توضيحية — النتائج غير نهائية والقواعد لم يعتمدها مهندس مرخّص.',planning:'فحص التخطيط غير متاح — حمّل جدول قواعد الجهة بمرجع مخطط معتمد.',blocked:'الفحص محجوب — يلزم اعتماد القواعد من مهندس مرخّص.',count:'عدد المخالفات التوضيحية',review:'تحتاج مراجعة بشرية',measured:'المقاس',required:'المطلوب',fix:'الإصلاح المقترح',gate:'بوابة الحريق EG-06',skip:'قواعد الحريق لم تُشغّل',fire:'القيمة من عصر ECP 305 — لإعادة التحقق على نص 2026'},
 en:{title:'Egyptian code check report',disclaimer:'Code check — not a compliance certificate — the final decision belongs to the responsible engineer.',draft:'Draft simulation on illustrative data — results are not final; rules lack licensed engineer approval.',planning:'Planning checks unavailable — load a jurisdiction table with an approved plan reference.',blocked:'Check blocked — licensed engineer rule approval required.',count:'Illustrative violations',review:'Needs human review',measured:'Measured',required:'Required',fix:'Proposed fix',gate:'Fire exemption gate EG-06',skip:'Fire rules not run',fire:'Value from ECP 305 era — pending re-verification against the 2026 text'}};
 function formatMeasurement(value,unit,field,lang='ar'){
   const ar=lang==='ar';
   if(value==null)return '—';
   if(field==='landing_present')return value?(ar?'توجد بسطة':'Landing present'):(ar?'لا توجد بسطة':'Landing missing');
   if(unit==='boolean')return value?(ar?'نعم':'Yes'):(ar?'لا':'No');
   if(unit==='direction'){
     if(value==='with')return ar?'مع اتجاه الهروب':'With escape direction';
     if(value==='against')return ar?'عكس اتجاه الهروب':'Against escape direction';
   }
   const numeric=typeof value==='number'?String(Number((unit==='fraction'?value*100:value).toFixed(6))):String(value);
   if(unit==='fraction')return numeric+'%';
   if(unit==='count'){
     if(field==='consecutive_steps')return ar?numeric+' درجة':numeric+(value===1?' step':' steps');
     if(field==='exit_count')return ar?numeric+' مخرج':numeric+(value===1?' exit':' exits');
     return numeric;
   }
   const label=ar?({'m':'م','m²':'م²'}[unit]||unit):unit;
   return label?numeric+' '+label:numeric;
 }
 function markdown(report,lang='ar'){
   const t=messages[lang],lines=['# '+t.title,'',report['project_name_'+lang]||'','',t.disclaimer,'',t.draft,'',t.planning,''];
   if(report.blocked)return [...lines,t.blocked,report.reason||''].join('\n');
   if(report.guided)lines.push(lang==='ar'?'النطاق: القياسات المدخلة في المحادثة فقط. البنود التي لم تُدخل خارج نطاق التقرير.':'Scope: the report covers measurements supplied in the chat. Unentered items are outside its scope.','');
   lines.push(t.gate+': '+report.gate['message_'+lang],JSON.stringify(report.gate.measured),report.gate['warning_'+lang],'',t.count+': '+report.violations.length,
     (lang==='ar'?'حرجة':'Critical')+': '+report.counts.critical+'; '+(lang==='ar'?'رئيسية':'Major')+': '+report.counts.major+'; '+(lang==='ar'?'بسيطة':'Minor')+': '+report.counts.minor,'');
   if(!report.fire_executed)lines.push(t.skip+' — '+report.fire_skip_reason,'');
   for(const v of report.violations){
     lines.push('## '+v.rule_id+' | '+v.element_unique_id+' | '+v.check,
       v['element_description'+(lang==='en'?'_en':'')],v['code_citation'+(lang==='en'?'_en':'')],v.severity,v['status_note_'+lang]);
     for(const e of v.evidence)lines.push(t.measured+': '+formatMeasurement(e.measured,e.unit,e.field,lang)+' · '+t.required+': '+formatMeasurement(e.required,e.unit,e.field,lang));
     lines.push(t.fix+': '+v.proposed_fix[lang],'');
   }
   lines.push(t.review+': '+report.reviews.length);
   for(const r of report.reviews)lines.push(r.rule_id+' | '+(r.element_unique_id||'—')+' | '+r.reason);
   return lines.join('\n');
 }
 return {messages,markdown,formatMeasurement};
});
