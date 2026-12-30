import {De} from '../../vendor/runtime.js';
import {vxH as h,vxProgress} from './dashboard.js';
import {Panel,ActionButton,StatusChip} from './ui.js';
import {InputField} from './input.js';
import {currentEvent,state} from '../core/state.js';
import {allowed} from '../core/access.js';
import {langEO as L} from '../i18n/language.js';
import {logAction} from '../core/actions.js';
import {ticketOwner} from '../core/attendance.js';

// One host owns the scoreboard. Demo players in sibling tabs never write the event database.
const channel=id=>new BroadcastChannel('ptc.quiz.'+id);
const letters=['A','B','C','D'];
const hint=()=>L('Demo lokal · Buka satu tab per peserta di browser yang sama. Biarkan tab panitia terbuka.','Local demo · Open a tab per participant in this browser. Keep the host tab open.');
function questionView(q,answer,selected){
  return h('div',{className:'stack'},q.image&&h('img',{className:'sample-pic',src:q.image,alt:''}),
    h('h2',null,q.title),h('div',{className:'quiz-choices'},q.choices.map((text,i)=>h(ActionButton,{
      key:i,on:()=>answer(i),disabled:selected!=null,v:selected===i?'contained':'tonal',c:['primary','info','warning','success'][i]
    },letters[i]+'. '+text))));
}
export function Host({quiz,source,close}){
  const [room]=De.useState(()=>({id:'live-'+crypto.randomUUID(),players:new Map(),start:0,done:false}));
  const [view,show]=De.useState({index:-1,players:[]});
  const event=currentEvent(),seconds=quiz.defaultQuestionDurationSeconds,total=quiz.questions.length;
  const url=location.origin+'/publicquiz?event='+state.eventId+'&booth='+state.boothId+'&section='+room.id;
  De.useEffect(()=>{
    const wire=channel(room.id);
    function update(msg={}){
      const elapsed=room.start?(Date.now()-room.start)/1000:0;
      const index=room.start?Math.floor(elapsed/seconds):-1;
      const q=quiz.questions[index];
      let error='';
      if(msg.join&&index<0&&!room.done){
        const input=String(msg.join).trim().slice(0,120);
        const ticket=quiz.mode==='Verified'?ticketOwner(event,input):null;
        const name=ticket?.name||input;
        const key=ticket?.code||name.toLowerCase();
        if(quiz.mode==='Verified'&&!ticket)error=L('Tiket tidak ditemukan','Invalid ticket');
        else if([...room.players.values()].some(x=>x.key===key))error=L('Peserta sudah masuk','Already joined');
        else if(name&&!room.players.has(msg.id))room.players.set(msg.id,{name,key,score:0,answered:-1});
      }
      const player=room.players.get(msg.id);
      if(q&&player&&msg.index===index&&player.answered!==index&&letters[msg.choice]&&!room.done){
        player.answered=index;
        player.score+=Number(msg.choice===q.correctAnswerIndex);
      }
      const players=[...room.players.values()].sort((a,b)=>b.score-a.score);
      if(!room.done&&index>=total){
        room.done=true;
        if(allowed('process')&&currentEvent()===event){
          (source.scores??=[]).push(...players.map(({name,score})=>({name,score,total,date:Date.now()})));
          logAction(L('Kuis bersama selesai','Group quiz completed'),{detail:quiz.name+' · '+players.length});
        }
      }
      const status={index,total,seconds,left:Math.ceil(seconds-elapsed%seconds),done:room.done,
        name:quiz.name,verified:quiz.mode==='Verified',ids:[...room.players.keys()],
        question:q&&{title:q.questionText,image:q.existingImageUrl,choices:letters.map(l=>q['answer'+l])},
        results:room.done?players.map(({name,score})=>({name,score})):null};
      show({...status,players});
      wire.postMessage({...status,error,recipient:msg.id});
    }
    wire.onmessage=e=>update(e.data);
    update();
    const timer=setInterval(()=>update(),500);
    return ()=>{clearInterval(timer);wire.postMessage({closed:true});wire.close()};
  },[room]);
  return h(Panel,{cls:'live-host'},h('div',{className:'stack'},
    h('div',{className:'row'},h('h2',null,quiz.name),h(StatusChip,{c:'success'},view.players.length+' '+L('peserta','participants'))),
    view.done?h('h2',null,L('Hasil akhir','Final results')):view.index<0?h(De.Fragment,null,
      h('p',null,hint()),h('a',{target:'_blank',rel:'noopener',href:url},url),
      h('div',{className:'actions'},h(ActionButton,{i:'plus',on:()=>window.open(url,'_blank','noopener')},L('Buka tab peserta','Open player tab')),
        h(ActionButton,{v:'tonal',on:async()=>{try{await navigator.clipboard.writeText(url);state.notify(L('Tautan disalin','Link copied'),'success')}catch{state.notify(url)}}},L('Salin tautan','Copy link')),
        h(ActionButton,{i:'player-play',disabled:!view.players.length,on:()=>{if(!room.start&&allowed('process'))room.start=Date.now()}},L('Mulai untuk semua','Start for everyone')))):
      h('div',null,h('h3',null,view.index+1,' / ',total,' · ',view.left,' s'),vxProgress(100*view.left/seconds),
        h('h2',null,view.question?.title)),
    h('div',{className:'live-roster'},view.players.map((p,i)=>h('div',{className:'row',key:p.key},i+1+'. '+p.name,h('b',null,p.score+' / '+total)))),
    h('div',{className:'actions'},h(ActionButton,{c:'secondary',v:'tonal',on:close},view.done?L('Lihat peringkat','View leaderboard'):L('Batalkan sesi','Cancel session')))));
}

export function Player(){
  const [id]=De.useState(()=>crypto.randomUUID()),wire=De.useRef();
  const [view,show]=De.useState(null),[value,set]=De.useState(''),[error,warn]=De.useState(''),[answer,choose]=De.useState({});
  De.useEffect(()=>{
    const connection=wire.current=channel(state.section);
    let timeout;
    connection.onmessage=({data})=>{
      if(!data.closed&&!Array.isArray(data.ids))return;
      clearTimeout(timeout);
      show(data);
      if(data.recipient===id)warn(data.error);
      timeout=setTimeout(()=>show({closed:true}),8000);
    };
    connection.postMessage({id});
    timeout=setTimeout(()=>show({closed:true}),3500);
    return ()=>{clearTimeout(timeout);connection.close()};
  },[id]);
  if(!view||view.closed)return h(Panel,null,view?h('p',null,L('Sesi tidak aktif.','No active session.'),' ',hint()):'…');
  const joined=view.ids.includes(id);
  return h(Panel,{cls:'live-player'},h('div',{className:'stack'},h('h2',null,view.name),
    view.done?view.results.map((p,i)=>h('div',{className:'row',key:i},i+1+'. '+p.name,h('b',null,p.score+' / '+view.total))):
    view.index<0?joined?h('p',null,L('Kamu sudah masuk. Tunggu panitia memulai kuis.','Joined. Waiting for the host.')):
    h('form',{className:'stack',onSubmit:e=>{e.preventDefault();wire.current.postMessage({id,join:value})}},
      h(InputField,{required:true,l:view.verified?L('Kode tiket','Ticket code'):L('Nama peserta','Participant name'),v:value,on:set}),
      error&&h('p',{role:'alert'},error),h(ActionButton,{type:'submit',disabled:!value.trim()},L('Gabung sesi','Join session'))):
    !joined?h('p',null,L('Sesi sudah berjalan.','This session has already started.')):
    h(De.Fragment,null,h('strong',null,view.index+1,' / ',view.total,' · ',view.left,' s'),vxProgress(100*view.left/view.seconds),
      questionView(view.question,choice=>{choose({index:view.index,choice});wire.current.postMessage({id,index:view.index,choice})},
        view.index===answer.index?answer.choice:null))));
}
