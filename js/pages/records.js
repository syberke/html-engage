import { vxH as h } from '../components/dashboard.js';
import { Summary } from '../components/list-tools.js';
import { facts,initials } from '../components/participant-dialog.js';
import { batch } from '../components/bulk.js';
import { allowed } from '../core/access.js';
import { langEO, localEO } from '../i18n/language.js';
import { ActionButton, Panel, IconButton } from '../components/ui.js';
import { DataTable } from '../components/table.js';
import { DynamicForm } from '../components/form.js';
import { PageHeader } from '../components/page-header.js';
import { confirmAction } from '../components/confirm.js';
import { logAction, changes } from '../core/actions.js';
import { state, currentEvent } from '../core/state.js';
import { v } from '../../vendor/runtime.js';

function editRecord(e, t, o, r, n) {
  state.openDialog(e, v.jsx(DynamicForm, {
    defs: t,
    initial: o,
    submit: n,
    cancel: state.closeDialog,
    on: i => {
      const before = {...o};
      let a = r(i);
      if (typeof a == "string") return a;
      const profile = ['users','staff','boothaccess','eventaccess'].includes(state.page) ? i : undefined;
      const detail = a?.detail || changes(before,i,t.filter(([key])=>!/(password|secret|token|pin|otp)/i.test(key)));
      state.closeDialog();
      logAction(e, {profile,detail:[before.name, detail || i.name].filter(Boolean).join(' · ')});
    }
  }));
}

const moduleFields={
  speakers:[['name','Nama'],['role','Jabatan'],['bio','Biografi','textarea']],
  agenda:[['name','Agenda'],['time','Waktu','time'],['location','Lokasi']],
  sessions:[['name','Sesi'],['time','Waktu','time'],['location','Lokasi'],['speaker','Narasumber','text',true]],
  'race-categories':[['name','Kategori'],['distance','Jarak (km)','number'],['quota','Kuota','number']],
  'race-pack':[['name','Nama'],['item','Isi paket','textarea'],['location','Lokasi'],['time','Waktu','time']]
};
function Records(){
  const event=currentEvent(),key=state.moduleKey,L=langEO;
  const module=event.cfg.customModules.find(x=>x.key===key);
  const label=module?.label||localEO(({speakers:'Narasumber',agenda:'Agenda',sessions:'Sesi','race-categories':'Kategori lari','race-pack':'Race pack'})[key]||key);
  const list=['speakers','agenda'].includes(key)?event[key]:(event.extra[key]??=[]);
  const defs=moduleFields[key]?[...moduleFields[key]]:[['name',L('Judul','Title')],...(module?.fields||[]).map(f=>[f.key,f.label,f.type==='select'?f.options:f.type,!f.required])];
  // Retain extra fields created with the older generic module form.
  for(const field of [['email','Email','email',true],['role','Role','text',true],['scope','Cakupan','text',true]]){
    if(!defs.some(x=>x[0]===field[0])&&list.some(p=>p[field[0]]))defs.push(field);
  }
  const complete=row=>defs.every(([id,,,optional])=>optional||String(row[id]??'').trim());
  const n=list.length,ready=list.filter(complete).length;
  const title=L('Hapus ','Delete ')+label;
  function edit(row){
    if(!allowed(row?'edit':'create'))return;
    editRecord((row?L('Edit ','Edit '):L('Tambah ','Add '))+label,defs,row||{},values=>{
      if(!complete(values))return L('Lengkapi isian wajib.','Complete all required fields.');
      if(row)Object.assign(row,values);else list.push(values);
    });
  }
  function remove(rows){for(const row of rows)if(list.includes(row))list.splice(list.indexOf(row),1)}
  const rows=list.map(row=>{
    const raw=defs.map(([field])=>String(row[field]??'—'));
    function details(){
      state.openDialog(row.name,h('div',{className:'stack'},facts(defs.map(([,name],i)=>[localEO(name),raw[i]])),
        allowed('edit')&&h(ActionButton,{i:'edit',on:()=>edit(row)},L('Ubah','Edit'))));
    }
    return {record:row,raw:[...raw,''],ui:[h('button',{className:'user-cell',onClick:details},
      key==='speakers'&&initials(row),h('strong',null,row.name)),...raw.slice(1).map((value,i)=>h('span',{key:i,className:'module-cell'},value)),
      h('div',{className:'row-tools'},h(IconButton,{n:'eye',on:details,t:L('Rincian','Details')}),
        allowed('edit')&&h(IconButton,{n:'edit',on:()=>edit(row),t:L('Ubah','Edit')}),
        allowed('delete')&&h(IconButton,{n:'trash',t:title,on:()=>confirmAction(title+'?',row.name,()=>{remove([row]);logAction(title,{detail:row.name})})}))]};
  });
  return h('div',{className:'directory'},h(PageHeader,{n:label},allowed('create')&&h(ActionButton,{i:'plus',on:()=>edit()},L('Tambah','Add'))),
    h(Summary,{rows:[[L('Total data','Total records'),n,n,label,'list-details'],
      [L('Lengkap','Complete'),ready,n,L('dari semua data','of all records'),'circle-check'],
      [L('Kolom wajib','Required fields'),defs.filter(d=>!d[3]).length,defs.length,L('dari seluruh kolom','of all fields'),'forms'],
      [L('Belum lengkap','Incomplete'),n-ready,n,L('perlu dilengkapi','need review'),'alert-triangle']]}),
    h(Panel,{flat:true},h(DataTable,{title:label,rows,bulk:batch({label:title,apply:remove}),heads:[...defs.map(x=>x[1]),'Aksi']})));
}
export { Records,editRecord };
