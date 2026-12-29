import { Capacity } from '../components/capacity.js';
import { ActionButton, Panel } from '../components/ui.js';
import { De } from '../../vendor/runtime.js';
import { EventTable } from '../components/event-table.js';
import { PageHeader, EventSelector } from '../components/page-header.js';
import { VXAdminTop } from '../components/overview.js';
import { VXTrend } from '../components/trend.js';
import { langEO, localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { renderChart } from '../components/charts.js';
import { state, activeEvents, coverImage } from '../core/state.js';
import { sumBy, palette, formatNumber, formatDate } from '../core/format.js';
import { vxH, vxHead, vxLink, vxTimeline } from '../components/dashboard.js';
import { vxLinkToEvent } from './event-dashboard.js';

function Analytics() {
  const h = vxH,
    L = langEO,
    events = state.filterId < 0 ? activeEvents() : [state.data.events[state.filterId]].filter(Boolean);
  const total = sumBy(events, "count"),
    att = sumBy(events, "att"),
    cap = sumBy(events, "capacity");
  const kinds = [...new Set(events.map(e => e.kind))],
    sizes = kinds.map(k => events.filter(e => e.kind === k).length);
  const ranked = [...events].sort((a, b) => b.count - a.count);
  return h(De.Fragment, null, h(PageHeader, {
    global: true,
    n: "Dashboard"
  }, h(EventSelector, {
    global: true
  }), h(ActionButton, {
    i: "plus",
    on: () => navigate("create")
  }, L("Buat Event", "Create Event"))), h("div", {
    className: "grid vx"
  }, h(VXAdminTop, {
    events,
    total,
    att,
    cap
  }), h(VXTrend, {
    events
  }), h(Capacity, { events }), h(Panel, {
    s: "s4"
  }, vxHead(L("Kategori event", "Event categories"), L("Jumlah event per kategori", "Events per category")), h("div", {
    style: {
      height: 225
    }
  }, renderChart("bar", [{
    v: sizes,
    c: palette[0],
    n: "Event"
  }], kinds))), h(Panel, {
    s: "s4"
  }, vxHead(L("Event terpopuler", "Top events"), L("Berdasarkan jumlah pendaftar", "By registrations")), h("div", {
    className: "vx-list"
  }, ranked.slice(0, 5).map(e => h("div", {
    className: "flex",
    key: e.id
  }, h("img", {
    className: "thumb",
    src: coverImage(e),
    alt: "",
    style: {
      width: 42,
      height: 38
    }
  }), h("div", {
    className: "grow"
  }, h("h3", {
    style: {
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis"
    },
    title: e.name
  }, e.name), h("small", null, formatNumber(e.count) + " / " + formatNumber(e.capacity))), vxLinkToEvent(e))))), h(Panel, {
    s: "s4"
  }, vxHead(L("Aktivitas admin", "Admin activity"), L("Seluruh platform", "Platform-wide"), vxLink("logs", L("Log aktivitas", "Activity logs"))), vxTimeline(state.data.logs.slice(0, 5).map((s, i) => [localEO(s), state.data.noteTimes?.[state.data.logs.length - i] ? formatDate(state.data.noteTimes[state.data.logs.length - i]) : ""]))), h(Panel, {
    flat: true
  }, h("div", {
    className: "pad"
  }, h("div", {
    className: "row"
  }, h("h2", null, L("Performa event", "Event performance")), h(ActionButton, {
    v: "text",
    on: () => navigate("events")
  }, L("Lihat semua", "View all")))), h(EventTable, {
    list: [...events].reverse(),
    mini: true
  }))));
}

export { Analytics };
