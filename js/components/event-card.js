import { Panel, StatusChip, icon, ActionButton } from './ui.js';
import { changeEventStatus } from './event-table.js';
import { coverImage } from '../core/state.js';
import { navigate } from '../router.js';
import { statusColor, formatDate, formatNumber, formatPrice } from '../core/format.js';
import { v } from '../../vendor/runtime.js';

function EventCard({
  e,
  admin: t
}) {
  return v.jsxs(Panel, {
    s: "",
    flat: true,
    children: [t && e.status!=='Archived' && v.jsx('button',{className:'event-pencil',title:'Edit',onClick:()=>navigate('edit',e.id),children:icon('edit')}),v.jsx("img", {
      className: "cover",
      src: coverImage(e)
    }), v.jsxs("div", {
      className: "pad stack",
      children: [v.jsxs("div", {
        children: [v.jsx(StatusChip, {
          c: statusColor(e.status),
          children: t ? e.status : e.kind
        }), v.jsx("h2", {
          style: {
            marginTop: 10
          },
          children: e.name
        })]
      }), v.jsxs("p", {
        children: [icon("calendar-event"), " ", formatDate(e.startAtUtc), v.jsx("br", {}), icon("map-pin"), " ", e.location]
      }), v.jsxs("div", {
        className: "row",
        children: [v.jsx("b", {
          children: t ? formatNumber(e.count) + " peserta (" + Math.round(100*e.count/(e.capacity||1))+"%)" : formatPrice(Math.min(...e.packages.map(o => o.price)))
        }), v.jsx(ActionButton, {
          v: "tonal",
          on: () => t && e.status === "Archived" ? changeEventStatus(e, "Draft") : navigate(t ? "workspace" : "detail", e.id),
          children: t ? e.status === "Archived" ? "Pulihkan" : "Workspace" : "Lihat detail"
        })]
      })]
    })]
  });
}

export { EventCard };
