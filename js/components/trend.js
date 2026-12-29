import { De } from '../../vendor/runtime.js';
import { InputField } from './input.js';
import { Panel, IconTile } from './ui.js';
import { demoDate, palette, formatDate, tones, formatNumber } from '../core/format.js';
import { eventStatus, state } from '../core/state.js';
import { langEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { renderChart } from './charts.js';
import { vxDay, vxH, vxDate, vxHead, vxProgress, vxPct } from './dashboard.js';

// The demo stores aggregate counts only. Allocate them across simulated days,
// retaining exact totals and placing manual registrations on the demo date.
function vxHistory(events) {
  const today = vxDay(demoDate),
    data = new Map();
  function add(day, idx, value) {
    if (!data.has(day)) data.set(day, [0, 0, 0]);
    data.get(day)[idx] += value;
  }
  for (const e of events) {
    const start = vxDay(e.startAtUtc),
      end = Math.min(today, start);
    const recent = e.people.filter(p => p.new).length;
    const weights = [5, 9, 4, 8, 6, 12, 8, 11, 6, 13, 9, 14, 10, 7, 12, 8, 15, 11, 17, 9, 13, 11, 18, 15, 21, 13, 24, 19, 28, 22];
    let left = Math.max(0, e.count - recent),
      total = weights.reduce((x, y) => x + y, 0);
    weights.forEach((w, i) => {
      const value = Math.round(left * w / total);
      add(end - weights.length + i + 1, 0, value);
      left -= value;
      total -= w;
    });
    add(today, 0, recent);
    add(end, 1, e.att);
    add(end, 2, e.out);
  }
  return data;
}

function VXTrend({
  events,
  single
}) {
  const h = vxH,
    L = langEO,
    today = vxDay(demoDate);
  const [period, setPeriod] = De.useState(single && eventStatus(events[0]) === "Completed" ? "year" : "7"),
    [from, setFrom] = De.useState(vxDate(today - 13)),
    [to, setTo] = De.useState(demoDate);
  const [metric, select] = De.useState(0);
  const series = vxHistory(events),
    start = period === "year" ? vxDay(demoDate.slice(0, 4) + "-01-01") : period === "custom" ? vxDay(from) : today - Number(period) + 1;
  const last = period === "custom" ? vxDay(to) : today;
  const bins = new Map(),
    monthly = last - start > 60;
  for (let day = start; day <= last; day++) {
    const key = vxDate(day).slice(0, monthly ? 7 : 10);
    if (!bins.has(key)) bins.set(key, [0, 0, 0]);
    series.get(day)?.forEach((v, i) => bins.get(key)[i] += v);
  }
  const values = [...bins.values()],
    labels = [...bins.keys()].map(d => new Date(d + (monthly ? "-01" : "") + "T00:00:00Z").toLocaleDateString(state.english ? "en-GB" : "id-ID", {
      day: monthly ? undefined : "numeric",
      month: "short",
      timeZone: "UTC"
    }));
  const names = [L("Registrasi", "Registrations"), L("Masuk", "Check-in"), L("Keluar", "Check-out")],
    icons = ["user-plus", "login", "logout"];
  const sums = names.map((_, i) => values.reduce((a, b) => a + b[i], 0));
  const types = [["1", L("Hari ini", "Today")], ["7", L("7 hari terakhir", "Last 7 days")], ["30", L("30 hari terakhir", "Last 30 days")], ["year", L("Tahun ini", "This year")], ["custom", L("Pilih tanggal", "Custom range")]];
  const graph = (i, type, height, mini = false) => h("div", {
    style: {
      height,
      minWidth: 0
    }
  }, renderChart(type, [{
    v: values.map(x => x[i]),
    n: names[i],
    c: palette[i]
  }], labels, mini));
  return h(Panel, {
    s: single ? "s8" : "s6"
  }, vxHead(single ? L("Aktivitas peserta", "Participant activity") : L("Laporan registrasi", "Registration report"), L("Data simulasi", "Simulated data") + " · " + formatDate(demoDate), h("div", null, h(InputField, {
    size: "small",
    v: period,
    on: setPeriod,
    items: types.map(([id, name]) => ({
      id,
      name
    })),
    inputProps: {
      "aria-label": L("Periode", "Period")
    }
  }))), period === "custom" && h("div", {
    className: "vx-days"
  }, [from, to].map((value, i) => h("input", {
    key: i,
    type: "date",
    value,
    min: i ? from : demoDate.slice(0, 4) + "-01-01",
    max: i ? demoDate : to,
    "aria-label": i ? L("Sampai", "Until") : L("Dari", "From"),
    onChange: e => {
      if (e.target.value && e.target.validity.valid) (i ? setTo : setFrom)(e.target.value);
    }
  }))), single ? h(De.Fragment, null, h("div", {
    className: "vx-tabs"
  }, names.map((name, i) => h("button", {
    key: i,
    "aria-pressed": metric === i,
    onClick: () => select(i)
  }, h(IconTile, {
    i: icons[i],
    c: metric === i ? tones[i] : "secondary"
  }), name)), h("button", {
    onClick: () => navigate("reports")
  }, h(IconTile, {
    i: "chart-bar",
    c: "secondary"
  }), L("Laporan", "Reports"))), graph(metric, metric === 0 && values.length > 1 ? "line" : "bar", 200)) : h(De.Fragment, null, h("div", {
    className: "vx-body"
  }, h("div", null, h("h1", null, formatNumber(sums[0])), h("p", null, L("Pendaftar dalam periode ini", "Registrations in this period"))), graph(0, "bar", 135)), h("div", {
    className: "vx-foot"
  }, names.map((name, i) => h("div", {
    key: i
  }, h("div", {
    className: "flex"
  }, h("i", {
    className: "tabler-" + icons[i],
    style: {
      color: palette[i],
      background: palette[i] + "20"
    }
  }), name), h("h2", null, formatNumber(sums[i])), vxProgress(vxPct(sums[i], Math.max(...sums)), palette[i]))))));
}

export { vxHistory, VXTrend };
