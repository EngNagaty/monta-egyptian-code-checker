// Synthetic test data only, never a real customer model or approved ground truth.
const clone=value=>JSON.parse(JSON.stringify(value));
const room=(id,use='living')=>({unique_id:id,name_ar:'غرفة توضيحية '+id,name_en:'Illustrative room '+id,level:'L2',use,clear_height_m:use==='bathroom'?2.4:2.85,
  area_m2:use==='bathroom'?2.2:use==='kitchen'?6:18,smallest_dimension_m:use==='bathroom'?1.3:use==='kitchen'?2:3,
  openings:[{unique_id:id+'-window',area_m2:use==='bathroom'?0.3:use==='kitchen'?0.8:2,exposure:'street',sill_m:0.95,has_railing:false}]});
const stair=id=>({unique_id:id,name_ar:'سلم توضيحي '+id,name_en:'Illustrative stair '+id,level:'L2',construction:'component',units_per_floor:4,
  width_m:1.1,tread_m:0.27,riser_m:0.17,consecutive_steps:14,landing_present:true,landing_length_m:1.2,handrail_m:0.90,headroom_m:2.10});
const projection={unique_id:'projection',name_ar:'شرفة توضيحية',name_en:'Illustrative balcony',level:'L2',type:'balcony',depth_m:1,height_m:4.2,neighbor_distance_m:1.6,railing_m:0.90,floor_above_pavement:2,intrudes_courtyard_or_setback:false};
const base={project_id:'synthetic-small',illustrative:true,name_ar:'عمارة صغيرة معفاة — توضيحي',name_en:'Small exempt building — illustrative',use:'residential',floors:3,top_floor_m:12,largest_floor_m2:350,has_basement:true,basement_depth_m:2,street_width_m:20,
 rooms:[room('living'),room('kitchen','kitchen'),room('bathroom','bathroom')],stairs:[stair('main-stair')],
 doors:[{unique_id:'main-door',name_ar:'باب معيشة توضيحي',name_en:'Illustrative living room door',serves_use:'living',clear_width_m:0.80}],
 projections:[projection],roof_services:{unique_id:'roof',name_ar:'خدمات سطح توضيحية',name_en:'Illustrative roof services',classification:'service',area_m2:20,ground_floor_m2:100,forms_residential_unit:false},
 escape_elements:[{unique_id:'escape-door',name_ar:'باب مخرج توضيحي',name_en:'Illustrative exit door',kind:'exit_door',clear_width_m:0.9,headroom_m:2.10}],
 exit_floors:[{unique_id:'exit-floor',name_ar:'دور توضيحي',name_en:'Illustrative floor',exit_count:2}],
 escape_doors:[],unit_travel:[{unique_id:'unit-path',name_ar:'مسار وحدة توضيحي',name_en:'Illustrative unit route',use:'residential',distance_m:11,path_verified:true}],
 stair_ventilation:[{unique_id:'vent',name_ar:'تهوية سلم توضيحية',name_en:'Illustrative stair ventilation',method:'natural',exposure:'street',stairwell_area_m2:10,openings_m2:1}],
 full_travel:{path_points:[[0,0],[3,0],[3,4]],path_verified:true},fire_rating_elements:[]};
const seeded=clone(base);Object.assign(seeded,{project_id:'synthetic-seeded',name_ar:'مشروع فيه مخالفات شائعة — توضيحي',name_en:'Project with common violations — illustrative',top_floor_m:22,largest_floor_m2:520});
seeded.rooms=[
 {...room('height-a'),clear_height_m:2.55},{...room('height-b'),clear_height_m:2.55},
 {...room('size-living'),area_m2:6,smallest_dimension_m:2.4,openings:[{...room('x').openings[0],unique_id:'size-living-window',area_m2:0.6}]},
 {...room('size-kitchen','kitchen'),area_m2:2.2,smallest_dimension_m:1.4,openings:[{...room('x').openings[0],unique_id:'size-kitchen-window',area_m2:0.3}]},
 {...room('size-bathroom','bathroom'),area_m2:1,smallest_dimension_m:0.9,openings:[{...room('x').openings[0],unique_id:'size-bathroom-window',area_m2:0.25}]},
 {...room('opening-living'),openings:[{...room('x').openings[0],unique_id:'opening-living-window',area_m2:0.9}]},
 {...room('opening-bathroom','bathroom'),openings:[]}
];
seeded.stairs=[{...stair('steps'),consecutive_steps:15,landing_present:false},{...stair('handrail'),handrail_m:0.80}];
seeded.doors=[{unique_id:'door-a',name_ar:'باب معيشة أ',name_en:'Living door A',serves_use:'living',clear_width_m:0.70},
 {unique_id:'door-b',name_ar:'باب معيشة ب',name_en:'Living door B',serves_use:'living',clear_width_m:0.70},
 {unique_id:'door-kitchen',name_ar:'باب مطبخ',name_en:'Kitchen door',serves_use:'kitchen',clear_width_m:0.60}];
seeded.escape_elements=[{...base.escape_elements[0],clear_width_m:0.80},
 {unique_id:'escape-corridor',name_ar:'ممر هروب توضيحي',name_en:'Illustrative escape corridor',kind:'corridor',clear_width_m:1,headroom_m:2.10}];
seeded.exit_floors[0].exit_count=1;seeded.unit_travel[0].distance_m=18;seeded.stair_ventilation[0].openings_m2=0;
seeded.projections[0].depth_m=1.50;seeded.roof_services.area_m2=35;
const tower=clone(base);Object.assign(tower,{project_id:'synthetic-tower',name_ar:'برج سكني 8 طوابق — توضيحي',name_en:'8-storey residential tower — illustrative',floors:8,top_floor_m:24,largest_floor_m2:520});
const deepBasement = {
  ...clone(base),
  project_id: 'synthetic-deep-basement',
  name_ar: 'عمارة ببدروم عمقه 9 م',
  name_en: 'Building with a 9 m basement',
  basement_depth_m: 9
};
module.exports={ok:base,bad:seeded,tower,deepBasement};
