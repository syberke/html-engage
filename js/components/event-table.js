import { DataTable } from './table.js';
import { EventActions } from './event-actions.js';
import { StatusChip, ActionButton, IconButton } from './ui.js';
import { activeEvents, state, currentEvent, coverImage } from '../core/state.js';
import { confirmAction } from './confirm.js';
import { formatDate, formatNumber, statusColor } from '../core/format.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';
import { tableCell } from './charts.js';
import { v, LT } from '../../vendor/runtime.js';

function changeEventStatus(e, t) {
  if (t === "Archived" && activeEvents().length === 1) return state.notify("Sisakan satu event untuk workspace demo.");
  confirmAction(t + " \xB7 " + e.name, "Status publikasi event akan berubah menjadi " + t + ".", () => {
    e.status = t, state.filterId = -1, currentEvent().status === "Archived" && (state.eventId = activeEvents()[0].id, state.boothId = 0), logAction(t + " \xB7 " + e.name), navigate("events");
  });
}

function EventTable({
  list: e,
  mini: t
}) {
  return v.jsx(DataTable, {
    title: "Event",
    searchable: !t,
    heads: ["Event", "Tanggal", "Kuota", t ? "Check-in" : "Akses", "Status", "Aksi"],
    rows: e.map(o => tableCell([o.name, formatDate(o.startAtUtc), o.count, t ? o.att : o.accessMode, o.status, ""], [v.jsxs("div", {
      className: "flex pointer",
      onClick: () => navigate("workspace", o.id),
      children: [v.jsx("img", {
        className: "thumb",
        src: coverImage(o)
      }), v.jsxs("div", {
        className: "wrap",
        children: [v.jsx("b", {
          children: o.name
        }), v.jsxs("small", {
          children: [o.kind, " \xB7 ", o.location]
        })]
      })]
    }), formatDate(o.startAtUtc), v.jsxs("div", {
      style: {
        minWidth: 96
      },
      children: [formatNumber(o.count), " / ", formatNumber(o.capacity), v.jsx(LT, {
        sx: {
          mt: 1
        },
        value: Math.min(100, o.count / o.capacity * 100),
        variant: "determinate"
      })]
    }), t ? formatNumber(o.att) : o.accessMode, v.jsx(StatusChip, {
      c: statusColor(o.status),
      children: o.status
    }), o.status === "Archived" ? v.jsx(ActionButton, {
      v: "tonal",
      on: () => changeEventStatus(o, "Draft"),
      children: "Pulihkan"
    }) : v.jsxs(v.Fragment, {
      children: [v.jsx(IconButton, {
        n: "edit",
        t: "Edit event",
        on: () => navigate("edit", o.id)
      }), v.jsx(IconButton, {
        n: "eye",
        t: "Pratinjau",
        on: () => navigate("detail", o.id)
      }), v.jsx(IconButton, {
        n: "dots-vertical",
        t: "Aksi",
        on: () => state.openDialog(o.name, v.jsxs("div", {
          className: "stack",
          children: [v.jsx(EventActions, {
            e: o
          }), v.jsx(ActionButton, {
            on: () => changeEventStatus(o, o.status === "Draft" ? "Published" : "Draft"),
            children: o.status === "Draft" ? "Publish" : "Kembali ke draft"
          }), v.jsx(ActionButton, {
            c: "error",
            v: "tonal",
            i: "archive",
            on: () => changeEventStatus(o, "Archived"),
            children: "Archive"
          })]
        }))
      })]
    })]))
  });
}

export { EventTable, changeEventStatus };
