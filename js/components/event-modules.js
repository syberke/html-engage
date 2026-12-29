import { Panel, PanelHeader, ActionButton, IconTile, icon } from './ui.js';
import { currentEvent, state } from '../core/state.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { v, ES } from '../../vendor/runtime.js';

function EventModules() {
  let e = currentEvent();
  return v.jsxs(Panel, {
    children: [v.jsx(PanelHeader, {
      n: "Event Modules",
      children: v.jsx(ActionButton, {
        v: "tonal",
        on: () => navigate("edit", state.eventId, "event-modules"),
        children: localEO("Konfigurasi")
      })
    }), v.jsx("div", {
      className: "gallery",
      children: [...ES, ...e.cfg.customModules].filter(t => e.cfg.enabledModules.includes(t.key) || t.key.startsWith("custom-")).map(t => v.jsxs("div", {
        className: "preview flex pointer",
        onClick: () => {
          state.moduleKey = t.key, navigate({
            checkins: "check",
            registration: "edit",
            doorprize: "draw",
            merchandise: "stock"
          }[t.key] || (["speakers", "agenda", "race-categories", "race-pack", "sessions"].includes(t.key) || t.key.startsWith("custom-") ? "custom" : t.key));
        },
        children: [v.jsx(IconTile, {
          i: t.icon.replace("tabler-", "")
        }), v.jsxs("div", {
          className: "grow",
          children: [v.jsx("h3", {
            children: t.label
          }), v.jsx("small", {
            children: t.description
          })]
        }), icon("chevron-right")]
      }, t.key))
    })]
  });
}

export { EventModules };
