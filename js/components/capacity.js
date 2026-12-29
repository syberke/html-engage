import { Panel } from './ui.js';
import { Gauge, usePeriod } from './metrics.js';
import { vxH as h, vxPct, vxHead, vxRow, vxDate } from './dashboard.js';
import { vxHistory } from './trend.js';
import { formatNumber, formatDate, sumBy } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

export function Capacity({ events }) {
  const { start, end, menu, inputs, title } = usePeriod();
  const capacity = sumBy(events, 'capacity');
  let before = 0, added = 0;
  for (const [day, [count]] of vxHistory(events)) {
    if (day < start) before += count;
    else if (day <= end) added += count;
  }
  const filled = before + added;
  return h(Panel, { s: 's6', cls: 'quota-panel' },
    vxHead(L('Pengisian kuota', 'Capacity tracker'), title + ' · ' + formatDate(vxDate(end)), menu),
    inputs,
    h('div', { className: 'quota-content' },
      h('div', null, h('h1', null, formatNumber(capacity)), h('p', null, L('Total kuota', 'Total capacity')),
        h('div', { className: 'vx-list' },
          vxRow('ticket', 0, L('Terisi', 'Filled'), filled),
          vxRow('user-plus', 1, L('Pendaftar baru', 'New registrations'), added),
          vxRow('armchair', 3, L('Tersisa', 'Available'), Math.max(0, capacity - filled)))),
      h(Gauge, { percent: vxPct(filled, capacity) })));
}
