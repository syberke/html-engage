import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { AccountTabs, FormActions } from '../components/account-tabs.js';
import { Panel, ActionButton, icon } from '../components/ui.js';
import { Switch } from '../components/controls.js';
import { Portrait } from '../components/team.js';
import { isSuper, operator } from '../core/access.js';
import { state } from '../core/state.js';
import { changes, logAction } from '../core/actions.js';
import { langEO as L } from '../i18n/language.js';
import { navigate } from '../router.js';
import { LegalEO } from './legal.js';
import { Smtp } from './smtp.js';

function AccountDetails() {
  const user=operator();
  const [draft,set]=De.useState({...user});
  const [busy,working]=De.useState(false);
  const update=(k,v)=>set(prev=>({...prev,[k]:v}));
  const fields=[['name',L('Nama lengkap','Full name')],['email','Email','email'],
    ['organization',L('Organisasi','Organization')],['phone',L('Nomor telepon','Phone number'),'tel'],
    ['address',L('Alamat','Address')],['city',L('Kota','City')],['province',L('Provinsi','Province')],
    ['postcode',L('Kode pos','Postal code')]];
  async function upload(e) {
    const file=e.target.files[0];
    e.target.value='';
    if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>2*1024*1024)
      return state.notify(L('Pilih JPG, PNG, atau WebP hingga 2 MB.','Choose a JPG, PNG or WebP up to 2 MB.'),'warning');
    working(true);
    try {
      const image=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=320;
      const n=Math.min(image.width,image.height);
      canvas.getContext('2d').drawImage(image,(image.width-n)/2,(image.height-n)/2,n,n,0,0,320,320);
      image.close();
      update('avatarUrl',canvas.toDataURL('image/webp',.9));
    } catch { state.notify(L('Gambar tidak dapat dibuka.','Cannot open image.'),'warning'); }
    finally { working(false); }
  }
  function save(e) {
    e.preventDefault();
    if (busy) return;
    const values=Object.fromEntries(fields.map(([k])=>[k,(draft[k] || '').toString().trim()]));
    if (!values.name) return state.notify(L('Isi nama lengkap.','Enter your full name.'),'warning');
    if (!isSuper()) values.email=user.email;
    if ([...state.data.users,...state.data.accounts].some(p=>p!==user && p.email?.toLowerCase()===values.email.toLowerCase() && p.email!==user.email))
      return state.notify(L('Email telah dipakai.','Email is already in use.'),'warning');
    const detail=[changes(user,values,fields.slice(0,3)),...fields.slice(3).filter(([k])=>(user[k] || '')!==values[k]).map(([,label])=>label),
      user.avatarUrl!==draft.avatarUrl && L('Foto profil','Profile photo')].filter(Boolean).join(' · ');
    const people=[...state.data.users,...state.data.events.flatMap(e=>e.staff)]
      .filter(p=>p.email===user.email && p.role===user.role);
    for (const person of new Set([user,...people])) Object.assign(person,values,{avatarUrl:draft.avatarUrl});
    state.userName=user.name;
    logAction(L('Profil disimpan','Profile saved'),{detail:detail || user.name,profile:user,eventId:null});
  }
  return h(Panel,null,h('form',{className:'account-form',onSubmit:save},
    h('div',{className:'photo-editor'},
      draft.avatarUrl || isSuper() ? h('img',{alt:'',src:draft.avatarUrl || '/assets/avatar.png'}) : h(Portrait,{person:{...draft,avatarUrl:draft.avatarUrl || undefined,email:null},index:1}),
      h('div',null,h('div',{className:'actions'},
        h(ActionButton,{component:'label',disabled:busy,role:undefined},L('Unggah foto baru','Upload new photo'),
          h('input',{type:'file',hidden:true,accept:'image/png,image/jpeg,image/webp',onChange:upload})),
        h(ActionButton,{type:'button',v:'tonal',c:'secondary',disabled:busy,on:()=>update('avatarUrl','')},L('Atur ulang','Reset'))),
        h('p',null,L('JPG, PNG, atau WebP hingga 2 MB.','JPG, PNG or WebP up to 2 MB.')))),
    h('div',{className:'account-fields'},fields.map(([key,label,type])=>h('label',{key},label,
      h('input',{type:type || 'text',name:key,value:draft[key] ?? '',readOnly:key==='email'&&!isSuper(),
        required:['name','email'].includes(key),maxLength:160,onChange:e=>update(key,e.target.value)})))),
    h(FormActions,{busy,reset:()=>set({...user})})));
}

function Preferences() {
  const user=operator();
  const options=[['quiet',L('Pesan konfirmasi','Confirmation messages'),L('Tampilkan toast setelah perubahan disimpan.','Show a toast after saving changes.')]];
  if (isSuper()) options.unshift(['mute',L('Notifikasi baru','New notifications'),L('Tampilkan indikator pada lonceng.','Show the unread badge on the bell.')]);
  return h(Panel,null,h('h2',null,L('Preferensi notifikasi','Notification preferences')),
    options.map(([key,label,description])=>h('label',{key,className:'account-row'},icon(key==='mute'?'bell':'message'),
      h('span',null,h('strong',null,label),h('small',null,description)),
      h(Switch,{checked:!(key==='mute'?state.data.mute:user[key]),onChange:(_,on)=>{
        user[key]=!on;
        if(key==='mute') state.data.mute=!on;
        logAction(L('Preferensi disimpan','Preferences saved'),{detail:label+' · '+(on?'On':'Off'),eventId:null});
      }}))));
}

export function Settings() {
  const [tab,select]=De.useState(state.page);
  const tabs=[['settings','user',L('Akun','Account')],['preferences','bell',L('Notifikasi','Notifications')]];
  if (isSuper()) tabs.push(['legal','shield-check',L('Hukum & privasi','Legal & privacy')],['smtp','mail','SMTP']);
  return h('div',{className:'account-view'},
    h(AccountTabs,{items:tabs,current:tab,select:key=>{
      if (key==='preferences' || key===state.page) select(key);
      else navigate(key);
    }}),
    tab==='settings'?h(AccountDetails):tab==='preferences'?h(Preferences):tab==='smtp'?h(Smtp):h(LegalEO));
}
