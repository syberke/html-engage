import { De } from '../../vendor/runtime.js';
import { Panel } from './ui.js';
import { Tile, ChartMenu } from './metrics.js';
import { vxH as h, vxHead, vxPct } from './dashboard.js';
import { formatNumber } from '../core/format.js';
import { langEO as L, localEO } from '../i18n/language.js';

export function groupCategories(events, mode) {
  const groups = new Map();
  for (const e of events) {
    const name = e.kind || 'Other';
    const item = groups.get(name) || { name, top: 0, bottom: 0, count: 0 };
    const [top, total] = mode === 'attendance' ? [e.att, e.count] :
      mode === 'events' ? [Number(e.status === 'Published'), 1] : [e.count, e.capacity];
    item.count++;
    item.top += Number(top);
    item.bottom += Math.max(0, total - top);
    groups.set(name, item);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}

export function Categories({ events }) {
  const [mode, choose] = De.useState('capacity');
  const bars = De.useRef(null);
  const [visible, setVisible] = De.useState(false);
  De.useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setVisible(true);
      observer.disconnect();
    });
    observer.observe(bars.current);
    return () => observer.disconnect();
  }, []);
  const modes = {
    capacity: [L('Pengisian kuota', 'Capacity'), L('Terisi', 'Filled'), L('Tersisa', 'Available'), 'ticket', 'armchair'],
    attendance: [L('Kehadiran', 'Attendance'), L('Hadir', 'Present'), L('Belum hadir', 'Absent'), 'login', 'users'],
    events: [L('Jumlah acara', 'Event count'), L('Diterbitkan', 'Published'), L('Draf', 'Draft'), 'calendar-event', 'edit']
  };
  const [subtitle, upper, lower, firstIcon, secondIcon] = modes[mode];
  const bins = groupCategories(events, mode);
  const max = Math.max(1, ...bins.flatMap(b => [b.top, b.bottom]));
  const top = bins.reduce((sum, b) => sum + b.top, 0);
  const bottom = bins.reduce((sum, b) => sum + b.bottom, 0);
  const menu = h(ChartMenu, {
    label: L('Metrik kategori', 'Category metric'), value: mode, onChange: choose,
    options: Object.entries(modes).map(([id, [name]]) => [id, name])
  });
  return h(Panel, { s: 's4', cls: 'category-panel' },
    vxHead(L('Kategori acara', 'Event categories'), subtitle, menu),
    h('div', { className: 'metric-value' }, h('h1', null, vxPct(top, top + bottom) + '%'),
      h('small', null, upper)),
    h('div', { ref: bars, className: 'category-bars' + (visible ? ' visible' : '') }, bins.map((b, i) => {
      const name = localEO(b.name);
      const text = name + ' (' + b.count + ') · ' + upper + ' ' + formatNumber(b.top) + ' · ' + lower + ' ' + formatNumber(b.bottom);
      return h('div', { key: [mode, b.name, b.top, b.bottom].join('-'), className: 'category-pair', title: text, tabIndex: 0, 'aria-label': text,
        style: { '--delay': Math.min(8, i) * 65 + 'ms' } },
        h('div', null, h('b', { style: { height: b.top / max * 100 + '%' } })),
        h('div', null, h('b', { style: { height: b.bottom / max * 100 + '%' } })),
        h('small', null, name));
    })),
    [[upper, top, firstIcon, '#7367f0'], [lower, bottom, secondIcon, '#888995']].map(([label, value, name, color]) =>
      h('div', { key: label, className: 'category-total' }, h(Tile, { name, color }), label, h('b', null, formatNumber(value)))));
}
