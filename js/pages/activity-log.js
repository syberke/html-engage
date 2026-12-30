import {Insight,frequency,compare} from '../components/insights.js';
import {state} from '../core/state.js';
import {ActionButton} from '../components/ui.js';
import {facts} from '../components/participant-dialog.js';
import { De } from '../../vendor/runtime.js';
import { Summary,Filters } from '../components/list-tools.js';
import { DataTable } from '../components/table.js';
import { PageHeader } from '../components/page-header.js';
import { Panel } from '../components/ui.js';
import { activityList, attachment, when } from '../components/activity.js';
import { tableCell } from '../components/charts.js';
import { isSuper } from '../core/access.js';
import { langEO as L, localEO } from '../i18n/language.js';
import { vxH as h } from '../components/dashboard.js';

function route(a){
  if(a.route)return a.route;
  if(!a.sample)return '—';
  const found=[[/registrasi|invoice/i,'participants'],[/alokasi/i,'allocate'],[/penugasan/i,'staff'],[/antrean/i,'queue'],
    [/kuis/i,'session'],[/agenda/i,'custom'],[/hadiah/i,'winners'],[/akun|account/i,'users']].find(([re])=>re.test(a.message));
  return '/'+(found?.[1]||'workspace');
}
function ip(a){
  const n=Array.from(a.actor||'').reduce((sum,c)=>sum+c.charCodeAt(0),0);
  return '192.0.2.'+(1+n%253);
}
function inspect(a){
  state.openDialog(L('Rincian aktivitas','Activity details')+' #'+a.id,h('div',{className:'stack'},
    h('h2',null,localEO(a.message)),h('p',null,a.detail||'—'),
    facts([[L('Pelaku','Actor'),a.actor],[L('Waktu','Time'),when(a)],
      ['IP · Demo',ip(a)],['Route',route(a)],['Event',state.data.events[a.eventId]?.name||'—'],
      [L('Sumber','Source'),a.sample?'Demo':L('Browser lokal','Local browser')]]),attachment(a)));
}
export function ActivityLog() {
  const [user,choose]=De.useState(''),[kind,set]=De.useState(''),[origin,show]=De.useState('');
  const rows=activityList(),n=rows.length;
  const fields=[[L('Semua akun','All accounts'),user,choose,[...new Set(rows.map(x=>x.actor).filter(Boolean))]],
    [L('Semua lampiran','All attachments'),kind,set,[['invoice','Invoice PDF'],['profile',L('Profil','Profile')],['none',L('Tanpa lampiran','No attachment')]]],
    [L('Semua sumber','All sources'),origin,show,[['local',L('Perubahan lokal','Local changes')],['demo','Demo']]]];
  const entries=rows.filter(x=>(!user||x.actor===user)&&(!kind||(x.invoice?'invoice':x.profile?'profile':'none')===kind)&&(!origin||(x.sample?'demo':'local')===origin));
  const hint=L('dari aktivitas','of activities');
  return h('div',{className:'directory'},h(PageHeader,{global:isSuper()}),
    h(Summary,{rows:[[L('Total aktivitas','Activities'),n,n,L('seluruh sumber','all sources'),'history'],
      [L('Perubahan lokal','Local changes'),rows.filter(x=>!x.sample).length,n,hint,'edit'],
      ['Invoice PDF',rows.filter(x=>x.invoice).length,n,hint,'file-invoice'],
      [L('Profil terlampir','Profiles attached'),rows.filter(x=>x.profile).length,n,hint,'user']]}),
    h(Insight,{title:L('Aktivitas per jam · WIB','Activity by hour · WIB'),line:true,
      series:Array.from({length:24},(_,hour)=>[String(hour).padStart(2,'0')+':00',entries.filter(a=>a.time!=null&&(new Date(a.time).getUTCHours()+7)%24===hour).length])}),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),h(DataTable,{extraSearch:[user,kind,origin],
      bulk:compare(L('Analisis per akun','Compare actors'),rows=>frequency(rows.map(r=>r.raw[2]))),
      title:L('Aktivitas admin','Admin activity'),
      heads:[L('Waktu','Time'),L('Aktivitas','Activity'),L('Akun','Account'),'IP · Demo','Route',L('Lampiran','Attachment'),'Aksi'],
      rows:entries.map(a=>{
        const title = localEO(a.message)+(a.sample?' · Demo':'');
        const actor = a.actor || '—';
        return tableCell([when(a),[title,a.detail].filter(Boolean).join(' · '),actor,ip(a),route(a),a.invoice?.code || a.profile?.name || '',''],
          [when(a),h('div',{className:'activity-description'},h('strong',null,title),a.detail),actor,ip(a),route(a),attachment(a)||'—',
            h(ActionButton,{v:'tonal',on:()=>inspect(a)},L('Periksa','Inspect'))]);
      })
    })));
}
