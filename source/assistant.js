(function () {
  'use strict';
  const pair = (ar, en) => ({ar, en});
  const number = (key, ar, en, options = {}) => ({key, label: pair(ar, en), ...options});
  const select = (key, ar, en, options) => ({
    key, label: pair(ar, en), options: options.map(([value, ar, en]) => ({value, label: pair(ar, en)}))
  });
  const uses = [
    ['living','معيشة','Living room'], ['office','مكتب','Office'], ['kitchen','مطبخ','Kitchen'],
    ['bathroom','حمام','Bathroom'], ['wc','دورة مياه','WC']
  ];
  const yesNo = [['yes','نعم','Yes'],['no','لا','No']];
  const steps = [
    {key:'top_floor_m', question:pair('ما ارتفاع أعلى دور عن منسوب الشارع؟','What is the top floor height above street level?'), fields:[number('top_floor_m','الارتفاع بالمتر','Height (m)',{zero:true})]},
    {key:'largest_floor_m2', question:pair('ما مساحة أكبر دور، بما في ذلك البدروم إن وُجد؟','What is the largest floor area, including the basement if present?'), fields:[number('largest_floor_m2','المساحة بالمتر المربع','Area (m²)')]},
    {key:'basement_depth_m', question:pair('ما عمق البدروم تحت منسوب الشارع؟ اكتب 0 إذا لم يوجد بدروم.','How deep is the basement below street level? Enter 0 if there is no basement.'), fields:[number('basement_depth_m','العمق بالمتر','Depth (m)',{zero:true})]},
    {key:'rooms', question:pair('أضف قياسات الغرف واحدة واحدة.','Add your room measurements one room at a time.'), fields:[
      select('use','استخدام الغرفة','Room use',uses), number('clear_height_m','الارتفاع الصافي (م)','Clear height (m)'),
      number('area_m2','مساحة الغرفة (م²)','Room area (m²)'), number('smallest_dimension_m','أصغر بُعد (م)','Smallest dimension (m)'),
      select('openingsStatus','فتحات الإضاءة والتهوية','Light and ventilation openings',[
        ['unknown','تحتاج مراجعة','Needs review'],['none','لا توجد فتحات','No openings'],['single','فتحة واحدة مقاسة','One measured opening']
      ]),
      number('opening_area_m2','مساحة الفتحة (م²)','Opening area (m²)',{when:['openingsStatus','single']}),
      select('exposure','الفتحة على','Opening faces',[['street','شارع','Street'],['approved-courtyard','فناء معتمد','Approved courtyard']]),
      number('sill_m','ارتفاع العتبة (م)','Sill height (m)',{zero:true,when:['openingsStatus','single']}),
      select('has_railing','يوجد درابزين','Guard present',yesNo),
      number('railing_height_m','ارتفاع الدرابزين (م)','Guard height (m)',{when:['has_railing','yes'],optional:true})
    ]},
    {key:'stairs', question:pair('أضف أبعاد السلالم. السلم المرسوم يدويًا يُحال للمراجعة.','Add stair measurements. Sketch-based stairs are flagged for review.'), fields:[
      select('construction','نوع السلم','Stair construction',[['component','سلم بمكوّنات','Component stair'],['sketch','مرسوم يدويًا','Sketch-based']]),
      number('width_m','عرض الشوط (م)','Flight width (m)'), number('units_per_floor','عدد الوحدات في الدور','Units per floor',{integer:true}),
      number('tread_m','النائمة (م)','Tread depth (m)'), number('riser_m','القائمة (م)','Riser height (m)'),
      number('consecutive_steps','عدد الدرجات المتتالية','Consecutive steps',{integer:true}), number('handrail_m','ارتفاع الدرابزين (م)','Handrail height (m)'),
      number('headroom_m','الارتفاع الصافي (م)','Headroom (m)'), select('landing_present','هل توجد البسطة المطلوبة؟','Is the required landing present?',[
        ['yes','توجد بسطة','Landing present'],['no','لا توجد بسطة','Landing missing'],['unknown','غير معروف / غير منطبق','Unknown / not applicable']
      ]),
      number('landing_length_m','طول البسطة (م)','Landing length (m)',{when:['landing_present','yes']})
    ]},
    {key:'doors', question:pair('أضف عرض كل باب واستخدامه.','Add the clear width and use of each door.'), fields:[
      select('serves_use','الباب يخدم','Door serves',[...uses,['shop','محل','Shop'],['garage','جراج','Garage']]),
      number('clear_width_m','العرض الصافي (م)','Clear width (m)')
    ]},
    {key:'fire', question:pair('المشروع غير معفى. أدخل قياسات الهروب المتاحة، أو تخطّها لتراجعها مع المهندس.','The project is not exempt. Enter the available egress measurements or skip them for engineer review.'), fields:[
      number('exit_count','عدد المخارج في الدور','Floor exit count',{integer:true,zero:true,optional:true}),
      number('exit_width','عرض باب المخرج الصافي (م)','Exit door clear width (m)',{optional:true}),
      number('exit_headroom','الارتفاع الصافي عند المخرج (م)','Exit headroom (m)',{optional:true}),
      number('corridor_width','عرض ممر الهروب (م)','Escape corridor width (m)',{optional:true}),
      number('corridor_headroom','الارتفاع الصافي للممر (م)','Corridor headroom (m)',{optional:true})
    ]}
  ];

  const labels = {
    ar:{intro:'هراجع معاك القياسات المدخلة باستخدام مسودات القواعد للمباني السكنية.', send:'إرسال الإجابة', add:'فحص العنصر', next:'تابع', skip:'تخطّي للمراجعة', finish:'عرض التقرير', select:'اختر', numeric:'أدخل رقمًا صالحًا بالوحدة الموضحة.', required:'أكمل الحقول المطلوبة.', empty:'أدخل قياسًا واحدًا على الأقل أو تخطّ الخطوة.', saved:'تم تسجيل القياس.', skipped:'تُركت القياسات للمراجعة.', result:'مخالفات توضيحية', review:'بنود تحتاج مراجعة', done:'التقرير جاهز. راجع البطاقات والقياسات المقترحة.', at:'الآن', room:'غرفة', stair:'سلم', door:'باب', corridor:'ممر هروب', exit:'باب مخرج', floor:'دور'},
    en:{intro:'I’ll review entered measurements using draft rules for residential buildings.', send:'Send answer', add:'Check item', next:'Continue', skip:'Skip for review', finish:'Show report', select:'Choose', numeric:'Enter a valid number in the indicated unit.', required:'Complete the required fields.', empty:'Enter at least one measurement or skip this step.', saved:'Measurement recorded.', skipped:'Measurements left for review.', result:'illustrative findings', review:'items for review', done:'Your report is ready. Review the cards and proposed measurements.', at:'Now', room:'Room', stair:'Stair', door:'Door', corridor:'Escape corridor', exit:'Exit door', floor:'Floor'}
  };
  const byId = id => document.getElementById(id);
  const progress = {
    ar:['بوابة الحريق EG-06 · الارتفاع','بوابة الحريق EG-06 · المساحة','بوابة الحريق EG-06 · البدروم','قياسات الغرف','قياسات السلالم','قياسات الأبواب','قياسات الهروب'],
    en:['Fire gate EG-06 · Height','Fire gate EG-06 · Area','Fire gate EG-06 · Basement','Room measurements','Stair measurements','Door measurements','Egress measurements']
  };
  const displayNumber = input => input.trim()
    .replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/[٫,]/g, '.').replace(/٬/g, '');

  function mount(engine, onComplete, onReset) {
    const form = byId('assistant-form');
    const fields = byId('assistant-fields');
    const transcript = byId('assistant-log');
    const send = byId('assistant-send');
    const next = byId('assistant-next');
    let lang = 'ar';
    let state;
    let enabled = false;

    function reset() {
      state = {step:0, messages:[], saved:0, done:false, error:null, project:{
        project_id:crypto.randomUUID(), illustrative:true, guided:true, use:'residential',
        name_ar:'مشروع من المحادثة', name_en:'Guided project', rooms:[], stairs:[], doors:[], projections:[],
        escape_elements:[], exit_floors:[], escape_doors:[], unit_travel:[], stair_ventilation:[]
      }};
      transcript.replaceChildren();
      question();
      drawForm();
      drawMessages();
    }
    function addMessage(text, from = 'assistant') {
      state.messages.push({text, from});
    }
    function question() {
      addMessage(steps[state.step].question,'current-question');
    }
    function drawMessages(retranslate=false) {
      state.messages.forEach(({text,from},index)=>{
        let item=transcript.children[index];
        if(!item){item=document.createElement('li');item.textContent=text[lang];transcript.append(item);}
        else if(retranslate)item.textContent=text[lang];
        item.className='chat-bubble '+(index===state.messages.length-1||from==='user'?from:'');
      });
      transcript.scrollTop = transcript.scrollHeight;
    }
    function shown(field, value) {
      const step = steps[state.step].key;
      if (step==='rooms' && ['exposure','has_railing','railing_height_m'].includes(field.key) && value('openingsStatus')!=='single') return false;
      if (step==='stairs' && field.key!=='construction' && value('construction')!=='component') return false;
      return !field.when || value(field.when[0])===field.when[1];
    }
    function syncFields() {
      const value = key => form.elements.namedItem(key)?.value;
      if (state.done) return;
      for (const field of steps[state.step].fields) {
        const input = form.elements.namedItem(field.key);
        input.parentElement.hidden = !shown(field, value);
        input.disabled = !enabled || input.parentElement.hidden;
      }
    }
    function drawForm(keepValues = false) {
      const values = keepValues ? Object.fromEntries(new FormData(form)) : {};
      fields.replaceChildren();
      form.hidden = state.done;
      byId('assistant-progress').textContent=state.done
        ?(lang==='ar'?'تقرير الفحص جاهز':'Check report ready')
        :progress[lang][state.step];
      if (state.done) return;
      const step = steps[state.step];
      for (const field of step.fields) {
        const label = document.createElement('label');
        const input = document.createElement(field.options?'select':'input');
        label.textContent = field.label[lang];
        input.name = field.key;
        input.id = 'chat-'+field.key;
        if (field.options) {
          input.add(new Option(labels[lang].select,''));
          for (const option of field.options) input.add(new Option(option.label[lang],option.value));
        } else {
          input.inputMode = field.integer?'numeric':'decimal';
          input.maxLength = 24;
          input.dir = 'auto';
        }
        input.value = values[field.key] || '';
        input.setAttribute('aria-describedby','assistant-error');
        label.append(input);
        fields.append(label);
      }
      send.textContent = labels[lang][state.step<3?'send':'add'];
      next.hidden = state.step<3;
      next.textContent = labels[lang][state.saved?(step.key==='fire'?'finish':'next'):'skip'];
      send.disabled = !enabled;
      next.disabled = !enabled;
      byId('assistant-error').textContent = state.error?labels[lang][state.error]:'';
      syncFields();
    }
    function parse() {
      const data = new FormData(form);
      const answer = {};
      const invalid=(message,field)=>Object.assign(new Error(message),{field});
      for (const field of steps[state.step].fields) {
        if (!data.has(field.key)) continue;
        const raw = data.get(field.key).trim();
        if (!raw && field.optional) continue;
        if (!raw) throw invalid('required',field.key);
        if (field.options) {
          if (!field.options.some(option => option.value===raw)) throw invalid('required',field.key);
          answer[field.key] = raw;
          continue;
        }
        const decimal = displayNumber(raw);
        const value = Number(decimal);
        if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(decimal) || !Number.isFinite(value) ||
          (!field.zero && value<=0) || (field.integer && !Number.isSafeInteger(value))) throw invalid('numeric',field.key);
        answer[field.key] = value;
      }
      if (!Object.keys(answer).length) throw Error('empty');
      return answer;
    }
    function item(key, index) {
      return {unique_id:key+'-'+index, name_ar:labels.ar[key]+' '+index, name_en:labels.en[key]+' '+index};
    }
    function saveItem(key, answer) {
      const project = state.project;
      if (key==='rooms') {
        const {openingsStatus,opening_area_m2,exposure,sill_m,has_railing,railing_height_m,...roomFields} = answer;
        const room = {...item('room',project.rooms.length+1),...roomFields};
        if (openingsStatus==='none') room.openings = [];
        if (openingsStatus==='single') room.openings = [{area_m2:opening_area_m2,exposure,sill_m,has_railing:has_railing==='yes',railing_height_m}];
        project.rooms.push(room);
        return [engine.checkRoomHeights([room]),engine.checkRoomSizes([room]),engine.checkOpenings([room])];
      }
      if (key==='stairs') {
        const {landing_present,...dimensions} = answer;
        const stair = {...item('stair',project.stairs.length+1),...dimensions};
        if (landing_present==='yes') stair.landing_present = true;
        if (landing_present==='no') Object.assign(stair,{landing_present:false,landing_required:true});
        project.stairs.push(stair);
        return [engine.checkStairs([stair])];
      }
      if (key==='doors') {
        const door = {...item('door',project.doors.length+1),...answer};
        project.doors.push(door);
        return [engine.checkDoors([door])];
      }
      const i = state.saved + 1;
      const egress = {escape_elements:[],exit_floors:[]};
      if (answer.exit_count!==undefined) egress.exit_floors.push({...item('floor',i),exit_count:answer.exit_count});
      if (answer.exit_width!==undefined || answer.exit_headroom!==undefined) egress.escape_elements.push({...item('exit',i),kind:'exit_door',clear_width_m:answer.exit_width,headroom_m:answer.exit_headroom});
      if (answer.corridor_width!==undefined || answer.corridor_headroom!==undefined) egress.escape_elements.push({...item('corridor',i),kind:'corridor',clear_width_m:answer.corridor_width,headroom_m:answer.corridor_headroom});
      project.escape_elements.push(...egress.escape_elements);
      project.exit_floors.push(...egress.exit_floors);
      return [engine.checkFire({...project,...egress})];
    }
    function summary(batches) {
      const findings = batches.flatMap(batch=>batch.violations);
      const reviews = batches.reduce((count,batch)=>count+batch.reviews.length,0);
      return Object.fromEntries(['ar','en'].map(l=>{
        const format=(e,value)=>EgyptReport.formatMeasurement(value,e.unit,e.field,l);
        const measurements=findings.flatMap(finding=>finding.evidence.map(e=>
          finding.rule_id+' · '+format(e,e.measured)+' → '+format(e,e.required))).join('\n');
        return [l,labels[l].saved+' '+findings.length+' '+labels[l].result+' · '+reviews+' '+labels[l].review+(measurements?'\n'+measurements:'')];
      }));
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!enabled || state.done) return;
      let answer;
      try { answer = parse(); }
      catch (error) {
        state.error=error.message;
        const input=form.elements.namedItem(error.field);
        form.querySelector('[aria-invalid="true"]')?.removeAttribute('aria-invalid');
        input?.setAttribute('aria-invalid','true');
        input?.focus();
        byId('assistant-error').textContent=labels[lang][state.error];
        return;
      }
      state.error = null;
      const step = steps[state.step];
      const reply = Object.fromEntries(['ar','en'].map(l=>[l,step.fields.filter(field=>Object.hasOwn(answer,field.key)).map(field=>{
        const option = field.options?.find(candidate=>candidate.value===answer[field.key]);
        return field.label[l]+' · '+(option?option.label[l]:answer[field.key]);
      }).join('\n')]));
      addMessage(reply,'user');
      if (state.step<3) {
        Object.assign(state.project,answer);
        if (state.step===2) state.project.has_basement=answer.basement_depth_m!==0;
        const gate = engine.checkExemption(state.project);
        if (state.step===2) {
          state.gate = gate;
          const {top_floor_m,largest_floor_m2,basement_depth_m} = gate.measured;
          const values = top_floor_m+' m / '+largest_floor_m2+' m² / ';
          const depthAr = basement_depth_m===null?'لا يوجد بدروم':basement_depth_m+' m';
          const depthEn = basement_depth_m===null?'No basement':basement_depth_m+' m';
          addMessage(pair('EG-06 · '+gate.message_ar+'\n'+values+depthAr,'EG-06 · '+gate.message_en+'\n'+values+depthEn));
        } else addMessage(pair(labels.ar.saved,labels.en.saved));
        state.step++;
        question();
      } else {
        addMessage(summary(saveItem(step.key,answer)));
        state.saved++;
      }
      drawForm();
      drawMessages();
      fields.querySelector(':is(input, select):not(:disabled)')?.focus({preventScroll:true});
    });
    form.addEventListener('change',syncFields);
    next.addEventListener('click', () => {
      if (!enabled || state.done) return;
      if (!state.saved) addMessage(pair(labels.ar.skipped, labels.en.skipped),'user');
      if (state.step===steps.length-1 || (steps[state.step].key==='doors' && state.gate.exempt===true)) {
        state.done = true;
        addMessage(pair(labels.ar.done,labels.en.done));
        onComplete(state.project);
      } else {
        state.step++;
        state.saved=0;
        state.error=null;
        question();
      }
      drawForm();
      drawMessages();
    });
    byId('assistant-reset').addEventListener('click',()=>{onReset();reset();});
    reset();
    return {
      translate(nextLanguage) {lang=nextLanguage;drawForm(true);drawMessages(true);},
      setEnabled(value) {enabled=value;drawForm(true);}
    };
  }
  window.EgyptAssistant = {mount};
})();
