import {compare} from '../components/insights.js';
import { batch } from '../components/bulk.js';
import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { ActionButton,Panel,StatusChip,IconButton,icon } from '../components/ui.js';
import { DataTable } from '../components/table.js';
import { Filters,Stats } from '../components/list-tools.js';
import { PageHeader } from '../components/page-header.js';
import { DynamicForm } from '../components/form.js';
import { facts } from '../components/participant-dialog.js';
import { confirmAction } from '../components/confirm.js';
import { currentEvent,state } from '../core/state.js';
import { allowed } from '../core/access.js';
import { langEO as L,localEO } from '../i18n/language.js';
import { logAction,changes } from '../core/actions.js';
import { sumBy,formatPrice,formatNumber } from '../core/format.js';
import { quotaLeft,updatePackage,percent } from '../core/roster.js';

const price=p=>localEO(formatPrice(p.price));
const available=p=>p.used<p.quota;
const status=p=>available(p)?L('Tersedia','Available'):L('Penuh','Full');
const editable=p=>allowed(p?'edit':'create','packages');
const removable=p=>allowed('delete','packages') && !p.used && currentEvent().packages.length>1;
function edit(p){
  if(!editable(p))return;
  const event=currentEvent(),max=quotaLeft(event,p);
  const title=p?L('Ubah paket','Edit package'):L('Tambah paket','Add package');
  const defs=[['name',L('Nama paket','Package name')],['price',L('Harga (Rp)','Price (IDR)'),'number'],
    ['quota',L('Kuota','Quota'),'number'],['benefits',L('Manfaat','Benefits'),'textarea']];
  function save(values){
    if(!editable(p))return;
    const next={...values,name:values.name.trim(),benefits:values.benefits.trim()};
    if(!next.name||!next.benefits)return L('Lengkapi nama dan manfaat.','Enter a name and benefits.');
    if(event.packages.some(x=>x!==p && x.name.toLowerCase()===next.name.toLowerCase()))return L('Nama paket sudah dipakai.','Package name is in use.');
    if(!Number.isSafeInteger(next.price)||next.price<0)return L('Periksa harga paket.','Check the price.');
    if(!Number.isInteger(next.quota)||next.quota<Math.max(1,p?.used||0)||next.quota>quotaLeft(event,p))
      return L('Periksa kuota terpakai dan kapasitas acara.','Check used seats and event capacity.');
    const detail=changes(p||{},next,defs);
    updatePackage(state.data,event,p,next);
    state.closeDialog();
    logAction(title,{detail:detail||next.name});
  }
  state.openDialog(title,h('div',{className:'roster-edit package-edit'},
    h('div',{className:'smtp-note'},icon('ticket'),max<1?L('Semua kuota sudah dialokasikan. Kurangi kuota paket lain dahulu.','All seats allocated. Reduce another quota first.'):
      L('Kuota terpakai ','Seats used ')+(p?.used||0)+' · '+L('Maksimal ','Maximum ')+formatNumber(max)),
    h(DynamicForm,{defs,initial:p||{price:0},on:save,cancel:state.closeDialog})),'sm');
}
function detail(p){
  state.openDialog(L('Detail paket','Package details'),h('div',{className:'roster-info'},
    h('div',{className:'roster-ident'},h('span',{className:'roster-avatar'},icon('ticket')),h('h2',null,p.name)),
    facts([[L('Harga','Price'),price(p)],['Status',status(p)],[L('Kuota terisi','Seats filled'),p.used+' / '+p.quota],
      [L('Tersisa','Available'),p.quota-p.used],[L('Manfaat','Benefits'),p.benefits]]),
    editable(p)&&h(ActionButton,{i:'edit',on:()=>edit(p)},L('Ubah paket','Edit package'))));
}
function remove(p){
  confirmAction(L('Hapus paket?','Delete package?'),p.name,()=>{
    if(!removable(p))return;
    const list=currentEvent().packages;
    if(!list.includes(p))return;
    list.splice(list.indexOf(p),1);
    logAction(L('Hapus paket','Delete package'),{detail:p.name});
  });
}
export function Packages(){
  const event=currentEvent(),all=event.packages;
  const [fee,setFee]=De.useState(''),[availability,setAvailability]=De.useState('');
  const quota=sumBy(all,'quota'),used=sumBy(all,'used');
  const fields=[[L('Semua biaya','All fees'),fee,setFee,[['free',L('Gratis','Free')],['paid',L('Berbayar','Paid')]]],
    [L('Semua status','All statuses'),availability,setAvailability,[['open',L('Tersedia','Available')],['full',L('Penuh','Full')]]]];
  const rows=all.filter(p=>(!fee||(p.price?'paid':'free')===fee)&&(!availability||(available(p)?'open':'full')===availability))
    .map(p=>({key:p.name,record:p,raw:[p.name,p.price,p.used+' / '+p.quota,p.benefits,status(p),''],
      ui:[h('button',{className:'user-cell',onClick:()=>detail(p)},h('span',{className:'roster-avatar'},icon('ticket')),h('strong',null,p.name)),
        price(p),h('div',{className:'package-meter'},formatNumber(p.used)+' / '+formatNumber(p.quota),
          h('progress',{value:p.used,max:p.quota,'aria-label':percent(p.used,p.quota)+'%'})),
        h('span',{className:'benefit-summary'},p.benefits),
        h(StatusChip,{c:available(p)?'success':'secondary'},status(p)),
        h('div',{className:'row-tools'},h(IconButton,{n:'eye',t:L('Detail paket','Package details'),on:()=>detail(p)}),
          editable(p)&&h(IconButton,{n:'edit',t:L('Ubah paket','Edit package'),on:()=>edit(p)}),
          allowed('delete')&&h(IconButton,{n:'trash',t:L('Hapus paket','Delete package'),disabled:!removable(p),on:()=>remove(p)}))]}));
  return h('div',{className:'directory roster'},h(PageHeader,{}),
    h(Stats,{totals:[all.length,event.capacity,quota,quota],items:[
      [L('Paket tersedia','Open packages'),all.filter(available).length,L('dari ','of ')+all.length+L(' paket',' packages'),'packages','#7367f0'],
      [L('Kuota paket','Allocated'),quota,L('dari kapasitas','of capacity'),'ticket','#00bad1'],
      [L('Kuota terisi','Seats filled'),used,L('dari alokasi','of allocated seats'),'user-check','#28c76f'],
      [L('Kuota tersisa','Seats left'),quota-used,L('dari alokasi','of allocated seats'),'users','#ff9f43']]}),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>{setFee('');setAvailability('')}}),
      h(DataTable,{title:L('Paket','Packages'),rows,
        bulk:(chosen,clear)=>h(De.Fragment,null,
          compare(L('Bandingkan kuota terisi','Compare occupancy'),list=>list.map(({record:p})=>[p.name,percent(p.used,p.quota)||0]),'%')(chosen),
          batch({label:L('Hapus paket','Delete packages'),eligible:removable,
          validate:list=>list.length>=event.packages.length?L('Sisakan satu paket.','Keep one package.'):'',
          apply:list=>{event.packages=event.packages.filter(p=>!list.includes(p))}})(chosen,clear)),extraSearch:[fee,availability],
        heads:['Paket',L('Harga','Price'),'Kuota',L('Manfaat','Benefits'),'Status','Aksi'],
        controls:editable()&&h(ActionButton,{i:'plus',on:()=>edit()},L('Tambah paket','Add package'))})));
}
