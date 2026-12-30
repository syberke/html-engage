import { editorLink } from '../components/editor-link.js';
import { allowed } from '../core/access.js';
import { ActionButton, icon } from '../components/ui.js';
import { vxH as h } from '../components/dashboard.js';
import { De, qK as EventEditor } from '../../vendor/runtime.js';
import { PageHeader } from '../components/page-header.js';
import { EventSteps, eventSteps } from '../components/event-steps.js';
import { FieldPager, fieldList } from '../components/event-fields.js';
import { eventDefaults, readImage } from '../data/demo.js';
import { localEO, langEO as L } from '../i18n/language.js';
import { logAction, changes } from '../core/actions.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';
import { state, currentEvent, coverImage } from '../core/state.js';

function sampleEvent(){
  return {
    ...state.data.events[0],name:'PTC Community Day',slug:'ptc-community-'+(state.data.events.length+1),
    startAtUtc:'2027-03-02T09:00',endAtUtc:'2027-03-02T16:00',
    registrationOpenAtUtc:'2026-12-01T09:00',registrationCloseAtUtc:'2027-03-01T19:00',
    description:'Temu komunitas dan aktivitas interaktif di Jakarta.',
    location:'Jakarta Convention Center',venueAddress:'Senayan, Jakarta',capacity:800
  };
}

export function EventForm(){
  const create=state.page==='create';
  const editable=create || allowed('edit');
  const [example,setExample]=De.useState(false);
  const [saving,setSaving]=De.useState(false);
  const [error,warn]=De.useState('');
  const [core,showCore]=De.useState(false);
  const root=De.useRef(null);
  const steps=eventSteps();
  const index=Math.max(0,steps.findIndex(([id])=>id===state.section));
  const [section]=steps[index];
  const last=index===steps.length-1;
  const event=De.useMemo(()=>{
    const source=create?(example?sampleEvent():null):currentEvent();
    return source && {...source,logoUrl:source.logoUrl || pics[3],heroImageUrl:coverImage(source),
      registrationImageUrl:source.registrationImageUrl || coverImage(source)};
  },[example,create]);

  function move(to){
    if(!saving && steps[to])navigate(state.page,state.eventId,steps[to][0]);
  }
  function reveal(id,message,control){
    warn(message);
    move(steps.findIndex(([key])=>key===id));
    requestAnimationFrame(()=>{
      if(control?.isConnected){
        control.closest(fieldList)?.dispatchEvent(new Event('show-invalid'));
        control.focus({preventScroll:true});
        control.scrollIntoView({block:'center'});
      }
    });
  }
  // Run the editor's own validation once, including all steps hidden from view.
  function inspectErrors(){
    const form=root.current?.querySelector('form');
    if(!form)return;
    const problem=form.querySelector('[aria-invalid=true]') || form.querySelector('.MuiAlert-standardError,.MuiAlert-colorError');
    if(!problem)return;
    const card=problem.closest('form > .MuiCard-root');
    let id=card?.id;
    if(!id)id=/music|musik/i.test(problem.textContent)?'event-information':'registration-fields';
    if(problem.closest(fieldList))id='registration-fields';
    if(problem.previousElementSibling?.id==='additional-information')id='additional-information';
    reveal(id,card?L('Periksa bagian yang ditandai.','Check the highlighted fields.'):'',problem);
  }
  function submit(){
    if(editable && !saving)root.current.querySelector('form').requestSubmit();
  }
  De.useEffect(()=>{root.current.querySelector("form").noValidate=true},[example]);
  const cancel=()=>navigate(allowed('view','events')?'events':'home');

  async function save({request,assets,experienceConfig}){
    if(!editable || saving)return;
    if(state.data.events.some(item=>item.slug===request.slug && (create || item.id!==state.eventId)))
      return reveal('event-information',L('Slug sudah digunakan acara lain.','Another event uses this slug.'));
    if(!create && request.capacity<currentEvent().count)
      return reveal('schedule-capacity',L('Kuota kurang dari jumlah peserta.','Capacity is below the number of participants.'));
    setSaving(true);
    const target=create?eventDefaults(state.data.events.length,request.kind):currentEvent();
    const detail=create?request.name:[
      changes(target,request,Object.keys(request).filter(k=>k in target && typeof request[k]!=='object' &&
        !/password|token|secret|image|accessValue/i.test(k)).map(k=>[k,localEO(k)])),
      ...Object.keys(experienceConfig).filter(k=>JSON.stringify(experienceConfig[k])!==JSON.stringify(target.cfg?.[k])).map(localEO),
      ...Object.keys(assets).filter(k=>assets[k])
    ].filter(Boolean).join(' · ');
    const images={};
    try{
      for(const [key,url] of [['hero','heroImageUrl'],['logo','logoUrl'],['registration','registrationImageUrl']])
        images[url]=assets[key]?await readImage(assets[key]):event?.[url];
    }catch{
      setSaving(false);
      return reveal('branding-visual',L('Gambar tidak terbaca. Pilih ulang berkas.','Could not read image. Select the file again.'));
    }
    if(!root.current)return;
    Object.assign(target,request,images,{cfg:experienceConfig});
    for(const key of ['startAt','endAt','registrationOpenAt','registrationCloseAt'])target[key+'Utc']=request[key];
    if(create){
      target.packages[0].quota=target.capacity;
      state.data.events.push(target);
    }
    logAction(target.name+' tersimpan',{eventId:target.id,detail:detail || steps[index][2]});
    navigate('workspace',target.id);
  }

  const saveLabel=create?L('Buat acara','Create event'):L('Simpan perubahan','Save changes');
  return h(De.Fragment,null,
    h(PageHeader,{global:true,n:create?'Create Event':'Edit Event',d:create?'Event / Create Event':event.name},
      create && h(ActionButton,{v:'tonal',i:'sparkles',disabled:saving,on:()=>{setExample(!example);warn('');move(0)}},
        example?L('Form kosong','Blank form'):L('Isi contoh lengkap','Fill sample data')),
      h(ActionButton,{c:'secondary',v:'outlined',on:cancel},localEO(allowed('view','events')?'All Events':'Dashboard')),
      !last && editable && h(ActionButton,{i:'device-floppy',disabled:saving,on:submit},L('Simpan','Save'))),
    h('div',{className:'event-wizard'},
      h(EventSteps,{steps,index,move,disabled:saving}),
      h('div',{className:'wizard-body'},
        section==='event-modules' && h('div',{className:'module-options'},
          [L('Modul pilihan','Optional modules'),L('Modul inti','Core modules')].map((name,i)=>
            h('button',{key:i,'aria-pressed':core===!!i,onClick:()=>showCore(!!i)},name))),
        h(FieldPager,{root,section,key:section}),
        error && h('div',{className:'wizard-error',role:'alert'},error),
        h('div',{ref:root,className:'eventform','data-step':section,'data-core':core,inert:!editable||undefined,
          onClickCapture:editorLink,onChange:()=>warn(''),onSubmitCapture:ev=>{
            if(!editable){ev.preventDefault();ev.stopPropagation();return}
            warn('');
            requestAnimationFrame(inspectErrors);
          }},
          h(EventEditor,{event,experienceConfig:event?.cfg,submitLabel:saveLabel,submitting:saving,onSubmit:save,onCancel:cancel,
            key:String(example)})),
        h('div',{className:'wizard-footer'},
          h(ActionButton,{c:'secondary',v:'tonal',i:index?'arrow-left':'x',disabled:saving,on:()=>index?move(index-1):cancel},
            index?L('Sebelumnya','Previous'):L('Batal','Cancel')),
          last ? editable && h(ActionButton,{c:'success',i:'check',disabled:saving,on:submit},saving?L('Menyimpan…','Saving…'):saveLabel)
            : h(ActionButton,{endIcon:icon('arrow-right'),disabled:saving,on:()=>move(index+1)},L('Selanjutnya','Next'))))));
}
