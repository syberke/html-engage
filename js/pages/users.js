import { InputField } from '../components/input.js';
import { navigate } from "../router.js";
import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel,IconButton,ActionButton,StatusChip,icon } from '../components/ui.js';
import { Portrait } from '../components/team.js';
import { DataTable } from '../components/table.js';
import { Filters,Stats } from '../components/list-tools.js';
import { AccountTabs,FormActions } from '../components/account-tabs.js';
import { confirmAction } from '../components/confirm.js';
import { localEO,langEO as L } from '../i18n/language.js';
import { state } from '../core/state.js';
import { changes,logAction } from '../core/actions.js';
import { people,identity,assignments,applyPerson } from '../core/directory.js';
import { grants,rolePages } from '../core/access.js';
import { labels,pageLabel } from '../components/permission-labels.js';

const status=p=>p.suspended?L('Nonaktif','Inactive'):L('Aktif','Active');
const scope=p=>p.role==='Super Admin'||p.scope==='Semua event'?L('Semua acara','All events'):
  p.scope || assignments(p).length+L(' acara',' events');
const badge=p=>h(StatusChip,{c:p.suspended?'secondary':'success'},status(p));
const isOwner=p=>p===state.data.users[0];
const glyph=p=>({'Admin Event':'calendar-event','Super Admin':'shield-check','Admin Booth':'building-store'})[p.role] || 'user';
function avatar(p,index=0){
  return h(Portrait,{person:isOwner(p)?{...p,avatarUrl:p.avatarUrl || '/assets/avatar.png'}:p,index});
}
function toggle(person){
  if(isOwner(person))return;
  const text=person.suspended?L('Aktifkan akun','Activate account'):L('Nonaktifkan akun','Deactivate account');
  confirmAction(text,person.name+' · '+person.email,()=>{
    applyPerson(person,{...person,suspended:!person.suspended});
    logAction(text,{profile:person,detail:person.name});
  });
}

function UserForm({person}){
  const global=!person || state.data.users.includes(person);
  const [draft,set]=De.useState(()=>({name:'',email:'',phone:'',organization:'',role:'Staff',scope:person?.scope ?? (person?undefined:'Semua event'),...person}));
  const [error,warn]=De.useState('');
  const fields=[
    ['name',L('Nama lengkap','Full name')],['email','Email'],['phone',L('Telepon','Phone')],
    ['organization',L('Organisasi','Organization')],
    ['role',L('Peran','Role'),state.data.roles.filter(r=>r.name!=='Super Admin').map(r=>r.name)],
    ['scope',L('Cakupan acara','Event scope'),['Semua event',...state.data.events.filter(e=>e.status!=='Archived').map(e=>e.name)]]
  ];
  function save(e){
    e.preventDefault();
    const values={...draft,name:draft.name.trim(),email:draft.email.trim().toLowerCase()};
    if(!values.name)return warn(L('Nama wajib diisi.','Name is required.'));
    if(people().some(p=>p!==person && p.email.toLowerCase()===values.email && (!person || person.email!==values.email || p.role===values.role)) ||
      state.data.accounts.some(p=>p.email.toLowerCase()===values.email))return warn(L('Email sudah digunakan.','Email already in use.'));
    const detail=changes(person || {},values,fields);
    applyPerson(person,values);
    if(isOwner(person))state.userName=values.name;
    state.closeDialog();
    logAction(person?L('Pengguna diperbarui','User updated'):L('Pengguna ditambahkan','User added'),{profile:values,detail:detail || values.name});
  }
  if(!person)return h('form',{className:'account-form new-user',onSubmit:save},
    fields.map(([key,label,items])=>h(InputField,{key,l:label,n:key,v:draft[key],items,
      type:key==='email'?'email':key==='phone'?'tel':'text',required:!['phone','organization'].includes(key),
      inputProps:{maxLength:150},on:value=>set({...draft,[key]:value})})),
    error&&h('p',{role:'alert'},error),
    h('div',{className:'actions'},h(ActionButton,{type:'submit'},L('Tambah pengguna','Add user')),
      h(ActionButton,{type:'button',c:'secondary',v:'tonal',on:state.closeDialog},L('Batal','Cancel'))));
  return h('form',{className:'account-form',onSubmit:save},
    h('div',{className:'account-fields'},fields.map(([k,label,opts])=>{
      const props={name:k,value:draft[k]??'',required:!(k==='scope' && person && !person.scope) && !['phone','organization'].includes(k),maxLength:150,
        onChange:e=>set({...draft,[k]:e.target.value})};
      return h('label',{key:k},label,opts ? !global || isOwner(person)?h('input',{readOnly:true,value:k==='role'?person.role:scope(person)}):
        h('select',props,...Array.from(new Set([...opts,...(draft[k]?[draft[k]]:[])])).map(x=>h('option',{value:x,key:x},localEO(x))),
          !draft[k] && h('option',{value:''},L('Sesuai penugasan','As assigned'))):
        h('input',{...props,type:k==='email'?'email':k==='phone'?'tel':'text'}));
    })),!global && h('small',null,L('Peran dan cakupan dikelola di penugasan acara.','Manage role and scope in event assignments.')),
    error && h('p',{role:'alert'},error),h(FormActions,{reset:state.closeDialog}));
}

function edit(person){
  state.openDialog(person?L('Ubah pengguna','Edit user'):L('Tambah pengguna','Add user'),h(UserForm,{person}),person?'sm':'drawer');
}

function UserDetail({person}){
  const [tab,select]=De.useState('events');
  const events=assignments(person);
  const role=state.data.roles.find(r=>r.name===person.role) || events[0]?.roles.find(r=>r.name===person.role);
  const pages=role?rolePages(role).filter(page=>grants(role,page).includes('view')):[];
  return h('div',{className:'user-detail'},
    h('div',{className:'user-summary'},avatar(person),h('h2',null,person.name),badge(person),
      h('dl',null,[[L('Peran','Role'),person.role],['Email',person.email],[L('Telepon','Phone'),person.phone],
        [L('Organisasi','Organization'),person.organization],[L('Cakupan','Scope'),scope(person)]].map(([k,v])=>
        h('div',{key:k},h('dt',null,k),h('dd',null,v||'—')))),
      h('div',{className:'actions'},h(ActionButton,{on:()=>edit(person)},L('Ubah','Edit')),
        !isOwner(person) && h(ActionButton,{v:'tonal',c:person.suspended?'success':'error',on:()=>toggle(person)},person.suspended?L('Aktifkan','Activate'):L('Nonaktifkan','Suspend')))),
    h('div',{className:'detail-panel'},
      h(AccountTabs,{items:[['events','calendar-event',L('Acara','Events')],['rights','lock',L('Izin','Permissions')]],current:tab,select}),
      tab==='events'?h(DataTable,{heads:[L('Acara','Event'),'Status'],searchable:false,rows:events.map(e=>({
        raw:[e.name,e.status],ui:[e.status==='Archived'?e.name:h('button',{className:'link-button',onClick:()=>navigate('workspace',e.id)},e.name),localEO(e.status)]}))}):
      isOwner(person)?h('p',null,L('Akses penuh ke seluruh menu dan aksi.','Full access to every menu and action.')):
        h(DataTable,{heads:['Menu',L('Izin','Permissions')],searchable:false,rows:pages.map(key=>{
          const raw=[pageLabel(key),grants(role,key).map(a=>labels()[a]).join(', ')];
          return {raw,ui:raw};
        })})));
}

export function showUser(person){
  state.openDialog(L('Detail pengguna','User details'),h(UserDetail,{person}),'md');
}

export function Users({initialRole='',embedded=false}){
  const [role,setRole]=De.useState(initialRole),[event,setEvent]=De.useState(''),[active,setActive]=De.useState('');
  const all=people(), enabled=all.filter(p=>!p.suspended).length;
  const fields=[[L('Semua peran','All roles'),role,setRole,[...new Set(all.map(p=>p.role))]],
    [L('Semua acara','All events'),event,setEvent,state.data.events.map(e=>[String(e.id),e.name])],
    [L('Semua status','All statuses'),active,setActive,[['yes',L('Aktif','Active')],['no',L('Nonaktif','Inactive')]]]];
  const filtered=all.filter(p=>(!role||p.role===role)&&(!event||assignments(p).some(e=>String(e.id)===event))&&
    (!active||(active==='no')===!!p.suspended));
  const rows=filtered.map((p,i)=>({key:identity(p),person:p,
    raw:[p.name+' · '+p.email,p.role,scope(p),p.phone || '—',status(p),''],
    ui:[h('button',{className:'user-cell',onClick:()=>showUser(p)},avatar(p,i),h('span',null,h('strong',null,p.name),h('small',null,p.email))),
      h('span',{className:'role-cell'},icon(glyph(p)),p.role),scope(p),p.phone||'—',badge(p),
      h('div',{className:'row-tools'},h(IconButton,{n:'eye',t:L('Detail pengguna','User details'),on:()=>showUser(p)}),
        h(IconButton,{n:'edit',t:L('Ubah','Edit'),on:()=>edit(p)}),
        !isOwner(p)&&h(IconButton,{n:p.suspended?'user-check':'cancel',t:p.suspended?L('Aktifkan','Activate'):L('Nonaktifkan','Suspend'),on:()=>toggle(p)}))]}));
  return h('div',{className:'directory'},
    !embedded && h(Stats,{totals:[all.length,all.length,all.length,all.length],items:[
      [L('Total pengguna','Total users'),all.length,L('Seluruh akun admin dan staf','Admin and staff accounts'),'users','#7367f0'],
      [L('Pengguna aktif','Active users'),enabled,L('Memiliki akses','Access enabled'),'user-check','#28c76f'],
      [L('Administrator','Administrators'),all.filter(p=>p.role.includes('Admin')).length,L('Platform, acara, dan stan','Platform, event and booth'),'shield-check','#00bad1'],
      [L('Nonaktif','Inactive'),all.length-enabled,L('Akses ditangguhkan','Access suspended'),'lock','#ff4c51']
    ]}),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),
      h(DataTable,{title:L('Pengguna','Users'),extraSearch:[role,event,active],rows,
        controls:h(ActionButton,{i:'plus',on:()=>edit()},L('Tambah pengguna','Add user')),
        heads:[L('Pengguna','User'),L('Peran','Role'),L('Cakupan','Scope'),L('Telepon','Phone'),'Status',L('Aksi','Actions')]})));
}
