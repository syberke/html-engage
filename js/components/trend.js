import { Change, Tile, SplitBars, usePeriod } from "./metrics.js";
import { De } from '../../vendor/runtime.js';
import { Panel } from './ui.js';
import { demoDate, palette, formatDate, formatNumber } from '../core/format.js';
import { eventStatus } from "../core/state.js";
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

export function VXTrend({ events, single }) {
  const { start, end, title, menu, inputs } = usePeriod(
    single && eventStatus(events[0]) === 'Completed' ? 365 : 7);
  const [metric, select] = De.useState(0);
  const series = vxHistory(events);
  const length = end - start + 1;
  const size = Math.min(length, 8);
  const names = [L('Registrasi', 'Registrations'), L('Masuk', 'Check-in'), L('Keluar', 'Check-out')];
  const icons = ['user-plus', 'login', 'logout'];
  const colors = [palette[0], palette[2], palette[4]];
  const totals = [0, 0, 0];
  const previous = [0, 0, 0];
  const bins = Array.from({ length: size }, (_, i) => {
    const first = start + Math.floor(i * length / size);
    const last = start + Math.floor((i + 1) * length / size) - 1;
    const label = formatDate(vxDate(first)) + (first === last ? '' : ' – ' + formatDate(vxDate(last)));
    const bucket = { label, current: 0, previous: 0 };
    for (let day = first; day <= last; day++) {
      const now = series.get(day) || [0, 0, 0];
      const past = series.get(day - length) || [0, 0, 0];
      now.forEach((n, j) => { totals[j] += n; previous[j] += past[j]; });
      bucket.current += now[metric];
      bucket.previous += past[metric];
    }
    return bucket;
  });
  return h(Panel, { s: single ? 's8' : 's6', cls: 'report-panel' },
    vxHead(single ? L('Aktivitas peserta', 'Participant activity') : L('Laporan registrasi', 'Registration report'),
      title + ' · ' + L('Simulasi', 'Simulation') + ' · ' + formatDate(vxDate(end)), menu),
    inputs,
    h('div', { className: 'metric-value' }, h('h1', null, formatNumber(totals[metric])),
      h(Change, { current: totals[metric], previous: previous[metric] })),
    h('div', { className: 'comparison-label' }, names[metric], h('small', null,
      L('Sebelumnya', 'Previous') + ' · ' + formatNumber(previous[metric]))),
    h(SplitBars, { bins }),
    h('div', { className: 'vx-foot' }, names.map((name, i) =>
      h('button', { key: name, onClick: () => select(i), 'aria-pressed': metric === i },
        h('span', { className: 'flex' }, h(Tile, { name: icons[i], color: colors[i] }), name),
        h('strong', null, formatNumber(totals[i])),
        vxProgress(vxPct(totals[i], Math.max(...totals)), colors[i])))));
}

export { vxHistory };
