import { vxH as h } from '../components/dashboard.js';
import { Panel, IconTile } from '../components/ui.js';
import { PageHeader } from '../components/page-header.js';
import { langEO as L, localEO } from '../i18n/language.js';
import { menuItems } from '../core/menu.js';
import { assignedEvents, can, rightsByPage, roleName } from '../core/access.js';
import { currentEvent, state } from '../core/state.js';
import { navigate } from '../router.js';

export function StaffDashboard() {
  const assigned = assignedEvents().length > 0;
  const tasks = [...new Map(menuItems)].filter(([key]) => rightsByPage[key] && can(key));
  const modules = assigned && can('custom') ? [...currentEvent().cfg.enabledModules
    .filter(key => ['agenda','speakers','sessions','race-categories','race-pack'].includes(key))
    .map(key => ({key, label:key})), ...currentEvent().cfg.customModules] : [];
  return h('div', { className: 'stack' },
    h(PageHeader, { n: 'Dashboard · ' + roleName(), global: !assigned }),
    !assigned ? h(Panel, null, L('Belum ada penugasan acara.', 'No event assigned.')) :
      h(Panel, null, h('h2', null, L('Akses saya', 'My access')),
        !tasks.length && !modules.length && h('p', null, L('Belum ada izin aktif.', 'No active permissions.')),
        h('div', { className: 'task-grid' }, [...tasks, ...modules.map(m => ['custom', m.label, m.key])]
          .map(([key, name, moduleKey], i) => h('button', { key: moduleKey || key,
            onClick: () => { if (moduleKey) state.moduleKey = moduleKey; navigate(key); }
          }, h(IconTile, { i: 'arrow-right', c: ['primary','info','success'][i % 3] }), localEO(name))))));
}
