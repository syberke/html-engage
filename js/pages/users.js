import {compare,permissionSummary} from '../components/insights.js';
import { activityList,when,attachment } from '../components/activity.js';
import { saveData } from '../data/storage.js';
import { readImage } from '../data/demo.js';
import { statusColor,formatDate } from '../core/format.js';
import { coverImage } from '../core/state.js';
import { IconTile } from '../components/ui.js';
import { batch } from '../components/bulk.js';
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
    if(person)showUser(person);
    logAction(person?L('Pengguna diperbarui','User updated'):L('Pengguna ditambahkan','User added'),{profile:values,detail:detail || values.name});
  }
  if(!person)return h('form',{className:'account-form new-user',onSubmit:save},
    fields.map(([key,label,items])=>h(InputField,{key,l:label,n:key,v:draft[key],items,
      type:key==='email'?'email':key==='phone'?'tel':'text',required:!['phone','organization'].includes(key),
      inputProps:{maxLength:150},on:value=>set({...draft,[key]:value})})),
    error&&h('p',{role:'alert'},error),
    h('div',{className:'actions'},h(ActionButton,{type:'submit'},L('Tambah pengguna','Add user')),
      h(ActionButton,{type:'button',c:'secondary',v:'tonal',on:state.closeDialog},L('Batal','Cancel'))));
  const saveFields=fields.map(([key,label,items])=>{
    const fixed=items&&(!global||isOwner(person));
    const opts=items&&!fixed?[...new Set([...items,...(draft[key]?[draft[key]]:[])])].map(id=>({id,name:localEO(id)})):undefined;
    if(key==='scope'&&opts&&!person.scope)opts.unshift({id:'',name:L('Sesuai penugasan','As assigned')});
    return h(InputField,{key,l:label,n:key,items:opts,v:fixed&&key==='scope'?scope(person):draft[key]??'',
      required:!['phone','organization','scope'].includes(key),inputProps:{readOnly:!!fixed,maxLength:150},
      type:key==='email'?'email':key==='phone'?'tel':'text',on:fixed?undefined:value=>set({...draft,[key]:value}),
      ...(opts&&key==='scope'?{SelectProps:{displayEmpty:true},InputLabelProps:{shrink:true}}:{})});
  });
  async function photo(e){
    const file=e.target.files[0];
    if(!file)return;
    if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>1024*1024)return warn(L('Pilih PNG, JPG, atau WebP hingga 1 MB.','Choose a PNG, JPG or WebP up to 1 MB.'));
    set({...draft,avatarUrl:await readImage(file)});
    warn('');
  }
  return h(Panel,null,h('form',{className:'account-form',onSubmit:save},
    h('div',{className:'photo-editor'},avatar(draft),h('div',null,
      h('div',{className:'actions'},h(ActionButton,{component:'label',i:'upload'},L('Unggah foto','Upload photo'),
        h('input',{type:'file',hidden:true,accept:'image/png,image/jpeg,image/webp',onChange:photo})),
        h(ActionButton,{v:'tonal',type:'button',c:'secondary',on:()=>set({...draft,avatarUrl:person.avatarUrl})},L('Atur ulang','Reset'))),
      h('p',null,'JPG, PNG, WebP · 1 MB'))),
    h('h2',null,L('Informasi pengguna','User information')),h('div',{className:'edit-fields'},saveFields.slice(0,4)),
    h('h2',null,L('Peran & akses','Role & access')),h('div',{className:'edit-fields'},saveFields.slice(4)),
    !global&&h('small',null,L('Kelola peran dan cakupan melalui penugasan acara.','Manage role and scope in event assignments.')),
    error&&h('p',{role:'alert'},error),h(FormActions,{reset:()=>showUser(person)})));
}

function userPage(person,mode){
  if(!person.directoryId){person.directoryId=crypto.randomUUID();saveData()}
  navigate('users',state.eventId,mode+'-'+person.directoryId);
}
function edit(person){
  if(person)return userPage(person,'edit');
  state.openDialog(L('Tambah pengguna','Add user'),h(UserForm,{}),'drawer');
}
export function showUser(person){userPage(person,'view')}

function UserDetail({person,editing}){
  const [tab,select]=De.useState(editing?'edit':'account');
  const events=assignments(person);
  const role=state.data.roles.find(r=>r.name===person.role)||events[0]?.roles.find(r=>r.name===person.role);
  const pages=role?rolePages(role).filter(page=>grants(role,page).includes('view')):[];
  const feed=activityList().filter(a=>a.actor===person.name||a.profile?.email===person.email);
  const tabs=[['account','user',L('Akun','Account')],['rights','lock',L('Izin','Permissions')],
    ['timeline','timeline',L('Aktivitas','Activity')],['edit','edit',L('Ubah profil','Edit profile')]];
  const info=[['Email',person.email],[L('Status','Status'),badge(person)],[L('Telepon','Phone'),person.phone],
    [L('Organisasi','Organization'),person.organization],[L('Cakupan','Scope'),scope(person)]];
  function timeline(limit){
    return h(Panel,null,h('h2',null,L('Aktivitas pengguna','User activity')),
      !feed.length?h('p',{className:'empty-data'},L('Belum ada aktivitas tercatat.','No activity recorded.')):
      h('ol',{className:'activity-feed'},feed.slice(0,limit).map(a=>h('li',{key:a.id},
        h('div',null,h('strong',null,localEO(a.message)),h('time',null,when(a))),
        h('p',null,a.detail),attachment(a)))),
      feed.length>limit&&h('button',{className:'link-button',onClick:()=>select('timeline')},L('Lihat semua','View all')));
  }
  const rows=events.map(e=>{
    const ratio=Math.round(e.count*100/(e.capacity||1));
    return {key:e.id,raw:[e.name,formatDate(e.startAtUtc),ratio+'%',e.status],
      ui:[h('button',{className:'user-cell',disabled:e.status==='Archived',onClick:()=>navigate('workspace',e.id)},
        h('img',{className:'thumb',src:coverImage(e),alt:''}),h('span',null,h('strong',null,e.name),h('small',null,e.location))),
        formatDate(e.startAtUtc),h('div',{className:'package-meter'},ratio+'%',h('progress',{value:ratio,max:100})),
        h(StatusChip,{c:statusColor(e.status)},localEO(e.status))]};
  });
  const tabBody=tab==='edit'?h(UserForm,{person}):tab==='rights'?
    h(Panel,{flat:true},h('h2',{className:'pad'},L('Hak akses','Access rights'),' · ',person.role),
      isOwner(person)?h('p',{className:'pad'},L('Akses penuh ke seluruh menu dan aksi.','Full access to all menus and actions.')):
      h(DataTable,{heads:['Menu',L('Izin','Permissions')],title:L('Izin','Permissions'),bulk:permissionSummary(),rows:pages.map(key=>{
        const actions=grants(role,key).map(a=>labels()[a]);
        return {raw:[pageLabel(key),actions.join(', ')],ui:[h('strong',null,pageLabel(key)),
          h('div',{className:'role-tags'},actions.map((value,i)=>h(StatusChip,{key:i,c:i?'info':'primary'},value)))]};
      })})):
    tab==='timeline'?timeline(feed.length):h(De.Fragment,null,
      h(Panel,{flat:true},h('h2',{className:'pad'},L('Acara yang dikelola','Assigned events')),
        h(DataTable,{rows,bulk:compare(L('Kuota terisi','Capacity used'),rs=>rs.map(({raw})=>[raw[0],parseFloat(raw[2])]),'%'),title:L('Acara','Events'),heads:[L('Acara','Event'),L('Tanggal','Date'),L('Kuota','Capacity'),'Status'],init:5})),timeline(3));
  return h('div',{className:'directory user-view'},
    h('div',{className:'flex'},h('button',{className:'link-button',onClick:()=>navigate('users')},icon('arrow-left'),L(' Pengguna',' Users')),
      icon('chevron-right'),h('span',null,person.name)),
    h('div',{className:'profile-columns'},
      h('div',null,h(Panel,{cls:'profile-panel'},h('div',{className:'id-picture'},avatar(person),h('h2',null,person.name),
        h(StatusChip,{c:'primary'},person.role)),
        h('div',{className:'profile-numbers'},[[events.length,'calendar-event',L('Acara','Events')],[pages.length,'shield-check',L('Menu','Menus')]].map(([num,i,label])=>
          h('div',{className:'flex',key:i},h(IconTile,{i}),h('div',null,h('h2',null,num),h('small',null,label))))),
        h('h2',null,L('Detail','Details')),h('dl',null,info.map(([k,val])=>h('div',{key:k},h('dt',null,k),h('dd',null,val||'—')))),
        h('div',{className:'actions'},h(ActionButton,{i:editing?'user':'edit',on:()=>editing?showUser(person):edit(person)},editing?L('Lihat profil','View profile'):L('Ubah','Edit')),
          !isOwner(person)&&h(ActionButton,{v:'tonal',c:person.suspended?'success':'error',on:()=>toggle(person)},person.suspended?L('Aktifkan','Activate'):L('Nonaktifkan','Suspend'))))),
      h('div',null,h(AccountTabs,{items:tabs,current:tab,select:key=>{
        if(key==='edit')edit(person);
        else if(editing&&key==='account')showUser(person);
        else select(key);
      }}),tabBody)));
}

export function Users({initialRole='',embedded=false}){
  const [role,setRole]=De.useState(initialRole),[event,setEvent]=De.useState(''),[active,setActive]=De.useState('');
  const all=people(), enabled=all.filter(p=>!p.suspended).length;
  const person=!embedded&&all.find(p=>p.directoryId&&['view-'+p.directoryId,'edit-'+p.directoryId].includes(state.section));
  if(person)return h(UserDetail,{person,editing:state.section.startsWith('edit-')});
  const fields=[[L('Semua peran','All roles'),role,setRole,[...new Set(all.map(p=>p.role))]],
    [L('Semua acara','All events'),event,setEvent,state.data.events.map(e=>[String(e.id),e.name])],
    [L('Semua status','All statuses'),active,setActive,[['yes',L('Aktif','Active')],['no',L('Nonaktif','Inactive')]]]];
  const filtered=all.filter(p=>(!role||p.role===role)&&(!event||assignments(p).some(e=>String(e.id)===event))&&
    (!active||(active==='no')===!!p.suspended));
  const rows=filtered.map((p,i)=>({key:identity(p),person:p,record:p,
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
        bulk:(chosen,clear)=>[false,true].map(suspended=>h(De.Fragment,{key:String(suspended)},batch({
          action:'edit',label:suspended?L('Nonaktifkan','Suspend'):L('Aktifkan','Activate'),color:suspended?'error':'success',
          glyph:suspended?'cancel':'user-check',eligible:p=>!isOwner(p)&&!!p.suspended!==suspended,
          apply:list=>list.forEach(p=>applyPerson(p,{...p,suspended}))})(chosen,clear))),
        controls:h(ActionButton,{i:'plus',on:()=>edit()},L('Tambah pengguna','Add user')),
        heads:[L('Pengguna','User'),L('Peran','Role'),L('Cakupan','Scope'),L('Telepon','Phone'),'Status',L('Aksi','Actions')]})));
}
