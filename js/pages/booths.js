import { allowed } from '../core/access.js';
import { can } from '../core/access.js';
import { ActionButton, Panel, PanelHeader, IconButton } from '../components/ui.js';
import { PageHeader } from '../components/page-header.js';
import { createBooth } from '../data/demo.js';
import { currentEvent, state } from '../core/state.js';
import { editRecord } from './records.js';
import { navigate } from '../router.js';
import { sumBy } from '../core/format.js';
import { v, hy, Wo } from '../../vendor/runtime.js';

function Booths() {
  let e = currentEvent();
  function t(o) {
    if(!allowed(o?'edit':'create'))return;
    editRecord(o ? "Edit Booth" : "Tambah Booth", [["name", "Nama booth"], ["location", "Lokasi"], ["capacity", "Kapasitas antrean", "number"]], o || {
      capacity: 50
    }, r => {
      if (r.capacity < 1) return "Kapasitas minimal 1.";
      o ? Object.assign(o, r) : e.booths.push({
        ...createBooth(r.name),
        ...r
      });
    });
  }
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      children: v.jsx(ActionButton, {
        disabled: !allowed('create'),
        i: "plus",
        on: () => t(),
        children: "Tambah Booth"
      })
    }), v.jsx("div", {
      className: "grid",
      children: e.booths.map((o, r) => v.jsxs(Panel, {
        s: "s6",
        children: [v.jsx(PanelHeader, {
          n: o.name,
          d: o.location || e.location,
          children: v.jsx(IconButton, {
            disabled: !allowed('edit'),
            n: "edit",
            on: () => t(o)
          })
        }), v.jsxs("div", {
          className: "stack",
          children: [v.jsx("div", {
            className: "row",
            children: [["Game", o.games.length], ["Antrean", o.queue.length], ["Selesai", o.queue.filter(n => n.status === "Selesai").length], ["Hadiah", o.gifts.length]].filter(([key]) => can(key)).map(([n, i]) => v.jsxs("div", {
              children: [v.jsx("small", {
                children: n
              }), v.jsx("h2", {
                children: i
              })]
            }, n))
          }), state.page === "eval" && o.games.map((n, i) => {
            let a = o.queue.filter(s => s.game === i && s.rating);
            return v.jsxs("div", {
              className: "row",
              children: [n.name, v.jsx(hy, {
                size: "small",
                readOnly: true,
                value: sumBy(a, "rating") / Math.max(a.length, 1)
              }), a.length, " ulasan"]
            }, i);
          }), v.jsx("div", {
            className: "actions",
            children: [["mybooth", "Admin Booth"], ["queue", "Virtual Queue"], ["join", "Daftar game"]].filter(([key]) => can(key)).map(([n, i]) => v.jsx(ActionButton, {
              v: n === "mybooth" ? "contained" : "tonal",
              on: () => {
                state.boothId = r, navigate(n);
              },
              children: i
            }, n))
          })]
        })]
      }, r))
    }), !e.booths.length && v.jsx(Wo, {
      severity: "info",
      children: "Tambahkan booth untuk memulai."
    })]
  });
}

export { Booths };
