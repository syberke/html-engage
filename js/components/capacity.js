import { De } from '../../vendor/runtime.js';
import { Panel } from './ui.js';
import { Gauge, usePeriod } from './metrics.js';
import { vxH as h, vxPct, vxHead, vxRow, vxDate } from './dashboard.js';
import { vxHistory } from './trend.js';
import { formatNumber, formatDate } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

export function Capacity({ events: all }) {
  const [scope, setScope] = De.useState('all');
  const options = [
    ['all', L('Semua acara', 'All events')],
    ['open', L('Kuota tersedia', 'Seats available')],
    ['near', L('Hampir penuh (≥ 80%)', 'Almost full (≥ 80%)')],
    ['full', L('Kuota penuh', 'Sold out')]
  ];
  const scopeLabel = options.find(([id]) => id === scope)[1];
  const { start, end, menu, inputs, title } = usePeriod(7, {
    label: L('Filter kuota', 'Capacity filters'), options, value: scope, onChange: setScope
  });
  let capacity = 0, filled = 0, added = 0;
  for (const event of all) {
    let used = 0, recent = 0;
    for (const [day, [count]] of vxHistory([event])) {
      if (day > end) continue;
      used += count;
      if (day >= start) recent += count;
    }
    if (!event.capacity) continue;
    if (scope === 'open' && used >= event.capacity) continue;
    if (scope === 'near' && (used < event.capacity * .8 || used >= event.capacity)) continue;
    if (scope === 'full' && used < event.capacity) continue;
    capacity += Number(event.capacity);
    filled += used;
    added += recent;
  }
  return h(Panel, { s: 's6', cls: 'quota-panel' },
    vxHead(L('Pengisian kuota', 'Capacity tracker'), scopeLabel + ' · ' + title + ' · ' + formatDate(vxDate(end)), menu),
    inputs,
    h('div', { className: 'quota-content' },
      h('div', null, h('h1', null, formatNumber(capacity)), h('p', null, L('Total kuota', 'Total capacity')),
        h('div', { className: 'vx-list' },
          vxRow('ticket', 0, L('Terisi', 'Filled'), filled),
          vxRow('user-plus', 1, L('Pendaftar baru', 'New registrations'), added),
          vxRow('armchair', 3, L('Tersisa', 'Available'), Math.max(0, capacity - filled)))),
      capacity ? h(Gauge, { key: scope + start + ':' + end, percent: vxPct(filled, capacity) }) : h('p', null, L('Tidak ada kuota yang sesuai.', 'No matching capacity.'))));
}
