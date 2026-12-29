import { De } from '../../vendor/runtime.js';
import { Panel } from './ui.js';
import { demoDate, formatNumber, palette } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';
import { renderChart } from './charts.js';
import { vxH as h, vxPct, vxDay, vxProgress } from './dashboard.js';
import { vxHistory } from './trend.js';
import { Tile } from './metrics.js';
import { Banner } from './banner.js';

export function VXAdminTop({ events, total, att, cap }) {
  const pct = vxPct(att, total);
  const history = vxHistory(events);
  const days = Array.from({ length: 7 }, (_, i) => history.get(vxDay(demoDate) - 6 + i)?.[0] || 0);
  const today = history.get(vxDay(demoDate))?.[1] || 0;
  return h(De.Fragment, null,
    h(Panel, { s: 's6', cls: 'vx-lead' }, h(Banner, { events, total, att, cap })),
    h(Panel, { s: 's3', flat: true },
      h('div', { className: 'vx-wave' }, h('div', null,
        h('h2', null, L('Registrasi harian', 'Daily registrations')),
        h('p', null, L('Rata-rata 7 hari', '7-day average')),
        h('h1', null, formatNumber(Math.round(days.reduce((a,b) => a+b, 0) / 7)))),
        h('div', { className: 'vx-spark' }, renderChart('line', [{ v: days, c: palette[2] }], [], true)))),
    h(Panel, { s: 's3', cls: 'attendance-card' },
      h('h2', null, L('Kehadiran', 'Attendance')),
      h('div', { className: 'metric-value' }, h('h1', null, formatNumber(att)),
        h('span', { className: 'metric-change', title: L('Masuk hari ini', 'Check-ins today') }, '+' + formatNumber(today))),
      h('div', { className: 'vx-split' },
        h('div', null, h('small', null, h(Tile, { name: 'login', color: palette[1] }), L('Hadir', 'Present')),
          h('h2', null, pct + '%'), h('small', null, formatNumber(att))),
        h('span', null, 'vs'),
        h('div', null, h('small', null, L('Belum hadir', 'Not yet'), h(Tile, { name: 'users', color: palette[0] })),
          h('h2', null, (total ? 100 - pct : 0) + '%'), h('small', null, formatNumber(total - att)))),
      vxProgress(pct, palette[1], total ? palette[0] : undefined)));
}
