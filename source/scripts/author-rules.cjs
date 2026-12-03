// Offline authoring utility. Values copied from the supplied MVP specification §3.1.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const definitions = [
  ['الارتفاع الصافي','Clear floor height','93', {min_clear_height_m:2.70,exception_height_m:2.30,exception_uses:['entrance','corridor','bathroom','laundry','guard_room'],max_sloped_fraction:0.25}, 'room-height','major'],
  ['مساحات وأبعاد الغرف','Room areas and dimensions','94', {living:{area_m2:7.5,dimension_m:2.5},kitchen:{area_m2:3.00,dimension_m:1.50},bathroom:{area_m2:1.50,dimension_m:1.20},wc:{area_m2:0.80,dimension_m:0.80},guard_room:{area_m2:5.00,dimension_m:2.00}},'room-size','major'],
  ['الإضاءة والتهوية','Natural light and ventilation','96',{living_fraction:0.08,service_fraction:0.10,living_opening_m2:0.5,service_opening_m2:0.25,min_sill_m:0.90,min_railing_m:0.90},'openings','major'],
  ['هندسة السلالم','Stair geometry','100',{min_tread_m:0.27,max_riser_m:0.17,unit_boundary:4,min_width_m:1.10,min_width_many_units_m:1.30,max_steps:14,landing_treads:4,min_handrail_m:0.90,min_headroom_m:2.10},'stairs','critical'],
  ['عرض الأبواب','Door widths','97',{living:0.80,office:0.80,kitchen:0.70,bathroom:0.70,wc:0.70,shop:1.00,garage:2.80},'doors','major'],
  ['بوابة إعفاء الحريق','Fire exemption gate','106',{max_top_floor_m:16,max_floor_area_m2:400,max_basement_depth_m:3},'exemption','critical'],
  ['أبعاد مسار الهروب','Escape route dimensions','ECP 305 — الجزء الأول',{access_min_m:0.80,exit_min_m:0.90,single_max_m:1.20,double_leaf_min_m:0.60,double_leaf_max_m:1.20,min_route_width_m:1.10,max_encroachment_m:0.05,min_headroom_m:2.10,min_projection_headroom_m:2.05},'escape-dimensions','critical'],
  ['عدد المخارج واتجاه الأبواب','Exits and door swing','ECP 305 — ملخصات',{min_exits:2,residential_exception_m:15,occupancy_exception:60},'exits','critical'],
  ['الارتحال داخل الوحدة','Travel within a unit','ECP 305 — ملخصات',{residential_max_m:15,other_max_m:9},'unit-travel','critical'],
  ['تهوية بئر السلم','Stairwell ventilation','ECP 305 — الجزء الأول',{openings_fraction:0.10,smoke_trap_fraction:0.30,courtyard_height_fraction:0.25},'stair-ventilation','major'],
  ['البروزات','Projections','103',{cornice_min_height_m:2.5,cornice_street_min_m:8,cornice_street_boundary_m:10,cornice_narrow_max_m:0.10,cornice_wide_max_m:0.20,min_balcony_height_m:4,balcony_street_fraction:0.10,tower_street_fraction:0.05,max_projection_m:1.25,min_neighbor_m:1.50,min_street_m:6,min_railing_m:0.90,base_floors:5,extra_floor_railing_m:0.05,max_railing_m:1.20},'projections','major'],
  ['خدمات السطح','Roof service rooms','104',{max_fraction:0.25},'roof-services','major'],
  ['الإتاحة','Accessibility','142',{},'unavailable','major'],
  ['مواقف السيارات','Parking','108، 130–132',{},'unavailable','major'],
  ['الأفنية','Courtyards','98',{},'unavailable','major'],
  ['منور الجيب','Recessed light well','99',{},'unavailable','minor'],
  ['التخطيط المؤقت','Temporary planning','قانون 119 مادة 15؛ اللائحة مادة 19',{},'unavailable','critical'],
  ['فصل المخارج','Exit separation','ECP 305',{},'measurement-only','critical'],
  ['مسافة الارتحال الكاملة','Full travel distance','ECP 305',{},'measurement-only','critical'],
  ['اكتمال بيانات مقاومة الحريق','Fire rating data completeness','ECP 305',{},'data-completeness-only','major']
];
const rules = definitions.map(([ar,en,article,parameters,logic,severity],index) => {
  const number=index+1, fire=number>=7 && number<=10;
  return {rule_id:`EG-${String(number).padStart(2,'0')}`,name_ar:ar,name_en:en,
    code:fire||number>=18?'ECP 305':'اللائحة التنفيذية لقانون البناء 119/2008',
    article,edition:fire||number>=18?'ECP 305 — طبعة سابقة، لإعادة التحقق':'قرار 144/2009',
    decree:fire||number>=18?null:'144/2009',
    priority:number<=12?'Must':number<=17?'Should':'Could',
    status:fire?'pending-2026-reverification':'blocked',
    status_note_ar:fire?'القيمة من عصر ECP 305 — لإعادة التحقق على نص 2026':number<=12?'بانتظار اعتماد مهندس مرخّص':'غير متاح في v0.1 — هيكل فقط',
    status_note_en:fire?'Value from ECP 305 era — pending re-verification against the 2026 text':number<=12?'Awaiting licensed engineer approval':'Unavailable in v0.1 — structure only',
    severity,parameters,pass_logic:logic,
    fix_template:{ar:'راجع العنصر والقيمة المقترحة مع المهندس المسؤول قبل أي تغيير.',en:'Review the element and proposed value with the responsible engineer before changing it.'},
    approved_by:null,approved_at:null,version:'0.1.0',
    source_ref:`source-pack/mvp-egyptian-code-engine.md#EG-${String(number).padStart(2,'0')}`};
});
fs.writeFileSync(path.join(root,'rules.json'),JSON.stringify(rules,null,2)+'\n');
console.log(`Wrote ${rules.length} draft rules; no engineer approval fabricated.`);
