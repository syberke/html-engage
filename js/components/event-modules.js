import { can } from '../core/access.js';
import { Panel, PanelHeader, ActionButton, IconTile, icon } from './ui.js';
import { currentEvent, state } from '../core/state.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { v, ES } from '../../vendor/runtime.js';

function modulePage(key) {
  const pages = {checkins:'check', registration:'edit', doorprize:'draw', merchandise:'stock'};
  if (['speakers','agenda','race-categories','race-pack','sessions'].includes(key) || key.startsWith('custom-')) return 'custom';
  return pages[key] || key;
}

function EventModules() {
  let e = currentEvent();
  return v.jsxs(Panel, {
    children: [v.jsx(PanelHeader, {
      n: "Event Modules",
      children: can("edit") && v.jsx(ActionButton, {
        v: "tonal",
        on: () => navigate("edit", state.eventId, "event-modules"),
        children: localEO("Konfigurasi")
      })
    }), v.jsx("div", {
      className: "gallery module-gallery",
      children: [...ES, ...e.cfg.customModules].filter(t => e.cfg.enabledModules.includes(t.key) || t.key.startsWith("custom-")).filter(t=>can(modulePage(t.key))).map((t,index) => v.jsxs("button", {
        type:"button",
        className: "preview flex pointer",
        onClick: () => {
          state.moduleKey = t.key, navigate(modulePage(t.key));
        },
        children: [v.jsx(IconTile, {
          i: (t.icon||"apps").replace("tabler-", ""),c:["primary","success","info","warning"][index%4]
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
