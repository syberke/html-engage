import { allowed } from '../core/access.js';
import { ActionButton, Panel, StatusChip, IconButton } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { PageHeader } from '../components/page-header.js';
import { PrizeForm, PrizeRow } from '../components/prizes.js';
import { currentEvent, currentBooth, state } from '../core/state.js';
import { editRecord } from './records.js';
import { isBoothPage } from '../core/menu.js';
import { localEO } from '../i18n/language.js';
import { tableCell } from '../components/charts.js';
import { v } from '../../vendor/runtime.js';

function Winners() {
  let e = currentEvent(),
    t = isBoothPage(),
    o = (t ? [currentBooth()] : e.booths).flatMap(r => r.gifts.map(n => ({
      x: n,
      b: r
    }))).filter(({
      x: r
    }) => state.page !== "redeem" || !r.state || r.state === "delivered");
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      children: [t && v.jsx(BoothSelector, {}), state.page === "manual" && allowed('create') && v.jsx(ActionButton, {
        i: "gift",
        on: () => state.openDialog("Catat hadiah manual", v.jsx(PrizeForm, {})),
        children: localEO("Catat hadiah")
      })]
    }), v.jsx(Panel, {
      flat: true,
      children: v.jsx(DataTable, {
        title: "Hadiah",
        heads: ["Pemenang", "Booth", "Game", "Hadiah", "Jumlah", "Status", "Aksi"],
        rows: o.map(({
          x: r,
          b: n
        }) => {
          let i = r.state || "delivered",
            a = [r.name, n.name, r.game, r.item, r.qty, i];
          return tableCell(a, [...a.slice(0, 5), v.jsx(StatusChip, {
            c: i === "awarded" ? "warning" : i === "cancelled" ? "error" : "success",
            children: i
          }), i === "awarded" ? v.jsxs(v.Fragment, {
            children: [v.jsx(ActionButton, {
              v: "tonal",
              disabled: !allowed('process'),
              on: () => state.openDialog("Konfirmasi penyerahan", v.jsx(PrizeRow, {
                x: r,
                b: n
              })),
              children: "Serahkan"
            }), v.jsx(IconButton, {
              n: "x", disabled: !allowed('delete'),
              on: () => editRecord("Batalkan hadiah", [["reason", "Alasan pembatalan"]], {}, s => {
                r.state = "cancelled", n.stock.find(l => l.name === r.item).qty += r.qty, n.log.unshift(["Pembatalan", r.item, r.qty, s.reason]);
              })
            })]
          }) : r.img ? v.jsx(IconButton, {
            n: "photo",
            on: () => state.openDialog("Bukti penyerahan", v.jsx("img", {
              src: r.img,
              width: "100%"
            }))
          }) : "\u2014"]);
        })
      })
    })]
  });
}

export { Winners };
