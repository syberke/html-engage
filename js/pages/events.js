import { ActionButton, Panel, PanelHeader, IconButton } from '../components/ui.js';
import { De, v } from '../../vendor/runtime.js';
import { EventCard } from '../components/event-card.js';
import { EventTable } from '../components/event-table.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { categories } from '../core/format.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { state } from '../core/state.js';

function Events() {
  let [e, t] = De.useState("Semua kategori"),
    [o, r] = De.useState("Semua status"),
    [n, i] = De.useState(0),
    a = state.page === "archive",
    s = state.data.events.filter(l => l.status === "Archived" === a && (o.startsWith("Semua") || o === l.status) && (e.startsWith("Semua") || l.kind === e));
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      global: true,
      d: localEO("Kelola publikasi, akses dan kapasitas event."),
      children: !a && v.jsx(ActionButton, {
        i: "plus",
        on: () => navigate("create"),
        children: localEO("Create Event")
      })
    }), v.jsxs("div", {
      className: "stack",
      children: [v.jsxs(Panel, {
        children: [v.jsxs(PanelHeader, {
          n: "Filter",
          children: [v.jsx(IconButton, {
            n: "list",
            on: () => i(0)
          }), v.jsx(IconButton, {
            n: "layout-grid",
            on: () => i(1)
          })]
        }), v.jsxs("div", {
          className: "fields",
          children: [v.jsx(InputField, {
            l: localEO("Kategori"),
            items: ["Semua kategori", ...categories],
            v: e,
            on: t
          }), !a && v.jsx(InputField, {
            l: "Status",
            items: ["Semua status", "Draft", "Published"],
            v: o,
            on: r
          })]
        })]
      }), n ? v.jsx("div", {
        className: "gallery",
        children: s.map(l => v.jsx(EventCard, {
          e: l,
          admin: true
        }, l.id))
      }) : v.jsx(Panel, {
        flat: true,
        children: v.jsx(EventTable, {
          list: s
        })
      })]
    })]
  });
}

export { Events };
