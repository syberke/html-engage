import {compare} from './insights.js';
import { batch } from '../components/bulk.js';
import { EventCard } from './event-card.js';
import { eventStatus } from '../core/state.js';
import { eventTeam } from './team.js';
import { langEO } from '../i18n/language.js';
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
  e = state.data.events[e.id] || e;
  if (t === "Archived" && activeEvents().length === 1) return state.notify("Sisakan satu event untuk workspace demo.");
  confirmAction(t + " \xB7 " + e.name, "Status publikasi event akan berubah menjadi " + t + ".", () => {
    const previous = e.status;
    e.status = t, state.filterId = -1, currentEvent().status === "Archived" && (state.eventId = activeEvents()[0].id, state.boothId = 0), logAction(t + " · " + e.name, {eventId:e.id,detail:previous+' → '+t}), navigate("events");
  });
}

function EventTable({
  list: e,
  mini: t, cards,toolbar,controls,extraSearch
}) {
  return v.jsx(DataTable, {
    title: "Event",
    searchable: !t,toolbar,controls,extraSearch,
    bulk:t?compare(langEO('Bandingkan kehadiran','Compare attendance'),rows=>rows.map(({event:e})=>[e.name,Math.round(100*e.att/(e.count||1))]),'%'):batch({action:'edit',glyph:state.page==='archive'?'refresh':'archive',color:'warning',
      label:state.page==='archive'?langEO('Pulihkan','Restore'):langEO('Arsipkan','Archive'),
      eligible:o=>state.page==='archive'?o.status==='Archived':o.status!=='Archived',
      validate:list=>state.page!=='archive'&&list.length>=activeEvents().length?langEO('Sisakan satu acara aktif.','Keep one active event.'):'',
      apply:list=>{
        list.forEach(o=>o.status=state.page==='archive'?'Draft':'Archived');
        if(currentEvent().status==='Archived'){state.eventId=activeEvents()[0].id;state.boothId=0}
        state.filterId=-1;
        navigate(state.page,state.eventId);
      }}),
    card: cards ? row=>v.jsx(EventCard,{e:row.event,admin:true}):null,
    heads: ["Event", langEO("Ketua", "Leader"), langEO("Tim", "Team"), "Tanggal", "Kuota", t ? "Check-in" : "Akses", "Status", "Aksi"],
    rows: e.map(o => {
      const { leader, team, names } = eventTeam(o);
      const status=t?o.status:eventStatus(o);
      return {key:o.id,event:o,record:o,searchText:[o.kind,o.location].join(" "),...tableCell([o.name, leader, names, formatDate(o.startAtUtc), o.count, t ? o.att : o.accessMode, status, ""], [v.jsxs("div", {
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
    }), leader, team, formatDate(o.startAtUtc), v.jsxs("div", {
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
      c: statusColor(status),
      children: status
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
    })])};
    })
  });
}

export { EventTable, changeEventStatus };
