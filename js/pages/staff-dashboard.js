import {Insight} from '../components/insights.js';
import { menuIcon } from '../core/menu-icons.js';
import { vxH as h,vxPct } from '../components/dashboard.js';
import { Panel, IconTile } from '../components/ui.js';
import { PageHeader } from '../components/page-header.js';
import { langEO as L, localEO } from '../i18n/language.js';
import { menuItems } from '../core/menu.js';
import { assignedEvents, allowed, can, rightsByPage, roleName } from '../core/access.js';
import { currentBooth, currentEvent, state } from '../core/state.js';
import { navigate } from '../router.js';

export function StaffDashboard() {
  const assigned = assignedEvents().length > 0;
  const tasks = [...new Map(menuItems)].filter(([key]) => rightsByPage[key] && can(key));
  const modules = assigned && can('custom') ? [...currentEvent().cfg.enabledModules
    .filter(key => ['agenda','speakers','sessions','race-categories','race-pack'].includes(key))
    .map(key => ({key, label:key})), ...currentEvent().cfg.customModules] : [];
  const event = currentEvent();
  const metrics = assigned ? [
    ['participants','users',L('Peserta','Participants'),event.count],
    ['attendance','user-check',L('Hadir','Checked in'),event.att],
    ['queue','clock',L('Menunggu','Waiting'),currentBooth()?.queue.filter(p=>p.status==='Menunggu').length],
    ['stock','package',L('Jenis barang','Stock items'),event.stock.length]
  ].filter(([page,,,count])=>can(page) && count != null) : [];
  const bases={participants:event.capacity,attendance:event.count,queue:currentBooth()?.capacity,stock:event.stock.length};
  return h('div', { className: 'stack' },
    h(PageHeader, { n: 'Dashboard · ' + roleName(), global: !assigned }),
    metrics.length > 0 && h(Panel,null,h('h2',null,event.name),
      h('div',{className:'task-grid'},metrics.map(([page,icon,label,count],index)=>
        h('button',{key:page,onClick:()=>navigate(page)},h(IconTile,{i:icon,c:['primary','success','warning','info'][index]}),
          h('span',null,h('small',null,label),h('h2',{className:'inline-stat'},count,h('small',null,'('+vxPct(count,bases[page])+'%)'))))))),
    assigned&&(metrics.length?h(Insight,{title:L('Capaian operasional (%)','Operational progress (%)'),unit:'%',
      series:metrics.map(([key,,label,value])=>[label,vxPct(value,bases[key])])}):
      h(Insight,{title:L('Aksi yang diizinkan per menu','Permitted actions by menu'),series:tasks.map(([key,label])=>[label,
        ['view','edit','create','delete','process','export','publish'].filter(a=>allowed(a,key)).length])})),
    !assigned ? h(Panel, null, L('Belum ada penugasan acara.', 'No event assigned.')) :
      h(Panel, null, h('h2', null, L('Akses saya', 'My access')),
        !tasks.length && !modules.length && h('p', null, L('Belum ada izin aktif.', 'No active permissions.')),
        h('div', { className: 'task-grid' }, [...tasks, ...modules.map(m => ['custom', m.label, m.key])]
          .map(([key, name, moduleKey], i) => h('button', { key: moduleKey || key,
            onClick: () => { if (moduleKey) state.moduleKey = moduleKey; navigate(key); }
          }, h(IconTile, { i: menuIcon(key, moduleKey), c: ['primary','info','success'][i % 3] }), localEO(name))))));
}
