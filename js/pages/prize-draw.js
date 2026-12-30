import { allowed } from '../core/access.js';
import { DataTable } from '../components/table.js';
import { De, v } from '../../vendor/runtime.js';
import { IconTile, Panel, ActionButton } from '../components/ui.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { currentEvent, state } from '../core/state.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { tableCell } from '../components/charts.js';

function PrizeDraw() {
  let e = currentEvent(),
    [t, o] = De.useState("Voucher PTC"),
    [r, n] = De.useState("Hadir"),
    [i, a] = De.useState(1);
  function s() {
    if(!allowed('process'))return;
    let l = e.people.filter(p => (r === "Semua" || p.status === "Hadir") && !e.draws.some(u => u.code === p.code));
    if (i > l.length || i < 1 || !Number.isInteger(+i)) return state.notify("Periksa jumlah pemenang dan peserta yang memenuhi syarat.");
    let c = Array.from({
      length: i
    }, () => ({
      ...l.splice(Math.floor(Math.random() * l.length), 1)[0],
      gift: t
    }));
    e.draws.push(...c), logAction("Prize Draw \xB7 " + t), state.openDialog("Pemenang", v.jsx("div", {
      className: "stack",
      children: c.map(p => v.jsxs("div", {
        className: "row",
        children: [v.jsx(IconTile, {
          i: "trophy",
          c: "warning"
        }), v.jsx("b", {
          children: p.name
        }), t]
      }, p.code))
    }));
  }
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {}), v.jsxs("div", {
      className: "stack",
      children: [v.jsx(Panel, {
        children: v.jsxs("div", {
          className: "fields",
          children: [v.jsx(InputField, {
            l: "Hadiah",
            v: t,
            on: o
          }), v.jsx(InputField, {
            l: localEO("Peserta"),
            v: r,
            items: ["Hadir", "Semua"],
            on: n
          }), v.jsx(InputField, {
            l: "Jumlah pemenang",
            type: "number",
            v: i,
            on: a
          }), v.jsx(ActionButton, {
            disabled: !allowed('process') || !t,
            i: "trophy",
            on: s,
            children: localEO("Mulai undian")
          })]
        })
      }), v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          heads: ["Peserta", "Tiket", "Hadiah"],
          rows: e.draws.map(l => tableCell([l.name, l.code, l.gift]))
        })
      })]
    })]
  });
}

export { PrizeDraw };
