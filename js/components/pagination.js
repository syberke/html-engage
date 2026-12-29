import { vxH as h } from './dashboard.js';
import { langEO as L } from '../i18n/language.js';
import { formatNumber } from '../core/format.js';

export function Pagination({ table, count, page, size, resize }) {
  const total = Math.max(1, Math.ceil(count / size));
  const first = Math.max(0, Math.min(page - 2, total - 5));
  const from = count ? page * size + 1 : 0;
  const to = Math.min(count, (page + 1) * size);
  const label = L('Menampilkan ' + from + ' sampai ' + to + ' dari ' + formatNumber(count) + ' data',
    'Showing ' + from + ' to ' + to + ' of ' + formatNumber(count) + ' entries');
  function button(target, name, content, numbered = false) {
    return h('button', {
      key: name, type: 'button', title: name, 'aria-label': name,
      'aria-current': numbered && page === target ? 'page' : undefined,
      disabled: !numbered && (target < 0 || target >= total || target === page),
      onClick: () => table.setPageIndex(target)
    }, content);
  }
  return h('div', { className: 'table-footer' },
    h('small', { 'aria-live': 'polite' }, label),
    resize && h('select', { value: size, 'aria-label': L('Baris per halaman', 'Rows per page'),
      onChange: e => { table.setPageSize(+e.target.value); table.setPageIndex(0); }
    }, [...new Set([5,10,25,50,size])].sort((a,b) => a-b).map(n => h('option', { key: n }, n))),
    h('nav', { 'aria-label': L('Halaman tabel', 'Table pages') },
      button(0, L('Pertama', 'First'), '«'), button(page - 1, L('Sebelumnya', 'Previous'), '‹'),
      ...Array.from({ length: Math.min(total, 5) }, (_, i) =>
        button(first + i, L('Halaman ', 'Page ') + (first+i+1), first+i+1, true)),
      button(page + 1, L('Selanjutnya', 'Next'), '›'), button(total - 1, L('Terakhir', 'Last'), '»')));
}
