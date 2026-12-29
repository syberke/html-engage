import { CardActions } from './period.js';
import { Change, Tile } from "./metrics.js";
import { De } from '../../vendor/runtime.js';
import { Panel } from './ui.js';
import { demoDate, palette, formatDate, formatNumber } from '../core/format.js';

import { langEO as L } from '../i18n/language.js';
import { vxDay, vxH as h, vxDate, vxHead, vxProgress, vxPct } from './dashboard.js';

// The demo stores aggregate counts only. Allocate them across simulated days,
// retaining exact totals and placing manual registrations on the demo date.
function vxHistory(events) {
  const today = vxDay(demoDate),
    data = new Map();
  function add(day, idx, value) {
    if (!data.has(day)) data.set(day, [0, 0, 0]);
    data.get(day)[idx] += value;
  }
  for (const e of events) {
    const start = vxDay(e.startAtUtc),
      end = Math.min(today, start);
    const recent = e.people.filter(p => p.new).length;
    const weights = [5, 9, 4, 8, 6, 12, 8, 11, 6, 13, 9, 14, 10, 7, 12, 8, 15, 11, 17, 9, 13, 11, 18, 15, 21, 13, 24, 19, 28, 22];
    let left = Math.max(0, e.count - recent),
      total = weights.reduce((x, y) => x + y, 0);
    weights.forEach((w, i) => {
      const value = Math.round(left * w / total);
      add(end - weights.length + i + 1, 0, value);
      left -= value;
      total -= w;
    });
    add(today, 0, recent);
    add(end, 1, e.att);
    add(end, 2, e.out);
  }
  return data;
}

export function VXTrend({ events, single, period }) {
  const { start, end } = period;
  const name = single ? L('Aktivitas peserta', 'Participant activity') : L('Laporan registrasi', 'Registration report');
  const [metric, select] = De.useState(0);
  const series = vxHistory(events);
  const length = end - start + 1;
  const size = Math.min(length, 7);
  const names = [L('Registrasi', 'Registrations'), L('Masuk', 'Check-in'), L('Keluar', 'Check-out')];
  const icons = ['user-plus', 'login', 'logout'];
  const colors = [palette[0], palette[2], palette[4]];
  const totals = [0, 0, 0];
  const previous = [0, 0, 0];
  const bins = Array.from({ length: size }, (_, i) => {
    const first = start + Math.floor(i * length / size);
    const last = start + Math.floor((i + 1) * length / size) - 1;
    const label = formatDate(vxDate(first)) + (first === last ? '' : ' – ' + formatDate(vxDate(last)));
    const date = new Date(first * 86400000);
    const short = new Intl.DateTimeFormat(L('id-ID', 'en-GB'), {
      ...(length <= 7 ? { weekday: 'short' } : length > 90 ? { month: 'short' } : { day: 'numeric', month: 'short' }),
      timeZone: 'UTC'
    }).format(date);
    const bucket = { label, short, current: 0 };
    for (let day = first; day <= last; day++) {
      const now = series.get(day) || [0, 0, 0];
      const past = series.get(day - length) || [0, 0, 0];
      now.forEach((n, j) => { totals[j] += n; previous[j] += past[j]; });
      bucket.current += now[metric];
    }
    return bucket;
  });
  const max = Math.max(...bins.map(bin => bin.current));
  const peak = bins.findIndex(bin => bin.current === max);
  const chartKey = [metric, start, end, totals[metric]].join('-');
  return h(Panel, { s: single ? 's8' : 's6', cls: 'report-panel' },
    vxHead(name, period.range + ' · ' + L('Simulasi', 'Simulation'),
      h(CardActions, { name, period, file: 'registrations',
        rows: [[L('Tanggal', 'Date'), ...names], ...[...series].filter(([d]) => d >= start && d <= end)
          .sort(([a], [b]) => a - b).map(([d, values]) => [vxDate(d), ...values])] })),
    h('div', { className: 'report-summary' },
      h('div', null,
        h('div', { className: 'metric-value' }, h('h1', null, formatNumber(totals[metric])),
          h(Change, { current: totals[metric], previous: previous[metric] })),
        h('p', null, names[metric] + L(' pada periode sebelumnya', ' in the previous period') + ' · ' + formatNumber(previous[metric]))),
      h('div', { key: chartKey, className: 'weekly-bars' }, bins.map(({ label, current, short }, i) => {
        const tooltip = label + ' · ' + formatNumber(current);
        return h('div', { key: label, title: tooltip, tabIndex: 0, 'aria-label': tooltip },
          h('div', null, h('b', { className: i === peak ? 'peak' : '',
            style: { height: current / (max || 1) * 100 + '%', '--delay': i * 58 + 'ms' } })),
          h('small', null, short));
      }))),
    h('div', { className: 'vx-foot', key: start + ':' + end }, names.map((name, i) =>
      h('button', { key: name, onClick: () => select(i), 'aria-pressed': metric === i },
        h('span', { className: 'flex' }, h(Tile, { name: icons[i], color: colors[i] }), name),
        h('strong', null, formatNumber(totals[i])),
        vxProgress(vxPct(totals[i], Math.max(...totals)), colors[i])))));
}

export { vxHistory };
