import { allowed,can } from '../core/access.js';
import { ActionButton,Panel,IconButton,StatusChip } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { De,$A,KK } from '../../vendor/runtime.js';
import { PageHeader } from '../components/page-header.js';
import { AccountTabs } from '../components/account-tabs.js';
import { Summary } from '../components/list-tools.js';
import { vxH as h,vxProgress } from '../components/dashboard.js';
import { createQuiz,readImage } from '../data/demo.js';
import { isBoothPage } from '../core/menu.js';
import { logAction } from '../core/actions.js';
import { state,currentBooth,currentEvent } from '../core/state.js';
import { langEO as L } from '../i18n/language.js';
import { navigate } from '../router.js';

const letters=['A','B','C','D'];
const complete=q=>q.questionText?.trim()&&letters.every(l=>q['answer'+l]?.trim())&&!!letters[q.correctAnswerIndex];
async function assets(quiz){
  const saved=structuredClone(quiz);
  for(const item of saved.questions){
    if(item.imageFile){item.existingImageUrl=await readImage(item.imageFile);delete item.imageFile}
  }
  for(const prop of ['logo','background'])if(saved[prop+'File']){
    saved[prop+'Url']=await readImage(saved[prop+'File']);delete saved[prop+'File'];
  }
  for(const [key,file] of Object.entries(saved.markerFiles||{}))
    saved['marker'+key.toUpperCase()+'Url']=file?await readImage(file):'';
  saved.markerFiles={};
  return saved;
}

function Preview({quiz}){
  const [index,select]=De.useState(0),[answer,choose]=De.useState(-1);
  const total=quiz.questions.length;
  const i=Math.min(index,total-1),q=quiz.questions[i];
  const [photo,display]=De.useState('');
  De.useEffect(()=>{
    const url=q?.imageFile?URL.createObjectURL(q.imageFile):'';
    display(url||q?.existingImageUrl);
    return ()=>{if(url)URL.revokeObjectURL(url)};
  },[q]);
  function jump(step){select(i+step);choose(-1)}
  if(!q)return h(Panel,null,L('Tambahkan soal untuk melihat pratinjau.','Add a question to preview.'));
  return h(Panel,{cls:'quiz-sample'},h('div',{className:'stack'},
    h('div',{className:'row'},h('h2',null,quiz.name),h(StatusChip,{c:'info'},quiz.defaultQuestionDurationSeconds+' s')),
    vxProgress((i+1)*100/total),
    h('div',{className:'row'},h(IconButton,{n:'arrow-left',disabled:i===0,on:()=>jump(-1)}),
      h('small',null,L('Soal ','Question '),i+1,' / ',total),h(IconButton,{n:'arrow-right',disabled:i===total-1,on:()=>jump(1)})),
    photo&&h('img',{className:'sample-pic',src:photo,alt:''}),
    h('h2',null,q.questionText),
    h('div',{className:'quiz-choices'},letters.map((letter,k)=>h(ActionButton,{key:k,v:'tonal',on:()=>choose(k),
      c:answer===-1?'primary':k===q.correctAnswerIndex?'success':k===answer?'error':'secondary'},letter+'. ',q['answer'+letter]))),
    answer!==-1&&h('div',{className:'smtp-note'},h('b',{className:answer===q.correctAnswerIndex?'positive':'negative'},
      answer===q.correctAnswerIndex?L('Benar','Correct'):L('Kurang tepat','Incorrect')),q.shortExplanation)));
}
export function Quiz(){
  const booth=isBoothPage(),source=booth?currentBooth():currentEvent();
  const [draft,update]=De.useState(()=>structuredClone(source.quiz||createQuiz()));
  const [tab,choose]=De.useState('setup'),[saving,wait]=De.useState(false);
  const [dirty,mark]=De.useState(false);
  const total=draft.questions.length,ready=draft.questions.filter(complete).length;
  const session=booth?'bsession':'session';
  const tabs=[['setup','settings',L('Pengaturan','Setup')],['markers','palette',L('Penanda jawaban','Answer markers')],
    ['bank','list-details',L('Bank soal','Question bank')],['preview','device-mobile',L('Pratinjau','Preview')]];
  async function save(){
    if(!allowed('edit')||saving)return;
    const error=$A(draft);
    if(error){choose(ready<total?'bank':'setup');return state.notify(error,'error')}
    wait(true);
    try{
      const next=await assets(draft);
      if((booth?currentBooth():currentEvent())!==source||!allowed('edit'))return;
      source.quiz=next;update(next);mark(false);
      logAction(L('Konfigurasi kuis disimpan','Quiz configuration saved'),{detail:[next.name,total+' '+L('soal','questions')].join(' · ')});
    }catch{state.notify(L('Gambar tidak terbaca. Coba lagi.','Unable to read image. Please retry.'),'error')}
    finally{wait(false)}
  }
  const active=draft.enabled?tab:'setup';
  return h('div',{className:'directory quiz-studio'},h(PageHeader,null,booth&&h(BoothSelector),
    can(session)&&h(ActionButton,{v:'tonal',i:'player-play',disabled:dirty,on:()=>navigate(session)},L('Buka sesi','Open session')),
    allowed('edit')&&h(ActionButton,{disabled:saving,i:'device-floppy',on:save},L('Simpan kuis','Save quiz'))),
    draft.enabled&&h(Summary,{rows:[
      [L('Jumlah soal','Questions'),total,total,draft.name||'Quiz','list-details'],
      [L('Siap digunakan','Ready'),ready,total,L('dari seluruh soal','of all questions'),'circle-check'],
      [L('Soal bergambar','With images'),draft.questions.filter(q=>q.imageFile||q.existingImageUrl).length,total,L('dari seluruh soal','of all questions'),'photo'],
      [L('Belum lengkap','Incomplete'),total-ready,total,L('perlu diperiksa','need review'),'alert-triangle',total===ready?3:4]]}),
    draft.enabled&&h('div',{className:'quiz-tabs'},h(AccountTabs,{items:tabs,current:active,select:choose}),
      dirty&&h(StatusChip,{c:'warning'},L('Belum disimpan','Unsaved'))),
    h('div',{className:'quiz-editor','data-pane':active,hidden:active==='preview'},
      h(KK,{value:draft,independent:true,disabled:!allowed('edit')||saving,allowDelete:allowed('edit'),
        onChange:value=>{update(value);mark(true);if(!value.enabled)choose('setup')}})),
    active==='preview'&&h(Preview,{quiz:draft}));
}
