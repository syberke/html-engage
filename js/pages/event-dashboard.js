import {badges} from '../components/badges.js';
import { allowed } from '../core/access.js';
import { can } from '../core/access.js';
import { useDashboardPeriod } from '../components/period.js';
import { snapshot, seriesFor } from '../core/analytics.js';
import { Wave } from '../components/wave.js';
import { Gauge } from '../components/metrics.js';
import { DataTable } from '../components/table.js';
import { De, Lt } from '../../vendor/runtime.js';
import { EventActions } from '../components/event-actions.js';
import { EventModules } from '../components/event-modules.js';
import { IconButton, ActionButton, Panel, IconTile, StatusChip } from '../components/ui.js';
import { PageHeader } from '../components/page-header.js';
import { Registration } from './registration.js';
import { demoDate, formatDate, palette, formatNumber, tones, statusColor } from '../core/format.js';
import { langEO, localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';
import { renderChart, tableCell } from '../components/charts.js';
import { state, currentEvent, eventStatus, coverImage } from '../core/state.js';
import { vxH, vxDay, vxPct, vxHead, vxLink, vxProgress, vxTimeline } from '../components/dashboard.js';
import { VXTrend } from '../components/trend.js';

function vxLinkToEvent(e) {
  return vxH(IconButton, {
    n: "arrow-up-right",
    t: e.name,
    on: () => navigate("workspace", e.id)
  });
}

function VXNotice({
  event
}) {
  const h = vxH,
    L = langEO,
    [message, set] = De.useState(event.dashboardNotice || "");
  function save(text) {
    if(!allowed('publish','workspace'))return;
    const previous = event.dashboardNotice;
    event.dashboardNotice = text;
    state.closeDialog();
    logAction(L("Pengumuman", "Announcement") + " · " + event.name,{detail:[previous || "—",text || "—"].join(" → ")});
  }
  return h("div", {
    className: "stack"
  }, h("p", null, L("Tampil di halaman detail event pada simulasi lokal.", "Shown on the event details page in this local demo.")), h(Lt, {
    label: L("Isi pengumuman", "Message"),
    value: message,
    multiline: true,
    minRows: 3,
    inputProps: {
      maxLength: 500
    },
    onChange: x => set(x.target.value)
  }), h("div", {
    className: "actions"
  }, h(ActionButton, {
    disabled: !message.trim(),
    on: () => save(message.trim())
  }, L("Tampilkan", "Publish")), event.dashboardNotice && h(ActionButton, {
    v: "text",
    c: "error",
    on: () => save("")
  }, L("Hapus", "Remove"))));
}

function EventDashboard() {
  const [packPage,move]=De.useState(0);
  const size=3;
  const h = vxH,
    L = langEO,
    source = currentEvent(),
    period = useDashboardPeriod(eventStatus(source) === "Completed" ? 365 : 7),
    e = snapshot(source, period),
    total = e.count,
    att = e.att,
    cap = e.capacity,
    remaining = Math.max(0, cap - total);
  const days = vxDay(e.startAtUtc) - vxDay(demoDate),
    done = eventStatus(e) === "Completed",
    live = e.status === "Published" && days <= 0 && !done;
  const phase = e.status === "Draft" ? localEO("Draft") : done ? localEO("Completed") : live ? L("Berlangsung", "Live") : L(days + " hari lagi", days + " days left");
  const series = seriesFor([source], period);
  const registered = L("Terdaftar", "Registered"),
    check = L("Masuk", "Check-in"),
    out = L("Keluar", "Check-out"),
    onsite = L("Di lokasi", "On site");
  const pct = vxPct(total, cap),
    presence = vxPct(att, total);
  const number=(value,base,color)=>h('h1',{className:'inline-stat'},formatNumber(value),
    h('small',{style:{color}},'('+vxPct(value,base)+'%)'));
  const labels = [onsite, out, L("Belum hadir", "Not checked in")],
    values = [att - e.out, e.out, total - att];
  const last=Math.max(0,Math.ceil(e.packages.length/size)-1);
  const page=Math.min(packPage,last);
  const people = e.people,
    actions = people.filter(p => p.new || p.status !== "Terdaftar").slice(0, 4);
  const add = () => state.openDialog(L("Registrasi manual", "Manual registration"), h(Registration, {
    admin: true
  }), "md");
  return h(De.Fragment, null, h(PageHeader, {
    n: L("Dasbor Event", "Event Dashboard"),
    d: period.range
  }, period.control), h("div", {
    className: "grid vx"
  }, h(Panel, {
    flat: true
  }, h("div", {
    className: "vx-banner"
  }, h("img", {
    src: coverImage(e),
    alt: ""
  }), h("span", null, phase), h("h1", null, e.name), h("p", null, formatDate(e.startAtUtc) + " · " + e.location))), h("div", {
    className: "full"
  }, h(EventActions,{dashboard:true})), h("div", {
    className: "full vx-crm"
  }, h(Panel, {
    s: ""
  }, h("h2", null, registered), h("small", null, L("Pendaftar baru", "New registrations")), h("div", {
    className: "vx-mini"
  }, h(Wave, { key: period.range, values: series, label: period.range, color: palette[0] })), number(e.newCount,total,palette[0])), h(Panel, {
    s: ""
  }, h("h2", null, check), h("small", null, L("Kehadiran", "Attendance")), h("div", {
    className: "vx-mini"
  }, renderChart("bar", [{
    v: values,
    c: palette[1]
  }], labels, true)), number(att,total,palette[2])), [[live ? onsite : L("Sisa kuota", "Available"), live ? att - e.out : remaining, live ? "map-pin" : "armchair", live ? L("Langsung", "Live") : L("Kapasitas", "Capacity"), 2], [done ? L("Belum hadir", "Not yet") : out, done ? total - att : e.out, "logout", done ? L("Terdaftar", "Registered") : "Check-in", 3]].map(([name, n, icon, badge, i]) => h(Panel, {
    s: "",
    key: i
  }, h(IconTile, {
    i: icon,
    c: tones[i]
  }), h("h3", null, name), number(n,i===2&&!live?cap:i===3&&done?total:att,palette[i]), h(StatusChip, {
    c: tones[i]
  }, badge))), h(Panel, {
    s: ""
  }, h("div", {
    className: "vx-body"
  }, h("div", null, h("h2", null, L("Kapasitas", "Capacity")), h("small", null, L("Kuota terisi", "Seats filled")), h("h1", {
    style: {
      margin: "14px 0 6px"
    }
  }, pct + "%"), h(StatusChip, {
    c: "success"
  }, formatNumber(remaining) + L(" tersisa", " left"))), h(Gauge, { percent: pct, compact: true })))), h(VXTrend, {
    events: [source], period,
    single: true,
    key: e.id
  }), h(Panel, {
    s: "s4"
  }, vxHead(L("Kehadiran", "Attendance"), formatNumber(att) + " / " + formatNumber(total), vxLink("attendance", L("Daftar hadir", "Attendance list"))), h("div", {
    className: "ring"
  }, renderChart("doughnut", [{
    v: values,
    c: palette[0]
  }], labels), h("div", {
    className: "center"
  }, h("h1", null, presence + "%"), h("small", null, L("Hadir", "Present")))), h("div", {
    className: "keys"
  }, labels.map((name, i) => h("div", {
    className: "row",
    key: i
  }, h("span", null, h("span", {
    className: "dot",
    style: {
      background: palette[i]
    }
  }), name), h("b", {
    className: "right"
  }, formatNumber(values[i])), h("small", null, vxPct(values[i], total) + "%"))))), h(Panel, {
    s: "s4"
  }, vxHead(L("Aksi cepat", "Quick actions")), h("div", {
    className: "stack crm-tools"
  }, allowed('create','participants') && h(ActionButton, {
    i: "user-plus",
    on: add
  }, L("Tambah peserta", "Add participant")), can('check') && h(ActionButton, {
    i: "qrcode",
    v: "tonal",
    on: () => navigate("check")
  }, L("Masuk & Keluar", "Check-in & Out")), allowed('publish','workspace') && h(ActionButton, {
    i: "bell",
    v: "tonal",
    on: () => state.openDialog(L("Pengumuman", "Announcement"), h(VXNotice, {
      event: source
    }))
  }, L("Pengumuman", "Announcement")), can('micro') && h(ActionButton, {
    i: "world",
    v: "tonal",
    on: () => navigate("micro")
  }, "Microsite"), can("reports") && h(ActionButton, {
    i: "chart-bar",
    v: "tonal",
    on: () => navigate("reports")
  }, L("Laporan", "Reports")))), h(Panel, {
    s: "s4"
  }, vxHead(L("Status registrasi", "Registration status"), L("Kuota per paket", "Capacity by package"),
    last>0&&h("div",{className:"pack-pager"},
      h(IconButton,{n:"chevron-left",t:L("Sebelumnya","Previous"),disabled:!page,on:()=>move(page-1)}),
      h("small",null,page+1,"/",last+1),
      h(IconButton,{n:"chevron-right",t:L("Selanjutnya","Next"),disabled:page===last,on:()=>move(page+1)}))), h("div", {
    className: "flex"
  }, h(Gauge, { percent: pct, compact: true }), h("div", null, h("h2", null, formatNumber(total) + " / " + formatNumber(cap)), h("p", null, L("Kuota terisi", "Seats filled")), h("small", null, L("Terverifikasi (sampel)", "Verified (sample)") + " · " + (people.some(p => p.verified === true) ? formatNumber(people.filter(p => p.verified === true).length) : "—")))), h("div", {
    className: "vx-list"
  }, e.packages.slice(size*page,size*(page+1)).map((p, i) => h("div", {
    key: i
  }, h("div", {
    className: "row",
    style: {
      marginBottom: 9
    }
  }, h("h3", null, p.name), h("small", null, formatNumber(p.used) + " / " + formatNumber(p.quota))), vxProgress(vxPct(p.used, p.quota), palette[i % 5]))))), can("participants") && h(Panel, {
    s: "s4"
  }, vxHead(L("Aktivitas peserta", "Participant activity"), L("Sampel peserta", "Participant sample")), actions.length ? vxTimeline(actions.map(p => [p.name, localEO(p.status) + " · " + p.code])) : h("p", null, L("Belum ada aktivitas", "No activity yet"))), can("participants") && h(Panel, {
    flat: true
  }, h("div", {
    className: "pad"
  }, h("div", {
    className: "row"
  }, h("h2", null, L("Pendaftar terbaru", "Recent registrations")), can("participants") && h(ActionButton, {
    v: "text",
    on: () => navigate("participants")
  }, L("Lihat semua", "View all"))), h("small", null, L("Tabel dan ekspor memuat sampel peserta.", "Table and export contain sample participants."))), h(DataTable, {
    bulk:badges,scope: 'participants',title: registered,
    heads: [L("Peserta", "Participant"), L("Kode tiket", "Ticket code"), L("Paket", "Package"), "Status"],
    rows: people.map(p => ({record:p,...tableCell([p.name, p.code, p.pack, p.status], [p.name, p.code, p.pack, h(StatusChip, {
      c: statusColor(p.status)
    }, localEO(p.status))])}))
  })), h(EventModules)));
}

export { vxLinkToEvent, EventDashboard };
