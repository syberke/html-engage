import { De } from '../../vendor/runtime.js';
import { Panel, icon } from './ui.js';
import { demoDate, formatNumber, palette } from '../core/format.js';
import { eventStatus, state } from '../core/state.js';
import { langEO } from '../i18n/language.js';
import { renderChart } from './charts.js';
import { vxArt } from '../data/artwork.js';
import { vxH, vxPct, vxDay, vxProgress } from './dashboard.js';
import { vxHistory } from './trend.js';

function VXAdminTop({
  events,
  total,
  att,
  cap
}) {
  const h = vxH,
    L = langEO,
    [slide, set] = De.useState(0);
  const active = events.filter(e => eventStatus(e) === "Published"),
    upcoming = active.filter(e => e.startAtUtc.slice(0, 10) > demoDate);
  const pct = vxPct(att, total),
    history = vxHistory(events);
  const days = Array.from({
    length: 7
  }, (_, i) => history.get(vxDay(demoDate) - 6 + i)?.[0] || 0);
  const slides = [[L("Ringkasan platform", "Platform overview"), [events.length, active.length, total, state.data.users.length], [L("Total event", "Events"), L("Aktif", "Active"), L("Peserta", "Participants"), L("Pengguna", "Users")]], [L("Jadwal event", "Event schedule"), [active.length - upcoming.length, upcoming.length, events.filter(e => e.status === "Draft").length, events.filter(e => eventStatus(e) === "Completed").length], [L("Hari ini", "Today"), L("Mendatang", "Upcoming"), L("Draf", "Draft"), L("Selesai", "Completed")]], [L("Partisipasi", "Participation"), [cap, total, att, Math.max(0, cap - total)], [L("Kuota", "Capacity"), L("Terdaftar", "Registered"), L("Hadir", "Present"), L("Tersisa", "Available")]]];
  const [title, counts, names] = slides[slide];
  return h(De.Fragment, null, h(Panel, {
    s: "s6",
    cls: "vx-lead"
  }, h("div", {
    className: "row"
  }, h("h2", null, L("Analitik Event", "Event Analytics")), h("div", {
    className: "vx-dots"
  }, slides.map(([name], i) => h("button", {
    key: i,
    onClick: () => set(i),
    "aria-label": name,
    "aria-pressed": slide === i
  })))), h("p", null, vxPct(total, cap) + L("% kuota terisi", "% capacity used")), h("h3", null, title), h("div", {
    className: "vx-stats"
  }, counts.map((n, i) => h("span", {
    key: i
  }, h("b", null, formatNumber(n)), names[i]))), h("img", {
    src: vxArt[slide],
    alt: ""
  })), h(Panel, {
    s: "s3",
    flat: true
  }, h("div", {
    className: "vx-wave"
  }, h("div", null, h("h2", null, L("Registrasi harian", "Daily registrations")), h("p", null, L("Rata-rata 7 hari", "7-day average")), h("h1", null, formatNumber(Math.round(days.reduce((a, b) => a + b, 0) / 7)))), h("div", {
    className: "vx-spark"
  }, renderChart("line", [{
    v: days,
    c: palette[2]
  }], [], true)))), h(Panel, {
    s: "s3"
  }, h("p", null, L("Kehadiran", "Attendance")), h("h1", null, formatNumber(att)), h("div", {
    className: "vx-split"
  }, h("div", null, h("small", null, icon("login"), L("Hadir", "Present")), h("h2", null, pct + "%"), h("small", null, formatNumber(att))), h("span", null, "vs"), h("div", null, h("small", null, L("Belum hadir", "Not yet"), icon("users")), h("h2", null, (total ? 100 - pct : 0) + "%"), h("small", null, formatNumber(total - att)))), vxProgress(pct, palette[1], total ? palette[0] : undefined)));
}

export { VXAdminTop };
