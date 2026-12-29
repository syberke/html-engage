import { vxH as h, vxDay } from './dashboard.js';
import { Portrait } from './team.js';
import { icon } from './ui.js';
import { state } from '../core/state.js';
import { isSuper } from '../core/access.js';
import { demoDate, formatPrice } from '../core/format.js';
import { activityTime } from '../core/activity-time.js';
import { downloadInvoice } from '../core/invoice.js';
import { langEO as L, localEO } from '../i18n/language.js';

const demoDay = vxDay(demoDate);
const demoTime = hhmm => Date.parse(demoDate+'T'+hhmm+':00+07:00');
const seeds = {
  'Publikasi event Mandalika':['10:15','Draft → Published'],
  'Alokasi stok Tumbler':['09:40','Tumbler · Experience Zone'],
  'Konfigurasi antrean Experience Zone':['08:25','Experience Zone · Virtual Queue']
};

export function activityList(period, filter = -1) {
  const data = state.data;
  const scope = isSuper() ? filter : state.eventId;
  const today = Math.floor((Date.now()+7*3600000)/86400000);
  const entries = data.logs.map((message,i) => {
    const id = data.logs.length-i;
    const time = activityTime(data.noteTimes?.[id]);
    const seed = data.noteTimes?.[id] == null && Object.hasOwn(seeds,message) && seeds[message];
    return seed ? {id,message,time:demoTime(seed[0]),eventId:0,detail:seed[1],actor:'Aditya Pratama',sample:true} :
      {id,message,time,...data.activityMeta?.[id]};
  });
  if (entries.some(a=>a.sample) && data.users[0]?.email === 'admin@ptc.demo') {
    entries.push({id:'example-invoice',eventId:0,sample:true,time:demoTime('11:20'),
      message:L('Invoice diterbitkan','Invoice issued'),actor:'Nadia Putri',detail:'VIP Pass · '+formatPrice(350000),
      invoice:{name:'Sari Dewi',event:'Pertamina Grand Prix of Indonesia',pack:'VIP Pass',amount:350000,code:'INV-DEMO-001'}},
    {id:'example-profile',eventId:null,sample:true,time:demoTime('10:50'),message:L('Akun dibuat','Account created'),
      detail:L('Akses Admin Event','Admin Event access'),actor:'Aditya Pratama',
      profile:{name:'Nadia Putri',email:'nadia@example.com',role:'Admin Event'}});
  }
  return entries.filter(a=>{
    if (scope >= 0 && a.eventId !== scope) return false;
    if (!period) return true;
    if (a.time == null) return false;
    const day = Math.floor((a.time+7*3600000)/86400000);
    // Presets use the demo calendar for examples and the live calendar for local actions.
    const shift = period.live && !a.sample ? today-demoDay : 0;
    return day >= period.start+shift && day <= period.end+shift;
  }).sort((a,b)=>Number(!!a.sample)-Number(!!b.sample) || b.time-a.time);
}

export function when(a) {
  return a.time == null ? L('Waktu tidak tercatat','Time unavailable') :
    new Date(a.time).toLocaleString(state.english?'en-GB':'id-ID',{
      timeZone:'Asia/Jakarta',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'
    })+' WIB';
}

function portrait(person) {
  return h(Portrait,{person,index:1});
}

export function attachment(a) {
  const person = a.profile;
  if (person) return h('button',{className:'activity-person',onClick:()=>state.openDialog(
    L('Profil saat aktivitas','Profile at time of activity'),
    h('div',{className:'activity-bio'},portrait(person),h('strong',null,person.name),
      h('span',null,person.email),h('small',null,[person.role,person.scope].filter(Boolean).join(' · '))),'xs')},
    portrait(person),h('span',null,h('strong',null,person.name),h('small',null,person.role)));
  if (a.invoice) return h('button',{className:'activity-pdf',onClick:()=>downloadInvoice(a.invoice,a.time)},
    h('b',null,'PDF'),a.invoice.code+'.pdf',icon('download'));
  return null;
}

export function ActivityFeed({period,filter}) {
  const entries = activityList(period,filter).slice(0,5);
  if (!entries.length) return h('p',null,L('Tidak ada aktivitas.', 'No activity.'));
  return h('ol',{className:'activity-feed'},entries.map(a=>h('li',{key:a.id},
    h('div',null,h('strong',null,localEO(a.message)),h('time',null,when(a))),
    a.detail && h('p',null,a.detail),
    h('small',null,[a.actor,a.sample && 'Demo'].filter(Boolean).join(' · ')),attachment(a))));
}
