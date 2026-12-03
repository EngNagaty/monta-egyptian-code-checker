(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const clone=value=>JSON.parse(JSON.stringify(value));
 const engine=EgyptCode.createEngine(EGYPT_RULES);
 const copy={
  ar:{version:'v0.1 · نموذج للمراجعة',title:'فاحص الكود المصري',intro:'راجع القياسات، افهم مصدر كل تنبيه، وعاين التغيير قبل الموافقة عليه.',
    samples:'ابدأ بمشروع توضيحي',bad:'مشروع فيه مخالفات شائعة',ok:'عمارة صغيرة معفاة — توضيحي',tower:'برج سكني 8 طوابق — توضيحي',
    importTitle:'فحص ملف مشروع محلي',importNote:'ملف JSON بقياسات العناصر، وليس ملف Revit مباشرًا. المشاريع المستوردة لا تُفحص قبل اعتماد القواعد هندسيًا؛ يمكن قراءة البيانات محليًا فقط.',
    chooseFile:'اختيار ملف JSON من جهازك',jsonData:'بيانات المشروع بصيغة JSON',run:'فحص المشروع المستورد',exportProject:'تنزيل بيانات المشروع',
    report:'نتائج المحاكاة التوضيحية',download:'تنزيل التقرير Markdown',footer:'المباني السكنية فقط · لا فحص إنشائي أو كهربائي أو ميكانيكي · لا اتصال بخدمات خارجية',
    invalid:'تعذر قراءة المشروع. اختر كائن JSON صالحًا لا يتجاوز 1 ميجابايت.',
    critical:'حرجة',major:'رئيسية',minor:'بسيطة',total:'مخالفة توضيحية',reviewCount:'مراجعة بشرية',
    gateHeight:'ارتفاع أعلى دور',gateArea:'أكبر مساحة دور',gateBasement:'عمق البدروم',noBasement:'لا يوجد بدروم — مُصرّح بذلك',
    view:'العنصر',citation:'المرجع',measured:'المقاس',required:'المطلوب',fix:'الإصلاح المقترح',reviewNote:'بيانات ناقصة أو حالة خارج الفحص الآلي — يلزم تصنيف أو مراجعة مهندس.',
    fireNotRun:'قواعد الحريق لم تُشغّل',exempt:'المشروع معفى وفق بوابة EG-06',unknownGate:'تعذر حسم الإعفاء — لا تُشغّل قواعد الحريق',
    approval:'لا قواعد معتمدة هندسيًا في هذه النسخة. نتائج الأمثلة توضيحية فقط.',noFindings:'لم تُرصد مخالفات في القياسات المتاحة للأمثلة. هذه ليست شهادة امتثال.',
    privacy:'الخصوصية: تُعالج بيانات المشروع في متصفحك، ولا تُرسل إلى خادم. تعمل النسخة دون اتصال.',
    missingInput:'بيانات غير صالحة أو ناقصة — لم يُنفّذ الفحص.',
    fields:{clear_height_m:'الارتفاع الصافي',area_m2:'المساحة',smallest_dimension_m:'أصغر بُعد',sloped_fraction:'نسبة السقف المائل',opening_fraction:'نسبة الفتحات',single_opening_m2:'مساحة الفتحة الواحدة',sill_m:'ارتفاع العتبة',railing_height_m:'ارتفاع درابزين النافذة',tread_m:'النائمة',riser_m:'القائمة',consecutive_steps:'الدرجات المتتالية',handrail_m:'درابزين السلم',headroom_m:'الارتفاع الصافي للمسار',width_m:'عرض الشوط',landing_length_m:'طول البسطة',clear_width_m:'العرض الصافي',depth_m:'عمق البروز',height_m:'ارتفاع البروز',neighbor_distance_m:'المسافة إلى الجار',railing_m:'ارتفاع الدرابزين',street_width_m:'عرض الطريق',roof_fraction:'نسبة خدمات السطح',forms_residential_unit:'يشكل وحدة سكنية',intrudes_courtyard_or_setback:'يتعدى الفناء أو الارتداد',leaf_width_m:'عرض ورقة الباب',exit_count:'عدد المخارج',escape_direction:'اتجاه الفتح',distance_m:'مسافة المسار',ventilation_fraction:'نسبة التهوية',courtyard_min_dimension_m:'أصغر بُعد للفناء',trap_area_m2:'مساحة الشخشيخة'}},
  en:{version:'v0.1 · Review prototype',title:'Egyptian Code Checker',intro:'Inspect measurements, trace each finding to its source, and preview changes before approval.',
    samples:'Start with an illustrative project',bad:'Project with common violations',ok:'Small exempt building — illustrative',tower:'8-storey residential tower — illustrative',
    importTitle:'Inspect a local project file',importNote:'JSON element measurements, not a direct Revit file. Imported projects cannot be checked until rules receive licensed engineer approval. Data stays local.',
    chooseFile:'Choose a local JSON file',jsonData:'Project data as JSON',run:'Check imported project',exportProject:'Download project data',
    report:'Illustrative simulation results',download:'Download Markdown report',footer:'Residential buildings only · No structural, electrical or mechanical checks · No external service calls',
    invalid:'Cannot read this project. Choose a valid JSON object no larger than 1 MB.',
    critical:'Critical',major:'Major',minor:'Minor',total:'illustrative violations',reviewCount:'Human reviews',
    gateHeight:'Top floor height',gateArea:'Largest floor area',gateBasement:'Basement depth',noBasement:'No basement — explicitly declared',
    view:'Element',citation:'Citation',measured:'Measured',required:'Required',fix:'Proposed fix',reviewNote:'Missing data or outside automatic checking — classification or engineer review required.',
    fireNotRun:'Fire rules not run',exempt:'Project exempt under gate EG-06',unknownGate:'Exemption undetermined — fire rules not run',
    approval:'This release has no engineer-approved rules. Sample results are illustrative only.',noFindings:'No findings in the available illustrative measurements. This is not a compliance certificate.',
    privacy:'Privacy: project data is processed in your browser and is not sent to a server. This release works offline.',
    missingInput:'Invalid or incomplete project data — check not executed.',
    fields:{clear_height_m:'Clear height',area_m2:'Area',smallest_dimension_m:'Smallest dimension',sloped_fraction:'Sloped ceiling fraction',opening_fraction:'Opening fraction',single_opening_m2:'Individual opening area',sill_m:'Sill height',railing_height_m:'Window guard height',tread_m:'Tread',riser_m:'Riser',consecutive_steps:'Consecutive steps',handrail_m:'Stair handrail',headroom_m:'Clear headroom',width_m:'Flight width',landing_length_m:'Landing length',clear_width_m:'Clear width',depth_m:'Projection depth',height_m:'Projection height',neighbor_distance_m:'Distance from neighbor',railing_m:'Railing height',street_width_m:'Street width',roof_fraction:'Roof service fraction',forms_residential_unit:'Forms a residential unit',intrudes_courtyard_or_setback:'Intrudes into courtyard or setback',leaf_width_m:'Door leaf width',exit_count:'Number of exits',escape_direction:'Door swing',distance_m:'Route distance',ventilation_fraction:'Ventilation fraction',courtyard_min_dimension_m:'Smallest courtyard dimension',trap_area_m2:'Smoke trap area'}}
 };
 copy.ar.deepBasement = 'عمارة ببدروم عمقه 9 م';
 copy.en.deepBasement = 'Building with a 9 m basement';
 Object.assign(copy.ar,{preview:'معاينة الإصلاح',approve:'موافقة على التغيير التوضيحي',decline:'رفض',undo:'تراجع عن آخر تغيير',actor:'اسم منفّذ القرار',actorRequired:'اكتب اسم منفّذ القرار قبل الموافقة أو الرفض.',before:'قبل',after:'بعد',idWarning:'تحذير: تطبيق هذا النوع من التغيير داخل Revit قد يتطلب حذف السلم أو الفتحة وإعادة إنشائها، وفقدان ElementId وUniqueId. هذه المحاكاة تعدّل JSON فقط، ولا تنفّذ تغييرًا في Revit.',previewNote:'مقارنة قياسات توضيحية، وليست لقطة هندسية من Revit. الموافقة تغيّر هذا العنصر فقط في بيانات المثال.'});
 Object.assign(copy.en,{preview:'Preview fix',approve:'Approve illustrative change',decline:'Decline',undo:'Undo last change',actor:'Decision operator name',actorRequired:'Enter the operator name before approving or declining.',before:'Before',after:'After',idWarning:'Warning: this kind of change in Revit may require deleting and recreating a stair or opening, losing its ElementId and UniqueId. This simulation changes JSON only; it does not edit Revit.',previewNote:'Illustrative measurement comparison, not a Revit geometry snapshot. Approval changes only this element in the sample data.'});
 Object.assign(copy.ar,{audit:'سجل القرارات',auditNote:'الرفض لا يغيّر المشروع. يُسجّل القرار للمراجعة مع توقيته ومنفّذه.',check_run:'تشغيل فحص',fix_preview:'معاينة مقترح',fix_approved:'تغيير معتمد',fix_declined:'تغيير مرفوض',change_applied:'تغيير مطبّق على المثال',change_undone:'تراجع عن تغيير',localActor:'جلسة محلية'});
 Object.assign(copy.en,{audit:'Decision log',auditNote:'Declining leaves the project unchanged. The decision, time and operator remain auditable.',check_run:'Check run',fix_preview:'Proposal preview',fix_approved:'Change approved',fix_declined:'Change declined',change_applied:'Sample change applied',change_undone:'Change undone',localActor:'Local session'});
 let lang='ar',current=null,lastReport=null,isSample=false,session=null,pendingProposal=null;
 const auditEntries=[];
 const ruleById = new Map(EGYPT_RULES.map(rule => [rule.rule_id, rule]));
 let severityFilter = 'all';
 let assistant;
 Object.assign(copy.ar,{
   appDisclaimer:'الفحص ليس شهادة مطابقة — القرار النهائي للمهندس المسؤول',
   assistantTitle:'مساعد الفحص',assistantReset:'محادثة جديدة',assistantSend:'إرسال الإجابة',
   filterLabel:'الخطورة',filterAll:'الكل',major:'كبيرة',filterEmpty:'لا مخالفات بهذه الخطورة.',
   ruleSearch:'ابحث باسم القاعدة أو رقمها أو المادة',ruleCount:'قاعدة معروضة',
   preview:'عرض الإصلاح',previewClose:'إغلاق المعاينة',why:'ليه ده مهم؟',
   reviewPreview:'المقارنة تعرض القيمة الحالية والهدف للمراجعة. الموافقة تسجّل المقترح للمتابعة الهندسية.',
   approveReview:'موافقة على المقترح',decisionRecorded:'آخر قرار',
   guidedScope:'النطاق: القياسات المدخلة في المحادثة فقط. البنود التي لم تُدخل خارج نطاق التقرير.'
 });
 Object.assign(copy.en,{
   appDisclaimer:'The check is not a certificate of compliance. The responsible engineer makes the final decision.',
   assistantTitle:'Check assistant',assistantReset:'New conversation',assistantSend:'Send answer',
   filterLabel:'Severity',filterAll:'All',filterEmpty:'No findings at this severity.',
   ruleSearch:'Search by rule name, ID or article',ruleCount:'rules shown',
   preview:'Show fix',previewClose:'Close preview',why:'Why it matters',
   reviewPreview:'The comparison shows the current value and the review target. Approval records the proposal for engineering follow-up.',
   approveReview:'Approve proposal for review',decisionRecorded:'Latest decision',
   guidedScope:'Scope: the report covers measurements supplied in the chat. Unentered items are outside its scope.'
 });
 const explanations = {
   'EG-01':['الارتفاع الصافي يؤثر على استخدام الغرفة والحركة فيها.','Clear height affects room use and movement.','راجع منسوب التشطيب والسقف وارفع الخلوص إلى القيمة الموضحة.','Review the finished floor and ceiling levels and increase clearance to the indicated value.'],
   'EG-02':['المساحة أو الأبعاد غير الكافية بتضيّق الاستخدام والحركة داخل الغرفة.','Insufficient area or dimensions can restrict movement and use.','راجع توزيع الحوائط وزوّد المساحة أو البُعد المبين.','Review the wall layout and increase the indicated area or dimension.'],
   'EG-03':['مساحة الفتحات وتفاصيلها تؤثر على الإضاءة والتهوية والحماية عند الفتحة.','Opening size and details affect lighting, ventilation and protection.','راجع أبعاد الفتحات أو العتبة أو الدرابزين حسب القياسات المعروضة.','Review the opening size, sill or guard against the displayed measurements.'],
   'EG-04':['أبعاد السلم والخلوص والدرابزين تؤثر على الحركة وتقليل خطر التعثر أو السقوط.','Stair dimensions, headroom and guarding affect movement and the risk of tripping or falling.','راجع الشوط والبسطة والدرابزين واضبط البُعد الموضح.','Review the flight, landing and handrail and adjust the indicated dimension.'],
   'EG-05':['عرض فتحة الباب يحدد سهولة المرور حسب استخدام المكان.','Clear door width determines how easily people can pass for the stated use.','زوّد عرض الفتحة الصافي للقيمة الموضحة وراجع تأثير التعديل على الحائط.','Increase the clear opening to the indicated width and review the impact on the wall.'],
   'EG-07':['العرض والخلوص على مسار الهروب يؤثران على حركة المستخدمين وقت الإخلاء.','Route width and headroom affect movement during evacuation.','راجع الجزء المقيّد من المسار وعدّل أبعاده بعد التحقق من المرجع المعلّق.','Review the restricted part of the route and verify the pending reference before resizing.'],
   'EG-08':['عدد المخارج واتجاه فتح الأبواب يؤثران على خيارات الخروج وقت الإخلاء.','Exit count and door swing affect available routes during evacuation.','راجع توزيع المخارج أو اتجاه فتح الباب مع المهندس.','Review exit layout or door swing with the engineer.'],
   'EG-09':['زيادة المسافة داخل الوحدة تؤخر الوصول إلى الباب.','Longer routes inside a unit delay access to the door.','راجع مسار السير الفعلي وادرس تقصيره.','Review the actual walking route and consider ways to shorten it.'],
   'EG-10':['تهوية بئر السلم تؤثر على تراكم الدخان على مسار الخروج.','Stairwell ventilation affects smoke accumulation along the escape route.','راجع الفتحات أو نظام التهوية مع المختص.','Review the openings or ventilation system with the responsible specialist.'],
   'EG-11':['البروزات ممكن تؤثر على الخلوص فوق الطريق أو المسافات المطلوبة.','Projections can affect street clearance and required separation.','راجع موقع البروز وعمقه وارتفاعه بالنسبة للطريق.','Review the projection location, depth and height relative to the street.'],
   'EG-12':['مساحة خدمات السطح واستخدامها يحددان نطاق استخدام السطح.','Roof service area and use determine the scope of roof occupancy.','راجع المساحة أو الاستخدام وحدّث المخطط بعد الموافقة الهندسية.','Review the roof service area or use before updating the drawings.']
 };
 Object.assign(copy.ar,{downloadAudit:'تنزيل سجل التدقيق JSON',clearAudit:'مسح سجل القرارات',
   auditLimits:'السجل لهذه الجلسة فقط. نزّله لو محتاج تحتفظ به قبل فتح محادثة جديدة أو إعادة تحميل الصفحة.',
   auditError:'تعذر تجهيز سجل التدقيق. امسح السجل لبدء سجل جديد.',
   auditEmpty:'السجل فارغ.',auditPreparing:'جاري تجهيز ملف التدقيق…',auditCleared:'تم مسح سجل القرارات.',
   unapproved:'بانتظار اعتماد مهندس',pendingFire:'لإعادة التحقق على نص 2026',deferred:'مؤجلة في هذه النسخة',unsupported:'خارج نطاق الفحص'});
 Object.assign(copy.en,{downloadAudit:'Download audit JSON',clearAudit:'Clear decision log',
   auditLimits:'The log belongs to this session. Download it to keep a copy before starting a new conversation or reloading.',
   auditError:'Unable to prepare the audit log. Clear it to start a new log.',
   auditEmpty:'The log is empty.',auditPreparing:'Preparing the audit file…',auditCleared:'Decision log cleared.',
   unapproved:'Awaiting engineer approval',pendingFire:'Pending re-verification against the 2026 text',deferred:'Deferred in this release',unsupported:'Outside check scope'});
 let auditLog,auditReady=false,eventQueue=Promise.resolve(),auditUrl=null,auditState='auditEmpty';
 function setAuditDisabled(disabled){
   document.querySelectorAll('#samples button,#run-import,#approve,#decline,#undo,.preview-fix').forEach(button=>{button.disabled=disabled;});
   assistant?.setEnabled(!disabled);
 }
 setAuditDisabled(true);
 function setAuditFile(entries){
   const previousUrl=auditUrl;
   const link=$('download-audit');
   auditUrl=entries.length?URL.createObjectURL(new Blob([JSON.stringify(entries,null,2)],{type:'application/json'})):null;
   if(auditUrl)link.href=auditUrl;
   else link.removeAttribute('href');
   link.setAttribute('aria-disabled',String(!auditUrl));
   if(previousUrl)setTimeout(()=>URL.revokeObjectURL(previousUrl),30000);
 }
 function initializeAudit(state='auditEmpty'){
   auditLog=EgyptAudit.createLog();
   eventQueue=Promise.resolve();
   auditReady=true;
   auditEntries.length=0;
   auditState=state;
   setAuditFile([]);
   showError('','audit-error');
   setAuditDisabled(false);
   renderAudit();
   renderReport();
 }
 Object.assign(copy.ar,{catalogue:'كتالوج القواعد',catalogueNote:'20 قاعدة: 12 أساسية، 5 مؤجلة، و3 محظورة. لا اعتماد هندسي ضمن هذه الحزمة.',measurement:'EG-19 · طول المسار المرسوم',measurementNote:'معلومة من خط المسار المدخل فقط، وليست خوارزمية بحث عن مسار حول العوائق. لا عتبة قانونية ولا حكم نجاح أو فشل.',noMeasurement:'EG-19 · لا مسار محمّل للقياس — لا عتبة قانونية.',structureOnly:'محظورة — هيكل قياس أو اكتمال بيانات فقط، بلا عتبات.',thresholds:'مقادير القاعدة',must:'أساسية',should:'مؤجلة',could:'محظورة',source:'المصدر',exceptions:'استثناءات',livingUse:'معيشة',kitchenUse:'مطبخ',bathroomUse:'حمام',wcUse:'WC',guard_roomUse:'غرفة الحارس'});
 Object.assign(copy.en,{catalogue:'Rule catalogue',catalogueNote:'20 rules: 12 Must, 5 deferred Should and 3 blocked Could. This package contains no engineer approvals.',measurement:'EG-19 · Supplied route length',measurementNote:'Information from the supplied path polyline only; no obstacle-aware route search. No legal threshold and no pass/fail judgement.',noMeasurement:'EG-19 · No path supplied for measurement — no legal threshold.',structureOnly:'Blocked — measurement or data-completeness structure only, without thresholds.',thresholds:'Rule parameters',must:'Must',should:'Should',could:'Could',source:'Source',exceptions:'Exceptions',livingUse:'Living room',kitchenUse:'Kitchen',bathroomUse:'Bathroom',wcUse:'WC',guard_roomUse:'Guard room'});
 copy.ar.catalogueNote='20 قاعدة: 12 أساسية، 5 مؤجلة، و3 خارج نطاق الفحص.';
 copy.en.catalogueNote='20 rules: 12 core checks, 5 deferred, and 3 outside scope.';
 copy.ar.could='خارج النطاق';
 copy.en.could='Outside scope';
 copy.ar.structureOnly='تُعرض هذه القاعدة للرجوع إليها من غير حدود أو نتائج فحص.';
 copy.en.structureOnly='This rule is shown for reference without thresholds or findings.';
 Object.assign(copy.ar,{
   intro:'راجع قياسات مشروع سكني مقابل الكود المصري.',privacy:'القياسات بتفضل في متصفحك.',
   navigation:'أقسام الفحص',report:'تقرير الفحص',samples:'مشاريع توضيحية',close:'إغلاق',
   emptyTitle:'النتيجة هتظهر هنا',emptyGuide:'ابدأ بإدخال ارتفاع أعلى دور في مساعد الفحص، أو جرّب مشروعًا توضيحيًا.',
   reportReady:'تقرير الفحص جاهز.',reportDownload:'بدأ تنزيل تقرير الفحص.',auditDownload:'بدأ تنزيل سجل التدقيق.',
   undoDone:'تم التراجع عن آخر تغيير.',previewChanged:'تم حفظ التعديل في بيانات المحاكاة.',projectDownload:'بدأ تنزيل بيانات المشروع.',
   reviewSaved:'تم تسجيل الموافقة للمراجعة الهندسية.',declineSaved:'تم تسجيل الرفض.',fileReady:'الملف جاهز للفحص.',
   importNote:'اختر ملف قياسات JSON من جهازك. يلزم اعتماد القواعد لفتح فحص المشروعات المستوردة.',
   invalid:'اختر ملف JSON صالح أو صحّح النص، وتأكد إن حجمه 1 ميجابايت أو أقل.'
 });
 Object.assign(copy.en,{
   intro:'Review residential design measurements against the Egyptian building code.',privacy:'Your measurements stay in your browser.',
   navigation:'Review sections',report:'Check report',samples:'Sample projects',close:'Close',
   emptyTitle:'Your findings will appear here',emptyGuide:'Enter the top floor height in the check assistant, or try a sample project.',
   reportReady:'Your check report is ready.',reportDownload:'Report download started.',auditDownload:'Audit download started.',
   undoDone:'Last change undone.',previewChanged:'Change applied to the simulation data.',projectDownload:'Project data download started.',
   reviewSaved:'Approval recorded for engineering review.',declineSaved:'Decline recorded.',fileReady:'The file is ready to check.',
   importNote:'Choose a JSON measurements file from your device. Rule approval is required to check imported projects.',
   invalid:'Choose a valid JSON file or correct the text. Use a file no larger than 1 MB.'
 });
 const t=key=>copy[lang][key]??EgyptReport.messages[lang][key]??key;
 const valueText=value=>typeof value==='number'?String(Number(value.toFixed(6))):typeof value==='boolean'?(lang==='ar'?(value?'نعم':'لا'):(value?'Yes':'No')):String(value??'—');
 function download(name,text,type='text/plain;charset=utf-8'){
   const url=URL.createObjectURL(new Blob([text],{type})),anchor=document.createElement('a');
   anchor.href=url;anchor.download=name;document.body.appendChild(anchor);anchor.click();
   setTimeout(()=>{anchor.remove();URL.revokeObjectURL(url);},500);
 }
 function renderReport(){
   $('report-empty').hidden=!!lastReport;
   $('report').hidden=!lastReport;
   $('download-report').hidden=!lastReport;
   $('jump-samples').hidden=!lastReport;
   $('export-project').disabled=!current;
   $('undo').hidden=!session?.canUndo();
   if(!lastReport)return;
   $('severity-filters').hidden=!!lastReport.blocked||lastReport.violations.length===0;
   if(lastReport.blocked){
     $('undo').disabled=true;
     $('report-summary').innerHTML='<div class="disclaimer">'+escape(t(lastReport.reason==='engineer-approval-required'?'blocked':'missingInput'))+'</div><p>'+escape(t('planning'))+'</p>';
     $('report-findings').replaceChildren();
     return;
   }
   const report=lastReport,gate=report.gate;
   const gateState=gate.exempt===true?'exempt':gate.exempt===false?'required':'unknown';
   let overview='<p class="project-name">'+escape(report['project_name_'+lang])+'</p><div class="rep-summary">'+
     [['total',report.counts.total],['critical',report.counts.critical],['major',report.counts.major],['reviewCount',report.reviews.length]].map(([label,count])=>'<div class="stat" data-stat="'+label+'"><b>'+count+'</b><span>'+escape(t(label))+'</span></div>').join('')+'</div>';
   overview+='<div class="gate-box" id="gate" data-gate="'+gateState+'"><h3><bdi dir="ltr">EG-06</bdi> · '+escape(gate['message_'+lang])+'</h3><div class="gate-measures">'+
     [[t('gateHeight'),gate.measured.top_floor_m,'m'],[t('gateArea'),gate.measured.largest_floor_m2,'m²'],[t('gateBasement'),gate.measured.has_basement===false?t('noBasement'):gate.measured.basement_depth_m,'m']].map(([label,value,unit])=>'<p><strong>'+escape(label)+'</strong><br><span class="mono">'+escape(valueText(value))+' '+escape(typeof value==='string'?'':unit)+'</span></p>').join('')+'</div><strong>'+escape(gate['warning_'+lang])+'</strong></div>';
   if(!report.fire_executed)overview+='<p class="caption" id="fire-skip">'+escape(t('fireNotRun'))+' — '+escape(t(gate.exempt===true?'exempt':'unknownGate'))+'</p>';
   overview+='<p class="caption">'+escape(t('draft'))+'</p>';
   if(report.guided)overview+='<p class="caption">'+escape(t('guidedScope'))+'</p>';
   $('report-summary').innerHTML=overview;
   let html='';
   if(!report.violations.length)html+='<p>'+escape(t('noFindings'))+'</p>';
   const decisions = new Map(session.events().filter(event=>event.decision).map(event=>[event.violation_id,event.type]));
   for(const v of report.violations){
     const rule = ruleById.get(v.rule_id);
     const explanation = explanations[v.rule_id];
     const decision = decisions.get(v.violation_id);
     const fix = v.evidence.some(item=>item.field==='landing_present')
       ?(lang==='ar'?'أضف البسطة المطلوبة وراجع طولها وعدد الدرجات المتتالية.':'Add the required landing and review its length and the number of consecutive steps.')
       :explanation[lang==='ar'?2:3];
     html+='<article class="result fail violation" data-level="'+v.severity+'" data-violation-id="'+escape(v.violation_id)+'"><div class="r-head"><span class="r-id">'+v.rule_id+'</span><h3>'+escape(rule['name_'+lang])+'</h3>'+severityBadge(v.severity)+'</div>';
     html+='<p class="element-name">'+escape(v['element_description'+(lang==='en'?'_en':'')])+'</p>';
     html+='<p class="status-note">'+escape(ruleStatus(rule))+'</p><dl class="evidence">'+v.evidence.map(e=>'<div><dt>'+escape(fieldLabel(e.field))+'</dt><dd><span>'+escape(t('measured'))+'<bdi class="value">'+escape(measurementText(e.measured,e))+'</bdi></span><span>'+escape(t('required'))+'<bdi class="value">'+escape(measurementText(e.required,e))+'</bdi></span></dd></div>').join('')+'</dl>';
     html+='<p><b>'+escape(t('citation'))+':</b> '+escape(v['code_citation'+(lang==='en'?'_en':'')])+'</p>';
     html+='<p><b>'+escape(t('why'))+'</b> '+escape(explanation[lang==='ar'?0:1])+'</p><p><b>'+escape(t('fix'))+':</b> '+escape(fix)+'</p>';
     if(decision)html+='<p class="decision-state">'+escape(t('decisionRecorded')+' · '+t(decision))+'</p>';
     html+='<button type="button" class="btn preview-fix" data-fix="'+escape(v.violation_id)+'"'+(auditReady?'':' disabled')+'>'+escape(t('preview'))+'</button>';
     html+='</article>';
   }
   if(report.reviews.length)html+='<div class="notice"><h3>'+escape(t('reviewCount'))+'</h3>'+report.reviews.map(r=>'<p>'+escape(r.rule_id)+' · '+escape(r.element_unique_id||'—')+' · '+escape(t('reviewNote'))+'</p>').join('')+'</div>';
   html+='<p id="filter-empty" hidden>'+escape(t('filterEmpty'))+'</p><p class="caption">'+escape(t('planning'))+'</p><p class="caption">'+escape(t('disclaimer'))+'</p>';
   $('report-findings').innerHTML=html;
   $('report').querySelectorAll('[data-fix]').forEach(button=>button.addEventListener('click',()=>openPreview(button.dataset.fix)));
   $('undo').disabled=!auditReady||!session?.canUndo();
   applySeverityFilter();
 }
 function measurementText(value,item){return EgyptReport.formatMeasurement(value,item.unit,item.field,lang);}
 function fieldLabel(field){
   if(field==='landing_present')return lang==='ar'?'البسطة':'Landing';
   return copy[lang].fields[field]||field;
 }
 function severityBadge(severity){
   const style={critical:'crit',major:'major',minor:'minor'}[severity];
   return '<span class="badge sev '+style+'">'+escape(t(severity))+'</span>';
 }
 function ruleStatus(rule){
   if(rule.status==='pending-2026-reverification')return t('pendingFire');
   if(rule.priority==='Should')return t('deferred');
   if(rule.priority==='Could')return t('unsupported');
   return rule.status==='approved'?rule['status_note_'+lang]:t('unapproved');
 }
 function applySeverityFilter(){
   let shown=0;
   $('report').querySelectorAll('.violation').forEach(card=>{
     card.hidden=severityFilter!=='all'&&card.dataset.level!==severityFilter;
     if(!card.hidden)shown++;
   });
   document.querySelectorAll('[data-severity]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.severity===severityFilter)));
   if($('filter-empty'))$('filter-empty').hidden=severityFilter==='all'||shown>0;
 }
 function openPreview(violationId){
   pendingProposal=session.preview(violationId);renderPreview();showError('','preview-error');$('preview-dialog').showModal();
 }
 function renderPreview(){
   if(!pendingProposal)return;const p=pendingProposal;
   $('approve').textContent=t(p.reviewOnly?'approveReview':'approve');
   $('preview-content').innerHTML='<p>'+escape(t(p.reviewOnly?'reviewPreview':'previewNote'))+'</p><p><b>'+escape(p['element_'+lang])+'</b> · '+escape(p.unique_id)+' · '+escape(p.level||'—')+' · '+p.rule_id+'</p>'+
     p.changes.map(change=>'<div class="comparison"><strong>'+escape(fieldLabel(change.field))+'</strong><dl><div><dt>'+escape(t('before'))+'</dt><dd>'+escape(measurementText(change.before,change))+'</dd></div><div><dt>'+escape(t('after'))+'</dt><dd>'+escape(measurementText(change.after,change))+'</dd></div></dl></div>').join('')+
     (p.id_loss_warning?'<div class="disclaimer" id="id-loss-warning">'+escape(t('idWarning'))+'</div>':'');
 }
 function renderAudit(){
   $('audit-state').textContent=auditState?t(auditState):'';
   $('clear-audit').disabled=auditReady&&!auditEntries.length;
   $('audit-events').innerHTML=auditEntries.slice(-30).map(event=>'<li><b>'+escape(t(event.type))+'</b> · '+escape(event.actor==='local-session'?t('localActor'):event.actor)+' · '+escape(new Date(event.at).toLocaleString(lang,{timeZone:'Africa/Cairo'}))+(event.element_unique_id?' · <span class="mono">'+escape(event.element_unique_id)+'</span>':'')+'</li>').join('');
 }
 function thresholdText(r){
   const p=r.parameters;if(r.priority!=='Must')return t('structureOnly');
   const ar=lang==='ar';
   const list={
    'EG-01':()=>`${ar?'ارتفاع':'Height'} ≥ ${p.min_clear_height_m} m · ${t('exceptions')} ≥ ${p.exception_height_m} m · ${ar?'سقف مائل':'Sloped ceiling'} ≤ ${p.max_sloped_fraction*100}%`,
    'EG-02':()=>Object.entries(p).map(([use,v])=>t(use+'Use')+`: ${v.area_m2} m² / ${v.dimension_m} m`).join(' · '),
    'EG-03':()=>`${ar?'فتحات معيشة / مرافق':'Living / service openings'} ≥ ${p.living_fraction*100}% / ${p.service_fraction*100}% · ${ar?'فتحة واحدة':'Individual opening'} ≥ ${p.living_opening_m2} / ${p.service_opening_m2} m² · ${ar?'عتبة أو درابزين':'Sill or guard'} ≥ ${p.min_sill_m} m`,
    'EG-04':()=>`${ar?'نائمة':'Tread'} ≥ ${p.min_tread_m} m · ${ar?'قائمة':'Riser'} ≤ ${p.max_riser_m} m · ${ar?'عرض حتى / أكثر من':'Width up to / above'} ${p.unit_boundary}: ${p.min_width_m} / ${p.min_width_many_units_m} m · ${ar?'درجات':'Steps'} ≤ ${p.max_steps} · ${ar?'بسطة':'Landing'} ≥ ${p.landing_treads} × ${ar?'نائمة':'tread'} · ${ar?'درابزين':'Handrail'} ≥ ${p.min_handrail_m} m · ${ar?'ارتفاع صافٍ':'Headroom'} ≥ ${p.min_headroom_m} m`,
    'EG-05':()=>Object.entries(p).map(([use,v])=>(copy[lang][use+'Use']||({office:ar?'مكتب':'Office',shop:ar?'محل':'Shop',garage:ar?'جراج':'Garage'}[use]))+`: ≥ ${v} m`).join(' · '),
    'EG-06':()=>`${ar?'أعلى دور':'Top floor'} ≤ ${p.max_top_floor_m} m + ${ar?'كل دور':'Every floor'} ≤ ${p.max_floor_area_m2} m² + ${ar?'بدروم':'Basement'} ≤ ${p.max_basement_depth_m} m`,
    'EG-07':()=>`${ar?'وصول':'Access'} ${p.access_min_m}–${p.single_max_m} m · ${ar?'مخرج':'Exit'} ${p.exit_min_m}–${p.single_max_m} m · ${ar?'كل ورقة مزدوجة':'Each double leaf'} ${p.double_leaf_min_m}–${p.double_leaf_max_m} m · ${ar?'مسار':'Route'} ≥ ${p.min_route_width_m} m · ${ar?'سماح موثق':'Documented encroachment'} ≤ ${p.max_encroachment_m} m · ${ar?'ارتفاع':'Headroom'} ≥ ${p.min_headroom_m} / ${p.min_projection_headroom_m} m`,
    'EG-08':()=>`${ar?'مخارج':'Exits'} ≥ ${p.min_exits} · ${ar?'استثناء اتجاه فتح للوحدة':'Unit door swing exception'} ≤ ${p.residential_exception_m} m · ${ar?'أو حمولة':'or occupancy'} ≤ ${p.occupancy_exception}`,
    'EG-09':()=>`${ar?'مسار داخل الوحدة السكنية':'Route inside residential unit'} ≤ ${p.residential_max_m} m · ${ar?'أخرى':'Other uses'} ≤ ${p.other_max_m} m`,
    'EG-10':()=>`${ar?'تهوية طبيعية / شخشيخة':'Natural / smoke trap openings'} ≥ ${p.openings_fraction*100}% / ${p.smoke_trap_fraction*100}% · ${ar?'فناء':'Courtyard dimension'} ≥ ${p.courtyard_height_fraction} × ${ar?'ارتفاع المبنى':'building height'}`,
    'EG-11':()=>`${ar?'شرفة / برج':'Balcony / tower'} ≤ ${p.balcony_street_fraction*100}% / ${p.tower_street_fraction*100}% × ${ar?'عرض الطريق':'street width'} ≤ ${p.max_projection_m} m · ${ar?'ارتفاع':'Height'} ≥ ${p.min_balcony_height_m} m · ${ar?'جار':'Neighbor'} ≥ ${p.min_neighbor_m} m · ${ar?'طريق للشرفة':'Balcony street'} ≥ ${p.min_street_m} m · ${ar?'كورنيش أرضي':'Ground cornice'} ≤ ${p.cornice_narrow_max_m} m (${p.cornice_street_min_m}–${p.cornice_street_boundary_m} m), ≤ ${p.cornice_wide_max_m} m (${ar?'أوسع':'wider'}); ${ar?'ارتفاع':'height'} ≥ ${p.cornice_min_height_m} m · ${ar?'درابزين':'Railing'} ≥ ${p.min_railing_m} m + ${p.extra_floor_railing_m} m ${ar?'لكل دور بعد':'per floor above'} ${p.base_floors}, ≤ ${p.max_railing_m} m`,
    'EG-12':()=>`${ar?'مساحة خدمات السطح':'Roof services area'} ≤ ${p.max_fraction*100}% · ${ar?'لا تشكل وحدة سكنية':'Must not form a residential unit'}`
   };return list[r.rule_id]();
 }
 function renderCatalogue(){
   const measurement=engine.measurePolyline(current?.full_travel?.path_points);
   $('rules-catalogue').innerHTML=EGYPT_RULES.map(r=>{
     const pathDetail=r.rule_id==='EG-19'&&measurement.distance_m!==null
       ?'<p class="notice">'+escape(t('measurement')+' · '+measurementText(measurement.distance_m,{unit:'m'}))+'<br>'+escape(t('measurementNote'))+'</p>':'';
     return '<article class="rule" data-rule="'+r.rule_id+'"><div class="r-top"><span class="r-id">'+r.rule_id+'</span>'+
       '<div class="rule-badges"><span class="tag">'+escape(t(r.priority.toLowerCase()))+'</span>'+severityBadge(r.severity)+'</div></div>'+
       '<h3>'+escape(r['name_'+lang])+'</h3><p class="status-note">'+escape(ruleStatus(r))+'</p>'+
       '<p>'+escape(thresholdText(r))+'</p><p class="meta">'+escape(t('source'))+': '+escape(EgyptCode.citation(r,lang))+'</p>'+
       pathDetail+'<p class="meta mono">v'+r.version+'</p></article>';
   }).join('');
   applyCatalogueSearch();
 }
 function normalizeSearch(value){
   return value.toLowerCase().replace(/[ً-ٟـ]/g,'').replace(/[أإآ]/g,'ا')
     .replace(/المادة/g,'مادة').replace(/[٠-٩۰-۹]/g,digit=>String(digit.charCodeAt(0)&15))
     .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 }
 function applyCatalogueSearch(){
   const terms=normalizeSearch($('rule-search').value).split(' ').filter(Boolean);
   let matches=0;
   $('rules-catalogue').querySelectorAll('[data-rule]').forEach(card=>{
     const rule=ruleById.get(card.dataset.rule);
     const index=normalizeSearch([card.textContent,rule.rule_id,rule.name_ar,rule.name_en,'مادة '+rule.article,'Article '+rule.article].join(' '));
     card.hidden=!terms.every(term=>index.includes(term));
     if(!card.hidden)matches++;
   });
   $('rule-search-count').textContent=matches+' / '+EGYPT_RULES.length+' '+t('ruleCount');
 }
 function recordEvent(event,modelSnapshot){
   if(!auditReady)throw Error('Audit not ready');
   event.rule_versions=Object.fromEntries(EGYPT_RULES.map(r=>[r.rule_id,r.version]));
   const log=auditLog;
   auditEntries.push(event);
   const sequence=auditEntries.length;
   auditState='auditPreparing';
   setAuditFile([]);
   renderAudit();
   eventQueue=eventQueue.then(async()=>{
     if(log!==auditLog)return;
     event.model_digest=await EgyptAudit.fingerprint(modelSnapshot);
     await log.append(event);
     if(log!==auditLog||sequence!==auditEntries.length)return;
     const entries=await log.snapshot();
     if(log!==auditLog||sequence!==auditEntries.length)return;
     setAuditFile(entries);
     auditState='';
     renderAudit();
   }).catch(()=>{
     if(log!==auditLog)return;
     auditReady=false;
     auditState='';
     setAuditDisabled(true);
     renderAudit();
     showError('auditError','audit-error');
   });
 }
 function translate(){
   document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=t('title');
   document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
   document.querySelectorAll('[data-i18n-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nLabel)));
   $('language').textContent=lang==='ar'?'English':'العربية';
   $('language').lang=lang==='ar'?'en':'ar';
   renderReport();renderPreview();renderAudit();renderCatalogue();
   assistant?.translate(lang);
   if($('error').dataset.message)$('error').textContent=t($('error').dataset.message);
   if($('preview-error').dataset.message)$('preview-error').textContent=t($('preview-error').dataset.message);
   if($('audit-error').dataset.message)$('audit-error').textContent=t($('audit-error').dataset.message);
   for(const id of ['report-feedback','audit-feedback','import-feedback']){
     if($(id).dataset.message)showError($(id).dataset.message,id);
   }
 }
 function showError(key,target='error'){const element=$(target);element.dataset.message=key;element.textContent=key?t(key):'';}
 function run(){
   severityFilter='all';
   session=EgyptWorkflow.createSession(current,engine,{illustrative:isSample,onEvent:recordEvent});lastReport=session.report();lastReport.guided=current.guided===true;renderReport();renderCatalogue();
   showError(lastReport.blocked?'':'reportReady','report-feedback');
   $('report-section').focus({preventScroll:true});
   $('report-section').scrollIntoView({behavior:'auto',block:'start'});
 }
 function preset(key, selectedButtonId = 'preset-' + key){current=clone(EGYPT_SAMPLES[key]);isSample=true;$('project-json').value=JSON.stringify(current,null,2);showError('');
   document.querySelectorAll('#samples button').forEach(button=>button.setAttribute('aria-pressed',String(button.id===selectedButtonId)));run();}
 function parseProject(text){
   if(new Blob([text]).size>1024*1024)throw Error('size');
   const value=JSON.parse(text,(key,value)=>{if(['__proto__','prototype','constructor'].includes(key))throw Error('key');return value;});
   if(!value||Array.isArray(value)||typeof value!=='object')throw Error('object');return value;
 }
 $('preset-bad').addEventListener('click',()=>preset('bad'));
 $('preset-ok').addEventListener('click',()=>preset('ok'));
 $('preset-deep-basement').addEventListener('click',()=>preset('deepBasement','preset-deep-basement'));
 $('preset-tower').addEventListener('click',()=>preset('tower'));
 document.querySelectorAll('[data-severity]').forEach(button=>button.addEventListener('click',()=>{
   severityFilter=button.dataset.severity;
   applySeverityFilter();
 }));
 $('rule-search').addEventListener('input',applyCatalogueSearch);
 $('open-catalogue').addEventListener('click',()=>$('catalogue-section').showModal());
 $('open-audit').addEventListener('click',()=>$('audit-section').showModal());
 document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));
 $('language').addEventListener('click',()=>{lang=lang==='ar'?'en':'ar';translate();});
 $('run-import').addEventListener('click',()=>{
   try{current=parseProject($('project-json').value);isSample=false;showError('');run();}
   catch{showError('invalid');}
 });
 $('import-file').addEventListener('change',async event=>{
   const file=event.target.files[0];if(!file)return;
   try{if(file.size>1024*1024)throw Error('size');const text=await file.text();parseProject(text);$('project-json').value=text;showError('');showError('fileReady','import-feedback');}
   catch{showError('','import-feedback');showError('invalid');}
 });
 $('export-project').addEventListener('click',()=>{
   if(current){download('project.json',JSON.stringify(current,null,2),'application/json');showError('projectDownload','import-feedback');}
 });
 $('download-report').addEventListener('click',()=>{
   if(lastReport){download('egyptian-code-report-'+lang+'.md',EgyptReport.markdown(lastReport,lang));showError('reportDownload','report-feedback');}
 });
 $('approve').addEventListener('click',()=>{
   if(!$('actor').value.trim()){showError('actorRequired','preview-error');$('actor').focus();return;}
   try{
     const reviewOnly=pendingProposal.reviewOnly;
     lastReport=session.approve(pendingProposal.token,$('actor').value.trim());
     current=session.snapshot();
     lastReport.guided=current.guided===true;
     $('project-json').value=JSON.stringify(current,null,2);
     $('preview-dialog').close();
     pendingProposal=null;
     renderReport();
     showError(reviewOnly?'reviewSaved':'previewChanged','report-feedback');
     $('report-section').focus();
   }
   catch{showError('missingInput','preview-error');}
 });
 $('decline').addEventListener('click',()=>{
   if(!$('actor').value.trim()){showError('actorRequired','preview-error');$('actor').focus();return;}
   session.decline(pendingProposal.token,$('actor').value.trim());pendingProposal=null;$('preview-dialog').close();renderReport();showError('declineSaved','report-feedback');$('report-section').focus({preventScroll:true});
 });
 $('preview-dialog').addEventListener('close',()=>{pendingProposal=null;});
 $('preview-close').addEventListener('click',()=>$('preview-dialog').close());
 $('undo').addEventListener('click',()=>{
   if(!$('actor').value.trim()){showError('actorRequired');return;}
   session.undoLast($('actor').value.trim());current=session.snapshot();lastReport=session.report();lastReport.guided=current.guided===true;$('project-json').value=JSON.stringify(current,null,2);renderReport();showError('undoDone','report-feedback');
 });
 $('clear-audit').addEventListener('click',()=>{
   session?.clearHistory();
   try{localStorage.removeItem('egyptian-code-audit-v1');}catch{}
   initializeAudit('auditCleared');
   showError('','audit-feedback');
 });
 $('download-audit').addEventListener('click',()=>{if(auditUrl)showError('auditDownload','audit-feedback');});
 assistant=EgyptAssistant.mount(engine,project=>{
   current=project;isSample=true;
   $('project-json').value=JSON.stringify(current,null,2);
   document.querySelectorAll('#samples button').forEach(button=>button.setAttribute('aria-pressed','false'));
   showError('');
   run();
 },()=>{
   if($('preview-dialog').open)$('preview-dialog').close();
   session=null;current=null;lastReport=null;
   $('project-json').value='';
   showError('','report-feedback');
   showError('','audit-feedback');
   document.querySelectorAll('#samples button').forEach(button=>button.setAttribute('aria-pressed','false'));
   showError('');
   initializeAudit();
   renderCatalogue();
 });
 translate();
 initializeAudit();
})();
