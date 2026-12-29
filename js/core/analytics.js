import { vxHistory } from '../components/trend.js';
import { vxDay } from '../components/dashboard.js';
import { demoDate } from './format.js';

// History in this prototype is simulated. Keep filtered data separate from editable records.
export function snapshot(event, period) {
  const daily = vxHistory([event]);
  let count = 0, att = 0, out = 0, newCount = 0, newAtt = 0;
  for (const [day, [registered, arrived, left]] of daily) {
    if (day > period.end) continue;
    count += registered;
    att += arrived;
    out += left;
    if (day >= period.start) {
      newCount += registered;
      newAtt += arrived;
    }
  }
  const inPeriod = day => day >= period.start && day <= period.end;
  const start = vxDay(event.startAtUtc);
  const relevant = newCount || newAtt || (start <= period.end && vxDay(event.endAtUtc) >= period.start);
  const packages = event.packages.map(p => ({ ...p,
    used: event.count ? Math.round(p.used * count / event.count) : 0,
    periodUsed: event.count ? Math.round(p.used * newCount / event.count) : 0
  }));
  const people = event.people.filter(p => inPeriod(p.new ? vxDay(demoDate) : start));
  return { ...event, count, att, out, newCount, newAtt, packages, relevant, people };
}

export function seriesFor(events, { start, end }) {
  const daily = vxHistory(events);
  const length = end - start + 1;
  const bins = Math.min(length, 30);
  const values = Array.from({ length: bins }, () => 0);
  for (const [day, [count]] of daily) {
    if (day >= start && day <= end) values[Math.floor((day - start) * bins / length)] += count;
  }
  return values;
}
