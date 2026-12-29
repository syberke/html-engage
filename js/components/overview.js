import { De } from '../../vendor/runtime.js';
import { Panel } from './ui.js';
import { formatNumber, palette } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';
import { Wave } from './wave.js';
import { vxH as h, vxPct, vxProgress } from './dashboard.js';
import { seriesFor } from '../core/analytics.js';
import { Tile } from './metrics.js';
import { Banner } from './banner.js';

export function VXAdminTop({ events, total, att, cap, period, source }) {
  const pct = vxPct(att, total);
  const days = seriesFor(source, period);
  const arrivals = events.reduce((sum, event) => sum + event.newAtt, 0);
  const average = days.reduce((a,b) => a + b, 0) / (period.end - period.start + 1);
  return h(De.Fragment, null,
    h(Panel, { s: 's6', cls: 'vx-lead' }, h(Banner, { events, total, att, cap, period })),
    h(Panel, { s: 's3', flat: true },
      h('div', { className: 'vx-wave' }, h('div', null,
        h('h2', null, L('Registrasi harian', 'Daily registrations')),
        h('p', null, L('Rata-rata per hari', 'Daily average')),
        h('h1', null, formatNumber(Math.round(average)))),
        h('div', { className: 'vx-spark' }, h(Wave, { key: period.range + days.join(), label: period.range, values: days, color: palette[2] })))),
    h(Panel, { s: 's3', cls: 'attendance-card' },
      h('h2', null, L('Kehadiran', 'Attendance')),
      h('div', { className: 'metric-value' }, h('h1', null, formatNumber(att)),
        h('span', { className: 'metric-change', title: L('Masuk selama periode ini', 'Check-ins this period') }, '+' + formatNumber(arrivals))),
      h('div', { className: 'vx-split' },
        h('div', null, h('small', null, h(Tile, { name: 'login', color: palette[1] }), L('Hadir', 'Present')),
          h('h2', null, pct + '%'), h('small', null, formatNumber(att))),
        h('span', null, 'vs'),
        h('div', null, h('small', null, L('Belum hadir', 'Not yet'), h(Tile, { name: 'users', color: palette[0] })),
          h('h2', null, (total ? 100 - pct : 0) + '%'), h('small', null, formatNumber(total - att)))),
      vxProgress(pct, palette[1], total ? palette[0] : undefined)));
}
