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
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),h(DataTable,{extraSearch:[user,kind,origin],
      title:L('Aktivitas admin','Admin activity'),
      heads:[L('Waktu','Time'),L('Aktivitas','Activity'),L('Akun','Account'),L('Lampiran','Attachment')],
      rows:entries.map(a=>{
        const title = localEO(a.message)+(a.sample?' · Demo':'');
        const actor = a.actor || '—';
        return tableCell([when(a),[title,a.detail].filter(Boolean).join(' · '),actor,a.invoice?.code || a.profile?.name || ''],
          [when(a),h('div',{className:'activity-description'},h('strong',null,title),a.detail),actor,attachment(a)||'—']);
      })
    })));
}
