import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { AccountTabs } from '../components/account-tabs.js';
import { Panel, ActionButton, icon } from '../components/ui.js';
import { Portrait } from '../components/team.js';
import { ActivityFeed } from '../components/activity.js';
import { assignedEvents, operator, roleName, isSuper, isManager } from '../core/access.js';
import { state, coverImage, eventStatus } from '../core/state.js';
import { formatDate } from '../core/format.js';
import { langEO as L, localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { Settings } from './settings.js';

function EventRows({events}) {
  return h(Panel,null,h('h2',null,L('Acara saya','My events')),
    !events.length && h('p',null,L('Belum ada penugasan.','No assignments yet.')),
    events.map(e=>h('button',{key:e.id,className:'account-row event-row',
      onClick:()=>navigate(isSuper()?'workspace':'home',e.id)},
      h('img',{src:coverImage(e),alt:''}),
      h('span',null,h('strong',null,e.name),h('small',null,formatDate(e.startAtUtc),' · ',e.location)),
      h('em',{'data-status':eventStatus(e)},localEO(eventStatus(e))),icon('chevron-right'))));
}

function Team({members}) {
  return h(Panel,null,h('h2',null,L('Tim saya','My team')),
    members.map((person,index)=>h('div',{key:index,className:'account-row'},
      h(Portrait,{person,index}),h('span',null,h('strong',null,person.name),h('small',null,person.role)),
      person.email && h('a',{href:'mailto:'+person.email,'aria-label':'Email '+person.name},icon('mail')))));
}

function Facts({groups}) {
  return h(Panel,null,groups.map(([name,rows])=>h('section',{key:name,className:'profile-facts'},
    h('h3',null,name),rows.filter(([, ,value])=>value || value===0).map(([glyph,label,value])=>
      h('div',{key:label},icon(glyph),h('strong',null,label),h('span',null,value))))));
}

function Profile() {
  const [tab,setTab] = De.useState('profile');
  const user=operator(), events=assignedEvents();
  const team=isSuper() ? [...state.data.users,...events.flatMap(e=>e.staff)] :
    isManager() ? events.flatMap(e=>e.staff) : [user];
  const members=[...new Map(team.map(x=>[x.email,x])).values()];
  const tabs=[['profile','user',L('Profil','Profile')],['events','calendar-event',L('Acara','Events')]];
  if (isSuper() || isManager()) tabs.splice(1,0,['team','users',L('Tim','Teams')]);
  const groups=[
    [L('Tentang','About'),[['user',L('Nama lengkap','Full name'),user.name],['shield-check',L('Peran','Role'),roleName()],
      ['building-store',L('Organisasi','Organization'),user.organization],['map-pin',L('Kota','City'),user.city]]],
    [L('Kontak','Contacts'),[['mail','Email',user.email],['phone',L('Telepon','Phone'),user.phone]]]
  ];
  return h('div',{className:'account-view'},
    h(Panel,{flat:true},h('div',{className:'profile-cover','aria-hidden':true}),
      h('div',{className:'profile-identity'},
        user.avatarUrl || isSuper() ? h('img',{src:user.avatarUrl || '/assets/avatar.png',alt:''}) : h(Portrait,{person:user,index:1}),
        h('div',null,h('h1',null,user.name),
          h('div',{className:'identity-meta'},h('span',null,icon('user-circle'),roleName()),
            user.city && h('span',null,icon('map-pin'),user.city),
            h('span',null,icon('calendar-event'),events.length,L(' acara aktif',' active events')))),
        h(ActionButton,{i:'settings',on:()=>navigate('settings')},L('Pengaturan akun','Account settings')))),
    h(AccountTabs,{items:tabs,current:tab,select:setTab}),
    tab==='events' ? h(EventRows,{events}) : tab==='team' ? h(Team,{members}) :
      h('div',{className:'profile-columns'},
        h('div',null,h(Facts,{groups}),h(Facts,{groups:[[L('Ringkasan','Overview'),[
          ['calendar-event',L('Acara aktif','Active events'),events.length],
          ['users',L('Anggota tim','Team members'),tabs.length===3 ? members.length : null]
        ]]]})),
        h('div',null,isSuper() && h(Panel,null,h('div',{className:'row'},h('h2',null,L('Linimasa aktivitas','Activity timeline')),
          h(ActionButton,{v:'text',on:()=>navigate('logs')},L('Lihat semua','View all'))),h(ActivityFeed,{filter:-1})),
          h(EventRows,{events:events.slice(0,4)}),tabs.length===3 && h(Team,{members:members.slice(0,5)}))));
}

export function Account() {
  return h(state.page==='profile'?Profile:Settings);
}
