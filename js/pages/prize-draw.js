import { allowed,can } from '../core/access.js';
import { DataTable } from '../components/table.js';
import { De } from '../../vendor/runtime.js';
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

export function PrizeDraw(){
  const event=currentEvent(),people=event.people;
  const [custom,set]=De.useState('Voucher PTC'),[mode,filter]=De.useState('Hadir');
  const [qty,count]=De.useState(1),[sku,select]=De.useState('custom');
  const items=can('stock')&&allowed('edit','stock')?event.stock:[];
  const item=items.find(x=>'item:'+x.sku===sku);
  const prize=item?.name||custom.trim();
  const eligible=()=>people.filter(p=>(mode==='Semua'||p.status==='Hadir')&&!event.draws.some(x=>x.code===p.code));
  const pool=eligible();
  const present=people.filter(p=>p.status==='Hadir').length;
  function draw(){
    if(!allowed('process')||currentEvent()!==event)return;
    const list=eligible();
    if(!prize||+qty>list.length||+qty<1||!Number.isSafeInteger(+qty)||item&&(+qty>item.qty||!allowed('edit','stock')))
      return state.notify(L('Periksa jumlah pemenang, peserta, dan stok.','Check winner count, participants and stock.'));
    const winners=Array.from({length:+qty},()=>{
      const {name,code,email,pack}=list.splice(Math.floor(Math.random()*list.length),1)[0];
      return {name,code,email,pack,gift:prize,date:Date.now()};
    });
    if(item){
      item.qty-=winners.length;
      event.moves.unshift(['Prize Draw',item.name,-winners.length,winners.map(p=>p.code).join(', '),Date.now()]);
    }
    event.draws.unshift(...winners);
    logAction(L('Undian','Prize draw')+' · '+prize,{detail:winners.map(p=>p.name).join(', ')});
    state.openDialog(L('Selamat kepada pemenang!','Congratulations!'),h('div',{className:'score-reveal'},
      h(IconTile,{i:'trophy',c:'warning'}),h('h2',null,prize),
      winners.map((p,i)=>h('div',{className:'winner-name',key:p.code,style:{animationDelay:Math.min(i*.12,1)+'s'}},
        initials(p),h('span',null,h('b',null,p.name),h('small',null,p.code))))));
  }
  const total=people.length;
  return h('div',{className:'directory'},h(PageHeader),
    h(Summary,{rows:[
      [L('Tiket peserta','Tickets'),total,event.count,L('sampel pendaftar','registration sample'),'ticket'],
      [L('Di lokasi','On site'),present,total,L('dari sampel','of sample'),'user-check'],
      [L('Berhak diundi','Eligible'),pool.length,total,L('sesuai filter','match filter'),'users'],
      [L('Pemenang','Winners'),event.draws.length,total,L('dari sampel','of sample'),'trophy']]}),
    h(Panel,null,h('div',{className:'draw-grid'},h('div',{className:'draw-summary'},h(IconTile,{i:'trophy',c:'warning'}),
      h('h2',null,prize||L('Hadiah','Prize')),h('p',null,L('Peluang per peserta','Chance per participant')),
      h('h1',null,Math.min(100,Math.max(0,vxPct(+qty,pool.length)))+'%'),vxProgress(100*pool.length/(total||1)),
      h('small',null,L('Setiap tiket hanya bisa menang sekali.','Each ticket can only win once.'))),
      h('div',{className:'stack'},h('h2',null,L('Atur undian','Draw settings')),
        h('div',{className:'edit-fields'},items.length>0&&h(InputField,{l:L('Sumber hadiah','Prize source'),v:sku,on:select,
          items:[{id:'custom',name:L('Hadiah khusus','Custom prize')},...items.map(x=>({id:'item:'+x.sku,name:x.name+' · '+x.qty}))]}),
          item?h('div',{className:'smtp-note'},L('Stok setelah undian','Stock after draw'),' · ',item.qty-qty,' ',item.unit):
          h(InputField,{l:L('Hadiah','Prize'),v:custom,on:set}),
          h(InputField,{l:localEO('Peserta'),items:['Hadir','Semua'],v:mode,on:filter}),
          h(InputField,{l:L('Jumlah pemenang','Winners'),type:'number',inputProps:{min:1,max:pool.length},v:qty,on:count})),
        h('div',{className:'actions'},h(ActionButton,{i:'trophy',disabled:!allowed('process')||!prize||!pool.length||!qty||!!item&&item.qty<qty,
          on:()=>confirmAction(L('Mulai undian?','Start prize draw?'),prize+' × '+qty+' · '+pool.length+' '+localEO('Peserta'),draw)},L('Mulai undian','Start draw')))))),
    h(Panel,{flat:true},h('h2',{className:'pad'},L('Daftar pemenang','Winners')),
      h(DataTable,{title:L('Pemenang','Winners'),heads:['Peserta','Tiket','Hadiah',L('Waktu','Time')],
        rows:event.draws.map(p=>{
          const time=p.date?new Date(p.date).toLocaleString(state.english?'en':'id'):'—';
          return {key:p.code,raw:[p.name,p.code,p.gift,time],ui:[h('div',{className:'flex'},initials(p),p.name),p.code,h(StatusChip,{c:'warning'},p.gift),time]};
        })})));
}
