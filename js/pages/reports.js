import { DataTable } from '../components/table.js';
import { De, v, Oy, My } from '../../vendor/runtime.js';
import { PageHeader } from '../components/page-header.js';
import { Panel, PanelHeader } from '../components/ui.js';
import { currentEvent } from '../core/state.js';
import { formatPrice, sumBy } from '../core/format.js';
import { localEO } from '../i18n/language.js';
import { tableCell, renderChart, primaryColor } from '../components/charts.js';

function Reports() {
  let e = currentEvent(),
    [t, o] = De.useState(0),
    r = [["Registrasi", "Kapasitas", "Tersisa", "Hadir", "Keluar"], ["Paket", "Harga", "Terjual", "Total"], ["Booth", "Sesi", "Selesai", "Hadiah"], ["Peserta", "Quiz", "Skor"]];
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {}), v.jsxs("div", {
      className: "stack",
      children: [v.jsx(Oy, {
        value: t,
        onChange: (n, i) => o(i),
        variant: "scrollable",
        children: ["Peserta", "Pembayaran", "Booth", "Quiz"].map(n => v.jsx(My, {
          label: n
        }, n))
      }), v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          heads: r[t],
          title: localEO("Laporan"),
          rows: [[tableCell([e.count, e.capacity, e.capacity - e.count, e.att, e.out])], e.packages.map(n => tableCell([n.name, formatPrice(n.price), n.used, formatPrice(n.price * n.used)])), e.booths.map(n => tableCell([n.name, n.queue.length, n.queue.filter(i => i.status === "Selesai").length, sumBy(n.gifts, "qty")])), e.scores.map(n => tableCell([n.name, e.quiz.name, n.score]))][t]
        })
      }), v.jsxs(Panel, {
        children: [v.jsx(PanelHeader, {
          n: "Aktivitas event"
        }), v.jsx("div", {
          className: "graph",
          children: renderChart("bar", [{
            v: [e.capacity, e.count, e.att, e.out],
            c: primaryColor,
            n: "Peserta"
          }], ["Kapasitas", "Registrasi", "Check-in", "Check-out"])
        })]
      })]
    })]
  });
}

export { Reports };
