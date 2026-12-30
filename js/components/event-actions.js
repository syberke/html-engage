import { can,allowed } from '../core/access.js';
import { ActionButton } from './ui.js';
import { changeEventStatus } from './event-table.js';
import { currentEvent, state } from '../core/state.js';
import { navigate } from '../router.js';
import { v } from '../../vendor/runtime.js';

function EventActions({
  e = currentEvent(), dashboard=false
}) {
  return v.jsxs("div", {
    className: "actions crm-links",
    children: [[["workspace", "Dashboard", "reicon:home-smile"], ["edit", "Edit Event", "edit"], ["participants", "Participants", "users"], ["micro", "Microsite", "world"], ["detail", "Preview", "eye"], ["reports", "Reports", "chart-bar"]].filter(([page])=>can(page,e)&&(!dashboard||!["workspace","micro","reports"].includes(page))).map(([t, o, r]) => v.jsx(ActionButton, {
      i: r,
      v: state.page === t ? "contained" : "tonal",
      on: () => navigate(t, e.id),
      children: o
    }, t)), dashboard && allowed("publish","workspace") && e.status === "Draft" && v.jsx(ActionButton, {
      i: "world",
      on: () => changeEventStatus(e, "Published"),
      children: "Publish event"
    })]
  });
}

export { EventActions };
