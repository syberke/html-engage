import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel,ActionButton,icon } from '../components/ui.js';
import { Filters,Stats } from '../components/list-tools.js';
import { EventTable } from '../components/event-table.js';
import { localEO,langEO as L } from '../i18n/language.js';
import { navigate } from '../router.js';
import { state,eventStatus } from '../core/state.js';
import { sumBy,formatNumber } from '../core/format.js';

export function Events(){
  const archive=state.page==='archive';
  const source=state.data.events.filter(e=>!archive || e.status==='Archived');
  const [category,categorySet]=De.useState(''),[status,statusSet]=De.useState(''),
    [access,accessSet]=De.useState(''),[cards,view]=De.useState(false);
  const distinct=key=>[...new Set(source.map(key).filter(Boolean))];
  const fields=[[L('Semua kategori','All categories'),category,categorySet,distinct(e=>e.kind)],
    [L('Semua akses','All access types'),access,accessSet,distinct(e=>e.accessMode)]];
  if(!archive)fields.splice(1,0,[L('Semua status','All statuses'),status,statusSet,distinct(eventStatus)]);
  const list=source.filter(e=>(!category||e.kind===category) && (!status||eventStatus(e)===status) && (!access||e.accessMode===access));
  const toolbar=h('div',{className:'view-switch'},['list','layout-grid'].map((id,i)=>
    h('button',{key:id,'aria-pressed':cards===!!i,'aria-label':i?L('Kartu','Cards'):L('Tabel','Table'),onClick:()=>view(!!i)},icon(id))));
  const controls=!archive && h(ActionButton,{i:'plus',on:()=>navigate('create')},localEO('Create Event'));
  const cap=sumBy(source,'capacity'),total=sumBy(source,'count');
  return h('div',{className:'directory'},
    h(Stats,{totals:[state.data.events.length,source.length,cap,total],items:[
      [archive?L('Arsip acara','Archived events'):L('Total acara','Total events'),source.length,
        distinct(x=>x.kind).length+L(' kategori',' categories'),'calendar-event','#7367f0'],
      archive?[L('Memiliki peserta','With registrations'),source.filter(x=>x.count>0).length,L('dari seluruh arsip','of archived events'),'archive','#28c76f']:
      [L('Diterbitkan','Published'),source.filter(x=>x.status==='Published').length,
        L('dari seluruh acara','of listed events')+' · '+source.filter(x=>x.status==='Draft').length+L(' draf',' drafts'),'world','#28c76f'],
      [L('Pendaftar','Registrations'),total,formatNumber(cap)+L(' kapasitas',' capacity'),'users','#00bad1'],
      [L('Kehadiran','Attendance'),sumBy(source,'att'),L('Peserta check-in','Checked in'),'qrcode','#ff9f43']
    ]}),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),
      h(EventTable,{list,cards,toolbar,controls,extraSearch:[category,status,access]})));
}
