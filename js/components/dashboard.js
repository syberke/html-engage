import { De } from '../../vendor/runtime.js';
import { IconTile, PanelHeader, IconButton } from './ui.js';
import { navigate } from '../router.js';
import { palette, tones, formatNumber } from '../core/format.js';

const vxH = De.default.createElement;

function vxProgress(value, color = palette[0], bg) {
  return vxH("div", {
    className: "vx-track",
    style: {
      background: bg
    }
  }, vxH("div", {
    style: {
      width: Math.min(100, Math.max(0, value)) + "%",
      background: color
    }
  }));
}

function vxPct(a, b) {
  return b ? Math.round(100 * a / b) : 0;
}

function vxRow(icon, color, name, value, key = name) {
  return vxH("div", {
    className: "flex",
    key
  }, vxH(IconTile, {
    i: icon,
    c: tones[color]
  }), vxH("div", {
    className: "grow"
  }, vxH("h3", null, name), vxH("small", null, formatNumber(value))));
}

function vxHead(title, sub, action) {
  return vxH(PanelHeader, {
    n: title,
    d: sub
  }, action);
}

function vxLink(route, label) {
  return vxH(IconButton, {
    n: "arrow-up-right",
    on: () => navigate(route),
    t: label
  });
}

function vxTimeline(items) {
  return items.map(([title, sub], i) => vxH("div", {
    className: "vx-time",
    key: i,
    style: {
      "--point": palette[[0, 2, 1, 3, 4][i % 5]]
    }
  }, vxH("h3", null, title), vxH("small", null, sub)));
}

function vxDate(day) {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}

function vxDay(s) {
  return Math.floor(Date.parse(s.slice(0, 10)) / 86400000);
}
// The demo stores aggregate counts only. Allocate them across simulated days,
// retaining exact totals and placing manual registrations on the demo date.

export { vxDay, vxH, vxDate, vxHead, vxProgress, vxPct, vxLink, vxRow, vxTimeline };
