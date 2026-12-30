import { batch } from '../components/bulk.js';
import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { PageHeader } from '../components/page-header.js';
import { Filters,Stats } from '../components/list-tools.js';
import { DataTable } from '../components/table.js';
import { Portrait } from '../components/team.js';
import { ActionButton,IconButton,Panel,icon } from '../components/ui.js';
import { confirmAction } from '../components/confirm.js';
import { assignmentTitle,editAssignment,showAssignment,scopeName,statusChip,statusName,suspended } from '../components/assignment-dialog.js';
import { currentEvent,state } from '../core/state.js';
import { belongs } from '../core/assignments.js';
import { allowed } from '../core/access.js';
import { logAction } from '../core/actions.js';
import { langEO as L,localEO } from '../i18n/language.js';

function AssignmentStats({page,event,all}){
  const total=all.length,active=all.filter(p=>!suspended(p)).length;
  const team=event.staff.length,booth=page==='boothaccess';
  const coverage=event.booths.filter(b=>all.some(p=>p.scope===b.name)).length;
  const ofList=L('dari penugasan','of assignments');
  const extra=booth?[L('Stan terisi','Staffed booths'),coverage,L('dari seluruh stan','of booths'),'building-store','#00bad1']:
    page==='staff'?[L('Peran khusus','Custom roles'),all.filter(p=>event.roles.some(r=>r.name===p.role)).length,ofList,'shield-check','#00bad1']:
    [L('Dengan telepon','With phone'),all.filter(p=>p.phone).length,ofList,'user-circle','#00bad1'];
  return h(Stats,{totals:[team,total,booth?event.booths.length:total,total],items:[
    [page==='staff'?L('Total staf','Total staff'):booth?L('Admin stan','Booth admins'):L('Admin acara','Event admins'),total,
      L('dari tim acara','of event team'),'users','#7367f0'],
    [L('Aktif','Active'),active,ofList,'user-check','#28c76f'],extra,
    [L('Nonaktif','Inactive'),total-active,ofList,'lock','#ff9f43']]});
}

export function Assignments(){
  const event=currentEvent(),page=state.page;
  const all=event.staff.filter(p=>belongs(page,p));
  const [role,setRole]=De.useState(''),[scope,setScope]=De.useState(''),[status,setStatus]=De.useState(''),[phone,setPhone]=De.useState('');
  const fields=[];
  if(page==='staff')fields.push([L('Semua peran','All roles'),role,setRole,[...new Set(all.map(p=>p.role))]]);
  if(page!=='eventaccess')fields.push([L('Semua cakupan','All scopes'),scope,setScope,[...new Set(all.map(scopeName))]]);
  fields.push([L('Semua status','All statuses'),status,setStatus,[['active',L('Aktif','Active')],['inactive',L('Nonaktif','Inactive')]]]);
  if(page!=='staff')fields.push([L('Semua kontak','All contacts'),phone,setPhone,[['yes',L('Dengan telepon','With phone')],['no',L('Tanpa telepon','No phone')]]]);
  function remove(p){
    const title=L('Hapus penugasan','Remove assignment');
    confirmAction(title+'?',p.name+' · '+p.role+' · '+scopeName(p),()=>{
      if(!allowed('delete',page,event)||!belongs(page,p))return;
      const index=event.staff.indexOf(p);
      if(index<0)return;
      event.staff.splice(index,1);
      logAction(title,{detail:[event.name,p.name,p.role,scopeName(p)].join(' · ')});
    });
  }
  const rows=all.filter(p=>(!role||role===p.role)&&(!scope||scope===scopeName(p))&&
    (!status||(status==='inactive')===!!suspended(p))&&(!phone||(phone==='yes')===!!p.phone))
    .map((p,index)=>({record:p,raw:[p.name+' · '+p.email,p.role,scopeName(p),p.phone||'—',statusName(p),''],
      ui:[h('button',{className:'user-cell',onClick:()=>showAssignment(p)},h(Portrait,{person:p,index}),
        h('span',null,h('strong',null,p.name),h('small',null,p.email))),
        h('span',{className:'role-cell'},icon(page==='staff'?'user':page==='eventaccess'?'calendar-event':'building-store'),localEO(p.role)),
        scopeName(p),p.phone||'—',statusChip(p),
        h('div',{className:'row-tools'},
          h(IconButton,{n:'eye',t:L('Detail penugasan','Assignment details'),on:()=>showAssignment(p)}),
          allowed('edit')&&h(IconButton,{n:'edit',t:L('Ubah','Edit'),on:()=>editAssignment(p)}),
          allowed('delete')&&h(IconButton,{n:'trash',t:L('Hapus penugasan','Remove assignment'),on:()=>remove(p)}))]}));
  const title=assignmentTitle(page);
  return h('div',{className:'directory roster assignments'},h(PageHeader,{}),h(AssignmentStats,{page,event,all}),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),
      h(DataTable,{title,rows,
        bulk:batch({label:L('Hapus penugasan','Remove assignments'),eligible:p=>event.staff.includes(p)&&belongs(page,p),
          apply:list=>{event.staff=event.staff.filter(p=>!list.includes(p))}}),extraSearch:[role,scope,status,phone],
        heads:[L('Pengguna','User'),L('Peran','Role'),L('Cakupan','Scope'),L('Telepon','Phone'),'Status',L('Aksi','Actions')],
        controls:allowed('create')&&h(ActionButton,{i:'user-plus',on:()=>editAssignment()},L('Tambah ','Add ')+title)})));
}
