import { De, Ff, io } from '../../vendor/runtime.js';
import { icon } from './ui.js';
import { vxH as h, vxDate, vxDay } from './dashboard.js';
import { demoDate, formatNumber } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

export function Tile({ name, color }) {
  return h('span', { className: 'metric-tile', style: { color } }, icon(name));
}

export function Change({ current, previous }) {
  const percent = previous ? (current - previous) * 100 / previous : 0;
  const label = !previous && current ? L('Baru', 'New') :
    (percent > 0 ? '+' : '') + formatNumber(Math.round(percent * 10) / 10) + '%';
  return h('span', {
    className: 'metric-change ' + (percent < 0 ? 'down' : ''),
    title: L('Periode sebelumnya', 'Previous period') + ' · ' + formatNumber(previous)
  }, icon(percent < 0 ? 'chevron-down' : 'chevron-up'), label);
}

export function Gauge({ percent, compact = false }) {
  const label = L('Kuota terisi', 'Seats filled');
  const count = 34;
  const filled = Math.round(Math.min(100, Math.max(0, percent)) * count / 100);
  return h('div', { className: 'quota-gauge' + (compact ? ' compact' : '') },
    h('svg', { viewBox: '0 0 240 215', role: 'img', 'aria-label': label + ' ' + percent + '%' },
      Array.from({ length: count }, (_, i) => h('rect', {
        key: i, x: 116.3, y: 9, width: 7.4, height: 23, rx: 0.8,
        transform: 'rotate(' + (-135 + 270 * i / (count - 1)) + ' 120 120)',
        fill: i < filled ? '#7367f0' : 'var(--tone)',
        opacity: i < filled ? 0.39 + 0.61 * i / Math.max(1, filled - 1) : 0.65
      }))),
    h('div', null, !compact && h('small', null, label), h('strong', null, percent + '%')));
}

export function usePeriod(initial = 7) {
  const today = vxDay(demoDate);
  const [period, setPeriod] = De.useState(initial);
  const [anchor, setAnchor] = De.useState(null);
  const [from, setFrom] = De.useState(vxDate(today - 6));
  const [to, setTo] = De.useState(demoDate);
  const options = [[1, L('Hari ini', 'Today')], [7, L('Minggu terakhir', 'Last week')],
    [30, L('Bulan terakhir', 'Last month')], [365, L('Tahun terakhir', 'Last year')],
    [0, L('Pilih tanggal', 'Choose dates')]];
  const start = period ? today - period + 1 : vxDay(from);
  const end = period ? today : vxDay(to);
  const title = options.find(([days]) => days === period)[1];
  const menu = h(De.Fragment, null,
    h('button', {
      className: 'period-trigger', 'aria-label': L('Pilih periode', 'Select period'),
      'aria-haspopup': 'menu', 'aria-expanded': !!anchor, onClick: e => setAnchor(e.currentTarget)
    }, icon('dots-vertical')),
    h(Ff, { open: !!anchor, anchorEl: anchor, onClose: () => setAnchor(null),
      anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
      transformOrigin: { vertical: 'top', horizontal: 'right' }
    }, options.map(([days, label]) => h(io, { key: days, selected: period === days,
      onClick: () => { setPeriod(days); setAnchor(null); }
    }, label))));
  const inputs = !period && h('div', { className: 'vx-days' },
    [from, to].map((value, i) => h('input', {
      key: i, type: 'date', value, min: i ? from : '2000-01-01', max: i ? demoDate : to,
      'aria-label': i ? L('Sampai', 'Until') : L('Dari', 'From'),
      onChange: e => {
        if (e.target.validity.valid && e.target.value) (i ? setTo : setFrom)(e.target.value);
      }
    })));
  return { start, end, title, menu, inputs };
}

// Compare like-for-like time buckets. Both series use a common scale.
export function SplitBars({ bins }) {
  const max = Math.max(1, ...bins.flatMap(b => [b.current, b.previous]));
  return h('div', { className: 'comparison' }, bins.map(({ label, current, previous }) => {
    const title = label + ' · ' + formatNumber(current) + ' / ' + formatNumber(previous);
    return h('div', { key: label, className: 'bar-pair', tabIndex: 0, title, 'aria-label': title },
      h('div', null, h('b', { style: { height: current / max * 100 + '%' } })),
      h('div', null, h('b', { style: { height: previous / max * 100 + '%' } })));
  }));
}
