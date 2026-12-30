import {compare} from './insights.js';
import { DataTable } from './table.js';
import { allowed } from '../core/access.js';
import { De, Ff, io } from '../../vendor/runtime.js';
import { icon } from './ui.js';
import { vxH as h, vxDate, vxDay } from './dashboard.js';
import { demoDate, formatDate, formatNumber } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';
import { state } from '../core/state.js';

export function useDashboardPeriod(initial = 7) {
  const today = vxDay(demoDate);
  const [period, setPeriod] = De.useState(initial);
  const [from, setFrom] = De.useState(vxDate(today - 6));
  const [to, setTo] = De.useState(demoDate);
  const [anchor, setAnchor] = De.useState(null);
  const options = [[1, L('Hari ini', 'Today')], [7, L('7 hari terakhir', 'Last 7 days')],
    [30, L('30 hari terakhir', 'Last 30 days')], [365, L('365 hari terakhir', 'Last 365 days')],
    [0, L('Pilih tanggal', 'Choose dates')]];
  const start = period ? today - period + 1 : vxDay(from);
  const end = period ? today : vxDay(to);
  const title = options.find(([days]) => days === period)[1];
  const range = (end === start ? '' : formatDate(vxDate(start)) + ' – ') + formatDate(vxDate(end));
  const control = h('div', { className: 'dashboard-period' },
    h('button', {
      className: 'period-toggle', 'aria-haspopup': 'menu', 'aria-expanded': !!anchor,
      title: range, onClick: e => setAnchor(e.currentTarget)
    }, icon('calendar-event'), title, icon('chevron-down')),
    h(Ff, { slotProps:{paper:{className:'vx-action-menu'}}, open: !!anchor, anchorEl: anchor, onClose: () => setAnchor(null),
      anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
      transformOrigin: { vertical: 'top', horizontal: 'right' }
    }, options.map(([value, label]) => h(io, { key: value, selected: period === value,
      onClick: () => { setPeriod(value); setAnchor(null); }
    }, label))),
    !period && h('div', { className: 'vx-days' },
      [from, to].map((value, i) => h('input', {
        key: i, type: 'date', value, min: i ? from : '2000-01-01', max: i ? demoDate : to,
        'aria-label': i ? L('Sampai', 'Until') : L('Dari', 'From'),
        onChange: e => {
          if (e.target.validity.valid && e.target.value) (i ? setTo : setFrom)(e.target.value);
        }
      }))));
  return { live: !!period, start, end, range, title, control };
}

export function downloadRows(file, rows) {
  const cell = value => '"' + String(value).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"';
  const csv = rows.map(row => row.map(cell).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  a.download = file + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function CardActions({ name, period, file, rows }) {
  const [anchor, setAnchor] = De.useState(null);
  const [head, ...data] = rows;
  function details() {
    state.openDialog(name, h('div', { className: 'metric-detail' },
      h('p', null, period.range),
      h(DataTable,{heads:head,title:name,bulk:compare(name,rows=>head.slice(1).map((label,i)=>[label,rows.reduce((sum,r)=>sum+Number(r.raw[i+1]),0)])),searchable:false,rows:data.map(row=>({raw:row,ui:row.map(cell=>typeof cell==='number'?formatNumber(cell):cell)}))})), 'sm');
  }
  return h(De.Fragment, null, h('button', {
    className: 'period-trigger', 'aria-label': L('Opsi ', 'Options for ') + name,
    'aria-haspopup': 'menu', 'aria-expanded': !!anchor, onClick: e => setAnchor(e.currentTarget)
  }, icon('dots-vertical')),
  h(Ff, { slotProps:{paper:{className:'vx-action-menu'}}, open: !!anchor, anchorEl: anchor, onClose: () => setAnchor(null),
    anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
    transformOrigin: { vertical: 'top', horizontal: 'right' }
  }, h(io, { onClick: () => { setAnchor(null); details(); } }, icon('eye'), L('Lihat rincian', 'View details')),
  allowed("export") && h(io, { onClick: () => {
    setAnchor(null);
    downloadRows(file + '-' + vxDate(period.start) + '_' + vxDate(period.end), rows);
  } }, icon('download'), L('Unduh CSV', 'Download CSV'))));
}
