import { De } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { formatNumber } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

// Animate the curve between the daily values, keeping every actual point fixed.
export function Wave({ values, color, label }) {
  const gradient = De.useId().replace(/[^a-z0-9]/gi, '');
  const [still, setStill] = De.useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  De.useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  if (values.length === 1) values = [values[0], values[0]];
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const y = values.map(n => 68 - (n - min) * 48 / (range || 1));
  const dx = 300 / Math.max(1, y.length - 1);
  const curves = Array.from({ length: 9 }, (_, frame) => {
    let path = 'M0 ' + y[0];
    for (let i = 1; i < y.length; i++) {
      const phase = frame * Math.PI / 4 - i * 1.25;
      const drift = range ? 8 * Math.sin(phase) : 0;
      path += ' C' + (i - .56) * dx + ' ' + (y[i - 1] + drift) +
        ' ' + (i - .44) * dx + ' ' + (y[i] - drift) + ' ' + i * dx + ' ' + y[i];
    }
    return path;
  });
  function line(fill) {
    const paths = fill ? curves.map(d => d + ' L300 90 L0 90 Z') : curves;
    return h('path', { d: paths[0], fill: fill ? 'url(#' + gradient + ')' : 'none',
      stroke: fill ? 'none' : color, strokeWidth: 2.6, vectorEffect: 'non-scaling-stroke' },
      !still && range > 0 && h('animate', { attributeName: 'd', values: paths.join(';'), dur: '4s', repeatCount: 'indefinite' }));
  }
  return h('svg', { className: 'flow-wave', viewBox: '0 0 300 90', width: '100%', height: '100%', preserveAspectRatio: 'none',
    role: 'img', 'aria-label': (label || L('Registrasi', 'Registrations')) + ': ' + values.map(formatNumber).join(', ') },
    h('defs', null, h('linearGradient', { id: gradient, x1: '0%', x2: '0%', y1: '0%', y2: '100%' },
      h('stop', { offset: '0%', stopColor: color, stopOpacity: .36 }),
      h('stop', { offset: '100%', stopColor: color, stopOpacity: .015 }))),
    line(true), line(false));
}
