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
  const [reading, setReading] = De.useState(percent);
  const container = De.useRef(null);
  De.useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    function sweep() {
      cancelAnimationFrame(frame);
      if (motion.matches || !percent) return setReading(percent);
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, Math.max(0, (now - start) / 1250));
        setReading(Math.round(percent * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      setReading(0);
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        sweep();
      }
    });
    observer.observe(container.current);
    motion.addEventListener('change', sweep);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', sweep);
    };
  }, [percent]);
  const count = 34;
  const ratio = Math.min(1, Math.max(0, reading / 100));
  const filled = Math.round(ratio * count);
  return h('div', { ref: container, className: 'quota-gauge' + (compact ? ' compact' : '') },
    h('svg', { viewBox: '0 0 240 215', role: 'img', 'aria-label': label + ' ' + percent + '%' },
      Array.from({ length: count }, (_, i) => h('rect', {
        key: i, x: 116.3, y: 9, width: 7.4, height: 23, rx: 0.8,
        transform: 'rotate(' + (-135 + 270 * i / (count - 1)) + ' 120 120)',
        fill: i < filled ? '#7367f0' : 'var(--tone)',
        opacity: i < filled ? 0.39 + 0.61 * i / Math.max(1, filled - 1) : 0.65
      })),
      h('path', { d: 'M120 35 L114 45 L126 45 Z', fill: '#7367f0',
        transform: 'rotate(' + (-135 + 270 * ratio) + ' 120 120)' })),
    h('div', { 'aria-hidden': true }, !compact && h('small', null, label), h('strong', null, reading + '%')));
}

export function ChartMenu({ label, value, options, onChange, extra }) {
  const [anchor, setAnchor] = De.useState(null);
  function items(list, selected, select) {
    return list.map(([id, name]) => h(io, { key: id, selected: id === selected,
      onClick: () => { select(id); setAnchor(null); }
    }, name));
  }
  return h(De.Fragment, null,
    h('button', {
      className: 'period-trigger', 'aria-label': label,
      'aria-haspopup': 'menu', 'aria-expanded': !!anchor, onClick: e => setAnchor(e.currentTarget)
    }, icon('dots-vertical')),
    h(Ff, { open: !!anchor, anchorEl: anchor, onClose: () => setAnchor(null),
      anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
      transformOrigin: { vertical: 'top', horizontal: 'right' }
    }, items(options, value, onChange),
    extra && h('li', { className: 'period-group', role: 'presentation' }, L('Periode', 'Period')),
    extra && items(extra.options, extra.value, extra.onChange)));
}

export function usePeriod(initial = 7, scope) {
  const today = vxDay(demoDate);
  const [period, setPeriod] = De.useState(initial);
  const [from, setFrom] = De.useState(vxDate(today - 6));
  const [to, setTo] = De.useState(demoDate);
  const options = [[1, L('Hari ini', 'Today')], [7, L('Minggu terakhir', 'Last week')],
    [30, L('Bulan terakhir', 'Last month')], [365, L('Tahun terakhir', 'Last year')],
    [0, L('Pilih tanggal', 'Choose dates')]];
  const start = period ? today - period + 1 : vxDay(from);
  const end = period ? today : vxDay(to);
  const title = options.find(([days]) => days === period)[1];
  const periods = { label: L('Pilih periode', 'Select period'), options, value: period, onChange: setPeriod };
  const menu = h(ChartMenu, scope ? { ...scope, extra: periods } : periods);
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

