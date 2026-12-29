import { De, Ff, io } from '../../vendor/runtime.js';
import { icon } from './ui.js';
import { vxH as h } from './dashboard.js';
import { formatNumber } from '../core/format.js';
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

export function ChartMenu({ label, value, options, onChange }) {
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
    h(Ff, { slotProps:{paper:{className:'vx-action-menu'}}, open: !!anchor, anchorEl: anchor, onClose: () => setAnchor(null),
      anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
      transformOrigin: { vertical: 'top', horizontal: 'right' }
    }, items(options, value, onChange)));
}
