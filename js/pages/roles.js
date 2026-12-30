import { navigate } from '../router.js';
import { Summary } from '../components/list-tools.js';
import { AddRole,RoleDirectory,RoleStats } from '../components/custom-roles.js';
import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel,ActionButton,IconButton } from '../components/ui.js';
import { Check,DataTable } from '../components/table.js';
import { Portrait } from '../components/team.js';
import { PageHeader } from '../components/page-header.js';
import { confirmAction } from '../components/confirm.js';
import { localEO,langEO as L } from '../i18n/language.js';
import { grants,rolePages,actionsByPage,allowed,rightsByPage,isSuper } from '../core/access.js';
import { state,currentEvent } from '../core/state.js';
import { logAction } from '../core/actions.js';
import { people,identity } from '../core/directory.js';
import { labels,pageLabel } from '../components/permission-labels.js';
import { Users } from './users.js';

const builtins=['Super Admin','Admin Event','Staff','Admin Booth'];
const groups=[
  ['Event',['workspace','edit','micro','participants','packages','custom','staff','customroles','boothaccess']],
  ['Operations',['attendance','check','reports','logs','stock','allocate','evaluation','winners']],
  ['Booth',['booths','eval','mybooth','queue','games','bstock','history','manual','redeem']],
  ['Quiz & Prizes',['quiz','session','draw','bquiz','bsession']]
];
function Editor({role,local,locked,limit}){
  const [name,setName]=De.useState(role?.name || '');
  const [search,filter]=De.useState(''),[error,warn]=De.useState('');
  const pages=rolePages(role || {name:''});
  const tabs=groups.filter(([,keys])=>keys.some(key=>pages.includes(key)));
  const [group,choose]=De.useState(tabs[0][0]);
  const [matrix,set]=De.useState(()=>Object.fromEntries(pages.map(key=>[key,grants(role,key)])));
  const rows=(limit|| (search.trim()?pages:tabs.find(([id])=>id===group)[1]))
    .filter(k=>pages.includes(k)&&pageLabel(k).toLowerCase().includes(search.trim().toLowerCase()));
  const actions=Object.keys(labels()).filter(action=>action==='view'||rows.some(k=>actionsByPage[k].includes(action)));
  const supported=k=>['view',...actionsByPage[k]].filter(action=>isSuper()||allowed(action,k));
  function check(keys,action,label){
    const cells=keys.flatMap(k=>supported(k).filter(a=>!action||a===action).map(a=>[k,a]));
    const checked=cells.filter(([k,a])=>matrix[k].includes(a)).length;
    if(!cells.length)return '—';
    return h(Check,{label,disabled:locked,checked:checked===cells.length,mixed:checked>0&&checked<cells.length,
      onChange:on=>{
        const next={...matrix};
        for(const [k,a] of cells){
          const values=new Set(next[k]);
          if(on){values.add('view');values.add(a)}
          else if(a==='view')values.clear();
          else values.delete(a);
          next[k]=[...values];
        }
        set(next);
      }});
  }
  function save(e){
    e.preventDefault();
    if(locked||!allowed(role?'edit':'create'))return;
    const title=name.trim();
    const all=[...state.data.roles,...state.data.events.flatMap(event=>event.roles)];
    if(!title||all.some(r=>r!==role&&r.name.toLowerCase()===title.toLowerCase()&&title!==role?.name))
      return warn(L('Pilih nama peran yang unik.','Choose a unique role name.'));
    const values={name:title,grants:matrix,rights:[...new Set(pages.filter(k=>matrix[k].includes('view')).map(k=>rightsByPage[k]).filter(Boolean))]};
    const detail=pages.flatMap(k=>{
      const old=grants(role,k);
      return Object.keys(labels()).filter(a=>old.includes(a)!==matrix[k].includes(a))
        .map(a=>pageLabel(k)+' '+(matrix[k].includes(a)?'+':'−')+labels()[a]);
    });
    if(role){
      if(role.name!==title){
        const roster=local?currentEvent().staff:[...state.data.users,...state.data.events.flatMap(e=>e.staff)];
        for(const p of roster.filter(p=>p.role===role.name)){
          const id=identity(p);
          p.role=title;
          if(state.data.localAccounts?.[id]){
            state.data.localAccounts[identity(p)]=state.data.localAccounts[id];
            delete state.data.localAccounts[id];
          }
        }
      }
      Object.assign(role,values);
    }else (local?currentEvent():state.data).roles.push(values);
    state.closeDialog();
    logAction((role?L('Ubah peran','Edit role'):L('Tambah peran','Create role'))+' · '+title,{detail:detail.join(' · ') || title});
  }
  return h('form',{className:'permission-form',onSubmit:save},
    h('label',null,L('Nama peran','Role name'),h('input',{value:name,required:true,maxLength:60,disabled:locked||builtins.includes(role?.name),onChange:e=>setName(e.target.value)})),
    h('div',{className:'row'},h('h3',null,L('Izin per menu','Menu permissions')),
      h('input',{type:'search',value:search,placeholder:L('Cari menu…','Search menus…'),onChange:e=>filter(e.target.value)})),
    !limit&&!search.trim() && h('div',{className:'permission-tabs'},tabs.map(([id])=>h('button',{key:id,type:'button','aria-pressed':group===id,onClick:()=>choose(id)},({'Operations':L('Operasional','Operations'),'Quiz & Prizes':L('Kuis & hadiah','Quiz & Prizes')})[id] || localEO(id)))),
    h('div',{className:'permission-scroll'},h('table',{className:'permission-grid'},
      h('thead',null,h('tr',null,h('th',null,check(rows,null,L('Pilih semua menu yang tampil','Select displayed menus')),' Menu'),
        actions.map(a=>h('th',{key:a},h('label',null,check(rows,a,labels()[a]+' · '+L('Semua','All')),labels()[a]))))),
      h('tbody',null,rows.map(k=>h('tr',{key:k},h('td',null,h('label',null,check([k],null,pageLabel(k)+' · '+L('Semua','All')),pageLabel(k))),
        actions.map(a=>h('td',{key:a,'data-action':a,'data-menu':k},check([k],a,pageLabel(k)+' · '+labels()[a])))))))),
    !rows.length && h('p',null,L('Tidak ada menu yang cocok.','No matching menus.')),
    h('small',null,role?.name==='Super Admin'?L('Super Admin memiliki akses penuh dan tidak bisa dibatasi.','Super Admin has permanent full access.'):
      L('Aksi otomatis mengaktifkan Lihat. Proses mencakup tindakan operasional seperti check-in, alokasi, dan penyerahan hadiah.','Actions enable View. Process covers operations like check-in, allocation and prize delivery.')),
    error&&h('p',{role:'alert'},error),
    h('div',{className:'actions'},!locked&&h(ActionButton,{type:'submit'},L('Simpan izin','Save permissions')),
      h(ActionButton,{v:'tonal',c:'secondary',on:state.closeDialog},locked?L('Tutup','Close'):L('Batal','Cancel'))));
}

export function Roles(){
  const local=state.page==='customroles',matrix=state.page==='permissions';
  const source=local?currentEvent():state.data;
  const [page,setPage]=De.useState(0);
  const [overview,setOverview]=De.useState('list');
  const [focus,setFocus]=De.useState('');
  const [tab,change]=De.useState('roles');
  const roster=local?source.staff:people();
  const roles=source.roles,limit=5;
  const index=Math.min(page,Math.max(0,Math.ceil(roles.length/limit)-1));
  function open(role,limit){
    const locked=role?.name==='Super Admin'||!allowed(role?'edit':'create');
    state.openDialog(locked?L('Detail izin','Permission details'):role?L('Ubah peran','Edit role'):L('Tambah peran','Add role'),
      h(Editor,{role,local,locked,limit}),'md');
  }
  function remove(role){
    confirmAction(L('Hapus peran?','Delete role?'),role.name,()=>{
      if(builtins.includes(role.name)||!allowed('delete')||roster.some(p=>p.role===role.name))return;
      roles.splice(roles.indexOf(role),1);
      logAction(L('Peran dihapus','Role deleted'),{detail:role.name});
    });
  }
  const cards=roles.slice(index*limit,(index+1)*limit).map(role=>{
    const members=roster.filter(p=>p.role===role.name);
    const locked=role.name==='Super Admin'||!allowed('edit');
    return h(Panel,{key:role.name,cls:'role-tint'},h('div',{className:'row'},
      h('span',null,members.length,L(' pengguna',' users'),h('small',{className:'info-text'},' ('+Math.round(100*members.length/(roster.length||1))+'%)')),
      h('div',{className:'team-stack'},members.slice(0,4).map((person,i)=>h(Portrait,{person,index:i,key:i})),members.length>4&&h('span',{className:'team-face'},'+'+(members.length-4)))),
      h('h2',null,role.name),h('div',{className:'row'},
        h('button',{className:'link-button',onClick:()=>open(role)},locked?L('Lihat izin','View permissions'):L('Ubah peran','Edit role')),
        !local && members.length>0 && h(IconButton,{n:'users',t:L('Lihat pengguna','View users'),on:()=>{setFocus(role.name);change('users')}}),
        !builtins.includes(role.name) && !members.length && allowed('delete') && h(IconButton,{n:'trash',t:L('Hapus','Delete'),on:()=>remove(role)})));
  });
  return h('div',{className:'directory role-directory'},
    local?h(PageHeader,{}):h('div',{className:'row'},h('h2',null,matrix?L('Izin per menu','Menu permissions'):L('Peran pengguna','User roles')),
      h(ActionButton,{v:'tonal',i:matrix?'users':'lock',on:()=>navigate(matrix?'roles':'permissions')},matrix?L('Daftar peran','Roles'):L('Izin per menu','Permissions'))),
    tab==='users'?h('div',{className:'stack'},h(ActionButton,{v:'text',on:()=>change('roles')},L('Kembali','Back')),h(Users,{embedded:true,initialRole:focus})):h(De.Fragment,null,
      local&&h(RoleStats),
      !matrix&&h('div',{className:'role-cards'},cards,allowed('create')&&h(AddRole,{on:()=>open()})),
      !matrix&&roles.length>limit && h('div',{className:'actions'},h(IconButton,{n:'arrow-left',disabled:!index,on:()=>setPage(index-1)}),
        index+1,' / ',Math.ceil(roles.length/limit),h(IconButton,{n:'arrow-right',disabled:(index+1)*limit>=roles.length,on:()=>setPage(index+1)})),
      local&&h('div',{className:'permission-tabs'},[['list',L('Daftar peran','Role list')],['matrix',L('Izin per menu','Menu permissions')]].map(([id,title])=>
        h('button',{key:id,'aria-pressed':id===overview,onClick:()=>setOverview(id)},title))),
      local&&overview==='list'?h(RoleDirectory,{open,remove}):(matrix||local)?h(Panel,{flat:true},h(DataTable,{title:L('Izin','Permissions'),
        bulk:rows=>h(ActionButton,{i:'lock',on:()=>state.openDialog(L('Pilih peran','Choose role'),
          h('div',{className:'stack'},roles.map(role=>{
            const keys=rows.map(x=>x.record).filter(k=>rolePages(role).includes(k));
            return h(ActionButton,{key:role.name,disabled:!keys.length,v:'tonal',on:()=>open(role,keys)},role.name+' · '+keys.length+' / '+rows.length);
          })))},L('Atur izin pilihan','Review selected permissions')),heads:['Menu',L('Peran dengan akses','Roles with access'),L('Aksi tersedia','Available actions')],
        rows:Object.keys(actionsByPage).filter(k=>!local||rolePages({name:''}).includes(k)).map(k=>{
          const list=roles.filter(r=>grants(r,k).includes('view'));
          const actions=['view',...actionsByPage[k]].map(a=>labels()[a]).join(', ');
          return {record:k,raw:[pageLabel(k),list.map(r=>r.name).join(', '),actions],ui:[pageLabel(k),
            h('div',{className:'role-tags'},list.map(r=>h('button',{key:r.name,onClick:()=>open(r)},r.name))),actions]};
        })})):null));
}
