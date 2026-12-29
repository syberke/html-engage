import { Panel } from './ui.js';
import { Gauge } from './metrics.js';
import { CardActions } from './period.js';
import { vxH as h, vxPct, vxHead, vxRow, vxDate } from './dashboard.js';
import { formatNumber, formatDate, sumBy } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

export function Capacity({ events, period }) {
  const capacity = sumBy(events, 'capacity');
  const filled = sumBy(events, 'count');
  const added = sumBy(events, 'newCount');
  const name = L('Pengisian kuota', 'Capacity tracker');
  const rows = [[L('Acara', 'Event'), L('Kuota', 'Capacity'), L('Terisi', 'Filled'),
    L('Pendaftar baru', 'New registrations'), L('Tersisa', 'Available')],
    ...events.map(e => [e.name, e.capacity, e.count, e.newCount, Math.max(0, e.capacity - e.count)])];
  return h(Panel, { s: 's6', cls: 'quota-panel' },
    vxHead(name, L('Sampai ', 'As of ') + formatDate(vxDate(period.end)),
      h(CardActions, { name, period, file: 'capacity', rows })),
    h('div', { className: 'quota-content' },
      h('div', null, h('h1', null, formatNumber(capacity)), h('p', null, L('Total kuota', 'Total capacity')),
        h('div', { className: 'vx-list' },
          vxRow('ticket', 0, L('Terisi', 'Filled'), filled),
          vxRow('user-plus', 1, L('Pendaftar baru', 'New registrations'), added),
          vxRow('armchair', 3, L('Tersisa', 'Available'), Math.max(0, capacity - filled)))),
      capacity ? h(Gauge, { key: period.range, percent: vxPct(filled, capacity) }) :
        h('p', null, L('Tidak ada kuota yang sesuai.', 'No matching capacity.'))));
}
