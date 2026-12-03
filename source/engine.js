(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.EgyptCode=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const valid=(n,min=0)=>typeof n==='number'&&Number.isFinite(n)&&n>=min;
  const positive=n=>valid(n)&&n>0;
  const clone=value=>JSON.parse(JSON.stringify(value));
  function citation(rule, lang='ar', includeEdition=false){
    if(rule.code==='ECP 305'){
      const excerpt=rule.article.replace(/^ECP 305(?:\s*—\s*)?/,'').trim();
      const description=lang==='ar'?excerpt:{'الجزء الأول':'Part 1','ملخصات':'summaries'}[excerpt];
      return description?'ECP 305 — '+description:'ECP 305';
    }
    if(lang==='ar')return [rule.code,rule.article,includeEdition?rule.edition:null].filter(Boolean).join(' — ');
    if(rule.rule_id==='EG-17')return 'Law 119 Article 15; Regulations Article 19';
    return 'Executive Regulations of Law 119/2008 — Article '+rule.article+(includeEdition&&rule.decree?' — '+rule.decree:'');
  }
  function createEngine(ruleList){
    const rules=new Map(ruleList.map(rule=>[rule.rule_id,clone(rule)]));
    const rule=id=>rules.get(id);
    const params=id=>rule(id).parameters;
    const knownUses=['living','office','kitchen','bathroom','wc','entrance','corridor','laundry','guard_room','stairwell','roof_service'];
    const nearly=(a,b)=>Math.abs(a-b)<=Number.EPSILON*Math.max(1,Math.abs(a),Math.abs(b))*8;
    const below=(a,b)=>a<b&&!nearly(a,b);
    const above=(a,b)=>a>b&&!nearly(a,b);
    function batch(){return {violations:[],reviews:[]};}
    function review(out,id,element,reason){
      out.reviews.push({rule_id:id,element_unique_id:element?.unique_id||null,element_description:element?.name||'',status:'needs-review',reason});
    }
    function identity(out,id,element){
      if(!element||typeof element.unique_id!=='string'||!element.unique_id.trim()){
        review(out,id,element,'missing-unique-id');return false;
      }return true;
    }
    function issue(out,id,element,check,evidence,changes=[],collection=null,severity=null){
      const r=rule(id);
      out.violations.push({violation_id:[id,element.unique_id,check].join('|'),rule_id:id,rule_version:r.version,
        code_citation:citation(r,'ar',true),
        element_unique_id:element.unique_id,element_description:element.name_ar||element.name||element.unique_id,
        element_description_en:element.name_en||element.name||element.unique_id,level:element.level||'',
        code_citation_en:citation(r,'en',true),
        check,severity:severity||r.severity,evidence,status:'provisional',rule_status:r.status,
        status_note_ar:r.status_note_ar,status_note_en:r.status_note_en,
        proposed_fix:clone(r.fix_template),
        fix:changes.length?{collection,unique_id:element.unique_id,changes,id_loss_warning:collection==='stairs'||collection==='projections'}:null});
    }
    function checkRoomHeights(rooms){
      const out=batch(),p=params('EG-01');
      for(const room of rooms){
        if(!identity(out,'EG-01',room))continue;
        if(!knownUses.includes(room.use)||!positive(room.clear_height_m)){review(out,'EG-01',room,'missing-classification-or-height');continue;}
        const required=p.exception_uses.includes(room.use)?p.exception_height_m:p.min_clear_height_m;
        if(below(room.clear_height_m,required))issue(out,'EG-01',room,'height',[
          {field:'clear_height_m',measured:room.clear_height_m,required,unit:'m',deficit:Number((required-room.clear_height_m).toFixed(6))}
        ],[{field:'clear_height_m',before:room.clear_height_m,after:required}],'rooms');
        if(room.sloped_fraction!==undefined){
          if(!valid(room.sloped_fraction)||room.sloped_fraction>1||room.is_top_floor!==true)review(out,'EG-01',room,'sloped-area-needs-review');
          else if(above(room.sloped_fraction,p.max_sloped_fraction))issue(out,'EG-01',room,'sloped-area',[{field:'sloped_fraction',measured:room.sloped_fraction,required:p.max_sloped_fraction,unit:'fraction'}]);
        }
      }return out;
    }
    function checkRoomSizes(rooms){
      const out=batch(),p=params('EG-02');
      for(const room of rooms){
        if(!identity(out,'EG-02',room))continue;
        if(!knownUses.includes(room.use)){review(out,'EG-02',room,'missing-classification');continue;}
        const threshold=p[room.use];if(!threshold)continue;
        const evidence=[],changes=[];
        for(const [field,key,unit] of [['area_m2','area_m2','m²'],['smallest_dimension_m','dimension_m','m']]){
          if(!positive(room[field])){review(out,'EG-02',room,'missing-'+field);continue;}
          if(below(room[field],threshold[key])){
            evidence.push({field,measured:room[field],required:threshold[key],unit,deficit:Number((threshold[key]-room[field]).toFixed(6))});
            changes.push({field,before:room[field],after:threshold[key]});
          }
        }
        if(evidence.length)issue(out,'EG-02',room,'size',evidence,changes,'rooms');
      }return out;
    }
    function checkOpenings(rooms){
      const out=batch(),p=params('EG-03');
      const livingUses=['living','office','stairwell'];
      const serviceUses=['kitchen','bathroom','wc','laundry'];
      for(const room of rooms){
        if(!identity(out,'EG-03',room))continue;
        if(!livingUses.includes(room.use)&&!serviceUses.includes(room.use)){review(out,'EG-03',room,'opening-use-needs-classification');continue;}
        if(!positive(room.area_m2)||!Array.isArray(room.openings)){review(out,'EG-03',room,'missing-opening-data');continue;}
        if(room.mechanical_ventilation===true){review(out,'EG-03',room,'mechanical-alternative-needs-engineer');continue;}
        const evidence=[];
        // Stairwell individual-opening minimum follows article 96; its total-area ratio is a service ratio.
        const fraction=room.use==='living'||room.use==='office'?p.living_fraction:p.service_fraction;
        const minimum=livingUses.includes(room.use)?p.living_opening_m2:p.service_opening_m2;
        let total=0,complete=true;
        for(const opening of room.openings){
          if(opening.mechanical_only===true)continue;
          if(!valid(opening.area_m2)||!['street','approved-courtyard'].includes(opening.exposure)){
            review(out,'EG-03',room,'opening-area-or-exposure-needs-review');complete=false;continue;
          }
          total+=opening.area_m2;
          if(below(opening.area_m2,minimum))evidence.push({field:'single_opening_m2',measured:opening.area_m2,required:minimum,unit:'m²',opening_unique_id:opening.unique_id||null});
          if(!valid(opening.sill_m)){review(out,'EG-03',room,'missing-sill');continue;}
          if(below(opening.sill_m,p.min_sill_m)){
            if(opening.has_railing===true){
              if(!valid(opening.railing_height_m))review(out,'EG-03',room,'missing-railing-height');
              else if(below(opening.railing_height_m,p.min_railing_m))evidence.push({field:'railing_height_m',measured:opening.railing_height_m,required:p.min_railing_m,unit:'m'});
            }else if(opening.has_railing===false)evidence.push({field:'sill_m',measured:opening.sill_m,required:p.min_sill_m,unit:'m'});
            else review(out,'EG-03',room,'missing-railing-classification');
          }
        }
        if(complete&&below(total/room.area_m2,fraction))evidence.unshift({field:'opening_fraction',measured:total/room.area_m2,required:fraction,unit:'fraction',deficit:Number((fraction-total/room.area_m2).toFixed(6))});
        if(evidence.length)issue(out,'EG-03',room,'openings',evidence);
      }return out;
    }
    function checkStairs(stairs){
      const out=batch(),p=params('EG-04');
      for(const stair of stairs){
        if(!identity(out,'EG-04',stair))continue;
        if(stair.construction!=='component'||stair.curved===true){review(out,'EG-04',stair,'stair-not-automatically-checkable');continue;}
        const checks=[['tread_m',p.min_tread_m,'min','major'],['riser_m',p.max_riser_m,'max','major'],
          ['consecutive_steps',p.max_steps,'max','major'],['handrail_m',p.min_handrail_m,'min','major'],
          ['headroom_m',p.min_headroom_m,'min','critical']];
        if(!Number.isInteger(stair.units_per_floor)||stair.units_per_floor<1)review(out,'EG-04',stair,'missing-unit-count');
        else checks.push(['width_m',stair.units_per_floor>p.unit_boundary?p.min_width_many_units_m:p.min_width_m,'min','critical']);
        if(stair.landing_present===true&&positive(stair.tread_m))checks.push(['landing_length_m',p.landing_treads*stair.tread_m,'min','major']);
        else if(stair.landing_present!==false)review(out,'EG-04',stair,'missing-landing-data');
        const missingRequiredLanding=stair.landing_present===false &&
          (stair.landing_required===true || (Number.isInteger(stair.consecutive_steps) && stair.consecutive_steps>=p.max_steps));
        const missingLandingEvidence={field:'landing_present',measured:false,required:true,unit:'boolean'};
        for(const [field,required,direction,severity] of checks){
          if(!positive(stair[field])||(field==='consecutive_steps'&&!Number.isInteger(stair[field]))){review(out,'EG-04',stair,'missing-'+field);continue;}
          if(direction==='min'?below(stair[field],required):above(stair[field],required)){
            const evidence=[{field,measured:stair[field],required,unit:field==='consecutive_steps'?'count':'m'}];
            const combined=field==='consecutive_steps'&&missingRequiredLanding;
            if(combined)evidence.push(missingLandingEvidence);
            issue(out,'EG-04',stair,field,evidence,
              combined?[]:[{field,before:stair[field],after:required}],'stairs',severity);
          }
        }
        if(missingRequiredLanding && !(stair.consecutive_steps>p.max_steps && Number.isInteger(stair.consecutive_steps))){
          issue(out,'EG-04',stair,'landing-missing',[missingLandingEvidence],[],'stairs','major');
        }
      }return out;
    }
    function checkDoors(doors){
      const out=batch(),p=params('EG-05');
      for(const door of doors){
        if(!identity(out,'EG-05',door))continue;
        if(!Object.hasOwn(p,door.serves_use)||!positive(door.clear_width_m)){review(out,'EG-05',door,'missing-door-classification-or-width');continue;}
        const required=p[door.serves_use];
        if(below(door.clear_width_m,required))issue(out,'EG-05',door,'width',[{field:'clear_width_m',measured:door.clear_width_m,required,unit:'m'}],
          [{field:'clear_width_m',before:door.clear_width_m,after:required}],'doors');
      }return out;
    }
    function checkProjections(projections,streetWidth){
      const out=batch(),p=params('EG-11');
      for(const projection of projections){
        if(!identity(out,'EG-11',projection))continue;
        if(!positive(streetWidth)||!['balcony','tower','cornice'].includes(projection.type)){
          review(out,'EG-11',projection,'missing-street-or-projection-classification');continue;
        }
        const evidence=[],changes=[];
        function compare(field,required,kind){
          if(!valid(projection[field])){review(out,'EG-11',projection,'missing-'+field);return;}
          if(kind==='max'?above(projection[field],required):below(projection[field],required)){
            evidence.push({field,measured:projection[field],required,unit:'m'});changes.push({field,before:projection[field],after:required});
          }
        }
        if(projection.type==='cornice'){
          if(projection.is_ground_floor!==true){review(out,'EG-11',projection,'cornice-scope-needs-review');continue;}
          if(streetWidth<p.cornice_street_min_m){review(out,'EG-11',projection,'cornice-street-scope-needs-review');continue;}
          compare('depth_m',streetWidth<=p.cornice_street_boundary_m?p.cornice_narrow_max_m:p.cornice_wide_max_m,'max');
          compare('height_m',p.cornice_min_height_m,'min');
        }else{
          const max=Math.min(streetWidth*(projection.type==='tower'?p.tower_street_fraction:p.balcony_street_fraction),p.max_projection_m);
          compare('depth_m',max,'max');compare('height_m',p.min_balcony_height_m,'min');compare('neighbor_distance_m',p.min_neighbor_m,'min');
          if(projection.type==='balcony'&&streetWidth<p.min_street_m&&positive(projection.depth_m))evidence.push({field:'street_width_m',measured:streetWidth,required:p.min_street_m,unit:'m'});
          if(Number.isInteger(projection.floor_above_pavement)&&projection.floor_above_pavement>=1){
            const required=Math.min(p.min_railing_m+Math.max(0,projection.floor_above_pavement-p.base_floors)*p.extra_floor_railing_m,p.max_railing_m);
            compare('railing_m',required,'min');
          }else review(out,'EG-11',projection,'missing-balcony-floor');
          if(projection.intrudes_courtyard_or_setback===true)evidence.push({field:'intrudes_courtyard_or_setback',measured:true,required:false,unit:'boolean'});
          else if(projection.intrudes_courtyard_or_setback!==false)review(out,'EG-11',projection,'missing-site-boundary-review');
        }
        if(evidence.length)issue(out,'EG-11',projection,'projection',evidence,changes,'projections');
      }return out;
    }
    function checkRoofServices(roof){
      const out=batch(),p=params('EG-12');
      if(!identity(out,'EG-12',roof))return out;
      if(!['service','residential'].includes(roof.classification)){review(out,'EG-12',roof,'roof-needs-human-classification');return out;}
      if(!valid(roof.area_m2)||!positive(roof.ground_floor_m2))review(out,'EG-12',roof,'missing-roof-area');
      else if(above(roof.area_m2/roof.ground_floor_m2,p.max_fraction))issue(out,'EG-12',roof,'area',[
        {field:'roof_fraction',measured:roof.area_m2/roof.ground_floor_m2,required:p.max_fraction,unit:'fraction'}
      ],[{field:'area_m2',before:roof.area_m2,after:p.max_fraction*roof.ground_floor_m2}],'roof_services');
      if(roof.classification==='residential'||roof.forms_residential_unit===true)issue(out,'EG-12',roof,'residential-use',[
        {field:'forms_residential_unit',measured:true,required:false,unit:'boolean'}]);
      else if(roof.forms_residential_unit!==false)review(out,'EG-12',roof,'roof-residential-status-needs-review');
      return out;
    }
    function checkFire(project){
      const out=batch(),gate=checkExemption(project);
      out.executed=gate.exempt===false;out.gate=gate;
      if(!out.executed){out.skip_reason=gate.exempt===true?'exempt':'gate-undetermined';return out;}
      const p=params('EG-07');
      for(const element of project.escape_elements||[]){
        if(!identity(out,'EG-07',element))continue;
        const evidence=[];
        function minimum(field,required){
          if(!positive(element[field]))review(out,'EG-07',element,'missing-'+field);
          else if(below(element[field],required))evidence.push({field,measured:element[field],required,unit:'m'});
        }
        if(['access_door','exit_door'].includes(element.kind)){
          const required=element.kind==='exit_door'?p.exit_min_m:p.access_min_m;
          minimum('clear_width_m',required);
          if(positive(element.clear_width_m)&&above(element.clear_width_m,p.single_max_m))evidence.push({field:'clear_width_m',measured:element.clear_width_m,required:p.single_max_m,unit:'m'});
        }else if(element.kind==='double_door'){
          if(!Array.isArray(element.leaf_widths_m)||element.leaf_widths_m.length!==2||!element.leaf_widths_m.every(positive))review(out,'EG-07',element,'missing-door-leaves');
          else element.leaf_widths_m.forEach(width=>{
            if(below(width,p.double_leaf_min_m)||above(width,p.double_leaf_max_m))evidence.push({field:'leaf_width_m',measured:width,required:width<p.double_leaf_min_m?p.double_leaf_min_m:p.double_leaf_max_m,unit:'m'});
          });
        }else if(['corridor','ramp','stair','exit','exit_passage'].includes(element.kind)){
          if(!positive(element.clear_width_m))review(out,'EG-07',element,'missing-route-width');
          else if(below(element.clear_width_m,p.min_route_width_m)){
            const allowed=positive(element.designed_width_m)&&!below(element.designed_width_m,p.min_route_width_m)&&
              valid(element.encroachment_m)&&!above(element.encroachment_m,p.max_encroachment_m)&&
              ['handrail','decoration','door_frame'].includes(element.encroachment_cause)&&
              !below(element.clear_width_m,element.designed_width_m-element.encroachment_m);
            if(!allowed)evidence.push({field:'clear_width_m',measured:element.clear_width_m,required:p.min_route_width_m,unit:'m'});
          }
        }else{review(out,'EG-07',element,'unknown-escape-element');continue;}
        minimum('headroom_m',element.has_overhead_projection===true?p.min_projection_headroom_m:p.min_headroom_m);
        if(evidence.length)issue(out,'EG-07',element,'route-dimensions',evidence);
      }
      const exitParams=params('EG-08');
      for(const floor of project.exit_floors||[]){
        if(!identity(out,'EG-08',floor))continue;
        if(!Number.isInteger(floor.exit_count)||floor.exit_count<0)review(out,'EG-08',floor,'missing-exit-count');
        else if(floor.exit_count<exitParams.min_exits)issue(out,'EG-08',floor,'exit-count',[{field:'exit_count',measured:floor.exit_count,required:exitParams.min_exits,unit:'count'}]);
      }
      for(const door of project.escape_doors||[]){
        if(!identity(out,'EG-08',door))continue;
        if(door.escape_direction==='with')continue;
        if(door.escape_direction!=='against'){review(out,'EG-08',door,'missing-escape-direction');continue;}
        const occupancyKnown=Number.isInteger(door.occupant_load)&&door.occupant_load>=0;
        const residentialKnown=door.is_residential_unit===false||(door.is_residential_unit===true&&valid(door.farthest_to_door_m)&&door.path_verified===true);
        if((occupancyKnown&&door.occupant_load<=exitParams.occupancy_exception)||
          (door.is_residential_unit===true&&residentialKnown&&door.farthest_to_door_m<=exitParams.residential_exception_m))continue;
        if(!occupancyKnown||!residentialKnown){review(out,'EG-08',door,'door-swing-exception-needs-review');continue;}
        issue(out,'EG-08',door,'door-swing',[{field:'escape_direction',measured:'against',required:'with',unit:'direction'}]);
      }
      const travelParams=params('EG-09');
      for(const unit of project.unit_travel||[]){
        if(!identity(out,'EG-09',unit))continue;
        if(!valid(unit.distance_m)||unit.path_verified!==true||!['residential','other'].includes(unit.use)){
          review(out,'EG-09',unit,'walkable-path-needs-human-verification');continue;
        }
        const required=unit.use==='residential'?travelParams.residential_max_m:travelParams.other_max_m;
        if(above(unit.distance_m,required))issue(out,'EG-09',unit,'unit-travel',[{field:'distance_m',measured:unit.distance_m,required,unit:'m'}]);
      }
      const ventParams=params('EG-10');
      for(const vent of project.stair_ventilation||[]){
        if(!identity(out,'EG-10',vent))continue;
        if(vent.method==='mechanical'){review(out,'EG-10',vent,'needs-mep-engineer');continue;}
        if(!['natural','smoke_trap'].includes(vent.method)||!positive(vent.stairwell_area_m2)||!valid(vent.openings_m2)){
          review(out,'EG-10',vent,'missing-ventilation-data');continue;
        }
        if(vent.exposure==='courtyard'){
          if(!positive(vent.courtyard_min_dimension_m)||!positive(vent.building_height_m)){
            review(out,'EG-10',vent,'courtyard-exposure-needs-review');continue;
          }
        }else if(vent.exposure!=='street'){review(out,'EG-10',vent,'unknown-ventilation-exposure');continue;}
        const required=vent.method==='natural'?ventParams.openings_fraction:ventParams.smoke_trap_fraction;
        const evidence=[];
        if(below(vent.openings_m2/vent.stairwell_area_m2,required))evidence.push({field:'ventilation_fraction',measured:vent.openings_m2/vent.stairwell_area_m2,required,unit:'fraction'});
        if(vent.exposure==='courtyard'&&below(vent.courtyard_min_dimension_m,ventParams.courtyard_height_fraction*vent.building_height_m))evidence.push({field:'courtyard_min_dimension_m',measured:vent.courtyard_min_dimension_m,required:ventParams.courtyard_height_fraction*vent.building_height_m,unit:'m'});
        if(vent.method==='smoke_trap'){
          if(!positive(vent.trap_area_m2))review(out,'EG-10',vent,'missing-trap-area');
          else if(below(vent.trap_area_m2,vent.stairwell_area_m2))evidence.push({field:'trap_area_m2',measured:vent.trap_area_m2,required:vent.stairwell_area_m2,unit:'m²'});
        }
        if(evidence.length)issue(out,'EG-10',vent,'ventilation',evidence);
      }
      return out;
    }
    function checkExemption(project){
      const p=params('EG-06');
      const areas=project.floor_areas_m2;
      const measured={top_floor_m:project.top_floor_m,largest_floor_m2:Array.isArray(areas)&&areas.length&&areas.every(positive)?Math.max(...areas):project.largest_floor_m2,basement_depth_m:project.has_basement===false?null:project.basement_depth_m,has_basement:project.has_basement};
      const invalidAreas=areas!==undefined&&(!Array.isArray(areas)||!areas.length||!areas.every(positive));
      const complete=project.use==='residential'&&valid(measured.top_floor_m)&&positive(measured.largest_floor_m2)&&!invalidAreas&&
        (project.has_basement===false||valid(measured.basement_depth_m));
      const conditions={top_floor:complete?measured.top_floor_m<=p.max_top_floor_m:null,
        floor_area:complete?measured.largest_floor_m2<=p.max_floor_area_m2:null,
        basement:complete?(project.has_basement===false||measured.basement_depth_m<=p.max_basement_depth_m):null};
      const exempt=complete?Object.values(conditions).every(Boolean):null;
      return {rule_id:'EG-06',exempt,measured,limits:clone(p),conditions,
        status:complete?'illustrative-calculation':'needs-review',
        message_ar:!complete?'بيانات غير مكتملة أو استخدام خارج النطاق — لا يُحسم الإعفاء':exempt?'معفى من فحص الحريق الكامل — يُطبق فقط الفحص المعماري':'غير معفى. فحص كود الحريق الكامل مطلوب — EG-07..EG-10 لإعادة التحقق',
        message_en:!complete?'Incomplete data or out-of-scope use — exemption undetermined':exempt?'Exempt from full fire-code check — architectural checks only':'Not exempt. Full fire-code check required — EG-07..EG-10 pending re-verification',
        warning_ar:'معفى لا تعني المبنى آمن',warning_en:'Exempt does not mean the building is safe.'};
    }
    function runtimeReadiness(){
      const required=['rule_id','code','article','edition','status','severity','parameters','pass_logic','fix_template','approved_by','approved_at','version'];
      const invalid=[];
      for(const r of rules.values())if(required.some(key=>!Object.hasOwn(r,key)))invalid.push(r.rule_id);
      const unapproved=[...rules.values()].filter(r=>r.priority==='Must'&&
        !(r.status==='approved'&&typeof r.approved_by==='string'&&r.approved_by.trim()&&
          !/[\[\]<>]|placeholder|اسم المهندس/i.test(r.approved_by)&&typeof r.approved_at==='string'&&
          /^\d{4}-\d{2}-\d{2}$/.test(r.approved_at)&&Number.isFinite(Date.parse(r.approved_at))&&
          new Date(r.approved_at).toISOString().slice(0,10)===r.approved_at)).map(r=>r.rule_id);
      return {ready:invalid.length===0&&unapproved.length===0&&rules.size===20,invalid,unapproved};
    }
    function runCheck(project,{illustrative=false}={}){
      const readiness=runtimeReadiness();
      const out={violations:[],reviews:[],gate:null,fire_executed:false,planning:'unavailable',illustrative,
        rules_version:'0.1.0',project_id:project.project_id||null,project_name_ar:project.name_ar||project.name||'',project_name_en:project.name_en||project.name||'',
        readiness,unavailable_rules:[...rules.values()].filter(r=>r.priority!=='Must').map(r=>r.rule_id)};
      if(readiness.invalid.length||rules.size!==20||(!readiness.ready&&!(illustrative&&project.illustrative===true))){out.blocked=true;out.reason='engineer-approval-required';return out;}
      for(const collection of ['rooms','stairs','doors','projections','escape_elements','exit_floors','escape_doors','unit_travel','stair_ventilation']){
        if(!Array.isArray(project[collection])||project[collection].some(el=>!el||typeof el!=='object')){out.blocked=true;out.reason='invalid-project-structure';return out;}
      }
      const all=[...project.rooms,...project.stairs,...project.doors,...project.projections,...project.escape_elements,...project.exit_floors,...project.escape_doors,...project.unit_travel,...project.stair_ventilation];
      const roof=project.roof_services;
      const hasRoofData=roof!=null&&['classification','area_m2','ground_floor_m2','forms_residential_unit'].some(key=>roof[key]!=null);
      if(hasRoofData)all.push(roof);
      const ids=new Set();
      for(const element of all){
        if(!element||typeof element.unique_id!=='string'||!element.unique_id.trim()||ids.has(element.unique_id)){
          out.blocked=true;out.reason='unique-ids-required';return out;
        }ids.add(element.unique_id);
      }
      out.gate=checkExemption(project);
      const fire=checkFire(project);out.fire_executed=fire.executed;out.fire_skip_reason=fire.skip_reason||null;
      const batches=[checkRoomHeights(project.rooms),checkRoomSizes(project.rooms),checkOpenings(project.rooms),
        checkStairs(project.stairs),checkDoors(project.doors),checkProjections(project.projections,project.street_width_m),fire];
      if(hasRoofData)batches.push(checkRoofServices(roof));
      for(const result of batches){out.violations.push(...result.violations);out.reviews.push(...result.reviews);}
      out.violations.sort((a,b)=>a.violation_id.localeCompare(b.violation_id));
      out.counts={total:out.violations.length,critical:out.violations.filter(v=>v.severity==='critical').length,
        major:out.violations.filter(v=>v.severity==='major').length,minor:out.violations.filter(v=>v.severity==='minor').length};
      return out;
    }
    function measurePolyline(points){
      if(!Array.isArray(points)||points.length<2||points.some(point=>!Array.isArray(point)||point.length!==2||point.some(n=>typeof n!=='number'||!Number.isFinite(n))))return {status:'needs-review',distance_m:null};
      let length=0;for(let i=1;i<points.length;i++)length+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
      return {status:'measurement-only',distance_m:length};
    }
    function checkFireRatingData(elements){
      return elements.map(element=>({element_unique_id:element.unique_id||null,status:typeof element.fire_rating==='string'&&element.fire_rating.trim()?'data-present-not-assessed':'data-missing',rule_id:'EG-20'}));
    }
    return {checkExemption,checkRoomHeights,checkRoomSizes,checkOpenings,checkStairs,checkDoors,checkProjections,checkRoofServices,checkFire,runtimeReadiness,runCheck,measurePolyline,checkFireRatingData};
  }
  return {createEngine,citation};
});
