import {compare} from '../components/insights.js';
import { allowed } from '../core/access.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { De,Wo } from '../../vendor/runtime.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { Panel,ActionButton,StatusChip,IconTile } from '../components/ui.js';
import { createQuiz } from '../data/demo.js';
import { currentBooth,currentEvent,state } from '../core/state.js';
import { isBoothPage } from '../core/menu.js';
import { langEO as L } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { vxH as h,vxProgress,vxPct } from '../components/dashboard.js';
import { Summary } from '../components/list-tools.js';
import { ticketOwner } from '../core/attendance.js';
import { sumBy } from '../core/format.js';

import {Host,Player} from '../components/live-quiz.js';

export function QuizSession(){
  if(state.page==='publicquiz'&&state.section.startsWith('live-'))return h(Player,{key:state.section});
  return h(Runner,{key:[state.eventId,state.boothId,state.page].join('-')});
}

function Runner(){
  const [live,host]=De.useState(false);
  const guest=state.page==='publicquiz';
  const playable=guest||allowed('process');
  const source=isBoothPage()?currentBooth():currentEvent(),quiz=source.quiz||createQuiz();
  const scores=source.scores??=[],questions=quiz.questions,duration=quiz.defaultQuestionDurationSeconds;
  const [index,move]=De.useState(-1),[right,score]=De.useState(0),[name,set]=De.useState(''),[time,tick]=De.useState(duration);
  const selected=questions[index],verified=quiz.mode==='Verified',n=questions.length;
  function start(e){
    e.preventDefault();
    if(!playable||!name.trim())return;
    const p=verified&&ticketOwner(currentEvent(),name);
    if(verified&&!p)return state.notify(L('Tiket tidak ditemukan.','Ticket not found.'));
    set(verified?p.name:name.trim());move(0);score(0);tick(duration);
  }
  function answer(choice){
    if(!playable||!selected)return;
    const result=right+Number(choice===selected.correctAnswerIndex);
    score(result);move(index+1);tick(duration);
    if(!guest&&index+1===n){
      (source.scores??=[]).push({name,score:result,total:n,date:Date.now()});
      logAction(L('Kuis selesai','Quiz finished')+' · '+name,{detail:quiz.name+' · '+result+' / '+n});
    }
  }
  De.useEffect(()=>{
    if(!selected)return;
    const timer=setTimeout(()=>time<=1?answer(-1):tick(time-1),1000);
    return ()=>clearTimeout(timer);
  },[index,time]);
  const leaderboard=[...scores].sort((a,b)=>b.score/b.total-a.score/a.total||b.score-a.score);
  const count=scores.length,perfect=scores.filter(s=>s.score===s.total).length;
  const text=verified?L('Kode tiket peserta','Participant ticket'):L('Nama peserta','Participant name');
  return h('div',{className:'directory'},!guest&&h(PageHeader,null,isBoothPage()&&h(BoothSelector)),
    !guest&&!selected&&h(Summary,{rows:[
      [L('Sesi selesai','Completed'),count,count,L('sesi tersimpan','recorded rounds'),'users'],
      [L('Jawaban benar','Correct answers'),sumBy(scores,'score'),sumBy(scores,'total'),L('dari semua jawaban','of all answers'),'circle-check'],
      [L('Nilai sempurna','Perfect scores'),perfect,count,L('dari seluruh sesi','of all sessions'),'trophy'],
      [L('Soal bergambar','With images'),questions.filter(q=>q.existingImageUrl).length,n,n+L(' soal',' questions'),'photo']]}),
    live?h(Host,{quiz,source,close:()=>host(false)}):h(Panel,{cls:'quiz-live'},!quiz.enabled||!n?h(Wo,{severity:'info'},quiz.enabled?L('Tambahkan soal di pengaturan kuis.','Add questions in quiz settings.'):L('Aktifkan kuis di pengaturan.','Enable the quiz in settings.')):
      index<0?h('div',{className:'runner-setup'},h('div',{className:'flex'},quiz.logoUrl?h('img',{className:'product-thumb',src:quiz.logoUrl,alt:''}):h(IconTile,{i:'device-gamepad-2'}),
        h('div',null,h('h2',null,quiz.name||'Quiz'),h('p',null,quiz.description),
          h('small',null,n,L(' soal',' questions'),' · ',duration,L(' detik per soal',' seconds per question')))),
        h('form',{onSubmit:start},h(InputField,{l:text,required:true,v:name,on:set}),
          h(ActionButton,{type:'submit',i:'player-play',disabled:!playable||!name.trim()},L('Mulai kuis','Start quiz')))):
      selected?h('div',{className:'stack'},h('div',{className:'row'},h('strong',null,name,' · ',index+1,' / ',n),
        h(StatusChip,{c:time<=3?'error':'primary'},time+' s')),vxProgress(100*time/duration,time<=3?'#ff4c51':'#7367f0'),
        selected.existingImageUrl&&h('img',{className:'sample-pic',alt:'',src:selected.existingImageUrl}),
        h('h2',null,selected.questionText),h('div',{className:'quiz-choices'},['A','B','C','D'].map((letter,k)=>
          h(ActionButton,{v:'tonal',key:k,c:['primary','info','warning','success'][k],on:()=>answer(k)},letter+'. '+selected['answer'+letter])))):
        h('div',{className:'score-reveal'},h(IconTile,{i:'trophy',c:'warning'}),h('h2',null,name,' · ',right,' / ',n,' (',vxPct(right,n),'%)'),
          h(ActionButton,{on:()=>{set('');move(-1)}},L('Sesi baru','New session')))),
    !guest&&!live&&index<0&&quiz.enabled&&n>0&&playable&&h(Panel,{cls:'live-intro'},
      h('div',{className:'row'},h('div',null,h('h2',null,L('Kuis bersama','Group quiz')),
        h('p',null,L('Peserta menjawab sendiri dengan waktu yang sama. Simulasi antartab.','Participants answer in sync. Local multi-tab demo.'))),
        h(ActionButton,{i:'users',v:'tonal',on:()=>host(true)},L('Buat sesi bersama','Create group session')))),
    !guest&&!live&&!selected&&h(Panel,{flat:true},h('h2',{className:'pad'},L('Papan peringkat','Leaderboard')),
      h(DataTable,{title:L('Skor','Scores'),bulk:compare(L('Bandingkan akurasi','Compare accuracy'),rows=>rows.map(x=>[x.raw[0],parseFloat(x.raw[3])]),'%'),heads:[L('Peserta','Participant'),L('Benar','Correct'),L('Jumlah soal','Questions'),L('Akurasi','Accuracy')],
        rows:leaderboard.map((s,i)=>({raw:[s.name,s.score,s.total,vxPct(s.score,s.total)+'%'],
          ui:[h('div',{className:'flex'},h(StatusChip,{c:i<3?'warning':'secondary'},'#'+(i+1)),s.name),s.score,s.total,
            h(StatusChip,{c:s.score/s.total>=.7?'success':'primary'},vxPct(s.score,s.total)+'%')]}))})));
}
