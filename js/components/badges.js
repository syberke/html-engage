import {QrCode} from '../pages/ticket.js';
import {ActionButton} from './ui.js';
import {vxH as h} from './dashboard.js';
import {currentEvent,state} from '../core/state.js';
import {langEO as L} from '../i18n/language.js';
import {allowed} from '../core/access.js';

export function badges(rows){
  if(!allowed('export',state.page==='workspace'||state.page==='home'?'participants':state.page))return null;
  const title=L('Cetak tiket','Print tickets');
  return h(ActionButton,{i:'qrcode',v:'tonal',on:()=>state.openDialog(title+' · '+rows.length,
    h('div',{className:'ticket-print'},h(ActionButton,{on:()=>window.print()},title),
      h('div',{className:'ticket-badges'},rows.map(({record:p,id})=>h('div',{key:id},
        h('small',null,currentEvent().name),h(QrCode,{code:p.code}),h('strong',null,p.name),h('p',null,p.code,' · ',p.pack))))),'md')},title);
}
