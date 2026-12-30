import { De,hy } from '../../vendor/runtime.js';
import { allowed,can } from '../core/access.js';
import { vxH as h,vxProgress,vxPct } from '../components/dashboard.js';
import { ActionButton,Panel,IconButton,IconTile,StatusChip,icon } from '../components/ui.js';
import { PageHeader } from '../components/page-header.js';
import { Summary,Filters } from '../components/list-tools.js';
import { DataTable } from '../components/table.js';
import { eventTeam } from '../components/team.js';
import { facts } from '../components/participant-dialog.js';
import { createBooth } from '../data/demo.js';
import { currentEvent,state } from '../core/state.js';
import { editRecord } from './records.js';
import { navigate } from '../router.js';
import { sumBy } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

const active=b=>b.queue.filter(p=>p.status!=='Selesai').length;
const availability=b=>active(b)>=b.capacity?'full':active(b)?'busy':'free';

export function Booths(){
  const e=currentEvent(),list=e.booths;
  const [level,set]=De.useState(''),[game,choose]=De.useState(''),[scope,filter]=De.useState('');
  const reviews=state.page==='eval';
  const people=list.flatMap(b=>b.queue),waiting=people.filter(p=>p.status!=='Selesai').length;
  const admins=b=>e.staff.filter(p=>p.scope===b.name&&p.role==='Admin Booth');
  const fields=[[L('Semua status','All statuses'),level,set,[['full',L('Penuh','Full')],['busy',L('Ada antrean','In use')],['free',L('Kosong','Empty')]]],
    [L('Semua permainan','All games'),game,choose,[...new Set(list.flatMap(b=>b.games.map(g=>g.name)))]],
    [L('Penugasan admin','Admin assignment'),scope,filter,[['yes',L('Ada admin','Assigned')],['no',L('Belum ada admin','Unassigned')]]]];
  function edit(b){
    if(!allowed(b?'edit':'create'))return;
    editRecord(b?L('Edit stan','Edit booth'):L('Tambah stan','Add booth'),
      [['name',L('Nama stan','Booth name')],['location',L('Lokasi','Location')],['capacity',L('Kapasitas antrean','Queue capacity'),'number'],
        ['notes',L('Catatan operasional','Operating notes'),'textarea',true]],{location:e.location,capacity:50,...b},draft=>{
        draft.name=draft.name.trim();
        if(!draft.name||list.some(x=>x!==b&&x.name.toLowerCase()===draft.name.toLowerCase())||[e.name,'Semua event'].includes(draft.name))
          return L('Pilih nama stan lain.','Choose a different booth name.');
        if(!Number.isInteger(draft.capacity)||draft.capacity<Math.max(1,b?active(b):0))return L('Periksa kapasitas dan antrean aktif.','Check capacity and active tickets.');
        if(b){
          e.staff.filter(x=>x.scope===b.name).forEach(x=>x.scope=draft.name);
          Object.assign(b,draft);
        }else list.push({...createBooth(draft.name),stock:[],...draft});
      });
  }
  function open(page,b){state.boothId=list.indexOf(b);navigate(page)}
  function details(b){
    state.openDialog(b.name,h('div',{className:'stack'},
      facts([[L('Lokasi','Location'),b.location||e.location],['Admin',admins(b).map(p=>p.name).join(', ')],
        [L('Antrean aktif','Active queue'),active(b)+' / '+b.capacity],[L('Stok','Stock'),sumBy(b.stock,'qty')],
        [L('Catatan','Notes'),b.notes]]),ratings(b),
      h('div',{className:'actions'},[['games',L('Atur permainan','Manage games')],['bstock',L('Stok stan','Booth stock')],['join',L('Daftar game','Join game')]]
        .filter(([page])=>can(page)).map(([page,label])=>h(ActionButton,{key:page,v:'tonal',on:()=>open(page,b)},label)))));
  }
  function ratings(b){
    return h('div',{className:'game-ratings'},b.games.map((g,i)=>{
      const scores=b.queue.filter(p=>p.game===i&&p.rating);
      return h('div',{key:i,className:'row'},h('div',null,h('strong',null,g.name),h('small',null,g.duration,L(' menit',' min'),' · ',g.capacity,L(' pemain',' players'))),
        h(hy,{size:'small',readOnly:true,value:sumBy(scores,'rating')/Math.max(scores.length,1)}),h('small',null,'('+scores.length+')'));
    }));
  }
  const rows=list.filter(b=>(!level||availability(b)===level)&&(!game||b.games.some(g=>g.name===game))&&(!scope||(scope==='yes')===!!admins(b).length))
    .map(b=>({key:b.name,raw:[b.name,b.location||e.location,b.games.map(g=>g.name).join(' '),admins(b).map(x=>x.name).join(' ')],b}));
  function card({b}){
    const n=active(b),pct=vxPct(n,b.capacity),team=admins(b);
    return h(Panel,{cls:'booth-card'},h('div',{className:'booth-title'},h(IconTile,{i:'building-store'}),
      h('div',{className:'grow'},h('h2',null,b.name),h('small',null,icon('map-pin'),' ',b.location||e.location)),
      h(IconButton,{n:'eye',t:L('Detail','Details'),on:()=>details(b)}),
      allowed('edit')&&h(IconButton,{n:'edit',t:L('Edit stan','Edit booth'),on:()=>edit(b)})),
      h('div',{className:'row'},team.length?eventTeam({staff:team}).team:h('small',null,L('Belum ada admin','No admin assigned')),
        h(StatusChip,{c:pct>=100?'error':'success'},pct>=100?L('Penuh','Full'):L('Tersedia','Available'))),
      h('div',{className:'booth-numbers'},[[b.games.length,L('Permainan','Games'),'device-gamepad-2'],[b.queue.length-n,L('Selesai','Completed'),'circle-check'],[sumBy(b.gifts.filter(g=>!g.state||g.state==='delivered'),'qty'),L('Hadiah','Prizes'),'gift']]
        .map(([count,title,glyph])=>h('div',{key:title},icon(glyph),h('strong',null,count),h('small',null,title)))),
      h('div',null,h('div',{className:'row'},h('span',null,L('Antrean aktif','Active queue')),h('strong',null,n,' / ',b.capacity,' (',pct,'%)')),
        vxProgress(pct,pct>=100?'#ff4c51':'#7367f0')),
      reviews?ratings(b):h('div',{className:'booth-tags'},b.games.map((g,i)=>h(StatusChip,{key:i,c:['primary','info','warning'][i%3]},g.name))),
      h('div',{className:'actions'},[['mybooth','users',L('Peserta','Participants')],['queue','list-numbers',L('Antrean','Queue')],['join','ticket',L('Daftar game','Join game')]]
        .filter(([page])=>can(page)).map(([page,i,label])=>h(ActionButton,{key:page,size:'small',i,v:page==='queue'?'contained':'tonal',on:()=>open(page,b)},label))));
  }
  return h('div',{className:'directory booth-list'},h(PageHeader,null,allowed('create')&&h(ActionButton,{i:'plus',on:()=>edit()},L('Tambah stan','Add booth'))),
    h(Summary,{rows:[
      [L('Total stan','Total booths'),list.length,list.length,L('di acara ini','at this event'),'building-store'],
      [L('Admin ditugaskan','Staffed booths'),list.filter(b=>admins(b).length).length,list.length,L('dari seluruh stan','of all booths'),'user-check'],
      [L('Antrean aktif','Active queue'),waiting,sumBy(list,'capacity'),L('dari kapasitas','of capacity'),'list-numbers'],
      [L('Sesi selesai','Completed sessions'),people.length-waiting,people.length,L('dari seluruh tiket','of all tickets'),'trophy']]}),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,fn])=>fn(''))}),
      h(DataTable,{rows,card,heads:[],title:L('Stan','Booths'),exportable:false,extraSearch:[game,level,scope]})));
}
