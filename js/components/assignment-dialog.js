import { vxH as h } from './dashboard.js';
import { DynamicForm } from './form.js';
import { Portrait } from './team.js';
import { ActionButton,StatusChip,icon } from './ui.js';
import { DataTable } from './table.js';
import { labels,pageLabel } from './permission-labels.js';
import { state,currentEvent } from '../core/state.js';
import { allowed } from '../core/access.js';
import { changes,logAction } from '../core/actions.js';
import { assignmentRoles,scopes,conflict,permissionRows,writeAssignment } from '../core/assignments.js';
import { langEO as L,localEO } from '../i18n/language.js';

export function assignmentTitle(page){
  return {staff:L('staf','staff'),boothaccess:L('admin stan','booth admin'),eventaccess:L('admin acara','event admin')}[page];
}
export const suspended=p=>p.suspended || state.data.users.some(u=>u.email===p.email&&u.suspended);
export const statusName=p=>suspended(p)?L('Nonaktif','Inactive'):L('Aktif','Active');
export const statusChip=p=>h(StatusChip,{c:suspended(p)?'secondary':'success'},statusName(p));
export const scopeName=p=>p.scope || currentEvent().name;
export function editAssignment(person){
  const page=state.page,event=currentEvent(),action=person?'edit':'create';
  if(!allowed(action,page))return;
  const title=(person?L('Ubah ','Edit '):L('Tambah ','Add '))+assignmentTitle(page);
  const roles=assignmentRoles(page,event,state.data.roles),places=scopes(page,event);
  if(!places.length)return state.notify(L('Tambahkan stan sebelum memberi akses.','Add a booth before assigning access.'));
  const defs=[['name',L('Nama lengkap','Full name')],['email','Email','email'],['phone',L('Telepon','Phone'),'tel',true],
    ['role',L('Peran','Role'),roles],['scope',page==='boothaccess'?L('Stan','Booth'):L('Cakupan','Scope'),places]];
  const initial={...person,role:person?.role||roles[0],scope:person?.scope||places[0]};
  function save(draft){
    if(!allowed(action,page,event))return;
    const values={name:draft.name.trim(),email:draft.email.trim().toLowerCase(),phone:draft.phone?.trim()||'',role:draft.role,scope:draft.scope};
    if(!values.name)return L('Nama wajib diisi.','Enter a name.');
    if(!roles.includes(values.role)||!places.includes(values.scope))return L('Periksa peran dan cakupan.','Check the role and scope.');
    if(conflict(event,person,values))return L('Email ini sudah memiliki peran tersebut di acara ini.','This email already has that role in this event.');
    const global=state.data.users.find(p=>p.email===values.email&&p.role===values.role);
    if(global?.scope && !['Semua event',event.name].includes(global.scope))
      return L('Cakupan akun belum mencakup acara ini.','The account scope excludes this event.');
    const detail=changes(person||{},values,defs);
    writeAssignment(event,person,values);
    state.closeDialog();
    logAction(title,{profile:values,detail:[event.name,detail||values.name].join(' · ')});
  }
  state.openDialog(title,h('div',{className:'assignment-editor'},
    h('div',{className:'smtp-note'},icon('calendar-event'),event.name),
    h(DynamicForm,{defs,initial,on:save,cancel:state.closeDialog,
      submit:person?L('Simpan perubahan','Save changes'):L('Tambahkan','Add')})),person?'sm':'drawer');
}

export function showAssignment(person){
  const event=currentEvent(),role=[...event.roles,...state.data.roles].find(r=>r.name===person.role);
  const booth=person.role==='Admin Booth'||(person.scope&&person.scope!==event.name&&person.scope!=='Semua event');
  const rows=permissionRows(role,booth).map(([id,actions])=>{
    const raw=[pageLabel(id),actions.map(key=>labels()[key]).join(', ')];
    return {raw,ui:raw};
  });
  state.openDialog(L('Detail penugasan','Assignment details'),h('div',{className:'user-detail'},
    h('div',{className:'user-summary'},h(Portrait,{person,index:0}),h('h2',null,person.name),statusChip(person),
      h('dl',null,[[L('Peran','Role'),localEO(person.role)],['Email',person.email],[L('Telepon','Phone'),person.phone],
        [L('Acara','Event'),event.name],[L('Cakupan','Scope'),scopeName(person)]].map(([k,v])=>
          h('div',{key:k},h('dt',null,k),h('dd',null,v||'—')))),
      allowed('edit')&&h(ActionButton,{i:'edit',on:()=>editAssignment(person)},L('Ubah penugasan','Edit assignment'))),
    h('div',{className:'detail-panel assignment-permissions'},h('h2',null,L('Izin peran','Role permissions')),
      h(DataTable,{title:L('Izin','Permissions'),heads:['Menu',L('Izin','Granted actions')],rows,searchable:false,exportable:false}))), 'md');
}
