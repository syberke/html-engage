import { DataTable } from '../components/table.js';
import { PageHeader } from '../components/page-header.js';
import { Panel } from '../components/ui.js';
import { activityList, attachment, when } from '../components/activity.js';
import { tableCell } from '../components/charts.js';
import { isSuper } from '../core/access.js';
import { langEO as L, localEO } from '../i18n/language.js';
import { vxH as h } from '../components/dashboard.js';

export function ActivityLog() {
  return h('div',{className:'stack'},h(PageHeader,{global:isSuper()}),
    h(Panel,{flat:true},h(DataTable,{
      title:L('Aktivitas admin','Admin activity'),
      heads:[L('Waktu','Time'),L('Aktivitas','Activity'),L('Akun','Account'),L('Lampiran','Attachment')],
      rows:activityList().map(a=>{
        const title = localEO(a.message)+(a.sample?' · Demo':'');
        const actor = a.actor || '—';
        return tableCell([when(a),[title,a.detail].filter(Boolean).join(' · '),actor,a.invoice?.code || a.profile?.name || ''],
          [when(a),h('div',{className:'activity-description'},h('strong',null,title),a.detail),actor,attachment(a)||'—']);
      })
    })));
}
