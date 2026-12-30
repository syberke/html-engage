import { allowed } from '../core/access.js';
import { ActionButton, Panel, IconTile, StatusChip, IconButton, PanelHeader } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { PageHeader } from '../components/page-header.js';
import { currentEvent, currentBooth, state } from '../core/state.js';
import { editRecord } from './records.js';
import { isBoothPage } from '../core/menu.js';
import { sumBy } from '../core/format.js';
import { tableCell } from '../components/charts.js';
import { v } from '../../vendor/runtime.js';

function Stock() {
  let e = currentEvent(),
    t = isBoothPage(),
    o = currentBooth(),
    r = t ? o.stock : e.stock,
    n = t ? o.log : e.moves;
  function i() {
    if(!allowed('create'))return;
    editRecord("Tambah merchandise", [["name", "Nama"], ["sku", "SKU"], ["category", "Kategori"], ["unit", "Satuan"], ["qty", "Stok awal", "number"]], {
      unit: "pcs"
    }, l => {
      if (r.some(c => c.sku === l.sku || c.name === l.name)) return "SKU atau nama sudah ada.";
      r.push(l), n.unshift(["Stok awal", l.name, l.qty, "Admin"]);
    });
  }
  function a(l) {
    if(!allowed('edit'))return;
    editRecord("Sesuaikan stok \xB7 " + l.name, [["type", "Jenis", ["Restock", "Correction", "PhysicalCount"]], ["qty", "Jumlah masuk atau stok akhir", "number"], ["reason", "Alasan"]], {}, c => {
      let p = c.type === "Restock" ? l.qty + c.qty : c.qty;
      const previous = l.qty;
      n.unshift([c.type, l.name, p - l.qty, c.reason]), l.qty = p;
      return {detail:c.type+" · "+previous+" → "+p+" · "+c.reason};
    });
  }
  function s(l) {
    if(!allowed('process','allocate'))return;
    if (!o) return state.notify("Buat booth terlebih dulu.");
    editRecord("Alokasi \xB7 " + l.name, [["booth", "Booth", e.booths.map((c, p) => ({
      id: p,
      name: c.name
    }))], ["qty", "Jumlah tersedia " + l.qty, "number"]], {
      booth: state.boothId,
      qty: 1
    }, c => {
      if (!c.qty || c.qty > l.qty) return "Jumlah melebihi stok.";
      let p = e.booths[c.booth],
        u = p.stock.find(d => d.name === l.name);
      l.qty -= c.qty, u ? u.qty += c.qty : p.stock.push({
        ...l,
        qty: c.qty
      }), p.log.unshift(["Alokasi", l.name, c.qty, e.name]), n.unshift(["Alokasi", l.name, -c.qty, p.name]);
      return {detail:p.name+" · "+c.qty+" "+l.unit+" · Stok "+(l.qty+c.qty)+" → "+l.qty};
    });
  }
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      children: [t && v.jsx(BoothSelector, {}), allowed('create') && v.jsx(ActionButton, {
        i: "plus",
        on: i,
        children: "Tambah barang"
      })]
    }), v.jsxs("div", {
      className: "stack",
      children: [state.page !== "history" && v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          title: "Stock",
          heads: ["Produk", "SKU", "Stok", "Satuan", "Aksi"],
          rows: r.map(l => tableCell([l.name, l.sku, l.qty, l.unit, ""], [v.jsxs("div", {
            className: "flex",
            children: [v.jsx(IconTile, {
              i: "package"
            }), v.jsx("b", {
              children: l.name
            })]
          }), l.sku, v.jsx(StatusChip, {
            c: l.qty > 10 ? "success" : "warning",
            children: l.qty
          }), l.unit, v.jsxs("div", {
            className: "actions",
            children: [!t && allowed('process','allocate') && v.jsx(ActionButton, {
              v: "tonal",
              on: () => s(l),
              children: "Alokasi"
             }), allowed('edit') && v.jsx(IconButton, {
              n: "adjustments",
              on: () => a(l)
            })]
          })]))
        })
      }), state.page === "evaluation" && v.jsxs(Panel, {
        children: [v.jsx(PanelHeader, {
          n: "Stok per booth"
        }), e.booths.map(l => v.jsxs("div", {
          className: "row preview",
          children: [v.jsx("b", {
            children: l.name
          }), v.jsxs("span", {
            children: [sumBy(l.stock, "qty"), " barang \xB7 ", sumBy(l.gifts, "qty"), " diserahkan"]
          })]
        }, l.name))]
      }), v.jsxs(Panel, {
        flat: true,
        children: [v.jsx("div", {
          className: "pad",
          children: v.jsx("h2", {
            children: "Riwayat stok"
          })
        }), v.jsx(DataTable, {
          heads: ["Mutasi", "Barang", "Perubahan", "Keterangan"],
          rows: n.map(l => tableCell(l)),
          title: "Mutasi"
        })]
      })]
    })]
  });
}

export { Stock };
