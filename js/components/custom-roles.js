import {compare,permissionSummary,frequency} from './insights.js';
import { batch } from '../components/bulk.js';
import { De } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { ActionButton,IconButton,Panel,StatusChip,icon } from './ui.js';
import { DataTable } from './table.js';
import { Stats,Filters } from './list-tools.js';
import { labels,pageLabel } from './permission-labels.js';
import { rolePages,allowed } from '../core/access.js';
import { permissionRows } from '../core/assignments.js';
import { currentEvent,state } from '../core/state.js';
import { langEO as L } from '../i18n/language.js';

const members=role=>currentEvent().staff.filter(p=>p.role===role.name);
const assigned=role=>members(role).length>0;
const status=role=>assigned(role)?L('Digunakan','Assigned'):L('Belum digunakan','Unassigned');

export function AddRole({on}){
  return h('button',{className:'add-role',onClick:on},
    h('img',{src:'/assets/auth-extra.png',alt:''}),
    h('span',null,h('strong',null,L('Tambah peran baru','Add New Role')),
      h('small',null,L('Jika peran belum tersedia','If it doesn’t exist'))));
}

export function RoleStats(){
  const event=currentEvent(),roles=event.roles;
  const menus=new Set(roles.flatMap(role=>permissionRows(role).map(([key])=>key)));
  const size=roles.length;
  return h(Stats,{totals:[state.data.roles.length+size,size,event.staff.length,rolePages({name:''}).length],items:[
    [L('Peran khusus','Custom roles'),size,L('dari semua peran','of all roles'),'shield-check','#7367f0'],
    [L('Digunakan','Assigned'),roles.filter(assigned).length,L('dari peran khusus','of custom roles'),'user-check','#28c76f'],
    [L('Anggota','Members'),roles.reduce((n,r)=>n+members(r).length,0),L('dari tim acara','of event team'),'users','#00bad1'],
    [L('Menu diizinkan','Granted menus'),menus.size,L('dari menu peran','of available menus'),'apps','#ff9f43']]});
}
function roleDetail(role,open){
  const list=members(role);
  const rows=permissionRows(role).map(([id,actions])=>{
    const raw=[pageLabel(id),actions.map(a=>labels()[a]).join(', ')];
    return {raw,ui:raw};
  });
  function Details(){
    const [tab,set]=De.useState('permissions');
    return h('div',{className:'role-detail'},
      h('div',{className:'roster-ident'},h('span',{className:'roster-avatar'},icon('shield-check')),
        h('div',null,h('h2',null,role.name),h('small',null,currentEvent().name))),
      h('div',{className:'permission-tabs'},[['permissions',L('Izin','Permissions'),rows.length],['members',L('Anggota','Members'),list.length]]
        .map(([id,name,n])=>h('button',{key:id,'aria-pressed':id===tab,onClick:()=>set(id)},name+' ('+n+')'))),
      tab==='permissions'?h(DataTable,{heads:['Menu',L('Izin','Permissions')],rows,bulk:permissionSummary(),searchable:false,exportable:false}):
        h(DataTable,{heads:[L('Nama','Name'),'Email',L('Cakupan','Scope')],bulk:compare(L('Anggota per cakupan','Members by scope'),rows=>frequency(rows.map(x=>x.raw[2]))),rows:list.map(p=>{
          const raw=[p.name,p.email,p.scope||currentEvent().name];return {raw,ui:raw};
        }),searchable:false,exportable:false}),
      allowed('edit')&&h(ActionButton,{i:'edit',on:()=>open(role)},L('Ubah peran','Edit role')));
  }
  state.openDialog(L('Detail peran','Role details'),h(Details),'sm');
}

export function RoleDirectory({open,remove}){
  const [usage,setUsage]=De.useState(''),[menu,setMenu]=De.useState(''),[action,setAction]=De.useState('');
  const fields=[[L('Semua status','All statuses'),usage,setUsage,[['yes',L('Digunakan','Assigned')],['no',L('Belum digunakan','Unassigned')]]],
    [L('Semua menu','All menus'),menu,setMenu,rolePages({name:''}).map(id=>[id,pageLabel(id)])],
    [L('Semua aksi','All actions'),action,setAction,Object.entries(labels())]];
  const rows=currentEvent().roles.filter(r=>(!usage||(usage==='yes')===assigned(r))&&
    ((!menu&&!action)||permissionRows(r).some(([key,rights])=>(!menu||menu===key)&&(!action||rights.includes(action)))))
    .map(r=>{
      const pages=permissionRows(r),count=members(r).length;
      const actions=pages.reduce((n,[,rights])=>n+rights.length,0);
      return {record:r,raw:[r.name,count,pages.length,actions,status(r),''],searchText:pages.map(([key])=>pageLabel(key)).join(' '),
        ui:[h('button',{className:'user-cell',onClick:()=>roleDetail(r,open)},h('span',{className:'roster-avatar'},icon('shield-check')),h('strong',null,r.name)),
          count,pages.length,actions,h(StatusChip,{c:count?'success':'secondary'},status(r)),
          h('div',{className:'row-tools'},h(IconButton,{n:'eye',t:L('Detail peran','Role details'),on:()=>roleDetail(r,open)}),
            allowed('edit')&&h(IconButton,{n:'edit',t:L('Ubah','Edit'),on:()=>open(r)}),
            allowed('delete')&&h(IconButton,{n:'trash',disabled:!!count,t:L('Hapus','Delete'),on:()=>remove(r)}))]};
    });
  return h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),
    h(DataTable,{title:L('Peran','Roles'),heads:[L('Peran','Role'),L('Anggota','Members'),'Menu',L('Jumlah aksi','Action count'),'Status',L('Aksi','Actions')],
      rows,bulk:batch({label:L('Hapus peran','Delete roles'),eligible:r=>!assigned(r)&&!['Staff','Super Admin','Admin Booth','Admin Event'].includes(r.name),
        apply:list=>{currentEvent().roles=currentEvent().roles.filter(r=>!list.includes(r))}}),extraSearch:[usage,menu,action],controls:allowed('create')&&h(ActionButton,{i:'plus',on:()=>open()},L('Tambah peran','Add role'))}));
}
