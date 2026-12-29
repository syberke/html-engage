// Current logs use Date.now(). Older previews may contain ISO dates or Unix timestamps.
export function activityTime(value) {
  if (value instanceof Date) value = value.getTime();
  if (typeof value === 'string') {
    const text = value.trim();
    if (/^-?\d+$/.test(text)) value = Number(text);
    else if (/^\d{4}-\d{2}-\d{2}(?:[Tt ]|$)/.test(text)) value = Date.parse(text);
    else return null;
  }
  if (!Number.isFinite(value)) return null;
  const ms = Math.abs(value) >= 1e9 && Math.abs(value) < 1e10 ? value * 1000 : value;
  const time = new Date(ms).getTime();
  return Number.isFinite(time) ? time : null;
}

export function activityRows(data, period, demoDay) {
  return data.logs.flatMap((message, i) => {
    const raw = data.noteTimes?.[data.logs.length - i];
    const time = activityTime(raw);
    // Seed records have no timestamp. Never invent a date for a malformed value.
    if (time === null && raw != null) return [];
    const day = time === null ? demoDay : Math.floor(time / 86400000);
    return day >= period.start && day <= period.end ? [{ message, time }] : [];
  });
}
