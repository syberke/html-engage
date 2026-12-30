import {De,mc} from '../../vendor/runtime.js';
import {vxH as h} from './dashboard.js';
import {ActionButton,StatusChip,IconTile} from './ui.js';
import {langEO as L} from '../i18n/language.js';
import {allowed} from '../core/access.js';
import {commitDraw} from '../core/draw.js';
import {currentEvent,state} from '../core/state.js';
import {logAction} from '../core/actions.js';

export function methodName(id){
  return id==='script'?L('Pilihan panitia','Host selection'):id==='random'?L('Undian acak','Random draw'):'—';
}
export function DrawStage({event,setup,exit}){
  const [results,reveal]=De.useState(null),[busy,spin]=De.useState(false);
  const [names,roll]=De.useState(setup.names);
  const [err,warn]=De.useState(false);
  const timer=De.useRef(null);
  De.useEffect(()=>()=>clearTimeout(timer.current),[]);
  function run(){
    if(timer.current||currentEvent()!==event||!allowed('process')||setup.sku&&!allowed('edit','stock'))return;
    const list=commitDraw(event,setup);
    if(!list)return warn(true);
    const landing=[list.length>2?list.at(-1):null,list[0],list[1]];
    roll([...setup.names.slice(0,21),...landing]);
    spin(true);
    timer.current=setTimeout(()=>{roll(landing);reveal(list);spin(false)},matchMedia('(prefers-reduced-motion: reduce)').matches?10:2750);
    logAction(methodName(setup.method)+' · '+setup.prize,{detail:list.map(p=>p.name+' · '+p.code).join(', '),silent:true});
  }
  return h(mc,{open:true,fullScreen:true,maxWidth:false,className:'stage-modal',onClose:()=>!busy&&exit(false)},
    h('div',{className:'draw-stage'},h('div',{className:'stage-heading'},h('strong',null,event.name),
      h(ActionButton,{v:'tonal',disabled:busy,on:()=>exit(!!results)},results?'Backstage':L('Pengaturan','Settings'))),
      h('div',{className:'stage-layout'},
        h('section',{className:'stage-center'},h(IconTile,{i:'trophy',c:'warning'}),h('p',null,methodName(setup.method),' · ',setup.qty,L(' pemenang',' winners')),
          h('h1',null,setup.prize),
          h('div',{className:'reel'+(busy?' spinning':''),'aria-hidden':true},
            h('div',null,...names.map((x,i)=>h('div',{key:i},x?.name)))),
          err?h('p',{role:'alert'},L('Periksa kembali peserta dan stok.','Review eligibility and stock.')):
          results?h('h2',null,L('Selamat kepada para pemenang!','Congratulations!')):
          h(ActionButton,{disabled:busy,i:'player-play',on:run},busy?L('Memutar…','Spinning…'):L('Putar sekarang','Spin now'))),
        h('aside',null,h('h2',null,L('Pemenang','Winners'),' · ',results?.length||0),
          h('div',{'aria-live':'polite'},results?results.map((w,i)=>h('div',{className:'stage-name',key:w.code},
            h(StatusChip,{c:'warning'},'#'+(i+1)),h('div',null,h('strong',null,w.name),h('small',null,'••• '+w.code.slice(-4))))):
            h('p',null,L('Nama akan muncul setelah putaran selesai.','Results appear after the reel stops.')))))));
}
