import { useDashboardPeriod } from '../components/period.js';
import { snapshot } from '../core/analytics.js';
import { vxDay } from '../components/dashboard.js';
import { demoDate } from '../core/format.js';
import { Capacity } from '../components/capacity.js';
import { ActionButton, Panel } from '../components/ui.js';
import { De } from '../../vendor/runtime.js';
import { EventTable } from '../components/event-table.js';
import { PageHeader, EventSelector } from '../components/page-header.js';
import { VXAdminTop } from '../components/overview.js';
import { VXTrend } from '../components/trend.js';
import { langEO, localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { Categories } from '../components/categories.js';
import { state, activeEvents, coverImage } from '../core/state.js';
import { sumBy, formatNumber, formatDate } from '../core/format.js';
import { vxH, vxHead, vxLink, vxTimeline } from '../components/dashboard.js';
import { vxLinkToEvent } from './event-dashboard.js';

function Analytics() {
  const h = vxH,
    L = langEO,
    period = useDashboardPeriod(),
    source = state.filterId < 0 ? activeEvents() : [state.data.events[state.filterId]].filter(Boolean);
  const events = source.map(e => snapshot(e, period)).filter(e => e.relevant || state.filterId >= 0);
  const logs = state.data.logs.map((message, i) => {
    const time = state.data.noteTimes?.[state.data.logs.length - i];
    const day = time ? vxDay(new Date(time).toISOString()) : vxDay(demoDate);
    return { message, day, time };
  }).filter(log => log.day >= period.start && log.day <= period.end);
  const total = sumBy(events, "count"),
    att = sumBy(events, "att"),
    cap = sumBy(events, "capacity");
  const ranked = [...events].sort((a, b) => b.newCount - a.newCount);
  return h(De.Fragment, null, h(PageHeader, {
    global: true,
    n: "Dashboard", d: period.range
  }, period.control, h(EventSelector, {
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
    cap, period, source
  }), h(VXTrend, {
    events: source, period
  }), h(Capacity, { events, period }), h(Categories, { events }), h(Panel, {
    s: "s4"
  }, vxHead(L("Event terpopuler", "Top events"), L("Pendaftar baru dalam periode ini", "New registrations in this period")), h("div", {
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
  }, e.name), h("small", null, formatNumber(e.newCount) + " / " + formatNumber(e.capacity))), vxLinkToEvent(e))))), h(Panel, {
    s: "s4"
  }, vxHead(L("Aktivitas admin", "Admin activity"), L("Seluruh platform", "Platform-wide"), vxLink("logs", L("Log aktivitas", "Activity logs"))), logs.length ? vxTimeline(logs.slice(0, 5).map(log => [localEO(log.message), log.time ? formatDate(log.time) : ""])) :
    h('p', null, L('Tidak ada aktivitas.', 'No activity.'))), h(Panel, {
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
