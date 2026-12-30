import { allowed,can } from '../core/access.js';
import { DataTable } from '../components/table.js';
import { De,Hh,Lt } from '../../vendor/runtime.js';
import { IconTile,Panel,ActionButton,StatusChip } from '../components/ui.js';
import { Summary } from '../components/list-tools.js';
import { vxH as h,vxPct,vxProgress } from '../components/dashboard.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { currentEvent,state } from '../core/state.js';
import { langEO as L,localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { confirmAction } from '../components/confirm.js';
import { initials } from '../components/participant-dialog.js';

import { AccountTabs } from "../components/account-tabs.js";
import { batch } from "../components/bulk.js";
import { DrawStage,methodName } from "../components/draw-stage.js";
import { drawPool,claimGifts } from "../core/draw.js";
import { saveData } from "../data/storage.js";
export function PrizeDraw(){
  const event=currentEvent(),people=event.people;
  const initial=event.drawConfig||{};
  const [tab,change]=De.useState(0),[stage,preview]=De.useState(null);
  const [method,choose]=De.useState(initial.method||'random');
  const [custom,set]=De.useState(initial.custom||'Voucher PTC'),[scope,filter]=De.useState(initial.scope||'Hadir');
  const [qty,count]=De.useState(initial.qty||1),[sku,select]=De.useState(initial.sku||'');
  const [codes,pick]=De.useState(initial.codes||[]);
  const items=can('stock')&&allowed('edit','stock')?event.stock:[];
  const item=items.find(x=>x.sku===sku);
  const prize=item?.name||custom.trim();
  const pool=drawPool(event,scope),script=method==='script';
  const selected=pool.filter(p=>codes.includes(p.code));
  const number=script?selected.length:+qty;
  const pending=event.draws.filter(p=>!p.claimedAt).length;
  const valid=allowed('process')&&prize&&number>0&&Number.isSafeInteger(number)&&number<=pool.length&&(!item||number<=item.qty);
  function open(){
    if(!valid)return;
    event.drawConfig={method,scope,qty,custom,sku:item?.sku||'',codes:selected.map(p=>p.code)};
    saveData();
    preview({...event.drawConfig,qty:number,prize,names:Array.from({length:24},(_,i)=>pool[(i+Math.floor(pool.length/3))%pool.length])});
  }
  return h('div',{className:'directory'},h(PageHeader),
    h(Summary,{rows:[
      [L('Tiket peserta','Tickets'),people.length,event.count,L('sampel pendaftar','registration sample'),'ticket'],
      [L('Berhak diundi','Eligible'),pool.length,people.length,L('sesuai filter','match filter'),'users'],
      [L('Pemenang','Winners'),event.draws.length,people.length,L('dari sampel','of sample'),'trophy'],
      [L('Belum diambil','Awaiting collection'),pending,event.draws.length,L('dari hadiah','of awards'),'gift']]}),
    h(AccountTabs,{items:[[0,'adjustments',L('Pengaturan undian','Draw settings')],[1,'gift','Backstage · '+pending]],current:tab,select:change}),
    tab?h(Backstage,{event}):h(Panel,null,h('div',{className:'draw-grid'},
      h('div',{className:'draw-summary'},h(IconTile,{i:'trophy',c:'warning'}),h('h2',null,prize||'—'),
        h('p',null,script?L('Pemenang terpilih','Selected winners'):L('Peluang per peserta','Chance per ticket')),
        h('h1',null,script?number:valid?vxPct(number,pool.length)+'%':'—'),vxProgress(valid?100*number/pool.length:0),
        h('small',null,L('Setiap tiket hanya bisa menang sekali.','Each ticket can only win once.'))),
      h('div',{className:'stack'},h('h2',null,L('Atur undian','Draw settings')),
        h('div',{className:'edit-fields'},items.length>0&&h(InputField,{l:L('Sumber hadiah','Prize source'),v:item?.sku||'custom',on:x=>select(x==='custom'?'':x),
          items:[{id:'custom',name:L('Hadiah khusus','Custom prize')},...items.map(x=>({id:x.sku,name:x.name+' · '+x.qty}))]}),
          item?h('div',{className:'smtp-note'},L('Sisa stok','Remaining stock'),' · ',item.qty-number,' ',item.unit):
          h(InputField,{l:L('Hadiah','Prize'),v:custom,on:set}),
          h(InputField,{l:localEO('Peserta'),items:['Hadir','Semua'],v:scope,on:v=>{filter(v);pick([])}}),
          h(InputField,{l:L('Metode','Method'),items:['random','script'].map(id=>({id,name:methodName(id)})),v:method,on:choose})),
        script?h(Hh,{multiple:true,disableCloseOnSelect:true,value:selected,options:pool,getOptionLabel:p=>p.name+' · '+p.code,
          onChange:(_,list)=>pick(list.map(p=>p.code)),renderInput:props=>h(Lt,{...props,label:L('Pilih pemenang','Select winners')})}):
          h(InputField,{l:L('Jumlah pemenang','Winners'),type:'number',inputProps:{min:1,max:pool.length},v:qty,on:count}),
        h('small',null,L('Nama baru ditetapkan saat tombol Putar ditekan.','Results are committed only when Spin is pressed.')),
        h('div',{className:'actions'},h(ActionButton,{i:'eye',disabled:!valid,on:open},L('Simpan & buka pratinjau','Save & preview')))))),
    stage&&h(DrawStage,{event,setup:stage,exit:done=>{preview(null);if(done){pick([]);change(1)}}}));
}

function Backstage({event}){
  const label=L('Konfirmasi pengambilan','Confirm pickup');
  const eligible=p=>currentEvent()===event&&event.draws.includes(p)&&!p.claimedAt;
  const apply=list=>claimGifts(event,list,state.account?.name||state.userName);
  const date=d=>d?new Date(d).toLocaleString(state.english?'en':'id'):'—';
  function claim(p){
    confirmAction(label+'?',p.name+' · '+p.code+' · '+p.gift,()=>{
      if(allowed('process')&&eligible(p)&&apply([p]))logAction(label+' · '+p.name,{detail:p.code+' · '+p.gift});
    });
  }
  return h(Panel,{flat:true},h('h2',{className:'pad'},L('Daftar pemenang','Winners')),
    h(DataTable,{title:L('Pemenang','Winners'),heads:['Peserta','Tiket','Hadiah',L('Metode','Method'),L('Waktu','Time'),L('Pengambilan','Pickup'),'Aksi'],
      bulk:batch({label,action:'process',color:'success',glyph:'gift',eligible,apply,describe:p=>p.name+' · '+p.code+' · '+p.gift}),
      rows:event.draws.map(p=>{
        const status=p.claimedAt?date(p.claimedAt)+' · '+p.claimedBy:L('Menunggu','Pending');
        return {key:p.code,record:p,raw:[p.name,p.code,p.gift,methodName(p.method),date(p.date),status,''],
          ui:[h('div',{className:'flex'},initials(p),p.name),p.code,p.gift,methodName(p.method),date(p.date),
            p.claimedAt?h('span',{className:'positive'},status):h(StatusChip,{c:'warning'},status),
            !p.claimedAt&&allowed('process')&&h(ActionButton,{v:'tonal',c:'success',on:()=>claim(p)},label)]};
      })}));
}
